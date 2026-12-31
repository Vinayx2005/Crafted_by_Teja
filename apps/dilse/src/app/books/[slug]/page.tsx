import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { supabase, Book } from '@/lib/supabase';
import { BookDetail } from '../BookDetail';
import { BooksHero } from '../BooksHero';

export const revalidate = 60;

type PageProps = { params: { slug: string } };

async function loadBook(slug: string): Promise<Book | null> {
  const { data } = await supabase
    .from('books')
    .select('*')
    .eq('slug', slug)
    .not('published_at', 'is', null)
    .maybeSingle();
  return (data as Book | null) ?? null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const b = await loadBook(params.slug);
  if (!b) return { title: 'Book not found · DILSe' };
  const title = b.og_title || b.title;
  const description = b.og_description || b.description || undefined;
  const image = b.og_image_url || b.cover_url;
  return {
    title: `${title} · DILSe`,
    description,
    openGraph: { title, description, url: `/books/${b.slug}`, images: image ? [image] : undefined },
    twitter: { card: 'summary_large_image', title, description, images: image ? [image] : undefined },
  };
}

export default async function BookPage({ params }: PageProps) {
  const book = await loadBook(params.slug);
  if (!book) notFound();

  return (
    <>
      <BooksHero />
      <section className="bg-white py-20">
        <div className="container mx-auto px-6 sm:px-[50px] max-w-7xl">
          <div className="mx-auto max-w-6xl">
            <Link href="/books" className="inline-flex items-center gap-2 text-sm font-serif text-gray-500 hover:text-black mb-12 transition-colors">
              <ArrowLeft size={16} /> All books
            </Link>
            <BookDetail book={book} />
          </div>
        </div>
      </section>
    </>
  );
}
