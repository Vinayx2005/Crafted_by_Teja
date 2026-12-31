import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Guess the Movies · Games for Everyone',
  description:
    'Open the hero, heroine, villain, story and side actor one by one and guess the movie. Telugu, Hindi, English, Tamil and Kannada films.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
