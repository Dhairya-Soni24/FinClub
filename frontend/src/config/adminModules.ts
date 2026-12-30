export type AdminTabId =
  | "overview"
  | "events"
  | "quiz"
  | "news"
  | "members"
  | "attendance"
  | "access";

export interface AdminModuleConfig {
  id: AdminTabId;
  label: string;
  enabled: boolean;
}

export const SITE_NAME = "FinClub";
export const SITE_TAGLINE = "Member Portal";

export const ADMIN_MODULES: AdminModuleConfig[] = [
  { id: "overview", label: "Overview", enabled: true },
  { id: "events", label: "Manage Events", enabled: true },
  { id: "quiz", label: "Manage Quizzes", enabled: true },
  { id: "news", label: "Manage News", enabled: true },
  { id: "members", label: "Members", enabled: true },
  { id: "attendance", label: "Attendance", enabled: true },
  { id: "access", label: "Access Control", enabled: true },
];
