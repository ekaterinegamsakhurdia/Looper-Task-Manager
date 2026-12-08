-- 06_invites.sql — adds invitations (registration links), person removal and the sign-up gate to an EXISTING v4 database.
-- Safe to re-run. Keeps all your data and logins. Paste into Supabase → SQL Editor → Run.

-- >>> INVITES BEGIN (also shipped alone as 06_invites.sql for databases that already exist)
-- ── Invitations: nobody can create a login unless the developer invited that exact email ──
DROP FUNCTION IF EXISTS auth_signup_gate() CASCADE;     -- also removes its trigger on auth.users
DROP FUNCTION IF EXISTS create_invite(uuid, integer), invite_info(text), complete_invite(text), remove_employee(uuid) CASCADE;
DROP TABLE IF EXISTS employee_invites CASCADE;

CREATE TABLE employee_invites (
  employee_id uuid PRIMARY KEY REFERENCES employees(id) ON DELETE CASCADE,
  token       text NOT NULL UNIQUE,
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE employee_invites ENABLE ROW LEVEL SECURITY;
-- Tokens are secrets: only developers can read them (never teammates, never anonymous visitors).
CREATE POLICY dev_only ON employee_invites FOR ALL TO authenticated USING (is_developer()) WITH CHECK (is_developer());
GRANT ALL ON employee_invites TO authenticated, service_role;
REVOKE ALL ON employee_invites FROM anon;

-- Developer: (re)create the registration link token for one person. Older link stops working.
CREATE FUNCTION create_invite(p_employee uuid, p_days integer DEFAULT 14) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE e employees; tok text;
BEGIN
  IF NOT is_developer() THEN RAISE EXCEPTION 'Only a developer can invite people'; END IF;
  SELECT * INTO e FROM employees WHERE id = p_employee;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown person'; END IF;
  IF NOT e.active THEN RAISE EXCEPTION 'This person is inactive'; END IF;
  IF e.has_login THEN RAISE EXCEPTION 'This person already has a login (use Reset password)'; END IF;
  tok := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  INSERT INTO employee_invites (employee_id, token, expires_at)
    VALUES (p_employee, tok, now() + make_interval(days => greatest(1, least(p_days, 60))))
    ON CONFLICT (employee_id) DO UPDATE SET token = EXCLUDED.token, expires_at = EXCLUDED.expires_at, created_at = now();
  RETURN tok;
END $$;

-- Anyone holding a link: who is this invitation for? (the token is the secret)
CREATE FUNCTION invite_info(p_token text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(
    (SELECT CASE WHEN i.expires_at <= now() THEN jsonb_build_object('ok', false, 'reason', 'expired')
                 ELSE jsonb_build_object('ok', true, 'full_name', e.full_name, 'email', e.email, 'role', e.role) END
       FROM employee_invites i JOIN employees e ON e.id = i.employee_id
      WHERE i.token = p_token AND e.active AND NOT e.has_login),
    jsonb_build_object('ok', false, 'reason', 'invalid'));
$$;

-- Called right after the account was created: marks the person as registered and burns the link.
CREATE FUNCTION complete_invite(p_token text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE e employees;
BEGIN
  SELECT em.* INTO e FROM employee_invites i JOIN employees em ON em.id = i.employee_id
   WHERE i.token = p_token AND i.expires_at > now();
  IF NOT FOUND THEN RETURN false; END IF;
  -- only once the login really exists
  IF NOT EXISTS (SELECT 1 FROM auth.users u WHERE lower(u.email) = lower(e.email)) THEN RETURN false; END IF;
  UPDATE employees SET has_login = true WHERE id = e.id;
  DELETE FROM employee_invites WHERE employee_id = e.id;
  RETURN true;
END $$;

-- Developer: remove a person for good. Their tasks stay (they are just unassigned); comments and
-- history stay without an author; their inbox is deleted. Their Supabase login is NOT deleted, but
-- without a team entry it can see nothing.
CREATE FUNCTION remove_employee(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  IF NOT is_developer() THEN RAISE EXCEPTION 'Only a developer can remove people'; END IF;
  IF p_id = my_employee_id() THEN RAISE EXCEPTION 'You cannot remove yourself'; END IF;
  PERFORM set_config('app.seeding', 'on', true);          -- unassigning is not news: no notifications
  UPDATE tasks SET assigned_to = array_remove(assigned_to, p_id) WHERE p_id = ANY (assigned_to);
  GET DIAGNOSTICS n = ROW_COUNT;
  DELETE FROM employees WHERE id = p_id;
  RETURN jsonb_build_object('unassigned_tasks', n);
END $$;

-- The gate: Supabase calls this before it creates ANY login (sign-up form, API, magic link, dashboard).
-- It lets the account through only when it carries the invite token for that exact email.
-- (A developer email may also register when workspace_settings.allow_developer_signup is true: see README.)
CREATE FUNCTION auth_signup_gate() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE tok text := NEW.raw_user_meta_data ->> 'invite_token';
BEGIN
  IF tok IS NOT NULL AND EXISTS (
       SELECT 1 FROM employee_invites i JOIN employees e ON e.id = i.employee_id
        WHERE i.token = tok AND i.expires_at > now() AND e.active AND lower(e.email) = lower(NEW.email)) THEN
    RETURN NEW;
  END IF;
  IF coalesce((SELECT value #>> '{}' FROM workspace_settings WHERE key = 'allow_developer_signup'), 'false') = 'true'
     AND EXISTS (SELECT 1 FROM app_admins a WHERE lower(a.email) = lower(NEW.email)) THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'Registration is by invitation only';
END $$;
CREATE TRIGGER trg_auth_gate BEFORE INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION auth_signup_gate();

REVOKE EXECUTE ON FUNCTION create_invite(uuid, integer), remove_employee(uuid) FROM PUBLIC, anon;
GRANT  EXECUTE ON FUNCTION create_invite(uuid, integer), remove_employee(uuid) TO authenticated;
GRANT  EXECUTE ON FUNCTION invite_info(text), complete_invite(text) TO anon, authenticated;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'supabase_auth_admin') THEN
    GRANT EXECUTE ON FUNCTION auth_signup_gate() TO supabase_auth_admin;
  END IF;
END $$;
-- <<< INVITES END

select 'invites installed' as status, (select count(*) from pg_trigger where tgname='trg_auth_gate') as gate_trigger;
