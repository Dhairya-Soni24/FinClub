export type UserRole = "USER" | "CONTENT_ADMIN" | "SUPER_ADMIN";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url: string;
  created_at: string;
}

export type DynamicFieldType =
  | "short_text"
  | "long_text"
  | "email"
  | "phone"
  | "number"
  | "url"
  | "date"
  | "file"
  | "radio"
  | "checkbox"
  | "dropdown"
  | "section_title"
  | "description_block";

export interface FormField {
  id: string;
  type: DynamicFieldType;
  label: string;
  placeholder?: string;
  help_text?: string;
  required?: boolean;
  options?: string[];
}

export type EventStatus = "Upcoming" | "Live" | "Past";

export interface EventRecord {
  id: string;
  title: string;
  short_description: string;
  long_description: string;
  type: string;
  status: EventStatus;
  event_date: string;
  event_time: string;
  location: string;
  max_capacity: number;
  tags: string[];
  banner_url: string;
  gallery_urls: string[];
  form_fields: FormField[];
  is_published: boolean;
  created_at: string;
}

export interface EventRegistration {
  id: string;
  event_id: string;
  ticket_code: string;
  attendee_name: string;
  attendee_email: string;
  attendee_phone: string;
  custom_answers: Record<string, string | string[]>;
  qr_code_url: string;
  status: "registered" | "attended";
  checked_in_at?: string | null;
  created_at: string;
}

export interface ProjectRecord {
  id: string;
  title: string;
  category: string;
  tech_stack: string[];
  github_url: string;
  live_url: string;
  short_description: string;
  full_description: string;
  features: string[];
  cover_url: string;
  gallery_urls: string[];
  is_published: boolean;
  created_at: string;
}

export interface ResourceRecord {
  id: string;
  title: string;
  category: string;
  type: "youtube" | "link";
  url: string;
  description: string;
  thumbnail_url: string;
  is_published: boolean;
  created_at: string;
}

export interface BlogRecord {
  id: string;
  title: string;
  slug: string;
  topic: string;
  short_description: string;
  content: string;
  featured_image_url: string;
  tags: string[];
  author_name: string;
  author_role: string;
  status: "draft" | "published";
  published_at?: string | null;
  created_at: string;
}

export interface AchievementRecord {
  id: string;
  title: string;
  subtitle: string;
  date_label: string;
  description: string;
  badge_url: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export interface TeamMemberRecord {
  id: string;
  name: string;
  role: string;
  department: string;
  batch: string;
  bio: string;
  photo_url: string;
  github_url: string;
  linkedin_url: string;
  website_url: string;
  sort_order: number;
  created_at: string;
}

export interface AlumniRecord {
  id: string;
  name: string;
  role: string;
  company: string;
  batch: string;
  department: string;
  photo_url: string;
  github_url: string;
  linkedin_url: string;
  website_url: string;
  created_at: string;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "read" | "resolved";
  created_at: string;
}
