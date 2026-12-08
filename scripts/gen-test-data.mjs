// Generates supabase/03_test_data.sql (synthetic data, safe to delete later):
//   node scripts/gen-test-data.mjs > supabase/03_test_data.sql
const q = (s) => (s === null || s === undefined ? 'NULL' : `'${String(s).replace(/'/g, "''")}'`)
const pad = (n) => String(n).padStart(12, '0')
const E = (n) => `e1000000-0000-0000-0000-${pad(n)}`
const C = (n) => `c1000000-0000-0000-0000-${pad(n)}`
const uuids = (ns) => `ARRAY[${ns.map((n) => `'${E(n)}'`).join(',')}]::uuid[]`
const texts = (a) => `ARRAY[${a.map(q).join(',')}]::text[]`
const out = []

// Deterministic pseudo-random numbers so the file is stable between runs.
let seed = 20261119
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const pick = (a) => a[Math.floor(rnd() * a.length)]

out.push('-- Synthetic test data. Safe to delete later (re-run 01_schema.sql to reset everything).')
out.push(`-- Loads history silently: no notifications are generated while app.seeding is on.
SELECT set_config('app.seeding', 'on', false);`)

// n, name, email, username, role, department
const employees = [
  [1, 'Nutsa Shvelidze', 'nutsa@looper.test', 'nutsa', 'Account Manager', 'DM'],
  [2, 'Mariam Jimsheleishvili', 'mariam.j@looper.test', 'mariam.j', 'Account Manager', 'DM'],
  [3, 'Anna Katsadze', 'anna@looper.test', 'anna', 'Account Manager', 'DM'],
  [4, 'Mariam Kobulashvili', 'mariam.k@looper.test', 'mariam.k', 'Account Manager', 'DM'],
  [5, 'Ninuca Chkhaidze', 'ninuca@looper.test', 'ninuca', 'Account Manager', 'DM'],
  [6, 'Tatia Ormotsadze', 'tatia@looper.test', 'tatia', 'Designer', 'Design'],
  [7, 'Mariam Kukhalashvili', 'mariam.kk@looper.test', 'mariam.kk', 'Advertiser', 'DM'],
  [8, 'Gvantsa Burkadze', 'gvantsa@looper.test', 'gvantsa', 'Advertiser', 'DM'],
  [9, 'Giorgi Beridze', 'giorgi@looper.test', 'giorgi', 'Production', 'Production'],
  [10, 'Nino Tsiklauri', 'nino@looper.test', 'nino', 'Copywriter', 'Copy'],
  [11, 'Salome Gelashvili', 'salome@looper.test', 'salome', 'Delivery Manager', 'DM'],
]
out.push('INSERT INTO employees (id, full_name, email, username, role, department) VALUES\n' +
  employees.map(([n, a, b, u, c, d]) => `  ('${E(n)}', ${q(a)}, ${q(b)}, ${q(u)}, ${q(c)}, ${q(d)})`).join(',\n') + ';')

