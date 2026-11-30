-- P115 V0.06 · SBI-P-SDS v3.8
-- Preserve existing room data while moving the table out of the exposed public schema.
create schema if not exists p115_data;

do $$
begin
  if to_regclass('public."TblP115Rooms"') is not null
     and to_regclass('p115_data."TblP115Rooms"') is null then
    alter table public."TblP115Rooms" set schema p115_data;
  end if;
end $$;

create table if not exists p115_data."TblP115Rooms" (
  "RoomId" text primary key,
  "PairTokenHash" text not null,
  "Status" text not null default 'waiting' check ("Status" in ('waiting','claimed','connected','reconnecting','closed','expired')),
  "CreatedAt" timestamptz not null default now(),
  "ExpiresAt" timestamptz not null,
  "ControllerId" text,
  "ControllerClaimedAt" timestamptz,
  "LastHeartbeatAt" timestamptz,
  "ReconnectUntil" timestamptz,
  "ForceTurn" boolean not null default false,
  "ClosedAt" timestamptz
);

create index if not exists "IX_TblP115Rooms_ExpiresAt" on p115_data."TblP115Rooms" ("ExpiresAt");
create index if not exists "IX_TblP115Rooms_Status" on p115_data."TblP115Rooms" ("Status");
alter table p115_data."TblP115Rooms" enable row level security;
