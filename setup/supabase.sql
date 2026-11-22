-- Run once in a NEW Supabase project. No real data or service-role key required.
create table if not exists public.penny_workspaces (
 user_id uuid primary key references auth.users(id) on delete cascade,
 document jsonb not null,
 revision integer not null default 0 check (revision>=0)
);
create table if not exists public.penny_ledgers (
 user_id uuid primary key references auth.users(id) on delete cascade,
 document jsonb not null,
 revision integer not null default 0 check (revision>=0)
);
alter table public.penny_workspaces enable row level security;
alter table public.penny_ledgers enable row level security;
create policy "own workspace" on public.penny_workspaces for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "own ledger" on public.penny_ledgers for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
revoke all on public.penny_workspaces, public.penny_ledgers from anon;
grant select,insert,update,delete on public.penny_workspaces, public.penny_ledgers to authenticated;
create table if not exists public.penny_ai_usage (user_id uuid not null references auth.users(id) on delete cascade, day date not null, requests integer not null, primary key(user_id,day));
alter table public.penny_ai_usage enable row level security;
revoke all on public.penny_ai_usage from anon, authenticated;
create or replace function public.penny_reserve_ai() returns boolean language plpgsql security definer set search_path='' as $$
declare count integer;
begin
 if auth.uid() is null then return false; end if;
 insert into public.penny_ai_usage(user_id,day,requests) values(auth.uid(),(now() at time zone 'UTC')::date,1)
 on conflict(user_id,day) do update set requests=penny_ai_usage.requests+1 where penny_ai_usage.requests<30 returning requests into count;
 return count is not null;
end;
$$;
revoke all on function public.penny_reserve_ai() from public, anon;
grant execute on function public.penny_reserve_ai() to authenticated;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('penny-invoices','penny-invoices',false,4194304,array['application/pdf']) on conflict(id) do nothing;
create policy "own invoice files" on storage.objects for all to authenticated using (bucket_id='penny-invoices' and (storage.foldername(name))[1]=(select auth.uid())::text) with check (bucket_id='penny-invoices' and (storage.foldername(name))[1]=(select auth.uid())::text);
