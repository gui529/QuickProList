-- SnapSite tables. Run this only against the SnapSite database.
create table if not exists app (
  name text primary key,
  body text not null
);

create table if not exists sites (
  slug text primary key,
  data jsonb not null check (octet_length(data::text) < 900000),
  ip_hash text not null,
  created_at timestamptz not null default now()
);
