import React, { useState } from "react";
import { Calendar, CheckCircle2, ClipboardCheck, Pencil, Pin, Plus, Search, Trash2, Users } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import { ConfirmDialog, EmptyState, FieldLabel, Modal } from "../../components/ui";
import type {
  AnnouncementRecord,
  MarketNewsCategory,
  MarketNewsRecord,
  MemberRecord,
  QuizQuestion,
  QuizRecord,
  UserRole,
} from "../../types/cms";

// ── 1. MANAGE QUIZZES ────────────────────────────────────────────────
const EMPTY_Q: QuizQuestion = { q: "", a: "", b: "", c: "", d: "", correct: "a" };

export function QuizTab() {
  const { quizzes, createQuiz, updateQuiz, deleteQuiz } = useApp();
  const { notify } = useToast();
  const [editing, setEditing] = useState<Partial<QuizRecord> | null>(null);
  const [toDelete, setToDelete] = useState<QuizRecord | null>(null);

  const openNew = () =>
    setEditing({
      title: "",
      topic: "Finance",
      questions: [{ ...EMPTY_Q }],
      is_published: true,
    });

  const updateQuestion = (idx: number, patch: Partial<QuizQuestion>) => {
    const next = [...(editing?.questions || [])];
    next[idx] = { ...next[idx], ...patch };
    setEditing((prev) => (prev ? { ...prev, questions: next } : prev));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title) return;
    const cleaned = (editing.questions || []).filter((q) => q.q.trim());
    if (!cleaned.length) {
      notify("Add at least one question.", "error");
      return;
    }
    const payload = {
      title: editing.title,
      topic: editing.topic || "General",
      questions: cleaned,
      is_published: editing.is_published ?? true,
    };
    if (editing.id) {
      await updateQuiz(editing.id, payload);
      notify("Quiz updated.");
    } else {
      await createQuiz(payload);
      notify("Quiz created.");
    }
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn-primary" onClick={openNew}>
          <Plus className="h-4 w-4" /> Create Quiz
        </button>
      </div>
      {quizzes.length === 0 ? (
        <EmptyState title="No quizzes yet" description="Create your first multiple-choice quiz." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((q) => (
            <div key={q.id} className="card-panel flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#F2D57E]">{q.topic}</span>
                <span className={q.is_published ? "text-emerald-400" : "text-slate-400"}>
                  {q.is_published ? "Published" : "Draft"}
                </span>
              </div>
              <div className="font-semibold text-white">{q.title}</div>
              <div className="text-xs text-slate-400">{q.questions.length} question(s)</div>
              <div className="mt-auto flex gap-2 pt-2">
                <button className="btn-secondary flex-1 py-1.5 text-xs" onClick={() => setEditing(q)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button className="btn-danger py-1.5 text-xs" onClick={() => setToDelete(q)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        title={editing?.id ? "Edit Quiz" : "Create Quiz"}
        onClose={() => setEditing(null)}
        maxWidth="max-w-3xl"
      >
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel required>Quiz Title</FieldLabel>
                <input
                  className="input-base"
                  required
                  value={editing.title || ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>
              <div>
                <FieldLabel>Topic</FieldLabel>
                <input
                  className="input-base"
                  value={editing.topic || ""}
                  onChange={(e) => setEditing({ ...editing, topic: e.target.value })}
                  placeholder="Markets / Investing"
                />
              </div>
            </div>

            <div className="space-y-3">
              {(editing.questions || []).map((q, idx) => (
                <div key={idx} className="space-y-2 rounded-xl border border-slate-700/80 bg-[#0d1428] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#F2D57E]">Question {idx + 1}</span>
                    <button
                      type="button"
                      className="text-xs text-red-400 hover:underline"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          questions: (editing.questions || []).filter((_, i) => i !== idx),
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    className="input-base py-1.5 text-xs"
                    placeholder="Enter question"
                    value={q.q}
                    onChange={(e) => updateQuestion(idx, { q: e.target.value })}
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input className="input-base py-1.5 text-xs" placeholder="Option A" value={q.a} onChange={(e) => updateQuestion(idx, { a: e.target.value })} />
                    <input className="input-base py-1.5 text-xs" placeholder="Option B" value={q.b} onChange={(e) => updateQuestion(idx, { b: e.target.value })} />
                    <input className="input-base py-1.5 text-xs" placeholder="Option C" value={q.c} onChange={(e) => updateQuestion(idx, { c: e.target.value })} />
                    <input className="input-base py-1.5 text-xs" placeholder="Option D" value={q.d} onChange={(e) => updateQuestion(idx, { d: e.target.value })} />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <span>Correct Answer:</span>
                    <select
                      className="input-base w-24 py-1 text-xs"
                      value={q.correct}
                      onChange={(e) => updateQuestion(idx, { correct: e.target.value as "a" | "b" | "c" | "d" })}
                    >
                      <option value="a">A</option>
                      <option value="b">B</option>
                      <option value="c">C</option>
                      <option value="d">D</option>
                    </select>
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="btn-secondary w-full py-1.5 text-xs"
                onClick={() =>
                  setEditing({
                    ...editing,
                    questions: [...(editing.questions || []), { ...EMPTY_Q }],
                  })
                }
              >
                + Add Question
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={editing.is_published ?? true}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="accent-[#D4AF37]"
              />
              Published (visible on Quiz page)
            </label>
            <button type="submit" className="btn-primary w-full">
              Save Quiz
            </button>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Delete quiz "${toDelete?.title}"?`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteQuiz(toDelete.id);
          setToDelete(null);
          notify("Quiz deleted.");
        }}
      />
    </div>
  );
}

// ── 2. MANAGE NEWS (CLUB ANNOUNCEMENTS + MARKET NEWS) ────────────────
export function NewsTab() {
  const {
    announcements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    marketNews,
    createMarketNews,
    updateMarketNews,
    deleteMarketNews,
  } = useApp();
  const { notify } = useToast();
  const [subTab, setSubTab] = useState<"club" | "market">("market");

  const [editing, setEditing] = useState<Partial<AnnouncementRecord> | null>(null);
  const [toDelete, setToDelete] = useState<AnnouncementRecord | null>(null);

  const [editingNews, setEditingNews] = useState<Partial<MarketNewsRecord> | null>(null);
  const [newsToDelete, setNewsToDelete] = useState<MarketNewsRecord | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title) return;
    const payload = {
      title: editing.title,
      category: editing.category || "General",
      body: editing.body || "",
      date_label: editing.date_label || new Date().toLocaleDateString("en-IN"),
      is_published: editing.is_published ?? true,
    };
    if (editing.id) {
      await updateAnnouncement(editing.id, payload);
      notify("Announcement updated.");
    } else {
      await createAnnouncement(payload);
      notify("Announcement published.");
    }
    setEditing(null);
  };

  const saveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNews?.title?.trim()) return;
    if (!editingNews.id && !editingNews.url?.trim()) {
      notify("Enter a valid article URL.", "error");
      return;
    }
    try {
      if (editingNews.id) {
        await updateMarketNews(editingNews.id, {
          title: editingNews.title.trim(),
          category: (editingNews.category as MarketNewsCategory) || "Markets",
          summary: editingNews.summary || "",
          takeaway: editingNews.takeaway || "",
          pinned: Boolean(editingNews.pinned),
        });
        notify("Market news updated.");
      } else {
        const cleanUrl = editingNews.url!.trim();
        let host = "Club Pick";
        try {
          const parsed = new URL(cleanUrl);
          if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            notify("URL must start with http:// or https://", "error");
            return;
          }
          host = parsed.hostname.replace(/^www\./, "");
        } catch {
          notify("Enter a valid article URL.", "error");
          return;
        }
        await createMarketNews({
          title: editingNews.title.trim(),
          url: cleanUrl,
          source: editingNews.source?.trim() || host,
          category: (editingNews.category as MarketNewsCategory) || "Markets",
          summary: editingNews.summary?.trim() || "",
          takeaway: editingNews.takeaway?.trim() || "",
          image_url: editingNews.image_url?.trim() || "",
          published_at: new Date().toISOString(),
          pinned: Boolean(editingNews.pinned),
        });
        notify("Added to Market News.");
      }
      setEditingNews(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save news item.", "error");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#25304D] bg-[#0e1424] p-1">
          <button
            onClick={() => setSubTab("market")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              subTab === "market" ? "bg-[#D4AF37] text-[#0B1020]" : "text-slate-300"
            }`}
          >
            Market News ({marketNews.length})
          </button>
          <button
            onClick={() => setSubTab("club")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              subTab === "club" ? "bg-[#D4AF37] text-[#0B1020]" : "text-slate-300"
            }`}
          >
            Club Updates ({announcements.length})
          </button>
        </div>

        {subTab === "market" ? (
          <button
            className="btn-primary"
            onClick={() =>
              setEditingNews({
                title: "",
                url: "",
                source: "",
                category: "Markets",
                summary: "",
                takeaway: "",
                pinned: false,
              })
            }
          >
            <Plus className="h-4 w-4" /> Add Market Link
          </button>
        ) : (
          <button
            className="btn-primary"
            onClick={() =>
              setEditing({
                title: "",
                category: "General",
                body: "",
                date_label: new Date().toLocaleDateString("en-IN"),
                is_published: true,
              })
            }
          >
            <Plus className="h-4 w-4" /> Post Announcement
          </button>
        )}
      </div>

      {subTab === "market" ? (
        marketNews.length === 0 ? (
          <EmptyState
            title="No market news yet"
            description="Headlines sync via GitHub Actions RSS fetcher, or add curated links here."
          />
        ) : (
          <div className="space-y-3">
            {marketNews.map((n) => (
              <div key={n.id} className="card-panel flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {n.pinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-semibold text-[#F2D57E]">
                        <Pin className="h-2.5 w-2.5" /> Pinned
                      </span>
                    )}
                    <span className="truncate font-semibold text-white">{n.title}</span>
                    <span className="rounded-full bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-medium text-[#F2D57E]">
                      {n.category}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-xs text-slate-400">
                    {n.source} · {n.url}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    className="btn-secondary py-1.5 text-xs"
                    onClick={async () => {
                      await updateMarketNews(n.id, { pinned: !n.pinned });
                      notify(n.pinned ? "Unpinned." : "Pinned to top!");
                    }}
                  >
                    <Pin className="h-3.5 w-3.5" /> {n.pinned ? "Unpin" : "Pin"}
                  </button>
                  <button className="btn-secondary py-1.5 text-xs" onClick={() => setEditingNews(n)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button className="btn-danger py-1.5 text-xs" onClick={() => setNewsToDelete(n)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : announcements.length === 0 ? (
        <EmptyState title="No announcements yet" description="Post club updates and deadlines here." />
      ) : (
        <div className="space-y-3">
          {announcements.map((a) => (
            <div key={a.id} className="card-panel flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{a.title}</span>
                  <span className="rounded-full bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-medium text-[#F2D57E]">
                    {a.category}
                  </span>
                </div>
                <div className="mt-0.5 line-clamp-1 text-xs text-slate-400">{a.body}</div>
              </div>
              <div className="flex gap-2">
                <button className="btn-secondary py-1.5 text-xs" onClick={() => setEditing(a)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button className="btn-danger py-1.5 text-xs" onClick={() => setToDelete(a)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Club Announcement Modal */}
      <Modal open={Boolean(editing)} title={editing?.id ? "Edit Announcement" : "Post Announcement"} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save} className="space-y-3">
            <div>
              <FieldLabel required>Title</FieldLabel>
              <input className="input-base" required value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel>Category</FieldLabel>
                <select className="input-base" value={editing.category || "General"} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                  <option>General</option>
                  <option>Event</option>
                  <option>Deadline</option>
                  <option>Achievement</option>
                  <option>Opportunity</option>
                </select>
              </div>
              <div>
                <FieldLabel>Date Label</FieldLabel>
                <input className="input-base" value={editing.date_label || ""} onChange={(e) => setEditing({ ...editing, date_label: e.target.value })} />
              </div>
            </div>
            <div>
              <FieldLabel required>Message</FieldLabel>
              <textarea rows={4} className="input-base" required value={editing.body || ""} onChange={(e) => setEditing({ ...editing, body: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={editing.is_published ?? true}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="accent-[#D4AF37]"
              />
              Published (visible on News page)
            </label>
            <button type="submit" className="btn-primary w-full">Save Announcement</button>
          </form>
        )}
      </Modal>

      {/* Market News Modal */}
      <Modal
        open={Boolean(editingNews)}
        title={editingNews?.id ? "Edit Market News" : "Add Market News Link"}
        onClose={() => setEditingNews(null)}
      >
        {editingNews && (
          <form onSubmit={saveNews} className="space-y-3">
            <div>
              <FieldLabel required>Headline</FieldLabel>
              <input
                className="input-base"
                required
                value={editingNews.title || ""}
                onChange={(e) => setEditingNews({ ...editingNews, title: e.target.value })}
              />
            </div>
            {!editingNews.id && (
              <div>
                <FieldLabel required>Article URL</FieldLabel>
                <input
                  type="url"
                  className="input-base"
                  required
                  placeholder="https://…"
                  value={editingNews.url || ""}
                  onChange={(e) => setEditingNews({ ...editingNews, url: e.target.value })}
                />
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              {!editingNews.id && (
                <div>
                  <FieldLabel>Source</FieldLabel>
                  <input
                    className="input-base"
                    placeholder="LiveMint, Reuters…"
                    value={editingNews.source || ""}
                    onChange={(e) => setEditingNews({ ...editingNews, source: e.target.value })}
                  />
                </div>
              )}
              <div>
                <FieldLabel>Category</FieldLabel>
                <select
                  className="input-base"
                  value={editingNews.category || "Markets"}
                  onChange={(e) =>
                    setEditingNews({
                      ...editingNews,
                      category: e.target.value as MarketNewsCategory,
                    })
                  }
                >
                  <option>India</option>
                  <option>Global</option>
                  <option>Markets</option>
                  <option>Macro</option>
                  <option>Startups</option>
                  <option>Crypto</option>
                </select>
              </div>
            </div>
            <div>
              <FieldLabel>Short Summary</FieldLabel>
              <textarea
                rows={2}
                className="input-base"
                value={editingNews.summary || ""}
                onChange={(e) => setEditingNews({ ...editingNews, summary: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>Club Takeaway (optional)</FieldLabel>
              <textarea
                rows={2}
                className="input-base"
                placeholder="Why this matters for members…"
                value={editingNews.takeaway || ""}
                onChange={(e) => setEditingNews({ ...editingNews, takeaway: e.target.value })}
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={Boolean(editingNews.pinned)}
                onChange={(e) => setEditingNews({ ...editingNews, pinned: e.target.checked })}
                className="accent-[#D4AF37]"
              />
              Pin to top of Market News
            </label>
            <button type="submit" className="btn-primary w-full">
              {editingNews.id ? "Save Changes" : "Add to Market News"}
            </button>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Delete announcement "${toDelete?.title}"?`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteAnnouncement(toDelete.id);
          setToDelete(null);
          notify("Deleted.");
        }}
      />

      <ConfirmDialog
        open={Boolean(newsToDelete)}
        message={`Remove news item "${newsToDelete?.title}"?`}
        onCancel={() => setNewsToDelete(null)}
        onConfirm={async () => {
          if (newsToDelete) await deleteMarketNews(newsToDelete.id);
          setNewsToDelete(null);
          notify("Removed.");
        }}
      />
    </div>
  );
}

// ── 4. MEMBERS ───────────────────────────────────────────────────────
export function MembersTab() {
  const { members, createMember, deleteMember } = useApp();
  const { notify } = useToast();
  const [name, setName] = useState("");
  const [year, setYear] = useState("1st Year");
  const [role, setRole] = useState("Member");
  const [email, setEmail] = useState("");
  const [toDelete, setToDelete] = useState<MemberRecord | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await createMember({ name: name.trim(), year, role, email: email.trim() });
    setName("");
    setEmail("");
    notify("Member added.");
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="card-panel grid gap-3 sm:grid-cols-5">
        <input className="input-base" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="input-base" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <select className="input-base" value={year} onChange={(e) => setYear(e.target.value)}>
          <option>1st Year</option>
          <option>2nd Year</option>
          <option>3rd Year</option>
          <option>4th Year</option>
        </select>
        <input className="input-base" placeholder="Role (Member, Lead…)" value={role} onChange={(e) => setRole(e.target.value)} />
        <button type="submit" className="btn-primary">
          <Plus className="h-4 w-4" /> Add
        </button>
      </form>

      {members.length === 0 ? (
        <EmptyState title="No members yet" description="Add club members using the form above." />
      ) : (
        <div className="space-y-2">
          {members.map((m) => (
            <div key={m.id} className="card-panel flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D4AF37]/20 text-xs font-bold text-[#F2D57E]">
                  {m.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    {m.name}
                    <span className="rounded-full bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-medium text-[#F2D57E]">
                      {m.role}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">
                    {m.year} {m.email && `· ${m.email}`}
                  </div>
                </div>
              </div>
              <button className="btn-danger py-1 text-xs" onClick={() => setToDelete(m)}>
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Remove member "${toDelete?.name}"?`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteMember(toDelete.id);
          setToDelete(null);
          notify("Member removed.");
        }}
      />
    </div>
  );
}

// ── 5. ATTENDANCE ────────────────────────────────────────────────────
export function AttendanceTab() {
  const { events, members, attendance, saveAttendance } = useApp();
  const { notify } = useToast();
  const [eventId, setEventId] = useState(events[0]?.id || "");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [presentIds, setPresentIds] = useState<string[]>([]);
  const [memberSearch, setMemberSearch] = useState("");

  const toggle = (id: string) =>
    setPresentIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const filteredMembers = members.filter((m) => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      m.year.toLowerCase().includes(q)
    );
  });

  const handleSave = async () => {
    if (!eventId) {
      notify("Select an event first.", "error");
      return;
    }
    const ev = events.find((e) => e.id === eventId);
    await saveAttendance(eventId, ev?.title || "Event", date, presentIds);
    notify(`Saved attendance: ${presentIds.length}/${members.length} present`);
  };

  return (
    <div className="space-y-6">
      <div className="card-panel space-y-5 rounded-3xl p-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/15 text-[#F2D57E]">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">Record Session Attendance</h2>
            <p className="text-xs text-slate-400">
              Pick an event and date, check off present members, and save to history.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel>Event</FieldLabel>
            <select className="input-base" value={eventId} onChange={(e) => setEventId(e.target.value)}>
              <option value="">-- Select Event --</option>
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title} ({e.event_date || "TBD"})
                </option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel>Date</FieldLabel>
            <input type="date" className="input-base" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-800/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Users className="h-4 w-4 text-[#F2D57E]" />
            <span>
              Present:{" "}
              <strong className="font-semibold text-white">
                {presentIds.length}/{members.length}
              </strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {members.length > 0 && (
              <div className="relative flex-1 sm:flex-none">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  className="input-base w-full py-1.5 pl-8 text-xs sm:w-44"
                  placeholder="Filter members…"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                />
              </div>
            )}
            <button type="button" className="btn-secondary py-1.5 text-xs" onClick={() => setPresentIds(members.map((m) => m.id))}>
              Mark All
            </button>
            <button type="button" className="btn-secondary py-1.5 text-xs" onClick={() => setPresentIds([])}>
              Clear
            </button>
          </div>
        </div>

        {members.length === 0 ? (
          <EmptyState title="No members yet" description="Add members first to start marking attendance." />
        ) : filteredMembers.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-400">No members match "{memberSearch}".</p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {filteredMembers.map((m) => {
              const checked = presentIds.includes(m.id);
              return (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${
                    checked
                      ? "border-emerald-500/40 bg-emerald-500/10"
                      : "border-slate-800 bg-[#0d1428] hover:border-slate-600"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(m.id)}
                      className="h-4 w-4 shrink-0 accent-[#D4AF37]"
                    />
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D4AF37]/15 text-[11px] font-bold text-[#F2D57E]">
                      {m.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-white">{m.name}</div>
                      <div className="truncate text-[11px] text-slate-400">
                        {m.role} · {m.year}
                      </div>
                    </div>
                  </div>
                  {checked && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                </label>
              );
            })}
          </div>
        )}

        <button className="btn-primary w-full py-2.5" onClick={handleSave}>
          <ClipboardCheck className="h-4 w-4" />
          Save Attendance
        </button>
      </div>

      <div className="space-y-3">
        <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-400">
          Saved Sessions
        </h3>
        {attendance.length === 0 ? (
          <EmptyState title="No attendance records yet" description="Saved sessions appear here." />
        ) : (
          attendance.map((rec) => {
            const pc = rec.present_ids.length;
            const tc = members.length;
            const pct = tc ? Math.round((pc / tc) * 100) : 0;
            const barClass =
              pct >= 80
                ? "bg-gradient-to-r from-emerald-500 to-teal-300"
                : pct >= 60
                ? "bg-gradient-to-r from-[#D4AF37] to-[#F2D57E]"
                : "bg-gradient-to-r from-rose-500 to-amber-400";
            const pctClass =
              pct >= 80 ? "text-emerald-300" : pct >= 60 ? "text-[#F2D57E]" : "text-rose-300";
            return (
              <div
                key={rec.id}
                className="card-panel space-y-3 transition duration-200 hover:border-slate-600/80 hover:bg-[#161e33]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate font-display text-base font-semibold text-white">
                      {rec.event_title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      {rec.date}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className={`font-display text-xl font-bold ${pctClass}`}>{pct}%</div>
                    <div className="text-[11px] text-slate-400">
                      {pc}/{tc} present
                    </div>
                  </div>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ── 3. ACCESS CONTROL (ADMIN | USER) ─────────────────────────────────
export function AccessControlTab() {
  const { profiles, updateProfileRole } = useApp();
  const { notify } = useToast();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");

  const filtered = profiles
    .filter((p) => (roleFilter === "ALL" ? true : p.role === roleFilter))
    .filter(
      (p) =>
        p.email.toLowerCase().includes(search.toLowerCase()) ||
        p.full_name.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="space-y-4">
      <div className="card-panel flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            className="input-base pl-9"
            placeholder="Search users by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5">
          {(["ALL", "ADMIN", "USER"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                roleFilter === r
                  ? "bg-[#D4AF37] text-[#0B1020]"
                  : "border border-slate-700 text-slate-300"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No users found" description="Users appear here after signing in." />
      ) : (
        <div className="space-y-2">
          {filtered.map((p) => (
            <div key={p.id} className="card-panel flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-medium text-white">{p.full_name}</div>
                <div className="text-xs text-slate-400">{p.email}</div>
              </div>
              <select
                className="input-base w-36 py-1.5 text-xs"
                value={p.role}
                onChange={async (e) => {
                  const role = e.target.value as UserRole;
                  await updateProfileRole(p.id, role);
                  notify(`Updated ${p.email} to ${role}`);
                }}
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
