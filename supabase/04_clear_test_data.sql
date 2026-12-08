-- 04_clear_test_data.sql — wipes ALL people, clients, campaigns, tasks, comments, files, bounces and notifications.
-- KEEPS: dropdown options & colours, saved views, custom properties, workspace settings, developer list,
-- and every login in Supabase Authentication. Run once, right after 03_test_data.sql, before real people are added.
truncate table notifications, revision_log, task_attachments, task_comments, tasks, ad_campaigns, clients, employees
  restart identity cascade;

select (select count(*) from employees)      as employees,
       (select count(*) from tasks)          as tasks,
       (select count(*) from config_options) as options_kept,
       (select count(*) from app_admins)     as developers_kept;
