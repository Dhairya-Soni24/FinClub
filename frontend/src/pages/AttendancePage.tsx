import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  BookOpen,
  Calendar,
  CalendarCheck2,
  CalendarX2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  GraduationCap,
  MapPin,
  Mic,
  Presentation,
  Search,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AttendanceTab } from "./admin/ContentTabs";
import {
  formatAttendanceDate,
  getTurnoutMeta,
  useAnimatedNumber,
  useAnimatedWidth,
} from "../components/attendance/attendanceUtils";
import type { EventRecord } from "../types/cms";

type FilterStatus = "ALL" | "attended" | "missed";
type ViewMode = "overview" | "manage";

interface AttendanceEntry {
  id: string;
  eventId: string;
  eventTitle: string;
  date: string;
  time?: string;
  location?: string;
  category: string;
  bannerUrl?: string;
  status: "attended" | "missed";
  presentCount?: number;
  totalMembers?: number;
  source: "session" | "registration";
}

function getCategoryMeta(category: string): {
  icon: React.ElementType;
  iconClass: string;
  badgeClass: string;
} {
  const key = (category || "Event").toLowerCase();
  if (key.includes("workshop")) {
    return {
      icon: Presentation,
      iconClass: "border-sky-400/20 bg-sky-500/10 text-sky-300",
      badgeClass: "border-sky-400/20 bg-sky-500/10 text-sky-300/90",
    };
  }
  if (key.includes("seminar") || key.includes("webinar") || key.includes("talk")) {
    return {
      icon: Mic,
      iconClass: "border-[#C8A85C]/25 bg-[#C8A85C]/10 text-[#E5CF95]",
      badgeClass: "border-[#C8A85C]/25 bg-[#C8A85C]/10 text-[#E5CF95]",
    };
  }
  if (key.includes("competition") || key.includes("quiz") || key.includes("hackathon")) {
    return {
      icon: Trophy,
      iconClass: "border-rose-400/20 bg-rose-500/10 text-rose-300",
      badgeClass: "border-rose-400/20 bg-rose-500/10 text-rose-300/90",
    };
  }
  if (key.includes("guest") || key.includes("lecture")) {
    return {
      icon: GraduationCap,
      iconClass: "border-violet-400/20 bg-violet-500/10 text-violet-300",
      badgeClass: "border-violet-400/20 bg-violet-500/10 text-violet-300/90",
    };
  }
  if (key.includes("social") || key.includes("network") || key.includes("meetup")) {
    return {
      icon: Users,
      iconClass: "border-emerald-400/20 bg-emerald-500/10 text-emerald-300",
      badgeClass: "border-emerald-400/20 bg-emerald-500/10 text-emerald-300/90",
    };
  }
  if (key.includes("panel") || key.includes("discussion")) {
    return {
      icon: BookOpen,
      iconClass: "border-indigo-400/20 bg-indigo-500/10 text-indigo-300",
      badgeClass: "border-indigo-400/20 bg-indigo-500/10 text-indigo-300/90",
    };
  }
  return {
    icon: TrendingUp,
    iconClass: "border-[#C8A85C]/25 bg-[#C8A85C]/10 text-[#E5CF95]",
    badgeClass: "border-[#C8A85C]/25 bg-[#C8A85C]/10 text-[#E5CF95]",
  };
}

function getStandingCopy(pct: number, total: number): string {
  if (total === 0) return "Attend FinClub sessions to begin tracking your participation rate.";
  if (pct >= 80) return "Consistent presence across club sessions this semester.";
  if (pct >= 60) return "Solid momentum — attend upcoming sessions to reach 80%+.";
  return "Join the next few sessions to lift your attendance standing.";
}

