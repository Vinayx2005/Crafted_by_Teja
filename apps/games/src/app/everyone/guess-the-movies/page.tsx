'use client';

// Five hidden clues per movie, opened in order: hero, heroine, villain, story, side actor.
// The fewer clues a team needs, the more points it gets. The admin (host) opens clues and awards the points.

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Lock, RotateCcw, SkipForward, Trophy } from 'lucide-react';
import { GameHeader, GameScreen, shuffle } from '../../GameShell';
import { Scoreboard, TeamNames } from '../../Teams';
import { INDUSTRIES, type Choice } from '../cards';
import { MOVIES, PEOPLE, type Movie } from './movies';

const HOW_TO_PLAY = [
  'Pick the industry, or Mix, and name your teams.',
  'Pick an admin to run the screen. Everyone else splits into teams.',
  'All five clues start hidden. The admin opens them one at a time: hero, heroine, villain, story, side actor.',
  'All teams see the same clues. Shout the movie name as soon as you know it!',
  'The admin taps Reveal to show the movie, then picks the team that got it right.',
  'After the last movie, the team with the most points wins.',
];

const RULES = [
  'Guessed after 1 clue: 100 points. 2 clues: 80. 3 clues: 60. 4 clues: 40. All 5 clues: 20.',
  'Nobody guessed, or the movie was skipped: no points.',
  'First correct answer wins the movie. The admin decides who was first.',
  'One answer per shout. No rattling off a list of movies.',
  'The admin’s call is final. Points can be adjusted with + / −.',
];

const CLUES = [
  { key: 'hero', label: 'Hero' },
  { key: 'heroine', label: 'Heroine' },
  { key: 'villain', label: 'Villain' },
  { key: 'story', label: 'Story' },
  { key: 'side', label: 'Side actor' },
] as const;

const pointsFor = (opened: number) => (opened === 0 ? 0 : 120 - opened * 20);

