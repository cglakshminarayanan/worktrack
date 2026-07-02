# WorkTrack

Multi-tenant attendance, activity tracking, client management, and leave/WFH
administration. Built with Next.js (App Router) + TypeScript + Tailwind CSS,
backed by Supabase (Postgres, Auth, Storage).

## Phase 2 — Auth & shell

- Landing page (light/dark mode, employer/employee entry points)
- Employer registration (org setup, logo upload, cutoff times) → `register_organization` RPC
- Employer login: password → email OTP (two-step)
- Employee first-time activation: email → OTP → set password → `claim_employee_profile` RPC
- Employee normal login: password → email OTP
- Forgot password (shared component, OTP-verified reset) for both portals
- Employer dashboard shell: collapsible sidebar (Manage / Master Data / Delete Account),
  multiple menu groups can stay expanded simultaneously, header with org logo + profile menu
  (Organization Settings above Sign Out), notifications bell, dark mode toggle
- Employee dashboard shell: sidebar (Attendance / Activity / Logs)
- Toast notification system (closable, auto-dismiss)
- Full design system: Tailwind tokens, light/dark CSS variables, Manrope/Inter/JetBrains Mono type stack
- Permanent credit footer with linked attribution, on every screen

## Phase 3 — Manage & Organization Settings

- **Manage > Employees**: roster table (active, invited, and removed states), Add Employee
  (auto-generates `ORGCODE-EMP00N` codes, creates a `pending_employees` invite row), Edit,
  Remove. Removing an *activated* employee soft-deletes (`is_active=false`), preserving all
  historical attendance/activity/audit records per spec; removing an unclaimed invite deletes
  it outright. All actions gated by the `add_employee` / `modify_employee` / `remove_employee`
  permissions.
- **Manage > Leave/WFH/Manual Requests**: Pending / Approved / Rejected tabs, review modal with
  a **mandatory** note on approve or reject. Approving a WFH or Leave request auto-updates the
  employee's `attendance` row (WFH → Present, Leave → Absent, both remain visible in request
  history); approving a Manual correction marks Present using the submitted location. Every
  decision creates an in-app notification for the employee. Gated by `grant_leave_wfh`.
- **Manage > Authorize**: employee dropdown, checkbox grid over the full permission catalog
  (org settings, add/modify/remove employee, grant leave/WFH, retain activity >90 days, verify
  attendance/activity), plus a read-only "always granted" panel showing the four permanent
  client permissions every employee has from day one. Saves as an insert/delete diff against
  `employee_permissions` and notifies the employee.
- **Organization Settings** (from the profile menu, shared across both portals): edit name,
  logo, address, and both attendance cut-off times. Gated by the `org_settings` permission —
  employees without it see a clear "ask your administrator" state instead of the form.
- **My Profile** (from the profile menu, shared across both portals): read-only identity card —
  name, email, role, designation, employee ID, active/inactive status.

## Phase 4 — Master Data

- **Master Data > Employee List**: view-only roster (all employees, active and removed),
  Excel export.
- **Master Data > Employee Activity**: four views — By Employee, By Date, Missed Submissions
  (employees with zero activity logged on a chosen date), and Retained (activities marked to
  survive the 90-day purge). Employers/authorized users with `retain_activity` can toggle
  retention per row directly from the table. All views export to Excel. Gated by
  `verify_activity`.
- **Master Data > Attendance Sheet**: Monthly view (present/absent day counts per employee)
  and Date-wise view (per-employee first/second half status, captured timestamp, and a Map
  link built from the stored GPS coordinates for each half). Both export to Excel. Gated by
  `verify_attendance`.

## Phase 5 — Employee Attendance & Activity

- **Attendance**: live cutoff-window logic per half (pending → open → expired), driven by the
  employee's own override cutoffs if set, else the org defaults. Marking present requires
  browser geolocation — denied/unavailable location blocks the action with a clear message.
  Once a half's window closes with nothing recorded, the page lazily upserts it to Absent
  (approximated client-side, since there's no serverless cron in this stack — a real
  production deploy would move this to a scheduled Edge Function). Only today can be marked.
- **Activity > New Activity**: date (≤90 days back), heading (existing dropdown or inline
  "new heading" — reusable org-wide once created), client (dropdown + inline Add Client modal,
  visible org-wide once created), summary, and hours/minutes time entry.
- **Activity > Existing Activity**: pick a heading already in use, log more time against it
  with date/time/summary — no client field, matching spec.
