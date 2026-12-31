import { HeroInner } from '../HeroInner';

// Banner shared by the Books list and each book's own page.
export function BooksHero() {
  return (
    <section className="relative h-[50vh] min-h-[400px] w-full overflow-hidden flex items-end">
      <div className="absolute inset-0 z-0">
        <img src="/teja-hero.png" alt="Teja Surishetti" className="h-full w-full object-cover object-top grayscale" />
        <div className="absolute inset-0 bg-black/40" />
      </div>
      <HeroInner
        heading="Books"
        sub="Long-form stories bound in paper — where a moment stretches into a life. Each one written from the heart, in Telugu and English."
      />
    </section>
  );
}
