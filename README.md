# Looper Tasks (v4)

Internal task manager for Looper Agency: React 18 + Vite + Supabase.
**Clients → Tasks → (forwarded to) Ad campaigns.** Briefs no longer exist: the brief is the task's *Brief* field.

## What's in it
- **Tasks**: one record type. Table, board, saved views. Each task belongs to a client; its brief, notes, files/links, bounces and comments all live on the task.
- **Forward to ad campaign**: in a task, pick one of that client's campaigns and press *Forward*. The task moves to the "forward stage" (default *Delivered*) and shows up under **Ready to post** in the campaign, with brief, notes, files, revision history and comments.
- **Inbox**: per-person notifications for `@username` mentions in comments, new assignments, comments on your tasks, bounces and forwards. Notifications appear **only** in the Inbox (plus an unread badge); nothing is emailed.
- **Department boards**: sidebar → *Department boards* → Design / Production / DM / Copy… (one entry per department option). Each is a board of just that department's tasks.
- **Reports** (monthly / yearly): delivered, posts, videos, internal and client bounces, "right first time", by client / type / department / person, day or month chart, CSV export. Visible to roles with the *Can open Reports* flag (Delivery Manager by default) and to developers.
- **Customize** (developer only): options and colours, **Team** (people, roles, @usernames, logins), properties, workspace settings (sign-in switch, forward stage, bounce stage).

## Setup (in this order)
1. Supabase → SQL Editor, run: `supabase/01_schema.sql` → `02_defaults.sql` → `03_test_data.sql`.
   Last query of 03 should return **11 / 16 / 23 / 87** (people / clients / campaigns / tasks).
   ⚠ `01_schema.sql` **deletes all app data** (tasks, clients, comments, notifications…) before recreating it. It never touches `auth.users`. Don't re-run it on real data. Skip `03` for a clean start.
2. `.env`: copy `.env.example`, paste your anon public key (the URL is prefilled).
3. `npm install`, then `npm run dev`.
4. Developer password (once):

       update auth.users
       set encrypted_password = crypt('NewPassword', gen_salt('bf')),
           email_confirmed_at = coalesce(email_confirmed_at, now())
       where email = 'ekagamsakhurdia0325@gmail.com';

   Sidebar → *Sign in* → **Customize** appears.
5. Supabase → Authentication → Providers → Email → turn **off "Confirm email"** so logins you create in the Team tab work immediately (otherwise each person must click a confirmation link first).

## Accounts and roles
- Each person is a row in **Customize → Team**: name, **email**, **@username**, role, department, active.
- **Create login** in that row sets a password for their email (shown once, send it privately). They can use *Forgot password?* later. The account is matched to the person **by email**, so keep the email identical.
- Roles are an option list (**Customize → Options → Team roles**): Delivery Manager, Account Manager, Designer, Motion Designer, Production, Copywriter, Advertiser. Add your own. The flag **Can open Reports** on a role decides who sees Reports.
- Inactive people stop receiving notifications and vanish from pickers; their history stays.

## Test mode vs required sign-in
- **Default = open test mode**: no login needed, anyone can read and edit; a *Viewing as* picker in the sidebar chooses who you are (drives Inbox and "My tasks").
- **Customize → Workspace → Access → Require sign-in** closes it: only signed-in, active team members can read or write anything; *Viewing as* disappears, because you are whoever you signed in as. Turn it on once everybody has a login. A signed-in email that isn't on the team list gets a "No access yet" page.

## What is enforced where
| Rule | Where |
|---|---|
| Who can read/write data when sign-in is required (active team member only) | **Database** (RLS) |
| Only developers change options, views, properties, settings, team list when sign-in is required | **Database** (RLS) |
| Notifications: you only read/mark your own; they can only be created by database triggers | **Database** |
| Delivery date stamping, forward date, "campaign must belong to the task's client" | **Database** (triggers) |
| Who sees Reports, Customize, department boards | **Screen only** |
| "Viewing as" in test mode | **Screen only** (it's a picker) |

So an Advertiser or Designer can't *see* the Reports page, but the database does not stop a technically skilled team member from querying task data directly: every signed-in team member can read all tasks. If you need hard per-role limits (e.g. reports data only for the Delivery Manager), that needs extra policies; ask.

## Details worth knowing
- A task counts as **delivered** when it enters a stage flagged *Counts as delivered* (Delivered, Archive by default). The date is stamped once (`delivered_at`) and never cleared, so re-opening a task doesn't erase last month's report. It's editable on the task if it was stamped wrong.
- Reports count **bounces on the day they were logged** and deliveries on `delivered_at` (viewer's local day).
- Mentions: type `@` in a comment, pick a person (↑ ↓ Enter). Usernames come from the first name (`nino`, `mariam.j`) and can be edited in Team.
- Renaming or deleting an option (stage, department…) updates tasks automatically, including the bounce/forward stage settings.
- `npm run gen:defaults` regenerates `02_defaults.sql` from `src/config/`; `npm run gen:testdata` regenerates `03_test_data.sql`; `npm test` runs the filter and report tests.
