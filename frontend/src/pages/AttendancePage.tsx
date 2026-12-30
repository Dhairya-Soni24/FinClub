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
  Sparkles,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AttendanceTab } from "./admin/ContentTabs";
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
      iconClass: "bg-sky-500/15 text-sky-300 border-sky-500/25",
      badgeClass: "bg-sky-500/10 text-sky-300 border-sky-500/25",
    };
  }
  if (key.includes("seminar") || key.includes("webinar") || key.includes("talk")) {
    return {
      icon: Mic,
      iconClass: "bg-amber-500/15 text-[#F2D57E] border-[#D4AF37]/30",
      badgeClass: "bg-[#D4AF37]/10 text-[#F2D57E] border-[#D4AF37]/30",
    };
  }
  if (key.includes("competition") || key.includes("quiz") || key.includes("hackathon")) {
    return {
      icon: Trophy,
      iconClass: "bg-rose-500/15 text-rose-300 border-rose-500/25",
      badgeClass: "bg-rose-500/10 text-rose-300 border-rose-500/25",
    };
  }
  if (key.includes("guest") || key.includes("lecture")) {
    return {
      icon: GraduationCap,
      iconClass: "bg-violet-500/15 text-violet-300 border-violet-500/25",
      badgeClass: "bg-violet-500/10 text-violet-300 border-violet-500/25",
    };
  }
  if (key.includes("social") || key.includes("network") || key.includes("meetup")) {
    return {
      icon: Users,
      iconClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
      badgeClass: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
    };
  }
  if (key.includes("panel") || key.includes("discussion")) {
    return {
      icon: BookOpen,
      iconClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/25",
      badgeClass: "bg-indigo-500/10 text-indigo-300 border-indigo-500/25",
    };
  }
  return {
    icon: TrendingUp,
    iconClass: "bg-[#D4AF37]/15 text-[#F2D57E] border-[#D4AF37]/30",
    badgeClass: "bg-[#D4AF37]/10 text-[#F2D57E] border-[#D4AF37]/30",
  };
}

