import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Clock,
  Image as ImageIcon,
  Info,
  MapPin,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import { ConfirmDialog, EmptyState, FieldLabel, Modal } from "../../components/ui";
import {
  EVENT_FALLBACK_IMAGE,
  EVENT_TIMEZONE,
  EVENT_TYPES,
  computeEventStatus,
  formatEventDate,
  formatEventTimeRange,
  getTodayIstDate,
  isValidImageUrl,
  normalizeTime,
  partitionEventsByStatus,
  resolveEventImage,
  useLiveClock,
  validateEventForm,
  type EventValidationErrors,
} from "../../lib/eventStatus";
import type { EventRecord, EventStatus } from "../../types/cms";

interface AdminEventFormState {
  id?: string;
  banner_url: string;
  title: string;
  type: string;
  event_date: string;
  start_time: string;
  end_time: string;
  location: string;
  short_description: string;
  is_published: boolean;
}

function StatusBadge({ status }: { status: EventStatus }) {
  if (status === "Live") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F3D37A]/50 bg-[#1B170F] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#F3D37A]">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-80" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
        </span>
        Live
      </span>
    );
  }
  if (status === "Past") {
    return (
      <span className="inline-flex items-center rounded-full border border-white/15 bg-zinc-800/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
        Past
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#EAB949]">
      Upcoming
    </span>
  );
}

function AdminCardImage({ src, alt }: { src?: string; alt: string }) {
  const safeInitial = resolveEventImage(src);
  const [imgSrc, setImgSrc] = useState(safeInitial);

  useEffect(() => {
    setImgSrc(resolveEventImage(src));
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== EVENT_FALLBACK_IMAGE) setImgSrc(EVENT_FALLBACK_IMAGE);
      }}
      className="h-40 w-full rounded-xl bg-[#0D0D0F] object-cover"
    />
  );
}

function makeEmptyForm(): AdminEventFormState {
  return {
    banner_url: "",
    title: "",
    type: EVENT_TYPES[0],
    event_date: getTodayIstDate(),
    start_time: "",
    end_time: "",
    location: "",
    short_description: "",
    is_published: true,
  };
}

