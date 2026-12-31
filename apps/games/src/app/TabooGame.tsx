'use client';

// Shared engine for the Pitch Taboo games (founders and everyone): clue + clue + taboo word = answer.
// All teams race on the same card at the same time; the admin (host) awards the point.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, RotateCcw, SkipForward, Trophy } from 'lucide-react';
import { GameHeader, GameScreen, buzzer, shuffle } from './GameShell';
import { Scoreboard, TeamNames } from './Teams';

type Phase = 'setup' | 'playing' | 'over';

type Props<T> = {
  title: string;
  intro: ReactNode;
  howToPlay: string[];
  rules: string[];
  cards: T[]; // empty = nothing picked yet, so the game can't start
  label: (card: T) => string; // shown in the final results list
  renderCard: (card: T, revealed: boolean) => ReactNode;
  setup?: ReactNode; // extra choices shown first on the setup screen
  backHref?: string;
};

export function Box({ label, compact, children }: { label: string; compact?: boolean; children: ReactNode }) {
  return (
    <div
      className={`flex-1 min-w-0 rounded-2xl border border-18-border bg-18-bg p-2 max-md:py-1.5 md:p-3 min-h-[4.5rem] max-md:min-h-[3.5rem] ${compact ? '' : 'md:min-h-[9.5rem]'} flex flex-col items-center justify-center gap-1 md:gap-2`}
    >
      <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">{label}</span>
      {children}
    </div>
  );
}