// n, name, industry, tier, status, platforms, am
const clients = [
  [1, 'კრესტონი', 'ბუღალტერია', 'Standard', 'Active', ['Facebook', 'Meta Ads'], 1],
  [2, 'ESB Group', 'სამშენებლო მასალები', 'Standard', 'Active', ['Instagram', 'Facebook', 'Meta Ads', 'Tik-Tok'], 5],
  [3, 'Grande Group', 'სამშენებლო', 'Standard', 'Active', ['Instagram', 'Facebook', 'linkedin'], 1],
  [4, 'Restaurant Istoria', 'რესტორანი', 'Standard', 'Active', ['Instagram', 'Facebook'], 3],
  [5, 'აბანოთუბანი ჯგუფი', 'საინფორმაციო', 'Strategic', 'Active', ['Instagram', 'Tik-Tok', 'Facebook', 'YouTube'], 3],
  [6, 'ტექინსპექტირება უსაფრთხოებისთვის', 'ტექინსპექტირება', 'Standard', 'Active', ['Instagram', 'Facebook'], 3],
  [7, 'Chreli Abano', 'აბანო', 'Standard', 'Active', ['Facebook', 'Instagram'], 3],
  [8, 'Kinge Erekles Bath', 'აბანო', 'Standard', 'Active', ['Instagram', 'Facebook'], 3],
  [9, 'Domenebi.ge', 'ინტერნეტ სერვისი', 'Strategic', 'Active', ['Facebook', 'Meta Ads', 'Google Ads'], 2],
  [10, 'Mkhatvrebi Developments (Gldani)', 'სამშენებლო', 'Strategic', 'Inactive', ['Facebook', 'Instagram', 'Meta Ads'], 2],
  [11, 'ავქსონი', 'სამშენებლო', 'Strategic', 'Inactive', ['Instagram', 'Tik-Tok', 'Facebook', 'YouTube', 'Meta Ads'], 4],
  [12, 'Contrust', 'სამშენებლო', 'Standard', 'Active', ['Facebook', 'Meta Ads', 'Instagram'], 2],
  [13, 'Mkhatvrebi Developments (Gelovani)', 'სამშენებლო', 'Strategic', 'Active', ['Instagram', 'Facebook', 'Meta Ads'], 2],
  [14, 'Maudi Residence', 'სამშენებლო', 'Strategic', 'Active', ['Instagram', 'Tik-Tok', 'Facebook', 'Meta Ads'], 4],
  [15, 'Pillar Samgori', 'სამშენებლო', 'Strategic', 'Active', ['Instagram', 'Facebook', 'Meta Ads'], 2],
  [16, 'BrightRoad', 'სამშენებლო', 'Strategic', 'Active', ['Instagram', 'Facebook', 'Meta Ads'], 6],
]
out.push('INSERT INTO clients (id, name, industry, tier, status, platforms, am_owner_id) VALUES\n' +
  clients.map(([n, name, ind, tier, st, pl, am]) => `  ('${C(n)}', ${q(name)}, ${q(ind)}, ${q(tier)}, ${q(st)}, ${texts(pl)}, '${E(am)}')`).join(',\n') + ';')
const clientAm = Object.fromEntries(clients.map((c) => [c[0], c[6]]))

// id, name, client, am[], adv[], status, start, end, budget, last
const campaigns = [
  [688, 'ვინ არის დომენის ინვესტორი?', 9, [2], [7], 'Live', '2026-11-12', null, null, null],
  [684, 'არ დაგავიწყდეს სტატუსი', 9, [2], [7], 'Live', '2026-11-12', null, null, '2026-11-15'],
  [763, 'დომენები - 4 სერვისი', 9, [2], [8, 7], 'Tasks Done', '2026-11-18', null, 2500, null],
  [687, 'ყველაფერი 1 სიტყვაში', 9, [2], [8], 'Tasks Done', '2026-11-24', null, null, null],
  [685, 'ახალი 7-ნიშნა დომენი', 9, [2], [8], 'Tasks Done', '2026-11-30', null, null, null],
  [474, 'დომენები - ქეისი', 9, [2], [8], 'Awaiting Tasks', '2026-10-16', null, null, null],
  [473, 'Cybersquatting', 9, [2], [8], 'Awaiting Tasks', '2026-10-16', null, null, null],
  [465, 'ვის უყვარს დომენი', 9, [2], [8], 'Awaiting Tasks', '2026-10-19', null, null, null],
  [586, 'BRIGHT ROAD - შეიძინე პრეზიდენტი', 16, [6, 5], [7], 'Live', '2026-11-10', null, null, null],
  [585, 'BRIGHT ROAD - ბეტონის პროდუქცია', 16, [6, 5], [7], 'Live', '2026-11-05', null, null, null],
  [452, 'BRIGHT ROAD - ნასესხები მოგება', 16, [6, 5], [7], 'Live', '2026-10-06', null, 1200, '2026-10-14'],
  [376, 'BRIGHT ROAD - ბეტონის სიმტკიცე', 16, [6, 5], [7], 'Live', '2026-10-16', null, 1800, '2026-10-30'],
  [374, 'BRIGHT ROAD - ეკო პროექტი', 16, [6, 5], [7], 'Live', '2026-10-09', null, 900, '2026-11-12'],
  [410, 'ESB ვიდეო 1', 2, [5], [8], 'Live', '2026-10-28', null, 1800, '2026-11-08'],
  [411, 'ESB - პრომო', 2, [5], [8], 'Tasks Done', '2026-11-02', null, null, null],
  [420, 'ისტორია - საუზმე', 4, [3], [7], 'Live', '2026-11-01', null, 900, '2026-11-17'],
  [430, 'Maudi Residence - ჩასვლა', 14, [4], [7, 8], 'Live', '2026-10-20', null, 3000, '2026-10-25'],
  [435, 'Maudi Residence - ზაფხული', 14, [4], [7], 'Finished', '2026-08-01', '2026-09-30', 2500, '2026-09-28'],
  [440, 'Pillar Samgori - მაღალი სართულები', 15, [2], [7], 'Live', '2026-10-05', null, 1500, '2026-10-12'],
  [450, 'Contrust - სარეკლამო პაკეტი', 12, [2], [8], 'Awaiting Tasks', '2026-11-20', null, null, null],
  [455, 'მხატვრები - ლოკაცია', 13, [2], [8], 'Live', '2026-11-03', null, 1100, '2026-11-16'],
  [460, 'ავქსონი - პრეზენტაცია', 11, [4], [7], 'Finished', '2026-06-01', '2026-08-15', 4000, '2026-08-10'],
  [470, 'ტექინსპექტირება - კიბერ', 6, [3], [8], 'Live', '2026-11-09', null, null, null],
]
out.push('INSERT INTO ad_campaigns (id, name, client_id, am_owner_ids, advertiser_ids, status, start_date, end_date, budget, last_reported) VALUES\n' +
  campaigns.map(([id, name, cl, am, adv, st, s, e, b, l]) => `  (${id}, ${q(name)}, '${C(cl)}', ${uuids(am)}, ${uuids(adv)}, ${q(st)}, ${q(s)}, ${q(e)}, ${b === null ? 'NULL' : b}, ${q(l)})`).join(',\n') + ';')
