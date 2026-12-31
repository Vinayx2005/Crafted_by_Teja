import { supabase, Book } from '@/lib/supabase';
import { BooksHero } from './BooksHero';
import { BookDetail } from './BookDetail';

export const revalidate = 60;

export const metadata = {
  title: 'Books · DILSe',
  description: 'Books by Teja Surishetti — Aksharaala Nuvve and more.',
};

async function getBooks(): Promise<Book[]> {
  const { data } = await supabase
    .from('books')
    .select('*')
    .not('published_at', 'is', null)
    .order('published_at', { ascending: false });
  return (data || []) as Book[];
}

export default async function BooksPage() {
  const books = await getBooks();

  return (
    <>
      <BooksHero />

      <section className="bg-white py-24">
        <div className="container mx-auto px-6 sm:px-[50px] max-w-7xl space-y-24">
          {books.length === 0 ? (
            <p className="text-center text-gray-500 font-serif">No books yet.</p>
          ) : books.map((book) => (
            <BookDetail key={book.id} book={book} />
          ))}
        </div>
      </section>
    </>
  );
}
