-- RUN ONLY. Metadata only. This script does not read health records.
select table_name, ordinal_position, column_name, data_type, udt_name,
       is_nullable, column_default, is_identity, is_generated, generation_expression
from information_schema.columns
where table_schema = 'public'
  and table_name in ('profiles', 'nrs_assessments', 'ndi_assessments',
                     'ndi_answers', 'posture_measurements', 'expert_access_grants')
order by table_name, ordinal_position;

select c.relname as table_name, c.relrowsecurity as rls_enabled,
       con.conname as constraint_name, pg_get_constraintdef(con.oid) as definition
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
left join pg_constraint con on con.conrelid = c.oid
where n.nspname = 'public'
  and c.relname in ('profiles', 'nrs_assessments', 'ndi_assessments',
                    'ndi_answers', 'posture_measurements', 'expert_access_grants')
order by table_name, constraint_name;

select tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('profiles', 'nrs_assessments', 'ndi_assessments',
                    'ndi_answers', 'posture_measurements', 'expert_access_grants')
order by tablename, policyname;

select t.table_name, r.role_name,
       has_table_privilege(r.role_name, format('public.%I', t.table_name), 'SELECT') as table_select,
       has_table_privilege(r.role_name, format('public.%I', t.table_name), 'INSERT') as table_insert,
       has_table_privilege(r.role_name, format('public.%I', t.table_name), 'UPDATE') as table_update
from information_schema.tables t
cross join (values ('anon'), ('authenticated')) as r(role_name)
where t.table_schema = 'public'
  and t.table_name in ('profiles', 'nrs_assessments', 'ndi_assessments',
                       'ndi_answers', 'posture_measurements', 'expert_access_grants')
order by t.table_name, r.role_name;

select p.proname as function_name, pg_get_function_identity_arguments(p.oid) as arguments,
       pg_get_function_result(p.oid) as result, p.prosecdef as security_definer,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_can_execute
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and (p.proname ilike '%ndi%' or p.proname in ('get_expert_directory', 'can_expert_access', 'handle_new_user'))
order by function_name, arguments;

-- Review locally for SELECT * / row JSON and the scope of consent.
select p.proname, pg_get_functiondef(p.oid) as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prokind = 'f'
  and p.proname in ('get_expert_directory', 'can_expert_access');
