'use client';

// "What do you want to play with?" → category, then industry (not for cartoons). Shared by both everyone games.

import { useMemo, useState } from 'react';
import { Cat, Clapperboard, Music, Sparkles, Star, type LucideIcon } from 'lucide-react';
import { CATEGORIES, INDUSTRIES, deckFor, type Category, type Choice } from './cards';

const ICONS: Record<Category, LucideIcon> = { cartoons: Cat, heroes: Star, heroines: Sparkles, films: Clapperboard, music: Music };

export function usePicker() {
  const [category, setCategory] = useState<Category | null>(null);
  const [choice, setChoice] = useState<Choice | null>(null);
  const deck = useMemo(() => deckFor(category, choice), [category, choice]);

  const on = (active: boolean) =>
    active ? 'border-18-orange text-18-orange' : 'border-18-border text-white/70 hover:text-white';

  const setup = (
    <>
      <div role="group" aria-label="Category">
        <span className="text-xs text-white/50">What do you want to play with?</span>
        <div className="mt-1 grid grid-cols-2 gap-2">
          {(Object.keys(CATEGORIES) as Category[]).map((c) => {
            const Icon = ICONS[c];
            return (
              <button
                key={c}
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className={`rounded-xl border p-3 text-left transition-colors first:col-span-2 ${on(category === c)}`}
              >
                <span className="flex items-center gap-2 font-bold">
                  <Icon size={16} /> {CATEGORIES[c].label}
                </span>
                <span className="block text-xs text-white/50 mt-1">{CATEGORIES[c].about}</span>
              </button>
            );
          })}
        </div>
      </div>
      {category && category !== 'cartoons' && (
        <div role="group" aria-label="Industry">
          <span className="text-xs text-white/50">Which industry?</span>
          <div className="mt-1 flex flex-wrap gap-2">
            {([...INDUSTRIES, 'Mix'] as Choice[]).map((i) => (
              <button
                key={i}
                aria-pressed={choice === i}
                onClick={() => setChoice(i)}
                className={`px-3 py-2 rounded-xl border text-sm transition-colors ${on(choice === i)}`}
              >
                {i}
              </button>
            ))}
          </div>
        </div>
      )}
      {deck.length > 0 && <p className="text-xs text-white/50">{deck.length} famous cards ready.</p>}
    </>
  );

  return { category, deck, setup };
}