- **Logs > Activities**: employee's own entries grouped by heading with per-heading totals
  (HH:MM); a Delete mode with checkboxes for multi-select removal. Retained/archived
  activities are excluded from this view, per spec.
- **Logs > Attendance**: Weekly/Monthly/Quarterly/Yearly present/absent summary, a New
  Request flow (Leave, WFH, or Manual Correction — manual requires a reason and supports GPS
  capture for the approximate location), and a history table showing status and the
  employer's review note.
- **Logs > Client**: full client CRUD, available to every employee by default (the four
  client permissions are permanent per spec) — list, add, edit, soft-delete (preserves
  historical activity references).

## Phase 6 — Notifications, Audit Trail, Delete Account

- **Notifications**: the header bell is now a live dropdown — unread badge count, mark
  individual or all as read, relative timestamps. Every approval/rejection, authorization
  change, and correction decision from earlier phases already writes into `notifications`;
  this phase makes that data visible.
- **Master Data > Audit Trail**: org-wide, filterable log of every tracked change (clients,
  employee records, organization settings, permissions, attendance corrections), each row
  showing who made the change and when — powered by the audit triggers installed in Phase 1.
- **Delete Account**: three-step flow — type-to-confirm warning, email OTP verification, then
  permanent deletion via a new `delete_organization` Postgres RPC. That RPC removes the
  organization row (which cascades to every table scoped by `org_id` — profiles, permissions,
  clients, activities, attendance, requests, notifications, audit log) **and** deletes the
  underlying `auth.users` rows for every member, so removed accounts can't sign in again, not
  just lose their profile. Gated by the `org_settings` permission, exactly as the Authorize
  matrix specifies ("Change Organization Settings, including deletion").

### A note on two things that need real infrastructure to be fully correct

- **Attendance auto-absent** (Phase 5) currently fires client-side, the next time an
  employee's attendance page happens to load after their window closes. A production
  deployment should move this to a scheduled Supabase Edge Function so it fires reliably even
  if nobody opens the app that day.
- **Uploaded file deletion**: `delete_organization` removes all database rows and revokes
  every member's ability to sign in, but doesn't reach into Storage to remove the org's
  uploaded logo file — Storage objects aren't governed by Postgres foreign keys, so that
  cleanup would need a small Edge Function (or a call from the client immediately before the
  RPC) that lists and deletes everything under the org's logo path.

Both are flagged here rather than silently glossed over — they're the two places this
prototype's "run entirely on Postgres + client code, no custom backend" constraint shows.

All core spec functionality is now implemented end to end.


## 1. Local setup

```bash
npm install
cp .env.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

## 2. Required Supabase Auth setting (important)

Registration and first-time employee activation both call an RPC immediately
after `supabase.auth.signUp()` / `verifyOtp()`, which requires an active
session right away. In **Supabase Dashboard → Authentication → Providers →
Email**, turn **OFF "Confirm email"**. Identity verification in this app is
instead handled by the app's own OTP step (as specified), so Supabase's
built-in email-confirmation gate would only get in the way.

Also under **Authentication → Emails**, you can customize the OTP email
template (subject/body) to match your branding.

## 3. Deploying to Netlify

**Environment variables must be set in Netlify itself — `.env.local` is gitignored and never
reaches Netlify.** Go to **Site configuration → Environment variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

   Do this *before* your first deploy. If you deployed first and added them after, trigger a
   fresh deploy with **Deploys → Trigger deploy → Clear cache and deploy site** — a plain
   redeploy can reuse a stale build that still doesn't have them.

1. Push this repo to GitHub/GitLab/Bitbucket.
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
3. Netlify auto-detects Next.js via the official Next.js Runtime — no extra
   config needed, but you can add a `netlify.toml`:

   ```toml
   [build]
     command = "npm run build"
     publish = ".next"

   [[plugins]]
     package = "@netlify/plugin-nextjs"
   ```

4. Deploy. Middleware (session refresh, dashboard route protection) runs fine
   on Netlify's Next.js runtime (Edge Functions under the hood).

Every route under `/employer` and `/employee` is forced to render dynamically (see
`src/app/employer/layout.tsx` / `src/app/employee/layout.tsx`) rather than being statically
prerendered at build time — these pages all depend on the live Supabase session, so static
generation was never correct for them and would fail (or silently serve stale data) even with
valid credentials.

## 4. Supabase project

- Project ref: `tujuysgwbwapiiipwakc`
- Region: `ap-south-1`
- Schema: 11 tables, full RLS, audit triggers, storage bucket `org-logos`,
  daily `pg_cron` job purging activities older than 90 days (unless retained).