out.push(`SELECT setval(pg_get_serial_sequence('ad_campaigns', 'id'), (SELECT max(id) FROM ad_campaigns));`)
const campaignsOf = (cl) => campaigns.filter((c) => c[2] === cl).map((c) => c[0])

// ── Current work: title, client, stage, priority, dept, type, assignees, deadline,
//    extra { bi, bc, ri, rc, camp (forwarded to), dlv (delivered on) }
const tasks = [
  ['ESB Banner Set — Facebook', 2, 'Designing', 'P2', 'Design', 'Post/Design', [6], '2026-11-25'],
  ['ESB Story Template', 2, 'Internal Review', 'P3', 'Design', 'Story', [6], '2026-11-28'],
  ['ESB Carousel — Product Line', 2, 'Sent to client', 'P2', 'Design', 'Post/Design', [6], '2026-11-21'],
  ['ESB Copy — Georgian', 2, 'Not started', 'P4', 'Copy', 'Copy', [10], null],
  ['ESB Product Reel', 2, 'Editing', 'P2', 'Production', 'Reel', [9], '2026-11-30'],
  ['ESB Hero Video 30s', 2, 'Motion', 'P1', 'Production', 'Video', [9, 6], '2026-11-22'],
  ['Domenebi — Hero Video', 9, 'Motion', 'P1', 'Production', 'Video', [9], '2026-11-22'],
  ['Domenebi — Reel 15s', 9, 'Editing', 'P1', 'Production', 'Reel', [9], '2026-11-18'],
  ['Domenebi — Story Ad Set', 9, 'Designing', 'P2', 'Design', 'Story', [6], '2026-11-24'],
  ['Domenebi — Copy Headlines', 9, 'Bounced', 'P1', 'Copy', 'Copy', [10], '2026-11-17', { bi: true, ri: 2 }],
  ['Domenebi — Thumbnails x6', 9, 'Sent to client', 'P2', 'Design', 'Post/Design', [6], '2026-11-21'],
  ['Domenebi — Long-form Video', 9, 'Delivered', 'P2', 'Production', 'Video', [9], null, { camp: 763, fwdAgo: 0, dlv: '2026-11-18' }],
  ['Cybersquatting — Explainer Copy', 9, 'Not started', 'P3', 'Copy', 'Copy', [10], '2026-11-27'],
  ['Cybersquatting — Static Ads', 9, 'Designing', 'P3', 'Design', 'Post/Design', [6], '2026-11-26'],
  ['BrightRoad — Key Visual', 16, 'Internal Review', 'P1', 'Design', 'Post/Design', [6], '2026-11-20', { ri: 1 }],
  ['BrightRoad — Campaign Video', 16, 'Motion', 'P1', 'Production', 'Video', [9, 6], '2026-11-21'],
  ['BrightRoad — Story Pack x4', 16, 'Not started', 'P3', 'Design', 'Story', [6], '2026-11-28'],
  ['BrightRoad — Site Shoot', 16, 'Filming', 'P2', 'Production', 'Photo', [9], '2026-11-23'],
  ['BrightRoad — Presentation Video', 16, 'Shoot Readiness', 'P2', 'Production', 'Video', [9], '2026-12-02'],
  ['BrightRoad — Presentation Copy', 16, 'Delivered', 'P3', 'Copy', 'Copy', [10], null, { camp: 586, dlv: '2026-11-14' }],
  ['Maudi — Hero Visual', 14, 'Delivered', 'P2', 'Design', 'Post/Design', [6], null, { camp: 430, dlv: '2026-11-10' }],
  ['Maudi — Reel Edit', 14, 'Sent to client', 'P2', 'Production', 'Reel', [9], '2026-11-22'],
  ['Maudi — Arrival Video', 14, 'Editing', 'P2', 'Production', 'Video', [9], '2026-11-26'],
  ['Maudi — OOH Billboard', 14, 'Archive', 'P4', 'Design', 'OOH', [6], null, { dlv: '2026-10-28' }],
  ['Maudi — Story Pack', 14, 'Bounced', 'P2', 'Design', 'Story', [6], '2026-11-19', { bc: true, rc: 1 }],
  ['Istoria — Feed Post x4', 4, 'Designing', 'P3', 'Design', 'Post/Design', [6], '2026-11-26'],
  ['Istoria — Breakfast Reel', 4, 'Not started', 'P3', 'Production', 'Reel', [9], '2026-12-01'],
  ['Contrust — Phase 2 Video', 12, 'Editing', 'P2', 'Production', 'Video', [9], '2026-11-24'],
  ['Contrust — Story Pack', 12, 'Not started', 'P3', 'Design', 'Story', [6], null],
  ['Contrust — Headlines', 12, 'Approved', 'P3', 'Copy', 'Copy', [10], null],
  ['Pillar — Shoot Plan', 15, 'Shoot Readiness', 'P2', 'Production', 'Photo', [9], '2026-11-30'],
  ['Pillar — Tower Walkthrough', 15, 'Delivered', 'P2', 'Production', 'Video', [9], null, { camp: 440, dlv: '2026-11-06' }],
  ['Mkhatvrebi — Location Story x3', 13, 'Designing', 'P2', 'Design', 'Story', [6], '2026-11-25'],
  ['Mkhatvrebi — Teaser', 13, 'Motion', 'P3', 'Production', 'Animation', [9], '2026-11-29'],
  ['Grande — LinkedIn Banner', 3, 'Archive', 'P4', 'Design', 'Post/Design', [6], null, { dlv: '2026-11-03' }],
  ['Grande — Feed Post Copy', 3, 'Internal Review', 'P3', 'Copy', 'Copy', [10], '2026-11-20'],
  ['Kreston — Training Video', 1, 'Archive', 'P4', 'Production', 'Video', [9], null, { dlv: '2026-09-22' }],
]
const caption = 'Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.'
const describe = (type, client) => `${type} for ${client}.\nKey message, sizes / duration, references and tone of voice go here.${type === 'Copy' ? '' : '\n' + caption}`
const cname = Object.fromEntries(clients.map((c) => [c[0], c[1]]))
const addD = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) }
const row = (t, cl, st, pr, dp, ty, as, dl, x = {}, extra = {}) =>
  `  (${q(t)}, '${C(cl)}', ${x.camp ? x.camp : 'NULL'}, ${q(st)}, ${q(pr)}, ${q(dp)}, ${q(ty)}, ${uuids(as)}, ${q(dl || x.dlv || '2026-12-05')}, ${q(addD(dl || x.dlv || '2026-12-05', -2))}, ${q(describe(ty, cname[cl]))}, ` +
  `${!!x.bi}, ${!!x.bc}, ${x.ri || 0}, ${x.rc || 0}, ${x.dlv ? q(x.dlv + 'T12:00:00+04') : 'NULL'}, ${x.camp ? `now() - interval '${x.fwdAgo ?? 3} days'` : 'NULL'}, ` +
  `${x.camp ? `'${E(clientAm[cl])}'` : 'NULL'}, '${E(clientAm[cl])}', ${extra.created ?? "now() - interval '9 days'"})`
