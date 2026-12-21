-- Cloud saves (src/cloud.js): one row per signed-in player, holding the same thing as an exported save file.
-- Applied to AltBike's own Supabase project (altbike, icmfbewyruajaujpacqy), apart from the friends relay's. Nothing else is
-- kept: no names, no ages, no play data. Row level security lets each player read and write only their own row,
-- and altbike_delete_me() deletes the player's account (and with it, by the cascade, their save).

create table if not exists public.altbike_saves (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  save jsonb not null,
  updated_at timestamptz not null default now(),
  constraint altbike_saves_size check (pg_column_size(save) < 4000000)
);

alter table public.altbike_saves enable row level security;

revoke all on public.altbike_saves from anon;
grant select, insert, update, delete on public.altbike_saves to authenticated;

create policy "own save: read" on public.altbike_saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "own save: add" on public.altbike_saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own save: change" on public.altbike_saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own save: remove" on public.altbike_saves for delete to authenticated using ((select auth.uid()) = user_id);

-- The server's clock says when a save was written, so two devices compare the same clock.
create or replace function public.altbike_touch() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists altbike_touch on public.altbike_saves;
create trigger altbike_touch before insert or update on public.altbike_saves for each row execute function public.altbike_touch();

-- Delete my account: the signed-in player's sign-in record goes, and their save with it.
create or replace function public.altbike_delete_me() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.altbike_delete_me() from public, anon;
grant execute on function public.altbike_delete_me() to authenticated;
