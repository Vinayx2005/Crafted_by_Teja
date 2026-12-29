-- Adds "A Sweet Soul of 30 Springs" to dilse.books.
-- Synopsis comes from the published copy in the Writer app.
-- The cover ships with the site (apps/dilse/public), so deploy dilse BEFORE
-- running this or the live page shows a broken image. Safe to re-run.
insert into dilse.books
  (slug, title, description, body_md, date_display, genre, cover_url, buying_link, published_at, author_email)
values (
  'a-sweet-soul-of-30-springs',
  'A Sweet Soul of 30 Springs',
  'A story about the pursuit of happiness, and the lesson that came from a 20-year-old boy.',
  $BOOK$Have you ever wondered, “What is the meaning of life?”

When I asked a few people, some said it was to earn money. Others said it was to live happily. A few believed life had no meaning at all — we must give it one ourselves.

But I was always stuck on a deeper question. Why should we give life a meaning in the first place? Why do we exist? Why does this world exist? And why should we keep doing what we are doing? I never found an answer.

Meet another curious soul — Nani, who began his career at 22. After a decade of navigating different workplaces, meeting different people, and experiencing the good, the bad, and the ugly, he had been supported, celebrated, and sometimes brought to his knees.

Yet, in his pursuit of happiness, he had something unexpected to learn from a 20-year-old boy. A lesson that made him question everything he thought he knew about happiness.$BOOK$,
  '19 December 2026',
  'Novel',
  '/a-sweet-soul-of-30-springs.jpg',
  null,
  '2026-12-19 00:00:00+05:30',
  'vinayteja23@gmail.com'
)
on conflict (slug) do nothing;

-- New synopsis for Aksharaala Nuvve.
update dilse.books set body_md = $BOOK$Aksharaala Nuvve is a deeply emotional love story that reminds us of one simple truth — love is not just about feelings, it is about sacrifice and choices. In every relationship, there comes a moment where we must choose between a positive path and a negative one. This story beautifully shows how the choices we make during conflicts can shape love, relationships, and life itself. Through the journey of Chaitanya and Nidharshana, the book explores what happens when love is chosen over ego, understanding over anger, and sacrifice over selfishness. Their story takes us through the struggles they face, the sacrifices they make for each other, the hardships that test their bond, and the sweet, playful moments that make their love special. What makes Aksharaala Nuvve truly touching is the way the couple narrates their own journey — their emotions, experiences, and lessons — directly to the reader. It feels personal, real, and deeply relatable. This book doesn’t just tell a love story; it makes you feel love. It invites you to reflect on your own choices and understand what it truly takes to love someone. Reading Aksharaala Nuvve will give you a fresh perspective on love — its beauty, its challenges, and the sacrifices that make it meaningful.$BOOK$
where slug = 'aksharaala-nuvve';

-- Amazon links (shown as the button under each cover on the Books page).
-- TODO: both links are the same as supplied; confirm the right one per book.
update dilse.books set buying_link = 'https://amzn.in/d/08ANJtT2' where slug = 'a-sweet-soul-of-30-springs';
update dilse.books set buying_link = 'https://amzn.in/d/08ANJtT2' where slug = 'aksharaala-nuvve';

-- Launch date fix, for databases where the insert above already ran with 27 December.
update dilse.books
set date_display = '19 December 2026', published_at = '2026-12-19 00:00:00+05:30'
where slug = 'a-sweet-soul-of-30-springs';
