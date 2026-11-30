-- P115 V0.06 · RPC-only database boundary for server-side Edge Functions.
-- The function is SECURITY INVOKER and executable only by service_role.
create or replace function public."P115_RoomAction"(
  p_action text,
  p_payload jsonb
) returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_room p115_data."TblP115Rooms"%rowtype;
  v_room_id text := upper(coalesce(p_payload->>'roomId',''));
  v_token_hash text := coalesce(p_payload->>'tokenHash','');
  v_controller_id text := nullif(p_payload->>'controllerId','');
  v_now timestamptz := now();
  v_until timestamptz;
  v_updated p115_data."TblP115Rooms"%rowtype;
begin
  if p_action = 'create' then
    insert into p115_data."TblP115Rooms"(
      "RoomId","PairTokenHash","Status","ExpiresAt","ForceTurn"
    ) values (
      v_room_id,
      v_token_hash,
      'waiting',
      (p_payload->>'expiresAt')::timestamptz,
      coalesce((p_payload->>'forceTurn')::boolean,false)
    );
    return jsonb_build_object('ok',true);
  end if;

  select * into v_room
  from p115_data."TblP115Rooms"
  where "RoomId" = v_room_id;

  if not found or v_room."PairTokenHash" <> v_token_hash then
    return jsonb_build_object('error','Room not found','status',404);
  end if;

  if v_room."Status" not in ('connected','claimed') and v_room."ExpiresAt" < v_now then
    update p115_data."TblP115Rooms"
       set "Status"='expired'
     where "RoomId"=v_room_id;
    return jsonb_build_object('error','Room expired','status',410);
  end if;

  if p_action = 'validate' then
    return jsonb_build_object(
      'ok',true,
      'status',v_room."Status",
      'forceTurn',v_room."ForceTurn",
      'expiresAt',v_room."ExpiresAt",
      'controllerId',v_room."ControllerId"
    );
  elsif p_action = 'turn-auth' then
    if v_room."Status" in ('closed','expired') then
      return jsonb_build_object('error','Invalid or closed room','status',403);
    end if;
    return jsonb_build_object('ok',true,'status',v_room."Status");
  elsif p_action = 'claim' then
    if v_controller_id is null then
      return jsonb_build_object('error','Missing controllerId','status',400);
    end if;

    update p115_data."TblP115Rooms"
       set "Status"='claimed',
           "ControllerId"=v_controller_id,
           "ControllerClaimedAt"=v_now,
           "LastHeartbeatAt"=v_now,
           "ReconnectUntil"=null
     where "RoomId"=v_room_id
       and "PairTokenHash"=v_token_hash
       and (
         "ControllerId"=v_controller_id
         or "Status"='waiting'
         or ("Status"='reconnecting' and ("ControllerId"=v_controller_id or "ReconnectUntil" is null or "ReconnectUntil" < v_now))
       )
     returning * into v_updated;

    if not found then
      return jsonb_build_object('error','occupied','status',409);
    end if;
    return jsonb_build_object('ok',true,'forceTurn',v_updated."ForceTurn");
  elsif p_action = 'heartbeat' then
    if v_room."ControllerId" is not null and v_controller_id is not null and v_room."ControllerId" <> v_controller_id then
      return jsonb_build_object('error','controller mismatch','status',409);
    end if;
    update p115_data."TblP115Rooms"
       set "Status"='connected',"LastHeartbeatAt"=v_now,"ReconnectUntil"=null
     where "RoomId"=v_room_id;
    return jsonb_build_object('ok',true);
  elsif p_action = 'release' then
    if v_room."ControllerId" is not null and v_controller_id is not null and v_room."ControllerId" <> v_controller_id then
      return jsonb_build_object('ok',true);
    end if;
    v_until := v_now + interval '30 seconds';
    update p115_data."TblP115Rooms"
       set "Status"='reconnecting',"ReconnectUntil"=v_until,"LastHeartbeatAt"=v_now
     where "RoomId"=v_room_id;
    return jsonb_build_object('ok',true,'reconnectUntil',v_until);
  elsif p_action = 'close' then
    update p115_data."TblP115Rooms"
       set "Status"='closed',"ClosedAt"=v_now,"ReconnectUntil"=null
     where "RoomId"=v_room_id;
    return jsonb_build_object('ok',true);
  end if;

  return jsonb_build_object('error','Unknown action','status',400);
end;
$$;
