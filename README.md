# JobTrackr — Kanban-Based Job Application Tracker

A full-stack, production-ready job application tracker built with React and Supabase. Visualize your entire job search pipeline on a drag-and-drop Kanban board, track activity timelines, manage CVs, and stay on top of follow-ups — all in one place.

---

## Screenshots

### Login / Registration
![Login Page](public/screenshots/login.png)

### Kanban Board — Light Mode
![Kanban Board Light](public/screenshots/board-light.png)

### Kanban Board — Dark Mode
![Kanban Board Dark](public/screenshots/board-dark.png)

### Application Drawer
![Application Drawer](public/screenshots/drawer.png)

### Search
![Search](public/screenshots/search.png)

### Settings — Profile Tab
![Settings Profile](public/screenshots/settings-profile.png)

### Settings — Appearance Tab
![Settings Appearance](public/screenshots/settings-appearance.png)

### Settings — CVs Tab
![Settings CVs](public/screenshots/settings-cvs.png)

### Settings — Notifications Tab
![Settings Notifications](public/screenshots/settings-notifications.png)

### Mobile View
![Mobile](public/screenshots/mobile.png)

### Social FAB Expanded
![Social FAB](public/screenshots/social-fab.png)

---

> **Add screenshots:** Create a `public/screenshots/` folder and add images with these exact filenames:
>
> | Filename | What to capture |
> |---|---|
> | `login.png` | Login / sign-up page |
> | `board-light.png` | Full Kanban board in light mode with cards |
> | `board-dark.png` | Full Kanban board in dark mode |
> | `drawer.png` | Application detail drawer open |
> | `search.png` | Search dropdown showing results |
> | `settings-profile.png` | Settings → Profile tab |
> | `settings-appearance.png` | Settings → Appearance tab |
> | `settings-cvs.png` | Settings → CVs tab |
> | `settings-notifications.png` | Settings → Notifications tab |
> | `mobile.png` | Mobile view of the board |
> | `social-fab.png` | Social FAB expanded with all buttons visible |

---

## Features

- **Kanban Board** — Five pipeline stages: Saved → Applied → Interview → Offer → Rejected
- **Drag & Drop** — Reorder and move cards between columns with smooth animations
- **Application Drawer** — Full detail view with notes, activity timeline, quick status change, edit & delete
- **Activity Timeline** — Auto-logs every status change with timestamps
- **Smart Search** — Real-time search across all applications from any page, with keyboard navigation and dropdown results
- **Follow-up Notifications** — Bell icon surfaces overdue follow-up dates sorted by urgency
- **Stats Bar** — Live counts for total applications, response rate, interview rate, and active pipeline
- **Filter Bar** — Filter the board by status with visual column greying
- **Settings**
  - Profile: avatar upload (Cloudinary), full name, phone number
  - Account: change password, danger zone (delete apps / delete account)
  - Appearance: Light / Dark / System theme, board density (Compact / Comfortable / Spacious), show/hide salary on cards
  - CVs: upload and manage multiple CV files (Supabase Storage)
  - Notifications: follow-up and weekly digest preference toggles (persisted to database)
  - Data: export all applications as CSV or JSON
- **Auth**
  - Email + password sign-in and sign-up
  - Passwordless OTP sign-in (8-digit code sent to email)
  - Forgot password / reset password flow
  - Email verification on sign-up
  - Detailed registration with avatar upload and phone number
- **Dark Mode** — System-aware with manual override, persisted to localStorage
- **Mobile Responsive** — Full mobile layout with collapsible search, responsive settings, mobile-optimized drawer
- **Social FAB** — Animated floating action button linking to Patreon, GitHub, LinkedIn, Email, Hire Me, and Resume
- **Multi-account safe** — Switching accounts clears all cached query and store data instantly — no page refresh needed

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8 |
| Styling | Tailwind CSS v4 |
| Global State | Zustand v5 |
| Server State / Caching | TanStack React Query v5 |
| Backend / Database | Supabase (Postgres + Auth + Storage + RLS) |
| Drag & Drop | @dnd-kit/core, @dnd-kit/sortable |
| Forms | React Hook Form v7 |
| Image Uploads | Cloudinary (unsigned preset) |
| Routing | React Router DOM v7 |
| Date Utilities | date-fns v4 |
| Toast Notifications | react-hot-toast |