export function EventsTab() {
  const { events, isAdmin, isLiveSupabase, createEvent, updateEvent, deleteEvent } = useApp();
  const { notify } = useToast();

  const [form, setForm] = useState<AdminEventFormState | null>(null);
  const [errors, setErrors] = useState<EventValidationErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<EventRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  const nowMs = useLiveClock(events);

  const grouped = useMemo(() => partitionEventsByStatus(events, nowMs), [events, nowMs]);
  const orderedEvents = useMemo(
    () => [...grouped.Live, ...grouped.Upcoming, ...grouped.Past],
    [grouped]
  );

  // Live image preview resolution inside modal
  const rawPreviewUrl = form?.banner_url.trim() || "";
  const isUrlSyntaxValid = isValidImageUrl(rawPreviewUrl);
  const previewSrc =
    rawPreviewUrl && isUrlSyntaxValid && !previewFailed
      ? rawPreviewUrl
      : EVENT_FALLBACK_IMAGE;

  useEffect(() => {
    setPreviewFailed(false);
  }, [rawPreviewUrl]);

  // Real-time calculated status preview in Admin form
  const formPreviewStatus: EventStatus | null = useMemo(() => {
    if (!form?.event_date || !form.start_time || !form.end_time) return null;
    if (form.end_time <= form.start_time) return null;
    return computeEventStatus(
      {
        event_date: form.event_date,
        start_time: form.start_time,
        end_time: form.end_time,
      },
      nowMs
    );
  }, [form?.event_date, form?.start_time, form?.end_time, nowMs]);

  if (!isAdmin) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-red-400" />
        <h3 className="mt-3 font-display text-base font-semibold text-white">
          Admin Permission Required
        </h3>
        <p className="mt-1 text-xs text-red-200/80">
          Only authenticated admins can create, edit, or delete events.
        </p>
      </div>
    );
  }

  const openNew = () => {
    setErrors({});
    setSubmitError("");
    setPreviewFailed(false);
    setForm(makeEmptyForm());
  };

  const openEdit = (ev: EventRecord) => {
    setErrors({});
    setSubmitError("");
    setPreviewFailed(false);
    setForm({
      id: ev.id,
      banner_url: ev.banner_url || "",
      title: ev.title || "",
      type: ev.type || EVENT_TYPES[0],
      event_date: ev.event_date || "",
      start_time: normalizeTime(ev.start_time || ev.event_time),
      end_time: normalizeTime(ev.end_time),
      location: ev.location || "",
      short_description: ev.short_description || "",
      is_published: ev.is_published ?? true,
    });
  };

  const updateField = <K extends keyof AdminEventFormState>(
    key: K,
    value: AdminEventFormState[K]
  ) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (submitError) setSubmitError("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    const validation = validateEventForm({
      banner_url: form.banner_url,
      title: form.title,
      type: form.type,
      event_date: form.event_date,
      start_time: form.start_time,
      end_time: form.end_time,
      location: form.location,
    });

    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setSubmitError("Please fix the highlighted fields before saving.");
      return;
    }

    const derivedStatus = computeEventStatus({
      event_date: form.event_date,
      start_time: form.start_time,
      end_time: form.end_time,
    });

    const payload = {
      title: form.title.trim(),
      short_description: form.short_description.trim(),
      long_description: "",
      type: form.type.trim(),
      status: derivedStatus,
      event_date: form.event_date.trim(),
      event_time: form.start_time.trim(),
      start_time: form.start_time.trim(),
      end_time: form.end_time.trim(),
      location: form.location.trim(),
      max_capacity: 0,
      tags: [],
      banner_url: form.banner_url.trim(),
      gallery_urls: [],
      form_fields: [],
      is_published: form.is_published,
    };

    setSaving(true);
    setSubmitError("");
    try {
      if (form.id) {
        await updateEvent(form.id, payload);
        notify("Event updated successfully.");
      } else {
        await createEvent(payload);
        notify("Event created successfully.");
      }
      setForm(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not save event.";
      setSubmitError(msg);
      notify(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteEvent(toDelete.id);
      notify("Event deleted.");
      setToDelete(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not delete event.";
      notify(msg, "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#2B261C] bg-[#111011] p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#FAF7F0]">
            Manage Club Events
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Status (Upcoming / Live / Past) is calculated automatically from each event&apos;s
            date, start time, and end time in{" "}
            <span className="font-medium text-[#EAB949]">{EVENT_TIMEZONE}</span>.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={openNew}>
          <Plus className="h-4 w-4" /> Create Event
        </button>
      </div>

      {/* Live storage status banner when Supabase is not yet configured */}
      {!isLiveSupabase && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <p className="leading-relaxed">
            <b>Supabase is not configured yet.</b> Changes here are stored only in your browser&apos;s
            local storage for preview. Add <code className="rounded bg-black/30 px-1">VITE_SUPABASE_URL</code>{" "}
            and <code className="rounded bg-black/30 px-1">VITE_SUPABASE_ANON_KEY</code> in{" "}
            <code className="rounded bg-black/30 px-1">frontend/.env</code> and run{" "}
            <code className="rounded bg-black/30 px-1">supabase/schema.sql</code> to persist events
            to PostgreSQL with RLS.
          </p>
        </div>
      )}

      {/* Status counters */}
      <div className="grid grid-cols-3 gap-3">
        {(
          [
            { label: "Upcoming", count: grouped.Upcoming.length, color: "text-[#EAB949]" },
            { label: "Live", count: grouped.Live.length, color: "text-[#F3D37A]" },
            { label: "Past", count: grouped.Past.length, color: "text-zinc-300" },
          ] as const
        ).map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-[#28241B] bg-[#121112] px-4 py-3 text-center"
          >
            <div className={`font-display text-2xl font-bold ${s.color}`}>{s.count}</div>
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Events List */}
      {orderedEvents.length === 0 ? (
        <EmptyState
          title="No saved events yet"
          description="Demo reference items on the member Events page are never stored here. Click Create Event to publish your first event."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {orderedEvents.map((ev) => {
            const derivedStatus = computeEventStatus(ev, nowMs);
            return (
              <div
                key={ev.id}
                className={`flex flex-col gap-3 rounded-2xl border bg-[#131214] p-4 transition ${
                  derivedStatus === "Live"
                    ? "border-[#EAB949]/55"
                    : "border-[#2A251B] hover:border-[#D4AF37]/40"
                }`}
              >
                <AdminCardImage src={ev.banner_url} alt={ev.title} />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={derivedStatus} />
                    <span className="rounded-full bg-[#D4AF37]/10 px-2 py-0.5 text-[11px] font-medium text-[#EAB949]">
                      {ev.type}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      ev.is_published ? "text-emerald-400" : "text-zinc-500"
                    }`}
                  >
                    {ev.is_published ? "Published" : "Hidden"}
                  </span>
                </div>

                <h3 className="font-display text-base font-semibold text-[#FAF7F0]">{ev.title}</h3>

                <div className="space-y-1.5 text-xs text-zinc-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                    <span>{formatEventDate(ev.event_date)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                    <span>{formatEventTimeRange(ev)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                    <span className="truncate">{ev.location || "Venue TBD"}</span>
                  </div>
                </div>

                <div className="mt-auto flex gap-2 border-t border-[#242018] pt-3">
                  <button
                    type="button"
                    className="btn-secondary flex-1 py-1.5 text-xs"
                    onClick={() => openEdit(ev)}
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn-danger py-1.5 text-xs"
                    aria-label={`Delete ${ev.title}`}
                    onClick={() => setToDelete(ev)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      <Modal
        open={Boolean(form)}
        title={form?.id ? "Edit Event" : "Create New Event"}
        onClose={() => {
          if (!saving) setForm(null);
        }}
        maxWidth="max-w-2xl"
      >
        {form && (
          <form onSubmit={handleSave} noValidate className="space-y-4">
            {submitError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {/* 1. Event Image URL + Live Preview */}
            <div className="space-y-2">
              <FieldLabel>Event Image URL</FieldLabel>
              <input
                type="url"
                className="input-base"
                placeholder="https://example.com/event-banner.jpg (leave blank for default banner)"
                value={form.banner_url}
                onChange={(e) => updateField("banner_url", e.target.value)}
                aria-invalid={Boolean(errors.banner_url)}
              />
              {errors.banner_url && (
                <p className="text-xs text-red-400">{errors.banner_url}</p>
              )}

              <div className="overflow-hidden rounded-xl border border-[#2B261C] bg-[#0D0D0F]">
                <div className="relative aspect-[16/9] max-h-48 w-full overflow-hidden">
                  <img
                    src={previewSrc}
                    alt="Event banner preview"
                    onError={() => {
                      if (rawPreviewUrl && !previewFailed) setPreviewFailed(true);
                    }}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-medium text-zinc-200 backdrop-blur-sm">
                    <ImageIcon className="h-3 w-3 text-[#D4AF37]" />
                    {!rawPreviewUrl
                      ? "Fallback image active"
                      : !isUrlSyntaxValid || previewFailed
                        ? "Image unavailable — showing fallback"
                        : "Live image preview"}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Event Name */}
            <div>
              <FieldLabel required>Event Name</FieldLabel>
              <input
                type="text"
                className="input-base"
                placeholder="e.g. Bull vs Bear Market Panel"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                aria-invalid={Boolean(errors.title)}
              />
              {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title}</p>}
            </div>

            {/* 3. Event Type & 4. Event Date */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel required>Event Type</FieldLabel>
                <select
                  className="input-base"
                  value={form.type}
                  onChange={(e) => updateField("type", e.target.value)}
                  aria-invalid={Boolean(errors.type)}
                >
                  {EVENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                  {!EVENT_TYPES.includes(form.type as (typeof EVENT_TYPES)[number]) &&
                    form.type && <option value={form.type}>{form.type}</option>}
                </select>
                {errors.type && <p className="mt-1 text-xs text-red-400">{errors.type}</p>}
              </div>

              <div>
                <FieldLabel required>Event Date (IST)</FieldLabel>
                <input
                  type="date"
                  className="input-base"
                  value={form.event_date}
                  onChange={(e) => updateField("event_date", e.target.value)}
                  aria-invalid={Boolean(errors.event_date)}
                />
                {errors.event_date && (
                  <p className="mt-1 text-xs text-red-400">{errors.event_date}</p>
                )}
              </div>
            </div>

            {/* 5. Start Time & 6. End Time */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <FieldLabel required>Start Time (IST)</FieldLabel>
                <input
                  type="time"
                  className="input-base"
                  value={form.start_time}
                  onChange={(e) => updateField("start_time", e.target.value)}
                  aria-invalid={Boolean(errors.start_time)}
                />
                {errors.start_time && (
                  <p className="mt-1 text-xs text-red-400">{errors.start_time}</p>
                )}
              </div>

              <div>
                <FieldLabel required>End Time (IST)</FieldLabel>
                <input
                  type="time"
                  className="input-base"
                  value={form.end_time}
                  onChange={(e) => updateField("end_time", e.target.value)}
                  aria-invalid={Boolean(errors.end_time)}
                />
                {errors.end_time && (
                  <p className="mt-1 text-xs text-red-400">{errors.end_time}</p>
                )}
              </div>
            </div>

            {/* Calculated automatic status preview */}
            {formPreviewStatus && (
              <div className="flex items-center justify-between rounded-xl border border-[#2B261C] bg-[#141310] px-3.5 py-2.5 text-xs">
                <span className="text-zinc-400">
                  Automatic status in <span className="text-zinc-200">{EVENT_TIMEZONE}</span>:
                </span>
                <StatusBadge status={formPreviewStatus} />
              </div>
            )}

            {/* 7. Venue */}
            <div>
              <FieldLabel required>Venue</FieldLabel>
              <input
                type="text"
                className="input-base"
                placeholder="e.g. Seminar Hall B"
                value={form.location}
                onChange={(e) => updateField("location", e.target.value)}
                aria-invalid={Boolean(errors.location)}
              />
              {errors.location && <p className="mt-1 text-xs text-red-400">{errors.location}</p>}
            </div>

            {/* Optional short description */}
            <div>
              <FieldLabel>Short Description (optional)</FieldLabel>
              <textarea
                rows={2}
                className="input-base"
                placeholder="Brief summary shown on the event card…"
                value={form.short_description}
                onChange={(e) => updateField("short_description", e.target.value)}
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => updateField("is_published", e.target.checked)}
                className="accent-[#D4AF37]"
              />
              Published (visible on the member Events page)
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                className="btn-secondary"
                disabled={saving}
                onClick={() => setForm(null)}
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? "Saving…" : form.id ? "Save Changes" : "Create Event"}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`Delete event "${toDelete?.title}"? This action cannot be undone.`}
        onCancel={() => {
          if (!deleting) setToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