function AttendanceProgressRing({
  percentage,
  strokeColor,
}: {
  percentage: number;
  strokeColor: string;
}) {
  const animatedPct = useAnimatedNumber(percentage, 520);
  const animatedArc = useAnimatedWidth(percentage, 80);
  const size = 120;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (animatedArc / 100) * circumference;

  return (
    <div className="relative flex shrink-0 items-center justify-center">
      <div className="absolute inset-2 rounded-full bg-[#090E1C]/60 ring-1 ring-white/[0.04]" />
      <svg width={size} height={size} className="relative -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148,163,184,0.12)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1), stroke 350ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-[26px] font-bold leading-none tracking-tight text-white tabular-nums">
          {animatedPct}
          <span className="text-base font-semibold text-slate-400">%</span>
        </span>
        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          Attendance
        </span>
      </div>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading attendance data">
      <div className="rounded-2xl border border-white/[0.07] bg-[#0F1629]/80 p-7">
        <div className="flex flex-col items-center gap-6 md:flex-row md:gap-9">
          <div className="skeleton-shimmer h-36 w-36 shrink-0 rounded-full" />
          <div className="w-full flex-1 space-y-3">
            <div className="skeleton-shimmer h-5 w-32 rounded-full" />
            <div className="skeleton-shimmer h-7 w-64 rounded-lg" />
            <div className="skeleton-shimmer h-4 w-80 max-w-full rounded-lg" />
            <div className="skeleton-shimmer mt-4 h-3 w-full rounded-full" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-white/[0.07] bg-[#0F1629]/80 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-3.5 w-20 rounded" />
              <div className="skeleton-shimmer h-8 w-8 rounded-lg" />
            </div>
            <div className="skeleton-shimmer h-8 w-14 rounded-lg" />
            <div className="skeleton-shimmer h-3 w-24 rounded" />
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton-shimmer h-20 w-full rounded-2xl border border-white/[0.06]" />
        ))}
      </div>
    </div>
  );
}

