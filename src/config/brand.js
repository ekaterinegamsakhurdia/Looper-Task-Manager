// ─────────────────────────────────────────────────────────────────────────────
// Looper Tasks — default branding + default option lists.
//
// These are the DEFAULTS. Once the database is set up, the developer account can
// change almost all of this live from the in-app Customize screen (stored in
// Supabase). To re-generate the default rows in SQL after editing this file:
//     node scripts/gen-defaults-sql.mjs > supabase/defaults.generated.sql
// ─────────────────────────────────────────────────────────────────────────────

// ── Brief skeletons ─────────────────────────────────────────────────────────
// Every task of a type shows the same skeleton; each task fills in its own answers.
// Section kinds: text (long text) · line (one line) · links (list of links) · checklist (tick-off list).
// People can change these in Customize → Options → Task types → Skeleton.
const S = (id, label, kind, hint = '') => ({ id, label, kind, hint })
const SKELETONS = {
  video: [
    S('objective', 'Objective', 'text', 'What should this video achieve?'),
    S('concept', 'Concept and script', 'text', 'Idea, storyline, voice-over or on-screen text.'),
    S('format', 'Length and format', 'line', 'e.g. 30 s · 9:16 and 16:9'),
    S('footage', 'Footage and assets', 'links', 'Drive folders, logos, brand book.'),
    S('refs', 'References', 'links', 'Videos we want it to feel like.'),
    S('deliver', 'Deliverables', 'checklist', 'Tick off what must be in the final handover.'),
  ],
  post: [
    S('objective', 'Objective', 'text', 'What should this post achieve?'),
    S('message', 'Key message and copy on the design', 'text', 'Exact wording, in the right language.'),
    S('format', 'Sizes and formats', 'line', 'e.g. 1080×1350 feed · 1080×1920 story'),
    S('assets', 'Assets and references', 'links', 'Logos, product photos, inspiration.'),
    S('must', 'Must include', 'checklist', 'Logo, call to action, legal line…'),
  ],
  copy: [
    S('goal', 'Goal and audience', 'text', 'Who reads this and what should they do?'),
    S('tone', 'Tone of voice', 'line', 'e.g. warm, confident, no slang'),
    S('language', 'Language and length', 'line', 'e.g. Georgian · 3 headlines + 1 caption'),
    S('refs', 'References', 'links', 'Past copy, competitor examples, brand guidelines.'),
  ],
  shoot: [
    S('goal', 'Purpose of the shoot', 'text', 'What do we need to walk away with?'),
    S('where', 'Location, date and time', 'line', ''),
    S('shots', 'Shot list', 'checklist', 'One line per shot.'),
    S('refs', 'Moodboard and references', 'links', ''),
  ],
  generic: [
    S('goal', 'What is needed', 'text', ''),
    S('refs', 'References and files', 'links', ''),
  ],
}

