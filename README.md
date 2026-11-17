# MyOkt26

A production-oriented, secure, multi-tenant team productivity & management PWA built with **Next.js (App Router)** and **Supabase**.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript strict, Turbopack)
- **Styling:** Tailwind CSS v4 (OKLCH design tokens, no `tailwind.config`)
- **Backend/Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **UI:** shadcn/ui primitives (Radix), `lucide-react` icons, `clsx` + `tailwind-merge` + `class-variance-authority`

## Project Structure

```
src/
  app/
    (auth)/          # Public routes: /login, /register
      login/
      register/
    (app)/           # Protected routes (route group → root-level URLs)
      dashboard/     # /dashboard
      projects/      # /projects
      analytics/     # /analytics
      calendar/      # /calendar
      team/          # /team
      academics/     # /academics
      finance/       # /finance
      notifications/ # /notifications
      activity/      # /activity
      layout.tsx     # App shell (sidebar + header)
    layout.tsx       # Root layout (fonts, theme)
    page.tsx         # Redirects / → /dashboard
    globals.css      # Design system tokens
  components/
    app-shell/       # Sidebar, header, app shell
    ui/              # shadcn/ui primitives
    module-placeholder.tsx
  lib/
    navigation.ts    # Nav section definitions
    supabase/        # client.ts, server.ts, middleware.ts
    utils.ts         # cn() helper
  proxy.ts           # Session-refresh route guard (Next.js 16 "proxy" convention)
```

> **Note:** Next.js 16 renamed the `middleware` convention to `proxy`. This project uses `src/proxy.ts` (function `proxy`) instead of the deprecated `middleware.ts`.

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from your Supabase project dashboard (Project Settings → API).

3. **Run the dev server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Auth Flow

- Unauthenticated users are redirected to `/login` (with a `?next=` return path).
- `/login`, `/register`, `/forgot-password`, `/reset-password`, and `/auth/callback` are public; all other routes require a session.
- Password recovery: `/forgot-password` sends a reset link via `resetPasswordForEmail`, the email links to `/auth/callback?next=/reset-password` (which exchanges the code for a session), and `/reset-password` updates the password.
- Session refresh is handled in `src/proxy.ts` (Supabase SSR `updateSession`).

## Scripts

| Command               | Description                              |
| --------------------- | ---------------------------------------- |
| `npm run dev`         | Start dev server (Turbopack)             |
| `npm run build`       | Production build                         |
| `npm run lint`        | ESLint                                   |
| `npx tsc --noEmit`    | TypeScript type check                    |

## Phase 1 (Complete)

Foundation: scaffold, design system, Supabase clients, app shell, and route structure. See commit history for details.

## Phase 5 (Complete)

- **Notifications:** app-header bell with unread badge, mark-as-read / mark-all-as-read server actions, and a full `/notifications` history view. Tasks created/reassigned to a different assignee and comments notify the task's assignee + creator (self-notifications excluded).
- **Task checklists:** sub-task management inside the task detail drawer, plus compact progress indicators on Kanban cards.
- **Password recovery:** `/forgot-password` and `/reset-password` pages wired to Supabase's `resetPasswordForEmail` / `updateUser`, with `/auth/callback` exchanging the recovery code.
- **Matric input:** standardized `DPNS 2/2026(11)-XXXX` input on `/register` and `/settings`.

## Roadmap

- **Phase 2:** Authentication wiring (Supabase sign-up/sign-in/sign-out, profile creation, protected-route verification)
- **Phase 3+:** Data model, multi-tenancy RLS policies, feature modules, PWA offline support