export const Sign = ({ children }: { children: string }) => (
  <span className="text-xl md:text-3xl leading-none font-black text-white/40 text-center shrink-0" aria-hidden>
    {children}
  </span>
);

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export default function TabooGame<T>({
  title,
  intro,
  howToPlay,
  rules,
  cards,
  label,
  renderCard,
  setup,
  backHref,
}: Props<T>) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [teams, setTeams] = useState(['Team A', 'Team B']);
  const [scores, setScores] = useState([0, 0]);
  const [seconds, setSeconds] = useState(30);
  const [cardsPerGame, setCardsPerGame] = useState(15);
  const [deck, setDeck] = useState<T[]>([]);
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [left, setLeft] = useState(30);
  const [played, setPlayed] = useState<{ card: T; winner: number | null }[]>([]); // winner null = skipped / nobody
  const dialog = useRef<HTMLDialogElement>(null);
  const endsAt = useRef(0);
  const pausedMs = useRef<number | null>(null);
  const audio = useRef<AudioContext | null>(null);

  const card = deck[pos];

  // Per-card countdown, shared by all teams. Time's up = buzzer + reveal. Paused while the help popup is open.
  useEffect(() => {
    if (phase !== 'playing' || revealed) return;
    const id = setInterval(() => {
      if (dialog.current?.open) return;
      if (pausedMs.current !== null) {
        endsAt.current = Date.now() + pausedMs.current;
        pausedMs.current = null;
      }
      const s = Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        clearInterval(id);
        buzzer(audio.current);
        setRevealed(true);
      }
    }, 200);
    return () => clearInterval(id);
  }, [phase, revealed, pos]);

  function startCard() {
    endsAt.current = Date.now() + seconds * 1000;
    setLeft(seconds);
    setRevealed(false);
  }

  function start() {
    const names = teams.map((t) => t.trim()).filter(Boolean);
    if (names.length < 2 || cards.length === 0) return;
    audio.current ??= new AudioContext(); // unlocked by this tap so the buzzer can play later
    audio.current.resume();
    const s = clamp(seconds, 5, 300);
    setSeconds(s);
    setTeams(names);
    setScores(names.map(() => 0));
    setDeck(shuffle(cards));
    setPos(0);
    setPlayed([]);
    endsAt.current = Date.now() + s * 1000;
    setLeft(s);
    setRevealed(false);
    setPhase('playing');
  }

  // Admin's call for this card: a team index, or null for skipped / nobody.
  function award(winner: number | null) {
    if (card === undefined) return;
    if (winner !== null) setScores((sc) => sc.map((v, i) => (i === winner ? v + 1 : v)));
    setPlayed((p) => [...p, { card, winner }]);
    if (played.length + 1 >= Math.min(cardsPerGame, cards.length)) {
      setPhase('over');
      return;
    }
    setPos(pos + 1);
    startCard();
  }

  // Keyboard for the admin: → reveal, ← skip, then 1–9 awards that team, 0 = nobody.
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (dialog.current?.open || (e.target as HTMLElement).tagName === 'INPUT') return;
      if (!revealed && e.key === 'ArrowRight') setRevealed(true);
      else if (!revealed && e.key === 'ArrowLeft') award(null);
      else if (revealed && e.key === '0') award(null);
      else if (revealed && /^[1-9]$/.test(e.key) && Number(e.key) <= teams.length) award(Number(e.key) - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const field = 'bg-18-bg border border-18-border rounded-xl px-3 py-2 text-white outline-none focus:border-18-orange/60';
  const chip = (on: boolean) =>
    `px-3 py-2 rounded-xl border text-sm ${on ? 'border-18-orange text-18-orange' : 'border-18-border text-white/70'}`;
  const best = Math.max(...scores);
  const leaders = teams.filter((_, i) => scores[i] === best);

  const scoreboard = (
    <Scoreboard
      teams={teams}
      scores={scores}
      compact={phase === 'playing'}
      onAdjust={(team, by) => setScores((s) => s.map((v, j) => (j === team ? v + by : v)))}
    />
  );

  return (
    <GameScreen fit={phase !== 'setup'}>
      <GameHeader
        compact={phase !== 'setup'}
        title={title}
        howToPlay={howToPlay}
        rules={rules}
        backHref={backHref}
        dialog={dialog}
        onOpen={() => {
          if (phase === 'playing' && !revealed) pausedMs.current = endsAt.current - Date.now();
        }}
      />

      {phase === 'setup' && (
        <>
          <p className="text-white/60 mb-8 leading-relaxed">{intro}</p>
          <div className="space-y-5 bg-18-surface border border-18-border rounded-2xl p-5">
            {setup}
            <TeamNames teams={teams} onChange={setTeams} />
            <div>
              <span className="text-xs text-white/50">Seconds per card</span>
              <div className="mt-1 flex flex-wrap gap-2">
                {[15, 30, 45, 60].map((s) => (
                  <button key={s} onClick={() => setSeconds(s)} className={chip(seconds === s)}>
                    {s}s
                  </button>
                ))}
                <input
                  type="number"
                  min={5}
                  max={300}
                  value={seconds}
                  onChange={(e) => setSeconds(Number(e.target.value) || 0)}
                  onBlur={() => setSeconds((s) => clamp(s, 5, 300))}
                  aria-label="Custom seconds per card"
                  className={`${field} w-24`}
                />
              </div>
            </div>
            <div>
              <span className="text-xs text-white/50">Cards per game</span>
              <div className="mt-1 flex flex-wrap gap-2">
                {[10, 15, 20, 30].map((n) => (
                  <button key={n} onClick={() => setCardsPerGame(n)} className={chip(cardsPerGame === n)}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button
            onClick={start}
            disabled={cards.length === 0 || teams.filter((t) => t.trim()).length < 2}
            className="mt-6 w-full bg-18-orange hover:bg-orange-600 disabled:opacity-40 text-white font-bold rounded-2xl py-4 transition-colors"
          >
            Start game
          </button>
        </>
      )}

      {phase === 'playing' && card !== undefined && (
        <>
          {/* Phones with 3+ teams: the award buttons list every team, so the scoreboard makes room for the card. */}
          <div className={revealed && teams.length > 2 ? 'max-md:hidden' : ''}>{scoreboard}</div>
          <div className="flex items-center justify-between mb-3 max-md:mb-1.5 text-sm">
            <span className="text-white/50">
              Card {played.length + 1} of {Math.min(cardsPerGame, cards.length)}
            </span>
            <span className={`text-2xl font-black tabular-nums ${!revealed && left <= 5 ? 'text-red-400' : 'text-white'}`}>
              {revealed ? '—' : `${left}s`}
            </span>
          </div>
          <div
            key={pos}
            className="min-h-64 max-md:flex-1 md:min-h-80 rounded-3xl border-2 border-18-border bg-18-surface flex items-center justify-center p-4 max-md:p-3 md:p-6 text-center"
          >
            {renderCard(card, revealed)}
          </div>
          {/* Next card rendered hidden so its logo is already loaded when it comes up. */}
          {deck[pos + 1] !== undefined && <div hidden>{renderCard(deck[pos + 1], false)}</div>}

          {!revealed ? (
            <>
              <div className="grid grid-cols-2 gap-3 mt-4 max-md:mt-2">
                <button
                  onClick={() => award(null)}
                  className="flex items-center justify-center gap-2 rounded-2xl py-4 max-md:py-3 border border-18-border text-white/70 hover:text-white"
                >
                  <SkipForward size={18} /> Skip
                </button>
                <button
                  onClick={() => setRevealed(true)}
                  className="flex items-center justify-center gap-2 rounded-2xl py-4 max-md:py-3 bg-18-orange hover:bg-orange-600 text-white font-bold"
                >
                  Reveal <ArrowRight size={18} />
                </button>
              </div>
              <p className="max-md:hidden text-xs text-white/40 text-center mt-3">All teams guess at once. Admin: Reveal when someone gets it (or use → / ←).</p>
            </>
          ) : (
            <>
              <p className="max-md:sr-only text-center text-sm text-white/60 mt-5 mb-2">Admin: who got it first?</p>
              {/* Phones: teams and Nobody share one compact row. */}
              <div
                className={`grid gap-2 max-md:mt-2 ${teams.length === 2 ? 'grid-cols-3 md:grid-cols-2' : 'grid-cols-4'}`}
              >
                {teams.map((t, i) => (
                  <button
                    key={i}
                    onClick={() => award(i)}
                    className="min-w-0 rounded-2xl py-4 max-md:py-1.5 px-2 border border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/10 font-bold truncate max-md:text-sm"
                  >
                    +1 <span className="max-md:block max-md:truncate max-md:text-xs">{t}</span>
                  </button>
                ))}
                <button
                  onClick={() => award(null)}
                  className={`${teams.length % 4 === 0 ? 'col-span-full' : 'md:col-span-full'} rounded-2xl py-3 max-md:py-1.5 max-md:px-1 max-md:text-xs border border-18-border text-white/60 hover:text-white`}
                >
                  Nobody got it
                </button>
              </div>
              <p className="max-md:hidden text-xs text-white/40 text-center mt-3">Keys: 1–{teams.length} to award a team, 0 for nobody.</p>
            </>
          )}
        </>
      )}

      {phase === 'over' && (
        <div className="bg-18-surface border border-18-orange/40 rounded-2xl p-6 max-md:p-4 md:p-8">
          <div className="text-center">
            <Trophy size={40} className="mx-auto text-18-orange max-md:h-7 max-md:w-7" />
            <p className="text-white/60 mt-4 max-md:mt-1">{leaders.length > 1 ? 'It’s a tie between' : 'And the winner is'}</p>
            <p className="text-3xl font-black text-18-orange mt-1">{leaders.join(' & ')}</p>
            <p className="text-white/50 mt-1">with {best} point{best === 1 ? '' : 's'}</p>
          </div>
          <div className="mt-6 max-md:mt-3">{scoreboard}</div>
          <ol className="mt-2 space-y-1 text-sm max-h-64 max-md:max-h-[24dvh] overflow-y-auto">
            {played.map((p, i) => (
              <li key={i} className="flex justify-between gap-3">
                <span className="text-white/80">{label(p.card)}</span>
                <span className={p.winner === null ? 'text-white/30' : 'text-emerald-300'}>
                  {p.winner === null ? '—' : teams[p.winner]}
                </span>
              </li>
            ))}
          </ol>
          <button
            onClick={() => setPhase('setup')}
            className="mt-6 max-md:mt-3 w-full bg-18-orange hover:bg-orange-600 text-white font-bold rounded-2xl py-4 max-md:py-3 transition-colors inline-flex items-center justify-center gap-2"
          >
            <RotateCcw size={16} /> Play again
          </button>
        </div>
      )}
    </GameScreen>
  );
}