const cols = `(title, client_id, campaign_id, stage, priority, department, task_type, assigned_to, deadline, internal_deadline, description,
   bounce_internal, bounce_client, rev_internal, rev_client, delivered_at, forwarded_at, forwarded_by, created_by, created_at)`
out.push(`INSERT INTO tasks ${cols} VALUES\n` + tasks.map(([t, cl, st, pr, dp, ty, as, dl, x]) => row(t, cl, st, pr, dp, ty, as, dl, x)).join(',\n') + ';')

// ── History for the Reports page: ~50 delivered tasks between August and mid-November
const hist = []
const histTypes = [['Video', 'Production', [9]], ['Reel', 'Production', [9]], ['Post/Design', 'Design', [6]], ['Post/Design', 'Design', [6]],
  ['Story', 'Design', [6]], ['Copy', 'Copy', [10]], ['Animation', 'Production', [9]], ['Photo', 'Production', [9]]]
const histClients = [2, 2, 9, 9, 9, 16, 16, 14, 14, 15, 4, 12, 13, 3, 6, 5, 7, 8]
const day0 = Date.UTC(2026, 7, 3), day1 = Date.UTC(2026, 10, 15)
for (let i = 0; i < 50; i++) {
  const cl = pick(histClients)
  const [ty, dp, as] = pick(histTypes)
  const d = new Date(day0 + Math.pow(rnd(), 0.75) * (day1 - day0))
  d.setUTCHours(8 + Math.floor(rnd() * 8), Math.floor(rnd() * 60), 0, 0)
  const created = new Date(d.getTime() - (3 + Math.floor(rnd() * 10)) * 86400000)
  const nInt = rnd() < 0.34 ? (rnd() < 0.3 ? 2 : 1) : 0
  const nCli = rnd() < 0.2 ? 1 : 0
  const camps = campaignsOf(cl)
  const camp = camps.length && rnd() < 0.6 ? pick(camps) : null
  hist.push({ title: `${cname[cl].split(' ')[0]} — ${ty} #${i + 1}`, cl, ty, dp, as, d, created, nInt, nCli, camp, stage: rnd() < 0.12 ? 'Archive' : 'Delivered' })
}
const iso = (d) => `'${d.toISOString()}'`
out.push(`INSERT INTO tasks ${cols} VALUES\n` + hist.map((h) => {
  const fwd = h.camp ? iso(new Date(h.d.getTime() + 86400000)) : 'NULL'
  return `  (${q(h.title)}, '${C(h.cl)}', ${h.camp ?? 'NULL'}, ${q(h.stage)}, 'P3', ${q(h.dp)}, ${q(h.ty)}, ${uuids(h.as)}, '${h.d.toISOString().slice(0, 10)}', '${addD(h.d.toISOString().slice(0, 10), -1)}', ${q(describe(h.ty, cname[h.cl]))}, ` +
    `false, false, ${h.nInt}, ${h.nCli}, ${iso(h.d)}, ${fwd}, ${h.camp ? `'${E(clientAm[h.cl])}'` : 'NULL'}, '${E(clientAm[h.cl])}', ${iso(h.created)})`
}).join(',\n') + ';')
// A few briefs filled in the way the type's skeleton asks (ids match src/config/brand.js).
out.push(`UPDATE tasks SET brief_data = '${JSON.stringify({
  objective: 'Make people stop scrolling in the first 3 seconds and remember the brand.',
  concept: 'Open on the product close-up, cut to the team on site, end on the logo. Voice-over in Georgian.',
  format: '30 s · 16:9 master + 9:16 cut',
  footage: [{ label: 'Raw footage (Drive)', url: 'https://drive.google.com/drive/folders/looper-demo-footage' }],
  refs: [{ label: 'Tone reference', url: 'https://www.youtube.com/watch?v=looper-demo' }],
  deliver: [{ text: '16:9 master', done: true }, { text: '9:16 vertical cut', done: false }, { text: 'Subtitles (GE + EN)', done: false }],
}).replace(/'/g, "''")}'::jsonb WHERE title IN ('ESB Hero Video 30s', 'Domenebi — Hero Video');`)
out.push(`UPDATE tasks SET brief_data = '${JSON.stringify({
  objective: 'Announce the new product line on Facebook and Instagram.',
  message: 'ახალი კოლექცია უკვე აქ არის. CTA: გაიგეთ მეტი.',
  format: '1080×1350 feed · 1080×1920 story',
  assets: [{ label: 'Brand fonts (Drive)', url: 'https://drive.google.com/drive/folders/looper-demo-fonts' }],
  must: [{ text: 'Logo top-left', done: true }, { text: 'Call to action button', done: false }],
}).replace(/'/g, "''")}'::jsonb WHERE title IN ('ESB Banner Set — Facebook', 'BrightRoad — Key Visual');`)
const logRows = []
for (const h of hist) {
  const span = h.d.getTime() - h.created.getTime()
  const add = (type, n, by) => { for (let k = 0; k < n; k++) logRows.push(`SELECT id, '${type}', ${q(type === 'internal' ? pick(['Colours off-brand', 'Typo in the headline', 'Logo too small', 'Pacing is too slow', 'Wrong font']) : pick(['Client wants a shorter cut', 'Client changed the offer', 'Colours need to be calmer']))}, '${E(by)}'::uuid, ${iso(new Date(h.created.getTime() + span * (0.3 + 0.5 * rnd())))}::timestamptz FROM tasks WHERE title = ${q(h.title)}`) }
  add('internal', h.nInt, clientAm[h.cl]); add('client', h.nCli, clientAm[h.cl])
}
out.push(`INSERT INTO revision_log (task_id, bounce_type, note, logged_by, created_at)\n` + logRows.join('\nUNION ALL ') + ';')