function formatDisplayDate(raw: string): string {
  if (!raw) return "Date TBD";
  const parsed = new Date(raw.length === 10 ? `${raw}T00:00:00` : raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStandingMeta(pct: number, total: number) {
  if (total === 0) {
    return {
      label: "No records yet",
      sub: "Attend FinClub sessions to start building your track record.",
      stroke: "#475569",
      textClass: "text-slate-300",
      badgeClass: "border-slate-700 bg-slate-800/70 text-slate-300",
      barClass: "bg-slate-600",
    };
  }
  if (pct >= 80) {
    return {
      label: "Excellent Standing",
      sub: "You're consistently showing up and leading the way.",
      stroke: "#34d399",
      textClass: "text-emerald-300",
      badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      barClass: "bg-gradient-to-r from-emerald-500 to-teal-300",
    };
  }
  if (pct >= 60) {
    return {
      label: "On Track",
      sub: "Great momentum — keep attending upcoming sessions to stay ahead.",
      stroke: "#D4AF37",
      textClass: "text-[#F2D57E]",
      badgeClass: "border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F2D57E]",
      barClass: "bg-gradient-to-r from-[#D4AF37] to-[#F2D57E]",
    };
  }
  return {
    label: "Needs Attention",
    sub: "Join the next few events to boost your attendance score.",
    stroke: "#fb7185",
    textClass: "text-rose-300",
    badgeClass: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    barClass: "bg-gradient-to-r from-rose-500 to-amber-400",
  };
}

function AttendanceProgressRing({
  percentage,
  strokeColor,
}: {
  percentage: number;
  strokeColor: string;
}) {
  const size = 148;
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex shrink-0 items-center justify-center">
      <svg width={size} height={size} className="-rotate-90 drop-shadow-sm">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1e293b"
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
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-3xl font-bold tracking-tight text-white">
          {clamped}%
        </span>
        <span className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
          Rate
        </span>
      </div>
    </div>
  );
}

export function AttendancePage() {
  const { user, isAdmin, events, members, attendance, registrations } = useApp();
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

    // Include event registrations not yet captured in attendance sessions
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

  // Compute summary metrics from real records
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

  const standing = getStandingMeta(stats.percentage, stats.total);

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

  const attendedPctBar = stats.total ? (stats.attended / stats.total) * 100 : 0;
  const missedPctBar = stats.total ? (stats.missed / stats.total) * 100 : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-4">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F2D57E]">
            <Sparkles className="h-3 w-3" />
            Student Participation
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            My Attendance
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-slate-400">
            Track your FinClub event participation, attendance rate, and complete session history in one place.
          </p>
        </div>

        {/* Admin View Switcher (keeps existing Mark Attendance functionality intact) */}
        {isAdmin && (
          <div className="inline-flex w-full shrink-0 rounded-xl border border-[#25304D] bg-[#0e1424] p-1 sm:w-auto">
            <button
              type="button"
              onClick={() => setViewMode("overview")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:flex-none ${
                viewMode === "overview"
                  ? "bg-[#D4AF37] text-[#0B1020] shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              My Attendance
            </button>
            <button
              type="button"
              onClick={() => setViewMode("manage")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:flex-none ${
                viewMode === "manage"
                  ? "bg-[#D4AF37] text-[#0B1020] shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              Mark Attendance
            </button>
          </div>
        )}
      </div>

      {viewMode === "manage" && isAdmin ? (
        <AttendanceTab />
      ) : (
        <>
          {/* Optional Admin Preview Selector when viewing members' attendance */}
          {isAdmin && members.length > 0 && (
            <div className="flex flex-col gap-3 rounded-2xl border border-[#25304D] bg-[#121829]/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-xs text-slate-300">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37]/15 text-[#F2D57E]">
                  <UserCheck className="h-3.5 w-3.5" />
                </div>
                <span>
                  {activeMember ? (
                    <>
                      Viewing attendance for{" "}
                      <strong className="font-semibold text-white">{activeMember.name}</strong>
                      {activeMember.email && (
                        <span className="text-slate-400"> ({activeMember.email})</span>
                      )}
                    </>
                  ) : (
                    <>
                      Showing <strong className="font-semibold text-white">all recorded sessions</strong>
                      <span className="text-slate-400"> — select a member to view individual status</span>
                    </>
                  )}
                </span>
              </div>
              <select
                className="input-base py-1.5 text-xs sm:w-56"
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

          {/* Hero Attendance Progress Card */}
          <section className="relative overflow-hidden rounded-3xl border border-[#25304D] bg-gradient-to-br from-[#172038] via-[#121829] to-[#0d1324] p-6 shadow-xl shadow-black/25 sm:p-8">
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#D4AF37]/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-emerald-500/5 blur-3xl" />

            <div className="relative flex flex-col items-center gap-6 md:flex-row md:gap-8">
              <AttendanceProgressRing
                percentage={stats.percentage}
                strokeColor={standing.stroke}
              />

              <div className="flex-1 space-y-4 text-center md:text-left">
                <div className="space-y-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${standing.badgeClass}`}
                  >
                    <Award className="h-3.5 w-3.5" />
                    {standing.label}
                  </span>
                  <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                    {isClubOverview ? "Average Session Turnout" : "Your Participation Overview"}
                  </h2>
                  <p className="text-sm text-slate-400">{standing.sub}</p>
                </div>

                {/* Segmented visual progress bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-emerald-300">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      {isClubOverview ? "Sessions with Check-ins" : "Attended"}: {stats.attended}
                    </span>
                    <span className="flex items-center gap-1.5 text-rose-300">
                      <span className="h-2 w-2 rounded-full bg-rose-400" />
                      {isClubOverview ? "Zero Turnout" : "Missed"}: {stats.missed}
                    </span>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800/90 p-0.5 ring-1 ring-inset ring-white/5">
                    {stats.total > 0 ? (
                      <>
                        {stats.attended > 0 && (
                          <div
                            className={`h-full rounded-l-full transition-all duration-700 ease-out ${
                              stats.missed === 0 ? "rounded-r-full" : ""
                            } ${standing.barClass}`}
                            style={{ width: `${attendedPctBar}%` }}
                          />
                        )}
                        {stats.missed > 0 && (
                          <div
                            className={`h-full bg-rose-500/75 transition-all duration-700 ease-out ${
                              stats.attended === 0 ? "rounded-l-full rounded-r-full" : "rounded-r-full"
                            }`}
                            style={{ width: `${missedPctBar}%` }}
                          />
                        )}
                      </>
                    ) : (
                      <div className="h-full w-0 rounded-full" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>0%</span>
                    <span>Target benchmark: 75%</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4 Summary Stat Cards */}
          <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <div className="group rounded-2xl border border-[#25304D] bg-[#121829]/90 p-5 shadow-lg shadow-black/20 transition duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37]/40 hover:bg-[#151d32]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Total Events</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300 transition group-hover:scale-105">
                  <Calendar className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-white">{stats.total}</div>
              <div className="mt-1 text-[11px] text-slate-500">Recorded sessions</div>
            </div>

            <div className="group rounded-2xl border border-[#25304D] bg-[#121829]/90 p-5 shadow-lg shadow-black/20 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:bg-[#151d32]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  {isClubOverview ? "Active Sessions" : "Events Attended"}
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 transition group-hover:scale-105">
                  <CalendarCheck2 className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-emerald-300">
                {stats.attended}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {isClubOverview ? "With attendees checked in" : "Marked present"}
              </div>
            </div>

            <div className="group rounded-2xl border border-[#25304D] bg-[#121829]/90 p-5 shadow-lg shadow-black/20 transition duration-200 hover:-translate-y-0.5 hover:border-rose-500/40 hover:bg-[#151d32]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  {isClubOverview ? "No Check-ins" : "Events Missed"}
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300 transition group-hover:scale-105">
                  <CalendarX2 className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-rose-300">
                {stats.missed}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {isClubOverview ? "0 members marked" : "Absent sessions"}
              </div>
            </div>

            <div className="group rounded-2xl border border-[#25304D] bg-[#121829]/90 p-5 shadow-lg shadow-black/20 transition duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37]/50 hover:bg-[#151d32]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">Attendance Rate</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#F2D57E] transition group-hover:scale-105">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <div className={`mt-3 font-display text-3xl font-bold ${standing.textClass}`}>
                {stats.percentage}%
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {stats.total === 0 ? "Waiting for sessions" : standing.label}
              </div>
            </div>
          </section>

          {/* Attendance History Section */}
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Attendance History</h2>
                <p className="text-xs text-slate-400">
                  {entries.length === 0
                    ? "Your past and recorded club events will appear here."
                    : `Showing ${filteredEntries.length} of ${entries.length} event${
                        entries.length === 1 ? "" : "s"
                      }`}
                </p>
              </div>
            </div>

            {/* Filters & Search Toolbar */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#25304D] bg-[#121829]/80 p-3 shadow-md shadow-black/15 md:flex-row md:items-center md:justify-between">
              {/* Filter Pills */}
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
                      ? "bg-emerald-500/20 text-emerald-200 border-emerald-500/40"
                      : tab.key === "missed"
                      ? "bg-rose-500/20 text-rose-200 border-rose-500/40"
                      : "bg-[#D4AF37] text-[#0B1020] border-[#D4AF37]";
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                        active
                          ? activeStyle
                          : "border-slate-700/80 bg-[#0d1428] text-slate-300 hover:border-slate-600 hover:text-white"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                          active
                            ? tab.key === "ALL"
                              ? "bg-[#0B1020]/20 text-[#0B1020]"
                              : "bg-black/25 text-white"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search Input */}
              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search events by name…"
                  className="input-base py-2 pl-9 pr-9"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Event Attendance Cards / Empty States */}
            {entries.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#25304D] bg-gradient-to-b from-[#121829]/80 to-[#0d1428]/60 px-6 py-14 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 text-[#F2D57E]">
                  <CalendarCheck2 className="h-8 w-8" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-white">
                  No Attendance History Yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                  Once events are completed and attendance is recorded, every session you attended or missed will show up right here.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link to="/events" className="btn-primary">
                    <Calendar className="h-4 w-4" />
                    Explore Events
                  </Link>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setViewMode("manage")}
                      className="btn-secondary"
                    >
                      <ClipboardCheck className="h-4 w-4" />
                      Mark First Session
                    </button>
                  )}
                </div>
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#25304D] bg-[#121829]/60 px-6 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800/80 text-slate-400">
                  <Search className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  No matching events
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-xs text-slate-400">
                  Try adjusting your search term or switching to a different status filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("ALL");
                    setSearchQuery("");
                  }}
                  className="btn-secondary mt-5 py-1.5 text-xs"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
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
                      className="group relative overflow-hidden rounded-2xl border border-[#25304D] bg-[#121829]/90 p-4 shadow-lg shadow-black/15 transition duration-200 hover:-translate-y-0.5 hover:border-slate-600/80 hover:bg-[#161e33] sm:p-5"
                    >
                      {/* Subtle left status stripe */}
                      <div
                        className={`absolute inset-y-0 left-0 w-1 transition-all ${
                          isAttended ? "bg-emerald-400" : "bg-rose-400"
                        }`}
                      />

                      <div className="flex flex-col gap-4 pl-2 sm:flex-row sm:items-center sm:justify-between">
                        {/* Event Visual + Info */}
                        <div className="flex min-w-0 items-start gap-3.5 sm:items-center sm:gap-4">
                          {entry.bannerUrl ? (
                            <img
                              src={entry.bannerUrl}
                              alt={entry.eventTitle}
                              className="h-12 w-12 shrink-0 rounded-xl border border-[#25304D] object-cover sm:h-14 sm:w-14"
                            />
                          ) : (
                            <div
                              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition group-hover:scale-105 sm:h-14 sm:w-14 ${catMeta.iconClass}`}
                            >
                              <CatIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                            </div>
                          )}

                          <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate font-display text-base font-semibold text-white sm:text-lg">
                                {entry.eventTitle}
                              </h3>
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${catMeta.badgeClass}`}
                              >
                                {entry.category}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                                {formatDisplayDate(entry.date)}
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

                        {/* Status Badge + Optional Turnout */}
                        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-800/80 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                              isAttended
                                ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                                : "border-rose-500/30 bg-rose-500/15 text-rose-300"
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
                            <span className="text-[11px] font-medium text-slate-400">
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
        </>
      )}
    </div>
  );
}