---

## Project Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── LoginPage.jsx             # Sign-in, sign-up, OTP, forgot password
│   │   ├── OTPInput.jsx              # 8-box OTP input with keyboard navigation
│   │   ├── EmailVerificationScreen.jsx
│   │   └── ForgotPasswordModal.jsx
│   ├── board/
│   │   ├── KanbanBoard.jsx           # DnD context and board layout
│   │   ├── KanbanColumn.jsx          # Column with sortable card list
│   │   ├── ApplicationCard.jsx       # Draggable card (density + salary aware)
│   │   ├── AddCardButton.jsx
│   │   └── EmptyColumn.jsx
│   ├── drawer/
│   │   ├── ApplicationDrawer.jsx     # Slide-in detail panel
│   │   ├── DrawerNotes.jsx           # Inline editable notes
│   │   └── DrawerTimeline.jsx        # Status change history
│   ├── layout/
│   │   ├── Header.jsx                # Search, notifications bell, user menu
│   │   └── StatsBar.jsx              # Pipeline stats overview
│   ├── modals/
│   │   ├── ApplicationModal.jsx      # Add / edit application form
│   │   └── DeleteConfirm.jsx         # Custom delete confirmation modal
│   └── shared/
│       ├── SearchBar.jsx             # Global search with keyboard-navigable dropdown
│       ├── FilterBar.jsx             # Status filter pills
│       ├── NotificationPanel.jsx     # Overdue follow-up alerts
│       ├── AvatarUpload.jsx          # Cloudinary avatar uploader
│       ├── SocialFAB.jsx             # Animated floating social/contact menu
│       ├── StatusBadge.jsx
│       ├── ThemeSwitcher.jsx
│       └── LoadingSpinner.jsx
├── hooks/
│   ├── useAuth.js                    # Supabase auth (sign-in, sign-up, OTP, reset)
│   ├── useApplications.js            # CRUD mutations + drag-drop + activity log
│   ├── useProfile.js                 # Profile fetch and update
│   ├── useCVs.js                     # CV upload and delete
│   ├── useTheme.js                   # Dark/light/system theme logic
│   └── useDebounce.js
├── pages/
│   ├── SettingsPage.jsx              # 6-tab settings page
│   ├── ResetPasswordPage.jsx         # Password reset via email link
│   ├── TermsPage.jsx
│   └── PrivacyPage.jsx
├── store/
│   └── useAppStore.js                # Zustand store (apps, drawer, modal, density, salary)
├── lib/
│   ├── supabase.js                   # Supabase client initialisation
│   └── columns.js                    # Column definitions and colors
└── utils/
    ├── cloudinary.js                 # Upload helper and optimised URL builder
    └── exportCsv.js                  # CSV / JSON export utilities
```

---

## Database Schema

Run the following SQL in your Supabase project's **SQL Editor**:

```sql
-- Profiles
create table if not exists profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text,
  full_name text,
  phone text,
  avatar_url text,
  notify_followup boolean default false,
  notify_weekly boolean default false,
  updated_at timestamptz default now()
);

alter table profiles enable row level security;
create policy "Users manage own profile"
  on profiles for all using (auth.uid() = id) with check (auth.uid() = id);

-- Applications
create table if not exists applications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  company text not null,
  role text not null,
  status text not null default 'saved',
  location text,
  salary_min numeric,
  salary_max numeric,
  job_url text,
  contact_name text,
  notes text,
  applied_date date,
  follow_up_date date,
  position numeric default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table applications enable row level security;
create policy "Users manage own applications"
  on applications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Activity log
create table if not exists activity_log (
  id uuid default gen_random_uuid() primary key,
  application_id uuid references applications(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  from_status text,
  to_status text,
  created_at timestamptz default now()
);

alter table activity_log enable row level security;
create policy "Users manage own activity"
  on activity_log for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- CVs
create table if not exists user_cvs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  file_url text not null,
  file_size bigint,
  created_at timestamptz default now()
);

