import {
  Activity,
  Brain,
  Calendar,
  ClipboardCheck,
  Megaphone,
  MessageSquare,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import type { AdminTabId } from "../../config/adminModules";

export function OverviewTab({ onJump }: { onJump: (tab: AdminTabId) => void }) {
  const {
    members,
    events,
    registrations,
    attendance,
    quizzes,
    posts,
    announcements,
    profiles,
    isLiveSupabase,
  } = useApp();

  const adminCount = profiles.filter((p) => p.role === "ADMIN").length;

  const stats: { label: string; value: number; icon: React.ElementType; tab: AdminTabId }[] = [
    { label: "Members", value: members.length, icon: Users, tab: "members" },
    { label: "Events", value: events.length, icon: Calendar, tab: "events" },
    { label: "Event Registrations", value: registrations.length, icon: Ticket, tab: "events" },
    { label: "Attendance Sessions", value: attendance.length, icon: ClipboardCheck, tab: "attendance" },
    { label: "Quizzes", value: quizzes.length, icon: Brain, tab: "quiz" },
    { label: "Discussions", value: posts.length, icon: MessageSquare, tab: "overview" },
    { label: "News & Announcements", value: announcements.length, icon: Megaphone, tab: "news" },
    { label: "Admins", value: adminCount, icon: ShieldCheck, tab: "access" },
  ];

  return (
    <div className="space-y-6">
      <div className="card-panel flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white">FinClub Overview</h2>
          <p className="text-xs text-slate-400">
            Live counts across all portal sections.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
          <Activity className="h-3.5 w-3.5" />
          {isLiveSupabase ? "Supabase Live" : "Local Browser DB Mode"}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.label}
              onClick={() => onJump(s.tab)}
              className="card-panel flex flex-col items-start gap-2 text-left transition hover:border-[#D4AF37]/60"
            >
              <div className="rounded-lg bg-[#D4AF37]/15 p-2 text-[#F2D57E]">
                <Icon className="h-4 w-4" />
              </div>
              <div className="font-display text-2xl font-bold text-white">{s.value}</div>
              <div className="text-xs text-slate-400">{s.label}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
