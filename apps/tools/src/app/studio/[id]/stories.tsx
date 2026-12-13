'use client';

// Scheduled Stories: the daily Telugu moral stories the editor bridge on this PC makes by itself
// (editor-bridge/stories.mjs). A new script is written every morning; once every character has an
// ElevenLabs voice (and Save is pressed) the video is made, to be ready by the evening. A finished video
// is added to the Content Calendar on its day, once.

import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarCheck, Check, ExternalLink, Lock, Play, RefreshCw, Settings2, Sparkles, Square } from 'lucide-react';
import { errorText, supabase } from '@/lib/studio/client';
import type { Page } from '@/lib/studio/shared';
import { btn, btnGhost, card, ErrorNote, field, label, Spinner } from '../ui';
import { Offline, useBridge } from './video-editor';

type Character = { key: string; name: string; nameTe?: string; kind?: string; look?: string; voice: string; voiceId?: string; fixed?: boolean; role?: string; addedOn?: string };
type Voice = Character & { usedIn: { day: string; title: string }[] };
type Line = { who: string; text: string; mood?: string };
type Render = { phase: string; done: number; total: number; eta: number | null; at: number } | null;
type Status = 'writing' | 'needs_voices' | 'queued' | 'producing' | 'in_progress' | 'ready' | 'failed';
type Story = {
  day: string; id: string; status: Status; title?: string; titleEn?: string; moral?: string; moralEn?: string; summaryEn?: string;
  lines?: Line[]; characters?: Character[]; estSeconds?: number; words?: number;
  createdAt: number; scheduledFor: number; voicesSavedAt?: number; startedAt?: number; finishedAt?: number;
  video?: string; seconds?: number | null; videoSize?: number | null; poster?: string | null; calendarEntryId?: string | null;
  error?: string | null; failedAt?: 'script' | 'video'; hold?: boolean; handMade?: boolean; activity?: string; render?: Render; missing?: string[]; dir?: string;
};
type Settings = { enabled: boolean; scriptAt: string; dueAt: string };
type List = { settings: Settings; today: string; writing: string | null; producing: string | null; stories: Story[]; voices: Voice[]; batch?: string[] };

const STATUS: Record<Status, { text: string; cls: string }> = {
  writing: { text: 'Writing the script', cls: 'bg-sky-50 text-sky-700' },
  needs_voices: { text: 'Needs voices', cls: 'bg-amber-50 text-amber-800' },
  queued: { text: 'Waiting to make the video', cls: 'bg-violet-50 text-violet-700' },
  producing: { text: 'Making the video', cls: 'bg-violet-50 text-violet-700' },
  in_progress: { text: 'In progress', cls: 'bg-sky-50 text-sky-700' },
  ready: { text: 'Final rendered', cls: 'bg-emerald-50 text-emerald-700' },
  failed: { text: 'Failed', cls: 'bg-red-50 text-red-700' },
};

