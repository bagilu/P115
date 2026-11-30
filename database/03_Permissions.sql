-- P115 V0.06 least-privilege permissions.
revoke all on schema p115_data from public, anon, authenticated;
grant usage on schema p115_data to service_role;

revoke all on table p115_data."TblP115Rooms" from public, anon, authenticated;
grant select, insert, update on table p115_data."TblP115Rooms" to service_role;

revoke all on function public."P115_RoomAction"(text,jsonb) from public, anon, authenticated;
grant execute on function public."P115_RoomAction"(text,jsonb) to service_role;
