-- Copy Content Calendar schedules from one brand to another.
-- Run in the Supabase SQL editor (it runs as the database owner, so row-level security does not block it).
-- Change the two brand names below. Nothing is deleted; running it twice does not make duplicates.
--
-- What is copied: day, topic, notes, platforms, repeat rule and repeat end.
-- What is not: the "Completed" ticks (done_days start empty) and the link to a script
-- (scripts belong to the old brand, so the copy has none).

-- 1) Check first: what would be copied.
select c.day, c.topic, c.repeat, c.repeat_until, c.platforms
from public.studio_calendar c
join public.studio_brands b on b.id = c.brand_id
where b.name = '18startup'                       -- FROM this brand
order by c.day;

-- 2) Copy.
insert into public.studio_calendar (brand_id, day, topic, notes, platforms, repeat, repeat_until)
select t.id, c.day, c.topic, c.notes, c.platforms, c.repeat, c.repeat_until
from public.studio_calendar c
join public.studio_brands s on s.id = c.brand_id and s.name = '18startup'          -- FROM this brand
join public.studio_brands t on t.name = 'NEW BRAND NAME' and t.archived_at is null -- TO this brand
where not exists (
  select 1 from public.studio_calendar x
  where x.brand_id = t.id and x.day = c.day and x.topic = c.topic
);

-- Only some of them? Add to the WHERE of step 2, for example:
--   and c.day >= date '2026-12-01'            -- from 1 Dec on
--   and c.topic ilike '%Reddit%'              -- only these topics
