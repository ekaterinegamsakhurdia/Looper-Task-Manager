# Looper Tasks (v4.14)

Internal task manager for Looper Agency: React 18 + Vite + Supabase.
**Clients → Tasks → (forwarded to) Ad campaigns.** Briefs no longer exist: the brief is the task itself, opened as a half-page panel.

## What's in it
- **The sign-in look, everywhere (v4.9)**: a near-black dark theme with the same violet/blue glow; a dithered header band on every page (violet Tasks and department boards, blue Clients and Customize, teal Ad Ops, pink Inbox, violet Reports); frosted-glass dialogs, side panels, menus and toasts with a thin prism-coloured edge; and a small cursor-reactive particle loop in empty tables, the empty Inbox and the Reports header. Light theme stays light (pale tints). The sparkle button in the sidebar and your OS "reduce motion" setting turn the animation off (the loop then shows one still frame).
- **Opening animation (v4.11)**: dialogs, the half-page task brief and the record drawers open with one short, plain fade-and-rise (about 180 ms, CSS only, off with reduced motion). The earlier particle opening is gone.
- **Navigation (v4.12)**: the sign-in page has a light mode (it follows the theme, with its own switch in the corner); the menu is hidden until you press the menu button, then slides in from the left and pushes the page to the right (the choice is remembered; on phones it is a drawer); **New task / client / campaign** opens as a panel on the right half and **any task, client or campaign** opens on the left half, each morphing out of the button or row you clicked, with the page dimmed behind; switching view (Table, Board, My Campaigns, Report Due …) keeps the header band, view tabs and toolbar still while the new view wipes up from the bottom behind a diagonal edge.
- **Department boards (v4.13)**: the sidebar has one *Department boards* item. It drops a sheet from the top of the window with a tall card per department (title running up the right edge, task count and caption bottom-left, a particle logo in the middle). Design = Bézier pen curve, Production = camera iris, DM = target with an arrow landing, Copy = a caret typing lines; any other department gets a letter. The logos use the sign-in loop's dithered, cursor-shy particles. It follows the app theme (light or dark) and has its own theme switch in the sheet. Esc, the veil or × closes it; arrow keys move between cards. **Speed (v4.13)**: opening a task / New task no longer re-renders the whole board (`DbPanels.jsx` owns the panel state) and the morph is shorter, so New task shows in ~27 ms and opening a task in ~40–50 ms on a production build (was 61 / 72 ms).
- **Audit fixes (v4.11)**: a real phone layout (the sidebar becomes a drawer behind a top bar below 900 px; the task brief and drawers go full width); table rows share one height (long text clamps to two lines, chips stay on one line); avatar initials are at least 10 px on a darker fill; the logo tile and light-theme dim text pass 4.5:1; hit areas reach 24 px (34 px with the invisible padding on icon buttons, 44 px on phones); the page title is an `h1`, there is a skip link, Customize sections are real tabs, Table/Board are toggle buttons, dialogs have `role=dialog`, `aria-modal`, a title, a focus trap and return focus, and toasts are a polite live region; font weights are 400/500/600 only and paddings sit on the 4 px grid.
- **Sign-in page**: the LT logo block is gone; "Looper Agency" is written under the loop; the card is rebuilt (Welcome back, show/hide password, registration hint at the foot).
- **Tasks**: one record type. Table, board, saved views. Each task belongs to a client; its brief, notes, files/links, bounces and comments all live on the task.
- **Two deadlines, both required**: *Internal deadline* (when the team is done) and *Client deadline* (what was promised). The internal one can't be after the client one; picking the client deadline suggests the internal one a day earlier. Overdue checks both.
- **Several assignees**: pick as many people as needed. Each person is notified the moment they are added (at creation or later). You are not notified about your own action; the screen tells you who was.
- **"Mine" includes what you created**: *My Tasks*, *My Clients* and *My Campaigns* show records you are assigned to / own **or created**, even if you never assigned anyone.
- **Brief panel**: click a task and its brief opens on the **left half** of the page (the list/board narrows into the right half). Properties on top, then the **skeleton** of the task's type, a free *Details* box and links, then files, bounces and comments. Esc closes it.
- **Skeletons per task type**: Customize → Options → Task types → *Skeleton* (developers; also *Edit skeleton* inside any brief). A skeleton is a list of sections (long text, one line, links, checklist, each with an optional hint). All tasks of one type share it; each task keeps its own answers. Changing the skeleton updates every task of the type; answers to a deleted section are kept but hidden.
- **Morphing navigation** across the site (View Transitions API): the new-task window grows out of its button, cards/rows open into the brief panel, and page, tab and view switches cross-fade smoothly. Browsers without support, and people who prefer reduced motion, just get instant changes.
- **Forward to ad campaign**: in a task, pick one of that client's campaigns and press *Forward*. The task moves to the "forward stage" (default *Delivered*) and shows up under **Ready to post** in the campaign, with brief, notes, files, revision history and comments.
- **Inbox**: per-person notifications for `@username` mentions in comments, new assignments, comments on your tasks, bounces and forwards. Notifications appear **only** in the Inbox (plus an unread badge); nothing is emailed.
- **Department boards**: sidebar → *Department boards* → Design / Production / DM / Copy… (one entry per department option). Each is a board of just that department's tasks.
- **Reports** (monthly / yearly): delivered, posts, videos, internal and client bounces, "right first time", by client / type / department / person, day or month chart, CSV export. Visible to roles with the *Can open Reports* flag (Delivery Manager by default) and to developers.
- **Customize** (developer only): options and colours, **Team** (people, roles, @usernames, logins), properties, workspace settings (sign-in switch, forward stage, bounce stage).

