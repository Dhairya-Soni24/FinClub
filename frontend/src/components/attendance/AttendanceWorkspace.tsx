import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Loader2,
  MapPin,
  Pencil,
  RotateCcw,
  Search,
  Sparkles,
  UserCheck,
  Users,
  UserX,
  X,
  XCircle,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import { EmptyState } from "../ui";
import {
  formatAttendanceDate,
  getAvatarTone,
  getMemberInitials,
  getTurnoutMeta,
  sameIdSet,
  useAnimatedNumber,
  useAnimatedWidth,
} from "./attendanceUtils";
import type { AttendanceRecord, EventRecord, MemberRecord } from "../../types/cms";

function SessionCard({
  rec,
  members,
  linkedEvent,
  expanded,
  highlighted,
  onToggleExpand,
  onEditInWorkspace,
}: {
  rec: AttendanceRecord;
  members: MemberRecord[];
  linkedEvent?: EventRecord;
  expanded: boolean;
  highlighted: boolean;
  onToggleExpand: () => void;
  onEditInWorkspace: () => void;
}) {
  const presentSet = useMemo(() => new Set(rec.present_ids), [rec.present_ids]);
  const presentMembers = useMemo(
    () => members.filter((m) => presentSet.has(m.id)),
    [members, presentSet]
  );
  const absentMembers = useMemo(
    () => members.filter((m) => !presentSet.has(m.id)),
    [members, presentSet]
  );

  const pc = presentMembers.length;
  const tc = members.length;
  const pct = tc ? Math.round((pc / tc) * 100) : 0;
  const animatedPct = useAnimatedNumber(pct, 520);
  const barWidth = useAnimatedWidth(pct, 80);
  const statusMeta = getTurnoutMeta(pct, tc);

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-b from-[#131C33] to-[#0F1629] transition-all duration-300 ${
        highlighted
          ? "border-[#C8A85C]/65 shadow-[0_0_0_1px_rgba(200,168,92,0.28),0_18px_40px_-20px_rgba(200,168,92,0.45)]"
          : expanded
          ? "border-white/[0.16] shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_20px_44px_-24px_rgba(0,0,0,0.9)]"
          : "border-white/[0.07] shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_14px_30px_-22px_rgba(0,0,0,0.85)] hover:-translate-y-0.5 hover:border-white/[0.15] hover:from-[#16203A] hover:to-[#11192E]"
      }`}
    >
      {/* Subtle left status stripe */}
      <div
        className={`absolute inset-y-4 left-0 w-[3px] rounded-r-full transition-colors ${statusMeta.stripeClass}`}
      />

      {/* Clickable Summary Header */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        className="flex w-full flex-col gap-4 p-5 pl-6 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C8A85C]/40"
      >
        <div className="flex w-full items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="truncate font-display text-base font-semibold tracking-tight text-white">
                {rec.event_title}
              </h4>
              {highlighted && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#C8A85C]/40 bg-[#C8A85C]/15 px-2 py-0.5 text-[10px] font-semibold text-[#E5CF95] animate-pop-in">
                  <Sparkles className="h-2.5 w-2.5" />
                  Saved
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                {formatAttendanceDate(rec.date)}
              </span>
              {linkedEvent?.type && (
                <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-slate-300">
                  {linkedEvent.type}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-start gap-2.5">
            <div className="text-right">
              <div
                className={`font-display text-2xl font-bold leading-none tracking-tight tabular-nums ${statusMeta.textClass}`}
              >
                {animatedPct}
                <span className="text-sm font-semibold opacity-75">%</span>
              </div>
              <span
                className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                {statusMeta.shortLabel}
              </span>
            </div>
            <span
              className={`mt-1 flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-slate-400 transition-all duration-300 group-hover:border-white/[0.14] group-hover:text-white ${
                expanded ? "rotate-180 border-[#C8A85C]/30 text-[#E5CF95]" : ""
              }`}
            >
              <ChevronDown className="h-4 w-4" />
            </span>
          </div>
        </div>

        {/* Animated Progress Track */}
        <div className="w-full space-y-2">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#090E1C] ring-1 ring-inset ring-white/[0.05]">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${statusMeta.barClass}`}
              style={{ width: `${barWidth}%` }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-3/4 w-px bg-white/25"
              title="75% benchmark"
            />
          </div>
          <div className="flex items-center justify-between text-[11px] tabular-nums">
            <span className="font-medium text-slate-300">
              {pc} / {tc} <span className="font-normal text-slate-500">present</span>
            </span>
            <span className="text-slate-500">
              {absentMembers.length} absent ·{" "}
              <span className="text-slate-400 transition group-hover:text-[#E5CF95]">
                {expanded ? "Hide roster" : "View details"}
              </span>
            </span>
          </div>
        </div>
      </button>

      {/* Smooth CSS Grid Accordion Details */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-4 border-t border-white/[0.06] bg-[#0B1222]/55 px-5 py-4 pl-6">
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Present Members */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
                    <UserCheck className="h-3.5 w-3.5" />
                    Present
                  </span>
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 tabular-nums">
                    {presentMembers.length}
                  </span>
                </div>
                {presentMembers.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/[0.07] px-3 py-3 text-[11px] text-slate-500">
                    No members marked present.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {presentMembers.map((m) => (
                      <span
                        key={m.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/15 bg-emerald-500/[0.07] px-2 py-1 text-[11px] text-slate-200"
                      >
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border text-[9px] font-semibold ${getAvatarTone(
                            m.id || m.name
                          )}`}
                        >
                          {getMemberInitials(m.name)}
                        </span>
                        <span className="max-w-[130px] truncate">{m.name}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Absent Members */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-rose-300">
                    <UserX className="h-3.5 w-3.5" />
                    Absent
                  </span>
                  <span className="rounded-full border border-rose-400/20 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-300 tabular-nums">
                    {absentMembers.length}
                  </span>
                </div>
                {absentMembers.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-emerald-500/20 bg-emerald-500/[0.04] px-3 py-3 text-[11px] text-emerald-300/90">
                    Full attendance — everyone was present.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {absentMembers.map((m) => (
                      <span
                        key={m.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.025] px-2 py-1 text-[11px] text-slate-400"
                      >
                        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-[9px] font-semibold text-slate-400">
                          {getMemberInitials(m.name)}
                        </span>
                        <span className="max-w-[130px] truncate">{m.name}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.05] pt-3">
              <span className="text-[11px] text-slate-500">
                {rec.updated_at
                  ? `Updated ${formatAttendanceDate(rec.updated_at.split("T")[0])}`
                  : "Synced with database"}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditInWorkspace();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8A85C]/30 bg-[#C8A85C]/10 px-3 py-1.5 text-[11px] font-semibold text-[#E5CF95] transition hover:border-[#C8A85C]/55 hover:bg-[#C8A85C]/20 active:scale-[0.98]"
              >
                <Pencil className="h-3 w-3" />
                Edit in Workspace
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function WorkspaceSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading attendance workspace">
      <div className="rounded-2xl border border-white/[0.07] bg-[#0F1629]/80 p-6 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="skeleton-shimmer h-5 w-48 rounded-lg" />
            <div className="skeleton-shimmer h-3.5 w-64 rounded" />
          </div>
          <div className="skeleton-shimmer h-20 w-52 rounded-xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="skeleton-shimmer h-11 w-full rounded-xl" />
          <div className="skeleton-shimmer h-11 w-full rounded-xl" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton-shimmer h-16 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function AttendanceWorkspace() {
  const { loading, events, members, attendance, saveAttendance } = useApp();
  const { notify } = useToast();
  const workspaceRef = useRef<HTMLElement>(null);
  const sessionsRef = useRef<HTMLElement>(null);

  const [eventId, setEventId] = useState(events[0]?.id || "");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [presentIds, setPresentIds] = useState<string[]>([]);

  // Instant filters
  const [memberSearch, setMemberSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [showAllChips, setShowAllChips] = useState(false);

  // Interactive session expansion, save confirmation & highlight
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [highlightedSessionId, setHighlightedSessionId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Lock background page scrolling while the confirmation modal is open
  useEffect(() => {
    if (!confirmOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [confirmOpen]);
  const [saving, setSaving] = useState(false);

  // Default eventId once events finish loading
  useEffect(() => {
    if (!eventId && events.length > 0) {
      setEventId(events[0].id);
    }
  }, [eventId, events]);

  // Match existing saved session for the currently chosen event & date
  const sessionKey = eventId && date ? `${eventId}_${date}` : "";
  const existingSession = useMemo(
    () => (sessionKey ? attendance.find((r) => r.id === sessionKey) : undefined),
    [attendance, sessionKey]
  );

  // Valid member IDs from saved baseline (so deleted members don't cause phantom diffs)
  const baselineIds = useMemo(() => {
    const valid = new Set(members.map((m) => m.id));
    return (existingSession?.present_ids ?? []).filter((id) => valid.has(id));
  }, [existingSession, members]);

  // Auto-sync roster selection when switching event or date
  const lastLoadedKeyRef = useRef<string>("");
  useEffect(() => {
    if (!sessionKey) {
      lastLoadedKeyRef.current = "";
      return;
    }
    if (lastLoadedKeyRef.current !== sessionKey) {
      lastLoadedKeyRef.current = sessionKey;
      setPresentIds(baselineIds);
      setShowAllChips(false);
    }
  }, [baselineIds, sessionKey]);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === eventId),
    [eventId, events]
  );

  const isDirty = useMemo(
    () => Boolean(eventId) && !sameIdSet(presentIds, baselineIds),
    [baselineIds, eventId, presentIds]
  );

  const changeDelta = useMemo(() => {
    const baseSet = new Set(baselineIds);
    const currSet = new Set(presentIds);
    let added = 0;
    let removed = 0;
    currSet.forEach((id) => {
      if (!baseSet.has(id)) added++;
    });
    baseSet.forEach((id) => {
      if (!currSet.has(id)) removed++;
    });
    return { added, removed };
  }, [baselineIds, presentIds]);

  // Dynamic filter options from real members data
  const yearOptions = useMemo(
    () => Array.from(new Set(members.map((m) => m.year).filter(Boolean))).sort(),
    [members]
  );
  const roleOptions = useMemo(
    () => Array.from(new Set(members.map((m) => m.role).filter(Boolean))).sort(),
    [members]
  );

  const hasActiveFilters =
    Boolean(memberSearch.trim()) || yearFilter !== "ALL" || roleFilter !== "ALL";

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return members.filter((m) => {
      const matchesYear = yearFilter === "ALL" || m.year === yearFilter;
      const matchesRole = roleFilter === "ALL" || m.role === roleFilter;
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.year.toLowerCase().includes(q) ||
        (m.email || "").toLowerCase().includes(q);
      return matchesYear && matchesRole && matchesSearch;
    });
  }, [memberSearch, members, roleFilter, yearFilter]);

  const selectedMembersList = useMemo(() => {
    const idSet = new Set(presentIds);
    return members.filter((m) => idSet.has(m.id));
  }, [members, presentIds]);

  const toggleMember = (id: string) => {
    setPresentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleMarkFiltered = () => {
    const filteredIds = filteredMembers.map((m) => m.id);
    setPresentIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
  };

  const handleClearFiltered = () => {
    if (!hasActiveFilters) {
      setPresentIds([]);
      return;
    }
    const filteredSet = new Set(filteredMembers.map((m) => m.id));
    setPresentIds((prev) => prev.filter((id) => !filteredSet.has(id)));
  };

  const resetFilters = () => {
    setMemberSearch("");
    setYearFilter("ALL");
    setRoleFilter("ALL");
  };

  const handleDiscard = () => {
    setPresentIds(baselineIds);
    notify("Unsaved changes discarded.", "info");
  };

  const requestSave = () => {
    if (!eventId) {
      notify("Select an event first.", "error");
      return;
    }
    if (!date) {
      notify("Select a session date.", "error");
      return;
    }
    if (saving) return;
    setConfirmOpen(true);
  };

  const executeSave = async () => {
    if (saving || !eventId) return;
    setSaving(true);
    try {
      const targetId = `${eventId}_${date}`;
      await saveAttendance(
        eventId,
        selectedEvent?.title || "Event",
        date,
        presentIds
      );
      lastLoadedKeyRef.current = targetId;
      setConfirmOpen(false);
      setExpandedSessionId(targetId);
      setHighlightedSessionId(targetId);
      notify(
        `Saved ${selectedEvent?.title || "session"} — ${presentIds.length}/${members.length} present.`
      );
      window.setTimeout(() => {
        setHighlightedSessionId((prev) => (prev === targetId ? null : prev));
      }, 2800);
      window.setTimeout(() => {
        sessionsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 180);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Could not save attendance. Please try again.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const loadSessionIntoWorkspace = (rec: AttendanceRecord) => {
    lastLoadedKeyRef.current = rec.id;
    setEventId(rec.event_id);
    setDate(rec.date);
    const valid = new Set(members.map((m) => m.id));
    setPresentIds(rec.present_ids.filter((id) => valid.has(id)));
    resetFilters();
    workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    notify(`Loaded "${rec.event_title}" into workspace.`, "info");
  };

  // Live animated metrics
  const presentCount = selectedMembersList.length;
  const absentCount = Math.max(0, members.length - presentCount);
  const livePct = members.length
    ? Math.round((presentCount / members.length) * 100)
    : 0;
  const animatedPresent = useAnimatedNumber(presentCount, 300);
  const animatedAbsent = useAnimatedNumber(absentCount, 300);
  const animatedLivePct = useAnimatedNumber(livePct, 380);
  const liveStatus = getTurnoutMeta(livePct, members.length);

  const avgSessionPct = useMemo(() => {
    if (attendance.length === 0 || members.length === 0) return 0;
    const valid = new Set(members.map((m) => m.id));
    const sum = attendance.reduce((acc, rec) => {
      const cnt = rec.present_ids.filter((id) => valid.has(id)).length;
      return acc + (cnt / members.length) * 100;
    }, 0);
    return Math.round(sum / attendance.length);
  }, [attendance, members]);
  const animatedAvgSessionPct = useAnimatedNumber(avgSessionPct, 480);

  const filteredAllSelected =
    filteredMembers.length > 0 &&
    filteredMembers.every((m) => presentIds.includes(m.id));
  const filteredSomeSelected = filteredMembers.some((m) =>
    presentIds.includes(m.id)
  );

  const visibleChips = showAllChips
    ? selectedMembersList
    : selectedMembersList.slice(0, 8);
  const hiddenChipCount = Math.max(0, selectedMembersList.length - visibleChips.length);

  if (loading) return <WorkspaceSkeleton />;

  return (
    <div className="space-y-8 pb-20">
      {/* ── Record Session Attendance Workspace ──────────────────────── */}
      <section
        ref={workspaceRef}
        className="scroll-mt-24 overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#131C33] to-[#0F1629] shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_24px_48px_-24px_rgba(0,0,0,0.85)]"
      >
        {/* Header + Live Animated Readout */}
        <div className="flex flex-col gap-4 border-b border-white/[0.06] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3.5 sm:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C8A85C]/25 bg-[#C8A85C]/10 text-[#E5CF95] shadow-[0_1px_0_rgba(255,255,255,0.06)_inset]">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-semibold tracking-tight text-white">
                  Record Session Attendance
                </h2>
                {eventId && date && (
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide transition-colors ${
                      existingSession
                        ? "border-[#C8A85C]/30 bg-[#C8A85C]/10 text-[#E5CF95]"
                        : "border-white/[0.08] bg-white/[0.04] text-slate-400"
                    }`}
                  >
                    {existingSession ? "Saved Session" : "New Session"}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Click any member card to toggle attendance — changes reflect live below.
              </p>
            </div>
          </div>

          {/* Live Animated Turnout Widget */}
          <div className="flex min-w-[220px] flex-col gap-2 rounded-xl border border-white/[0.08] bg-[#090E1C]/90 px-4 py-3 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset]">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Live Turnout
              </span>
              <span
                className={`text-xs font-semibold tabular-nums transition-colors duration-300 ${liveStatus.textClass}`}
              >
                {animatedLivePct}%
              </span>
            </div>
            <div className="flex items-baseline gap-1 font-display tabular-nums">
              <span className="text-2xl font-bold leading-none text-white">
                {animatedPresent}
              </span>
              <span className="text-sm font-medium text-slate-500">
                / {members.length}
              </span>
              <span className="ml-auto text-[11px] text-slate-500">
                {animatedAbsent} absent
              </span>
            </div>
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${liveStatus.barClass}`}
                style={{ width: `${livePct}%` }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-3/4 w-px bg-white/25"
              />
            </div>
          </div>
        </div>

        {/* Structured Event & Date Form */}
        <div className="border-b border-white/[0.06] bg-[#0B1222]/45 px-5 py-5 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="att-event-select"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400"
              >
                <Calendar className="h-3.5 w-3.5 text-[#C8A85C]" />
                Event
              </label>
              <div className="relative">
                <select
                  id="att-event-select"
                  className="w-full appearance-none rounded-xl border border-white/[0.09] bg-[#090E1C] py-2.5 pl-3.5 pr-9 text-sm text-slate-100 transition hover:border-white/[0.16] focus:border-[#C8A85C]/65 focus:outline-none focus:ring-2 focus:ring-[#C8A85C]/20"
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value)}
                >
                  <option value="">Select an event…</option>
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.title} ({e.event_date || "TBD"})
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
              {selectedEvent && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-[11px] text-slate-500">
                  <span className="text-[#C8A85C]/90">{selectedEvent.type}</span>
                  {selectedEvent.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {selectedEvent.location}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="att-session-date"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400"
              >
                <Calendar className="h-3.5 w-3.5 text-[#C8A85C]" />
                Session Date
              </label>
              <input
                id="att-session-date"
                type="date"
                className="w-full rounded-xl border border-white/[0.09] bg-[#090E1C] px-3.5 py-2.5 text-sm text-slate-100 tabular-nums transition hover:border-white/[0.16] focus:border-[#C8A85C]/65 focus:outline-none focus:ring-2 focus:ring-[#C8A85C]/20 [color-scheme:dark]"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <div className="pt-0.5 text-[11px] text-slate-500">
                {existingSession
                  ? `Editing existing record for ${formatAttendanceDate(date)}`
                  : `New session on ${formatAttendanceDate(date)}`}
              </div>
            </div>
          </div>
        </div>

        {/* Smart Filter & Action Toolbar */}
        <div className="space-y-3.5 px-5 pb-4 pt-5 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-[#C8A85C]" />
              <h3 className="text-sm font-semibold text-white">Member Roster</h3>
              <span className="rounded-full border border-white/[0.07] bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-400 tabular-nums">
                {filteredMembers.length}
                {hasActiveFilters ? ` of ${members.length}` : ""}
              </span>
              {isDirty && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A85C]/30 bg-[#C8A85C]/10 px-2 py-0.5 text-[10px] font-semibold text-[#E5CF95] animate-pop-in">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D8BD7A]" />
                  Unsaved
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={filteredMembers.length === 0 || filteredAllSelected}
                onClick={handleMarkFiltered}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.10] bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-[#C8A85C]/40 hover:bg-[#C8A85C]/10 hover:text-[#E5CF95] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {hasActiveFilters ? `Mark Filtered (${filteredMembers.length})` : "Mark All"}
              </button>
              <button
                type="button"
                disabled={!filteredSomeSelected}
                onClick={handleClearFiltered}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.09] bg-transparent px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-white/[0.18] hover:bg-white/[0.05] hover:text-slate-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {hasActiveFilters ? "Clear Filtered" : "Clear"}
              </button>
            </div>
          </div>

          {/* Search + Year & Role Filters */}
          {members.length > 0 && (
            <div className="grid gap-2.5 sm:grid-cols-12">
              <div className="relative sm:col-span-6">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search by name, email, role, or year…"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#090E1C] py-2 pl-9 pr-8 text-xs text-slate-100 placeholder-slate-500 transition hover:border-white/[0.16] focus:border-[#C8A85C]/60 focus:outline-none focus:ring-2 focus:ring-[#C8A85C]/20"
                />
                {memberSearch && (
                  <button
                    type="button"
                    onClick={() => setMemberSearch("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="relative sm:col-span-3">
                <select
                  aria-label="Filter members by year"
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-white/[0.09] bg-[#090E1C] py-2 pl-3 pr-8 text-xs text-slate-200 transition hover:border-white/[0.16] focus:border-[#C8A85C]/60 focus:outline-none focus:ring-2 focus:ring-[#C8A85C]/20"
                >
                  <option value="ALL">All Years</option>
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>

              <div className="relative sm:col-span-3">
                <select
                  aria-label="Filter members by role"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-white/[0.09] bg-[#090E1C] py-2 pl-3 pr-8 text-xs text-slate-200 transition hover:border-white/[0.16] focus:border-[#C8A85C]/60 focus:outline-none focus:ring-2 focus:ring-[#C8A85C]/20"
                >
                  <option value="ALL">All Roles</option>
                  {roleOptions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
          )}

          {/* Dynamic Selected-Members Summary Strip */}
          {selectedMembersList.length > 0 && (
            <div className="rounded-xl border border-[#C8A85C]/20 bg-[#C8A85C]/[0.04] px-3.5 py-2.5 animate-fade-up">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C8A85C]">
                  Selected ({selectedMembersList.length}):
                </span>
                {visibleChips.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMember(m.id)}
                    title={`Remove ${m.name}`}
                    className="group/chip inline-flex items-center gap-1.5 rounded-full border border-[#C8A85C]/25 bg-[#090E1C]/90 py-0.5 pl-1 pr-2 text-[11px] font-medium text-slate-200 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200 animate-pop-in"
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full border text-[8px] font-bold ${getAvatarTone(
                        m.id || m.name
                      )}`}
                    >
                      {getMemberInitials(m.name)}
                    </span>
                    <span className="max-w-[110px] truncate">{m.name}</span>
                    <X className="h-3 w-3 text-slate-500 transition group-hover/chip:text-rose-300" />
                  </button>
                ))}
                {hiddenChipCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAllChips(true)}
                    className="rounded-full border border-white/[0.10] bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold text-slate-300 transition hover:bg-white/[0.08]"
                  >
                    +{hiddenChipCount} more
                  </button>
                )}
                {showAllChips && selectedMembersList.length > 8 && (
                  <button
                    type="button"
                    onClick={() => setShowAllChips(false)}
                    className="rounded-full border border-white/[0.10] bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold text-slate-300 transition hover:bg-white/[0.08]"
                  >
                    Show less
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Interactive Member Cards Grid */}
        <div className="px-5 pb-6 sm:px-6">
          {members.length === 0 ? (
            <EmptyState
              title="No members yet"
              description="Add members first to start marking attendance."
            />
          ) : filteredMembers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.10] bg-[#0B1222]/50 py-10 text-center animate-pop-in">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-slate-400">
                <Search className="h-4 w-4" />
              </div>
              <p className="mt-3 text-xs text-slate-400">
                No members match the active search or filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/[0.10] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#E5CF95] transition hover:border-[#C8A85C]/40 hover:bg-[#C8A85C]/10"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredMembers.map((m) => {
                const checked = presentIds.includes(m.id);
                const avatarTone = getAvatarTone(m.id || m.name);
                return (
                  <label
                    key={m.id}
                    className={`group relative flex cursor-pointer select-none items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-all duration-200 active:scale-[0.985] focus-within:ring-2 focus-within:ring-[#C8A85C]/35 ${
                      checked
                        ? "border-[#C8A85C]/55 bg-gradient-to-r from-[#1A2640] to-[#152036] shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_10px_24px_-16px_rgba(200,168,92,0.55)]"
                        : "border-white/[0.06] bg-[#0B1222]/75 hover:-translate-y-0.5 hover:border-white/[0.15] hover:bg-[#101A30]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMember(m.id)}
                      className="sr-only"
                    />

                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200 ${
                          checked
                            ? "scale-100 border-[#D8BD7A] bg-gradient-to-b from-[#DFC583] to-[#C2A052] text-[#090E1C] shadow-[0_2px_10px_rgba(200,168,92,0.4)]"
                            : "border-slate-600/80 bg-[#090E1C] text-transparent group-hover:border-[#C8A85C]/50"
                        }`}
                      >
                        <Check
                          className={`h-3.5 w-3.5 stroke-[2.75] transition-transform duration-200 ${
                            checked ? "scale-100" : "scale-0"
                          }`}
                        />
                      </span>

                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tracking-tight transition-all duration-200 group-hover:scale-110 ${
                          checked
                            ? "ring-2 ring-[#C8A85C]/35 ring-offset-1 ring-offset-[#152036]"
                            : ""
                        } ${avatarTone}`}
                      >
                        {getMemberInitials(m.name)}
                      </div>

                      <div className="min-w-0">
                        <div
                          className={`truncate text-sm font-medium transition-colors ${
                            checked ? "text-white" : "text-slate-200 group-hover:text-white"
                          }`}
                        >
                          {m.name}
                        </div>
                        <div className="truncate text-[11px] text-slate-400">
                          {m.role} · {m.year}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide transition-all duration-200 ${
                        checked
                          ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-300 opacity-100"
                          : "border-transparent bg-transparent text-slate-500 opacity-0 group-hover:opacity-75"
                      }`}
                    >
                      {checked ? "Present" : "Tap"}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Inline Action Bar */}
        <div className="flex flex-col gap-3 border-t border-white/[0.06] bg-[#0B1222]/55 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="text-xs text-slate-400">
            {!eventId ? (
              "Choose an event above to enable saving."
            ) : isDirty ? (
              <span className="inline-flex flex-wrap items-center gap-1.5 text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D8BD7A]" />
                <strong className="font-semibold text-white">Unsaved changes</strong>
                {existingSession ? (
                  <span className="text-slate-400 tabular-nums">
                    ({changeDelta.added > 0 ? `+${changeDelta.added} added` : ""}
                    {changeDelta.added > 0 && changeDelta.removed > 0 ? ", " : ""}
                    {changeDelta.removed > 0 ? `-${changeDelta.removed} removed` : ""})
                  </span>
                ) : (
                  <span className="text-slate-400 tabular-nums">
                    ({presentCount}/{members.length} selected)
                  </span>
                )}
              </span>
            ) : (
              <span>
                {existingSession
                  ? "All changes saved for this session."
                  : "Select members present to record this session."}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isDirty && (
              <button
                type="button"
                onClick={handleDiscard}
                disabled={saving}
                className="rounded-xl border border-white/[0.10] bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-white/[0.20] hover:bg-white/[0.08] hover:text-white active:scale-[0.98]"
              >
                Discard
              </button>
            )}
            <button
              type="button"
              disabled={saving || !eventId}
              onClick={requestSave}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#DFC583] to-[#C2A052] px-6 py-2.5 text-sm font-semibold text-[#090E1C] shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_10px_26px_-10px_rgba(200,168,92,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#EAD69F] hover:to-[#CBA85A] active:translate-y-0 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:min-w-[196px] sm:flex-none"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ClipboardCheck className="h-4 w-4" />
              )}
              {saving ? "Saving…" : "Save Attendance"}
            </button>
          </div>
        </div>
      </section>

      {/* ── Expandable Saved Sessions ────────────────────────────────── */}
      <section ref={sessionsRef} className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h3 className="font-display text-lg font-semibold tracking-tight text-white">
              Saved Sessions
            </h3>
            <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-semibold text-slate-300 tabular-nums">
              {attendance.length}
            </span>
          </div>
          {attendance.length > 0 && members.length > 0 && (
            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-[#0F1629] px-3 py-1 text-xs text-slate-400 tabular-nums">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8A85C]" />
              Average turnout:{" "}
              <strong className="font-semibold text-slate-100">
                {animatedAvgSessionPct}%
              </strong>
            </div>
          )}
        </div>

        {attendance.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0F1629]/60 px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#C8A85C]/25 bg-[#C8A85C]/10 text-[#E5CF95]">
              <Calendar className="h-5 w-5" />
            </div>
            <h4 className="mt-4 font-display text-base font-semibold text-white">
              No saved sessions yet
            </h4>
            <p className="mt-1 text-xs text-slate-400">
              Completed attendance logs will appear here with expandable participant details.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {attendance.map((rec) => (
              <SessionCard
                key={rec.id}
                rec={rec}
                members={members}
                linkedEvent={events.find((e) => e.id === rec.event_id)}
                expanded={expandedSessionId === rec.id}
                highlighted={highlightedSessionId === rec.id}
                onToggleExpand={() =>
                  setExpandedSessionId((prev) => (prev === rec.id ? null : rec.id))
                }
                onEditInWorkspace={() => loadSessionIntoWorkspace(rec)}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── Sticky Floating Save Bar (appears when unsaved changes exist) ── */}
      {isDirty && !confirmOpen && (
        <div className="fixed bottom-5 left-1/2 z-40 w-[calc(100%-2rem)] max-w-xl animate-float-up">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C8A85C]/40 bg-[#0D1528]/95 px-4 py-3 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9),0_0_0_1px_rgba(200,168,92,0.18)] backdrop-blur-md">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-2.5 w-2.5 shrink-0 rounded-full bg-[#D8BD7A] shadow-[0_0_10px_rgba(216,189,122,0.75)]" />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">
                  Unsaved changes · {selectedEvent?.title || "Session"}
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {presentCount}/{members.length} present ({livePct}%)
                  {existingSession && (
                    <span>
                      {" "}
                      · +{changeDelta.added} / -{changeDelta.removed}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleDiscard}
                disabled={saving}
                className="rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.09] hover:text-white active:scale-[0.98]"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={requestSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-b from-[#DFC583] to-[#C2A052] px-4 py-1.5 text-xs font-semibold text-[#090E1C] shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_6px_18px_-6px_rgba(200,168,92,0.65)] transition hover:from-[#EAD69F] hover:to-[#CBA85A] active:scale-[0.98] disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ClipboardCheck className="h-3.5 w-3.5" />
                )}
                Save Attendance
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Save Confirmation Dialog ─────────────────────────────────── */}
      {confirmOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="save-att-modal-title"
            onClick={() => !saving && setConfirmOpen(false)}
          >
            <div
              className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-white/[0.10] bg-gradient-to-b from-[#141D35] to-[#0E1526] shadow-2xl animate-pop-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/[0.07] px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C8A85C]/30 bg-[#C8A85C]/10 text-[#E5CF95]">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3
                    id="save-att-modal-title"
                    className="font-display text-base font-semibold text-white"
                  >
                    {existingSession ? "Update Saved Attendance?" : "Confirm Save Attendance"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Review this session summary before saving.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto px-6 py-5">
              <div className="rounded-xl border border-white/[0.07] bg-[#090E1C]/80 p-4 space-y-3">
                <div>
                  <div className="text-sm font-semibold text-white">
                    {selectedEvent?.title || "Selected Event"}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400 tabular-nums">
                    {formatAttendanceDate(date)}
                    {selectedEvent?.type ? ` · ${selectedEvent.type}` : ""}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-center tabular-nums">
                  <div className="rounded-lg border border-emerald-400/20 bg-emerald-500/10 py-2">
                    <div className="font-display text-lg font-bold text-emerald-300">
                      {presentCount}
                    </div>
                    <div className="text-[10px] font-medium text-emerald-300/80">Present</div>
                  </div>
                  <div className="rounded-lg border border-rose-400/20 bg-rose-500/10 py-2">
                    <div className="font-display text-lg font-bold text-rose-300">
                      {absentCount}
                    </div>
                    <div className="text-[10px] font-medium text-rose-300/80">Absent</div>
                  </div>
                  <div className="rounded-lg border border-[#C8A85C]/25 bg-[#C8A85C]/10 py-2">
                    <div className="font-display text-lg font-bold text-[#E5CF95]">
                      {livePct}%
                    </div>
                    <div className="text-[10px] font-medium text-[#E5CF95]/80">Turnout</div>
                  </div>
                </div>

                {existingSession && (changeDelta.added > 0 || changeDelta.removed > 0) && (
                  <div className="flex items-center justify-center gap-4 border-t border-white/[0.06] pt-2.5 text-[11px] font-medium tabular-nums">
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />+{changeDelta.added} added
                    </span>
                    <span className="inline-flex items-center gap-1 text-rose-300">
                      <XCircle className="h-3.5 w-3.5" />-{changeDelta.removed} removed
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-white/[0.07] bg-[#0B1222]/60 px-6 py-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-white/[0.10] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.08] disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={executeSave}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#DFC583] to-[#C2A052] px-5 py-2 text-xs font-semibold text-[#090E1C] shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_8px_22px_-8px_rgba(200,168,92,0.6)] transition hover:from-[#EAD69F] hover:to-[#CBA85A] active:scale-[0.98] disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Confirm & Save
                  </>
                )}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
