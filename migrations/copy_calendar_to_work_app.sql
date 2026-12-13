-- Copy the Content Studio calendar (this repo's Supabase project) into the Work app (work.18startup.com).
-- The two apps use separate Supabase projects. In the Work app's project the Studio tables are in the
-- "studio" schema (studio.studio_calendar), not "public", which is why public.studio_calendar "does not exist" there.
-- Nothing is deleted.

-- ============ STEP 1: run in the CONTENT STUDIO project (nqgflcoqfrqzelzduuhs) ============
-- It prints one block of INSERT statements. Copy the whole result cell.
select string_agg(format(
  'insert into studio.studio_calendar (brand_id, day, topic, notes, platforms, repeat, repeat_until) '
  || 'select b.id, %L, %L, %L, %L, %L, %L from studio.studio_brands b where b.name = %L and b.archived_at is null '
  || 'and not exists (select 1 from studio.studio_calendar x where x.brand_id = b.id and x.day = %L and x.topic = %L);',
  c.day, c.topic, c.notes, c.platforms, c.repeat, c.repeat_until, '18startup', c.day, c.topic), E'\n' order by c.day)
from public.studio_calendar c
join public.studio_brands s on s.id = c.brand_id
where s.name = '18startup';

-- ============ STEP 2: run in the WORK APP project ============
-- a) Check the brand name there (the copied rows go to the brand called '18startup'; if it is named
--    differently, change '18startup' in the step 1 query's second-to-last argument and run step 1 again):
select id, name from studio.studio_brands where archived_at is null;
-- b) Paste the result of step 1 and run it. Running it twice does not make duplicates.
