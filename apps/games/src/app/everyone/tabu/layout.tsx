import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tabu · Games for Everyone',
  description: 'The clues + a taboo word = ? Guess famous cartoons, heroes, heroines, films and songs before the clock runs out.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
