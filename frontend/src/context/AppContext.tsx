import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  api,
  getCurrentProfile,
  signInWithEmail,
  signInWithLocalRole,
  signOutUser,
  signUpWithEmail,
} from "../lib/api";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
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

interface AppContextValue {
  loading: boolean;
  user: Profile | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isLiveSupabase: boolean;

  profiles: Profile[];
  events: EventRecord[];
  registrations: EventRegistration[];
  projects: ProjectRecord[];
  resources: ResourceRecord[];
  blogs: BlogRecord[];
  achievements: AchievementRecord[];
  team: TeamMemberRecord[];
  alumni: AlumniRecord[];
  messages: ContactMessageRecord[];

  refreshAll: () => Promise<void>;
  login: (email: string, password: string) => Promise<Profile>;
  signup: (email: string, password: string, fullName: string) => Promise<Profile>;
  quickRoleLogin: (role: UserRole) => Promise<Profile>;
  logout: () => Promise<void>;

  updateProfileRole: (id: string, role: UserRole) => Promise<void>;

  createEvent: (data: Omit<EventRecord, "id" | "created_at">) => Promise<EventRecord>;
  updateEvent: (id: string, data: Partial<EventRecord>) => Promise<EventRecord>;
  deleteEvent: (id: string) => Promise<void>;
  registerForEvent: (
    eventId: string,
    answers: Record<string, string | string[]>,
    extracted: { name: string; email: string; phone: string }
  ) => Promise<EventRegistration>;
  toggleCheckIn: (id: string, current: "registered" | "attended") => Promise<void>;

  createProject: (data: Omit<ProjectRecord, "id" | "created_at">) => Promise<void>;
  updateProject: (id: string, data: Partial<ProjectRecord>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  createResource: (data: Omit<ResourceRecord, "id" | "created_at">) => Promise<void>;
  updateResource: (id: string, data: Partial<ResourceRecord>) => Promise<void>;
  deleteResource: (id: string) => Promise<void>;

  createBlog: (data: Omit<BlogRecord, "id" | "created_at">) => Promise<void>;
  updateBlog: (id: string, data: Partial<BlogRecord>) => Promise<void>;
  deleteBlog: (id: string) => Promise<void>;

  createAchievement: (data: Omit<AchievementRecord, "id" | "created_at">) => Promise<void>;
  updateAchievement: (id: string, data: Partial<AchievementRecord>) => Promise<void>;
  deleteAchievement: (id: string) => Promise<void>;

  createTeamMember: (data: Omit<TeamMemberRecord, "id" | "created_at">) => Promise<void>;
  updateTeamMember: (id: string, data: Partial<TeamMemberRecord>) => Promise<void>;
  deleteTeamMember: (id: string) => Promise<void>;

  createAlumni: (data: Omit<AlumniRecord, "id" | "created_at">) => Promise<void>;
  updateAlumni: (id: string, data: Partial<AlumniRecord>) => Promise<void>;
  deleteAlumni: (id: string) => Promise<void>;

  submitMessage: (data: Omit<ContactMessageRecord, "id" | "created_at" | "status">) => Promise<void>;
  updateMessageStatus: (id: string, status: ContactMessageRecord["status"]) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [resources, setResources] = useState<ResourceRecord[]>([]);
  const [blogs, setBlogs] = useState<BlogRecord[]>([]);
  const [achievements, setAchievements] = useState<AchievementRecord[]>([]);
  const [team, setTeam] = useState<TeamMemberRecord[]>([]);
  const [alumni, setAlumni] = useState<AlumniRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);

  const safeLoad = async <T,>(fn: () => Promise<T>, fallback: T): Promise<T> => {
    try {
      return await fn();
    } catch {
      return fallback;
    }
  };

  const refreshAll = useCallback(async () => {
    const [
      profileData,
      ev,
      regs,
      proj,
      res,
      bl,
      ach,
      tm,
      al,
      msg,
      allProfiles,
    ] = await Promise.all([
      safeLoad(() => getCurrentProfile(), null),
      safeLoad(() => api.listEvents(), []),
      safeLoad(() => api.listRegistrations(), []),
      safeLoad(() => api.listProjects(), []),
      safeLoad(() => api.listResources(), []),
      safeLoad(() => api.listBlogs(), []),
      safeLoad(() => api.listAchievements(), []),
      safeLoad(() => api.listTeam(), []),
      safeLoad(() => api.listAlumni(), []),
      safeLoad(() => api.listMessages(), []),
      safeLoad(() => api.listProfiles(), []),
    ]);

    setUser(profileData);
    setEvents(ev);
    setRegistrations(regs);
    setProjects(proj);
    setResources(res);
    setBlogs(bl);
    setAchievements(ach);
    setTeam(tm);
    setAlumni(al);
    setMessages(msg);
    setProfiles(allProfiles);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshAll();
    if (isSupabaseConfigured && supabase) {
      const { data: sub } = supabase.auth.onAuthStateChange(() => {
        refreshAll();
      });
      return () => sub.subscription.unsubscribe();
    }
  }, [refreshAll]);