const when = (ms?: number) => (ms ? new Date(ms).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—');
const dayName = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const clock = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${Math.round(s)} s`);
const hm = (t: string) => { const [h, m] = t.split(':').map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };

export default function Stories({ page }: { page: Page }) {
  const bridge = useBridge();
  if (bridge.conn === 'checking') return <p className="text-st-mute text-sm flex items-center gap-2"><Spinner /> Looking for the editor on this PC…</p>;
  if (bridge.conn !== 'ok') return <div className="space-y-3"><Offline onRetry={bridge.check} />{bridge.error && <ErrorNote text={bridge.error} />}</div>;
  return <StoryList page={page} bridge={bridge} />;
}

function StoryList({ page, bridge }: { page: Page; bridge: ReturnType<typeof useBridge> }) {
  const [data, setData] = useState<List | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [tab, setTab] = useState<'scripts' | 'voices'>('scripts');
  const { call } = bridge;

  const load = useCallback(async () => {
    try { setData(await call<List>('/api/stories')); setError(''); } catch (e) { setError(errorText(e)); }
  }, [call]);

  // Fast while something is happening, slow otherwise.
  const active = !!data?.batch?.length || !!data?.stories.some((s) => ['writing', 'queued', 'producing'].includes(s.status));
  useEffect(() => {
    load();
    const t = setInterval(load, active ? 4000 : 30000);
    return () => clearInterval(t);
  }, [load, active]);

  // A finished video goes on the Content Calendar on its day, once.
  const adding = useRef(new Set<string>());
  useEffect(() => {
    for (const s of data?.stories ?? []) {
      if (s.status !== 'ready' || s.calendarEntryId || adding.current.has(s.day)) continue;
      const sd = new Date(s.scheduledFor); const day = `${sd.getFullYear()}-${String(sd.getMonth() + 1).padStart(2, '0')}-${String(sd.getDate()).padStart(2, '0')}`;
      adding.current.add(s.day);
      (async () => {
        const notes = [s.moralEn && `Moral: ${s.moralEn}`, s.summaryEn, `Video: ${s.dir ?? ''}\\${(s.video ?? '').replace(/\//g, '\\')}`].filter(Boolean).join('\n\n');
        const { data: row, error } = await supabase().from('studio_calendar')
          .insert({ brand_id: page.id, day, topic: `Daily story: ${s.titleEn || s.title}${s.title && s.titleEn ? ` (${s.title})` : ''}`.slice(0, 300), notes, platforms: ['Shorts / Reels'] })
          .select('id').single();
        if (error) { adding.current.delete(s.day); return setError(`Could not add "${s.titleEn || s.title}" to the Content Calendar: ${errorText(error)}`); }
        await call('/api/stories/calendar', { day: s.day, entryId: row.id }).catch(() => {});
        load();
      })();
    }
  }, [data, page.id, call, load]);

  async function act(path: string, body: object) {
    setBusy(true);
    setError('');
    try { await call(path, body); await load(); } catch (e) { setError(errorText(e)); }
    setBusy(false);
  }

  if (!data) return error ? <ErrorNote text={error} /> : <p className="text-st-mute text-sm flex items-center gap-2"><Spinner /> Loading…</p>;
  const st = data.settings;
  const hasToday = data.stories.some((s) => s.day === data.today);

  return (
    <div className="space-y-5 max-w-4xl">
      <section className={`${card} p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-semibold flex items-center gap-2"><Sparkles size={17} className="text-18-orange" aria-hidden /> A new moral story every day</h2>
            <p className="text-sm text-st-mute mt-1 leading-relaxed">
              {st.enabled ? <>Every day at <b className="text-st-ink">{hm(st.scriptAt)}</b> a new 1-minute Telugu story is written (under 60 s). Chintu learns the lesson and Kaaki the crow guides him. </> : <>The daily story is <b className="text-st-ink">paused</b>. </>}
              When every character in it has a voice in <b className="text-st-ink">Voice over</b>, the video is made, to be ready by <b className="text-st-ink">{hm(st.dueAt)}</b>, and added to the Content Calendar.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            {!hasToday && <button disabled={busy || !!data.writing} onClick={() => act('/api/stories/generate', { day: data.today })} className={btn}><Sparkles size={15} aria-hidden /> Write today&apos;s story now</button>}
            <button onClick={() => setShowSettings((v) => !v)} className={btnGhost} aria-expanded={showSettings}><Settings2 size={15} aria-hidden /> Schedule</button>
          </div>
        </div>
        {showSettings && <ScheduleForm settings={st} busy={busy} onSave={(v) => act('/api/stories/settings', v)} />}
      </section>

      <ErrorNote text={error} />
      {!!data.batch?.length && <p className="text-sm text-st-mute flex items-center gap-2" role="status"><Spinner /> {data.batch.length} more script{data.batch.length > 1 ? 's' : ''} waiting to be written, one after another.</p>}

      <div role="tablist" aria-label="Scheduled Stories" className="inline-flex rounded-lg bg-st-surface p-1">
        {([['scripts', 'Scripts', data.stories.length], ['voices', 'Voice over', data.voices.filter((v) => !v.voice).length]] as const).map(([k, text, n]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`px-4 py-1.5 min-h-[36px] text-sm rounded-md transition inline-flex items-center gap-2 ${tab === k ? 'bg-white text-st-ink font-medium shadow-sm' : 'text-st-mute hover:text-st-ink'}`}>
            {text}
            {k === 'voices' ? (n > 0 && <span className="rounded-full bg-amber-100 text-amber-800 text-[11px] px-1.5 tabular-nums" title={`${n} without a voice`}>{n}</span>) : <span className="text-[11px] text-st-mute tabular-nums">{n}</span>}
          </button>
        ))}
      </div>

      {tab === 'voices' ? (
        <VoicePanel voices={data.voices} busy={busy} onSave={(voices) => act('/api/stories/voices', { voices })} />
      ) : data.stories.length === 0 ? (
        <p className="text-sm text-st-mute">No stories yet. The first one is written at {hm(st.scriptAt)}, or press <b>Write today&apos;s story now</b>.</p>
      ) : data.stories.map((s, i) => <StoryCard key={s.day} s={s} open={i === 0} busy={busy} bridge={bridge} onAct={act} onVoices={() => setTab('voices')} />)}
    </div>
  );
}

function ScheduleForm({ settings, busy, onSave }: { settings: Settings; busy: boolean; onSave: (v: Settings) => void }) {
  const [v, setV] = useState(settings);
  return (
    <div className="mt-4 pt-4 border-t border-st-line flex flex-wrap items-end gap-4">
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.enabled} onChange={(e) => setV({ ...v, enabled: e.target.checked })} className="accent-[#F26B21] h-4 w-4" /> Write a story every day</label>
      <div><span className={label}>Script written at</span><input type="time" value={v.scriptAt} onChange={(e) => setV({ ...v, scriptAt: e.target.value })} className={`${field} w-32`} /></div>
      <div><span className={label}>Video ready by</span><input type="time" value={v.dueAt} onChange={(e) => setV({ ...v, dueAt: e.target.value })} className={`${field} w-32`} /></div>
      <button disabled={busy} onClick={() => onSave(v)} className={btnGhost}><Check size={15} aria-hidden /> Save schedule</button>
      <p className="w-full text-xs text-st-mute">The editor on this PC keeps the clock, so it has to be running. If it was off at that time, the story is written as soon as it starts.</p>
    </div>
  );
}

function StoryCard({ s, open, busy, bridge, onAct, onVoices }: { s: Story; open: boolean; busy: boolean; bridge: ReturnType<typeof useBridge>; onAct: (path: string, body: object) => Promise<void>; onVoices: () => void }) {
  const names = Object.fromEntries((s.characters ?? []).map((c) => [c.key, c]));
  const missing = s.missing ?? [];
  // Every voice set but held back from the video: say so, rather than "Needs voices".
  const status = s.status === 'needs_voices' && s.hold && !missing.length ? { text: 'On hold', cls: 'bg-st-surface text-st-ink' } : STATUS[s.status];

  return (
    <article className={`${card} overflow-hidden`}>
      <header className="p-5 pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-st-ink">{dayName(s.day)}</span>
          <span className={`rounded-full px-2 py-0.5 font-medium ${status.cls}`}>{status.text}</span>
          <span className="rounded-full px-2 py-0.5 bg-st-surface text-st-ink tabular-nums">Scheduled for {when(s.scheduledFor)}</span>
          {s.handMade && <span className="rounded-full px-2 py-0.5 bg-st-surface text-st-mute">Made by hand</span>}
          {s.calendarEntryId && <span className="rounded-full px-2 py-0.5 bg-st-surface text-st-mute inline-flex items-center gap-1"><CalendarCheck size={12} aria-hidden /> In Content Calendar</span>}
        </div>
        {s.title ? (
          <h3 className="mt-2 text-lg font-semibold text-st-ink">{s.title}{s.titleEn && <span className="text-st-mute font-normal"> · {s.titleEn}</span>}</h3>
        ) : (
          <h3 className="mt-2 text-lg font-semibold text-st-mute flex items-center gap-2">{s.status === 'writing' ? <><Spinner /> Writing today&apos;s story…</> : 'No script'}</h3>
        )}
        {(s.moral || s.moralEn) && <p className="text-sm mt-1"><span className="text-st-mute">Moral: </span>{s.moral}{s.moralEn && <span className="text-st-mute"> ({s.moralEn})</span>}</p>}
        <dl className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-xs">
          <div><dt className="text-st-mute">Created</dt><dd className="text-st-ink tabular-nums">{when(s.createdAt)}</dd></div>
          <div><dt className="text-st-mute">Scheduled for</dt><dd><ScheduleEdit s={s} busy={busy} onAct={onAct} /></dd></div>
          <div><dt className="text-st-mute">Length</dt><dd className="text-st-ink tabular-nums">{s.seconds ? `${s.seconds.toFixed(1)} s` : s.estSeconds ? `about ${s.estSeconds} s` : '—'}{s.words ? ` · ${s.words} words` : ''}</dd></div>
          <div><dt className="text-st-mute">Video finished</dt><dd className="text-st-ink tabular-nums">{s.finishedAt ? when(s.finishedAt) : '—'}</dd></div>
        </dl>
      </header>

      {s.lines && s.lines.length > 0 && (
        <details open={open} className="border-t border-st-line">
          <summary className="px-5 py-3 text-sm font-medium cursor-pointer select-none hover:bg-st-surface">Script ({s.lines.length} lines)</summary>
          {s.summaryEn && <p className="px-5 text-sm text-st-mute pb-2">{s.summaryEn}</p>}
          <ol className="px-5 pb-4 space-y-1.5">
            {s.lines.map((l, i) => (
              <li key={i} className="text-sm flex gap-3">
                <span className="w-24 shrink-0 text-xs text-st-mute pt-0.5 truncate" title={names[l.who]?.name}>{names[l.who]?.name ?? l.who}</span>
                <span className="text-st-ink leading-relaxed">{l.text}{l.mood && <span className="text-[11px] text-st-mute"> · {l.mood}</span>}</span>
              </li>
            ))}
          </ol>
        </details>
      )}

      {s.characters && s.characters.length > 0 && (
        <section className="border-t border-st-line px-5 py-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <span className="text-st-mute">Characters:</span>
          {s.characters.map((c) => (
            <span key={c.key} className={`rounded-full px-2.5 py-0.5 text-xs ${c.voice ? 'bg-st-surface text-st-ink' : 'bg-amber-50 text-amber-800'}`} title={c.voice ? `Voice: ${c.voice}` : 'No voice yet'}>
              {c.name}{c.nameTe ? ` · ${c.nameTe}` : ''}
            </span>
          ))}
          {missing.length > 0 && <button onClick={onVoices} className="text-xs font-medium text-18-orange hover:underline">Add {missing.length} missing voice{missing.length > 1 ? 's' : ''} in Voice over</button>}
        </section>
      )}

      <VideoPart s={s} busy={busy} bridge={bridge} onAct={onAct} />
    </article>
  );
}

function VideoPart({ s, busy, bridge, onAct }: { s: Story; busy: boolean; bridge: ReturnType<typeof useBridge>; onAct: (path: string, body: object) => Promise<void> }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (s.status !== 'producing') return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [s.status]);

  if ((s.status === 'ready' || s.status === 'in_progress') && s.video) {
    return (
      <section className="border-t border-st-line px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h4 className="text-sm font-medium">{s.status === 'ready' ? 'Final video' : 'Latest draft (still being edited)'}</h4>
          <div className="flex gap-2">
            <button disabled={busy} onClick={() => onAct('/api/stories/open', { day: s.day })} className={btnGhost}><Play size={15} aria-hidden /> Preview on this PC</button>
            <a href={bridge.fileUrl(s.id, s.video, true)} className={btnGhost}><ExternalLink size={15} aria-hidden /> Download</a>
          </div>
        </div>
        <video controls preload="metadata" src={bridge.fileUrl(s.id, s.video)} poster={s.poster ? bridge.fileUrl(s.id, s.poster) : undefined}
          className="w-full max-h-[480px] rounded-lg bg-black" />
      </section>
    );
  }
  if (s.status === 'producing') {
    const r = s.render && s.render.total > 0 ? s.render : null;
    const pct = r ? Math.round((100 * r.done) / r.total) : null;
    const left = r?.eta != null ? Math.max(0, r.eta - Math.round((now - r.at) / 1000)) : null;
    return (
      <section className="border-t border-st-line px-5 py-4" role="status" aria-live="polite">
        <div className="flex items-center gap-2 text-sm">
          <Spinner />
          <span className="flex-1 min-w-0 truncate">{r ? `Rendering: ${r.done} of ${r.total} frames` : s.activity || 'Making the video'}</span>
          {pct != null && <span className="tabular-nums font-semibold text-18-orange">{pct}%</span>}
          <button disabled={busy} onClick={() => onAct('/api/stories/stop', { day: s.day })} className={`${btnGhost} !min-h-[32px] !py-1`}><Square size={13} aria-hidden /> Stop</button>
        </div>
        {pct != null && <div className="mt-2 h-1.5 rounded-full bg-st-line overflow-hidden"><div className="h-full rounded-full bg-18-orange transition-[width] duration-700" style={{ width: `${pct}%` }} /></div>}
        <div className="mt-1 flex justify-between text-[11px] text-st-mute tabular-nums">
          <span>{s.startedAt ? `${clock((now - s.startedAt) / 1000)} so far` : ''}</span>
          <span>{left != null ? `${clock(left)} left` : `due by ${when(s.scheduledFor)}`}</span>
        </div>
      </section>
    );
  }
  if (s.status === 'queued') return <p className="border-t border-st-line px-5 py-4 text-sm text-st-mute flex items-center gap-2"><Spinner /> Every voice is set. The video starts as soon as the editor is free.</p>;
  if (s.status === 'failed') {
    return (
      <section className="border-t border-st-line px-5 py-4">
        <ErrorNote text={`${s.failedAt === 'script' ? 'The script could not be written' : 'The video could not be made'}: ${s.error || 'unknown reason'}`} />
        <button disabled={busy} onClick={() => onAct('/api/stories/retry', { day: s.day })} className={`${btnGhost} mt-3`}><RefreshCw size={15} aria-hidden /> Try again</button>
      </section>
    );
  }
  if (s.status === 'needs_voices' && s.hold && !(s.missing ?? []).length) return (
    <section className="border-t border-st-line px-5 py-4 flex flex-wrap items-center gap-3">
      <p className="text-sm text-st-mute flex-1 min-w-[16rem]">Every voice is set, but this story is on hold. Making the video uses ElevenLabs credits and the PC for about half an hour.</p>
      <button disabled={busy} onClick={() => onAct('/api/stories/start', { day: s.day })} className={btn}><Play size={15} aria-hidden /> Make the video</button>
    </section>
  );
  if (s.status === 'needs_voices') return <p className="border-t border-st-line px-5 py-4 text-sm text-st-mute">The video starts once every character has a voice in Voice over, to be ready by {when(s.scheduledFor)}.</p>;
  return null;
}

// One list of every character the stories have used, with its ElevenLabs voice. A voice set here is used
// in every story from then on, including future ones that bring the same character back.
function VoicePanel({ voices, busy, onSave }: { voices: Voice[]; busy: boolean; onSave: (v: Record<string, string>) => void }) {
  const [edit, setEdit] = useState<Record<string, string>>({});
  const value = (v: Voice) => edit[v.key] ?? v.voice ?? '';
  const changed = voices.some((v) => !v.fixed && edit[v.key] !== undefined && edit[v.key].trim() !== (v.voice ?? ''));
  const empty = voices.filter((v) => !value(v).trim()).length;
  return (
    <section className={`${card} p-5`}>
      <h2 className="font-semibold">Voice over</h2>
      <p className="text-sm text-st-mute mt-1 mb-4 leading-relaxed">
        Every character from every story, with the ElevenLabs voice it speaks in. A voice set here is used in all stories, and again whenever the character comes back.
        New characters appear here with an empty box: type the ElevenLabs voice name and save. Chintu, the narrator and Kaaki always keep their voices.
      </p>
      <div className="divide-y divide-st-line">
        {voices.map((v) => (
          <div key={v.key} className="py-2.5 grid grid-cols-1 sm:grid-cols-[minmax(0,15rem)_1fr] items-center gap-x-4 gap-y-1.5">
            <div className="min-w-0">
              <p className="text-sm font-medium text-st-ink truncate">
                {v.name}{v.nameTe && <span className="text-st-mute font-normal"> · {v.nameTe}</span>}
                {!v.voice && <span className="ml-2 rounded-full bg-amber-50 text-amber-800 text-[10px] px-1.5 py-0.5 align-middle">New</span>}
              </p>
              <p className="text-[11px] text-st-mute truncate" title={v.usedIn.map((u) => u.title).join(', ')}>
                {v.fixed ? v.role : `${v.kind === 'animal' ? 'Animal' : 'Character'}${v.look ? `: ${v.look}` : ''}`}
                {v.usedIn.length > 0 && ` · in ${v.usedIn.length} stor${v.usedIn.length > 1 ? 'ies' : 'y'}`}
              </p>
            </div>
            {v.fixed ? (
              <p className="text-sm text-st-mute flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-st-surface"><Lock size={13} aria-hidden /> {v.voice}</p>
            ) : (
              <input value={value(v)} disabled={busy} onChange={(e) => setEdit({ ...edit, [v.key]: e.target.value })}
                placeholder="ElevenLabs voice name" aria-label={`ElevenLabs voice for ${v.name}`} className={`${field} ${!value(v).trim() ? 'border-amber-300' : ''}`} />
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button disabled={busy || !changed} onClick={() => { onSave(Object.fromEntries(voices.filter((v) => !v.fixed).map((v) => [v.key, value(v).trim()]))); setEdit({}); }} className={btn}>
          <Check size={15} aria-hidden /> Save voices
        </button>
        <span className="text-xs text-st-mute">{empty ? `${empty} character${empty > 1 ? 's have' : ' has'} no voice yet: their stories wait until it is set.` : 'Every character has a voice.'}</span>
      </div>
    </section>
  );
}

// The scheduled date and time, changed in place.
function ScheduleEdit({ s, busy, onAct }: { s: Story; busy: boolean; onAct: (path: string, body: object) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const local = (ms: number) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const [v, setV] = useState(() => local(s.scheduledFor));
  if (!open) return (
    <button onClick={() => { setV(local(s.scheduledFor)); setOpen(true); }} className="text-st-ink tabular-nums hover:text-18-orange underline decoration-dotted underline-offset-2" title="Change the date and time">
      {when(s.scheduledFor)}
    </button>
  );
  return (
    <span className="flex items-center gap-1">
      <input type="datetime-local" value={v} onChange={(e) => setV(e.target.value)} className="border border-st-line rounded px-1 py-0.5 text-xs" aria-label="Scheduled date and time" />
      <button disabled={busy || !v} onClick={async () => { await onAct('/api/stories/schedule', { day: s.day, scheduledFor: new Date(v).getTime() }); setOpen(false); }} className="text-18-orange font-medium" aria-label="Save the date">Save</button>
      <button onClick={() => setOpen(false)} className="text-st-mute" aria-label="Cancel">✕</button>
    </span>
  );
}
