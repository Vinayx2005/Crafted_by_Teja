'use client';

import { Fragment } from 'react';
import TabooGame, { Box, Sign } from '../../TabooGame';
import { CATEGORIES, type Category, type EveryoneCard } from '../cards';
import { usePicker } from '../usePicker';

const HOW_TO_PLAY = [
  'Pick cartoons, heroes, heroines, films or music. For all except cartoons, pick the industry too, or Mix.',
  'Pick an admin to run the screen. Everyone else splits into teams.',
  'Each card is a puzzle: the clues + a taboo word = the answer.',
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

const text = 'text-base md:text-lg font-bold leading-tight break-words max-w-full';

// Clues in rows of two (the extra clue sits beside the taboo word), then the answer on its own row.
function Card({ c, category, revealed }: { c: EveryoneCard; category: Category; revealed: boolean }) {
  const { one, clues, extra } = CATEGORIES[category];
  const taboo = { label: 'Taboo word', value: c.word, taboo: true };
  const rows =
    category === 'music'
      ? [
          [{ label: clues[1], value: c.clue2 }],
          [taboo, { label: c.industry === 'English' ? 'Artist (film)' : clues[0], value: c.clue1 }],
        ]
      : [
          [
            { label: clues[0], value: c.clue1 },
            { label: clues[1], value: c.clue2 },
          ],
          [taboo, { label: extra ?? '', value: c.extra ?? '' }],
        ];
  return (
    <div className="w-full">
      {c.industry && (
        <p className="text-xs font-bold uppercase tracking-widest text-18-orange mb-3 max-md:mb-1.5">
          {c.industry} {one}
        </p>
      )}
      <div className="flex flex-col gap-2 max-md:gap-1">
        {rows.map((row, i) => (
          <Fragment key={i}>
            {i > 0 && <Sign>+</Sign>}
            <div className="flex items-stretch gap-2">
              {row.map((b, j) => (
                <Fragment key={b.label}>
                  {j > 0 && <span className="self-center"><Sign>+</Sign></span>}
                  <Box label={b.label} compact>
                    <span className={`${text} ${'taboo' in b ? 'text-red-300' : ''}`}>{b.value}</span>
                  </Box>
                </Fragment>
              ))}
            </div>
          </Fragment>
        ))}
        <Sign>=</Sign>
        <div className="flex">
          <Box label={revealed ? 'It’s' : `${one}?`} compact>
            {revealed ? (
              <span className={`${text} text-18-orange`}>{c.name}</span>
            ) : (
              <span className="text-2xl font-black text-white/40">?</span>
            )}
          </Box>
        </div>
      </div>
    </div>
  );
}

export default function PitchTabooEveryone() {
  const { category, deck, setup } = usePicker();
  return (
    <TabooGame
      title="Tabu"
      intro={
        <>
          The clues + a taboo word = ? Every team races on the same card. The admin reveals the answer and gives the
          point to whoever got it first.
        </>
      }
      howToPlay={HOW_TO_PLAY}
      rules={RULES}
      cards={deck}
      label={(c) => c.name}
      setup={setup}
      backHref="/everyone"
      renderCard={(c, revealed) => category && <Card c={c} category={category} revealed={revealed} />}
    />
  );
}
