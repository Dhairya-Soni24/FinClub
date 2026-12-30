import { supabase, isSupabaseConfigured, generateQrDataUrl } from "./supabase";
import { computeEventStatus, validateEventForm } from "./eventStatus";
import type {
  AnnouncementRecord,
  AttendanceRecord,
  EventRecord,
  EventRegistration,
  ForumPostRecord,
  MarketNewsRecord,
  MemberRecord,
  Profile,
  QuizRecord,
  UserRole,
} from "../types/cms";

type TableName =
  | "profiles"
  | "members"
  | "events"
  | "event_registrations"
  | "attendance"
  | "quizzes"
  | "forum"
  | "announcements"
  | "market_news";

const LOCAL_PREFIX = "finclub_v2_table_";
const SESSION_KEY = "finclub_v2_session";
const DEMO_SEED_KEY = "finclub_v2_demo_seeded_v1";

function offsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function seedLocalDemoData() {
  if (isSupabaseConfigured) return;
  try {
    if (localStorage.getItem(DEMO_SEED_KEY) === "1") return;

    const now = Date.now();
    const hasMembers = readLocal<MemberRecord>("members").length > 0;
    const hasEvents = readLocal<EventRecord>("events").length > 0;
    const hasAttendance = readLocal<AttendanceRecord>("attendance").length > 0;

    if (!hasMembers) {
      const demoMembers: MemberRecord[] = [
        { id: "demo_m_admin", name: "Admin", year: "4th Year", role: "President", email: "admin@finclub.local", created_at: new Date(now - 600000).toISOString() },
        { id: "demo_m_user", name: "Member", year: "2nd Year", role: "Member", email: "user@finclub.local", created_at: new Date(now - 500000).toISOString() },
        { id: "demo_m_1", name: "Aarav Mehta", year: "3rd Year", role: "Treasurer", email: "aarav.mehta@finclub.local", created_at: new Date(now - 400000).toISOString() },
        { id: "demo_m_2", name: "Priya Nair", year: "2nd Year", role: "Core Member", email: "priya.nair@finclub.local", created_at: new Date(now - 300000).toISOString() },
        { id: "demo_m_3", name: "Rohan Verma", year: "3rd Year", role: "Secretary", email: "rohan.verma@finclub.local", created_at: new Date(now - 200000).toISOString() },
        { id: "demo_m_4", name: "Ananya Iyer", year: "1st Year", role: "Member", email: "ananya.iyer@finclub.local", created_at: new Date(now - 100000).toISOString() },
      ];
      writeLocal("members", demoMembers);
    }

    if (!hasEvents) {
      const demoEvents: EventRecord[] = [
        {
          id: "demo_ev_live",
          title: "Mock Stock Trading Challenge",
          short_description: "Live simulated market round with ₹10L virtual capital and real-time leaderboards.",
          long_description: "Compete in teams of two to build the highest risk-adjusted portfolio over a high-energy simulated trading session.",
          type: "Competition",
          status: "Live",
          event_date: offsetDate(0),
          event_time: "10:00 AM",
          location: "Main Auditorium",
          max_capacity: 120,
          tags: ["Markets", "Trading", "Competition"],
          banner_url: "",
          gallery_urls: [],
          form_fields: [
            { id: "f_name", type: "short_text", label: "Full Name", required: true, placeholder: "Your full name" },
            { id: "f_email", type: "email", label: "Email Address", required: true, placeholder: "you@college.edu" },
            { id: "f_team", type: "short_text", label: "Team Name", required: true, placeholder: "e.g. Bull Run Duo" },
          ],
          is_published: true,
          created_at: new Date(now - 100000).toISOString(),
        },
        {
          id: "demo_ev_dcf",
          title: "Equity Valuation & DCF Workshop",
          short_description: "Hands-on financial modeling workshop covering DCF, comps, and annual report analysis.",
          long_description: "Bring your laptop and build a live three-statement valuation model from scratch with guidance from senior equity research leads.",
          type: "Workshop",
          status: "Upcoming",
          event_date: offsetDate(7),
          event_time: "4:00 PM",
          location: "Seminar Hall B",
          max_capacity: 80,
          tags: ["Valuation", "DCF", "Excel"],
          banner_url: "",
          gallery_urls: [],
          form_fields: [
            { id: "f_name", type: "short_text", label: "Full Name", required: true },
            { id: "f_email", type: "email", label: "Email Address", required: true },
            { id: "f_exp", type: "dropdown", label: "Excel Comfort Level", required: false, options: ["Beginner", "Intermediate", "Advanced"] },
          ],
          is_published: true,
          created_at: new Date(now - 200000).toISOString(),
        },
        {
          id: "demo_ev_mixer",
          title: "FinClub Alumni Networking Mixer",
          short_description: "Connect with alumni working in investment banking, consulting, and venture capital.",
          long_description: "An informal evening of roundtable chats, career stories, and Q&A with recent FinClub graduates.",
          type: "Social",
          status: "Upcoming",
          event_date: offsetDate(18),
          event_time: "6:00 PM",
          location: "Campus Courtyard",
          max_capacity: 100,
          tags: ["Networking", "Alumni", "Careers"],
          banner_url: "",
          gallery_urls: [],
          form_fields: [],
          is_published: true,
          created_at: new Date(now - 300000).toISOString(),
        },
        {
          id: "demo_ev_budget",
          title: "Union Budget 2026 Deep Dive",
          short_description: "Interactive breakdown of tax reforms, capex allocation, and key sector winners.",
          long_description: "A structured session walking through fiscal deficit targets, infrastructure spending, and personal finance impacts.",
          type: "Seminar",
          status: "Past",
          event_date: offsetDate(-12),
          event_time: "5:00 PM",
          location: "Room 204",
          max_capacity: 90,
          tags: ["Macro", "Policy", "India"],
          banner_url: "",
          gallery_urls: [],
          form_fields: [],
          is_published: true,
          created_at: new Date(now - 400000).toISOString(),
        },
        {
          id: "demo_ev_guest",
          title: "Wall Street Careers Fireside Chat",
          short_description: "Inside look at breaking into equity research, IB, and asset management roles.",
          long_description: "Guest lecture covering resume positioning, technical prep, and internship timelines for finance students.",
          type: "Guest Lecture",
          status: "Past",
          event_date: offsetDate(-24),
          event_time: "3:30 PM",
          location: "Main Auditorium",
          max_capacity: 150,
          tags: ["Careers", "IB", "Guest Talk"],
          banner_url: "",
          gallery_urls: [],
          form_fields: [],
          is_published: true,
          created_at: new Date(now - 500000).toISOString(),
        },
        {
          id: "demo_ev_options",
          title: "Options & Derivatives Bootcamp",
          short_description: "Core concepts of calls, puts, payoffs, Greeks, and hedging strategies.",
          long_description: "Practical walkthrough of real option chains and payoff diagrams for beginners and intermediate traders.",
          type: "Workshop",
          status: "Past",
          event_date: offsetDate(-38),
          event_time: "2:00 PM",
          location: "Finance Lab 102",
          max_capacity: 60,
          tags: ["Derivatives", "Options", "Risk"],
          banner_url: "",
          gallery_urls: [],
          form_fields: [],
          is_published: true,
          created_at: new Date(now - 600000).toISOString(),
        },
        {
          id: "demo_ev_panel",
          title: "Macroeconomic Outlook Panel",
          short_description: "Debate on global inflation, interest rate cycles, and emerging market flows.",
          long_description: "Faculty and student analysts discuss central bank trajectories and portfolio positioning for the coming year.",
          type: "Panel Discussion",
          status: "Past",
          event_date: offsetDate(-52),
          event_time: "4:30 PM",
          location: "Conference Room A",
          max_capacity: 75,
          tags: ["Macro", "Rates", "Panel"],
          banner_url: "",
          gallery_urls: [],
          form_fields: [],
          is_published: true,
          created_at: new Date(now - 700000).toISOString(),
        },
      ];
      writeLocal("events", demoEvents);
    }

    if (!hasAttendance && !hasMembers) {
      const demoAttendance: AttendanceRecord[] = [
        {
          id: `demo_ev_budget_${offsetDate(-12)}`,
          event_id: "demo_ev_budget",
          event_title: "Union Budget 2026 Deep Dive",
          date: offsetDate(-12),
          present_ids: ["demo_m_admin", "demo_m_user", "demo_m_1", "demo_m_2", "demo_m_3"],
          updated_at: new Date(now - 400000).toISOString(),
        },
        {
          id: `demo_ev_guest_${offsetDate(-24)}`,
          event_id: "demo_ev_guest",
          event_title: "Wall Street Careers Fireside Chat",
          date: offsetDate(-24),
          present_ids: ["demo_m_admin", "demo_m_user", "demo_m_1", "demo_m_4"],
          updated_at: new Date(now - 500000).toISOString(),
        },
        {
          id: `demo_ev_options_${offsetDate(-38)}`,
          event_id: "demo_ev_options",
          event_title: "Options & Derivatives Bootcamp",
          date: offsetDate(-38),
          present_ids: ["demo_m_user", "demo_m_2", "demo_m_3"],
          updated_at: new Date(now - 600000).toISOString(),
        },
        {
          id: `demo_ev_panel_${offsetDate(-52)}`,
          event_id: "demo_ev_panel",
          event_title: "Macroeconomic Outlook Panel",
          date: offsetDate(-52),
          present_ids: ["demo_m_admin", "demo_m_user", "demo_m_1", "demo_m_2", "demo_m_4"],
          updated_at: new Date(now - 700000).toISOString(),
        },
      ];
      writeLocal("attendance", demoAttendance);
    }

    localStorage.setItem(DEMO_SEED_KEY, "1");
  } catch {
    // ignore storage errors
  }
}

