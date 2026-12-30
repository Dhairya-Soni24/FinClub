import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ── SUPABASE CONFIG ──────────────────────────────────────────
// Replace these two values with your project credentials from:
// Supabase Dashboard → Project Settings → API
const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

export const isSupabaseConfigured =
  Boolean(SUPABASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  !SUPABASE_URL.includes("YOUR_PROJECT_ID") &&
  !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_KEY");

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

function requireClient() {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured yet. Add your SUPABASE_URL and SUPABASE_ANON_KEY in supabase.js."
    );
  }
  return supabase;
}

// ── AUTH ─────────────────────────────────────────────────────
export function onAuthChange(cb) {
  if (!supabase) {
    cb(null);
    return () => {};
  }

  supabase.auth.getSession().then(({ data }) => {
    cb(data?.session?.user ?? null);
  });

  const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
    cb(session?.user ?? null);
  });

  return () => listener?.subscription?.unsubscribe();
}

export async function loginEmail(email, password) {
  const client = requireClient();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function loginGoogle() {
  const client = requireClient();
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin + window.location.pathname },
  });
  if (error) throw error;
  return data;
}

export async function logout() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// Creates a member Auth account without replacing the current admin session
export async function createMemberAccount(email, password) {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured yet. Add your credentials in supabase.js.");
  }
  const tempClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const { data, error } = await tempClient.auth.signUp({ email, password });
  if (error) {
    const msg = error.message || "Could not create account.";
    if (/already registered|already exists/i.test(msg)) {
      throw new Error("This email is already registered.");
    }
    if (/invalid email/i.test(msg)) {
      throw new Error("Please enter a valid email.");
    }
    if (/password/i.test(msg) && /6|short|weak/i.test(msg)) {
      throw new Error("Password must be at least 6 characters.");
    }
    throw new Error(msg);
  }
  return data;
}

// ── MEMBERS ──────────────────────────────────────────────────
export async function addMember(d) {
  const client = requireClient();
  const { data, error } = await client
    .from("members")
    .insert({
      name: d.name,
      year: d.year || "1st Year",
      role: d.role || "Member",
      email: d.email || "",
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getMembers() {
  const client = requireClient();
  const { data, error } = await client
    .from("members")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function deleteMember(id) {
  const client = requireClient();
  const { error } = await client.from("members").delete().eq("id", id);
  if (error) throw error;
}

// ── EVENTS ───────────────────────────────────────────────────
function mapEventRow(row) {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    time: row.time,
    venue: row.venue,
    desc: row.description,
    type: row.type,
    summary: row.summary,
    past: row.past,
    createdAt: row.created_at,
  };
}

export async function addEvent(d) {
  const client = requireClient();
  const { data, error } = await client
    .from("events")
    .insert({
      title: d.title,
      date: d.date || "",
      time: d.time || "",
      venue: d.venue || "",
      description: d.desc || "",
      type: d.type || "Workshop",
      summary: d.summary || "",
      past: Boolean(d.past),
    })
    .select()
    .single();
  if (error) throw error;
  return mapEventRow(data);
}

export async function getEvents() {
  const client = requireClient();
  const { data, error } = await client
    .from("events")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapEventRow);
}

export async function updateEvent(id, d) {
  const client = requireClient();
  const { data, error } = await client
    .from("events")
    .update({
      title: d.title,
      date: d.date || "",
      time: d.time || "",
      venue: d.venue || "",
      description: d.desc || "",
      type: d.type || "Workshop",
      summary: d.summary || "",
      past: Boolean(d.past),
    })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return mapEventRow(data);
}

export async function deleteEvent(id) {
  const client = requireClient();
  const { error } = await client.from("events").delete().eq("id", id);
  if (error) throw error;
}

// ── ANNOUNCEMENTS ────────────────────────────────────────────
export async function addAnnouncement(d) {
  const client = requireClient();
  const { data, error } = await client
    .from("announcements")
    .insert({
      title: d.title,
      cat: d.cat || "General",
      body: d.body || "",
      date: d.date || "",
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getAnnouncements() {
  const client = requireClient();
  const { data, error } = await client
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function deleteAnnouncement(id) {
  const client = requireClient();
  const { error } = await client.from("announcements").delete().eq("id", id);
  if (error) throw error;
}

// ── FORUM ────────────────────────────────────────────────────
export async function addPost(d) {
  const client = requireClient();
  const { data, error } = await client
    .from("forum")
    .insert({
      author: d.author || "Anonymous",
      tag: d.tag || "General",
      body: d.body || "",
      date: d.date || "",
      likes: 0,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getPosts() {
  const client = requireClient();
  const { data, error } = await client
    .from("forum")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function likePost(id, currentLikes) {
  const client = requireClient();
  const { error } = await client
    .from("forum")
    .update({ likes: (currentLikes || 0) + 1 })
    .eq("id", id);
  if (error) throw error;
}

export async function deletePost(id) {
  const client = requireClient();
  const { error } = await client.from("forum").delete().eq("id", id);
  if (error) throw error;
}

// ── QUIZZES ──────────────────────────────────────────────────
export async function addQuiz(d) {
  const client = requireClient();
  const { data, error } = await client
    .from("quizzes")
    .insert({
      title: d.title,
      topic: d.topic || "",
      questions: d.questions || [],
      created: d.created || "",
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getQuizzes() {
  const client = requireClient();
  const { data, error } = await client
    .from("quizzes")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateQuiz(id, d) {
  const client = requireClient();
  const { data, error } = await client
    .from("quizzes")
    .update({
      title: d.title,
      topic: d.topic || "",
      questions: d.questions || [],
    })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteQuiz(id) {
  const client = requireClient();
  const { error } = await client.from("quizzes").delete().eq("id", id);
  if (error) throw error;
}

// ── ATTENDANCE ───────────────────────────────────────────────
function mapAttendanceRow(row) {
  return {
    id: row.id,
    eventId: row.event_id,
    eventTitle: row.event_title,
    date: row.date,
    presentIds: row.present_ids || [],
    updatedAt: row.updated_at,
  };
}

export async function saveAttendance(eventId, eventTitle, date, presentIds) {
  const client = requireClient();
  const id = `${eventId}_${date}`;
  const { data, error } = await client
    .from("attendance")
    .upsert(
      {
        id,
        event_id: eventId,
        event_title: eventTitle || "",
        date,
        present_ids: presentIds || [],
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    )
    .select()
    .single();
  if (error) throw error;
  return mapAttendanceRow(data);
}

export async function getAllAttendance() {
  const client = requireClient();
  const { data, error } = await client
    .from("attendance")
    .select("*")
    .order("date", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapAttendanceRow);
}
