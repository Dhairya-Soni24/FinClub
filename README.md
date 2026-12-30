# FinClub — Dynamic Website & Admin Control Panel (CMS)

A dynamic, zero-hardcoding web portal and protected `/admin` CMS for **FinClub**, built with **React + TypeScript + Vite + Tailwind CSS + Lucide Icons** and backed by **Supabase (PostgreSQL + Auth + RLS)** and **Cloudinary**.

## Project Structure
```text
FinClub/
├── backend/                # Future Express/SMTP API or Supabase Edge Functions
├── frontend/               # React + TypeScript + Vite + Tailwind CSS app
│   ├── src/
│   │   ├── components/     # Shared UI, PublicLayout, DynamicFormRenderer
│   │   ├── config/         # adminModules.ts (enable/disable/rename sidebar tabs)
│   │   ├── context/        # AppContext (global DB state + auth) & ToastContext
│   │   ├── lib/            # supabase.ts, api.ts, cloudinary.ts
│   │   ├── pages/          # PublicPages, SignInPage, and admin/ CMS tabs
│   │   └── types/          # TypeScript interfaces for all CMS tables
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── public/
│   └── logo.png            # Shared static assets (served via Vite publicDir)
├── supabase/
│   └── schema.sql          # Full PostgreSQL schema (10 tables) + JSONB + RLS
├── .gitignore
└── README.md
```

## Key Features
- **Zero-hardcoding public site:** `Home`, `Events`, `Projects`, `Resources`, `Blogs`, `Team`, `Achievements`, `Alumni`, and `Contact` all read live from the shared `AppContext`.
- **Protected `/admin` CMS:** Role-based access (`USER`, `CONTENT_ADMIN`, `SUPER_ADMIN`), persistent active tab in `localStorage`, mobile drawer navigation, and modular sidebar config (`frontend/src/config/adminModules.ts`).
- **Dynamic Event Form Builder & QR Check-in:** Inline 13-field form builder stored as `form_fields` JSONB, dynamic public registration saving `custom_answers` JSONB + generating QR tickets, searchable check-in list, camera QR scanner (`html5-qrcode`), and CSV export.
- **CMS Modules:** Overview analytics, Projects, Resources, Blogs (slug + live preview), Achievements (`sort_order`), Team, Alumni, Contact Inquiries, Access Control (`SUPER_ADMIN` only), Email Blast (HTML templates + preview + BCC batching), and Certificates Generator (templates, color picker, single & bulk PNG via `html2canvas`).

## Setup & Run Locally
1. Copy `frontend/.env.example` to `frontend/.env` and add your Supabase (and optional Cloudinary) credentials.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in **Supabase Dashboard → SQL Editor**. (Update the `SUPER_ADMIN` email inside `handle_new_user()` first.)
3. Start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   > **Note:** Even before adding Supabase credentials, the app runs smoothly in **Local Browser DB Mode** (using `localStorage`) with quick role-login buttons on `/signin` so you can test every CMS feature immediately.
