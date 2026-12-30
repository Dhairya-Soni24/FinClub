export type AdminTabId =
  | "overview"
  | "events"
  | "projects"
  | "resources"
  | "access"
  | "team"
  | "alumni"
  | "blogs"
  | "achievements"
  | "email"
  | "certificates"
  | "messages";

export interface AdminModuleConfig {
  id: AdminTabId;
  label: string;
  enabled: boolean;
  superAdminOnly?: boolean;
}

// Easy-to-edit config: toggle `enabled` or rename `label` for any website
export const SITE_NAME = "FinClub";
export const SITE_TAGLINE = "Finance Club Member Portal & CMS";

export const ADMIN_MODULES: AdminModuleConfig[] = [
  { id: "overview", label: "Overview", enabled: true },
  { id: "events", label: "Manage Events", enabled: true },
  { id: "projects", label: "Manage Projects", enabled: true },
  { id: "resources", label: "Manage Resources", enabled: true },
  { id: "access", label: "Access Control", enabled: true, superAdminOnly: true },
  { id: "team", label: "Manage Team", enabled: true },
  { id: "alumni", label: "Manage Alumni", enabled: true },
  { id: "blogs", label: "Manage Blogs", enabled: true },
  { id: "achievements", label: "Achievements", enabled: true },
  { id: "email", label: "Email Blast", enabled: true },
  { id: "certificates", label: "Certificates", enabled: true },
  { id: "messages", label: "Contact Inquiries", enabled: true },
];
