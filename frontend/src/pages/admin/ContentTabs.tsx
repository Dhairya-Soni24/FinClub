import React, { useState } from "react";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import {
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  ImageUploader,
  Modal,
  slugify,
  splitCsv,
} from "../../components/ui";
import type {
  AchievementRecord,
  AlumniRecord,
  BlogRecord,
  ProjectRecord,
  ResourceRecord,
  TeamMemberRecord,
  UserRole,
} from "../../types/cms";

// ── 1. PROJECTS ──────────────────────────────────────────────────────
export function ProjectsTab() {
  const { projects, createProject, updateProject, deleteProject } = useApp();
  const { notify } = useToast();
  const [editing, setEditing] = useState<Partial<ProjectRecord> | null>(null);
  const [toDelete, setToDelete] = useState<ProjectRecord | null>(null);
  const [techInput, setTechInput] = useState("");
  const [featInput, setFeatInput] = useState("");

  const openNew = () => {
    setTechInput("");
    setFeatInput("");
    setEditing({
      title: "",
      category: "Research",
      tech_stack: [],
      github_url: "",
      live_url: "",
      short_description: "",
      full_description: "",
      features: [],
      cover_url: "",
      gallery_urls: [],
      is_published: true,
    });
  };

  const openEdit = (p: ProjectRecord) => {
    setTechInput(p.tech_stack.join(", "));
    setFeatInput(p.features.join(", "));
    setEditing(p);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title) return;
    const payload = {
      title: editing.title,
      category: editing.category || "Research",
      tech_stack: splitCsv(techInput),
      github_url: editing.github_url || "",
      live_url: editing.live_url || "",
      short_description: editing.short_description || "",
      full_description: editing.full_description || "",
      features: splitCsv(featInput),
      cover_url: editing.cover_url || "",
      gallery_urls: editing.gallery_urls || [],
      is_published: editing.is_published ?? true,
    };
    if (editing.id) {
      await updateProject(editing.id, payload);
      notify("Project updated.");
    } else {
      await createProject(payload);
      notify("Project created.");
    }
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn-primary" onClick={openNew}>
          <Plus className="h-4 w-4" /> Add Project
        </button>
      </div>
      {projects.length === 0 ? (
        <EmptyState title="No projects yet" description="Create your first project showcase item." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <div key={p.id} className="card-panel flex flex-col gap-2">
              {p.cover_url && <img src={p.cover_url} alt={p.title} className="h-32 w-full rounded-xl object-cover" />}
              <div className="text-xs text-[#F2D57E]">{p.category}</div>
              <div className="font-semibold text-white">{p.title}</div>
              <div className="line-clamp-2 text-xs text-slate-400">{p.short_description}</div>
              <div className="mt-auto flex gap-2 pt-2">
                <button className="btn-secondary flex-1 py-1.5 text-xs" onClick={() => openEdit(p)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button className="btn-danger py-1.5 text-xs" onClick={() => setToDelete(p)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(editing)} title={editing?.id ? "Edit Project" : "New Project"} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save} className="space-y-3">
            <div>
              <FieldLabel required>Title</FieldLabel>
              <input className="input-base" required value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel>Category</FieldLabel>
                <input className="input-base" value={editing.category || ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              </div>
              <div>
                <FieldLabel>Tech Stack (comma separated)</FieldLabel>
                <input className="input-base" value={techInput} onChange={(e) => setTechInput(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel>GitHub URL</FieldLabel>
                <input className="input-base" value={editing.github_url || ""} onChange={(e) => setEditing({ ...editing, github_url: e.target.value })} />
              </div>
              <div>
                <FieldLabel>Live URL</FieldLabel>
                <input className="input-base" value={editing.live_url || ""} onChange={(e) => setEditing({ ...editing, live_url: e.target.value })} />
              </div>
            </div>
            <div>
              <FieldLabel>Short Description</FieldLabel>
              <textarea rows={2} className="input-base" value={editing.short_description || ""} onChange={(e) => setEditing({ ...editing, short_description: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Features (comma separated)</FieldLabel>
              <input className="input-base" value={featInput} onChange={(e) => setFeatInput(e.target.value)} />
            </div>
            <ImageUploader label="Cover Image" value={editing.cover_url || ""} onChange={(url) => setEditing({ ...editing, cover_url: url })} />
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input type="checkbox" checked={editing.is_published ?? true} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} className="accent-[#D4AF37]" />
              Published on website
            </label>
            <button type="submit" className="btn-primary w-full">Save Project</button>
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Delete project "${toDelete?.title}"?`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteProject(toDelete.id);
          setToDelete(null);
          notify("Project deleted.");
        }}
      />
    </div>
  );
}

// ── 2. RESOURCES ─────────────────────────────────────────────────────
export function ResourcesTab() {
  const { resources, createResource, updateResource, deleteResource } = useApp();
  const { notify } = useToast();
  const [editing, setEditing] = useState<Partial<ResourceRecord> | null>(null);
  const [toDelete, setToDelete] = useState<ResourceRecord | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title || !editing?.url) return;
    const payload = {
      title: editing.title,
      category: editing.category || "Markets",
      type: editing.type || "link",
      url: editing.url,
      description: editing.description || "",
      thumbnail_url: editing.thumbnail_url || "",
      is_published: editing.is_published ?? true,
    };
    if (editing.id) {
      await updateResource(editing.id, payload);
      notify("Resource updated.");
    } else {
      await createResource(payload);
      notify("Resource added.");
    }
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          className="btn-primary"
          onClick={() =>
            setEditing({ title: "", category: "Markets", type: "link", url: "", description: "", thumbnail_url: "", is_published: true })
          }
        >
          <Plus className="h-4 w-4" /> Add Resource
        </button>
      </div>
      {resources.length === 0 ? (
        <EmptyState title="No resources yet" description="Add YouTube videos or website links." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {resources.map((r) => (
            <div key={r.id} className="card-panel flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#F2D57E]">{r.type.toUpperCase()}</span>
                <span className="text-slate-400">{r.category}</span>
              </div>
              <div className="font-semibold text-white">{r.title}</div>
              <div className="truncate text-xs text-slate-400">{r.url}</div>
              <div className="mt-auto flex gap-2 pt-2">
                <button className="btn-secondary flex-1 py-1.5 text-xs" onClick={() => setEditing(r)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button className="btn-danger py-1.5 text-xs" onClick={() => setToDelete(r)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(editing)} title={editing?.id ? "Edit Resource" : "Add Resource"} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save} className="space-y-3">
            <div>
              <FieldLabel required>Title</FieldLabel>
              <input className="input-base" required value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel>Category</FieldLabel>
                <input className="input-base" value={editing.category || ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              </div>
              <div>
                <FieldLabel>Type</FieldLabel>
                <select className="input-base" value={editing.type || "link"} onChange={(e) => setEditing({ ...editing, type: e.target.value as "youtube" | "link" })}>
                  <option value="link">Website Link</option>
                  <option value="youtube">YouTube Video</option>
                </select>
              </div>
            </div>
            <div>
              <FieldLabel required>URL</FieldLabel>
              <input type="url" className="input-base" required value={editing.url || ""} onChange={(e) => setEditing({ ...editing, url: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Description</FieldLabel>
              <textarea rows={2} className="input-base" value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <ImageUploader label="Thumbnail" value={editing.thumbnail_url || ""} onChange={(url) => setEditing({ ...editing, thumbnail_url: url })} />
            <button type="submit" className="btn-primary w-full">Save Resource</button>
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Delete resource "${toDelete?.title}"?`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteResource(toDelete.id);
          setToDelete(null);
          notify("Resource deleted.");
        }}
      />
    </div>
  );
}

// ── 3. BLOGS ─────────────────────────────────────────────────────────
export function BlogsTab() {
  const { blogs, createBlog, updateBlog, deleteBlog } = useApp();
  const { notify } = useToast();
  const [editing, setEditing] = useState<Partial<BlogRecord> | null>(null);
  const [preview, setPreview] = useState<BlogRecord | null>(null);
  const [toDelete, setToDelete] = useState<BlogRecord | null>(null);
  const [tagsInput, setTagsInput] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title) return;
    const payload = {
      title: editing.title,
      slug: editing.slug || slugify(editing.title),
      topic: editing.topic || "Finance",
      short_description: editing.short_description || "",
      content: editing.content || "",
      featured_image_url: editing.featured_image_url || "",
      tags: splitCsv(tagsInput),
      author_name: editing.author_name || "",
      author_role: editing.author_role || "",
      status: editing.status || "draft",
      published_at: editing.status === "published" ? new Date().toISOString() : null,
    };
    if (editing.id) {
      await updateBlog(editing.id, payload);
      notify("Blog updated.");
    } else {
      await createBlog(payload);
      notify("Blog saved.");
    }
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          className="btn-primary"
          onClick={() => {
            setTagsInput("");
            setEditing({
              title: "",
              slug: "",
              topic: "Finance",
              short_description: "",
              content: "",
              featured_image_url: "",
              tags: [],
              author_name: "",
              author_role: "",
              status: "draft",
            });
          }}
        >
          <Plus className="h-4 w-4" /> New Blog
        </button>
      </div>
      {blogs.length === 0 ? (
        <EmptyState title="No blogs yet" description="Draft or publish articles with slugs and live previews." />
      ) : (
        <div className="space-y-3">
          {blogs.map((b) => (
            <div key={b.id} className="card-panel flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{b.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      b.status === "published"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  /{b.slug} · {b.topic} · {b.author_name || "FinClub"}
                </div>
              </div>
              <div className="flex gap-2">
                <button className="btn-secondary py-1.5 text-xs" onClick={() => setPreview(b)}>
                  <Eye className="h-3.5 w-3.5" /> Preview
                </button>
                <button
                  className="btn-secondary py-1.5 text-xs"
                  onClick={() => {
                    setTagsInput(b.tags.join(", "));
                    setEditing(b);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button className="btn-danger py-1.5 text-xs" onClick={() => setToDelete(b)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(editing)} title={editing?.id ? "Edit Blog" : "New Blog"} onClose={() => setEditing(null)} maxWidth="max-w-3xl">
        {editing && (
          <form onSubmit={save} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel required>Title</FieldLabel>
                <input
                  className="input-base"
                  required
                  value={editing.title || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value, slug: slugify(e.target.value) })
                  }
                />
              </div>
              <div>
                <FieldLabel>Slug</FieldLabel>
                <input className="input-base" value={editing.slug || ""} onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <FieldLabel>Topic</FieldLabel>
                <input className="input-base" value={editing.topic || ""} onChange={(e) => setEditing({ ...editing, topic: e.target.value })} />
              </div>
              <div>
                <FieldLabel>Author Name</FieldLabel>
                <input className="input-base" value={editing.author_name || ""} onChange={(e) => setEditing({ ...editing, author_name: e.target.value })} />
              </div>
              <div>
                <FieldLabel>Status</FieldLabel>
                <select className="input-base" value={editing.status || "draft"} onChange={(e) => setEditing({ ...editing, status: e.target.value as "draft" | "published" })}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
            <div>
              <FieldLabel>Short Description</FieldLabel>
              <input className="input-base" value={editing.short_description || ""} onChange={(e) => setEditing({ ...editing, short_description: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Content Body</FieldLabel>
              <textarea rows={6} className="input-base" value={editing.content || ""} onChange={(e) => setEditing({ ...editing, content: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Tags (comma separated)</FieldLabel>
              <input className="input-base" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} />
            </div>
            <ImageUploader label="Featured Image" value={editing.featured_image_url || ""} onChange={(url) => setEditing({ ...editing, featured_image_url: url })} />
            <button type="submit" className="btn-primary w-full">Save Blog</button>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(preview)} title={`Preview: ${preview?.title || ""}`} onClose={() => setPreview(null)} maxWidth="max-w-3xl">
        {preview && (
          <div className="space-y-4">
            {preview.featured_image_url && <img src={preview.featured_image_url} alt={preview.title} className="h-56 w-full rounded-xl object-cover" />}
            <div className="text-xs text-[#F2D57E]">{preview.topic} · /{preview.slug}</div>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">{preview.content}</div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Delete blog "${toDelete?.title}"?`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteBlog(toDelete.id);
          setToDelete(null);
          notify("Blog deleted.");
        }}
      />
    </div>
  );
}

// ── 4. ACHIEVEMENTS ──────────────────────────────────────────────────
export function AchievementsTab() {
  const { achievements, createAchievement, updateAchievement, deleteAchievement } = useApp();
  const { notify } = useToast();
  const [editing, setEditing] = useState<Partial<AchievementRecord> | null>(null);
  const [toDelete, setToDelete] = useState<AchievementRecord | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title) return;
    const payload = {
      title: editing.title,
      subtitle: editing.subtitle || "",
      date_label: editing.date_label || "",
      description: editing.description || "",
      badge_url: editing.badge_url || "",
      sort_order: Number(editing.sort_order ?? 0),
      is_published: editing.is_published ?? true,
    };
    if (editing.id) {
      await updateAchievement(editing.id, payload);
      notify("Achievement updated.");
    } else {
      await createAchievement(payload);
      notify("Achievement added.");
    }
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          className="btn-primary"
          onClick={() =>
            setEditing({ title: "", subtitle: "", date_label: "", description: "", badge_url: "", sort_order: achievements.length + 1, is_published: true })
          }
        >
          <Plus className="h-4 w-4" /> Add Achievement
        </button>
      </div>
      {achievements.length === 0 ? (
        <EmptyState title="No achievements yet" description="Add milestones with sort order for the public timeline." />
      ) : (
        <div className="space-y-3">
          {achievements.map((a) => (
            <div key={a.id} className="card-panel flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-[#F2D57E]">#{a.sort_order}</span>
                  <span className="font-semibold text-white">{a.title}</span>
                </div>
                <div className="text-xs text-slate-400">{a.date_label} · {a.subtitle}</div>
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

      <Modal open={Boolean(editing)} title={editing?.id ? "Edit Achievement" : "Add Achievement"} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save} className="space-y-3">
            <div>
              <FieldLabel required>Title</FieldLabel>
              <input className="input-base" required value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <FieldLabel>Date Label</FieldLabel>
                <input className="input-base" placeholder="Dec 2026" value={editing.date_label || ""} onChange={(e) => setEditing({ ...editing, date_label: e.target.value })} />
              </div>
              <div>
                <FieldLabel>Subtitle</FieldLabel>
                <input className="input-base" value={editing.subtitle || ""} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
              </div>
              <div>
                <FieldLabel>Sort Order</FieldLabel>
                <input type="number" className="input-base" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
              </div>
            </div>
            <div>
              <FieldLabel>Description</FieldLabel>
              <textarea rows={3} className="input-base" value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary w-full">Save Achievement</button>
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Delete achievement "${toDelete?.title}"?`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteAchievement(toDelete.id);
          setToDelete(null);
          notify("Achievement deleted.");
        }}
      />
    </div>
  );
}

// ── 5. TEAM ──────────────────────────────────────────────────────────
export function TeamTab() {
  const { team, createTeamMember, updateTeamMember, deleteTeamMember } = useApp();
  const { notify } = useToast();
  const [editing, setEditing] = useState<Partial<TeamMemberRecord> | null>(null);
  const [toDelete, setToDelete] = useState<TeamMemberRecord | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name) return;
    const payload = {
      name: editing.name,
      role: editing.role || "Member",
      department: editing.department || "Core Team",
      batch: editing.batch || "",
      bio: editing.bio || "",
      photo_url: editing.photo_url || "",
      github_url: editing.github_url || "",
      linkedin_url: editing.linkedin_url || "",
      website_url: editing.website_url || "",
      sort_order: Number(editing.sort_order ?? 0),
    };
    if (editing.id) {
      await updateTeamMember(editing.id, payload);
      notify("Team member updated.");
    } else {
      await createTeamMember(payload);
      notify("Team member added.");
    }
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          className="btn-primary"
          onClick={() =>
            setEditing({ name: "", role: "Member", department: "Core Team", batch: "", bio: "", photo_url: "", github_url: "", linkedin_url: "", website_url: "", sort_order: team.length + 1 })
          }
        >
          <Plus className="h-4 w-4" /> Add Team Member
        </button>
      </div>
      {team.length === 0 ? (
        <EmptyState title="No team members yet" description="Build your club directory here." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m) => (
            <div key={m.id} className="card-panel flex flex-col gap-2 text-center">
              {m.photo_url ? (
                <img src={m.photo_url} alt={m.name} className="mx-auto h-16 w-16 rounded-full object-cover" />
              ) : (
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#D4AF37]/20 font-bold text-[#F2D57E]">
                  {m.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="font-semibold text-white">{m.name}</div>
              <div className="text-xs text-[#F2D57E]">{m.role}</div>
              <div className="text-[11px] text-slate-400">{m.department}</div>
              <div className="mt-auto flex gap-2 pt-2">
                <button className="btn-secondary flex-1 py-1.5 text-xs" onClick={() => setEditing(m)}>Edit</button>
                <button className="btn-danger py-1.5 text-xs" onClick={() => setToDelete(m)}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(editing)} title={editing?.id ? "Edit Team Member" : "Add Team Member"} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><FieldLabel required>Name</FieldLabel><input className="input-base" required value={editing.name || ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
              <div><FieldLabel>Role</FieldLabel><input className="input-base" value={editing.role || ""} onChange={(e) => setEditing({ ...editing, role: e.target.value })} /></div>
              <div><FieldLabel>Department</FieldLabel><input className="input-base" value={editing.department || ""} onChange={(e) => setEditing({ ...editing, department: e.target.value })} /></div>
              <div><FieldLabel>Batch</FieldLabel><input className="input-base" value={editing.batch || ""} onChange={(e) => setEditing({ ...editing, batch: e.target.value })} /></div>
              <div><FieldLabel>GitHub URL</FieldLabel><input className="input-base" value={editing.github_url || ""} onChange={(e) => setEditing({ ...editing, github_url: e.target.value })} /></div>
              <div><FieldLabel>LinkedIn URL</FieldLabel><input className="input-base" value={editing.linkedin_url || ""} onChange={(e) => setEditing({ ...editing, linkedin_url: e.target.value })} /></div>
            </div>
            <ImageUploader label="Photo" value={editing.photo_url || ""} onChange={(url) => setEditing({ ...editing, photo_url: url })} />
            <button type="submit" className="btn-primary w-full">Save Member</button>
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Remove "${toDelete?.name}" from the team?`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteTeamMember(toDelete.id);
          setToDelete(null);
          notify("Removed.");
        }}
      />
    </div>
  );
}

// ── 6. ALUMNI ────────────────────────────────────────────────────────
export function AlumniTab() {
  const { alumni, createAlumni, updateAlumni, deleteAlumni } = useApp();
  const { notify } = useToast();
  const [editing, setEditing] = useState<Partial<AlumniRecord> | null>(null);
  const [toDelete, setToDelete] = useState<AlumniRecord | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name) return;
    const payload = {
      name: editing.name,
      role: editing.role || "",
      company: editing.company || "",
      batch: editing.batch || "",
      department: editing.department || "",
      photo_url: editing.photo_url || "",
      github_url: editing.github_url || "",
      linkedin_url: editing.linkedin_url || "",
      website_url: editing.website_url || "",
    };
    if (editing.id) {
      await updateAlumni(editing.id, payload);
      notify("Alumni updated.");
    } else {
      await createAlumni(payload);
      notify("Alumni added.");
    }
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn-primary" onClick={() => setEditing({ name: "", role: "", company: "", batch: "", department: "", photo_url: "", github_url: "", linkedin_url: "", website_url: "" })}>
          <Plus className="h-4 w-4" /> Add Alumni
        </button>
      </div>
      {alumni.length === 0 ? (
        <EmptyState title="No alumni yet" description="Add former members and their current roles." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {alumni.map((a) => (
            <div key={a.id} className="card-panel flex flex-col gap-1.5 text-center">
              <div className="font-semibold text-white">{a.name}</div>
              <div className="text-xs text-[#F2D57E]">{a.role}</div>
              <div className="text-xs text-slate-400">{a.company} · {a.batch}</div>
              <div className="mt-auto flex gap-2 pt-2">
                <button className="btn-secondary flex-1 py-1.5 text-xs" onClick={() => setEditing(a)}>Edit</button>
                <button className="btn-danger py-1.5 text-xs" onClick={() => setToDelete(a)}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(editing)} title={editing?.id ? "Edit Alumni" : "Add Alumni"} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><FieldLabel required>Name</FieldLabel><input className="input-base" required value={editing.name || ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
              <div><FieldLabel>Current Role</FieldLabel><input className="input-base" value={editing.role || ""} onChange={(e) => setEditing({ ...editing, role: e.target.value })} /></div>
              <div><FieldLabel>Company</FieldLabel><input className="input-base" value={editing.company || ""} onChange={(e) => setEditing({ ...editing, company: e.target.value })} /></div>
              <div><FieldLabel>Batch</FieldLabel><input className="input-base" value={editing.batch || ""} onChange={(e) => setEditing({ ...editing, batch: e.target.value })} /></div>
            </div>
            <ImageUploader label="Photo" value={editing.photo_url || ""} onChange={(url) => setEditing({ ...editing, photo_url: url })} />
            <button type="submit" className="btn-primary w-full">Save Alumni</button>
          </form>
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Delete alumni "${toDelete?.name}"?`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteAlumni(toDelete.id);
          setToDelete(null);
          notify("Deleted.");
        }}
      />
    </div>
  );
}

// ── 7. ACCESS CONTROL (SUPER_ADMIN ONLY) ─────────────────────────────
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
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "SUPER_ADMIN", "CONTENT_ADMIN", "USER"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                roleFilter === r ? "bg-[#D4AF37] text-[#0B1020]" : "border border-slate-700 text-slate-300"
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
              <div className="flex items-center gap-2">
                <select
                  className="input-base w-44 py-1.5 text-xs"
                  value={p.role}
                  onChange={async (e) => {
                    const role = e.target.value as UserRole;
                    await updateProfileRole(p.id, role);
                    notify(`Updated ${p.email} to ${role}`);
                  }}
                >
                  <option value="USER">USER</option>
                  <option value="CONTENT_ADMIN">CONTENT_ADMIN</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── 8. CONTACT INQUIRIES ─────────────────────────────────────────────
export function MessagesTab() {
  const { messages, updateMessageStatus, deleteMessage } = useApp();
  const { notify } = useToast();

  return (
    <div className="space-y-3">
      {messages.length === 0 ? (
        <EmptyState title="No inquiries yet" description="Submissions from the Contact page appear here." />
      ) : (
        messages.map((m) => (
          <div key={m.id} className="card-panel space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-white">{m.subject || "General Inquiry"}</div>
                <div className="text-xs text-slate-400">
                  {m.name} · {m.email}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  className="input-base w-32 py-1 text-xs"
                  value={m.status}
                  onChange={async (e) => {
                    await updateMessageStatus(m.id, e.target.value as typeof m.status);
                    notify("Status updated.");
                  }}
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="resolved">Resolved</option>
                </select>
                <button
                  className="btn-danger py-1 text-xs"
                  onClick={async () => {
                    await deleteMessage(m.id);
                    notify("Message deleted.");
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-300">{m.message}</p>
          </div>
        ))
      )}
    </div>
  );
}
