-- Shared bulletin board schema for the Supabase project.
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  author text not null check (char_length(btrim(author)) between 1 and 30),
  message text not null check (char_length(btrim(message)) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.posts enable row level security;

grant select on public.posts to anon, authenticated;
grant insert, delete on public.posts to authenticated;

create policy "Anyone can read posts" on public.posts
  for select to anon, authenticated using (true);

create policy "Users can create their own posts" on public.posts
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users can delete their own posts" on public.posts
  for delete to authenticated using ((select auth.uid()) = user_id);

do $$ begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'posts'
  ) then
    alter publication supabase_realtime add table public.posts;
  end if;
end $$;