  const isAdmin = user?.role === "CONTENT_ADMIN" || user?.role === "SUPER_ADMIN";
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const value: AppContextValue = {
    loading,
    user,
    isAdmin,
    isSuperAdmin,
    isLiveSupabase: isSupabaseConfigured,
    profiles,
    events,
    registrations,
    projects,
    resources,
    blogs,
    achievements,
    team,
    alumni,
    messages,
    refreshAll,

    login: async (email, password) => {
      const profile = await signInWithEmail(email, password);
      setUser(profile);
      await refreshAll();
      return profile;
    },
    signup: async (email, password, fullName) => {
      const profile = await signUpWithEmail(email, password, fullName);
      setUser(profile);
      await refreshAll();
      return profile;
    },
    quickRoleLogin: async (role) => {
      const profile = await signInWithLocalRole(role);
      setUser(profile);
      await refreshAll();
      return profile;
    },
    logout: async () => {
      await signOutUser();
      setUser(null);
    },

    updateProfileRole: async (id, role) => {
      const updated = await api.updateProfileRole(id, role);
      setProfiles((prev) => prev.map((p) => (p.id === id ? updated : p)));
      if (user?.id === id) setUser(updated);
    },

    createEvent: async (data) => {
      const created = await api.createEvent(data);
      setEvents((prev) => [created, ...prev]);
      return created;
    },
    updateEvent: async (id, data) => {
      const updated = await api.updateEvent(id, data);
      setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
      return updated;
    },
    deleteEvent: async (id) => {
      await api.deleteEvent(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
      setRegistrations((prev) => prev.filter((r) => r.event_id !== id));
    },
    registerForEvent: async (eventId, answers, extracted) => {
      const created = await api.registerForEvent(eventId, answers, extracted);
      setRegistrations((prev) => [created, ...prev]);
      return created;
    },
    toggleCheckIn: async (id, current) => {
      const updated = await api.toggleRegistrationCheckIn(id, current);
      setRegistrations((prev) => prev.map((r) => (r.id === id ? updated : r)));
    },

    createProject: async (data) => {
      const created = await api.createProject(data);
      setProjects((prev) => [created, ...prev]);
    },
    updateProject: async (id, data) => {
      const updated = await api.updateProject(id, data);
      setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
    },
    deleteProject: async (id) => {
      await api.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    },

    createResource: async (data) => {
      const created = await api.createResource(data);
      setResources((prev) => [created, ...prev]);
    },
    updateResource: async (id, data) => {
      const updated = await api.updateResource(id, data);
      setResources((prev) => prev.map((r) => (r.id === id ? updated : r)));
    },
    deleteResource: async (id) => {
      await api.deleteResource(id);
      setResources((prev) => prev.filter((r) => r.id !== id));
    },

    createBlog: async (data) => {
      const created = await api.createBlog(data);
      setBlogs((prev) => [created, ...prev]);
    },
    updateBlog: async (id, data) => {
      const updated = await api.updateBlog(id, data);
      setBlogs((prev) => prev.map((b) => (b.id === id ? updated : b)));
    },
    deleteBlog: async (id) => {
      await api.deleteBlog(id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    },

    createAchievement: async (data) => {
      const created = await api.createAchievement(data);
      setAchievements((prev) => [...prev, created].sort((a, b) => a.sort_order - b.sort_order));
    },
    updateAchievement: async (id, data) => {
      const updated = await api.updateAchievement(id, data);
      setAchievements((prev) =>
        prev.map((a) => (a.id === id ? updated : a)).sort((a, b) => a.sort_order - b.sort_order)
      );
    },
    deleteAchievement: async (id) => {
      await api.deleteAchievement(id);
      setAchievements((prev) => prev.filter((a) => a.id !== id));
    },

    createTeamMember: async (data) => {
      const created = await api.createTeamMember(data);
      setTeam((prev) => [...prev, created].sort((a, b) => a.sort_order - b.sort_order));
    },
    updateTeamMember: async (id, data) => {
      const updated = await api.updateTeamMember(id, data);
      setTeam((prev) =>
        prev.map((t) => (t.id === id ? updated : t)).sort((a, b) => a.sort_order - b.sort_order)
      );
    },
    deleteTeamMember: async (id) => {
      await api.deleteTeamMember(id);
      setTeam((prev) => prev.filter((t) => t.id !== id));
    },

    createAlumni: async (data) => {
      const created = await api.createAlumni(data);
      setAlumni((prev) => [created, ...prev]);
    },
    updateAlumni: async (id, data) => {
      const updated = await api.updateAlumni(id, data);
      setAlumni((prev) => prev.map((a) => (a.id === id ? updated : a)));
    },
    deleteAlumni: async (id) => {
      await api.deleteAlumni(id);
      setAlumni((prev) => prev.filter((a) => a.id !== id));
    },

    submitMessage: async (data) => {
      const created = await api.submitMessage(data);
      setMessages((prev) => [created, ...prev]);
    },
    updateMessageStatus: async (id, status) => {
      const updated = await api.updateMessageStatus(id, status);
      setMessages((prev) => prev.map((m) => (m.id === id ? updated : m)));
    },
    deleteMessage: async (id) => {
      await api.deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
