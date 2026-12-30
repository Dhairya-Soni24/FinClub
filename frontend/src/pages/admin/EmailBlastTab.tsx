import { useMemo, useState } from "react";
import { Mail, Send } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import { FieldLabel } from "../../components/ui";

const TEMPLATES: Record<string, { subject: string; html: string }> = {
  Announcement: {
    subject: "Important Club Announcement",
    html: `<h2>Hello FinClub Members,</h2><p>We have an exciting update to share with you. Stay tuned for more details!</p>`,
  },
  "Event Details": {
    subject: "Event Reminder & Venue Details",
    html: `<h2>You're Invited!</h2><p>Join us for our upcoming Finance Club session. Please bring your QR ticket for quick check-in.</p>`,
  },
  Certificate: {
    subject: "Your Participation Certificate",
    html: `<h2>Congratulations!</h2><p>Thank you for participating. Your certificate is now ready.</p>`,
  },
  Feedback: {
    subject: "We'd love your feedback",
    html: `<h2>Share Your Thoughts</h2><p>Help us make future events even better by sharing your quick feedback.</p>`,
  },
  Newsletter: {
    subject: "Weekly Market & Club Digest",
    html: `<h2>Weekly Digest</h2><p>Here are the top market highlights and club updates from this week.</p>`,
  },
  Custom: {
    subject: "",
    html: `<p>Write your custom HTML email content here...</p>`,
  },
};

export function EmailBlastTab() {
  const { events, registrations, team } = useApp();
  const { notify } = useToast();

  const [templateName, setTemplateName] = useState("Announcement");
  const [subject, setSubject] = useState(TEMPLATES.Announcement.subject);
  const [html, setHtml] = useState(TEMPLATES.Announcement.html);
  const [mode, setMode] = useState<"event" | "team" | "specific">("event");
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || "");
  const [specificEmail, setSpecificEmail] = useState("");
  const [batchSize, setBatchSize] = useState(50);

  const recipients = useMemo(() => {
    if (mode === "specific") return specificEmail ? [specificEmail.trim()] : [];
    if (mode === "team") return team.map((t) => t.name + " (add email in profile)").filter(Boolean);
    return Array.from(
      new Set(
        registrations
          .filter((r) => r.event_id === selectedEventId && r.attendee_email)
          .map((r) => r.attendee_email)
      )
    );
  }, [mode, selectedEventId, specificEmail, registrations, team]);

  const applyTemplate = (name: string) => {
    setTemplateName(name);
    setSubject(TEMPLATES[name].subject);
    setHtml(TEMPLATES[name].html);
  };

  const handleSend = async () => {
    if (!recipients.length) {
      notify("No recipients selected.", "error");
      return;
    }
    const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
    if (apiUrl) {
      try {
        const res = await fetch(`${apiUrl}/email/blast`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject, html, bcc: recipients, batchSize }),
        });
        if (!res.ok) throw new Error("API error");
        notify(`Email blast queued for ${recipients.length} recipients!`);
      } catch {
        notify("Failed to reach backend email API.", "error");
      }
      return;
    }
    notify(`Ready to dispatch ${Math.ceil(recipients.length / batchSize)} BCC batch(es). Connect VITE_API_URL for live SMTP.`, "info");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card-panel space-y-4">
        <div>
          <FieldLabel>Preset Template</FieldLabel>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(TEMPLATES).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => applyTemplate(name)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                  templateName === name
                    ? "bg-[#D4AF37] text-[#0B1020]"
                    : "border border-slate-700 text-slate-300"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <FieldLabel>Recipient Mode</FieldLabel>
            <select className="input-base" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
              <option value="event">Event Participants</option>
              <option value="team">Team Members</option>
              <option value="specific">Specific Email</option>
            </select>
          </div>
          <div>
            <FieldLabel>BCC Batch Size</FieldLabel>
            <input type="number" min={1} max={100} className="input-base" value={batchSize} onChange={(e) => setBatchSize(Number(e.target.value) || 50)} />
          </div>
        </div>

        {mode === "event" && (
          <div>
            <FieldLabel>Select Event</FieldLabel>
            <select className="input-base" value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)}>
              <option value="">-- Select Event --</option>
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {mode === "specific" && (
          <div>
            <FieldLabel>Recipient Email</FieldLabel>
            <input type="email" className="input-base" value={specificEmail} onChange={(e) => setSpecificEmail(e.target.value)} placeholder="recipient@example.com" />
          </div>
        )}

        <div>
          <FieldLabel>Subject</FieldLabel>
          <input className="input-base" value={subject} onChange={(e) => setSubject(e.target.value)} />
        </div>

        <div>
          <FieldLabel>HTML Body</FieldLabel>
          <textarea rows={7} className="input-base font-mono text-xs" value={html} onChange={(e) => setHtml(e.target.value)} />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5" /> {recipients.length} recipient(s) · {Math.max(1, Math.ceil(recipients.length / batchSize))} batch(es)
          </span>
          <button className="btn-primary" onClick={handleSend}>
            <Send className="h-4 w-4" /> Send Blast
          </button>
        </div>
      </div>

      <div className="card-panel space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wide text-[#F2D57E]">
          Live HTML Preview
        </div>
        <div className="rounded-xl border border-slate-700 bg-white p-6 text-slate-900">
          <div className="mb-3 border-b border-slate-200 pb-2 text-sm font-semibold">
            {subject || "(No subject)"}
          </div>
          <div
            className="prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
    </div>
  );
}
