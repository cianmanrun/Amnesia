-- Dedicated project. One row. Public reads, management-role writes only.
begin;
create table if not exists public.amnesia_mint (
  id smallint primary key check (id=1),
  mint text check (mint is null or mint ~ '^[1-9A-HJ-NP-Za-km-z]{32,44}$'),
  revision integer not null default 1,
  changed_at timestamptz not null default clock_timestamp()
);
alter table public.amnesia_mint enable row level security;
revoke all privileges on public.amnesia_mint from public, anon, authenticated;
grant select on public.amnesia_mint to anon, authenticated;
drop policy if exists read_public_mint on public.amnesia_mint;
create policy read_public_mint on public.amnesia_mint for select to anon, authenticated using (id=1);
insert into public.amnesia_mint(id) values(1) on conflict do nothing;
do $$
begin
  if not exists(select from pg_publication_tables where pubname='supabase_realtime'
      and schemaname='public' and tablename='amnesia_mint') then
    alter publication supabase_realtime add table public.amnesia_mint;
  end if;
end $$;
commit;
