import { useRef, useState } from "react";
import html2canvas from "html2canvas";
import { Download } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import { FieldLabel } from "../../components/ui";
import { SITE_NAME } from "../../config/adminModules";

type CertTemplate = "classic" | "modern" | "minimal";

export function CertificatesTab() {
  const { events, registrations } = useApp();
  const { notify } = useToast();
  const certRef = useRef<HTMLDivElement>(null);

  const [template, setTemplate] = useState<CertTemplate>("classic");
  const [accent, setAccent] = useState("#D4AF37");
  const [recipient, setRecipient] = useState("Participant Name");
  const [eventTitle, setEventTitle] = useState(events[0]?.title || "Finance Club Workshop");
  const [dateLabel, setDateLabel] = useState(new Date().toLocaleDateString("en-IN"));
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || "");
  const [bulkBusy, setBulkBusy] = useState(false);

  const downloadCurrent = async (fileName?: string) => {
    if (!certRef.current) return;
    const canvas = await html2canvas(certRef.current, { scale: 2, backgroundColor: null });
    const link = document.createElement("a");
    link.download = `${(fileName || recipient).replace(/\s+/g, "_")}_certificate.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const downloadBulk = async () => {
    const attendees = registrations.filter((r) => r.event_id === selectedEventId);
    if (!attendees.length) {
      notify("No attendees registered for this event yet.", "error");
      return;
    }
    setBulkBusy(true);
    for (const att of attendees) {
      setRecipient(att.attendee_name);
      await new Promise((r) => setTimeout(r, 120));
      await downloadCurrent(att.attendee_name);
    }
    setBulkBusy(false);
    notify(`Downloaded ${attendees.length} certificates!`);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="card-panel space-y-4">
        <div>
          <FieldLabel>Template</FieldLabel>
          <div className="grid grid-cols-3 gap-2">
            {(["classic", "modern", "minimal"] as CertTemplate[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTemplate(t)}
                className={`rounded-lg px-2 py-1.5 text-xs font-medium capitalize ${
                  template === t ? "bg-[#D4AF37] text-[#0B1020]" : "border border-slate-700 text-slate-300"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div>
          <FieldLabel>Theme Color</FieldLabel>
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-10 w-full cursor-pointer rounded-lg border border-slate-700 bg-transparent" />
        </div>
        <div>
          <FieldLabel>Auto-fill from Event</FieldLabel>
          <select
            className="input-base"
            value={selectedEventId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedEventId(id);
              const ev = events.find((x) => x.id === id);
              if (ev) {
                setEventTitle(ev.title);
                if (ev.event_date) setDateLabel(ev.event_date);
              }
            }}
          >
            <option value="">-- Select Event --</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>{e.title}</option>
            ))}
          </select>
        </div>
        <div>
          <FieldLabel>Recipient Name</FieldLabel>
          <input className="input-base" value={recipient} onChange={(e) => setRecipient(e.target.value)} />
        </div>
        <div>
          <FieldLabel>Event Title</FieldLabel>
          <input className="input-base" value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} />
        </div>
        <div>
          <FieldLabel>Date</FieldLabel>
          <input className="input-base" value={dateLabel} onChange={(e) => setDateLabel(e.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <button className="btn-primary w-full" onClick={() => downloadCurrent()}>
            <Download className="h-4 w-4" /> Download Single PNG
          </button>
          <button className="btn-secondary w-full" disabled={bulkBusy} onClick={downloadBulk}>
            <Download className="h-4 w-4" /> {bulkBusy ? "Generating…" : "Bulk Download (Event Attendees)"}
          </button>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="card-panel flex items-center justify-center overflow-x-auto p-6">
          <div
            ref={certRef}
            style={{
              borderColor: accent,
              background:
                template === "minimal"
                  ? "#ffffff"
                  : template === "modern"
                    ? "linear-gradient(135deg, #0B1020 0%, #192442 100%)"
                    : "#fdfbf5",
              color: template === "modern" ? "#f8fafc" : "#0f172a",
            }}
            className="flex aspect-[16/10] w-full max-w-2xl flex-col items-center justify-between rounded-xl border-8 p-10 text-center shadow-2xl"
          >
            <div className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: accent }}>
              {SITE_NAME} · Certificate of Participation
            </div>
            <div className="space-y-2">
              <div className="text-xs opacity-70">This is proudly presented to</div>
              <div className="font-display text-4xl font-bold tracking-tight" style={{ color: accent }}>
                {recipient || "Participant Name"}
              </div>
              <div className="pt-2 text-sm opacity-80">
                for successfully participating in <b>{eventTitle}</b>
              </div>
            </div>
            <div className="flex w-full items-center justify-between border-t border-current/20 pt-4 text-xs opacity-75">
              <span>Date: {dateLabel}</span>
              <span>Authorized by {SITE_NAME}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