out.push(`INSERT INTO revision_log (task_id, bounce_type, note, logged_by)
SELECT id, 'internal', 'Headlines are off-brand — rewrite with the new tone of voice.', '${E(2)}'::uuid FROM tasks WHERE title = 'Domenebi — Copy Headlines'
UNION ALL SELECT id, 'internal', 'Legal flagged the claim in headline 3.', '${E(2)}'::uuid FROM tasks WHERE title = 'Domenebi — Copy Headlines'
UNION ALL SELECT id, 'client', 'Client wants a calmer colour palette.', '${E(4)}'::uuid FROM tasks WHERE title = 'Maudi — Story Pack'
UNION ALL SELECT id, 'internal', 'Logo too small in the top-left.', '${E(6)}'::uuid FROM tasks WHERE title = 'BrightRoad — Key Visual';`)

// Links / files that travel with a forwarded task.
out.push(`INSERT INTO task_attachments (task_id, file_name, file_url, uploaded_by)
SELECT id, 'Final video (Drive)', 'https://drive.google.com/file/d/looper-demo-final-video', '${E(9)}'::uuid FROM tasks WHERE title = 'Pillar — Tower Walkthrough'
UNION ALL SELECT id, 'Hero visual 1080x1350', 'https://drive.google.com/file/d/looper-demo-hero-visual', '${E(6)}'::uuid FROM tasks WHERE title = 'Maudi — Hero Visual'
UNION ALL SELECT id, 'Presentation copy (Doc)', 'https://docs.google.com/document/d/looper-demo-copy', '${E(10)}'::uuid FROM tasks WHERE title = 'BrightRoad — Presentation Copy';`)

