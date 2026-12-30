import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  CalendarClock,
  Clock,
  History,
  Info,
  MapPin,
  Radio,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { getDemoEvents } from "../data/demoEvents";
import {
  EVENT_FALLBACK_IMAGE,
  EVENT_TIMEZONE,
  computeEventStatus,
  formatEventDate,
  formatEventTimeRange,
  formatIstLiveClock,
  getRelativeStatusLabel,
  partitionEventsByStatus,
  resolveEventImage,
  useLiveClock,
} from "../lib/eventStatus";
import type { EventRecord, EventStatus } from "../types/cms";

type DisplayEvent = EventRecord & { is_demo?: boolean };

const TABS: {
  id: EventStatus;
  label: string;
  emptyTitle: string;
  emptyMessage: string;
  icon: React.ElementType;
}[] = [
  {
    id: "Upcoming",
    label: "Upcoming",
    emptyTitle: "No upcoming events scheduled",
    emptyMessage:
      "New workshops, seminars, and sessions will appear here as soon as they are published.",
    icon: CalendarClock,
  },
  {
    id: "Live",
    label: "Live",
    emptyTitle: "Nothing live at the moment",
    emptyMessage:
      "Sessions transition here automatically the moment their start time arrives (IST).",
    icon: Radio,
  },
  {
    id: "Past",
    label: "Past",
    emptyTitle: "No past events recorded",
    emptyMessage:
      "Completed Finance Club events move here automatically once their end time has passed.",
    icon: History,
  },
];

function EventCardImage({ src, alt }: { src?: string; alt: string }) {
  const safeInitial = resolveEventImage(src);
  const [imgSrc, setImgSrc] = useState(safeInitial);

  useEffect(() => {
    setImgSrc(resolveEventImage(src));
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (imgSrc !== EVENT_FALLBACK_IMAGE) {
          setImgSrc(EVENT_FALLBACK_IMAGE);
        }
      }}
      className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.035]"
    />
  );
}

