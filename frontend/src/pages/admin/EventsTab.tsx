import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Pencil,
  Plus,
  QrCode,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import {
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  ImageUploader,
  Modal,
  splitCsv,
} from "../../components/ui";
import type { DynamicFieldType, EventRecord, EventStatus, FormField } from "../../types/cms";

const FIELD_GROUPS: { group: string; types: { type: DynamicFieldType; label: string }[] }[] = [
  {
    group: "Inputs",
    types: [
      { type: "short_text", label: "Short Text" },
      { type: "long_text", label: "Long Text" },
      { type: "email", label: "Email" },
      { type: "phone", label: "Phone" },
      { type: "number", label: "Number" },
      { type: "url", label: "URL" },
      { type: "date", label: "Date" },
      { type: "file", label: "File Upload" },
    ],
  },
  {
    group: "Choices",
    types: [
      { type: "radio", label: "Radio" },
      { type: "checkbox", label: "Checkbox" },
      { type: "dropdown", label: "Dropdown" },
    ],
  },
  {
    group: "Layout",
    types: [
      { type: "section_title", label: "Section Title" },
      { type: "description_block", label: "Description Block" },
    ],
  },
];

function isChoiceType(t: DynamicFieldType) {
  return t === "radio" || t === "checkbox" || t === "dropdown";
}

function makeField(type: DynamicFieldType): FormField {
  return {
    id: "f_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    type,
    label:
      type === "section_title"
        ? "New Section"
        : type === "description_block"
          ? "Add instructions here."
          : type.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    placeholder: "",
    help_text: "",
    required: type !== "section_title" && type !== "description_block",
    options: isChoiceType(type) ? ["Option 1", "Option 2"] : undefined,
  };
}

