'use client';

import { useRef, useState } from 'react';
import SwipeGame from '../../SwipeGame';
import { CATEGORIES, type Category, type EveryoneCard } from '../cards';
import { IMAGES } from '../images';
import { usePicker } from '../usePicker';

const HOW_TO_PLAY = [
  'Pick cartoons, heroes, heroines, films or music. For all except cartoons, pick the industry too, or Mix.',
  'Split into two teams. One player from the guessing team turns away from the screen.',
  'Start the turn. A name appears: your team gives clues, the other team tries to throw the guesser off.',
  'Swipe right (or tap Guessed) when they get it. Swipe left to skip.',
  'When the buzzer goes, hand over to the other team. Most points wins.',
];

const RULES = [
  'You can talk, act, hum and give clues.',
  'Don’t say any word from the name on the card.',
  'The small orange text is there to help you give clues. You can use it.',
  'There’s no limit on the number of clues.',
];

const NO_PICTURE: Record<Category, string> = { cartoons: '📺', heroes: '🎬', heroines: '🎬', films: '🎬', music: '🎵' };

// Picture on the first half, name and details on the second (stacked on phones).
function GuessCard({ c, category }: { c: EveryoneCard; category: Category }) {
  // The photo host sometimes refuses a request: try each picture once more, then show the icon.
  const [failed, setFailed] = useState(false);
  const retried = useRef(false);
  const img = failed ? undefined : IMAGES[`${category}:${c.industry ?? ''}:${c.name}`];
  return (
    <div className="w-full max-md:h-full max-md:flex max-md:flex-col max-md:gap-2 md:grid md:grid-cols-2 md:gap-6 md:items-center">
      <div
        className={`max-md:flex-1 max-md:min-h-0 md:h-72 rounded-2xl overflow-hidden flex items-center justify-center ${
          img?.fit === 'contain' ? 'bg-white' : 'bg-18-bg'
        }`}
      >
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img.src}
            alt={img.who ?? c.name}
            onError={(e) => {
              if (retried.current) return setFailed(true);
              retried.current = true;
              const el = e.currentTarget;
              setTimeout(() => (el.src = img.src), 1500);
            }}
            draggable={false} // native image drag would hijack the swipe
            className={`h-full w-full ${img.fit === 'contain' ? 'object-contain p-2' : 'object-cover object-top'}`}
          />
        ) : (
          <span className="text-7xl" aria-hidden>{NO_PICTURE[category]}</span>
        )}
      </div>
      <div className="min-w-0">
        <h2 className="text-3xl max-md:text-2xl md:text-4xl font-black tracking-tight break-words">{c.name}</h2>
        <p className="text-sm md:text-base text-18-orange font-semibold mt-3 max-md:mt-1">
          {[c.industry, c.clue1].filter(Boolean).join(' · ')}
        </p>
        <p className="text-sm md:text-base text-white/60 mt-1 max-md:mt-0.5">{c.clue2}</p>
        {c.extra && (
          <p className="text-sm text-white/60 mt-1 max-md:mt-0.5">
            {CATEGORIES[category].extra}: {c.extra}
          </p>
        )}
        {img && (
          <a
            href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(img.file)}`}
            target="_blank"
            rel="noreferrer"
            onPointerDown={(e) => e.stopPropagation()} // tapping the credit shouldn't start a swipe
            className="inline-block text-[10px] text-white/40 hover:text-white/70 mt-3 max-md:mt-1"
          >
            {img.who && `Pictured: ${img.who} · `}Photo: Wikimedia Commons
          </a>
        )}
      </div>
    </div>
  );
}

export default function GuessThe() {
  const { category, deck, setup } = usePicker();
  return (
    <SwipeGame
      title={category ? `Guess The ${CATEGORIES[category].one}` : 'Guess The…'}
      intro={
        <>
          One player faces away from the screen. Their team gives clues, the other team tries to throw them off. Swipe{' '}
          <b className="text-white">right</b> when they get it, <b className="text-white">left</b> to skip.
        </>
      }
      howToPlay={HOW_TO_PLAY}
      rules={RULES}
      items={deck}
      label={(c) => c.name}
      setup={setup}
      backHref="/everyone"
      renderCard={(c) => category && <GuessCard c={c} category={category} />}
    />
  );
}
