-- ════════════════════════════════════════════════════════════════════════════
-- 07 — two deadlines, task skeletons, "mine" views.  ONLY for a database created before v4.6.
-- (A fresh 00_fresh_install.sql already includes all of this.)  Keeps your data and logins.
--   • every task gets an INTERNAL and a CLIENT deadline (both required)
--   • tasks.brief_data holds the answers to the task type's skeleton (the skeleton itself lives on the type)
--   • whoever creates a task / client / ad campaign is recorded, so it shows under "My …"
-- Safe to run twice.
-- ════════════════════════════════════════════════════════════════════════════

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS internal_deadline date;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS brief_data jsonb NOT NULL DEFAULT '{}';
-- Old tasks without dates: client deadline = delivery day, or a week after creation; internal = 2 days earlier.
UPDATE tasks SET deadline = coalesce(delivered_at::date, created_at::date + 7) WHERE deadline IS NULL;
UPDATE tasks SET internal_deadline = deadline - 2 WHERE internal_deadline IS NULL;
ALTER TABLE tasks ALTER COLUMN deadline SET NOT NULL;
ALTER TABLE tasks ALTER COLUMN internal_deadline SET NOT NULL;

ALTER TABLE clients      ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES employees(id) ON DELETE SET NULL;
ALTER TABLE ad_campaigns ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES employees(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION trg_fill_created_by() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.created_by IS NULL THEN NEW.created_by := my_employee_id(); END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_created_by ON clients;
DROP TRIGGER IF EXISTS trg_created_by ON ad_campaigns;
DROP TRIGGER IF EXISTS trg_created_by ON tasks;
CREATE TRIGGER trg_created_by BEFORE INSERT ON clients      FOR EACH ROW EXECUTE FUNCTION trg_fill_created_by();
CREATE TRIGGER trg_created_by BEFORE INSERT ON ad_campaigns FOR EACH ROW EXECUTE FUNCTION trg_fill_created_by();
CREATE TRIGGER trg_created_by BEFORE INSERT ON tasks        FOR EACH ROW EXECUTE FUNCTION trg_fill_created_by();

-- Starter skeletons (only for task types that have none yet; edit them in Customize → Options → Task types).
UPDATE config_options SET meta = meta || jsonb_build_object('skeleton', '[{"id":"objective","label":"Objective","kind":"text","hint":"What should this video achieve?"},{"id":"concept","label":"Concept and script","kind":"text","hint":"Idea, storyline, voice-over or on-screen text."},{"id":"format","label":"Length and format","kind":"line","hint":"e.g. 30 s · 9:16 and 16:9"},{"id":"footage","label":"Footage and assets","kind":"links","hint":"Drive folders, logos, brand book."},{"id":"refs","label":"References","kind":"links","hint":"Videos we want it to feel like."},{"id":"deliver","label":"Deliverables","kind":"checklist","hint":"Tick off what must be in the final handover."}]'::jsonb) WHERE kind = 'task_type' AND value = 'Video' AND NOT (meta ? 'skeleton');
UPDATE config_options SET meta = meta || jsonb_build_object('skeleton', '[{"id":"objective","label":"Objective","kind":"text","hint":"What should this post achieve?"},{"id":"message","label":"Key message and copy on the design","kind":"text","hint":"Exact wording, in the right language."},{"id":"format","label":"Sizes and formats","kind":"line","hint":"e.g. 1080×1350 feed · 1080×1920 story"},{"id":"assets","label":"Assets and references","kind":"links","hint":"Logos, product photos, inspiration."},{"id":"must","label":"Must include","kind":"checklist","hint":"Logo, call to action, legal line…"}]'::jsonb) WHERE kind = 'task_type' AND value = 'Post/Design' AND NOT (meta ? 'skeleton');
UPDATE config_options SET meta = meta || jsonb_build_object('skeleton', '[{"id":"objective","label":"Objective","kind":"text","hint":"What should this post achieve?"},{"id":"message","label":"Key message and copy on the design","kind":"text","hint":"Exact wording, in the right language."},{"id":"format","label":"Sizes and formats","kind":"line","hint":"e.g. 1080×1350 feed · 1080×1920 story"},{"id":"assets","label":"Assets and references","kind":"links","hint":"Logos, product photos, inspiration."},{"id":"must","label":"Must include","kind":"checklist","hint":"Logo, call to action, legal line…"}]'::jsonb) WHERE kind = 'task_type' AND value = 'Story' AND NOT (meta ? 'skeleton');
UPDATE config_options SET meta = meta || jsonb_build_object('skeleton', '[{"id":"objective","label":"Objective","kind":"text","hint":"What should this video achieve?"},{"id":"concept","label":"Concept and script","kind":"text","hint":"Idea, storyline, voice-over or on-screen text."},{"id":"format","label":"Length and format","kind":"line","hint":"e.g. 30 s · 9:16 and 16:9"},{"id":"footage","label":"Footage and assets","kind":"links","hint":"Drive folders, logos, brand book."},{"id":"refs","label":"References","kind":"links","hint":"Videos we want it to feel like."},{"id":"deliver","label":"Deliverables","kind":"checklist","hint":"Tick off what must be in the final handover."}]'::jsonb) WHERE kind = 'task_type' AND value = 'Reel' AND NOT (meta ? 'skeleton');
UPDATE config_options SET meta = meta || jsonb_build_object('skeleton', '[{"id":"objective","label":"Objective","kind":"text","hint":"What should this video achieve?"},{"id":"concept","label":"Concept and script","kind":"text","hint":"Idea, storyline, voice-over or on-screen text."},{"id":"format","label":"Length and format","kind":"line","hint":"e.g. 30 s · 9:16 and 16:9"},{"id":"footage","label":"Footage and assets","kind":"links","hint":"Drive folders, logos, brand book."},{"id":"refs","label":"References","kind":"links","hint":"Videos we want it to feel like."},{"id":"deliver","label":"Deliverables","kind":"checklist","hint":"Tick off what must be in the final handover."}]'::jsonb) WHERE kind = 'task_type' AND value = 'Animation' AND NOT (meta ? 'skeleton');
UPDATE config_options SET meta = meta || jsonb_build_object('skeleton', '[{"id":"goal","label":"Goal and audience","kind":"text","hint":"Who reads this and what should they do?"},{"id":"tone","label":"Tone of voice","kind":"line","hint":"e.g. warm, confident, no slang"},{"id":"language","label":"Language and length","kind":"line","hint":"e.g. Georgian · 3 headlines + 1 caption"},{"id":"refs","label":"References","kind":"links","hint":"Past copy, competitor examples, brand guidelines."}]'::jsonb) WHERE kind = 'task_type' AND value = 'Copy' AND NOT (meta ? 'skeleton');
UPDATE config_options SET meta = meta || jsonb_build_object('skeleton', '[{"id":"goal","label":"Purpose of the shoot","kind":"text","hint":"What do we need to walk away with?"},{"id":"where","label":"Location, date and time","kind":"line","hint":""},{"id":"shots","label":"Shot list","kind":"checklist","hint":"One line per shot."},{"id":"refs","label":"Moodboard and references","kind":"links","hint":""}]'::jsonb) WHERE kind = 'task_type' AND value = 'Photo' AND NOT (meta ? 'skeleton');
UPDATE config_options SET meta = meta || jsonb_build_object('skeleton', '[{"id":"goal","label":"What is needed","kind":"text","hint":""},{"id":"refs","label":"References and files","kind":"links","hint":""}]'::jsonb) WHERE kind = 'task_type' AND value = 'OOH' AND NOT (meta ? 'skeleton');
UPDATE config_options SET meta = meta || jsonb_build_object('skeleton', '[{"id":"goal","label":"What is needed","kind":"text","hint":""},{"id":"refs","label":"References and files","kind":"links","hint":""}]'::jsonb) WHERE kind = 'task_type' AND value = 'Print' AND NOT (meta ? 'skeleton');

-- "My Tasks / My Clients / My Campaigns" now include what you created; "Overdue" checks both deadlines.
UPDATE saved_views SET config = '{"layout":"table","filter":{"op":"and","rules":[{"group":{"op":"or","rules":[{"prop":"assigned_to","op":"contains","value":"__me__"},{"prop":"created_by","op":"is","value":"__me__"}]}}]},"sort":[{"prop":"internal_deadline","dir":"asc"}],"columns":["title","stage","priority","client_id","campaign_id","internal_deadline","deadline"]}'::jsonb WHERE page = 'tasks' AND name = 'My Tasks';
UPDATE saved_views SET config = '{"layout":"table","filter":{"op":"and","rules":[{"group":{"op":"or","rules":[{"prop":"internal_deadline","op":"overdue"},{"prop":"deadline","op":"overdue"}]}},{"prop":"stage","op":"none_of","value":["Approved","Delivered","Archive"]}]},"sort":[{"prop":"internal_deadline","dir":"asc"}],"columns":["title","stage","priority","assigned_to","client_id","internal_deadline","deadline"]}'::jsonb WHERE page = 'tasks' AND name = 'Overdue';
UPDATE saved_views SET config = '{"layout":"table","filter":{"op":"or","rules":[{"prop":"am_owner_id","op":"is","value":"__me__"},{"prop":"created_by","op":"is","value":"__me__"}]},"sort":[{"prop":"name","dir":"asc"}]}'::jsonb WHERE page = 'clients' AND name = 'My Clients';
UPDATE saved_views SET config = '{"layout":"table","groupBy":"client_id","filter":{"op":"or","rules":[{"prop":"am_owner_ids","op":"contains","value":"__me__"},{"prop":"advertiser_ids","op":"contains","value":"__me__"},{"prop":"created_by","op":"is","value":"__me__"}]},"sort":[{"prop":"start_date","dir":"desc"}]}'::jsonb WHERE page = 'campaigns' AND name = 'My Campaigns';
-- Board cards also show the internal deadline.
UPDATE saved_views SET config = jsonb_set(config, '{cardProps}', (config -> 'cardProps') || '"internal_deadline"'::jsonb)
 WHERE page = 'tasks' AND config ? 'cardProps' AND NOT (config -> 'cardProps') ? 'internal_deadline';
