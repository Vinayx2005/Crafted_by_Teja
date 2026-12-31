'use client';

import TabooGame, { Box, Sign } from '../TabooGame';
import { CARDS, SIMPLE_ICONS, type TabooCard } from './cards';

const HOW_TO_PLAY = [
  'Pick an admin to run the screen. Everyone else splits into teams.',
  'Each card is a puzzle: logo colour + core job + taboo word = the company.',
  'All teams see the same card and race against the same clock. Shout the answer!',
  'The admin taps Reveal (or the timer runs out), then gives the point to the team that got it first.',
  'After the last card, the team with the most points wins.',
];

const RULES = [
  'First correct answer wins the card — the admin decides who was first.',
  'One answer per shout. No rattling off a list of names.',
  'Nobody says the taboo word out loud — it’s a hint for your eyes only.',
  'The admin’s call is final. Points can be adjusted with + / − at any time.',
];

// Light brand colours (e.g. Snapchat yellow) need a dark tile behind the logo to stay visible.
function isLight(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 180;
}

// "Disney+ Hotstar" → "DH", "Flipkart" → "F"
const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w.match(/[A-Za-z0-9]/)?.[0] ?? '')
    .join('')
    .slice(0, 3)
    .toUpperCase();

function Card({ c, revealed }: { c: TabooCard; revealed: boolean }) {
  const icon = `url(${SIMPLE_ICONS}/${c.slug}.svg)`;
  return (
    <div className="w-full grid grid-cols-[1fr_auto_1fr] max-md:[&>*:nth-child(2)]:self-center max-md:[&>*:nth-child(n+4)]:col-span-3 md:flex md:items-center gap-2">
      <Box label="Logo colour">
        <div className="h-10 w-24 md:h-16 md:w-16 rounded-xl border border-white/15" style={{ background: c.hex }} />
      </Box>
      <Sign>+</Sign>
      <Box label="Core job">
        <span className="text-base md:text-lg font-bold leading-tight">{c.job}</span>
      </Box>
      <Sign>+</Sign>
      <Box label="Taboo word">
        <span className="text-base md:text-lg font-bold leading-tight text-red-300">{c.word}</span>
      </Box>
      <Sign>=</Sign>
      <Box label={revealed ? 'It’s' : 'Company?'}>
        {revealed && !c.slug ? (
          // No logo available: initials on the brand colour.
          <div
            className={`h-14 w-14 md:h-20 md:w-20 rounded-xl flex items-center justify-center text-xl md:text-2xl font-black border border-white/15 ${
              isLight(c.hex) ? 'text-black' : 'text-white'
            }`}
            style={{ background: c.hex }}
          >
            {initials(c.company)}
          </div>
        ) : (
          <div
            className={`relative h-14 w-14 md:h-20 md:w-20 rounded-xl flex items-center justify-center ${
              !revealed || isLight(c.hex) ? 'bg-18-surface-2' : 'bg-white'
            }`}
          >
            {!revealed && (
              <span className="absolute inset-0 flex items-center justify-center text-3xl md:text-4xl font-black text-white/40">
                ?
              </span>
            )}
            {/* Kept in the page while hidden (invisible, not removed) so the logo is already loaded at reveal. */}
            {c.slug && (
              <div
                role="img"
                aria-label={revealed ? `${c.company} logo` : 'Hidden logo'}
                className={`h-10 w-10 md:h-12 md:w-12 ${revealed ? '' : 'invisible'}`}
                style={{
                  background: c.hex,
                  WebkitMaskImage: icon,
                  maskImage: icon,
                  WebkitMaskSize: 'contain',
                  maskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                  maskPosition: 'center',
                }}
              />
            )}
          </div>
        )}
        {revealed && <span className="text-base md:text-lg font-black leading-tight text-18-orange">{c.company}</span>}
      </Box>
    </div>
  );
}

export default function PitchTaboo() {
  return (
    <TabooGame
      title="Pitch Taboo"
      intro={
        <>
          Logo colour + core job + taboo word = ? Every team races on the same card. The admin reveals the answer and
          gives the point to whoever got it first.
        </>
      }
      howToPlay={HOW_TO_PLAY}
      rules={RULES}
      cards={CARDS}
      label={(c) => c.company}
      renderCard={(c, revealed) => <Card c={c} revealed={revealed} />}
    />
  );
}