function uid(): string {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
}

function readLocal<T>(table: TableName): T[] {
  try {
    const raw = localStorage.getItem(LOCAL_PREFIX + table);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocal<T>(table: TableName, rows: T[]) {
  try {
    localStorage.setItem(LOCAL_PREFIX + table, JSON.stringify(rows));
  } catch {
    // ignore storage quota errors
  }
}

async function listTable<T>(
  table: TableName,
  orderBy = "created_at",
  ascending = false
): Promise<T[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .order(orderBy, { ascending });
    if (error) throw error;
    return (data ?? []) as T[];
  }
  seedLocalDemoData();
  const rows = readLocal<T>(table);
  return [...rows].sort((a, b) => {
    const av = String((a as Record<string, unknown>)[orderBy] ?? "");
    const bv = String((b as Record<string, unknown>)[orderBy] ?? "");
    return ascending ? av.localeCompare(bv) : bv.localeCompare(av);
  });
}

async function insertRow<T extends { id?: string; created_at?: string }>(
  table: TableName,
  payload: Partial<T>
): Promise<T> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(table)
      .insert(payload as Record<string, unknown>)
      .select()
      .single();
    if (error) throw error;
    return data as T;
  }
  seedLocalDemoData();
  const rows = readLocal<T>(table);
  const created = {
    ...payload,
    id: payload.id || uid(),
    created_at: payload.created_at || new Date().toISOString(),
  } as T;
  rows.unshift(created);
  writeLocal(table, rows);
  return created;
}

