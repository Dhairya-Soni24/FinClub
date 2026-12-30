import React, { useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import { ConfirmDialog, EmptyState, FieldLabel, Modal } from "../../components/ui";
import type {
  AnnouncementRecord,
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

// ── 2. MANAGE NEWS / ANNOUNCEMENTS ───────────────────────────────────
export function NewsTab() {
  const { announcements, createAnnouncement, updateAnnouncement, deleteAnnouncement } = useApp();
  const { notify } = useToast();
  const [editing, setEditing] = useState<Partial<AnnouncementRecord> | null>(null);
  const [toDelete, setToDelete] = useState<AnnouncementRecord | null>(null);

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

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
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
          <Plus className="h-4 w-4" /> Post News
        </button>
      </div>
      {announcements.length === 0 ? (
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

      <Modal open={Boolean(editing)} title={editing?.id ? "Edit News" : "Post News"} onClose={() => setEditing(null)}>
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
            <button type="submit" className="btn-primary w-full">Save News</button>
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
