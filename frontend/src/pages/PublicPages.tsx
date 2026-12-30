import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  MapPin,
  Send,
  Ticket,
  Trophy,
  Video,
  Link2,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { EmptyState, Modal } from "../components/ui";
import { DynamicFormRenderer } from "../components/DynamicFormRenderer";
import { SITE_NAME, SITE_TAGLINE } from "../config/adminModules";
import type { BlogRecord, EventRecord, EventRegistration } from "../types/cms";

export function HomePage() {
  const { events, projects, resources, blogs, team, achievements } = useApp();
  const pubEvents = events.filter((e) => e.is_published);
  const pubProjects = projects.filter((p) => p.is_published);
  const pubBlogs = blogs.filter((b) => b.status === "published");
  const pubResources = resources.filter((r) => r.is_published);

  return (
    <div className="space-y-12">
      <section className="rounded-3xl border border-[#25304D] bg-gradient-to-br from-[#161f38] via-[#10172b] to-[#0B1020] p-8 sm:p-12">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs font-medium text-[#F2D57E]">
            {SITE_TAGLINE}
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {SITE_NAME} — Dynamic Community Portal
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Every event, project, resource, article, achievement, and team member on this website
            is managed live from the protected Admin Control Panel with zero hardcoded content.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/events" className="btn-primary">
              Explore Events <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/admin" className="btn-secondary">
              Open Admin CMS
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Published Events", value: pubEvents.length },
          { label: "Projects", value: pubProjects.length },
          { label: "Resources", value: pubResources.length },
          { label: "Team Members", value: team.length },
        ].map((stat) => (
          <div key={stat.label} className="card-panel text-center">
            <div className="font-display text-3xl font-bold text-[#F2D57E]">{stat.value}</div>
            <div className="mt-1 text-xs text-slate-400">{stat.label}</div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-white">Upcoming & Live Events</h2>
          <Link to="/events" className="text-xs font-medium text-[#F2D57E] hover:underline">
            View all →
          </Link>
        </div>
        {pubEvents.length === 0 ? (
          <EmptyState
            title="No published events yet"
            description="Add and publish events in Admin Panel → Manage Events."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {pubEvents.slice(0, 3).map((ev) => (
              <div key={ev.id} className="card-panel flex flex-col gap-3">
                {ev.banner_url && (
                  <img
                    src={ev.banner_url}
                    alt={ev.title}
                    className="h-40 w-full rounded-xl object-cover"
                  />
                )}
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#F2D57E]">
                    {ev.status}
                  </span>
                  <span className="text-xs text-slate-400">{ev.type}</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-white">{ev.title}</h3>
                <p className="line-clamp-2 text-xs text-slate-400">{ev.short_description}</p>
                <div className="mt-auto text-xs text-slate-400">
                  {ev.event_date} · {ev.location}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="card-panel space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Latest Blogs</h2>
            <Link to="/blogs" className="text-xs text-[#F2D57E] hover:underline">
              All blogs →
            </Link>
          </div>
          {pubBlogs.length === 0 ? (
            <p className="text-xs text-slate-400">No published articles yet.</p>
          ) : (
            pubBlogs.slice(0, 3).map((b) => (
              <div key={b.id} className="rounded-xl border border-slate-800 bg-[#0d1428] p-3">
                <div className="text-sm font-medium text-white">{b.title}</div>
                <div className="mt-1 text-xs text-slate-400">{b.short_description}</div>
              </div>
            ))
          )}
        </div>

        <div className="card-panel space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Key Achievements</h2>
            <Link to="/achievements" className="text-xs text-[#F2D57E] hover:underline">
              Timeline →
            </Link>
          </div>
          {achievements.filter((a) => a.is_published).length === 0 ? (
            <p className="text-xs text-slate-400">No achievements added yet.</p>
          ) : (
            achievements
              .filter((a) => a.is_published)
              .slice(0, 3)
              .map((a) => (
                <div key={a.id} className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0d1428] p-3">
                  <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                  <div>
                    <div className="text-sm font-medium text-white">{a.title}</div>
                    <div className="text-xs text-slate-400">{a.date_label}</div>
                  </div>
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
          <p className="text-sm text-slate-400">Dynamic events synced directly from the CMS.</p>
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
          description="Publish events from Admin Panel → Manage Events."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((ev) => (
            <div key={ev.id} className="card-panel flex flex-col gap-3">
              {ev.banner_url && (
                <img
                  src={ev.banner_url}
                  alt={ev.title}
                  className="h-44 w-full rounded-xl object-cover"
                />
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
              {ev.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {ev.tags.map((tag) => (
                    <span key={tag} className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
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
            <div className="text-sm text-emerald-400">Registration confirmed! Save this QR ticket for check-in.</div>
            {ticket.qr_code_url && (
              <img
                src={ticket.qr_code_url}
                alt="Ticket QR"
                className="mx-auto h-48 w-48 rounded-xl border border-slate-700 bg-white p-2"
              />
            )}
            <div className="rounded-xl border border-slate-800 bg-[#0d1428] p-3 text-xs text-slate-300">
              <div>
                <b>Ticket Code:</b> <span className="font-mono text-[#F2D57E]">{ticket.ticket_code}</span>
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
            {activeEvent?.form_fields.length === 0 && (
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
            )}
            {activeEvent && activeEvent.form_fields.length > 0 && (
              <DynamicFormRenderer
                fields={activeEvent.form_fields}
                values={answers}
                onChange={(k, val) => setAnswers((prev) => ({ ...prev, [k]: val }))}
              />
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

export function ProjectsPage() {
  const { projects } = useApp();
  const visible = projects.filter((p) => p.is_published);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Projects</h1>
        <p className="text-sm text-slate-400">Club research, tools, and showcase builds.</p>
      </div>
      {visible.length === 0 ? (
        <EmptyState title="No projects yet" description="Add projects from Admin Panel → Manage Projects." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <div key={p.id} className="card-panel flex flex-col gap-3">
              {p.cover_url && (
                <img src={p.cover_url} alt={p.title} className="h-40 w-full rounded-xl object-cover" />
              )}
              <span className="w-fit rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-medium text-blue-300">
                {p.category}
              </span>
              <h3 className="font-display text-lg font-semibold text-white">{p.title}</h3>
              <p className="text-xs text-slate-300">{p.short_description}</p>
              <div className="flex flex-wrap gap-1.5">
                {p.tech_stack.map((t) => (
                  <span key={t} className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex gap-2 pt-2">
                {p.github_url && (
                  <a href={p.github_url} target="_blank" rel="noreferrer" className="btn-secondary flex-1 py-1.5 text-xs">
                    <Github className="h-3.5 w-3.5" /> GitHub
                  </a>
                )}
                {p.live_url && (
                  <a href={p.live_url} target="_blank" rel="noreferrer" className="btn-primary flex-1 py-1.5 text-xs">
                    <ExternalLink className="h-3.5 w-3.5" /> Live
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ResourcesPage() {
  const { resources } = useApp();
  const [cat, setCat] = useState("ALL");
  const visible = resources.filter((r) => r.is_published);
  const categories = ["ALL", ...Array.from(new Set(visible.map((r) => r.category)))];
  const filtered = visible.filter((r) => (cat === "ALL" ? true : r.category === cat));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Resources</h1>
          <p className="text-sm text-slate-400">Curated YouTube videos, guides, and finance links.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                cat === c ? "bg-[#D4AF37] text-[#0B1020]" : "border border-slate-700 text-slate-300"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      {filtered.length === 0 ? (
        <EmptyState title="No resources yet" description="Add links or videos in Admin Panel → Manage Resources." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <a
              key={r.id}
              href={r.url}
              target="_blank"
              rel="noreferrer"
              className="card-panel flex flex-col gap-3 transition hover:border-[#D4AF37]/60"
            >
              {r.thumbnail_url && (
                <img src={r.thumbnail_url} alt={r.title} className="h-36 w-full rounded-xl object-cover" />
              )}
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-[#F2D57E]">
                  {r.type === "youtube" ? <Video className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                  {r.type}
                </span>
                <span className="text-slate-400">{r.category}</span>
              </div>
              <h3 className="font-semibold text-white">{r.title}</h3>
              <p className="text-xs text-slate-400">{r.description}</p>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function BlogsPage() {
  const { blogs } = useApp();
  const [reading, setReading] = useState<BlogRecord | null>(null);
  const visible = blogs.filter((b) => b.status === "published");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Blogs</h1>
        <p className="text-sm text-slate-400">Published market analyses and club articles.</p>
      </div>
      {visible.length === 0 ? (
        <EmptyState title="No published blogs" description="Create and publish articles in Admin Panel → Manage Blogs." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((b) => (
            <div key={b.id} className="card-panel flex flex-col gap-3">
              {b.featured_image_url && (
                <img src={b.featured_image_url} alt={b.title} className="h-40 w-full rounded-xl object-cover" />
              )}
              <span className="w-fit rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#F2D57E]">
                {b.topic}
              </span>
              <h3 className="font-display text-lg font-semibold text-white">{b.title}</h3>
              <p className="text-xs text-slate-300">{b.short_description}</p>
              <div className="mt-auto flex items-center justify-between pt-2 text-xs text-slate-400">
                <span>{b.author_name || "FinClub"}</span>
                <button onClick={() => setReading(b)} className="text-[#F2D57E] hover:underline">
                  Read article →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(reading)} title={reading?.title || ""} onClose={() => setReading(null)} maxWidth="max-w-3xl">
        {reading && (
          <div className="space-y-4">
            {reading.featured_image_url && (
              <img src={reading.featured_image_url} alt={reading.title} className="h-64 w-full rounded-xl object-cover" />
            )}
            <div className="text-xs text-slate-400">
              {reading.topic} · By {reading.author_name} {reading.author_role && `(${reading.author_role})`}
            </div>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
              {reading.content}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function TeamPage() {
  const { team } = useApp();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Team</h1>
        <p className="text-sm text-slate-400">Meet the people leading the club.</p>
      </div>
      {team.length === 0 ? (
        <EmptyState title="No team members yet" description="Add members from Admin Panel → Manage Team." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m) => (
            <div key={m.id} className="card-panel flex flex-col items-center text-center">
              {m.photo_url ? (
                <img src={m.photo_url} alt={m.name} className="h-24 w-24 rounded-full object-cover" />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#D4AF37]/20 font-display text-2xl font-bold text-[#F2D57E]">
                  {m.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <h3 className="mt-3 font-semibold text-white">{m.name}</h3>
              <div className="text-xs font-medium text-[#F2D57E]">{m.role}</div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {m.department} {m.batch && `· ${m.batch}`}
              </div>
              <div className="mt-3 flex gap-2 text-slate-400">
                {m.github_url && (
                  <a href={m.github_url} target="_blank" rel="noreferrer" className="hover:text-white">
                    <Github className="h-4 w-4" />
                  </a>
                )}
                {m.linkedin_url && (
                  <a href={m.linkedin_url} target="_blank" rel="noreferrer" className="hover:text-white">
                    <Linkedin className="h-4 w-4" />
                  </a>
                )}
                {m.website_url && (
                  <a href={m.website_url} target="_blank" rel="noreferrer" className="hover:text-white">
                    <Globe className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AchievementsPage() {
  const { achievements } = useApp();
  const visible = achievements.filter((a) => a.is_published);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Achievements</h1>
        <p className="text-sm text-slate-400">Milestones ordered directly from the Admin Panel.</p>
      </div>
      {visible.length === 0 ? (
        <EmptyState title="No achievements yet" description="Add timeline milestones in Admin Panel → Achievements." />
      ) : (
        <div className="space-y-4 border-l border-[#D4AF37]/40 pl-6">
          {visible.map((a) => (
            <div key={a.id} className="card-panel relative">
              <span className="absolute -left-[33px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[#0B1020] bg-[#D4AF37]" />
              <div className="text-xs font-medium text-[#F2D57E]">{a.date_label}</div>
              <h3 className="mt-1 font-display text-lg font-semibold text-white">{a.title}</h3>
              {a.subtitle && <div className="text-xs text-slate-300">{a.subtitle}</div>}
              <p className="mt-2 text-xs text-slate-400">{a.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AlumniPage() {
  const { alumni } = useApp();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Alumni</h1>
        <p className="text-sm text-slate-400">Our alumni network across finance and tech.</p>
      </div>
      {alumni.length === 0 ? (
        <EmptyState title="No alumni profiles yet" description="Add alumni in Admin Panel → Manage Alumni." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {alumni.map((a) => (
            <div key={a.id} className="card-panel flex flex-col items-center text-center">
              {a.photo_url ? (
                <img src={a.photo_url} alt={a.name} className="h-20 w-20 rounded-full object-cover" />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-500/20 font-display text-xl font-bold text-blue-300">
                  {a.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <h3 className="mt-3 font-semibold text-white">{a.name}</h3>
              <div className="text-xs text-[#F2D57E]">{a.role}</div>
              <div className="text-xs text-slate-400">{a.company}</div>
              <div className="mt-0.5 text-[11px] text-slate-500">Batch {a.batch}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ContactPage() {
  const { submitMessage } = useApp();
  const { notify } = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await submitMessage(form);
      setForm({ name: "", email: "", subject: "", message: "" });
      notify("Message sent! Our team will get back to you.");
    } catch {
      notify("Could not send message.", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Contact Us</h1>
        <p className="text-sm text-slate-400">
          Inquiries go directly into the Admin Panel → Contact Inquiries tab.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="card-panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-slate-300">Name *</label>
            <input className="input-base" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300">Email *</label>
            <input type="email" className="input-base" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-300">Subject</label>
          <input className="input-base" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-300">Message *</label>
          <textarea rows={4} className="input-base" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        </div>
        <button type="submit" disabled={sending} className="btn-primary w-full">
          <Send className="h-4 w-4" /> {sending ? "Sending…" : "Send Message"}
        </button>
      </form>
    </div>
  );
}