// Real photo with the person's name below it.
function Person({ name }: { name: string }) {
  // The photo host sometimes refuses a request: try once more, then show the name alone.
  const [failed, setFailed] = useState(false);
  const retried = useRef(false);
  const photo = PEOPLE[name];
  return (
    <>
      {failed ? (
        <span className="flex-1 flex items-center text-5xl" aria-hidden>🎬</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo.src}
          alt=""
          onError={(e) => {
            if (retried.current) return setFailed(true);
            retried.current = true;
            const el = e.currentTarget;
            setTimeout(() => (el.src = photo.src), 1500);
          }}
          className="w-full flex-1 min-h-0 object-cover object-top"
        />
      )}
      <span className="w-full px-2 pt-2 max-md:pt-1 text-sm max-md:text-[13px] md:text-base font-bold leading-tight max-md:truncate">{name}</span>
      <a
        href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.file)}`}
        target="_blank"
        rel="noreferrer"
        className="pt-0.5 pb-2 max-md:pt-0 max-md:pb-1 text-[10px] max-md:text-[9px] text-white/40 hover:text-white/70"
      >
        Photo: Wikimedia Commons
      </a>
    </>
  );
}

export default function GuessTheMovies() {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'over'>('setup');
  const [choice, setChoice] = useState<Choice | null>(null);
  const [teams, setTeams] = useState(['Team A', 'Team B']);
  const [scores, setScores] = useState([0, 0]);
  const [perGame, setPerGame] = useState(10);
  const [deck, setDeck] = useState<Movie[]>([]);
  const [pos, setPos] = useState(0);
  const [opened, setOpened] = useState(0); // clues opened so far, always in order
  const [shown, setShown] = useState<'no' | 'revealed' | 'skipped'>('no'); // is the movie name on screen?
  const [played, setPlayed] = useState<{ movie: Movie; winner: number | null; points: number }[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);

  const cards = choice ? MOVIES.filter((m) => choice === 'Mix' || m.industry === choice) : [];
  const maxMovies = cards.length || MOVIES.length;
  const clampCount = (n: number) => Math.max(1, Math.min(maxMovies, n || 10)); // left empty = back to 10
  const movie = deck[pos];
  const points = pointsFor(opened);

  function start() {
    const names = teams.map((t) => t.trim()).filter(Boolean);
    if (names.length < 2 || cards.length === 0) return;
    setTeams(names);
    setScores(names.map(() => 0));
    const count = clampCount(perGame); // e.g. 100 picked for Mix, then switched to a smaller industry
    setPerGame(count);
    setDeck(shuffle(cards).slice(0, count));
    setPos(0);
    setOpened(0);
    setShown('no');
    setPlayed([]);
    setPhase('playing');
  }

  // Admin's call for this movie: a team index, or null for nobody / skipped.
  function next(winner: number | null) {
    if (winner !== null) setScores((s) => s.map((v, i) => (i === winner ? v + points : v)));
    setPlayed((p) => [...p, { movie, winner, points: winner === null ? 0 : points }]);
    if (pos + 1 >= deck.length) return setPhase('over');
    setPos(pos + 1);
    setOpened(0);
    setShown('no');
  }

  // Keyboard for the admin: space opens the next clue, → reveal, ← skip, then 1–9 awards that team, 0 = nobody.
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (dialog.current?.open || e.repeat) return;
      if (shown === 'no') {
        if (e.key === ' ') {
          e.preventDefault(); // no page scroll, and no second click on a focused button
          setOpened((n) => Math.min(n + 1, CLUES.length));
        } else if (e.key === 'ArrowRight' && opened > 0) setShown('revealed');
        else if (e.key === 'ArrowLeft') setShown('skipped');
      } else if (e.key === '0') next(null);
      else if (shown === 'revealed' && /^[1-9]$/.test(e.key) && Number(e.key) <= teams.length) next(Number(e.key) - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const chip = (on: boolean) =>
    `px-3 py-2 rounded-xl border text-sm transition-colors ${
      on ? 'border-18-orange text-18-orange' : 'border-18-border text-white/70 hover:text-white'
    }`;
  const best = Math.max(...scores);
  const leaders = teams.filter((_, i) => scores[i] === best);
  const upcoming = deck[pos + 1];

  const playing = phase === 'playing';
  const scoreboard = (
    <Scoreboard
      teams={teams}
      scores={scores}
      step={20}
      compact={playing}
      onAdjust={(team, by) => setScores((s) => s.map((v, i) => (i === team ? v + by : v)))}
    />
  );

  return (
    <GameScreen fit={phase !== 'setup'}>
      <GameHeader compact={phase !== 'setup'} title="Guess the Movies" howToPlay={HOW_TO_PLAY} rules={RULES} backHref="/everyone" dialog={dialog} />

      {phase === 'setup' && (
        <>
          <p className="text-white/60 mb-8 leading-relaxed">
            Five hidden clues, one movie. Open them one by one and shout the name. Guess it on the first clue for{' '}
            <b className="text-white">100 points</b>; every extra clue costs 20.
          </p>
          <div className="space-y-5 bg-18-surface border border-18-border rounded-2xl p-5">
            <TeamNames teams={teams} onChange={setTeams} />
            <div role="group" aria-label="Industry">
              <span className="text-xs text-white/50">Which industry?</span>
              <div className="mt-1 flex flex-wrap gap-2">
                {([...INDUSTRIES, 'Mix'] as Choice[]).map((i) => (
                  <button key={i} aria-pressed={choice === i} onClick={() => setChoice(i)} className={chip(choice === i)}>
                    {i}
                  </button>
                ))}
              </div>
            </div>
            <div role="group" aria-label="Movies per game">
              <span className="text-xs text-white/50">Movies per game</span>
              <div className="mt-1 flex flex-wrap gap-2">
                {[5, 10, 15, 20].map((n) => (
                  <button key={n} aria-pressed={perGame === n} onClick={() => setPerGame(n)} className={chip(perGame === n)}>
                    {n}
                  </button>
                ))}
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={maxMovies}
                  value={perGame || ''}
                  placeholder="Custom"
                  onChange={(e) => setPerGame(Math.floor(Number(e.target.value)) || 0)}
                  onBlur={() => setPerGame(clampCount)}
                  aria-label="Custom number of movies"
                  className="w-24 bg-18-bg border border-18-border rounded-xl px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:border-18-orange/60"
                />
              </div>
            </div>
            {cards.length > 0 && <p className="text-xs text-white/50">{cards.length} famous movies ready.</p>}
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

      {phase === 'playing' && movie && (
        <>
          {/* Phones with 3+ teams: the award buttons list every team, so the scoreboard makes room for the photos. */}
          <div className={shown !== 'no' && teams.length > 2 ? 'max-md:hidden' : ''}>{scoreboard}</div>
          <div className={`flex items-center justify-between mb-3 max-md:mb-1.5 text-sm ${shown === 'no' ? '' : 'max-md:hidden'}`}>
            <span className="text-white/50">
              Movie {pos + 1} of {deck.length}
              {choice === 'Mix' && <b className="text-18-orange"> · {movie.industry}</b>}
            </span>
            <span className="text-white/50">
              {opened === 0 ? 'Open the first clue' : <><b className="text-lg text-white tabular-nums">{points}</b> points</>}
            </span>
          </div>

          {shown !== 'no' && (
            <div role="status" className="mb-3 max-md:mb-2 rounded-2xl border-2 border-18-orange bg-18-surface p-4 max-md:px-3 max-md:py-1.5 text-center">
              <p className="max-md:sr-only text-[10px] font-bold uppercase tracking-widest text-white/40">The movie is</p>
              <p className="text-2xl max-md:text-xl max-md:leading-tight md:text-4xl font-black text-18-orange break-words">{movie.name}</p>
              <p className="text-xs text-white/50 mt-1 max-md:mt-0">{movie.industry} · {movie.year}</p>
            </div>
          )}

          <div key={pos} className="grid grid-cols-2 md:grid-cols-6 gap-2 md:gap-3 max-md:flex-1 max-md:min-h-[17rem] max-md:grid-rows-[minmax(0,1fr)_minmax(0,1fr)_5rem]"
          >
            {CLUES.map(({ key, label }, i) => {
              const open = i < opened || shown !== 'no';
              const isNext = i === opened;
              // Phones: photos two by two, story full width below them. Bigger screens: all five in order.
              const size =
                key === 'story' ? 'max-md:min-h-0 col-span-2 max-md:order-last md:h-56 md:col-span-4' : 'max-md:min-h-0 md:h-56 md:col-span-2';
              if (!open)
                return (
                  <button
                    key={key}
                    disabled={!isNext}
                    onClick={() => setOpened(i + 1)}
                    className={`${size} rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-colors ${
                      isNext
                        ? 'border-18-orange/60 bg-18-surface hover:bg-18-orange/10'
                        : 'border-18-border bg-18-bg text-white/40'
                    }`}
                  >
                    {isNext ? <span className="text-3xl font-black text-18-orange">{i + 1}</span> : <Lock size={20} />}
                    <span className="font-bold">{label}</span>
                    <span className="text-xs text-white/50">
                      {isNext ? 'Tap to open · ' : ''}
                      {pointsFor(i + 1)} points
                    </span>
                  </button>
                );
              return (
                <div
                  key={key}
                  className={`${size} rounded-2xl border border-18-border bg-18-surface overflow-hidden relative flex flex-col items-center text-center`}
                >
                  <span
                    className={`w-full py-1.5 text-[10px] font-bold uppercase tracking-widest text-white/50 ${
                      key === 'story'
                        ? 'max-md:py-0.5'
                        : 'max-md:absolute max-md:left-1.5 max-md:top-1.5 max-md:w-auto max-md:rounded-full max-md:bg-black/70 max-md:px-2 max-md:py-0.5 max-md:text-[9px] max-md:tracking-wide max-md:text-white/90'
                    }`}
                  >
                    {i + 1}. {label}
                  </span>
                  {key === 'story' ? (
                    <p className="flex-1 flex items-center px-4 pb-4 max-md:px-3 max-md:pb-1.5 text-base max-md:text-sm md:text-xl font-bold leading-snug max-md:leading-tight">{movie.story}</p>
                  ) : (
                    <Person name={movie[key]} />
                  )}
                </div>
              );
            })}
          </div>

          {/* This movie's and the next one's photos load early, so a clue opens instantly. */}
          <div hidden>
            {[movie, upcoming].map(
              (m) =>
                m &&
                [m.hero, m.heroine, m.villain, m.side].map((n) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={m.name + n} src={PEOPLE[n].src} alt="" />
                )),
            )}
          </div>

          {shown === 'no' && (
            <>
              <div className="grid grid-cols-2 gap-3 mt-4 max-md:mt-2">
                <button
                  onClick={() => setShown('skipped')}
                  className="flex items-center justify-center gap-2 rounded-2xl py-4 max-md:py-3 border border-18-border text-white/70 hover:text-white"
                >
                  <SkipForward size={18} /> Skip
                </button>
                <button
                  onClick={() => setShown('revealed')}
                  disabled={opened === 0}
                  className="flex items-center justify-center gap-2 rounded-2xl py-4 max-md:py-3 bg-18-orange hover:bg-orange-600 disabled:opacity-40 text-white font-bold"
                >
                  Reveal <ArrowRight size={18} />
                </button>
              </div>
              <p className="max-md:hidden text-xs text-white/40 text-center mt-3">
                Admin: Reveal when someone gets it. Skip shows the name with no points. Keys: space opens a clue, → reveals, ← skips.
              </p>
            </>
          )}

          {shown === 'revealed' && (
            <>
              <p className="max-md:sr-only text-center text-sm text-white/60 mt-5 mb-2">Admin: which team guessed it?</p>
              {/* Phones: teams and Nobody share one compact row. */}
              <div
                className={`grid gap-2 max-md:mt-2 ${
                  teams.length === 2 ? 'grid-cols-3 md:grid-cols-2' : 'grid-cols-4'
                }`}
              >
                {teams.map((t, i) => (
                  <button
                    key={i}
                    onClick={() => next(i)}
                    className="min-w-0 rounded-2xl py-4 max-md:py-1.5 px-2 border border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/10 font-bold truncate max-md:text-sm"
                  >
                    +{points} <span className="max-md:block max-md:truncate max-md:text-xs">{t}</span>
                  </button>
                ))}
                <button
                  onClick={() => next(null)}
                  className={`${teams.length % 4 === 0 ? 'col-span-full' : 'md:col-span-full'} rounded-2xl py-3 max-md:py-1.5 max-md:px-1 max-md:text-xs border border-18-border text-white/60 hover:text-white`}
                >
                  Nobody got it
                </button>
              </div>
            </>
          )}

          {shown === 'skipped' && (
            <button
              onClick={() => next(null)}
              className="mt-4 max-md:mt-2 w-full flex items-center justify-center gap-2 rounded-2xl py-4 max-md:py-3 bg-18-orange hover:bg-orange-600 text-white font-bold"
            >
              {pos + 1 >= deck.length ? 'See the result' : 'Next movie'} <ArrowRight size={18} />
            </button>
          )}
        </>
      )}

      {phase === 'over' && (
        <div className="bg-18-surface border border-18-orange/40 rounded-2xl p-6 max-md:p-4 md:p-8">
          <div className="text-center">
            <Trophy size={40} className="mx-auto text-18-orange max-md:h-7 max-md:w-7" />
            <p className="text-white/60 mt-4 max-md:mt-1">{leaders.length > 1 ? 'It’s a tie between' : 'And the winner is'}</p>
            <p className="text-3xl font-black text-18-orange mt-1">{leaders.join(' & ')}</p>
            <p className="text-white/50 mt-1">with {best} points</p>
          </div>
          <div className="mt-6 max-md:mt-3">{scoreboard}</div>
          <ol className="mt-2 space-y-1 text-sm max-h-64 max-md:max-h-[24dvh] overflow-y-auto">
            {played.map((p, i) => (
              <li key={i} className="flex justify-between gap-3">
                <span className="text-white/80">{p.movie.name}</span>
                <span className={`shrink-0 ${p.winner === null ? 'text-white/30' : 'text-emerald-300'}`}>
                  {p.winner === null ? '—' : `${teams[p.winner]} +${p.points}`}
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
