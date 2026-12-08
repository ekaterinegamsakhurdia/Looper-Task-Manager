-- Synthetic test data. Safe to delete later (re-run 01_schema.sql to reset everything).

-- Loads history silently: no notifications are generated while app.seeding is on.
SELECT set_config('app.seeding', 'on', false);

INSERT INTO employees (id, full_name, email, username, role, department) VALUES
  ('e1000000-0000-0000-0000-000000000001', 'Nutsa Shvelidze', 'nutsa@looper.test', 'nutsa', 'Account Manager', 'DM'),
  ('e1000000-0000-0000-0000-000000000002', 'Mariam Jimsheleishvili', 'mariam.j@looper.test', 'mariam.j', 'Account Manager', 'DM'),
  ('e1000000-0000-0000-0000-000000000003', 'Anna Katsadze', 'anna@looper.test', 'anna', 'Account Manager', 'DM'),
  ('e1000000-0000-0000-0000-000000000004', 'Mariam Kobulashvili', 'mariam.k@looper.test', 'mariam.k', 'Account Manager', 'DM'),
  ('e1000000-0000-0000-0000-000000000005', 'Ninuca Chkhaidze', 'ninuca@looper.test', 'ninuca', 'Account Manager', 'DM'),
  ('e1000000-0000-0000-0000-000000000006', 'Tatia Ormotsadze', 'tatia@looper.test', 'tatia', 'Designer', 'Design'),
  ('e1000000-0000-0000-0000-000000000007', 'Mariam Kukhalashvili', 'mariam.kk@looper.test', 'mariam.kk', 'Advertiser', 'DM'),
  ('e1000000-0000-0000-0000-000000000008', 'Gvantsa Burkadze', 'gvantsa@looper.test', 'gvantsa', 'Advertiser', 'DM'),
  ('e1000000-0000-0000-0000-000000000009', 'Giorgi Beridze', 'giorgi@looper.test', 'giorgi', 'Production', 'Production'),
  ('e1000000-0000-0000-0000-000000000010', 'Nino Tsiklauri', 'nino@looper.test', 'nino', 'Copywriter', 'Copy'),
  ('e1000000-0000-0000-0000-000000000011', 'Salome Gelashvili', 'salome@looper.test', 'salome', 'Delivery Manager', 'DM');

INSERT INTO clients (id, name, industry, tier, status, platforms, am_owner_id) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'კრესტონი', 'ბუღალტერია', 'Standard', 'Active', ARRAY['Facebook','Meta Ads']::text[], 'e1000000-0000-0000-0000-000000000001'),
  ('c1000000-0000-0000-0000-000000000002', 'ESB Group', 'სამშენებლო მასალები', 'Standard', 'Active', ARRAY['Instagram','Facebook','Meta Ads','Tik-Tok']::text[], 'e1000000-0000-0000-0000-000000000005'),
  ('c1000000-0000-0000-0000-000000000003', 'Grande Group', 'სამშენებლო', 'Standard', 'Active', ARRAY['Instagram','Facebook','linkedin']::text[], 'e1000000-0000-0000-0000-000000000001'),
  ('c1000000-0000-0000-0000-000000000004', 'Restaurant Istoria', 'რესტორანი', 'Standard', 'Active', ARRAY['Instagram','Facebook']::text[], 'e1000000-0000-0000-0000-000000000003'),
  ('c1000000-0000-0000-0000-000000000005', 'აბანოთუბანი ჯგუფი', 'საინფორმაციო', 'Strategic', 'Active', ARRAY['Instagram','Tik-Tok','Facebook','YouTube']::text[], 'e1000000-0000-0000-0000-000000000003'),
  ('c1000000-0000-0000-0000-000000000006', 'ტექინსპექტირება უსაფრთხოებისთვის', 'ტექინსპექტირება', 'Standard', 'Active', ARRAY['Instagram','Facebook']::text[], 'e1000000-0000-0000-0000-000000000003'),
  ('c1000000-0000-0000-0000-000000000007', 'Chreli Abano', 'აბანო', 'Standard', 'Active', ARRAY['Facebook','Instagram']::text[], 'e1000000-0000-0000-0000-000000000003'),
  ('c1000000-0000-0000-0000-000000000008', 'Kinge Erekles Bath', 'აბანო', 'Standard', 'Active', ARRAY['Instagram','Facebook']::text[], 'e1000000-0000-0000-0000-000000000003'),
  ('c1000000-0000-0000-0000-000000000009', 'Domenebi.ge', 'ინტერნეტ სერვისი', 'Strategic', 'Active', ARRAY['Facebook','Meta Ads','Google Ads']::text[], 'e1000000-0000-0000-0000-000000000002'),
  ('c1000000-0000-0000-0000-000000000010', 'Mkhatvrebi Developments (Gldani)', 'სამშენებლო', 'Strategic', 'Inactive', ARRAY['Facebook','Instagram','Meta Ads']::text[], 'e1000000-0000-0000-0000-000000000002'),
  ('c1000000-0000-0000-0000-000000000011', 'ავქსონი', 'სამშენებლო', 'Strategic', 'Inactive', ARRAY['Instagram','Tik-Tok','Facebook','YouTube','Meta Ads']::text[], 'e1000000-0000-0000-0000-000000000004'),
  ('c1000000-0000-0000-0000-000000000012', 'Contrust', 'სამშენებლო', 'Standard', 'Active', ARRAY['Facebook','Meta Ads','Instagram']::text[], 'e1000000-0000-0000-0000-000000000002'),
  ('c1000000-0000-0000-0000-000000000013', 'Mkhatvrebi Developments (Gelovani)', 'სამშენებლო', 'Strategic', 'Active', ARRAY['Instagram','Facebook','Meta Ads']::text[], 'e1000000-0000-0000-0000-000000000002'),
  ('c1000000-0000-0000-0000-000000000014', 'Maudi Residence', 'სამშენებლო', 'Strategic', 'Active', ARRAY['Instagram','Tik-Tok','Facebook','Meta Ads']::text[], 'e1000000-0000-0000-0000-000000000004'),
  ('c1000000-0000-0000-0000-000000000015', 'Pillar Samgori', 'სამშენებლო', 'Strategic', 'Active', ARRAY['Instagram','Facebook','Meta Ads']::text[], 'e1000000-0000-0000-0000-000000000002'),
  ('c1000000-0000-0000-0000-000000000016', 'BrightRoad', 'სამშენებლო', 'Strategic', 'Active', ARRAY['Instagram','Facebook','Meta Ads']::text[], 'e1000000-0000-0000-0000-000000000006');

