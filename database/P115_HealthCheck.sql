-- P115 V0.06 read-only health check. This file must not modify data.
select n.nspname as schema_name, c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='p115_data' and c.relname='TblP115Rooms';

select n.nspname as function_schema, p.proname, p.prosecdef as security_definer
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname='P115_RoomAction';

select grantee, privilege_type
from information_schema.role_table_grants
where table_schema='p115_data' and table_name='TblP115Rooms'
order by grantee, privilege_type;

select grantee, privilege_type
from information_schema.routine_privileges
where routine_schema='public' and routine_name='P115_RoomAction'
order by grantee, privilege_type;
