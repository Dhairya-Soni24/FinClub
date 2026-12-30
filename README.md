# FinClub — Finance Club Member Portal

Web portal for the Finance Club built with plain **HTML, CSS, JavaScript**, and **Supabase** (Authentication + PostgreSQL + Row Level Security).

## Features
- **Authentication:** Email/Password and Google OAuth via Supabase Auth
- **Members (Admin):** Create member accounts, view, and remove members
- **Events:** Upcoming & past events with summaries, create/edit/delete for admins
- **Announcements:** Club updates categorized by tag
- **Forum:** Member discussions with tags and likes
- **Quizzes:** Interactive multiple-choice quizzes with create/edit/delete for admins
- **Attendance (Admin):** Track event attendance and view summaries

## Project Structure
```text
FinClub/
├── backend/                # Future backend services / edge functions
├── frontend/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── app.js          # UI logic & page rendering
│   │   └── supabase.js     # Supabase client & CRUD helpers
│   └── index.html          # Main application entry point
├── public/
│   └── logo.png            # Static assets
├── supabase/
│   └── schema.sql          # Database tables & RLS policies
├── .gitignore
└── README.md
```

## Supabase Setup
1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor → New query**, paste [`supabase/schema.sql`](supabase/schema.sql), update the email inside `is_admin()` to match your admin email, and run it.
3. Update `ADMIN_EMAIL` in `frontend/js/app.js` to the same admin email.
4. Copy your **Project URL** and **anon public key** from **Project Settings → API** into `frontend/js/supabase.js`.
5. *(Optional)* Enable Google OAuth under **Authentication → Providers** and add your local/production URL under **Authentication → URL Configuration**.

## Run Locally
Serve the repository root with any static server, then open `/frontend/` in your browser:

```bash
python -m http.server 8000
```

Visit: `http://localhost:8000/frontend/`
