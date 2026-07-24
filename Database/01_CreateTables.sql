create table if not exists public."TblP115Rooms" (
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
