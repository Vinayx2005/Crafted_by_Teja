'use client';

// Team names (setup) and scoreboard (play), shared by the games where teams race on the same card.

import { Minus, Plus } from 'lucide-react';

export function TeamNames({ teams, onChange }: { teams: string[]; onChange: (teams: string[]) => void }) {
  return (
    <div>
      <span className="text-xs text-white/50">Teams</span>
      <div className="mt-1 space-y-2">
        {teams.map((t, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={t}
              onChange={(e) => onChange(teams.map((v, j) => (j === i ? e.target.value : v)))}
              aria-label={`Team ${i + 1} name`}
              className="bg-18-bg border border-18-border rounded-xl px-3 py-2 text-white outline-none focus:border-18-orange/60 flex-1 min-w-0"
            />
            <button
              aria-label={`Remove ${t}`}
              disabled={teams.length <= 2}
              onClick={() => onChange(teams.filter((_, j) => j !== i))}
              className="h-10 w-10 rounded-xl border border-18-border text-white/60 hover:text-white disabled:opacity-30 flex items-center justify-center"
            >
              <Minus size={14} />
            </button>
          </div>
        ))}
        {teams.length < 8 && (
          <button
            onClick={() => onChange([...teams, `Team ${String.fromCharCode(65 + teams.length)}`])}
            className="inline-flex items-center gap-1 text-sm text-white/70 hover:text-white"
          >
            <Plus size={14} /> Add team
          </button>
        )}
      </div>
    </div>
  );
}

// `step` is how many points one tap on − / + moves.
export function Scoreboard({
  teams,
  scores,
  step = 1,
  compact = false,
  onAdjust,
}: {
  teams: string[];
  scores: number[];
  step?: number;
  compact?: boolean; // phones: name and score on one line; with 5+ teams also four across, without − / +
  onAdjust: (team: number, by: number) => void;
}) {
  const points = step === 1 ? 'a point' : `${step} points`;
  const tight = compact && teams.length > 4;
  const btn = `${tight ? 'max-md:hidden ' : ''}h-7 w-7 shrink-0 rounded-full border border-18-border text-white/60 hover:text-white flex items-center justify-center`;
  return (
    <div className={`grid gap-2 mb-4 ${compact ? 'max-md:gap-1.5 max-md:mb-2' : ''} ${tight ? 'grid-cols-4' : teams.length === 2 ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-4'}`}>
      {teams.map((t, i) => (
        <div
          key={i}
          className={`bg-18-surface border border-18-border rounded-2xl px-3 py-2 ${
            compact ? 'max-md:flex max-md:items-center max-md:gap-1 max-md:px-1.5 max-md:py-1 max-md:rounded-xl' : ''
          }`}
        >
          <p className={`text-xs text-white/50 truncate ${compact ? 'max-md:flex-1 max-md:min-w-0' : ''}`}>{t}</p>
          <div className={`flex items-center justify-between ${compact ? 'max-md:gap-1' : ''}`}>
            <button aria-label={`Take ${points} from ${t}`} onClick={() => onAdjust(i, -step)} className={btn}>
              <Minus size={12} />
            </button>
            <span className={`text-2xl md:text-3xl font-black tabular-nums ${compact ? 'max-md:text-base max-md:leading-none' : ''}`}>{scores[i]}</span>
            <button aria-label={`Give ${points} to ${t}`} onClick={() => onAdjust(i, step)} className={btn}>
              <Plus size={12} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
