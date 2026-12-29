import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Guess The Cartoon, Hero, Heroine, Film or Song · Games for Everyone',
  description: 'Party guessing game with famous cartoons, heroes, heroines, films and songs in Telugu, Hindi, English, Tamil and Kannada.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
