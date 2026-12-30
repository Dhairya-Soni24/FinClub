# FinClub — Finance Club Member Portal & Admin Panel

Simple, dynamic web portal for **FinClub** built with **React + TypeScript + Vite + Tailwind CSS + Lucide Icons** and backed by **Supabase (PostgreSQL + Auth + RLS)**.

## Roles (2 Roles Only)
- **`ADMIN`** — Full access to `/admin` (manage Events + dynamic forms + QR check-in, Quizzes, News, and User Access Control).
- **`USER`** — View & participate only (browse Events & register for QR tickets, play Quizzes, read News).

## Pages
- **Public Website:** `Home`, `Events`, `Quiz`, `News`, `Sign In`
- **Protected `/admin` Panel:** `Overview`, `Manage Events`, `Manage Quizzes`, `Manage News`, `Access Control`

## Project Structure
```text
FinClub/
├── backend/                # Future backend services / edge functions
├── frontend/               # React + TypeScript + Vite + Tailwind CSS app
│   ├── src/
│   │   ├── components/     # PublicLayout, DynamicFormRenderer, UI helpers
│   │   ├── config/         # adminModules.ts
│   │   ├── context/        # AppContext & ToastContext
│   │   ├── lib/            # supabase.ts, api.ts, cloudinary.ts
│   │   ├── pages/          # PublicPages, SignInPage, admin/
│   │   └── types/          # TypeScript types
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── public/
│   └── logo.png
├── supabase/
│   └── schema.sql          # Tables: profiles, events, event_registrations, quizzes, announcements
├── .gitignore
└── README.md
```

## Setup & Run Locally
1. Copy `frontend/.env.example` to `frontend/.env` and add your Supabase credentials.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in **Supabase Dashboard → SQL Editor**. (Update the `ADMIN` email inside `handle_new_user()` first.)
3. Start the dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   > Without `.env` credentials, the app runs in **Local Browser DB Mode** (`localStorage`) with quick **`ADMIN`** and **`USER`** login buttons on `/signin`.