async function updateRow<T extends { id: string }>(
  table: TableName,
  id: string,
  payload: Partial<T>
): Promise<T> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(table)
      .update(payload as Record<string, unknown>)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data as T;
  }
  seedLocalDemoData();
  const rows = readLocal<T>(table);
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error("Record not found.");
  const updated = { ...rows[idx], ...payload };
  rows[idx] = updated;
  writeLocal(table, rows);
  return updated;
}

async function deleteRow(table: TableName, id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) throw error;
    return;
  }
  const rows = readLocal<{ id: string }>(table);
  writeLocal(
    table,
    rows.filter((r) => r.id !== id)
  );
}

// ── AUTH (2 Roles: ADMIN | USER) ─────────────────────────────────────
export async function getCurrentProfile(): Promise<Profile | null> {
  if (isSupabaseConfigured && supabase) {
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) return null;
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    if (profile) return profile as Profile;
    return {
      id: user.id,
      email: user.email || "",
      full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "Member",
      role: "USER",
      created_at: user.created_at,
    };
  }
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Profile) : null;
  } catch {
    return null;
  }
}

export async function signInWithEmail(email: string, password: string): Promise<Profile> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const profile = await getCurrentProfile();
    if (!profile) throw new Error("Could not load user profile.");
    return profile;
  }
  const profiles = readLocal<Profile>("profiles");
  let existing = profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());
  if (!existing) {
    const role: UserRole = profiles.length === 0 ? "ADMIN" : "USER";
    existing = await insertRow<Profile>("profiles", {
      email,
      full_name: email.split("@")[0],
      role,
    });
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(existing));
  return existing;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  fullName: string
): Promise<Profile> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    const profile = await getCurrentProfile();
    return (
      profile || {
        id: uid(),
        email,
        full_name: fullName || email.split("@")[0],
        role: "USER",
        created_at: new Date().toISOString(),
      }
    );
  }
  const profiles = readLocal<Profile>("profiles");
  const role: UserRole = profiles.length === 0 ? "ADMIN" : "USER";
  const created = await insertRow<Profile>("profiles", {
    email,
    full_name: fullName || email.split("@")[0],
    role,
  });
  localStorage.setItem(SESSION_KEY, JSON.stringify(created));
  return created;
}