## Look & feel (v4.3)

Light and dark themes, self-hosted fonts and a token-based stylesheet. People switch theme with the three-way toggle in the sidebar (Light / Match system / Dark); the choice is remembered per device. Developers can see every token in **Customize → Style guide**. The sign-in and registration pages are a separate full-screen scene (gradient, prism light, a 3D loop with pointer parallax). How it is built and the rules for future changes: see [`DESIGN.md`](DESIGN.md).

## Setup (in this order)
1. Supabase → SQL Editor. **Clean install for real use: run `supabase/00_fresh_install.sql` once** (schema + options, no test data, sign-in already required). For a test playground instead: `01_schema.sql` → `02_defaults.sql` → `03_test_data.sql`. Already have a v4 database? Run `06_invites.sql` if you haven't (invitations), then **`07_deadlines_briefs.sql`** for v4.6 (keeps your data and logins; fills missing deadlines — internal = client minus 2 days — adds skeletons and updates the My/Overdue views). Both are safe to run twice.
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

## Dithered effects (v4.7)
Chunky, dithered "pixel" explosions that thin out through an ordered pattern instead of fading smoothly.
- **Landing page**: a near-black sign-in scene with dithered glows; the Looper infinity is built from ~30,000 dithered particles that turn with the pointer, run away from the cursor in a swirl (glowing as they go) and spring back to their places when it leaves. No WebGL needed.
- **Sign-in**: after a correct password the particle infinity bursts into particles and the sign-in scene dissolves outward from it, revealing your dashboard. The logo mark in the sidebar gives a small burst when the app has appeared.
- **Delivered**: when a task moves into a stage flagged *Counts as delivered*, a green burst of about half a second pops from its card (or the brief panel if the card is out of view).
- **Bounces**: a client bounce is a sharp red burst, an internal bounce a softer amber one.
- **Reports**: the first time you open a *record* month (or year) in a session, the Delivered number bursts and the scorecard says "Record — most delivered in any month". Needs at least 3 deliveries and an earlier period to beat; only for unfiltered reports.
- **Still art** (no motion): empty tables and inbox, "Can't load the data", and "This page doesn't exist" (an unknown address such as `/foo` inside the app) show a frozen explosion. The Overdue view says "Nothing overdue — nice."
- **Loading**: while data loads you see a dotted infinity with a travelling glow; when ready, the dots settle away into the page.
- **Backgrounds**: the Reports and Customize headers sit on a static dithered gradient (light and dark).
- **Off switch**: the sparkle button next to Sign out turns every effect off on that device. "Reduce motion" in the operating system turns them off too. With effects off, everything simply appears.

## Sign-in first, then your own dashboard
- **The landing page is always the sign-in page.** Nothing from the app is shown until someone signs in; a signed-in email that isn't on the team list gets a "No access yet" page.
- **After signing in each person lands on their own dashboard**: developers → Tasks; roles with the *Can open Reports* flag (Delivery Manager) → Reports; everyone else → the board of their own department (Design, Production, DM, Copy…), or Tasks if they have none. Reloading keeps the page you were on; signing out forgets it.
- Developers can still use *Viewing as* (sidebar) to see the app as a colleague; other people are locked to their own account.
- **Customize → Workspace → Access → Lock the database** is the second lock: while it is off (test mode) the database still answers visitors who aren't signed in, so anyone who knows the project key could read the data. Turn it on once everybody has a login; `00_fresh_install.sql` already has it on.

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
- `npm run gen:defaults` regenerates `02_defaults.sql` from `src/config/`; `npm run gen:testdata` regenerates `03_test_data.sql`; `node scripts/build-sql.mjs` rebuilds `00_fresh_install.sql`, `02`, `03` and `07` together; `npm test` runs the filter and report tests.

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


## Who sees what (v4.13)
- **Customize**: developer account only (hidden from the menu, the page refuses anyone else, and the database only lets `is_developer()` write options, views, properties and settings).
- **Reports**: developer account and people whose role is *Delivery Manager* only. This is a fixed rule (no longer a role setting). Reports is a view over tasks that every team member can already read, so this controls the page, not the underlying task data.

## Viewing as, and the weekly view (v4.14)
- **Viewing as** (developer, bottom of the sidebar): picking a colleague now shows exactly what they see. The developer's own powers switch off (no Customize, no Reports unless that person is a Delivery Manager, no editing of skeletons or views), you land on their home page, and a bar at the top says who you are viewing as with a *Back to developer* button. "Nobody (everyone)" or the developer's own name is the normal developer view. Writes still go through the developer login, so this changes what you *see*, not who the database thinks you are.
- **Weekly / My week** tab on Tasks and on every department board: Monday → Sunday columns of one person's tasks, placed by internal deadline (or client deadline). Everyone opens it on their own tasks; the developer gets a person picker (including Everyone). Still-open tasks from earlier weeks sit in an "Earlier, still open" strip. Cards open the task on the left half, *New* on a day opens the create panel on the right with that date and person filled in, and dragging a card to another day moves its deadline. On a phone the days stack in one column. It is a built-in tab, not a saved view, so there are no database changes.
