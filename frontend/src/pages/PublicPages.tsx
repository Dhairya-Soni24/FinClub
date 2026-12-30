import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Brain,
  Calendar,
  Heart,
  MapPin,
  Megaphone,
  MessageSquare,
  Play,
  Ticket,
  Trash2,
  Trophy,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { EmptyState, Modal } from "../components/ui";
import { DynamicFormRenderer } from "../components/DynamicFormRenderer";
import { AttendanceTab, MembersTab } from "./admin/ContentTabs";
import type { EventRecord, EventRegistration, QuizRecord } from "../types/cms";

// ── HOME PAGE (Matches Original Finance Club Portal) ────────────────
export function HomePage() {
  const { members, events, posts, announcements } = useApp();
  const pubAnnouncements = announcements.filter((a) => a.is_published);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Hero Card matching original portal */}
      <section className="relative overflow-hidden rounded-3xl border border-[#25304D] bg-gradient-to-br from-[#161e31] via-[#121829] to-[#0f1524] p-7 sm:p-9 shadow-xl">
        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#D4AF37]/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <img
            src="/logo.png"
            alt="Finance Club"
            className="h-20 w-auto shrink-0 rounded-lg bg-white px-3 py-2 object-contain"
          />
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-[#D4AF37]">
              Member Portal
            </div>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#F2D57E]">
              Welcome back 👋
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Your hub for events, discussions, quizzes, and everything finance.
            </p>
          </div>
        </div>

        <div className="relative mt-7 grid grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#25304D] bg-[#0e1424]/80 py-5 text-center">
            <div className="font-display text-2xl font-bold text-[#F2D57E]">{members.length}</div>
            <div className="mt-1 text-xs text-slate-400">Members</div>
          </div>
          <div className="rounded-2xl border border-[#25304D] bg-[#0e1424]/80 py-5 text-center">
            <div className="font-display text-2xl font-bold text-[#F2D57E]">{events.length}</div>
            <div className="mt-1 text-xs text-slate-400">Events</div>
          </div>
          <div className="rounded-2xl border border-[#25304D] bg-[#0e1424]/80 py-5 text-center">
            <div className="font-display text-2xl font-bold text-[#F2D57E]">{posts.length}</div>
            <div className="mt-1 text-xs text-slate-400">Discussions</div>
          </div>
        </div>
      </section>

      {/* Latest Announcements matching original portal */}
      <section className="space-y-3">
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Latest Announcements
        </div>
        {pubAnnouncements.length === 0 ? (
          <div className="card-panel text-xs text-slate-400">No announcements yet.</div>
        ) : (
          <div className="space-y-3">
            {pubAnnouncements.slice(0, 4).map((a) => (
              <Link
                key={a.id}
                to="/news"
                className="card-panel flex items-center gap-4 transition hover:border-[#D4AF37]/50"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
                  <Megaphone className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-white">{a.title}</div>
                  <div className="truncate text-xs text-slate-400">{a.body}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// ── MEMBERS PAGE (Admin Only) ────────────────────────────────────────
export function MembersPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Members</h1>
        <p className="text-sm text-slate-400">Manage Finance Club members.</p>
      </div>
      <MembersTab />
    </div>
  );
}

// ── ATTENDANCE PAGE (Admin Only) ─────────────────────────────────────
export function AttendancePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Attendance</h1>
        <p className="text-sm text-slate-400">Mark event attendance and review history.</p>
      </div>
      <AttendanceTab />
    </div>
  );
}

// ── EVENTS PAGE ──────────────────────────────────────────────────────
export function EventsPage() {
  const { events, registerForEvent } = useApp();
  const { notify } = useToast();
  const [statusFilter, setStatusFilter] = useState<"ALL" | "Upcoming" | "Live" | "Past">("ALL");
  const [activeEvent, setActiveEvent] = useState<EventRecord | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [fallbackName, setFallbackName] = useState("");
  const [fallbackEmail, setFallbackEmail] = useState("");
  const [fallbackPhone, setFallbackPhone] = useState("");
  const [ticket, setTicket] = useState<EventRegistration | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const visible = events
    .filter((e) => e.is_published)
    .filter((e) => (statusFilter === "ALL" ? true : e.status === statusFilter));

  const openRegistration = (ev: EventRecord) => {
    setActiveEvent(ev);
    setAnswers({});
    setFallbackName("");
    setFallbackEmail("");
    setFallbackPhone("");
    setTicket(null);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;
    setSubmitting(true);
    try {
      const findByTypeOrLabel = (types: string[], re: RegExp) => {
        for (const f of activeEvent.form_fields) {
          if (types.includes(f.type) || re.test(f.label)) {
            const v = answers[f.id];
            if (typeof v === "string" && v.trim()) return v.trim();
          }
        }
        return "";
      };

      const extracted = {
        name: fallbackName || findByTypeOrLabel([], /name/i) || "Guest",
        email: fallbackEmail || findByTypeOrLabel(["email"], /email/i) || "",
        phone: fallbackPhone || findByTypeOrLabel(["phone"], /phone|mobile/i) || "",
      };

      const created = await registerForEvent(activeEvent.id, answers, extracted);
      setTicket(created);
      notify("Registered! Your QR ticket is ready.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Registration failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Events</h1>
          <p className="text-sm text-slate-400">Browse events and register to get your QR ticket.</p>
        </div>
        <div className="flex gap-2">
          {(["ALL", "Upcoming", "Live", "Past"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === st
                  ? "bg-[#D4AF37] text-[#0B1020]"
                  : "border border-slate-700 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No events found"
          description="Admins can add and publish events from Admin Panel → Manage Events."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((ev) => (
            <div key={ev.id} className="card-panel flex flex-col gap-3">
              {ev.banner_url && (
                <img src={ev.banner_url} alt={ev.title} className="h-44 w-full rounded-xl object-cover" />
              )}
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#F2D57E]">
                  {ev.status}
                </span>
                <span className="text-xs text-slate-400">{ev.type}</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-white">{ev.title}</h3>
              <p className="text-xs text-slate-300">{ev.short_description}</p>
              <div className="space-y-1 text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> {ev.event_date} {ev.event_time}
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> {ev.location}
                </div>
              </div>
              <button onClick={() => openRegistration(ev)} className="btn-primary mt-auto w-full">
                <Ticket className="h-4 w-4" /> Register Now
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(activeEvent)}
        title={ticket ? "Your Event Ticket" : `Register — ${activeEvent?.title || ""}`}
        onClose={() => setActiveEvent(null)}
      >
        {ticket ? (
          <div className="space-y-4 text-center">
            <div className="text-sm text-emerald-400">
              Registration confirmed! Save this QR ticket for check-in.
            </div>
            {ticket.qr_code_url && (
              <img
                src={ticket.qr_code_url}
                alt="Ticket QR"
                className="mx-auto h-48 w-48 rounded-xl border border-slate-700 bg-white p-2"
              />
            )}
            <div className="rounded-xl border border-slate-800 bg-[#0d1428] p-3 text-xs text-slate-300">
              <div>
                <b>Ticket Code:</b>{" "}
                <span className="font-mono text-[#F2D57E]">{ticket.ticket_code}</span>
              </div>
              <div className="mt-1">
                <b>Attendee:</b> {ticket.attendee_name} ({ticket.attendee_email})
              </div>
            </div>
            <button className="btn-primary" onClick={() => setActiveEvent(null)}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            {activeEvent?.form_fields.length === 0 ? (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Full Name *</label>
                  <input className="input-base" required value={fallbackName} onChange={(e) => setFallbackName(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Email *</label>
                  <input type="email" className="input-base" required value={fallbackEmail} onChange={(e) => setFallbackEmail(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Phone</label>
                  <input className="input-base" value={fallbackPhone} onChange={(e) => setFallbackPhone(e.target.value)} />
                </div>
              </div>
            ) : (
              activeEvent && (
                <DynamicFormRenderer
                  fields={activeEvent.form_fields}
                  values={answers}
                  onChange={(k, val) => setAnswers((prev) => ({ ...prev, [k]: val }))}
                />
              )
            )}
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? "Generating Ticket…" : "Submit & Get QR Ticket"}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}

// ── QUIZ PAGE ────────────────────────────────────────────────────────
export function QuizPage() {
  const { quizzes } = useApp();
  const visible = quizzes.filter((q) => q.is_published);

  const [playing, setPlaying] = useState<QuizRecord | null>(null);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<"a" | "b" | "c" | "d" | null>(null);

  const startQuiz = (q: QuizRecord) => {
    setPlaying(q);
    setIdx(0);
    setScore(0);
    setChosen(null);
  };

  const handleAnswer = (opt: "a" | "b" | "c" | "d") => {
    if (!playing || chosen) return;
    const curr = playing.questions[idx];
    setChosen(opt);
    const nextScore = opt === curr.correct ? score + 1 : score;
    setTimeout(() => {
      setScore(nextScore);
      setIdx((i) => i + 1);
      setChosen(null);
    }, 850);
  };

  if (playing) {
    const done = idx >= playing.questions.length;
    const curr = playing.questions[idx];
    return (
      <div className="mx-auto max-w-2xl">
        <div className="card-panel space-y-5 p-6">
          {done ? (
            <div className="space-y-4 py-6 text-center">
              <Trophy className="mx-auto h-12 w-12 text-[#D4AF37]" />
              <div className="font-display text-3xl font-bold text-[#F2D57E]">
                {score} / {playing.questions.length}
              </div>
              <p className="text-sm text-slate-300">
                {score >= playing.questions.length * 0.7
                  ? "Excellent work!"
                  : "Good try — keep learning!"}
              </p>
              <button className="btn-primary" onClick={() => setPlaying(null)}>
                Back to Quizzes
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-[#F2D57E]">{playing.title}</span>
                <span>
                  Question {idx + 1} / {playing.questions.length}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-[#D4AF37] transition-all"
                  style={{ width: `${Math.round((idx / playing.questions.length) * 100)}%` }}
                />
              </div>
              <h2 className="font-display text-lg font-semibold text-white">{curr.q}</h2>
              <div className="space-y-2.5">
                {(["a", "b", "c", "d"] as const)
                  .filter((k) => curr[k])
                  .map((k) => {
                    let cls =
                      "border-slate-700 bg-[#0d1428] text-slate-200 hover:border-[#D4AF37]";
                    if (chosen) {
                      if (k === curr.correct) {
                        cls = "border-emerald-500 bg-emerald-500/20 text-emerald-200";
                      } else if (k === chosen) {
                        cls = "border-red-500 bg-red-500/20 text-red-200";
                      }
                    }
                    return (
                      <button
                        key={k}
                        disabled={Boolean(chosen)}
                        onClick={() => handleAnswer(k)}
                        className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${cls}`}
                      >
                        <span className="font-mono text-xs font-bold uppercase opacity-60">{k}</span>
                        <span>{curr[k]}</span>
                      </button>
                    );
                  })}
              </div>
              <button className="text-xs text-slate-400 hover:text-white" onClick={() => setPlaying(null)}>
                ← Exit Quiz
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Quizzes</h1>
        <p className="text-sm text-slate-400">Test your finance knowledge with interactive quizzes.</p>
      </div>
      {visible.length === 0 ? (
        <EmptyState
          title="No quizzes yet"
          description="Admins can create quizzes from Admin Panel → Manage Quizzes."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((q) => (
            <div key={q.id} className="card-panel flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-[#D4AF37]/15 p-2 text-[#F2D57E]">
                  <Brain className="h-5 w-5" />
                </div>
                <span className="text-xs text-slate-400">{q.topic || "General"}</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-white">{q.title}</h3>
              <p className="text-xs text-slate-400">{q.questions.length} question(s)</p>
              <button className="btn-primary mt-auto w-full" onClick={() => startQuiz(q)}>
                <Play className="h-4 w-4" /> Play Quiz
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── FORUM PAGE ───────────────────────────────────────────────────────
export function ForumPage() {
  const { posts, user, isAdmin, createPost, likePost, deletePost } = useApp();
  const { notify } = useToast();
  const [author, setAuthor] = useState("");
  const [tag, setTag] = useState("Markets");
  const [body, setBody] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    await createPost({
      author: author.trim() || user?.full_name || "Anonymous",
      tag,
      body: body.trim(),
      date_label: new Date().toLocaleDateString("en-IN"),
    });
    setBody("");
    notify("Discussion posted!");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Forum</h1>
        <p className="text-sm text-slate-400">Share market views, ideas, and club discussions.</p>
      </div>

      <form onSubmit={handleSubmit} className="card-panel space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className="input-base"
            placeholder={user?.full_name || "Your name (optional)"}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
          <select className="input-base" value={tag} onChange={(e) => setTag(e.target.value)}>
            <option>Markets</option>
            <option>Investing</option>
            <option>Macro</option>
            <option>Crypto</option>
            <option>Career</option>
            <option>General</option>
          </select>
        </div>
        <textarea
          rows={3}
          required
          className="input-base"
          placeholder="Start a discussion…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <div className="flex justify-end">
          <button type="submit" className="btn-primary">
            <MessageSquare className="h-4 w-4" /> Post Discussion
          </button>
        </div>
      </form>

      {posts.length === 0 ? (
        <EmptyState title="No discussions yet" description="Be the first to start a conversation!" />
      ) : (
        <div className="space-y-3">
          {posts.map((p) => (
            <div key={p.id} className="card-panel space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4AF37]/20 text-xs font-bold text-[#F2D57E]">
                    {p.author.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{p.author}</div>
                    <div className="text-[11px] text-slate-400">
                      {p.date_label} · <span className="text-[#F2D57E]">{p.tag}</span>
                    </div>
                  </div>
                </div>
                {isAdmin && (
                  <button
                    className="btn-danger py-1 text-xs"
                    onClick={async () => {
                      await deletePost(p.id);
                      notify("Post deleted.");
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="whitespace-pre-wrap text-sm text-slate-200">{p.body}</p>
              <button
                onClick={() => likePost(p.id, p.likes)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 transition hover:border-[#D4AF37] hover:text-[#F2D57E]"
              >
                <Heart className="h-3.5 w-3.5" /> {p.likes}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── NEWS PAGE ────────────────────────────────────────────────────────
export function NewsPage() {
  const { announcements } = useApp();
  const visible = announcements.filter((a) => a.is_published);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">News & Announcements</h1>
        <p className="text-sm text-slate-400">Latest club updates, deadlines, and announcements.</p>
      </div>
      {visible.length === 0 ? (
        <EmptyState
          title="No announcements yet"
          description="Admins can publish updates from Admin Panel → Manage News."
        />
      ) : (
        <div className="space-y-4">
          {visible.map((a) => (
            <div key={a.id} className="card-panel flex items-start gap-4">
              <div className="rounded-xl bg-blue-500/15 p-2.5 text-blue-300">
                <Megaphone className="h-5 w-5" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-white">{a.title}</h3>
                  <span className="rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#F2D57E]">
                    {a.category}
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-sm text-slate-300">{a.body}</p>
                {a.date_label && <div className="text-xs text-slate-500">{a.date_label}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