export async function signInWithLocalRole(role: UserRole): Promise<Profile> {
  const email = role === "ADMIN" ? "admin@finclub.local" : "user@finclub.local";
  const name = role === "ADMIN" ? "Admin" : "Member";
  const profiles = readLocal<Profile>("profiles");
  let user = profiles.find((p) => p.email === email);
  if (!user) {
    user = await insertRow<Profile>("profiles", { email, full_name: name, role });
  } else if (user.role !== role) {
    user = await updateRow<Profile>("profiles", user.id, { role });
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function signOutUser(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }
  localStorage.removeItem(SESSION_KEY);
}

async function assertAdminAccess(): Promise<void> {
  const profile = await getCurrentProfile();
  if (!profile) {
    throw new Error("Authentication required. Please sign in as an admin.");
  }
  if (profile.role !== "ADMIN") {
    throw new Error("Admin permission required to manage events.");
  }
}

function normalizeEventPayload(
  data: Partial<EventRecord>,
  requireAllFields: boolean
): Partial<EventRecord> {
  const startTime = (data.start_time ?? data.event_time ?? "").trim();
  const endTime = (data.end_time ?? "").trim();

  if (requireAllFields) {
    const errors = validateEventForm({
      banner_url: data.banner_url ?? "",
      title: data.title ?? "",
      type: data.type ?? "",
      event_date: data.event_date ?? "",
      start_time: startTime,
      end_time: endTime,
      location: data.location ?? "",
    });
    const firstError = Object.values(errors)[0];
    if (firstError) throw new Error(firstError);
  }

  const next: Partial<EventRecord> = {
    ...data,
    title: data.title !== undefined ? data.title.trim() : undefined,
    type: data.type !== undefined ? data.type.trim() : undefined,
    location: data.location !== undefined ? data.location.trim() : undefined,
    banner_url: data.banner_url !== undefined ? data.banner_url.trim() : undefined,
    start_time: startTime || undefined,
    end_time: endTime || undefined,
    event_time: startTime || data.event_time || "",
  };

  if (next.event_date && (next.start_time || next.end_time || next.event_time)) {
    next.status = computeEventStatus({
      event_date: next.event_date,
      start_time: next.start_time,
      end_time: next.end_time,
      event_time: next.event_time,
    });
  }

  return next;
}

// ── CRUD EXPORTS ─────────────────────────────────────────────────────
export const api = {
  // Profiles (Access Control)
  listProfiles: () => listTable<Profile>("profiles", "created_at", false),
  updateProfileRole: (id: string, role: UserRole) =>
    updateRow<Profile>("profiles", id, { role }),

  // Members
  listMembers: () => listTable<MemberRecord>("members", "created_at", true),
  createMember: (data: Omit<MemberRecord, "id" | "created_at">) =>
    insertRow<MemberRecord>("members", data),
  deleteMember: (id: string) => deleteRow("members", id),

  // Events (Admin-only mutations; schedule-derived status in Asia/Kolkata)
  listEvents: () => listTable<EventRecord>("events", "created_at", false),
  createEvent: async (data: Omit<EventRecord, "id" | "created_at">) => {
    await assertAdminAccess();
    const payload = normalizeEventPayload(data, true) as Omit<EventRecord, "id" | "created_at">;
    return insertRow<EventRecord>("events", payload);
  },
  updateEvent: async (id: string, data: Partial<EventRecord>) => {
    await assertAdminAccess();
    const hasFullSchedule =
      data.title !== undefined &&
      data.type !== undefined &&
      data.event_date !== undefined &&
      data.location !== undefined &&
      (data.start_time !== undefined || data.event_time !== undefined) &&
      data.end_time !== undefined;
    const payload = normalizeEventPayload(data, hasFullSchedule);
    return updateRow<EventRecord>("events", id, payload);
  },
  deleteEvent: async (id: string) => {
    await assertAdminAccess();
    return deleteRow("events", id);
  },

  // Event Registrations
  listRegistrations: async (eventId?: string): Promise<EventRegistration[]> => {
    const all = await listTable<EventRegistration>("event_registrations", "created_at", false);
    return eventId ? all.filter((r) => r.event_id === eventId) : all;
  },
  registerForEvent: async (
    eventId: string,
    customAnswers: Record<string, string | string[]>,
    extracted: { name: string; email: string; phone: string }
  ): Promise<EventRegistration> => {
    const ticketCode = uid().replace(/-/g, "").slice(0, 16).toUpperCase();
    const qrCodeUrl = await generateQrDataUrl(ticketCode);
    return insertRow<EventRegistration>("event_registrations", {
      event_id: eventId,
      ticket_code: ticketCode,
      attendee_name: extracted.name,
      attendee_email: extracted.email,
      attendee_phone: extracted.phone,
      custom_answers: customAnswers,
      qr_code_url: qrCodeUrl,
      status: "registered",
      checked_in_at: null,
    });
  },
  toggleRegistrationCheckIn: (id: string, current: "registered" | "attended") =>
    updateRow<EventRegistration>("event_registrations", id, {
      status: current === "attended" ? "registered" : "attended",
      checked_in_at: current === "attended" ? null : new Date().toISOString(),
    }),

  // Attendance
  listAttendance: () => listTable<AttendanceRecord>("attendance", "date", false),
  saveAttendance: async (
    eventId: string,
    eventTitle: string,
    date: string,
    presentIds: string[]
  ): Promise<AttendanceRecord> => {
    const id = `${eventId}_${date}`;
    const payload = {
      id,
      event_id: eventId,
      event_title: eventTitle,
      date,
      present_ids: presentIds,
      updated_at: new Date().toISOString(),
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("attendance")
        .upsert(payload, { onConflict: "id" })
        .select()
        .single();
      if (error) throw error;
      return data as AttendanceRecord;
    }
    const rows = readLocal<AttendanceRecord>("attendance");
    const idx = rows.findIndex((r) => r.id === id);
    if (idx >= 0) rows[idx] = payload;
    else rows.unshift(payload);
    writeLocal("attendance", rows);
    return payload;
  },

  // Quizzes
  listQuizzes: () => listTable<QuizRecord>("quizzes", "created_at", false),
  createQuiz: (data: Omit<QuizRecord, "id" | "created_at">) =>
    insertRow<QuizRecord>("quizzes", data),
  updateQuiz: (id: string, data: Partial<QuizRecord>) =>
    updateRow<QuizRecord>("quizzes", id, data),
  deleteQuiz: (id: string) => deleteRow("quizzes", id),

  // Forum
  listPosts: () => listTable<ForumPostRecord>("forum", "created_at", false),
  createPost: (data: Omit<ForumPostRecord, "id" | "created_at" | "likes">) =>
    insertRow<ForumPostRecord>("forum", { ...data, likes: 0 }),
  likePost: (id: string, currentLikes: number) =>
    updateRow<ForumPostRecord>("forum", id, { likes: currentLikes + 1 }),
  deletePost: (id: string) => deleteRow("forum", id),

  // News / Announcements
  listAnnouncements: () => listTable<AnnouncementRecord>("announcements", "created_at", false),
  createAnnouncement: (data: Omit<AnnouncementRecord, "id" | "created_at">) =>
    insertRow<AnnouncementRecord>("announcements", data),
  updateAnnouncement: (id: string, data: Partial<AnnouncementRecord>) =>
    updateRow<AnnouncementRecord>("announcements", id, data),
  deleteAnnouncement: (id: string) => deleteRow("announcements", id),

  // Market News (RSS Synced + Admin Curated)
  listMarketNews: async (limit = 60): Promise<MarketNewsRecord[]> => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("market_news")
        .select("*")
        .order("pinned", { ascending: false })
        .order("published_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as MarketNewsRecord[];
    }
    const rows = readLocal<MarketNewsRecord>("market_news");
    return [...rows]
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return String(b.published_at || b.created_at).localeCompare(
          String(a.published_at || a.created_at)
        );
      })
      .slice(0, limit);
  },
  createMarketNewsItem: (data: Omit<MarketNewsRecord, "id" | "created_at">) =>
    insertRow<MarketNewsRecord>("market_news", data),
  updateMarketNewsItem: (id: string, data: Partial<MarketNewsRecord>) =>
    updateRow<MarketNewsRecord>("market_news", id, data),
  deleteMarketNewsItem: (id: string) => deleteRow("market_news", id),
};
