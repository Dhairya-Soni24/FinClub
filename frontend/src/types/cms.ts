export type UserRole = "USER" | "ADMIN";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface MemberRecord {
  id: string;
  name: string;
  year: string;
  role: string;
  email: string;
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
  start_time?: string;
  end_time?: string;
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

export interface AttendanceRecord {
  id: string;
  event_id: string;
  event_title: string;
  date: string;
  present_ids: string[];
  updated_at?: string;
}

export interface QuizQuestion {
  q: string;
  a: string;
  b: string;
  c: string;
  d: string;
  correct: "a" | "b" | "c" | "d";
}

export interface QuizRecord {
  id: string;
  title: string;
  topic: string;
  questions: QuizQuestion[];
  is_published: boolean;
  created_at: string;
}

export interface ForumPostRecord {
  id: string;
  author: string;
  tag: string;
  body: string;
  date_label: string;
  likes: number;
  created_at: string;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  category: string;
  body: string;
  date_label: string;
  is_published: boolean;
  created_at: string;
}

export type MarketNewsCategory =
  | "India"
  | "Global"
  | "Markets"
  | "Macro"
  | "Startups"
  | "Crypto";

export interface MarketNewsRecord {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  category: MarketNewsCategory;
  image_url: string;
  published_at: string;
  pinned: boolean;
  takeaway: string;
  created_at: string;
}
