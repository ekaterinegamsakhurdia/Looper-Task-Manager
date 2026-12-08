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

## Look & feel (v4.3)

Light and dark themes, self-hosted fonts and a token-based stylesheet. People switch theme with the three-way toggle in the sidebar (Light / Match system / Dark); the choice is remembered per device. Developers can see every token in **Customize → Style guide**. How it is built and the rules for future changes: see [`DESIGN.md`](DESIGN.md).

## Setup (in this order)
1. Supabase → SQL Editor. **Clean install for real use: run `supabase/00_fresh_install.sql` once** (schema + options, no test data, sign-in already required). For a test playground instead: `01_schema.sql` → `02_defaults.sql` → `03_test_data.sql`. Already have a v4 database? Run just `06_invites.sql` (keeps your data and logins).
   Last query of 03 should return **11 / 16 / 23 / 87** (people / clients / campaigns / tasks). Skip 03 for real use.
   ⚠ `01_schema.sql` **deletes all app data** (tasks, clients, comments, notifications…) before recreating it. It never touches `auth.users`. Don't re-run it on real data. Skip `03` for a clean start.
2. `.env`: copy `.env.example`, paste your anon public key (the URL is prefilled).
3. `npm install`, then `npm run dev`.
4. Developer password (once):

       update auth.users
       set encrypted_password = crypt('NewPassword', gen_salt('bf')),
           email_confirmed_at = coalesce(email_confirmed_at, now())
       where email = 'ekagamsakhurdia0325@gmail.com';

   Sidebar → *Sign in* → **Customize** appears.
5. Supabase → Authentication → Providers → Email → turn **off "Confirm email"** so people are signed in right after using their link (otherwise each person must also click a confirmation email; Supabase's built-in mailer only sends a few per hour). The invitation link already proves the right person was invited.

## Accounts, invitations and roles
- Each person is a row in **Customize → Team**: name, **email**, **@username**, role, department, active.
- **Nobody can register on their own.** In Team, press **Invite** on a person (or *Add & get link* when adding one). You get a registration link (`https://your-site/?invite=…`) with *Copy link* and *Write email* buttons. The person opens it, sees their name, chooses their own password and is signed in. The link works once, for that email only, for 14 days; *Make a new link* replaces it. The database enforces this: Supabase refuses to create any login that doesn't carry a valid invitation for that exact email, so strangers (and people who merely know a colleague's email) cannot pre-register.
- Prefer to choose the password yourself? In the same dialog: *Or set a temporary password for them instead*.
- **Reset password** (registered people) sends Supabase's reset email. *Forgot password?* on the login page does the same.
- **Remove** (bin icon, click twice) deletes a person for good: their tasks stay (unassigned), their comments stay without an author, their inbox is deleted. Their Supabase login is not deleted, but without a team entry it can see nothing. To keep their history *and* stop notifications, switch them to **Inactive** instead.
- **Developers** (Customize → Workspace → Developer accounts) can change everything: options, properties, team, settings, and all data. Add a developer's email there; they still register through an invitation like everybody else.
- Roles are an option list (**Customize → Options → Team roles**): Delivery Manager, Account Manager, Designer, Motion Designer, Production, Copywriter, Advertiser. Add your own. The flag **Can open Reports** on a role decides who sees Reports.
- Inactive people stop receiving notifications and vanish from pickers; their history stays.
- Because of the invitation gate, **Supabase Dashboard → Authentication → Add user / Invite user is blocked on purpose**. Invite people from the Team tab. If your *developer* login doesn't exist yet: run `insert into workspace_settings(key,value) values ('allow_developer_signup','true'::jsonb) on conflict (key) do update set value='true'::jsonb;`, create it once from the Dashboard (Authentication → Add user), then run the same statement with `'false'`.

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
| Nobody can create a login without a developer's invitation for that exact email | **Database** (trigger on sign-up) |
| Only developers create invitations / remove people; invitation tokens are readable by developers only | **Database** |
| Who sees Reports, Customize, department boards | **Screen only** |
| "Viewing as" in test mode | **Screen only** (it's a picker) |

So an Advertiser or Designer can't *see* the Reports page, but the database does not stop a technically skilled team member from querying task data directly: every signed-in team member can read all tasks. If you need hard per-role limits (e.g. reports data only for the Delivery Manager), that needs extra policies; ask.

## Details worth knowing
- A task counts as **delivered** when it enters a stage flagged *Counts as delivered* (Delivered, Archive by default). The date is stamped once (`delivered_at`) and never cleared, so re-opening a task doesn't erase last month's report. It's editable on the task if it was stamped wrong.
- Reports count **bounces on the day they were logged** and deliveries on `delivered_at` (viewer's local day).
- Mentions: type `@` in a comment, pick a person (↑ ↓ Enter). Usernames come from the first name (`nino`, `mariam.j`) and can be edited in Team.
- Renaming or deleting an option (stage, department…) updates tasks automatically, including the bounce/forward stage settings.
- `npm run gen:defaults` regenerates `02_defaults.sql` from `src/config/`; `npm run gen:testdata` regenerates `03_test_data.sql`; `npm test` runs the filter and report tests.

## Hosting on Render (free static site)
The app is a static site; Supabase is the backend. No server settings or URL rewrites are needed.
1. Push this project to your GitHub repo (replace the old files).
2. Render dashboard → **New → Static Site** → connect the repo, then set:
   - Build command: `npm install && npm run build`
   - Publish directory: `dist`
   - Environment: `VITE_SUPABASE_URL` = `https://kxbuadpowglhpfeohgtj.supabase.co` and `VITE_SUPABASE_ANON_KEY` = your anon/public key
   (Or **New → Blueprint**: `render.yaml` fills this in; you only paste the key.)
3. Deploy. If you change an environment variable later, press *Manual Deploy → Clear build cache & deploy*, because these values are baked in at build time.
4. **Supabase → Authentication → URL Configuration**: set *Site URL* to your `https://….onrender.com` address and add it under *Redirect URLs*. Without this, "Forgot password?" emails link to the wrong place.
5. The anon key is meant to be public. Never paste the `service_role` key anywhere.
6. Until **Require sign-in** is on, anyone with the URL can edit everything. Turn it on before sharing the link.

## Going live with real people
1. Run `supabase/00_fresh_install.sql` (clean database, sign-in already required, no test data).
2. Sign in as the developer → Customize → Team → add everyone (or edit and run `supabase/05_register_team.sql`).
3. Press **Invite** on each person and send them the link. They choose their own password.
4. Watch the *Registered* chips appear. Use *Make a new link* if a link expires or gets lost.
