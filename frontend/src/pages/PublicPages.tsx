import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Brain,
  Calendar,
  MapPin,
  Megaphone,
  Play,
  Ticket,
  Trophy,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { EmptyState, Modal } from "../components/ui";
import { DynamicFormRenderer } from "../components/DynamicFormRenderer";
import { SITE_NAME, SITE_TAGLINE } from "../config/adminModules";
import type { EventRecord, EventRegistration, QuizRecord } from "../types/cms";

export function HomePage() {
  const { events, quizzes, announcements, isAdmin } = useApp();
  const pubEvents = events.filter((e) => e.is_published);
  const pubQuizzes = quizzes.filter((q) => q.is_published);
  const pubNews = announcements.filter((a) => a.is_published);

  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-[#25304D] bg-gradient-to-br from-[#161f38] via-[#10172b] to-[#0B1020] p-8 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs font-medium text-[#F2D57E]">
            {SITE_TAGLINE}
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Welcome to {SITE_NAME}
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Explore upcoming events, play interactive finance quizzes, and stay updated with the
            latest club news.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link to="/events" className="btn-primary">
              Explore Events <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/quiz" className="btn-secondary">
              Play Quizzes
            </Link>
            {isAdmin && (
              <Link to="/admin" className="btn-secondary">
                Open Admin Panel
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-4">
        {[
          { label: "Events", value: pubEvents.length, to: "/events" },
          { label: "Quizzes", value: pubQuizzes.length, to: "/quiz" },
          { label: "News", value: pubNews.length, to: "/news" },
        ].map((stat) => (
          <Link key={stat.label} to={stat.to} className="card-panel text-center transition hover:border-[#D4AF37]/60">
            <div className="font-display text-3xl font-bold text-[#F2D57E]">{stat.value}</div>
            <div className="mt-1 text-xs text-slate-400">{stat.label}</div>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="card-panel space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Upcoming Events</h2>
            <Link to="/events" className="text-xs text-[#F2D57E] hover:underline">
              View all →
            </Link>
          </div>
          {pubEvents.length === 0 ? (
            <p className="text-xs text-slate-400">No events published yet.</p>
          ) : (
            pubEvents.slice(0, 3).map((ev) => (
              <div key={ev.id} className="rounded-xl border border-slate-800 bg-[#0d1428] p-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-white">{ev.title}</div>
                  <span className="text-[11px] text-[#F2D57E]">{ev.status}</span>
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  {ev.event_date || "TBD"} · {ev.location || "TBD"}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card-panel space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Latest News</h2>
            <Link to="/news" className="text-xs text-[#F2D57E] hover:underline">
              View all →
            </Link>
          </div>
          {pubNews.length === 0 ? (
            <p className="text-xs text-slate-400">No announcements yet.</p>
          ) : (
            pubNews.slice(0, 3).map((n) => (
              <div key={n.id} className="rounded-xl border border-slate-800 bg-[#0d1428] p-3">
                <div className="text-sm font-medium text-white">{n.title}</div>
                <div className="mt-1 line-clamp-2 text-xs text-slate-400">{n.body}</div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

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
