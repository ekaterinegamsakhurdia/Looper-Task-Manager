-- 05_register_team.sql — add your real people (optional; you can also do this in Customize → Team).
-- Run after 04_clear_test_data.sql (or after 01 + 02 if you skipped the test data). Safe to re-run: existing emails are skipped.
-- role must be one of: Delivery Manager, Account Manager, Designer, Motion Designer, Production, Copywriter, Advertiser
-- department must be one of: Design, Production, DM, Copy   (Account/Delivery Managers are usually DM)
-- @usernames are generated from the first name (nino, mariam.j …) and can be edited in Customize → Team.
insert into employees (full_name, email, role, department) values
  ('FULL NAME', 'name@company.com', 'Delivery Manager', 'DM'),
  ('FULL NAME', 'name@company.com', 'Account Manager',  'DM')
on conflict (email) do nothing;

select full_name, username, email, role from employees order by role, full_name;
