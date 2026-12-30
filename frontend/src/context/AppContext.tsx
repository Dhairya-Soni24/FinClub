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

interface AppContextValue {
  loading: boolean;
  user: Profile | null;
  isAdmin: boolean;
  isLiveSupabase: boolean;

  profiles: Profile[];
  members: MemberRecord[];
  events: EventRecord[];
  registrations: EventRegistration[];
  attendance: AttendanceRecord[];
  quizzes: QuizRecord[];
  posts: ForumPostRecord[];
  announcements: AnnouncementRecord[];
  marketNews: MarketNewsRecord[];

  refreshAll: () => Promise<void>;
  login: (email: string, password: string) => Promise<Profile>;
  signup: (email: string, password: string, fullName: string) => Promise<Profile>;
  quickRoleLogin: (role: UserRole) => Promise<Profile>;
  logout: () => Promise<void>;

  updateProfileRole: (id: string, role: UserRole) => Promise<void>;

  createMember: (data: Omit<MemberRecord, "id" | "created_at">) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;

  createEvent: (data: Omit<EventRecord, "id" | "created_at">) => Promise<EventRecord>;
  updateEvent: (id: string, data: Partial<EventRecord>) => Promise<EventRecord>;
  deleteEvent: (id: string) => Promise<void>;
  registerForEvent: (
    eventId: string,
    answers: Record<string, string | string[]>,
    extracted: { name: string; email: string; phone: string }
  ) => Promise<EventRegistration>;
  toggleCheckIn: (id: string, current: "registered" | "attended") => Promise<void>;

  saveAttendance: (
    eventId: string,
    eventTitle: string,
    date: string,
    presentIds: string[]
  ) => Promise<void>;

  createQuiz: (data: Omit<QuizRecord, "id" | "created_at">) => Promise<void>;
  updateQuiz: (id: string, data: Partial<QuizRecord>) => Promise<void>;
  deleteQuiz: (id: string) => Promise<void>;

  createPost: (data: Omit<ForumPostRecord, "id" | "created_at" | "likes">) => Promise<void>;
  likePost: (id: string, currentLikes: number) => Promise<void>;
  deletePost: (id: string) => Promise<void>;

  createAnnouncement: (data: Omit<AnnouncementRecord, "id" | "created_at">) => Promise<void>;
  updateAnnouncement: (id: string, data: Partial<AnnouncementRecord>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;

  createMarketNews: (data: Omit<MarketNewsRecord, "id" | "created_at">) => Promise<void>;
  updateMarketNews: (id: string, data: Partial<MarketNewsRecord>) => Promise<void>;
  deleteMarketNews: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [quizzes, setQuizzes] = useState<QuizRecord[]>([]);
  const [posts, setPosts] = useState<ForumPostRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [marketNews, setMarketNews] = useState<MarketNewsRecord[]>([]);

  const sortNews = (items: MarketNewsRecord[]) =>
    [...items].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return String(b.published_at || b.created_at).localeCompare(
        String(a.published_at || a.created_at)
      );
    });

  const safeLoad = async <T,>(fn: () => Promise<T>, fallback: T): Promise<T> => {
    try {
      return await fn();
    } catch {
      return fallback;
    }
  };

  const refreshAll = useCallback(async () => {
    const [profileData, mem, ev, regs, att, qz, fp, an, mn, allProfiles] = await Promise.all([
      safeLoad(() => getCurrentProfile(), null),
      safeLoad(() => api.listMembers(), []),
      safeLoad(() => api.listEvents(), []),
      safeLoad(() => api.listRegistrations(), []),
      safeLoad(() => api.listAttendance(), []),
      safeLoad(() => api.listQuizzes(), []),
      safeLoad(() => api.listPosts(), []),
      safeLoad(() => api.listAnnouncements(), []),
      safeLoad(() => api.listMarketNews(), []),
      safeLoad(() => api.listProfiles(), []),
    ]);

    setUser(profileData);
    setMembers(mem);
    setEvents(ev);
    setRegistrations(regs);
    setAttendance(att);
    setQuizzes(qz);
    setPosts(fp);
    setAnnouncements(an);
    setMarketNews(mn);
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

  const isAdmin = user?.role === "ADMIN";

  const value: AppContextValue = {
    loading,
    user,
    isAdmin,
    isLiveSupabase: isSupabaseConfigured,
    profiles,
    members,
    events,
    registrations,
    attendance,
    quizzes,
    posts,
    announcements,
    marketNews,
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

    createMember: async (data) => {
      const created = await api.createMember(data);
      setMembers((prev) => [...prev, created]);
    },
    deleteMember: async (id) => {
      await api.deleteMember(id);
      setMembers((prev) => prev.filter((m) => m.id !== id));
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

    saveAttendance: async (eventId, eventTitle, date, presentIds) => {
      const saved = await api.saveAttendance(eventId, eventTitle, date, presentIds);
      setAttendance((prev) => {
        const idx = prev.findIndex((a) => a.id === saved.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = saved;
          return next;
        }
        return [saved, ...prev];
      });
    },

    createQuiz: async (data) => {
      const created = await api.createQuiz(data);
      setQuizzes((prev) => [created, ...prev]);
    },
    updateQuiz: async (id, data) => {
      const updated = await api.updateQuiz(id, data);
      setQuizzes((prev) => prev.map((q) => (q.id === id ? updated : q)));
    },
    deleteQuiz: async (id) => {
      await api.deleteQuiz(id);
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
    },

    createPost: async (data) => {
      const created = await api.createPost(data);
      setPosts((prev) => [created, ...prev]);
    },
    likePost: async (id, currentLikes) => {
      const updated = await api.likePost(id, currentLikes);
      setPosts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    },
    deletePost: async (id) => {
      await api.deletePost(id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
    },

    createAnnouncement: async (data) => {
      const created = await api.createAnnouncement(data);
      setAnnouncements((prev) => [created, ...prev]);
    },
    updateAnnouncement: async (id, data) => {
      const updated = await api.updateAnnouncement(id, data);
      setAnnouncements((prev) => prev.map((a) => (a.id === id ? updated : a)));
    },
    deleteAnnouncement: async (id) => {
      await api.deleteAnnouncement(id);
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    },

    createMarketNews: async (data) => {
      const created = await api.createMarketNewsItem(data);
      setMarketNews((prev) => sortNews([created, ...prev]));
    },
    updateMarketNews: async (id, data) => {
      const updated = await api.updateMarketNewsItem(id, data);
      setMarketNews((prev) => sortNews(prev.map((n) => (n.id === id ? updated : n))));
    },
    deleteMarketNews: async (id) => {
      await api.deleteMarketNewsItem(id);
      setMarketNews((prev) => prev.filter((n) => n.id !== id));
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
