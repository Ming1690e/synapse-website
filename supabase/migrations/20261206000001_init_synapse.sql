-- 1. Levels showcase table
create table if not exists public.levels (
  id bigint generated always as identity primary key,
  slug text not null unique,
  kicker text not null,
  title text not null,
  summary text not null,
  sort_order smallint not null,
  created_at timestamptz not null default now()
);

alter table public.levels enable row level security;

create policy "Public read access for levels"
  on public.levels
  for select
  to anon, authenticated
  using (true);

-- 2. Achievements showcase table
create table if not exists public.achievements (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  icon_path text not null,
  sort_order smallint not null,
  created_at timestamptz not null default now()
);

alter table public.achievements enable row level security;

create policy "Public read access for achievements"
  on public.achievements
  for select
  to anon, authenticated
  using (true);

-- 3. Playtest feedback & reviews
create table if not exists public.playtest_feedback (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  player_name text not null check (char_length(trim(player_name)) between 1 and 60),
  level_slug text references public.levels(slug) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  category text not null default 'review' check (category in ('review', 'bug', 'suggestion')),
  comment text not null check (char_length(trim(comment)) between 3 and 600),
  created_at timestamptz not null default now()
);

create index if not exists playtest_feedback_created_at_idx
  on public.playtest_feedback (created_at desc);

create index if not exists playtest_feedback_user_id_idx
  on public.playtest_feedback (user_id);

create index if not exists playtest_feedback_level_slug_idx
  on public.playtest_feedback (level_slug);

alter table public.playtest_feedback enable row level security;

create policy "Public read access for playtest feedback"
  on public.playtest_feedback
  for select
  to anon, authenticated
  using (true);

create policy "Guests can submit anonymous playtest feedback"
  on public.playtest_feedback
  for insert
  to anon
  with check (user_id is null);

create policy "Authenticated users can submit playtest feedback"
  on public.playtest_feedback
  for insert
  to authenticated
  with check (user_id is null or user_id = (select auth.uid()));

create policy "Users can delete their own playtest feedback"
  on public.playtest_feedback
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 4. Speedrun / clear-time leaderboard
create table if not exists public.leaderboard_entries (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  player_name text not null check (char_length(trim(player_name)) between 1 and 40),
  level_slug text not null references public.levels(slug) on delete cascade,
  clear_time_ms integer not null check (clear_time_ms > 0 and clear_time_ms <= 86400000),
  deaths integer not null default 0 check (deaths >= 0 and deaths <= 9999),
  notes text check (notes is null or char_length(notes) <= 160),
  created_at timestamptz not null default now()
);

create index if not exists leaderboard_level_time_idx
  on public.leaderboard_entries (level_slug, clear_time_ms asc);

create index if not exists leaderboard_user_id_idx
  on public.leaderboard_entries (user_id);

alter table public.leaderboard_entries enable row level security;

create policy "Public read access for leaderboard"
  on public.leaderboard_entries
  for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can submit their own leaderboard runs"
  on public.leaderboard_entries
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Authenticated users can update their own leaderboard runs"
  on public.leaderboard_entries
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Authenticated users can delete their own leaderboard runs"
  on public.leaderboard_entries
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 5. Seed canonical levels and achievements from Synapse
insert into public.levels (slug, kicker, title, summary, sort_order) values
  ('prisoner-trail', 'Tutorial', 'Prisoner Trail', 'A chained, open-sky walkway that teaches movement and interaction before anything can go wrong.', 1),
  ('prison-spire', 'Level 1', 'Prison Spire', 'A tall tower of cells and stone, where you first find out you can shrink.', 2),
  ('the-cave', 'Level 2', 'The Cave', 'Dark tunnels with a hunter that tracks you. Knowing the map matters more than speed.', 3),
  ('warmage-court', 'Level 3', 'Warmage Court', 'The final hall. Everything you learned is tested while the court fights back.', 4)
on conflict (slug) do nothing;

insert into public.achievements (slug, title, icon_path, sort_order) values
  ('tip-the-scales', 'Tip the Scales', 'assets/ach-tip-the-scales.webp', 1),
  ('something-in-the-margins', 'Something in the Margins', 'assets/ach-something-in-the-margins.webp', 2),
  ('while-its-still-burning', 'While It’s Still Burning', 'assets/ach-while-its-still-burning.webp', 3),
  ('the-whole-picture', 'The Whole Picture', 'assets/ach-the-whole-picture.webp', 4),
  ('return-to-sender', 'Return to Sender', 'assets/ach-return-to-sender.webp', 5),
  ('the-jailer-jailed', 'The Jailer, Jailed', 'assets/ach-the-jailer-jailed.webp', 6),
  ('across-the-void', 'Across the Void', 'assets/ach-across-the-void.webp', 7),
  ('the-forbidden-collection', 'The Forbidden Collection', 'assets/ach-the-forbidden-collection.webp', 8)
on conflict (slug) do nothing;

-- 6. Public Storage bucket for Synapse media & builds
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'synapse-media',
  'synapse-media',
  true,
  52428800,
  array['video/mp4', 'image/webp', 'image/png', 'application/zip']
)
on conflict (id) do nothing;

create policy "Public read access for synapse-media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'synapse-media');