function EventCard({
  event,
  status,
  nowMs,
}: {
  event: DisplayEvent;
  status: EventStatus;
  nowMs: number;
}) {
  const isLive = status === "Live";
  const isPast = status === "Past";
  const timingHint = getRelativeStatusLabel(event, nowMs);

  return (
    <article
      className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-gradient-to-b from-[#171614] via-[#131211] to-[#0E0E10] transition-all duration-300 ${
        isLive
          ? "border-[#EAB949]/65 shadow-[0_0_0_1px_rgba(234,185,73,0.22),0_22px_48px_-20px_rgba(212,175,55,0.38)]"
          : "border-[#2B251B] shadow-[0_18px_38px_-22px_rgba(0,0,0,0.92)] hover:-translate-y-1 hover:border-[#D4AF37]/50 hover:shadow-[0_24px_46px_-20px_rgba(212,175,55,0.22)]"
      }`}
    >
      {/* Top subtle gold hairline */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-[1.5px] ${
          isLive
            ? "bg-gradient-to-r from-[#B88E28]/30 via-[#F6DC8C] to-[#B88E28]/30 opacity-100"
            : "bg-gradient-to-r from-transparent via-[#EAB949]/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        }`}
      />

      {/* 16:9 Media Header */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0C0C0E]">
        <EventCardImage src={event.banner_url} alt={event.title} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141312] via-[#141312]/15 to-black/25"
        />

        {/* Status badge (top-left) */}
        <div className="absolute left-3 top-3 flex max-w-[60%] flex-wrap items-center gap-1.5 sm:left-3.5 sm:top-3.5">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F3D37A]/60 bg-[#0B0B0D]/88 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6DC8C] shadow-md backdrop-blur-md">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-80" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              Live Now
            </span>
          ) : isPast ? (
            <span className="inline-flex items-center rounded-full border border-white/15 bg-[#0B0B0D]/82 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-300 backdrop-blur-md">
              Past
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-[#D4AF37]/45 bg-[#0B0B0D]/84 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F2D37A] backdrop-blur-md">
              Upcoming
            </span>
          )}

          {event.is_demo && (
            <span className="inline-flex items-center rounded-full border border-white/15 bg-[#0B0B0D]/78 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-300 backdrop-blur-md">
              Demo
            </span>
          )}
        </div>

        {/* Event type badge (top-right) */}
        <span className="absolute right-3 top-3 max-w-[38%] truncate rounded-full border border-[#D4AF37]/35 bg-[#15120C]/88 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#F3D37A] backdrop-blur-md sm:right-3.5 sm:top-3.5">
          {event.type || "Session"}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[1.15rem] font-semibold leading-snug tracking-[-0.015em] text-[#FAF7F0] transition-colors duration-200 group-hover:text-[#F3D37A]">
          {event.title}
        </h3>

        {event.short_description && (
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-zinc-400">
            {event.short_description}
          </p>
        )}

        {/* Structured Schedule & Venue Inset */}
        <dl
          className={`mt-5 space-y-2.5 rounded-xl border p-3.5 text-xs ${
            isLive
              ? "border-[#D4AF37]/30 bg-[#18140D]/80"
              : "border-[#242018] bg-[#0C0C0E]/80"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" aria-hidden="true" />
            <dt className="sr-only">Date</dt>
            <dd className="min-w-0 truncate font-medium text-zinc-100">
              {formatEventDate(event.event_date)}
            </dd>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" aria-hidden="true" />
            <dt className="sr-only">Time</dt>
            <dd className={`min-w-0 truncate ${isLive ? "font-medium text-[#F3D37A]" : "text-zinc-300"}`}>
              {formatEventTimeRange(event)}
            </dd>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" aria-hidden="true" />
            <dt className="sr-only">Venue</dt>
            <dd className="min-w-0 truncate text-zinc-300">
              {event.location || "Venue TBD"}
            </dd>
          </div>
        </dl>

        {/* Footer timing bar */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-[11px]">
          <span
            className={`inline-flex items-center gap-1.5 font-semibold tracking-wide ${
              isLive
                ? "text-[#F3D37A]"
                : isPast
                  ? "text-zinc-500"
                  : "text-[#D4AF37]"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                isLive
                  ? "bg-red-500"
                  : isPast
                    ? "bg-zinc-600"
                    : "bg-[#D4AF37]"
              }`}
            />
            {timingHint}
          </span>
          <span className="truncate text-[10px] uppercase tracking-wider text-zinc-500">
            {EVENT_TIMEZONE.replace("_", " ")}
          </span>
        </div>
      </div>
    </article>
  );
}

export function EventsPage() {
  const { events } = useApp();
  const [activeTab, setActiveTab] = useState<EventStatus>("Upcoming");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Published real events saved via Admin Panel (Supabase or local store)
  const publishedEvents = useMemo(
    () => events.filter((ev) => ev.is_published !== false),
    [events]
  );

  const showingDemo = publishedEvents.length === 0;

  // Keep demo data strictly separate; only display when no saved published events exist
  const displayEvents: DisplayEvent[] = useMemo(() => {
    if (!showingDemo) return publishedEvents;
    return getDemoEvents();
  }, [publishedEvents, showingDemo]);

  // Automatic clock updates + exact boundary timer + focus/visibility refresh
  const nowMs = useLiveClock(displayEvents);

  const grouped = useMemo(
    () => partitionEventsByStatus(displayEvents, nowMs),
    [displayEvents, nowMs]
  );

  const activeConfig = TABS.find((t) => t.id === activeTab) || TABS[0];
  const activeEvents = grouped[activeTab];
  const EmptyIcon = activeConfig.icon;

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % TABS.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = TABS.length - 1;
    else return;

    e.preventDefault();
    setActiveTab(TABS[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div className="relative mx-auto w-full max-w-6xl rounded-3xl border border-[#2B2418] bg-[#0A0A0C] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.95)]">
      {/* Subtle ambient background glow & masked architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
      >
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(212,175,55,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,175,55,0.06) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse 75% 55% at 80% 0%, #000 0%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 55% at 80% 0%, #000 0%, transparent 75%)",
          }}
        />
        <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-[#D4AF37]/14 blur-3xl" />
        <div className="absolute -left-24 top-1/3 h-64 w-64 rounded-full bg-[#B88E28]/[0.07] blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#EAB949]/45 to-transparent" />
      </div>

      <div className="relative space-y-6 px-4 py-6 sm:space-y-8 sm:px-8 sm:py-10">
        {/* Premium Header */}
        <header className="space-y-6 border-b border-[#241F17] pb-6 sm:pb-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#17140E]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#EAB949] sm:text-[11px]">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#EAB949]" />
                  FinClub Schedule
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A251B] bg-[#121110]/90 px-3 py-1 text-[11px] font-medium text-zinc-400">
                  <Clock className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
                  {formatIstLiveClock(nowMs)}
                </span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[#FAF7F0] sm:text-4xl lg:text-[2.75rem]">
                Club{" "}
                <span className="bg-gradient-to-r from-[#F7E096] via-[#EAB949] to-[#B88E28] bg-clip-text text-transparent">
                  Events
                </span>
              </h1>

              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
                Discover upcoming workshops, live sessions, and past Finance Club gatherings.
                Schedules update automatically in IST with no refresh needed.
              </p>
            </div>

            {/* Segmented Navigation Tabs — guaranteed fit on mobile, tablet, and desktop */}
            <div
              role="tablist"
              aria-label="Event status tabs"
              className="grid w-full grid-cols-3 gap-1 rounded-2xl border border-[#2E281D] bg-[#11100F]/95 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:inline-flex sm:w-auto sm:gap-1 sm:p-1.5"
            >
              {TABS.map((tab, idx) => {
                const isSelected = activeTab === tab.id;
                const count = grouped[tab.id].length;
                const hasLivePulse = tab.id === "Live" && count > 0;

                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`events-tab-${tab.id.toLowerCase()}`}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    aria-controls={`events-panel-${tab.id.toLowerCase()}`}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`relative flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2.5 text-xs font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB949] sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm ${
                      isSelected
                        ? "bg-gradient-to-b from-[#F0C85A] to-[#C89A2A] font-semibold text-[#0A0A0C] shadow-[0_8px_22px_-8px_rgba(234,185,73,0.65),inset_0_1px_0_rgba(255,255,255,0.35)]"
                        : "text-zinc-400 hover:bg-[#1B1813] hover:text-[#F3D37A]"
                    }`}
                  >
                    {hasLivePulse && (
                      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                        <span
                          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                            isSelected ? "bg-[#0A0A0C]" : "bg-red-400"
                          }`}
                        />
                        <span
                          className={`relative inline-flex h-2 w-2 rounded-full ${
                            isSelected ? "bg-[#0A0A0C]" : "bg-red-500"
                          }`}
                        />
                      </span>
                    )}
                    <span className="truncate">{tab.label}</span>
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none sm:text-[11px] ${
                        isSelected
                          ? "bg-[#0A0A0C]/15 text-[#0A0A0C]"
                          : "bg-[#211E17] text-zinc-400"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Demo data disclosure banner (shown only when no real published events exist) */}
        {showingDemo && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#D4AF37]/25 bg-[#15120D]/90 px-4 py-3 text-xs text-zinc-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#EAB949]" aria-hidden="true" />
            <p className="leading-relaxed">
              Showing <span className="font-semibold text-[#F3D37A]">demo preview events</span>{" "}
              (reference items from the previous repository plus two fictional sample entries).
              They are never written to the database and disappear automatically once an admin
              publishes real events.
            </p>
          </div>
        )}

        {/* Active Tab Panel */}
        <section
          id={`events-panel-${activeTab.toLowerCase()}`}
          role="tabpanel"
          aria-labelledby={`events-tab-${activeTab.toLowerCase()}`}
          className="min-h-[300px]"
        >
          {activeEvents.length === 0 ? (
            <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#342D20] bg-gradient-to-b from-[#131210] to-[#0E0E10] px-6 py-16 text-center sm:py-20">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-36 w-36 rounded-full bg-[#D4AF37]/[0.07] blur-2xl"
              />
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D4AF37]/35 bg-[#1A160E] text-[#EAB949] shadow-[0_0_24px_-6px_rgba(212,175,55,0.45)]">
                <EmptyIcon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="relative mt-5 font-display text-lg font-semibold text-[#FAF7F0]">
                {activeConfig.emptyTitle}
              </h2>
              <p className="relative mt-2 max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">
                {activeConfig.emptyMessage}
              </p>
              <span className="relative mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#2B251B] bg-[#141310] px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                <Clock className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
                Auto-updates in IST
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {activeEvents.map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  status={computeEventStatus(ev, nowMs)}
                  nowMs={nowMs}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