// Comments with @mentions (+ the inbox entries they would have produced).
out.push(`INSERT INTO task_comments (task_id, author_id, body, created_at)
SELECT id, '${E(2)}'::uuid, 'Please use the new brand fonts from the shared Drive folder.', now() - interval '3 days' FROM tasks WHERE title = 'ESB Banner Set — Facebook'
UNION ALL SELECT id, '${E(6)}'::uuid, 'Done — waiting for the Georgian copy before finalizing.', now() - interval '2 days' FROM tasks WHERE title = 'ESB Banner Set — Facebook'
UNION ALL SELECT id, '${E(5)}'::uuid, 'Client asked for the first 3 seconds to be punchier. @giorgi @tatia can we get a motion pass by Friday?', now() - interval '5 hours' FROM tasks WHERE title = 'ESB Hero Video 30s'
UNION ALL SELECT id, '${E(2)}'::uuid, '@giorgi please cut the intro to 3 seconds — the client wants it punchier.', now() - interval '2 hours' FROM tasks WHERE title = 'Domenebi — Hero Video'
UNION ALL SELECT id, '${E(4)}'::uuid, '@tatia the client wants a calmer palette, see the revision note. cc @salome', now() - interval '1 hour' FROM tasks WHERE title = 'Maudi — Story Pack';`)