export const BRAND = {
  appName: 'Looper Tasks',
  orgName: 'Looper Agency',
  slug: 'looper-tasks',          // prefix for localStorage keys
  logoText: 'LT',
  accent: '#7C5CFC',

  reportDueDays: 30,             // ad campaign "Report due" after this many days without a report
  bounceStage: 'Bounced',        // stage a task moves to when an AM bounces it
  forwardStage: 'Delivered',     // stage a task moves to when it is forwarded to an ad campaign ('' = don't move)
  requireLogin: false,           // false = open test mode, true = only signed-in team members get in
  developerEmails: ['ekagamsakhurdia0325@gmail.com'],

  // value = what is stored on records. Flags in `meta`:
  //   stage:     complete (finished) · dim (muted) · delivered (counts in delivery reports)
  //   task_type: video / post (which headline number it counts towards in Reports)
  //   role:      reports (may open the Reports page)
  options: {
    stage: [
      { value: 'Not started',     color: '#6B7280' },
      { value: 'Editing',         color: '#3B82F6' },
      { value: 'Motion',          color: '#6366F1' },
      { value: 'Designing',       color: '#8B5CF6' },
      { value: 'Bounced',         color: '#EF4444' },
      { value: 'Internal Review', color: '#F59E0B' },
      { value: 'Sent to client',  color: '#06B6D4' },
      { value: 'Approved',        color: '#10B981', meta: { complete: true } },
      { value: 'Delivered',       color: '#22C55E', meta: { complete: true, delivered: true } },
      { value: 'Archive',         color: '#4ADE80', meta: { complete: true, delivered: true } },
      { value: 'Shoot Readiness', color: '#94A3B8', meta: { dim: true } },
      { value: 'Filming',         color: '#94A3B8', meta: { dim: true } },
    ],
    priority: [
      { value: 'P1', color: '#F85C5C' },
      { value: 'P2', color: '#FB923C' },
      { value: 'P3', color: '#FACC15' },
      { value: 'P4', color: '#6B7E99' },
    ],
    department: [
      { value: 'Design',     color: '#A78BFA' },
      { value: 'Production', color: '#34D399' },
      { value: 'DM',         color: '#60A5FA' },
      { value: 'Copy',       color: '#F472B6' },
    ],
    task_type: [
      { value: 'Video',       color: '#3B82F6', meta: { video: true, skeleton: SKELETONS.video } },
      { value: 'Post/Design', color: '#8B5CF6', meta: { post: true, skeleton: SKELETONS.post } },
      { value: 'Story',       color: '#EC4899', meta: { post: true, skeleton: SKELETONS.post } },
      { value: 'Reel',        color: '#F97316', meta: { video: true, skeleton: SKELETONS.video } },
      { value: 'Animation',   color: '#6366F1', meta: { video: true, skeleton: SKELETONS.video } },
      { value: 'Copy',        color: '#F472B6', meta: { skeleton: SKELETONS.copy } },
      { value: 'Photo',       color: '#06B6D4', meta: { skeleton: SKELETONS.shoot } },
      { value: 'OOH',         color: '#EAB308', meta: { skeleton: SKELETONS.generic } },
      { value: 'Print',       color: '#94A3B8', meta: { skeleton: SKELETONS.generic } },
    ],
    role: [
      { value: 'Delivery Manager', color: '#10B981', meta: { reports: true } },
      { value: 'Account Manager',  color: '#3B82F6' },
      { value: 'Designer',         color: '#A78BFA' },
      { value: 'Motion Designer',  color: '#6366F1' },
      { value: 'Production',       color: '#34D399' },
      { value: 'Copywriter',       color: '#F472B6' },
      { value: 'Advertiser',       color: '#F59E0B' },
    ],
    client_status: [
      { value: 'Active',   color: '#10B981' },
      { value: 'Paused',   color: '#F59E0B' },
      { value: 'Inactive', color: '#6B7280' },
    ],
    client_tier: [
      { value: 'Standard',  color: '#EC4899' },
      { value: 'Strategic', color: '#3B82F6' },
    ],
    industry: [
      { value: 'სამშენებლო',          color: '#6B7280' },
      { value: 'სამშენებლო მასალები', color: '#B7791F' },
      { value: 'რესტორანი',           color: '#F59E0B' },
      { value: 'საინფორმაციო',        color: '#8B5CF6' },
      { value: 'ტექინსპექტირება',     color: '#3B82F6' },
      { value: 'აბანო',               color: '#A78BFA' },
      { value: 'ინტერნეტ სერვისი',    color: '#F97316' },
      { value: 'ბუღალტერია',          color: '#D4A017' },
    ],
    platform: [
      { value: 'Instagram',  color: '#10B981' },
      { value: 'Facebook',   color: '#D4A017' },
      { value: 'Meta Ads',   color: '#8B5CF6' },
      { value: 'Tik-Tok',    color: '#B7791F' },
      { value: 'YouTube',    color: '#A16207' },
      { value: 'Google Ads', color: '#EC4899' },
      { value: 'linkedin',   color: '#6B7280' },
    ],
    campaign_status: [
      { value: 'Awaiting Tasks', color: '#F59E0B' },
      { value: 'Tasks Done',     color: '#6B7280' },
      { value: 'Live',           color: '#3B82F6' },
      { value: 'Paused',         color: '#94A3B8' },
      { value: 'Finished',       color: '#22C55E', meta: { complete: true } },
    ],
  },
}