alter table user_cvs enable row level security;
create policy "Users manage own CVs"
  on user_cvs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

If upgrading an existing `profiles` table, add the notification columns:

```sql
alter table profiles add column if not exists notify_followup boolean default false;
alter table profiles add column if not exists notify_weekly boolean default false;
```

After running any schema changes, go to **Supabase → API settings** and click **Reload schema cache** to avoid `PGRST204` errors.

---

## Getting Started

### Prerequisites

- Node.js 18 or later
- A [Supabase](https://supabase.com) project (free tier works)
- A [Cloudinary](https://cloudinary.com) account (free tier works)

### 1. Clone the repository

```bash
git clone https://github.com/fastcode746/JobTrackr-Kanban-based-job-application-tracker.git
cd JobTrackr-Kanban-based-job-application-tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root with the following content:

```env
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Cloudinary
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset

# Social / Contact links
VITE_PATREON_URL=https://patreon.com/your_username
VITE_GITHUB_URL=https://github.com/your_username
VITE_LINKEDIN_URL=https://linkedin.com/in/your_username
VITE_CONTACT_EMAIL=your@email.com
VITE_HIRE_URL=https://your-portfolio.com/contact
VITE_RESUME_URL=/resume.pdf
```

### 4. Set up the database

Copy the SQL from the [Database Schema](#database-schema) section and run it in **Supabase → SQL Editor**.

### 5. Configure Supabase Auth

In your Supabase dashboard:

1. **Authentication → URL Configuration → Site URL**: set to `http://localhost:5173` for local development
2. **Authentication → Email Templates → Magic Link**: replace the email body to use `{{ .Token }}` so an 8-digit code is emailed instead of a clickable link:

```html
<p>Your JobTrackr sign-in code:</p>
<h2>{{ .Token }}</h2>
<p>This code expires in 10 minutes.</p>
```

### 6. Set up Cloudinary

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. Go to **Settings → Upload → Upload presets**
3. Click **Add upload preset**, set signing mode to **Unsigned**, save
4. Copy the preset name into `VITE_CLOUDINARY_UPLOAD_PRESET`

### 7. Add your resume (optional)

Place your PDF at:

```
public/resume.pdf
```

Vite serves everything in `public/` at the root path, so `/resume.pdf` will work automatically.

### 8. Run the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 9. Build for production

```bash
npm run build
```

The output goes to the `dist/` folder.

---

## Deployment

### Vercel (recommended)

1. Push the repository to GitHub
2. Import the project at [vercel.com/new](https://vercel.com/new)
3. Add all environment variables from your `.env` in **Project Settings → Environment Variables**
4. Click **Deploy** — Vercel auto-detects Vite

### Netlify

1. Connect your GitHub repo at [app.netlify.com](https://app.netlify.com)
2. **Build command:** `npm run build`
3. **Publish directory:** `dist`
4. Add environment variables in **Site configuration → Environment variables**
5. Create `public/_redirects` for SPA routing:
   ```
   /*  /index.html  200
   ```

### After deploying — update Supabase

In **Supabase → Authentication → URL Configuration**:
- **Site URL**: your production domain (e.g. `https://jobtrackr.vercel.app`)
- **Redirect URLs**: add `https://your-domain.com/reset-password`

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Yes | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Supabase public/anon key |
| `VITE_CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Yes | Cloudinary unsigned upload preset |
| `VITE_PATREON_URL` | No | Your Patreon page URL |
| `VITE_GITHUB_URL` | No | Your GitHub profile URL |
| `VITE_LINKEDIN_URL` | No | Your LinkedIn profile URL |
| `VITE_CONTACT_EMAIL` | No | Contact email address |
| `VITE_HIRE_URL` | No | Hire / contact page URL |
| `VITE_RESUME_URL` | No | Resume path — `/resume.pdf` if file is in `public/` |

---

## License

MIT — free to use, modify, and distribute.

---

## Author

Built by **Zargham Abbas**

[Portfolio](https://zarghamabbas-portfolio.vercel.app) · [GitHub](https://github.com/fastcode746) · [LinkedIn](https://www.linkedin.com/in/zargham-abbas-dev)