export function AttendancePage() {
  const { loading, user, isAdmin, events, members, attendance, registrations } = useApp();
  const [viewMode, setViewMode] = useState<ViewMode>("overview");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState<string>("auto");

  // Resolve whose attendance to display (defaults to logged-in user)
  const ownMember = useMemo(() => {
    if (!user) return null;
    const emailLower = user.email.toLowerCase();
    const nameLower = (user.full_name || "").trim().toLowerCase();
    return (
      members.find((m) => m.email && m.email.toLowerCase() === emailLower) ||
      (nameLower ? members.find((m) => m.name.trim().toLowerCase() === nameLower) : undefined) ||
      null
    );
  }, [members, user]);

  const activeMember = useMemo(() => {
    if (isAdmin && selectedMemberId !== "auto") {
      if (selectedMemberId === "all") return null;
      return members.find((m) => m.id === selectedMemberId) || null;
    }
    return ownMember;
  }, [isAdmin, members, ownMember, selectedMemberId]);

  const isClubOverview =
    !activeMember &&
    (selectedMemberId === "all" ||
      (isAdmin && selectedMemberId === "auto" && !ownMember));

  const targetEmail = useMemo(() => {
    if (activeMember?.email) return activeMember.email.toLowerCase();
    if (!isClubOverview && user?.email) return user.email.toLowerCase();
    return "";
  }, [activeMember, isClubOverview, user]);

  const eventsById = useMemo(() => {
    const map = new Map<string, EventRecord>();
    events.forEach((ev) => map.set(ev.id, ev));
    return map;
  }, [events]);

  // Build real attendance entries exclusively from existing AppContext data
  const entries = useMemo<AttendanceEntry[]>(() => {
    const result: AttendanceEntry[] = [];
    const seenEventIds = new Set<string>();

    const relevantRegs = targetEmail
      ? registrations.filter((r) => r.attendee_email.toLowerCase() === targetEmail)
      : [];

    attendance.forEach((rec) => {
      const ev = eventsById.get(rec.event_id);
      seenEventIds.add(rec.event_id);

      let attended = false;
      if (isClubOverview) {
        attended = rec.present_ids.length > 0;
      } else {
        const matchedInSession = activeMember ? rec.present_ids.includes(activeMember.id) : false;
        const matchedByCheckIn = relevantRegs.some(
          (r) => r.event_id === rec.event_id && r.status === "attended"
        );
        attended = matchedInSession || matchedByCheckIn;
      }

      result.push({
        id: rec.id,
        eventId: rec.event_id,
        eventTitle: rec.event_title || ev?.title || "Club Session",
        date: rec.date || ev?.event_date || "",
        time: ev?.event_time,
        location: ev?.location,
        category: ev?.type || "Event",
        bannerUrl: ev?.banner_url,
        status: attended ? "attended" : "missed",
        presentCount: rec.present_ids.length,
        totalMembers: members.length,
        source: "session",
      });
    });

    relevantRegs.forEach((reg) => {
      if (seenEventIds.has(reg.event_id)) return;
      const ev = eventsById.get(reg.event_id);
      if (reg.status === "attended" || ev?.status === "Past") {
        seenEventIds.add(reg.event_id);
        result.push({
          id: `reg_${reg.id}`,
          eventId: reg.event_id,
          eventTitle: ev?.title || "Club Event",
          date: ev?.event_date || reg.checked_in_at || reg.created_at,
          time: ev?.event_time,
          location: ev?.location,
          category: ev?.type || "Event",
          bannerUrl: ev?.banner_url,
          status: reg.status === "attended" ? "attended" : "missed",
          source: "registration",
        });
      }
    });

    return result.sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [activeMember, attendance, eventsById, isClubOverview, members.length, registrations, targetEmail]);

  const stats = useMemo(() => {
    const total = entries.length;
    const attended = entries.filter((e) => e.status === "attended").length;
    const missed = total - attended;

    let percentage = 0;
    if (isClubOverview && total > 0 && members.length > 0) {
      const sumRates = entries.reduce(
        (acc, e) => acc + ((e.presentCount ?? 0) / members.length) * 100,
        0
      );
      percentage = Math.round(sumRates / total);
    } else if (total > 0) {
      percentage = Math.round((attended / total) * 100);
    }

    return { total, attended, missed, percentage };
  }, [entries, isClubOverview, members.length]);

  const animatedTotal = useAnimatedNumber(stats.total, 360);
  const animatedAttended = useAnimatedNumber(stats.attended, 360);
  const animatedMissed = useAnimatedNumber(stats.missed, 360);
  const animatedRate = useAnimatedNumber(stats.percentage, 480);

  const attendedPctTarget = stats.total ? (stats.attended / stats.total) * 100 : 0;
  const missedPctTarget = stats.total ? (stats.missed / stats.total) * 100 : 0;
  const attendedPctBar = useAnimatedWidth(attendedPctTarget, 90);
  const missedPctBar = useAnimatedWidth(missedPctTarget, 90);

  const standing = getTurnoutMeta(stats.percentage, stats.total);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesStatus = statusFilter === "ALL" || entry.status === statusFilter;
      const matchesSearch =
        !q ||
        entry.eventTitle.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [entries, searchQuery, statusFilter]);

  return (
    <div className="relative mx-auto max-w-5xl space-y-4 pb-8 animate-fade-up">
      {/* Subtle ambient top lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[360px] bg-[radial-gradient(ellipse_55%_45%_at_50%_-10%,rgba(200,168,92,0.08),transparent_70%)]"
      />

      {/* Refined Compact SaaS Header */}
      <header className="flex flex-col gap-3 border-b border-white/[0.07] pb-3.5 sm:flex-row sm:items-end sm:justify-between sm:pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C8A85C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C8A85C]" />
            FinClub · Attendance
          </div>
          <h1 className="font-display text-[clamp(1.375rem,1.8vw,1.75rem)] font-bold leading-tight tracking-[-0.025em] text-white">
            My Attendance
          </h1>
          <p className="max-w-xl text-xs leading-snug text-slate-400 sm:text-[13px]">
            Track your participation rate, session history, and event check-ins across the semester.
          </p>
        </div>

        {/* Elevated Segmented Tab Switcher (Admin) */}
        {isAdmin && (
          <div
            role="tablist"
            aria-label="Attendance view"
            className="inline-flex w-full shrink-0 rounded-xl border border-white/[0.08] bg-[#080D1B] p-1 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset] sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "overview"}
              onClick={() => setViewMode("overview")}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-[0.98] sm:flex-none ${
                viewMode === "overview"
                  ? "bg-gradient-to-b from-[#DFC583] to-[#C2A052] text-[#090E1C] shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_6px_18px_-6px_rgba(200,168,92,0.5)]"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              My Attendance
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "manage"}
              onClick={() => setViewMode("manage")}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-[0.98] sm:flex-none ${
                viewMode === "manage"
                  ? "bg-gradient-to-b from-[#DFC583] to-[#C2A052] text-[#090E1C] shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_6px_18px_-6px_rgba(200,168,92,0.5)]"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              Mark Attendance
            </button>
          </div>
        )}
      </header>

      {viewMode === "manage" && isAdmin ? (
        <div key="manage" className="animate-fade-up">
          <AttendanceTab />
        </div>
      ) : loading ? (
        <OverviewSkeleton />
      ) : (
        <div key="overview" className="space-y-3.5 animate-fade-up sm:space-y-4">
          {/* Subtle Admin Profile Switcher */}
          {isAdmin && members.length > 0 && (
            <div className="flex flex-col gap-2.5 rounded-2xl border border-white/[0.07] bg-[#0F1629]/85 px-3.5 py-2 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset] sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-xs text-slate-300">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[#C8A85C]/25 bg-[#C8A85C]/10 text-[#E5CF95]">
                  <UserCheck className="h-3.5 w-3.5" />
                </div>
                <span className="leading-snug">
                  {activeMember ? (
                    <>
                      Viewing profile:{" "}
                      <strong className="font-semibold text-white">{activeMember.name}</strong>
                      {activeMember.email && (
                        <span className="text-slate-400"> · {activeMember.email}</span>
                      )}
                    </>
                  ) : (
                    <>
                      Viewing <strong className="font-semibold text-white">all recorded sessions</strong>
                      <span className="text-slate-400"> — choose a member to inspect individual status</span>
                    </>
                  )}
                </span>
              </div>
              <select
                className="w-full rounded-xl border border-white/[0.09] bg-[#090E1C] px-3 py-1.5 text-xs text-slate-200 transition focus:border-[#C8A85C]/60 focus:outline-none focus:ring-2 focus:ring-[#C8A85C]/20 sm:w-56"
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                aria-label="Filter attendance by member"
              >
                <option value="auto">
                  {ownMember ? `My Profile (${ownMember.name})` : "All Recorded Sessions"}
                </option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.year})
                  </option>
                ))}
                {ownMember && <option value="all">All Recorded Sessions</option>}
              </select>
            </div>
          )}

          {/* Hero Progress Analytics Card */}
          <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#141D35] via-[#10182C] to-[#0C1222] px-5 py-4 shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_24px_48px_-24px_rgba(0,0,0,0.85)] sm:px-6 sm:py-[clamp(1rem,2vh,1.375rem)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(200,168,92,0.10),transparent_68%)]"
            />
            <div className="relative flex flex-col items-center gap-4 md:flex-row md:gap-7">
              <AttendanceProgressRing
                percentage={stats.percentage}
                strokeColor={standing.stroke}
              />

              <div className="w-full flex-1 space-y-3 text-center md:text-left">
                <div className="space-y-1">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide transition-colors duration-300 ${standing.badgeClass}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${standing.dotClass}`} />
                    {standing.label}
                  </span>
                  <h2 className="font-display text-[clamp(1.125rem,1.4vw,1.375rem)] font-semibold tracking-tight text-white">
                    {isClubOverview ? "Average Session Turnout" : "Participation Overview"}
                  </h2>
                  <p className="text-xs text-slate-400 sm:text-[13px]">
                    {getStandingCopy(stats.percentage, stats.total)}
                  </p>
                </div>

                {/* Segmented Progress Bar with 75% Benchmark Marker */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium tabular-nums">
                    <span className="inline-flex items-center gap-1.5 text-emerald-300/95">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      {isClubOverview ? "Active Sessions" : "Attended"}: {animatedAttended}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-rose-300/95">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                      {isClubOverview ? "Zero Turnout" : "Missed"}: {animatedMissed}
                    </span>
                  </div>
                  <div className="relative flex h-2 w-full overflow-hidden rounded-full bg-[#090E1C] ring-1 ring-inset ring-white/[0.06]">
                    {stats.total > 0 && (
                      <>
                        {stats.attended > 0 && (
                          <div
                            className={`h-full transition-all duration-700 ease-out ${
                              stats.missed === 0 ? "rounded-full" : "rounded-l-full"
                            } ${standing.barClass}`}
                            style={{ width: `${attendedPctBar}%` }}
                          />
                        )}
                        {stats.missed > 0 && (
                          <div
                            className={`h-full bg-rose-500/60 transition-all duration-700 ease-out ${
                              stats.attended === 0 ? "rounded-full" : "rounded-r-full"
                            }`}
                            style={{ width: `${missedPctBar}%` }}
                          />
                        )}
                      </>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 left-3/4 w-px bg-white/30"
                      title="75% benchmark"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                    <span>0%</span>
                    <span>75% benchmark</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4 Animated Summary Stat Cards */}
          <section className="grid grid-cols-2 gap-3 sm:gap-3.5 lg:grid-cols-4">
            <div className="group rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#131C33] to-[#0F1629] p-3.5 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_14px_30px_-20px_rgba(0,0,0,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.14] sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">Total Events</span>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-400/15 bg-sky-500/10 text-sky-300 transition-transform duration-200 group-hover:scale-105">
                  <Calendar className="h-3.5 w-3.5" />
                </div>
              </div>
              <div className="mt-2.5 font-display text-[clamp(1.5rem,1.9vw,1.75rem)] font-bold leading-none tracking-tight text-white tabular-nums">
                {animatedTotal}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Recorded sessions</div>
            </div>

            <div className="group rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#131C33] to-[#0F1629] p-3.5 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_14px_30px_-20px_rgba(0,0,0,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/25 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">
                  {isClubOverview ? "Active Sessions" : "Events Attended"}
                </span>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-400/15 bg-emerald-500/10 text-emerald-300 transition-transform duration-200 group-hover:scale-105">
                  <CalendarCheck2 className="h-3.5 w-3.5" />
                </div>
              </div>
              <div className="mt-2.5 font-display text-[clamp(1.5rem,1.9vw,1.75rem)] font-bold leading-none tracking-tight text-emerald-300 tabular-nums">
                {animatedAttended}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {isClubOverview ? "With check-ins logged" : "Marked present"}
              </div>
            </div>

            <div className="group rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#131C33] to-[#0F1629] p-3.5 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_14px_30px_-20px_rgba(0,0,0,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-400/25 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">
                  {isClubOverview ? "Zero Turnout" : "Events Missed"}
                </span>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-rose-400/15 bg-rose-500/10 text-rose-300 transition-transform duration-200 group-hover:scale-105">
                  <CalendarX2 className="h-3.5 w-3.5" />
                </div>
              </div>
              <div className="mt-2.5 font-display text-[clamp(1.5rem,1.9vw,1.75rem)] font-bold leading-none tracking-tight text-rose-300 tabular-nums">
                {animatedMissed}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {isClubOverview ? "No members marked" : "Absent sessions"}
              </div>
            </div>

            <div className="group rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#131C33] to-[#0F1629] p-3.5 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_14px_30px_-20px_rgba(0,0,0,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C8A85C]/30 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">Attendance Rate</span>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#C8A85C]/20 bg-[#C8A85C]/10 text-[#E5CF95] transition-transform duration-200 group-hover:scale-105">
                  <TrendingUp className="h-3.5 w-3.5" />
                </div>
              </div>
              <div
                className={`mt-2.5 font-display text-[clamp(1.5rem,1.9vw,1.75rem)] font-bold leading-none tracking-tight tabular-nums transition-colors duration-300 ${standing.textClass}`}
              >
                {animatedRate}%
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {stats.total === 0 ? "Awaiting sessions" : standing.label}
              </div>
            </div>
          </section>

          {/* Attendance History Section */}
          <section className="space-y-3 pt-0.5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold tracking-tight text-white">
                  Attendance History
                </h2>
                <p className="text-xs text-slate-400">
                  {entries.length === 0
                    ? "Past and recorded FinClub sessions will appear here."
                    : `Showing ${filteredEntries.length} of ${entries.length} event${
                        entries.length === 1 ? "" : "s"
                      }`}
                </p>
              </div>
            </div>

            {/* Filters & Search Toolbar */}
            <div className="flex flex-col gap-2.5 rounded-2xl border border-white/[0.07] bg-[#0F1629]/90 p-2.5 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset] md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: "ALL", label: "All Events", count: stats.total },
                    { key: "attended", label: "Attended", count: stats.attended },
                    { key: "missed", label: "Missed", count: stats.missed },
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.key;
                  const activeStyle =
                    tab.key === "attended"
                      ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                      : tab.key === "missed"
                      ? "border-rose-400/35 bg-rose-500/15 text-rose-200"
                      : "border-[#C8A85C]/50 bg-[#C8A85C]/15 text-[#E5CF95]";
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-[0.98] ${
                        active
                          ? activeStyle
                          : "border-white/[0.07] bg-[#090E1C]/80 text-slate-400 hover:border-white/[0.15] hover:text-slate-100"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none tabular-nums ${
                          active ? "bg-white/10 text-white" : "bg-white/[0.05] text-slate-400"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search events by name…"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#090E1C] py-1.5 pl-9 pr-9 text-xs text-slate-100 placeholder-slate-500 transition focus:border-[#C8A85C]/60 focus:outline-none focus:ring-2 focus:ring-[#C8A85C]/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Event Attendance Cards / Empty States */}
            {entries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0F1629]/70 px-6 py-14 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C8A85C]/25 bg-[#C8A85C]/10 text-[#E5CF95]">
                  <CalendarCheck2 className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-white">
                  No Attendance History Yet
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
                  Once events are completed and attendance is recorded, every session you attended or missed will appear here.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to="/events"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#DFC583] to-[#C2A052] px-4 py-2 text-xs font-semibold text-[#090E1C] shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_8px_22px_-8px_rgba(200,168,92,0.5)] transition hover:from-[#EAD69F] hover:to-[#CBA85A] active:scale-[0.98]"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Explore Events
                  </Link>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setViewMode("manage")}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/[0.10] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/[0.18] hover:bg-white/[0.08]"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      Mark First Session
                    </button>
                  )}
                </div>
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0F1629]/60 px-6 py-12 text-center animate-pop-in">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.05] text-slate-400">
                  <Search className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-white">
                  No matching events
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-xs text-slate-400">
                  Try adjusting your search query or switching status filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("ALL");
                    setSearchQuery("");
                  }}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-white/[0.10] bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-white/[0.18] hover:bg-white/[0.08]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredEntries.map((entry) => {
                  const catMeta = getCategoryMeta(entry.category);
                  const CatIcon = catMeta.icon;
                  const isAttended = entry.status === "attended";
                  const turnoutPct =
                    entry.totalMembers && entry.totalMembers > 0
                      ? Math.round(((entry.presentCount ?? 0) / entry.totalMembers) * 100)
                      : 0;

                  return (
                    <article
                      key={entry.id}
                      className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#131C33] to-[#0F1629] p-3.5 shadow-[0_1px_0_rgba(255,255,255,0.035)_inset,0_12px_28px_-22px_rgba(0,0,0,0.85)] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.14] hover:from-[#16203A] hover:to-[#11192E] sm:px-4 sm:py-3.5"
                    >
                      <div
                        className={`absolute inset-y-2.5 left-0 w-[3px] rounded-r-full transition-opacity ${
                          isAttended ? "bg-emerald-400/80" : "bg-rose-400/75"
                        }`}
                      />

                      <div className="flex flex-col gap-3 pl-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-3.5">
                          {entry.bannerUrl ? (
                            <img
                              src={entry.bannerUrl}
                              alt={entry.eventTitle}
                              className="h-10 w-10 shrink-0 rounded-xl border border-white/[0.08] object-cover"
                            />
                          ) : (
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${catMeta.iconClass}`}
                            >
                              <CatIcon className="h-[18px] w-[18px]" />
                            </div>
                          )}

                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate font-display text-[15px] font-semibold tracking-tight text-white sm:text-base">
                                {entry.eventTitle}
                              </h3>
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide ${catMeta.badgeClass}`}
                              >
                                {entry.category}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 tabular-nums">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                                {formatAttendanceDate(entry.date)}
                              </span>
                              {entry.time && (
                                <span className="inline-flex items-center gap-1.5">
                                  <Clock className="h-3.5 w-3.5 text-slate-500" />
                                  {entry.time}
                                </span>
                              )}
                              {entry.location && (
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                                  {entry.location}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/[0.06] pt-3 sm:flex-col sm:items-end sm:gap-1.5 sm:border-t-0 sm:pt-0">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                              isAttended
                                ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-300"
                                : "border-rose-400/25 bg-rose-500/10 text-rose-300"
                            }`}
                          >
                            {isAttended ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" />
                            )}
                            {isAttended ? "Attended" : "Missed"}
                          </span>

                          {isClubOverview && entry.source === "session" && (
                            <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                              {entry.presentCount ?? 0}/{entry.totalMembers ?? 0} present ({turnoutPct}%)
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