out.push(`INSERT INTO notifications (recipient_id, actor_id, type, task_id, body, meta, read_at, created_at)
SELECT '${E(9)}'::uuid, '${E(5)}'::uuid, 'mention', id, 'Client asked for the first 3 seconds to be punchier. @giorgi @tatia can we get a motion pass by Friday?', '{}'::jsonb, NULL::timestamptz, now() - interval '5 hours' FROM tasks WHERE title = 'ESB Hero Video 30s'
UNION ALL SELECT '${E(6)}'::uuid, '${E(5)}'::uuid, 'mention', id, 'Client asked for the first 3 seconds to be punchier. @giorgi @tatia can we get a motion pass by Friday?', '{}'::jsonb, NULL::timestamptz, now() - interval '5 hours' FROM tasks WHERE title = 'ESB Hero Video 30s'
UNION ALL SELECT '${E(9)}'::uuid, '${E(2)}'::uuid, 'mention', id, '@giorgi please cut the intro to 3 seconds — the client wants it punchier.', '{}'::jsonb, NULL::timestamptz, now() - interval '2 hours' FROM tasks WHERE title = 'Domenebi — Hero Video'
UNION ALL SELECT '${E(6)}'::uuid, '${E(4)}'::uuid, 'mention', id, '@tatia the client wants a calmer palette, see the revision note. cc @salome', '{}'::jsonb, NULL::timestamptz, now() - interval '1 hour' FROM tasks WHERE title = 'Maudi — Story Pack'
UNION ALL SELECT '${E(11)}'::uuid, '${E(4)}'::uuid, 'mention', id, '@tatia the client wants a calmer palette, see the revision note. cc @salome', '{}'::jsonb, NULL::timestamptz, now() - interval '1 hour' FROM tasks WHERE title = 'Maudi — Story Pack'
UNION ALL SELECT '${E(6)}'::uuid, '${E(4)}'::uuid, 'bounce', id, 'Client wants a calmer colour palette.', '{"bounce_type":"client"}'::jsonb, NULL::timestamptz, now() - interval '1 hour' FROM tasks WHERE title = 'Maudi — Story Pack'
UNION ALL SELECT '${E(9)}'::uuid, '${E(2)}'::uuid, 'assigned', id, title, '{}'::jsonb, now() - interval '1 day', now() - interval '2 days' FROM tasks WHERE title = 'Domenebi — Hero Video'
UNION ALL SELECT '${E(7)}'::uuid, '${E(2)}'::uuid, 'forwarded', id, 'დომენები - 4 სერვისი', '{"campaign_id":763,"campaign_name":"დომენები - 4 სერვისი"}'::jsonb, NULL::timestamptz, now() - interval '30 minutes' FROM tasks WHERE title = 'Domenebi — Long-form Video';`)

out.push(`SELECT set_config('app.seeding', 'off', false);

-- Row counts (expected: 11 / 16 / 23 / 87 tasks)
SELECT 'employees' AS tbl, count(*) FROM employees
UNION ALL SELECT 'clients', count(*) FROM clients
UNION ALL SELECT 'ad_campaigns', count(*) FROM ad_campaigns
UNION ALL SELECT 'tasks', count(*) FROM tasks;`)

console.log(out.join('\n\n'))
