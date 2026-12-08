// Rebuilds the generated SQL files:  node scripts/build-sql.mjs
//   02_defaults.sql  ← src/config/brand.js + defaultViews.js
//   03_test_data.sql ← scripts/gen-test-data.mjs
//   00_fresh_install.sql = 01_schema.sql + 02_defaults.sql + "sign-in required" (the one script for going live)
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { BRAND } from '../src/config/brand.js'
import { DEFAULT_VIEWS } from '../src/config/defaultViews.js'
const run = (f) => execFileSync('node', [f], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
const schema = readFileSync('supabase/01_schema.sql', 'utf8')
const defaults = run('scripts/gen-defaults-sql.mjs')
writeFileSync('supabase/02_defaults.sql', defaults)
writeFileSync('supabase/03_test_data.sql', run('scripts/gen-test-data.mjs'))
const bar = '-- ' + '═'.repeat(74)
writeFileSync('supabase/00_fresh_install.sql', [
  bar, '-- Looper Tasks — FRESH INSTALL (one script, no test data)',
  '-- Paste all of this into Supabase → SQL Editor → Run.',
  "-- It deletes the app's own tables (employees, clients, tasks, …) and recreates them empty, with all",
  '-- dropdown options, views and settings loaded. It never touches Supabase logins (auth.users).',
  '-- Afterwards: add people (05_register_team.sql or Customize → Team), then create their logins.', bar, '',
  schema, '', defaults, '',
  '-- ─── go-live: sign-in required from the start (nobody sees anything without a login) ───',
  "UPDATE workspace_settings SET value = 'true'::jsonb WHERE key = 'require_login';", ''].join('\n'))

// 07: for databases that already run an earlier version (keeps all data and logins).
const q = (v) => `'${String(v).replace(/'/g, "''")}'`
const j = (o) => `${q(JSON.stringify(o))}::jsonb`
const skeletons = BRAND.options.task_type.filter((o) => o.meta?.skeleton).map((o) =>
  `UPDATE config_options SET meta = meta || jsonb_build_object('skeleton', ${j(o.meta.skeleton)}) WHERE kind = 'task_type' AND value = ${q(o.value)} AND NOT (meta ? 'skeleton');`)
const swap = [['tasks', 'My Tasks'], ['tasks', 'Overdue'], ['clients', 'My Clients'], ['campaigns', 'My Campaigns']].map(([page, name]) => {
  const v = DEFAULT_VIEWS[page].find((x) => x.name === name)
  return `UPDATE saved_views SET config = ${j(v.config)} WHERE page = ${q(page)} AND name = ${q(name)};`
})
writeFileSync('supabase/07_deadlines_briefs.sql', `-- ════════════════════════════════════════════════════════════════════════════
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
${skeletons.join('\n')}

-- "My Tasks / My Clients / My Campaigns" now include what you created; "Overdue" checks both deadlines.
${swap.join('\n')}
-- Board cards also show the internal deadline.
UPDATE saved_views SET config = jsonb_set(config, '{cardProps}', (config -> 'cardProps') || '"internal_deadline"'::jsonb)
 WHERE page = 'tasks' AND config ? 'cardProps' AND NOT (config -> 'cardProps') ? 'internal_deadline';
`)
console.log('built 00, 02, 03, 07')
