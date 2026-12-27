import type { Metadata } from 'next';
import Home from '../Home';

export const metadata: Metadata = {
  title: 'Icebreaker Games for Everyone · Crafted by Teja',
  description: 'Free party games about famous cartoons, heroes, films and songs in Telugu, Hindi, English, Tamil and Kannada. Play in the browser.',
};

export default function Page() {
  return <Home audience="everyone" />;
}
