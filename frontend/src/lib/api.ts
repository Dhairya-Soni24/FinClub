import { supabase, isSupabaseConfigured, generateQrDataUrl } from "./supabase";
import type {
  AchievementRecord,
  AlumniRecord,
  BlogRecord,
  ContactMessageRecord,
  EventRecord,
  EventRegistration,
  Profile,
  ProjectRecord,
  ResourceRecord,
  TeamMemberRecord,
  UserRole,
} from "../types/cms";

type TableName =
  | "profiles"
  | "events"
  | "event_registrations"
  | "projects"
  | "resources"
  | "blogs"
  | "achievements"
  | "team_members"
  | "alumni"
  | "contact_messages";

const LOCAL_PREFIX = "finclub_cms_table_";
const SESSION_KEY = "finclub_cms_session_v1";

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

async function listTable<T extends { created_at?: string }>(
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
  const rows = readLocal<T>(table);
  return [...rows].sort((a, b) => {
    const av = String((a as Record<string, unknown>)[orderBy] ?? "");
    const bv = String((b as Record<string, unknown>)[orderBy] ?? "");
    if (orderBy === "sort_order") {
      const an = Number((a as Record<string, unknown>)[orderBy] ?? 0);
      const bn = Number((b as Record<string, unknown>)[orderBy] ?? 0);
      return ascending ? an - bn : bn - an;
    }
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

// ── AUTH HELPERS ─────────────────────────────────────────────────────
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
      avatar_url: user.user_metadata?.avatar_url || "",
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
    const role: UserRole = profiles.length === 0 ? "SUPER_ADMIN" : "USER";
    existing = await insertRow<Profile>("profiles", {
      email,
      full_name: email.split("@")[0],
      role,
      avatar_url: "",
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
    if (!profile) {
      return {
        id: uid(),
        email,
        full_name: fullName,
        role: "USER",
        avatar_url: "",
        created_at: new Date().toISOString(),
      };
    }
    return profile;
  }
  const profiles = readLocal<Profile>("profiles");
  const role: UserRole = profiles.length === 0 ? "SUPER_ADMIN" : "USER";
  const created = await insertRow<Profile>("profiles", {
    email,
    full_name: fullName || email.split("@")[0],
    role,
    avatar_url: "",
  });
  localStorage.setItem(SESSION_KEY, JSON.stringify(created));
  return created;
}

export async function signInWithLocalRole(role: UserRole): Promise<Profile> {
  const email =
    role === "SUPER_ADMIN"
      ? "superadmin@finclub.local"
      : role === "CONTENT_ADMIN"
        ? "editor@finclub.local"
        : "member@finclub.local";
  const name =
    role === "SUPER_ADMIN"
      ? "Super Admin"
      : role === "CONTENT_ADMIN"
        ? "Content Admin"
        : "Club Member";
  const profiles = readLocal<Profile>("profiles");
  let user = profiles.find((p) => p.email === email);
  if (!user) {
    user = await insertRow<Profile>("profiles", {
      email,
      full_name: name,
      role,
      avatar_url: "",
    });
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

// ── TABLE CRUD EXPORTS ───────────────────────────────────────────────
export const api = {
  // Profiles
  listProfiles: () => listTable<Profile>("profiles", "created_at", false),
  updateProfileRole: (id: string, role: UserRole) =>
    updateRow<Profile>("profiles", id, { role }),

  // Events
  listEvents: () => listTable<EventRecord>("events", "created_at", false),
  createEvent: (data: Omit<EventRecord, "id" | "created_at">) =>
    insertRow<EventRecord>("events", data),
  updateEvent: (id: string, data: Partial<EventRecord>) =>
    updateRow<EventRecord>("events", id, data),
  deleteEvent: (id: string) => deleteRow("events", id),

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
    const created = await insertRow<EventRegistration>("event_registrations", {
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
    return created;
  },
  toggleRegistrationCheckIn: (id: string, current: "registered" | "attended") =>
    updateRow<EventRegistration>("event_registrations", id, {
      status: current === "attended" ? "registered" : "attended",
      checked_in_at: current === "attended" ? null : new Date().toISOString(),
    }),

  // Projects
  listProjects: () => listTable<ProjectRecord>("projects", "created_at", false),
  createProject: (data: Omit<ProjectRecord, "id" | "created_at">) =>
    insertRow<ProjectRecord>("projects", data),
  updateProject: (id: string, data: Partial<ProjectRecord>) =>
    updateRow<ProjectRecord>("projects", id, data),
  deleteProject: (id: string) => deleteRow("projects", id),

  // Resources
  listResources: () => listTable<ResourceRecord>("resources", "created_at", false),
  createResource: (data: Omit<ResourceRecord, "id" | "created_at">) =>
    insertRow<ResourceRecord>("resources", data),
  updateResource: (id: string, data: Partial<ResourceRecord>) =>
    updateRow<ResourceRecord>("resources", id, data),
  deleteResource: (id: string) => deleteRow("resources", id),

  // Blogs
  listBlogs: () => listTable<BlogRecord>("blogs", "created_at", false),
  createBlog: (data: Omit<BlogRecord, "id" | "created_at">) =>
    insertRow<BlogRecord>("blogs", data),
  updateBlog: (id: string, data: Partial<BlogRecord>) =>
    updateRow<BlogRecord>("blogs", id, data),
  deleteBlog: (id: string) => deleteRow("blogs", id),

  // Achievements
  listAchievements: () => listTable<AchievementRecord>("achievements", "sort_order", true),
  createAchievement: (data: Omit<AchievementRecord, "id" | "created_at">) =>
    insertRow<AchievementRecord>("achievements", data),
  updateAchievement: (id: string, data: Partial<AchievementRecord>) =>
    updateRow<AchievementRecord>("achievements", id, data),
  deleteAchievement: (id: string) => deleteRow("achievements", id),

  // Team
  listTeam: () => listTable<TeamMemberRecord>("team_members", "sort_order", true),
  createTeamMember: (data: Omit<TeamMemberRecord, "id" | "created_at">) =>
    insertRow<TeamMemberRecord>("team_members", data),
  updateTeamMember: (id: string, data: Partial<TeamMemberRecord>) =>
    updateRow<TeamMemberRecord>("team_members", id, data),
  deleteTeamMember: (id: string) => deleteRow("team_members", id),

  // Alumni
  listAlumni: () => listTable<AlumniRecord>("alumni", "created_at", false),
  createAlumni: (data: Omit<AlumniRecord, "id" | "created_at">) =>
    insertRow<AlumniRecord>("alumni", data),
  updateAlumni: (id: string, data: Partial<AlumniRecord>) =>
    updateRow<AlumniRecord>("alumni", id, data),
  deleteAlumni: (id: string) => deleteRow("alumni", id),

  // Contact Messages
  listMessages: () => listTable<ContactMessageRecord>("contact_messages", "created_at", false),
  submitMessage: (data: Omit<ContactMessageRecord, "id" | "created_at" | "status">) =>
    insertRow<ContactMessageRecord>("contact_messages", { ...data, status: "new" }),
  updateMessageStatus: (id: string, status: ContactMessageRecord["status"]) =>
    updateRow<ContactMessageRecord>("contact_messages", id, { status }),
  deleteMessage: (id: string) => deleteRow("contact_messages", id),
};