INSERT INTO ad_campaigns (id, name, client_id, am_owner_ids, advertiser_ids, status, start_date, end_date, budget, last_reported) VALUES
  (688, 'ვინ არის დომენის ინვესტორი?', 'c1000000-0000-0000-0000-000000000009', ARRAY['e1000000-0000-0000-0000-000000000002']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007']::uuid[], 'Live', '2026-11-12', NULL, NULL, NULL),
  (684, 'არ დაგავიწყდეს სტატუსი', 'c1000000-0000-0000-0000-000000000009', ARRAY['e1000000-0000-0000-0000-000000000002']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007']::uuid[], 'Live', '2026-11-12', NULL, NULL, '2026-11-15'),
  (763, 'დომენები - 4 სერვისი', 'c1000000-0000-0000-0000-000000000009', ARRAY['e1000000-0000-0000-0000-000000000002']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000008','e1000000-0000-0000-0000-000000000007']::uuid[], 'Tasks Done', '2026-11-18', NULL, 2500, NULL),
  (687, 'ყველაფერი 1 სიტყვაში', 'c1000000-0000-0000-0000-000000000009', ARRAY['e1000000-0000-0000-0000-000000000002']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000008']::uuid[], 'Tasks Done', '2026-11-24', NULL, NULL, NULL),
  (685, 'ახალი 7-ნიშნა დომენი', 'c1000000-0000-0000-0000-000000000009', ARRAY['e1000000-0000-0000-0000-000000000002']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000008']::uuid[], 'Tasks Done', '2026-11-30', NULL, NULL, NULL),
  (474, 'დომენები - ქეისი', 'c1000000-0000-0000-0000-000000000009', ARRAY['e1000000-0000-0000-0000-000000000002']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000008']::uuid[], 'Awaiting Tasks', '2026-10-16', NULL, NULL, NULL),
  (473, 'Cybersquatting', 'c1000000-0000-0000-0000-000000000009', ARRAY['e1000000-0000-0000-0000-000000000002']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000008']::uuid[], 'Awaiting Tasks', '2026-10-16', NULL, NULL, NULL),
  (465, 'ვის უყვარს დომენი', 'c1000000-0000-0000-0000-000000000009', ARRAY['e1000000-0000-0000-0000-000000000002']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000008']::uuid[], 'Awaiting Tasks', '2026-10-19', NULL, NULL, NULL),
  (586, 'BRIGHT ROAD - შეიძინე პრეზიდენტი', 'c1000000-0000-0000-0000-000000000016', ARRAY['e1000000-0000-0000-0000-000000000006','e1000000-0000-0000-0000-000000000005']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007']::uuid[], 'Live', '2026-11-10', NULL, NULL, NULL),
  (585, 'BRIGHT ROAD - ბეტონის პროდუქცია', 'c1000000-0000-0000-0000-000000000016', ARRAY['e1000000-0000-0000-0000-000000000006','e1000000-0000-0000-0000-000000000005']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007']::uuid[], 'Live', '2026-11-05', NULL, NULL, NULL),
  (452, 'BRIGHT ROAD - ნასესხები მოგება', 'c1000000-0000-0000-0000-000000000016', ARRAY['e1000000-0000-0000-0000-000000000006','e1000000-0000-0000-0000-000000000005']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007']::uuid[], 'Live', '2026-10-06', NULL, 1200, '2026-10-14'),
  (376, 'BRIGHT ROAD - ბეტონის სიმტკიცე', 'c1000000-0000-0000-0000-000000000016', ARRAY['e1000000-0000-0000-0000-000000000006','e1000000-0000-0000-0000-000000000005']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007']::uuid[], 'Live', '2026-10-16', NULL, 1800, '2026-10-30'),
  (374, 'BRIGHT ROAD - ეკო პროექტი', 'c1000000-0000-0000-0000-000000000016', ARRAY['e1000000-0000-0000-0000-000000000006','e1000000-0000-0000-0000-000000000005']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007']::uuid[], 'Live', '2026-10-09', NULL, 900, '2026-11-12'),
  (410, 'ESB ვიდეო 1', 'c1000000-0000-0000-0000-000000000002', ARRAY['e1000000-0000-0000-0000-000000000005']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000008']::uuid[], 'Live', '2026-10-28', NULL, 1800, '2026-11-08'),
  (411, 'ESB - პრომო', 'c1000000-0000-0000-0000-000000000002', ARRAY['e1000000-0000-0000-0000-000000000005']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000008']::uuid[], 'Tasks Done', '2026-11-02', NULL, NULL, NULL),
  (420, 'ისტორია - საუზმე', 'c1000000-0000-0000-0000-000000000004', ARRAY['e1000000-0000-0000-0000-000000000003']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007']::uuid[], 'Live', '2026-11-01', NULL, 900, '2026-11-17'),
  (430, 'Maudi Residence - ჩასვლა', 'c1000000-0000-0000-0000-000000000014', ARRAY['e1000000-0000-0000-0000-000000000004']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007','e1000000-0000-0000-0000-000000000008']::uuid[], 'Live', '2026-10-20', NULL, 3000, '2026-10-25'),
  (435, 'Maudi Residence - ზაფხული', 'c1000000-0000-0000-0000-000000000014', ARRAY['e1000000-0000-0000-0000-000000000004']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007']::uuid[], 'Finished', '2026-08-01', '2026-09-30', 2500, '2026-09-28'),
  (440, 'Pillar Samgori - მაღალი სართულები', 'c1000000-0000-0000-0000-000000000015', ARRAY['e1000000-0000-0000-0000-000000000002']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007']::uuid[], 'Live', '2026-10-05', NULL, 1500, '2026-10-12'),
  (450, 'Contrust - სარეკლამო პაკეტი', 'c1000000-0000-0000-0000-000000000012', ARRAY['e1000000-0000-0000-0000-000000000002']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000008']::uuid[], 'Awaiting Tasks', '2026-11-20', NULL, NULL, NULL),
  (455, 'მხატვრები - ლოკაცია', 'c1000000-0000-0000-0000-000000000013', ARRAY['e1000000-0000-0000-0000-000000000002']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000008']::uuid[], 'Live', '2026-11-03', NULL, 1100, '2026-11-16'),
  (460, 'ავქსონი - პრეზენტაცია', 'c1000000-0000-0000-0000-000000000011', ARRAY['e1000000-0000-0000-0000-000000000004']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000007']::uuid[], 'Finished', '2026-06-01', '2026-08-15', 4000, '2026-08-10'),
  (470, 'ტექინსპექტირება - კიბერ', 'c1000000-0000-0000-0000-000000000006', ARRAY['e1000000-0000-0000-0000-000000000003']::uuid[], ARRAY['e1000000-0000-0000-0000-000000000008']::uuid[], 'Live', '2026-11-09', NULL, NULL, NULL);

SELECT setval(pg_get_serial_sequence('ad_campaigns', 'id'), (SELECT max(id) FROM ad_campaigns));

INSERT INTO tasks (title, client_id, campaign_id, stage, priority, department, task_type, assigned_to, deadline, internal_deadline, description,
   bounce_internal, bounce_client, rev_internal, rev_client, delivered_at, forwarded_at, forwarded_by, created_by, created_at) VALUES
  ('ESB Banner Set — Facebook', 'c1000000-0000-0000-0000-000000000002', NULL, 'Designing', 'P2', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-25', '2026-11-23', 'Post/Design for ESB Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000005', now() - interval '9 days'),
  ('ESB Story Template', 'c1000000-0000-0000-0000-000000000002', NULL, 'Internal Review', 'P3', 'Design', 'Story', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-28', '2026-11-26', 'Story for ESB Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000005', now() - interval '9 days'),
  ('ESB Carousel — Product Line', 'c1000000-0000-0000-0000-000000000002', NULL, 'Sent to client', 'P2', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-21', '2026-11-19', 'Post/Design for ESB Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000005', now() - interval '9 days'),
  ('ESB Copy — Georgian', 'c1000000-0000-0000-0000-000000000002', NULL, 'Not started', 'P4', 'Copy', 'Copy', ARRAY['e1000000-0000-0000-0000-000000000010']::uuid[], '2026-12-05', '2026-12-03', 'Copy for ESB Group.
Key message, sizes / duration, references and tone of voice go here.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000005', now() - interval '9 days'),
  ('ESB Product Reel', 'c1000000-0000-0000-0000-000000000002', NULL, 'Editing', 'P2', 'Production', 'Reel', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-30', '2026-11-28', 'Reel for ESB Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000005', now() - interval '9 days'),
  ('ESB Hero Video 30s', 'c1000000-0000-0000-0000-000000000002', NULL, 'Motion', 'P1', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009','e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-22', '2026-11-20', 'Video for ESB Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000005', now() - interval '9 days'),
  ('Domenebi — Hero Video', 'c1000000-0000-0000-0000-000000000009', NULL, 'Motion', 'P1', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-22', '2026-11-20', 'Video for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Domenebi — Reel 15s', 'c1000000-0000-0000-0000-000000000009', NULL, 'Editing', 'P1', 'Production', 'Reel', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-18', '2026-11-16', 'Reel for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Domenebi — Story Ad Set', 'c1000000-0000-0000-0000-000000000009', NULL, 'Designing', 'P2', 'Design', 'Story', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-24', '2026-11-22', 'Story for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Domenebi — Copy Headlines', 'c1000000-0000-0000-0000-000000000009', NULL, 'Bounced', 'P1', 'Copy', 'Copy', ARRAY['e1000000-0000-0000-0000-000000000010']::uuid[], '2026-11-17', '2026-11-15', 'Copy for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.', true, false, 2, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Domenebi — Thumbnails x6', 'c1000000-0000-0000-0000-000000000009', NULL, 'Sent to client', 'P2', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-21', '2026-11-19', 'Post/Design for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Domenebi — Long-form Video', 'c1000000-0000-0000-0000-000000000009', 763, 'Delivered', 'P2', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-18', '2026-11-16', 'Video for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-11-18T12:00:00+04', now() - interval '0 days', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Cybersquatting — Explainer Copy', 'c1000000-0000-0000-0000-000000000009', NULL, 'Not started', 'P3', 'Copy', 'Copy', ARRAY['e1000000-0000-0000-0000-000000000010']::uuid[], '2026-11-27', '2026-11-25', 'Copy for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Cybersquatting — Static Ads', 'c1000000-0000-0000-0000-000000000009', NULL, 'Designing', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-26', '2026-11-24', 'Post/Design for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('BrightRoad — Key Visual', 'c1000000-0000-0000-0000-000000000016', NULL, 'Internal Review', 'P1', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-20', '2026-11-18', 'Post/Design for BrightRoad.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 1, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000006', now() - interval '9 days'),
  ('BrightRoad — Campaign Video', 'c1000000-0000-0000-0000-000000000016', NULL, 'Motion', 'P1', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009','e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-21', '2026-11-19', 'Video for BrightRoad.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000006', now() - interval '9 days'),
  ('BrightRoad — Story Pack x4', 'c1000000-0000-0000-0000-000000000016', NULL, 'Not started', 'P3', 'Design', 'Story', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-28', '2026-11-26', 'Story for BrightRoad.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000006', now() - interval '9 days'),
  ('BrightRoad — Site Shoot', 'c1000000-0000-0000-0000-000000000016', NULL, 'Filming', 'P2', 'Production', 'Photo', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-23', '2026-11-21', 'Photo for BrightRoad.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000006', now() - interval '9 days'),
  ('BrightRoad — Presentation Video', 'c1000000-0000-0000-0000-000000000016', NULL, 'Shoot Readiness', 'P2', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-12-02', '2026-11-30', 'Video for BrightRoad.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000006', now() - interval '9 days'),
  ('BrightRoad — Presentation Copy', 'c1000000-0000-0000-0000-000000000016', 586, 'Delivered', 'P3', 'Copy', 'Copy', ARRAY['e1000000-0000-0000-0000-000000000010']::uuid[], '2026-11-14', '2026-11-12', 'Copy for BrightRoad.
Key message, sizes / duration, references and tone of voice go here.', false, false, 0, 0, '2026-11-14T12:00:00+04', now() - interval '3 days', 'e1000000-0000-0000-0000-000000000006', 'e1000000-0000-0000-0000-000000000006', now() - interval '9 days'),
  ('Maudi — Hero Visual', 'c1000000-0000-0000-0000-000000000014', 430, 'Delivered', 'P2', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-10', '2026-11-08', 'Post/Design for Maudi Residence.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-11-10T12:00:00+04', now() - interval '3 days', 'e1000000-0000-0000-0000-000000000004', 'e1000000-0000-0000-0000-000000000004', now() - interval '9 days'),
  ('Maudi — Reel Edit', 'c1000000-0000-0000-0000-000000000014', NULL, 'Sent to client', 'P2', 'Production', 'Reel', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-22', '2026-11-20', 'Reel for Maudi Residence.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000004', now() - interval '9 days'),
  ('Maudi — Arrival Video', 'c1000000-0000-0000-0000-000000000014', NULL, 'Editing', 'P2', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-26', '2026-11-24', 'Video for Maudi Residence.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000004', now() - interval '9 days'),
  ('Maudi — OOH Billboard', 'c1000000-0000-0000-0000-000000000014', NULL, 'Archive', 'P4', 'Design', 'OOH', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-10-28', '2026-10-26', 'OOH for Maudi Residence.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-10-28T12:00:00+04', NULL, NULL, 'e1000000-0000-0000-0000-000000000004', now() - interval '9 days'),
  ('Maudi — Story Pack', 'c1000000-0000-0000-0000-000000000014', NULL, 'Bounced', 'P2', 'Design', 'Story', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-19', '2026-11-17', 'Story for Maudi Residence.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, true, 0, 1, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000004', now() - interval '9 days'),
  ('Istoria — Feed Post x4', 'c1000000-0000-0000-0000-000000000004', NULL, 'Designing', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-26', '2026-11-24', 'Post/Design for Restaurant Istoria.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000003', now() - interval '9 days'),
  ('Istoria — Breakfast Reel', 'c1000000-0000-0000-0000-000000000004', NULL, 'Not started', 'P3', 'Production', 'Reel', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-12-01', '2026-11-29', 'Reel for Restaurant Istoria.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000003', now() - interval '9 days'),
  ('Contrust — Phase 2 Video', 'c1000000-0000-0000-0000-000000000012', NULL, 'Editing', 'P2', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-24', '2026-11-22', 'Video for Contrust.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Contrust — Story Pack', 'c1000000-0000-0000-0000-000000000012', NULL, 'Not started', 'P3', 'Design', 'Story', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-12-05', '2026-12-03', 'Story for Contrust.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Contrust — Headlines', 'c1000000-0000-0000-0000-000000000012', NULL, 'Approved', 'P3', 'Copy', 'Copy', ARRAY['e1000000-0000-0000-0000-000000000010']::uuid[], '2026-12-05', '2026-12-03', 'Copy for Contrust.
Key message, sizes / duration, references and tone of voice go here.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Pillar — Shoot Plan', 'c1000000-0000-0000-0000-000000000015', NULL, 'Shoot Readiness', 'P2', 'Production', 'Photo', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-30', '2026-11-28', 'Photo for Pillar Samgori.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Pillar — Tower Walkthrough', 'c1000000-0000-0000-0000-000000000015', 440, 'Delivered', 'P2', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-06', '2026-11-04', 'Video for Pillar Samgori.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-11-06T12:00:00+04', now() - interval '3 days', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Mkhatvrebi — Location Story x3', 'c1000000-0000-0000-0000-000000000013', NULL, 'Designing', 'P2', 'Design', 'Story', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-25', '2026-11-23', 'Story for Mkhatvrebi Developments (Gelovani).
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Mkhatvrebi — Teaser', 'c1000000-0000-0000-0000-000000000013', NULL, 'Motion', 'P3', 'Production', 'Animation', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-29', '2026-11-27', 'Animation for Mkhatvrebi Developments (Gelovani).
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000002', now() - interval '9 days'),
  ('Grande — LinkedIn Banner', 'c1000000-0000-0000-0000-000000000003', NULL, 'Archive', 'P4', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-03', '2026-11-01', 'Post/Design for Grande Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-11-03T12:00:00+04', NULL, NULL, 'e1000000-0000-0000-0000-000000000001', now() - interval '9 days'),
  ('Grande — Feed Post Copy', 'c1000000-0000-0000-0000-000000000003', NULL, 'Internal Review', 'P3', 'Copy', 'Copy', ARRAY['e1000000-0000-0000-0000-000000000010']::uuid[], '2026-11-20', '2026-11-18', 'Copy for Grande Group.
Key message, sizes / duration, references and tone of voice go here.', false, false, 0, 0, NULL, NULL, NULL, 'e1000000-0000-0000-0000-000000000001', now() - interval '9 days'),
  ('Kreston — Training Video', 'c1000000-0000-0000-0000-000000000001', NULL, 'Archive', 'P4', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-09-22', '2026-09-20', 'Video for კრესტონი.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-09-22T12:00:00+04', NULL, NULL, 'e1000000-0000-0000-0000-000000000001', now() - interval '9 days');

INSERT INTO tasks (title, client_id, campaign_id, stage, priority, department, task_type, assigned_to, deadline, internal_deadline, description,
   bounce_internal, bounce_client, rev_internal, rev_client, delivered_at, forwarded_at, forwarded_by, created_by, created_at) VALUES
  ('Restaurant — Post/Design #1', 'c1000000-0000-0000-0000-000000000004', NULL, 'Archive', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-09-11', '2026-09-10', 'Post/Design for Restaurant Istoria.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-09-11T15:08:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-09-03T15:08:00.000Z'),
  ('ტექინსპექტირება — Post/Design #2', 'c1000000-0000-0000-0000-000000000006', 470, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-09-24', '2026-09-23', 'Post/Design for ტექინსპექტირება უსაფრთხოებისთვის.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 1, 1, '2026-09-24T10:55:00.000Z', '2026-09-25T10:55:00.000Z', 'e1000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0000-000000000003', '2026-09-12T10:55:00.000Z'),
  ('ტექინსპექტირება — Reel #3', 'c1000000-0000-0000-0000-000000000006', NULL, 'Archive', 'P3', 'Production', 'Reel', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-08-14', '2026-08-13', 'Reel for ტექინსპექტირება უსაფრთხოებისთვის.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-08-14T10:58:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-08-06T10:58:00.000Z'),
  ('Pillar — Post/Design #4', 'c1000000-0000-0000-0000-000000000015', 440, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-10-22', '2026-10-21', 'Post/Design for Pillar Samgori.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 1, '2026-10-22T08:27:00.000Z', '2026-10-23T08:27:00.000Z', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', '2026-10-14T08:27:00.000Z'),
  ('Mkhatvrebi — Video #5', 'c1000000-0000-0000-0000-000000000013', NULL, 'Archive', 'P3', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-09-29', '2026-09-28', 'Video for Mkhatvrebi Developments (Gelovani).
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 1, 0, '2026-09-29T11:16:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-09-19T11:16:00.000Z'),
  ('Chreli — Reel #6', 'c1000000-0000-0000-0000-000000000007', NULL, 'Delivered', 'P3', 'Production', 'Reel', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-09', '2026-11-08', 'Reel for Chreli Abano.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-11-09T15:06:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-10-31T15:06:00.000Z'),
  ('ESB — Animation #7', 'c1000000-0000-0000-0000-000000000002', NULL, 'Delivered', 'P3', 'Production', 'Animation', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-08-12', '2026-08-11', 'Animation for ESB Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 1, '2026-08-12T11:35:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000005', '2026-08-01T11:35:00.000Z'),
  ('Contrust — Video #8', 'c1000000-0000-0000-0000-000000000012', NULL, 'Delivered', 'P3', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-08-11', '2026-08-10', 'Video for Contrust.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-08-11T11:31:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-08-08T11:31:00.000Z'),
  ('Domenebi.ge — Reel #9', 'c1000000-0000-0000-0000-000000000009', 688, 'Delivered', 'P3', 'Production', 'Reel', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-08-10', '2026-08-09', 'Reel for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-08-10T11:37:00.000Z', '2026-08-11T11:37:00.000Z', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', '2026-08-02T11:37:00.000Z'),
  ('Mkhatvrebi — Photo #10', 'c1000000-0000-0000-0000-000000000013', 455, 'Delivered', 'P3', 'Production', 'Photo', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-09-01', '2026-08-31', 'Photo for Mkhatvrebi Developments (Gelovani).
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-09-01T12:13:00.000Z', '2026-09-02T12:13:00.000Z', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', '2026-08-26T12:13:00.000Z'),
  ('BrightRoad — Video #11', 'c1000000-0000-0000-0000-000000000016', NULL, 'Delivered', 'P3', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-08-25', '2026-08-24', 'Video for BrightRoad.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 1, '2026-08-25T10:55:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000006', '2026-08-19T10:55:00.000Z'),
  ('Domenebi.ge — Video #12', 'c1000000-0000-0000-0000-000000000009', NULL, 'Delivered', 'P3', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-08-24', '2026-08-23', 'Video for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 1, '2026-08-24T14:45:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-08-17T14:45:00.000Z'),
  ('ESB — Video #13', 'c1000000-0000-0000-0000-000000000002', NULL, 'Archive', 'P3', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-09-09', '2026-09-08', 'Video for ESB Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 2, 0, '2026-09-09T09:22:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000005', '2026-09-05T09:22:00.000Z'),
  ('Pillar — Post/Design #14', 'c1000000-0000-0000-0000-000000000015', 440, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-09-09', '2026-09-08', 'Post/Design for Pillar Samgori.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 1, 0, '2026-09-09T10:40:00.000Z', '2026-09-10T10:40:00.000Z', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', '2026-09-06T10:40:00.000Z'),
  ('Maudi — Reel #15', 'c1000000-0000-0000-0000-000000000014', 435, 'Delivered', 'P3', 'Production', 'Reel', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-01', '2026-10-31', 'Reel for Maudi Residence.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 1, 0, '2026-11-01T15:57:00.000Z', '2026-11-02T15:57:00.000Z', 'e1000000-0000-0000-0000-000000000004', 'e1000000-0000-0000-0000-000000000004', '2026-10-23T15:57:00.000Z'),
  ('Domenebi.ge — Post/Design #16', 'c1000000-0000-0000-0000-000000000009', 474, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-09-28', '2026-09-27', 'Post/Design for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-09-28T09:54:00.000Z', '2026-09-29T09:54:00.000Z', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', '2026-09-19T09:54:00.000Z'),
  ('ESB — Photo #17', 'c1000000-0000-0000-0000-000000000002', NULL, 'Delivered', 'P3', 'Production', 'Photo', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-09-16', '2026-09-15', 'Photo for ESB Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-09-16T11:33:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000005', '2026-09-04T11:33:00.000Z'),
  ('Domenebi.ge — Post/Design #18', 'c1000000-0000-0000-0000-000000000009', NULL, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-10-16', '2026-10-15', 'Post/Design for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-10-16T11:16:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-10-13T11:16:00.000Z'),
  ('Domenebi.ge — Photo #19', 'c1000000-0000-0000-0000-000000000009', NULL, 'Delivered', 'P3', 'Production', 'Photo', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-08-22', '2026-08-21', 'Photo for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-08-22T13:31:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-08-16T13:31:00.000Z'),
  ('ESB — Animation #20', 'c1000000-0000-0000-0000-000000000002', 410, 'Delivered', 'P3', 'Production', 'Animation', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-10-03', '2026-10-02', 'Animation for ESB Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-10-03T09:43:00.000Z', '2026-10-04T09:43:00.000Z', 'e1000000-0000-0000-0000-000000000005', 'e1000000-0000-0000-0000-000000000005', '2026-09-28T09:43:00.000Z'),
  ('BrightRoad — Reel #21', 'c1000000-0000-0000-0000-000000000016', 586, 'Delivered', 'P3', 'Production', 'Reel', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-10-31', '2026-10-30', 'Reel for BrightRoad.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 1, 0, '2026-10-31T13:28:00.000Z', '2026-11-01T13:28:00.000Z', 'e1000000-0000-0000-0000-000000000006', 'e1000000-0000-0000-0000-000000000006', '2026-10-25T13:28:00.000Z'),
  ('ESB — Reel #22', 'c1000000-0000-0000-0000-000000000002', 411, 'Delivered', 'P3', 'Production', 'Reel', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-10-27', '2026-10-26', 'Reel for ESB Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 1, '2026-10-27T13:00:00.000Z', '2026-10-28T13:00:00.000Z', 'e1000000-0000-0000-0000-000000000005', 'e1000000-0000-0000-0000-000000000005', '2026-10-20T13:00:00.000Z'),
  ('Chreli — Story #23', 'c1000000-0000-0000-0000-000000000007', NULL, 'Delivered', 'P3', 'Design', 'Story', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-10-25', '2026-10-24', 'Story for Chreli Abano.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-10-25T13:58:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-10-20T13:58:00.000Z'),
  ('Chreli — Post/Design #24', 'c1000000-0000-0000-0000-000000000007', NULL, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-10-29', '2026-10-28', 'Post/Design for Chreli Abano.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-10-29T11:25:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-10-25T11:25:00.000Z'),
  ('Domenebi.ge — Animation #25', 'c1000000-0000-0000-0000-000000000009', 474, 'Delivered', 'P3', 'Production', 'Animation', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-10-30', '2026-10-29', 'Animation for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-10-30T15:23:00.000Z', '2026-10-31T15:23:00.000Z', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', '2026-10-25T15:23:00.000Z'),
  ('Contrust — Video #26', 'c1000000-0000-0000-0000-000000000012', 450, 'Delivered', 'P3', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-09-19', '2026-09-18', 'Video for Contrust.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-09-19T08:40:00.000Z', '2026-09-20T08:40:00.000Z', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', '2026-09-07T08:40:00.000Z'),
  ('Maudi — Animation #27', 'c1000000-0000-0000-0000-000000000014', 435, 'Delivered', 'P3', 'Production', 'Animation', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-09-16', '2026-09-15', 'Animation for Maudi Residence.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 1, '2026-09-16T09:25:00.000Z', '2026-09-17T09:25:00.000Z', 'e1000000-0000-0000-0000-000000000004', 'e1000000-0000-0000-0000-000000000004', '2026-09-12T09:25:00.000Z'),
  ('Mkhatvrebi — Photo #28', 'c1000000-0000-0000-0000-000000000013', 455, 'Delivered', 'P3', 'Production', 'Photo', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-08-23', '2026-08-22', 'Photo for Mkhatvrebi Developments (Gelovani).
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-08-23T10:16:00.000Z', '2026-08-24T10:16:00.000Z', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', '2026-08-13T10:16:00.000Z'),
  ('Mkhatvrebi — Video #29', 'c1000000-0000-0000-0000-000000000013', NULL, 'Delivered', 'P3', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-09-10', '2026-09-09', 'Video for Mkhatvrebi Developments (Gelovani).
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 1, 0, '2026-09-10T08:30:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-08-29T08:30:00.000Z'),
  ('Contrust — Video #30', 'c1000000-0000-0000-0000-000000000012', 450, 'Delivered', 'P3', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-10-16', '2026-10-15', 'Video for Contrust.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-10-16T15:50:00.000Z', '2026-10-17T15:50:00.000Z', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', '2026-10-05T15:50:00.000Z'),
  ('Grande — Video #31', 'c1000000-0000-0000-0000-000000000003', NULL, 'Delivered', 'P3', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-08-23', '2026-08-22', 'Video for Grande Group.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 1, '2026-08-23T08:09:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000001', '2026-08-17T08:09:00.000Z'),
  ('Domenebi.ge — Post/Design #32', 'c1000000-0000-0000-0000-000000000009', NULL, 'Archive', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-11', '2026-11-10', 'Post/Design for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-11-11T09:22:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-11-01T09:22:00.000Z'),
  ('Restaurant — Post/Design #33', 'c1000000-0000-0000-0000-000000000004', NULL, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-09-16', '2026-09-15', 'Post/Design for Restaurant Istoria.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 2, 0, '2026-09-16T12:25:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-09-11T12:25:00.000Z'),
  ('BrightRoad — Video #34', 'c1000000-0000-0000-0000-000000000016', NULL, 'Delivered', 'P3', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-08-05', '2026-08-04', 'Video for BrightRoad.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 1, 0, '2026-08-05T14:03:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000006', '2026-07-30T14:03:00.000Z'),
  ('Kinge — Post/Design #35', 'c1000000-0000-0000-0000-000000000008', NULL, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-10-23', '2026-10-22', 'Post/Design for Kinge Erekles Bath.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-10-23T10:12:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-10-14T10:12:00.000Z'),
  ('Chreli — Post/Design #36', 'c1000000-0000-0000-0000-000000000007', NULL, 'Archive', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-09-17', '2026-09-16', 'Post/Design for Chreli Abano.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 1, '2026-09-17T14:07:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-09-09T14:07:00.000Z'),
  ('აბანოთუბანი — Post/Design #37', 'c1000000-0000-0000-0000-000000000005', NULL, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-10-20', '2026-10-19', 'Post/Design for აბანოთუბანი ჯგუფი.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 2, 0, '2026-10-20T12:17:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-10-11T12:17:00.000Z'),
  ('ტექინსპექტირება — Photo #38', 'c1000000-0000-0000-0000-000000000006', 470, 'Delivered', 'P3', 'Production', 'Photo', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-08-04', '2026-08-03', 'Photo for ტექინსპექტირება უსაფრთხოებისთვის.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-08-04T08:31:00.000Z', '2026-08-05T08:31:00.000Z', 'e1000000-0000-0000-0000-000000000003', 'e1000000-0000-0000-0000-000000000003', '2026-07-24T08:31:00.000Z'),
  ('აბანოთუბანი — Story #39', 'c1000000-0000-0000-0000-000000000005', NULL, 'Delivered', 'P3', 'Design', 'Story', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-08-31', '2026-08-30', 'Story for აბანოთუბანი ჯგუფი.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 1, 0, '2026-08-31T15:07:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-08-28T15:07:00.000Z'),
  ('Domenebi.ge — Video #40', 'c1000000-0000-0000-0000-000000000009', 473, 'Delivered', 'P3', 'Production', 'Video', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-10-17', '2026-10-16', 'Video for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 1, 0, '2026-10-17T11:29:00.000Z', '2026-10-18T11:29:00.000Z', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', '2026-10-05T11:29:00.000Z'),
  ('Domenebi.ge — Story #41', 'c1000000-0000-0000-0000-000000000009', NULL, 'Delivered', 'P3', 'Design', 'Story', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-09-30', '2026-09-29', 'Story for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 2, 0, '2026-09-30T11:31:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-09-18T11:31:00.000Z'),
  ('Domenebi.ge — Post/Design #42', 'c1000000-0000-0000-0000-000000000009', NULL, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-10-23', '2026-10-22', 'Post/Design for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-10-23T09:36:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-10-14T09:36:00.000Z'),
  ('ტექინსპექტირება — Copy #43', 'c1000000-0000-0000-0000-000000000006', NULL, 'Delivered', 'P3', 'Copy', 'Copy', ARRAY['e1000000-0000-0000-0000-000000000010']::uuid[], '2026-11-04', '2026-11-03', 'Copy for ტექინსპექტირება უსაფრთხოებისთვის.
Key message, sizes / duration, references and tone of voice go here.', false, false, 0, 0, '2026-11-04T14:42:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-10-31T14:42:00.000Z'),
  ('აბანოთუბანი — Post/Design #44', 'c1000000-0000-0000-0000-000000000005', NULL, 'Archive', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-09-25', '2026-09-24', 'Post/Design for აბანოთუბანი ჯგუფი.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-09-25T08:10:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-09-19T08:10:00.000Z'),
  ('Domenebi.ge — Copy #45', 'c1000000-0000-0000-0000-000000000009', 473, 'Delivered', 'P3', 'Copy', 'Copy', ARRAY['e1000000-0000-0000-0000-000000000010']::uuid[], '2026-10-11', '2026-10-10', 'Copy for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.', false, false, 0, 0, '2026-10-11T13:53:00.000Z', '2026-10-12T13:53:00.000Z', 'e1000000-0000-0000-0000-000000000002', 'e1000000-0000-0000-0000-000000000002', '2026-09-30T13:53:00.000Z'),
  ('Chreli — Animation #46', 'c1000000-0000-0000-0000-000000000007', NULL, 'Delivered', 'P3', 'Production', 'Animation', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-10-18', '2026-10-17', 'Animation for Chreli Abano.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-10-18T15:00:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000003', '2026-10-09T15:00:00.000Z'),
  ('Mkhatvrebi — Post/Design #47', 'c1000000-0000-0000-0000-000000000013', NULL, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-11-12', '2026-11-11', 'Post/Design for Mkhatvrebi Developments (Gelovani).
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 1, 0, '2026-11-12T10:41:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-10-31T10:41:00.000Z'),
  ('BrightRoad — Post/Design #48', 'c1000000-0000-0000-0000-000000000016', NULL, 'Archive', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-09-08', '2026-09-07', 'Post/Design for BrightRoad.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-09-08T11:43:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000006', '2026-09-02T11:43:00.000Z'),
  ('Contrust — Animation #49', 'c1000000-0000-0000-0000-000000000012', NULL, 'Delivered', 'P3', 'Production', 'Animation', ARRAY['e1000000-0000-0000-0000-000000000009']::uuid[], '2026-11-05', '2026-11-04', 'Animation for Contrust.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-11-05T09:09:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-10-28T09:09:00.000Z'),
  ('Domenebi.ge — Post/Design #50', 'c1000000-0000-0000-0000-000000000009', NULL, 'Delivered', 'P3', 'Design', 'Post/Design', ARRAY['e1000000-0000-0000-0000-000000000006']::uuid[], '2026-08-08', '2026-08-07', 'Post/Design for Domenebi.ge.
Key message, sizes / duration, references and tone of voice go here.
Caption (Georgian): ახალი კამპანია — გაიგეთ მეტი ჩვენს გვერდზე. CTA: Learn more.', false, false, 0, 0, '2026-08-08T09:09:00.000Z', NULL, NULL, 'e1000000-0000-0000-0000-000000000002', '2026-08-04T09:09:00.000Z');

UPDATE tasks SET brief_data = '{"objective":"Make people stop scrolling in the first 3 seconds and remember the brand.","concept":"Open on the product close-up, cut to the team on site, end on the logo. Voice-over in Georgian.","format":"30 s · 16:9 master + 9:16 cut","footage":[{"label":"Raw footage (Drive)","url":"https://drive.google.com/drive/folders/looper-demo-footage"}],"refs":[{"label":"Tone reference","url":"https://www.youtube.com/watch?v=looper-demo"}],"deliver":[{"text":"16:9 master","done":true},{"text":"9:16 vertical cut","done":false},{"text":"Subtitles (GE + EN)","done":false}]}'::jsonb WHERE title IN ('ESB Hero Video 30s', 'Domenebi — Hero Video');

UPDATE tasks SET brief_data = '{"objective":"Announce the new product line on Facebook and Instagram.","message":"ახალი კოლექცია უკვე აქ არის. CTA: გაიგეთ მეტი.","format":"1080×1350 feed · 1080×1920 story","assets":[{"label":"Brand fonts (Drive)","url":"https://drive.google.com/drive/folders/looper-demo-fonts"}],"must":[{"text":"Logo top-left","done":true},{"text":"Call to action button","done":false}]}'::jsonb WHERE title IN ('ESB Banner Set — Facebook', 'BrightRoad — Key Visual');

INSERT INTO revision_log (task_id, bounce_type, note, logged_by, created_at)
SELECT id, 'internal', 'Pacing is too slow', 'e1000000-0000-0000-0000-000000000003'::uuid, '2026-09-17T06:16:09.914Z'::timestamptz FROM tasks WHERE title = 'ტექინსპექტირება — Post/Design #2'
UNION ALL SELECT id, 'client', 'Client changed the offer', 'e1000000-0000-0000-0000-000000000003'::uuid, '2026-09-17T00:32:02.211Z'::timestamptz FROM tasks WHERE title = 'ტექინსპექტირება — Post/Design #2'
UNION ALL SELECT id, 'client', 'Client wants a shorter cut', 'e1000000-0000-0000-0000-000000000002'::uuid, '2026-10-17T06:17:54.535Z'::timestamptz FROM tasks WHERE title = 'Pillar — Post/Design #4'
UNION ALL SELECT id, 'internal', 'Logo too small', 'e1000000-0000-0000-0000-000000000002'::uuid, '2026-09-23T13:38:39.776Z'::timestamptz FROM tasks WHERE title = 'Mkhatvrebi — Video #5'
UNION ALL SELECT id, 'client', 'Colours need to be calmer', 'e1000000-0000-0000-0000-000000000005'::uuid, '2026-08-05T05:22:34.101Z'::timestamptz FROM tasks WHERE title = 'ESB — Animation #7'
UNION ALL SELECT id, 'client', 'Colours need to be calmer', 'e1000000-0000-0000-0000-000000000006'::uuid, '2026-08-24T03:36:47.733Z'::timestamptz FROM tasks WHERE title = 'BrightRoad — Video #11'
UNION ALL SELECT id, 'client', 'Client wants a shorter cut', 'e1000000-0000-0000-0000-000000000002'::uuid, '2026-08-20T22:24:33.260Z'::timestamptz FROM tasks WHERE title = 'Domenebi.ge — Video #12'
UNION ALL SELECT id, 'internal', 'Logo too small', 'e1000000-0000-0000-0000-000000000005'::uuid, '2026-09-06T23:44:17.296Z'::timestamptz FROM tasks WHERE title = 'ESB — Video #13'
UNION ALL SELECT id, 'internal', 'Typo in the headline', 'e1000000-0000-0000-0000-000000000005'::uuid, '2026-09-07T15:08:19.291Z'::timestamptz FROM tasks WHERE title = 'ESB — Video #13'
UNION ALL SELECT id, 'internal', 'Wrong font', 'e1000000-0000-0000-0000-000000000002'::uuid, '2026-09-08T15:27:04.782Z'::timestamptz FROM tasks WHERE title = 'Pillar — Post/Design #14'
UNION ALL SELECT id, 'internal', 'Wrong font', 'e1000000-0000-0000-0000-000000000004'::uuid, '2026-10-27T19:14:00.376Z'::timestamptz FROM tasks WHERE title = 'Maudi — Reel #15'
UNION ALL SELECT id, 'internal', 'Colours off-brand', 'e1000000-0000-0000-0000-000000000006'::uuid, '2026-10-28T17:17:46.914Z'::timestamptz FROM tasks WHERE title = 'BrightRoad — Reel #21'
UNION ALL SELECT id, 'client', 'Colours need to be calmer', 'e1000000-0000-0000-0000-000000000005'::uuid, '2026-10-26T02:23:07.504Z'::timestamptz FROM tasks WHERE title = 'ESB — Reel #22'
UNION ALL SELECT id, 'client', 'Client changed the offer', 'e1000000-0000-0000-0000-000000000004'::uuid, '2026-09-13T17:07:34.774Z'::timestamptz FROM tasks WHERE title = 'Maudi — Animation #27'
UNION ALL SELECT id, 'internal', 'Typo in the headline', 'e1000000-0000-0000-0000-000000000002'::uuid, '2026-09-06T22:25:35.143Z'::timestamptz FROM tasks WHERE title = 'Mkhatvrebi — Video #29'
UNION ALL SELECT id, 'client', 'Client changed the offer', 'e1000000-0000-0000-0000-000000000001'::uuid, '2026-08-21T23:17:45.527Z'::timestamptz FROM tasks WHERE title = 'Grande — Video #31'
UNION ALL SELECT id, 'internal', 'Wrong font', 'e1000000-0000-0000-0000-000000000003'::uuid, '2026-09-15T12:21:35.838Z'::timestamptz FROM tasks WHERE title = 'Restaurant — Post/Design #33'
UNION ALL SELECT id, 'internal', 'Typo in the headline', 'e1000000-0000-0000-0000-000000000003'::uuid, '2026-09-13T10:16:34.052Z'::timestamptz FROM tasks WHERE title = 'Restaurant — Post/Design #33'
UNION ALL SELECT id, 'internal', 'Logo too small', 'e1000000-0000-0000-0000-000000000006'::uuid, '2026-08-04T07:09:29.311Z'::timestamptz FROM tasks WHERE title = 'BrightRoad — Video #34'
UNION ALL SELECT id, 'client', 'Colours need to be calmer', 'e1000000-0000-0000-0000-000000000003'::uuid, '2026-09-13T11:41:28.088Z'::timestamptz FROM tasks WHERE title = 'Chreli — Post/Design #36'
UNION ALL SELECT id, 'internal', 'Colours off-brand', 'e1000000-0000-0000-0000-000000000003'::uuid, '2026-10-15T00:56:27.498Z'::timestamptz FROM tasks WHERE title = 'აბანოთუბანი — Post/Design #37'
UNION ALL SELECT id, 'internal', 'Typo in the headline', 'e1000000-0000-0000-0000-000000000003'::uuid, '2026-10-14T08:45:12.180Z'::timestamptz FROM tasks WHERE title = 'აბანოთუბანი — Post/Design #37'
UNION ALL SELECT id, 'internal', 'Typo in the headline', 'e1000000-0000-0000-0000-000000000003'::uuid, '2026-08-29T13:50:11.976Z'::timestamptz FROM tasks WHERE title = 'აბანოთუბანი — Story #39'
UNION ALL SELECT id, 'internal', 'Wrong font', 'e1000000-0000-0000-0000-000000000002'::uuid, '2026-10-11T13:56:23.114Z'::timestamptz FROM tasks WHERE title = 'Domenebi.ge — Video #40'
UNION ALL SELECT id, 'internal', 'Pacing is too slow', 'e1000000-0000-0000-0000-000000000002'::uuid, '2026-09-27T18:54:12.958Z'::timestamptz FROM tasks WHERE title = 'Domenebi.ge — Story #41'
UNION ALL SELECT id, 'internal', 'Logo too small', 'e1000000-0000-0000-0000-000000000002'::uuid, '2026-09-24T21:06:29.323Z'::timestamptz FROM tasks WHERE title = 'Domenebi.ge — Story #41'
UNION ALL SELECT id, 'internal', 'Colours off-brand', 'e1000000-0000-0000-0000-000000000002'::uuid, '2026-11-08T02:09:53.077Z'::timestamptz FROM tasks WHERE title = 'Mkhatvrebi — Post/Design #47';

INSERT INTO revision_log (task_id, bounce_type, note, logged_by)
SELECT id, 'internal', 'Headlines are off-brand — rewrite with the new tone of voice.', 'e1000000-0000-0000-0000-000000000002'::uuid FROM tasks WHERE title = 'Domenebi — Copy Headlines'
UNION ALL SELECT id, 'internal', 'Legal flagged the claim in headline 3.', 'e1000000-0000-0000-0000-000000000002'::uuid FROM tasks WHERE title = 'Domenebi — Copy Headlines'
UNION ALL SELECT id, 'client', 'Client wants a calmer colour palette.', 'e1000000-0000-0000-0000-000000000004'::uuid FROM tasks WHERE title = 'Maudi — Story Pack'
UNION ALL SELECT id, 'internal', 'Logo too small in the top-left.', 'e1000000-0000-0000-0000-000000000006'::uuid FROM tasks WHERE title = 'BrightRoad — Key Visual';

INSERT INTO task_attachments (task_id, file_name, file_url, uploaded_by)
SELECT id, 'Final video (Drive)', 'https://drive.google.com/file/d/looper-demo-final-video', 'e1000000-0000-0000-0000-000000000009'::uuid FROM tasks WHERE title = 'Pillar — Tower Walkthrough'
UNION ALL SELECT id, 'Hero visual 1080x1350', 'https://drive.google.com/file/d/looper-demo-hero-visual', 'e1000000-0000-0000-0000-000000000006'::uuid FROM tasks WHERE title = 'Maudi — Hero Visual'
UNION ALL SELECT id, 'Presentation copy (Doc)', 'https://docs.google.com/document/d/looper-demo-copy', 'e1000000-0000-0000-0000-000000000010'::uuid FROM tasks WHERE title = 'BrightRoad — Presentation Copy';

INSERT INTO task_comments (task_id, author_id, body, created_at)
SELECT id, 'e1000000-0000-0000-0000-000000000002'::uuid, 'Please use the new brand fonts from the shared Drive folder.', now() - interval '3 days' FROM tasks WHERE title = 'ESB Banner Set — Facebook'
UNION ALL SELECT id, 'e1000000-0000-0000-0000-000000000006'::uuid, 'Done — waiting for the Georgian copy before finalizing.', now() - interval '2 days' FROM tasks WHERE title = 'ESB Banner Set — Facebook'
UNION ALL SELECT id, 'e1000000-0000-0000-0000-000000000005'::uuid, 'Client asked for the first 3 seconds to be punchier. @giorgi @tatia can we get a motion pass by Friday?', now() - interval '5 hours' FROM tasks WHERE title = 'ESB Hero Video 30s'
UNION ALL SELECT id, 'e1000000-0000-0000-0000-000000000002'::uuid, '@giorgi please cut the intro to 3 seconds — the client wants it punchier.', now() - interval '2 hours' FROM tasks WHERE title = 'Domenebi — Hero Video'
UNION ALL SELECT id, 'e1000000-0000-0000-0000-000000000004'::uuid, '@tatia the client wants a calmer palette, see the revision note. cc @salome', now() - interval '1 hour' FROM tasks WHERE title = 'Maudi — Story Pack';

INSERT INTO notifications (recipient_id, actor_id, type, task_id, body, meta, read_at, created_at)
SELECT 'e1000000-0000-0000-0000-000000000009'::uuid, 'e1000000-0000-0000-0000-000000000005'::uuid, 'mention', id, 'Client asked for the first 3 seconds to be punchier. @giorgi @tatia can we get a motion pass by Friday?', '{}'::jsonb, NULL::timestamptz, now() - interval '5 hours' FROM tasks WHERE title = 'ESB Hero Video 30s'
UNION ALL SELECT 'e1000000-0000-0000-0000-000000000006'::uuid, 'e1000000-0000-0000-0000-000000000005'::uuid, 'mention', id, 'Client asked for the first 3 seconds to be punchier. @giorgi @tatia can we get a motion pass by Friday?', '{}'::jsonb, NULL::timestamptz, now() - interval '5 hours' FROM tasks WHERE title = 'ESB Hero Video 30s'
UNION ALL SELECT 'e1000000-0000-0000-0000-000000000009'::uuid, 'e1000000-0000-0000-0000-000000000002'::uuid, 'mention', id, '@giorgi please cut the intro to 3 seconds — the client wants it punchier.', '{}'::jsonb, NULL::timestamptz, now() - interval '2 hours' FROM tasks WHERE title = 'Domenebi — Hero Video'
UNION ALL SELECT 'e1000000-0000-0000-0000-000000000006'::uuid, 'e1000000-0000-0000-0000-000000000004'::uuid, 'mention', id, '@tatia the client wants a calmer palette, see the revision note. cc @salome', '{}'::jsonb, NULL::timestamptz, now() - interval '1 hour' FROM tasks WHERE title = 'Maudi — Story Pack'
UNION ALL SELECT 'e1000000-0000-0000-0000-000000000011'::uuid, 'e1000000-0000-0000-0000-000000000004'::uuid, 'mention', id, '@tatia the client wants a calmer palette, see the revision note. cc @salome', '{}'::jsonb, NULL::timestamptz, now() - interval '1 hour' FROM tasks WHERE title = 'Maudi — Story Pack'
UNION ALL SELECT 'e1000000-0000-0000-0000-000000000006'::uuid, 'e1000000-0000-0000-0000-000000000004'::uuid, 'bounce', id, 'Client wants a calmer colour palette.', '{"bounce_type":"client"}'::jsonb, NULL::timestamptz, now() - interval '1 hour' FROM tasks WHERE title = 'Maudi — Story Pack'
UNION ALL SELECT 'e1000000-0000-0000-0000-000000000009'::uuid, 'e1000000-0000-0000-0000-000000000002'::uuid, 'assigned', id, title, '{}'::jsonb, now() - interval '1 day', now() - interval '2 days' FROM tasks WHERE title = 'Domenebi — Hero Video'
UNION ALL SELECT 'e1000000-0000-0000-0000-000000000007'::uuid, 'e1000000-0000-0000-0000-000000000002'::uuid, 'forwarded', id, 'დომენები - 4 სერვისი', '{"campaign_id":763,"campaign_name":"დომენები - 4 სერვისი"}'::jsonb, NULL::timestamptz, now() - interval '30 minutes' FROM tasks WHERE title = 'Domenebi — Long-form Video';

SELECT set_config('app.seeding', 'off', false);

-- Row counts (expected: 11 / 16 / 23 / 87 tasks)
SELECT 'employees' AS tbl, count(*) FROM employees
UNION ALL SELECT 'clients', count(*) FROM clients
UNION ALL SELECT 'ad_campaigns', count(*) FROM ad_campaigns
UNION ALL SELECT 'tasks', count(*) FROM tasks;
