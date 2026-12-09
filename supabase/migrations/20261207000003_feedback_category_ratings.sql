-- Optional, additive: stores the eight per-category ratings from the redesigned feedback form.
-- The existing "rating" column keeps the overall-enjoyment score, so old rows and old clients keep working.
alter table public.playtest_feedback
  add column if not exists ratings jsonb;

alter table public.playtest_feedback
  drop constraint if exists playtest_feedback_ratings_shape;
alter table public.playtest_feedback
  add constraint playtest_feedback_ratings_shape
  check (ratings is null or (jsonb_typeof(ratings) = 'object' and pg_column_size(ratings) < 512));