export function EventsTab() {
  const { events, registrations, createEvent, updateEvent, deleteEvent, toggleCheckIn } = useApp();
  const { notify } = useToast();

  const [editing, setEditing] = useState<Partial<EventRecord> | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [galleryInput, setGalleryInput] = useState("");
  const [builderOpen, setBuilderOpen] = useState(true);
  const [toDelete, setToDelete] = useState<EventRecord | null>(null);

  const [regEvent, setRegEvent] = useState<EventRecord | null>(null);
  const [regSearch, setRegSearch] = useState("");
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const openNew = () => {
    setTagsInput("");
    setGalleryInput("");
    setBuilderOpen(true);
    setEditing({
      title: "",
      short_description: "",
      long_description: "",
      type: "Workshop",
      status: "Upcoming",
      event_date: "",
      event_time: "",
      location: "",
      max_capacity: 100,
      tags: [],
      banner_url: "",
      gallery_urls: [],
      form_fields: [
        makeField("short_text"),
        makeField("email"),
        makeField("phone"),
      ],
      is_published: true,
    });
  };

  const openEdit = (ev: EventRecord) => {
    setTagsInput(ev.tags.join(", "));
    setGalleryInput((ev.gallery_urls || []).join(", "));
    setBuilderOpen(false);
    setEditing({ ...ev, form_fields: ev.form_fields || [] });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title) return;
    const payload = {
      title: editing.title,
      short_description: editing.short_description || "",
      long_description: editing.long_description || "",
      type: editing.type || "Workshop",
      status: (editing.status || "Upcoming") as EventStatus,
      event_date: editing.event_date || "",
      event_time: editing.event_time || "",
      location: editing.location || "",
      max_capacity: Number(editing.max_capacity || 100),
      tags: splitCsv(tagsInput),
      banner_url: editing.banner_url || "",
      gallery_urls: splitCsv(galleryInput),
      form_fields: editing.form_fields || [],
      is_published: editing.is_published ?? true,
    };
    if (editing.id) {
      await updateEvent(editing.id, payload);
      notify("Event updated.");
    } else {
      await createEvent(payload);
      notify("Event created.");
    }
    setEditing(null);
  };

  const updateFields = (next: FormField[]) =>
    setEditing((prev) => (prev ? { ...prev, form_fields: next } : prev));

  const moveField = (idx: number, dir: -1 | 1) => {
    const list = [...(editing?.form_fields || [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    updateFields(list);
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // ignore already stopped
      }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const startScanner = async (eventId: string) => {
    setScanning(true);
    setTimeout(async () => {
      try {
        const scanner = new Html5Qrcode("qr-reader-region");
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          async (decodedText) => {
            const match = registrations.find(
              (r) =>
                r.event_id === eventId &&
                r.ticket_code.toUpperCase() === decodedText.trim().toUpperCase()
            );
            if (match) {
              if (match.status !== "attended") {
                await toggleCheckIn(match.id, match.status);
                notify(`Checked in ${match.attendee_name}!`);
              } else {
                notify(`${match.attendee_name} is already checked in.`, "info");
              }
            } else {
              notify(`Ticket not found: ${decodedText}`, "error");
            }
          },
          () => {}
        );
      } catch {
        notify("Could not access camera for QR scanner.", "error");
        setScanning(false);
      }
    }, 100);
  };

  const exportCsv = (ev: EventRecord) => {
    const rows = registrations.filter((r) => r.event_id === ev.id);
    const header = ["Ticket Code", "Name", "Email", "Phone", "Status", "Answers JSON"];
    const lines = [
      header.join(","),
      ...rows.map((r) =>
        [
          r.ticket_code,
          `"${(r.attendee_name || "").replace(/"/g, '""')}"`,
          `"${(r.attendee_email || "").replace(/"/g, '""')}"`,
          `"${(r.attendee_phone || "").replace(/"/g, '""')}"`,
          r.status,
          `"${JSON.stringify(r.custom_answers || {}).replace(/"/g, '""')}"`,
        ].join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ev.title.replace(/\s+/g, "_")}_attendees.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const eventRegs = regEvent
    ? registrations
        .filter((r) => r.event_id === regEvent.id)
        .filter(
          (r) =>
            r.attendee_name.toLowerCase().includes(regSearch.toLowerCase()) ||
            r.attendee_email.toLowerCase().includes(regSearch.toLowerCase()) ||
            r.ticket_code.toLowerCase().includes(regSearch.toLowerCase())
        )
    : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-400">
          Create events with inline 13-field dynamic registration forms, QR tickets & check-in.
        </p>
        <button className="btn-primary" onClick={openNew}>
          <Plus className="h-4 w-4" /> Create Event
        </button>
      </div>

      {events.length === 0 ? (
        <EmptyState title="No events yet" description="Click Create Event to launch your first event." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => {
            const count = registrations.filter((r) => r.event_id === ev.id).length;
            return (
              <div key={ev.id} className="card-panel flex flex-col gap-2.5">
                {ev.banner_url && (
                  <img src={ev.banner_url} alt={ev.title} className="h-36 w-full rounded-xl object-cover" />
                )}
                <div className="flex items-center justify-between text-[11px]">
                  <span className="rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 font-medium text-[#F2D57E]">
                    {ev.status}
                  </span>
                  <span className={ev.is_published ? "text-emerald-400" : "text-slate-400"}>
                    {ev.is_published ? "Published" : "Draft"}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-white">{ev.title}</h3>
                <div className="text-xs text-slate-400">
                  {ev.event_date || "TBD"} · {ev.location || "TBD"} · {ev.form_fields.length} form fields
                </div>
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <button
                    className="btn-secondary flex-1 py-1.5 text-xs"
                    onClick={() => {
                      setRegEvent(ev);
                      setRegSearch("");
                    }}
                  >
                    <Users className="h-3.5 w-3.5" /> {count} Regs
                  </button>
                  <button className="btn-secondary py-1.5 text-xs" onClick={() => openEdit(ev)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button className="btn-danger py-1.5 text-xs" onClick={() => setToDelete(ev)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* EVENT EDITOR + INLINE DYNAMIC FORM BUILDER */}
      <Modal
        open={Boolean(editing)}
        title={editing?.id ? "Edit Event & Registration Form" : "Create Event & Registration Form"}
        onClose={() => setEditing(null)}
        maxWidth="max-w-4xl"
      >
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel required>Event Title</FieldLabel>
                <input className="input-base" required value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Type</FieldLabel>
                  <input className="input-base" value={editing.type || ""} onChange={(e) => setEditing({ ...editing, type: e.target.value })} placeholder="Workshop" />
                </div>
                <div>
                  <FieldLabel>Status</FieldLabel>
                  <select className="input-base" value={editing.status || "Upcoming"} onChange={(e) => setEditing({ ...editing, status: e.target.value as EventStatus })}>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Live">Live</option>
                    <option value="Past">Past</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div><FieldLabel>Date</FieldLabel><input type="date" className="input-base" value={editing.event_date || ""} onChange={(e) => setEditing({ ...editing, event_date: e.target.value })} /></div>
              <div><FieldLabel>Time</FieldLabel><input type="time" className="input-base" value={editing.event_time || ""} onChange={(e) => setEditing({ ...editing, event_time: e.target.value })} /></div>
              <div><FieldLabel>Location</FieldLabel><input className="input-base" value={editing.location || ""} onChange={(e) => setEditing({ ...editing, location: e.target.value })} /></div>
              <div><FieldLabel>Max Capacity</FieldLabel><input type="number" className="input-base" value={editing.max_capacity ?? 100} onChange={(e) => setEditing({ ...editing, max_capacity: Number(e.target.value) })} /></div>
            </div>

            <div>
              <FieldLabel>Short Description</FieldLabel>
              <input className="input-base" value={editing.short_description || ""} onChange={(e) => setEditing({ ...editing, short_description: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Long Description</FieldLabel>
              <textarea rows={3} className="input-base" value={editing.long_description || ""} onChange={(e) => setEditing({ ...editing, long_description: e.target.value })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><FieldLabel>Tags (comma separated)</FieldLabel><input className="input-base" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} /></div>
              <div><FieldLabel>Gallery URLs (comma separated)</FieldLabel><input className="input-base" value={galleryInput} onChange={(e) => setGalleryInput(e.target.value)} /></div>
            </div>
            <ImageUploader label="Banner Image" value={editing.banner_url || ""} onChange={(url) => setEditing({ ...editing, banner_url: url })} />

            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input type="checkbox" checked={editing.is_published ?? true} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} className="accent-[#D4AF37]" />
              Published (visible on public website)
            </label>

            {/* INLINE FORM BUILDER ACCORDION */}
            <div className="overflow-hidden rounded-xl border border-[#25304D] bg-[#0d1428]">
              <button
                type="button"
                onClick={() => setBuilderOpen((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#F2D57E]"
              >
                <span>Inline Registration Form Builder ({editing.form_fields?.length || 0} fields)</span>
                {builderOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {builderOpen && (
                <div className="space-y-4 border-t border-[#25304D] p-4">
                  <div className="space-y-2">
                    {FIELD_GROUPS.map((grp) => (
                      <div key={grp.group} className="flex flex-wrap items-center gap-1.5">
                        <span className="w-16 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          {grp.group}
                        </span>
                        {grp.types.map((t) => (
                          <button
                            key={t.type}
                            type="button"
                            onClick={() =>
                              updateFields([...(editing.form_fields || []), makeField(t.type)])
                            }
                            className="rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-[11px] text-slate-200 hover:border-[#D4AF37] hover:text-[#F2D57E]"
                          >
                            + {t.label}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3">
                    {(editing.form_fields || []).map((field, idx) => (
                      <div key={field.id} className="space-y-2.5 rounded-xl border border-slate-700/80 bg-[#121829] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-[#D4AF37]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#F2D57E]">
                            {field.type}
                          </span>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => moveField(idx, -1)} className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"><ArrowUp className="h-3.5 w-3.5" /></button>
                            <button type="button" onClick={() => moveField(idx, 1)} className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"><ArrowDown className="h-3.5 w-3.5" /></button>
                            <button
                              type="button"
                              onClick={() =>
                                updateFields((editing.form_fields || []).filter((f) => f.id !== field.id))
                              }
                              className="rounded p-1 text-red-400 hover:bg-red-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-2">
                          <input
                            className="input-base py-1.5 text-xs"
                            placeholder="Label / Content"
                            value={field.label}
                            onChange={(e) =>
                              updateFields(
                                (editing.form_fields || []).map((f) =>
                                  f.id === field.id ? { ...f, label: e.target.value } : f
                                )
                              )
                            }
                          />
                          {field.type !== "section_title" && field.type !== "description_block" && (
                            <input
                              className="input-base py-1.5 text-xs"
                              placeholder="Placeholder"
                              value={field.placeholder || ""}
                              onChange={(e) =>
                                updateFields(
                                  (editing.form_fields || []).map((f) =>
                                    f.id === field.id ? { ...f, placeholder: e.target.value } : f
                                  )
                                )
                              }
                            />
                          )}
                        </div>

                        {field.type !== "section_title" && field.type !== "description_block" && (
                          <div className="flex flex-wrap items-center gap-3">
                            <input
                              className="input-base flex-1 py-1.5 text-xs"
                              placeholder="Help text (optional)"
                              value={field.help_text || ""}
                              onChange={(e) =>
                                updateFields(
                                  (editing.form_fields || []).map((f) =>
                                    f.id === field.id ? { ...f, help_text: e.target.value } : f
                                  )
                                )
                              }
                            />
                            <label className="flex items-center gap-1.5 text-xs text-slate-300">
                              <input
                                type="checkbox"
                                checked={Boolean(field.required)}
                                onChange={(e) =>
                                  updateFields(
                                    (editing.form_fields || []).map((f) =>
                                      f.id === field.id ? { ...f, required: e.target.checked } : f
                                    )
                                  )
                                }
                                className="accent-[#D4AF37]"
                              />
                              Required
                            </label>
                          </div>
                        )}

                        {isChoiceType(field.type) && (
                          <div className="space-y-1.5 border-t border-slate-800 pt-2">
                            <div className="text-[11px] font-medium text-slate-400">Options</div>
                            {(field.options || []).map((opt, optIdx) => (
                              <div key={optIdx} className="flex gap-1.5">
                                <input
                                  className="input-base py-1 text-xs"
                                  value={opt}
                                  onChange={(e) => {
                                    const nextOpts = [...(field.options || [])];
                                    nextOpts[optIdx] = e.target.value;
                                    updateFields(
                                      (editing.form_fields || []).map((f) =>
                                        f.id === field.id ? { ...f, options: nextOpts } : f
                                      )
                                    );
                                  }}
                                />
                                <button
                                  type="button"
                                  className="btn-danger px-2 py-1 text-xs"
                                  onClick={() => {
                                    const nextOpts = (field.options || []).filter((_, i) => i !== optIdx);
                                    updateFields(
                                      (editing.form_fields || []).map((f) =>
                                        f.id === field.id ? { ...f, options: nextOpts } : f
                                      )
                                    );
                                  }}
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              className="text-xs font-medium text-[#F2D57E] hover:underline"
                              onClick={() =>
                                updateFields(
                                  (editing.form_fields || []).map((f) =>
                                    f.id === field.id
                                      ? { ...f, options: [...(f.options || []), `Option ${(f.options?.length || 0) + 1}`] }
                                      : f
                                  )
                                )
                              }
                            >
                              + Add Option
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button type="submit" className="btn-primary w-full">
              Save Event
            </button>
          </form>
        )}
      </Modal>

      {/* REGISTRATIONS & QR CHECK-IN MODAL */}
      <Modal
        open={Boolean(regEvent)}
        title={`Registrations & QR Check-in — ${regEvent?.title || ""}`}
        onClose={async () => {
          await stopScanner();
          setRegEvent(null);
        }}
        maxWidth="max-w-4xl"
      >
        {regEvent && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  className="input-base pl-9"
                  placeholder="Search by name, email, or ticket code…"
                  value={regSearch}
                  onChange={(e) => setRegSearch(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => (scanning ? stopScanner() : startScanner(regEvent.id))}
              >
                <QrCode className="h-4 w-4" />
                {scanning ? "Stop Scanner" : "Scan QR"}
              </button>
              <button type="button" className="btn-primary" onClick={() => exportCsv(regEvent)}>
                <Download className="h-4 w-4" /> Export CSV
              </button>
            </div>

            {scanning && (
              <div className="rounded-xl border border-[#D4AF37]/40 bg-[#0d1428] p-3">
                <div id="qr-reader-region" className="mx-auto max-w-sm" />
              </div>
            )}

            {eventRegs.length === 0 ? (
              <EmptyState title="No registrations yet" description="Registrations submitted on the Events page appear here." />
            ) : (
              <div className="space-y-2">
                {eventRegs.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0d1428] p-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-white">{r.attendee_name}</span>
                        <span className="font-mono text-[11px] text-[#F2D57E]">{r.ticket_code}</span>
                      </div>
                      <div className="text-xs text-slate-400">
                        {r.attendee_email} {r.attendee_phone && `· ${r.attendee_phone}`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleCheckIn(r.id, r.status);
                        notify(r.status === "attended" ? "Marked unregistered." : "Checked in!");
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        r.status === "attended"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {r.status === "attended" ? "Attended (Undo)" : "Check In"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Delete event "${toDelete?.title}" and all its registrations?`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteEvent(toDelete.id);
          setToDelete(null);
          notify("Event deleted.");
        }}
      />
    </div>
  );
}
