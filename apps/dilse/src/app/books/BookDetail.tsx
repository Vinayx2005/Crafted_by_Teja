import type { Book } from '@/lib/supabase';

// One book: cover, Amazon button and synopsis. Used by the Books list and by
// each book's own page.
export function BookDetail({ book }: { book: Book }) {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-16 lg:flex-row lg:items-start">
      <div className="w-full flex-shrink-0 lg:w-1/3">
        <img
          src={book.cover_url || '/aksharaala-nuvve.jpg'}
          alt={`${book.title} cover`}
          className="mx-auto w-full max-w-[360px] rounded-sm"
        />
        {book.buying_link && (
          <a
            href={book.buying_link}
            target="_blank"
            rel="noreferrer"
            aria-label={`Check out ${book.title} on Amazon`}
            className="mx-auto mt-6 flex h-12 w-full max-w-[360px] items-center justify-center rounded-full bg-[#FF9900] px-8 font-serif font-bold text-black transition-colors hover:bg-[#E88B00]"
          >
            Check it out on Amazon
          </a>
        )}
      </div>
      <div className="w-full lg:w-3/5 flex flex-col gap-8">
        <div className="flex items-center gap-4 border-b border-gray-200 pb-4 font-serif text-sm uppercase tracking-widest text-gray-500">
          {book.date_display && <><span>Published: {book.date_display}</span><span>•</span></>}
          {book.genre && <span>{book.genre}</span>}
        </div>
        <div>
          <h2 className="font-serif text-4xl font-bold leading-tight md:text-5xl">{book.title}</h2>
          {book.description && (
            <p className="mt-6 max-w-3xl text-[16px] leading-relaxed text-gray-700">{book.description}</p>
          )}
        </div>
        {book.body_md && (
          <div className="dilse-prose max-w-none">
            {book.body_md.split(/\n\n+/).map((p) => <p key={p}>{p}</p>)}
          </div>
        )}
      </div>
    </div>
  );
}
