grant usage on schema public to anon, authenticated;

-- Public read-only showcase tables
grant select on table public.levels to anon, authenticated;
grant select on table public.achievements to anon, authenticated;

-- Playtest feedback: guests can read & insert; authenticated users can read, insert & delete own
grant select, insert on table public.playtest_feedback to anon;
grant select, insert, delete on table public.playtest_feedback to authenticated;

-- Leaderboard: guests can read; authenticated users can read, insert, update & delete own
grant select on table public.leaderboard_entries to anon;
grant select, insert, update, delete on table public.leaderboard_entries to authenticated;
