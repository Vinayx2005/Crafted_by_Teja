'use client';

// Scheduled Stories: the daily Telugu moral stories the editor bridge on this PC makes by itself
// (editor-bridge/stories.mjs). A new script is written every morning; once every character has an
// ElevenLabs voice (and Save is pressed) the video is made, to be ready by the evening. A finished video
// is added to the Content Calendar on its day, once.

import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarCheck, Check, UploadCloud, ExternalLink, Loader2, Lock, ClipboardList, Pause, Play, Plus, RefreshCw, Search, Settings2, Sparkles, Square, X } from 'lucide-react';
import { errorText, supabase } from '@/lib/studio/client';
import { searchStories } from '@/lib/studio/story-search';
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
  nextRetryAt?: number | null; away?: boolean; userStopped?: boolean; // a failed story is tried again by the bridge
  inDrive?: boolean; uploading?: number | null; drive?: { status: 'done' | 'failed'; link?: string; error?: string; nextAt?: number };
};
type DriveStatus = { connected: boolean; connecting: boolean; url: string | null; message: string };
type Instructions = { general: string; days: { date: string; text: string }[] };
type Settings = { instructions?: Instructions; enabled: boolean; scriptAt: string; dueAt: string; drive?: { enabled: boolean; folder: string } };
type List = { settings: Settings; today: string; writing: string | null; producing: string | null; stories: Story[]; voices: Voice[]; batch?: string[]; driveStatus?: DriveStatus };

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
const dayOf = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// A special story's folder is a name ("Christmas"), not a date.
const isDay = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d);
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
  const [showDrive, setShowDrive] = useState(false);
  const [query, setQuery] = useState('');
  const [showInstructions, setShowInstructions] = useState(false);
  const [tab, setTab] = useState<'scripts' | 'voices'>('scripts');
  const { call } = bridge;

  const load = useCallback(async () => {
    try { setData(await call<List>('/api/stories')); setError(''); } catch (e) { setError(errorText(e)); }
  }, [call]);

  // Fast while something is happening, slow otherwise.
  const active = !!data?.batch?.length || !!data?.driveStatus?.connecting || !!data?.stories.some((s) => s.uploading != null) || !!data?.stories.some((s) => ['writing', 'queued', 'producing'].includes(s.status));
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
      const day = dayOf(s.scheduledFor);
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

  // A new date moves the story here and its entry in the Content Calendar.
  async function reschedule(s: Story, scheduledFor: number) {
    setBusy(true);
    setError('');
    try {
      await call('/api/stories/schedule', { day: s.day, scheduledFor });
      if (s.calendarEntryId) {
        const { data: moved, error } = await supabase().from('studio_calendar').update({ day: dayOf(scheduledFor) }).eq('id', s.calendarEntryId).select('id');
        if (error || !moved?.length) setError(`The date is saved, but "${s.titleEn || s.title}" could not be moved in the Content Calendar${error ? `: ${errorText(error)}` : ' (its entry was not found)'}.`);
      }
      await load();
    } catch (e) { setError(errorText(e)); }
    setBusy(false);
  }

  if (!data) return error ? <ErrorNote text={error} /> : <p className="text-st-mute text-sm flex items-center gap-2"><Spinner /> Loading…</p>;
  const st = data.settings;
  const canUpload = !!data.driveStatus?.connected && !!st.drive?.folder;
  const shown = searchStories(data.stories, query, (s) => ({ titles: [s.title, s.titleEn, isDay(s.day) ? '' : s.day], scheduledFor: s.scheduledFor })).sort((a, b) => b.scheduledFor - a.scheduledFor);
  const hasInstructions = !!st.instructions && (!!st.instructions.general || st.instructions.days.length > 0);
  const hasToday = data.stories.some((s) => s.day === data.today);

  return (
    <div className="space-y-5 max-w-4xl">
      <section className={`${card} p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-semibold flex items-center gap-2"><Sparkles size={17} className="text-18-orange" aria-hidden /> A new moral story every day</h2>
            <p className="text-sm text-st-mute mt-1 leading-relaxed">
              {st.enabled
                ? <>Every day at <b className="text-st-ink">{hm(st.scriptAt)}</b> a new Telugu story of about 1 minute (up to 1:20) is written, following the script rules in your paper-animation skill. Chintu learns the lesson and Kaaki the crow talks it through with him. When every character in it has a voice in <b className="text-st-ink">Voice over</b>, the video is made, to be ready by <b className="text-st-ink">{hm(st.dueAt)}</b>, and added to the Content Calendar on the next free date.</>
                : <><b className="text-st-ink">Paused.</b> No new story is written until you press Resume. Stories already here carry on, and their videos are still made.</>}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!hasToday && <button disabled={busy || !!data.writing} onClick={() => act('/api/stories/generate', { day: data.today })} className={btn}><Sparkles size={15} aria-hidden /> Write today&apos;s story now</button>}
            <button disabled={busy} onClick={() => act('/api/stories/settings', { enabled: !st.enabled })} className={st.enabled ? btnGhost : btn}
              title={st.enabled ? 'Stop writing a new story every day, until you resume' : 'Write a new story every day again'}>
              {st.enabled ? <><Pause size={15} aria-hidden /> Pause</> : <><Play size={15} aria-hidden /> Resume</>}
            </button>
            <button onClick={() => setShowSettings((v) => !v)} className={btnGhost} aria-expanded={showSettings}><Settings2 size={15} aria-hidden /> Schedule</button>
            {data.driveStatus && <button onClick={() => setShowDrive((v) => !v)} className={btnGhost} aria-expanded={showDrive}>
              <UploadCloud size={15} aria-hidden /> Google Drive <span className={`h-2 w-2 rounded-full ${canUpload && st.drive?.enabled ? 'bg-emerald-500' : 'bg-st-line'}`} aria-hidden />
              <span className="sr-only">{canUpload && st.drive?.enabled ? '(on)' : '(off)'}</span>
            </button>}
            {st.instructions && <button onClick={() => setShowInstructions((v) => !v)} className={btnGhost} aria-expanded={showInstructions}>
              <ClipboardList size={15} aria-hidden /> Instructions <span className={`h-2 w-2 rounded-full ${hasInstructions ? 'bg-emerald-500' : 'bg-st-line'}`} aria-hidden />
              <span className="sr-only">{hasInstructions ? '(being followed)' : '(none yet)'}</span>
            </button>}
          </div>
        </div>
        {showSettings && <ScheduleForm settings={st} busy={busy} onSave={({ scriptAt, dueAt }) => act('/api/stories/settings', { scriptAt, dueAt })} />}
        {showInstructions && st.instructions && <InstructionsForm saved={st.instructions} stories={data.stories} today={data.today} busy={busy} onSave={(v) => act('/api/stories/instructions', v)} />}
        {showDrive && data.driveStatus && <DriveForm key={st.drive?.folder ?? ''} settings={st} status={data.driveStatus} busy={busy} onAct={(body) => act('/api/stories/drive', body)} />}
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

      {tab === 'scripts' && data.stories.length > 0 && (
        <div>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-st-mute pointer-events-none" aria-hidden />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setQuery(''); }}
              aria-label="Search stories by title or date" placeholder="Search by title or date, for example: sagam maata, angry cloud, 27 Dec" className={`${field} !pl-9`} />
          </div>
          <p role="status" className={query.trim() ? 'mt-2 text-xs text-st-mute' : 'sr-only'}>{query.trim() ? (shown.length ? `${shown.length} of ${data.stories.length} stories` : `No story matches "${query.trim()}".`) : ''}</p>
        </div>
      )}

      {tab === 'voices' ? (
        <VoicePanel voices={data.voices} busy={busy} onSave={(voices) => act('/api/stories/voices', { voices })}
          getPreview={(key, voice) => call<{ url: string }>('/api/stories/preview', { key, voice }).then((r) => r.url)} />
      ) : data.stories.length === 0 ? (
        <p className="text-sm text-st-mute">No stories yet. The first one is written at {hm(st.scriptAt)}, or press <b>Write today&apos;s story now</b>.</p>
      ) : shown.map((s, i) => <StoryCard key={s.day} s={s} open={i === 0} busy={busy} bridge={bridge} canUpload={canUpload} onAct={act} onReschedule={reschedule} onVoices={() => setTab('voices')} />)}
    </div>
  );
}

const soon = (ms: number) => (ms <= Date.now() + 90000 ? 'in a moment' : `at ${when(ms)}`);

// Finished videos go to <the folder>/<date>/ in Google Drive. The bridge uploads (drive.mjs); the Google
// sign-in happens on Google's own page.
function DriveForm({ settings, status, busy, onAct }: { settings: Settings; status: DriveStatus; busy: boolean; onAct: (body: object) => Promise<void> }) {
  const folder = settings.drive?.folder ?? '';
  const saved = folder ? `https://drive.google.com/drive/folders/${folder}` : '';
  const [link, setLink] = useState(saved);
  const [on, setOn] = useState(settings.drive?.enabled ?? true);
  return (
    <div className="mt-4 pt-4 border-t border-st-line space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {status.connected ? <span className="inline-flex items-center gap-1.5 text-emerald-700"><Check size={15} aria-hidden /> Google Drive is connected</span>
          : status.connecting ? <>
            <span role="status" className="inline-flex items-center gap-2 text-st-mute"><Spinner /> Waiting for you to allow it on Google&apos;s page{status.url && <> (<a href={status.url} target="_blank" rel="noreferrer" className="text-18-orange hover:underline">open the page</a>)</>}</span>
            <button disabled={busy} onClick={() => onAct({ op: 'cancel' })} className="text-xs text-st-mute hover:underline">Cancel</button>
          </> : <span className="text-st-mute">Sign in once with the Google account that owns the folder.</span>}
        {!status.connecting && <button disabled={busy} onClick={() => onAct({ op: 'connect' })} className={status.connected ? 'text-xs text-st-mute hover:underline' : btn}>{status.connected ? 'Connect a different account' : 'Connect Google Drive'}</button>}
      </div>
      {status.message && <ErrorNote text={status.message} />}
      <div>
        <label className={label} htmlFor="story-drive">Google Drive folder link</label>
        <input id="story-drive" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://drive.google.com/drive/folders/…" className={field} />
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="accent-[#F26B21] h-4 w-4" /> Upload every final video by itself when it is ready</label>
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={busy || !status.connected || (!link.trim() && !folder)} onClick={() => onAct({ op: 'save', link, enabled: on && !!link.trim() })} className={btnGhost}><Check size={15} aria-hidden /> Save folder</button>
        <p className="text-xs text-st-mute">Each video goes into its own folder named by date, for example <b>2026-12-23</b>. Finished videos that are not there yet are uploaded too.</p>
      </div>
    </div>
  );
}

// What the coming scripts must be about: for all of them, and optionally for one date. The date is the
// one a story is scheduled for, so a date that already has a story cannot be used any more.
function InstructionsForm({ saved, stories, today, busy, onSave }: { saved: Instructions; stories: Story[]; today: string; busy: boolean; onSave: (v: Instructions) => Promise<void> }) {
  const [v, setV] = useState(saved);
  const same = JSON.stringify(v) === JSON.stringify(saved);
  const onDate = (d: string) => stories.find((s) => dayOf(s.scheduledFor) === d);
  const setDay = (i: number, x: Partial<Instructions['days'][number]>) => setV({ ...v, days: v.days.map((d, k) => (k === i ? { ...d, ...x } : d)) });
  function addDay() {
    const taken = new Set([...stories.map((s) => dayOf(s.scheduledFor)), ...v.days.map((d) => d.date)]);
    const at = new Date(`${today}T12:00:00`);
    while (taken.has(dayOf(at.getTime()))) at.setDate(at.getDate() + 1);
    setV({ ...v, days: [...v.days, { date: dayOf(at.getTime()), text: '' }] });
  }
  // The bridge trims and sorts what it saves: show that version once it is back.
  const savedText = JSON.stringify(saved);
  useEffect(() => { setV(JSON.parse(savedText)); }, [savedText]);
  return (
    <div className="mt-4 pt-4 border-t border-st-line space-y-4">
      <div>
        <label className={label} htmlFor="story-instructions">Instructions for all upcoming scripts</label>
        <textarea id="story-instructions" rows={5} maxLength={6000} value={v.general} onChange={(e) => setV({ ...v, general: e.target.value })} className={field}
          placeholder="For example: Stories about school life this month: sharing lunch, telling the truth about homework, being kind to a new classmate. Keep them funny." />
        <p className="mt-1 text-xs text-st-mute">New scripts are written only from this. If you list several stories, they are taken in order, one a day. Leave it empty and Claude picks the topics.</p>
      </div>
      <div>
        <span className={label}>For one day only (optional)</span>
        <div className="space-y-3">
          {v.days.map((d, i) => {
            const there = d.date ? onDate(d.date) : undefined;
            return (
              <div key={i}>
                <div className="flex flex-wrap sm:flex-nowrap items-start gap-2">
                  <input type="date" value={d.date} onChange={(e) => setDay(i, { date: e.target.value })} aria-label="Date the story is scheduled for" className={`${field} !w-40 shrink-0`} />
                  <textarea rows={2} maxLength={2000} value={d.text} onChange={(e) => setDay(i, { text: e.target.value })} aria-label={`Instruction for ${d.date || 'this date'}`} placeholder="What this day's story should be about" className={`${field} min-w-0 flex-1`} />
                  <button onClick={() => setV({ ...v, days: v.days.filter((_, k) => k !== i) })} aria-label={`Remove the instruction for ${d.date || 'this date'}`} className="p-2 text-st-mute hover:text-red-700"><X size={16} aria-hidden /></button>
                </div>
                {there ? <p className="mt-1 text-xs text-st-mute">This date already has a story: {there.titleEn || there.title || 'being written'}.</p>
                  : d.date && d.date < today ? <p className="mt-1 text-xs text-amber-800">This date has passed, so no story will be written for it.</p> : null}
              </div>
            );
          })}
          <button onClick={addDay} className={btnGhost}><Plus size={15} aria-hidden /> Add a day</button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={busy || same} onClick={() => onSave(v)} className={btn}><Check size={15} aria-hidden /> {same ? 'Saved' : 'Save instructions'}</button>
        <p className="text-xs text-st-mute">Scripts already written don&apos;t change. Every story still has Chintu, Kaaki and the narrator, and stays under 1:20.</p>
      </div>
    </div>
  );
}

function ScheduleForm({ settings, busy, onSave }: { settings: Settings; busy: boolean; onSave: (v: Settings) => void }) {
  const [v, setV] = useState(settings);
  return (
    <div className="mt-4 pt-4 border-t border-st-line flex flex-wrap items-end gap-4">
      <div><span className={label}>Script written at</span><input type="time" value={v.scriptAt} onChange={(e) => setV({ ...v, scriptAt: e.target.value })} className={`${field} w-32`} /></div>
      <div><span className={label}>Video ready by</span><input type="time" value={v.dueAt} onChange={(e) => setV({ ...v, dueAt: e.target.value })} className={`${field} w-32`} /></div>
      <button disabled={busy} onClick={() => onSave(v)} className={btnGhost}><Check size={15} aria-hidden /> Save schedule</button>
      <p className="w-full text-xs text-st-mute">The editor on this PC keeps the clock, so it has to be running. If it was off at that time, the story is written as soon as it starts. Anything that fails is tried again by itself.</p>
    </div>
  );
}

function StoryCard({ s, open, busy, bridge, canUpload, onAct, onReschedule, onVoices }: { canUpload: boolean; onReschedule: (s: Story, scheduledFor: number) => Promise<void>; s: Story; open: boolean; busy: boolean; bridge: ReturnType<typeof useBridge>; onAct: (path: string, body: object) => Promise<void>; onVoices: () => void }) {
  const names = Object.fromEntries((s.characters ?? []).map((c) => [c.key, c]));
  const missing = s.missing ?? [];
  // Every voice set but held back from the video: say so, rather than "Needs voices".
  const status = s.status === 'needs_voices' && s.hold && !missing.length ? { text: 'On hold', cls: 'bg-st-surface text-st-ink' } : STATUS[s.status];

  return (
    <article className={`${card} overflow-hidden`}>
      <header className="p-5 pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-st-ink">{isDay(s.day) ? dayName(dayOf(s.scheduledFor)) : s.day}</span>
          <span className={`rounded-full px-2 py-0.5 font-medium ${status.cls}`}>{status.text}</span>
          <span className="rounded-full px-2 py-0.5 bg-st-surface text-st-ink tabular-nums">Scheduled for {when(s.scheduledFor)}</span>
          {s.handMade && <span className="rounded-full px-2 py-0.5 bg-st-surface text-st-mute">Made by hand</span>}
          {s.calendarEntryId && <span className="rounded-full px-2 py-0.5 bg-st-surface text-st-mute inline-flex items-center gap-1"><CalendarCheck size={12} aria-hidden /> In Content Calendar</span>}
          {s.inDrive && s.drive?.link && <a href={s.drive.link} target="_blank" rel="noreferrer" className="rounded-full px-2 py-0.5 bg-emerald-50 text-emerald-700 inline-flex items-center gap-1 hover:underline"><UploadCloud size={12} aria-hidden /> In Google Drive</a>}
        </div>
        {s.title ? (
          <h3 className="mt-2 text-lg font-semibold text-st-ink">{s.title}{s.titleEn && <span className="text-st-mute font-normal"> · {s.titleEn}</span>}</h3>
        ) : (
          <h3 className="mt-2 text-lg font-semibold text-st-mute flex items-center gap-2">{s.status === 'writing' ? <><Spinner /> Writing today&apos;s story…</> : 'No script'}</h3>
        )}
        {(s.moral || s.moralEn) && <p className="text-sm mt-1"><span className="text-st-mute">Moral: </span>{s.moral}{s.moralEn && <span className="text-st-mute"> ({s.moralEn})</span>}</p>}
        <dl className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-xs">
          <div><dt className="text-st-mute">Created</dt><dd className="text-st-ink tabular-nums">{when(s.createdAt)}</dd></div>
          <div><dt className="text-st-mute">Scheduled for</dt><dd><ScheduleEdit s={s} busy={busy} onReschedule={onReschedule} /></dd></div>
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

      <VideoPart s={s} busy={busy} bridge={bridge} canUpload={canUpload} onAct={onAct} />
    </article>
  );
}

function VideoPart({ s, busy, bridge, canUpload, onAct }: { canUpload: boolean; s: Story; busy: boolean; bridge: ReturnType<typeof useBridge>; onAct: (path: string, body: object) => Promise<void> }) {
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
            {s.status === 'ready' && canUpload && !s.inDrive && s.uploading == null && <button disabled={busy} onClick={() => onAct('/api/stories/upload', { day: s.day })} className={btnGhost}><UploadCloud size={15} aria-hidden /> Upload to Drive</button>}
          </div>
        </div>
        {s.uploading != null && <p role="status" className="mb-3 text-sm text-st-mute flex items-center gap-2"><Spinner /> Uploading to Google Drive: <b className="text-st-ink tabular-nums">{s.uploading}%</b></p>}
        {s.uploading == null && !s.inDrive && canUpload && s.drive?.status === 'failed' && <p role="alert" className="mb-3 text-sm text-red-700">Not uploaded to Google Drive yet: {s.drive.error}{s.drive.nextAt ? ` Trying again ${soon(s.drive.nextAt)}.` : ''}</p>}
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
        {s.nextRetryAt != null && !s.userStopped && <p className="mt-2 text-sm text-st-mute">Trying again by itself {soon(s.nextRetryAt)}{s.away ? ', and straight away once Claude is signed in in the Video Editor' : ''}. You don&apos;t need to do anything here.</p>}
        <button disabled={busy} onClick={() => onAct('/api/stories/retry', { day: s.day })} className={`${btnGhost} mt-3`}><RefreshCw size={15} aria-hidden /> Try again{s.nextRetryAt != null && !s.userStopped ? ' now' : ''}</button>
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
// Plays the sample ElevenLabs keeps for a voice, one at a time (free: nothing is generated).
function useVoicePreview(getUrl: (key: string, voice: string) => Promise<string>) {
  const [on, setOn] = useState<{ key: string; loading: boolean } | null>(null);
  const [error, setError] = useState<{ key: string; text: string } | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const turn = useRef(0); // a newer click makes an older, still loading one give up
  const stop = useCallback(() => {
    turn.current++;
    audio.current?.pause();
    audio.current = null;
    setOn(null);
  }, []);
  useEffect(() => () => { turn.current++; audio.current?.pause(); }, []);
  async function toggle(key: string, voice: string) {
    const same = on?.key === key;
    stop();
    setError(null);
    if (same) return;
    const mine = turn.current;
    setOn({ key, loading: true });
    try {
      const url = await getUrl(key, voice);
      if (mine !== turn.current) return;
      const a = new Audio(url);
      audio.current = a;
      a.onended = () => { if (mine === turn.current) stop(); };
      await a.play();
      if (mine === turn.current) setOn({ key, loading: false });
    } catch (e) {
      if (mine !== turn.current) return;
      stop();
      setError({ key, text: errorText(e) });
    }
  }
  return { on, error, toggle };
}

function VoicePanel({ voices, busy, onSave, getPreview }: { voices: Voice[]; busy: boolean; onSave: (v: Record<string, string>) => void; getPreview: (key: string, voice: string) => Promise<string> }) {
  const preview = useVoicePreview(getPreview);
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
            <div className="flex items-center gap-2">
            {v.fixed ? (
              <p className="flex-1 min-w-0 text-sm text-st-mute flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-st-surface"><Lock size={13} aria-hidden /> {v.voice}</p>
            ) : (
              <input value={value(v)} disabled={busy} onChange={(e) => setEdit({ ...edit, [v.key]: e.target.value })}
                placeholder="ElevenLabs voice name" aria-label={`ElevenLabs voice for ${v.name}`} className={`${field} flex-1 min-w-0 ${!value(v).trim() ? 'border-amber-300' : ''}`} />
            )}
              <button type="button" disabled={!value(v).trim()} onClick={() => preview.toggle(v.key, value(v).trim())}
                aria-label={preview.on?.key === v.key ? `Stop ${v.name}'s voice` : `Play ${v.name}'s voice`} title={preview.on?.key === v.key ? 'Stop' : 'Play a sample of this voice'}
                className={`shrink-0 h-9 w-9 rounded-full border flex items-center justify-center transition disabled:opacity-40 ${preview.on?.key === v.key ? 'border-18-orange bg-18-orange text-white' : 'border-st-line text-st-ink hover:border-18-orange hover:text-18-orange'}`}>
                {preview.on?.key !== v.key ? <Play size={14} aria-hidden /> : preview.on.loading ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Square size={12} fill="currentColor" aria-hidden />}
              </button>
            </div>
            {preview.error?.key === v.key && <p role="alert" className="sm:col-start-2 text-xs text-red-600">{preview.error.text}</p>}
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
function ScheduleEdit({ s, busy, onReschedule }: { s: Story; busy: boolean; onReschedule: (s: Story, scheduledFor: number) => Promise<void> }) {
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
      <button disabled={busy || !v} onClick={async () => { await onReschedule(s, new Date(v).getTime()); setOpen(false); }} className="text-18-orange font-medium" aria-label="Save the date">Save</button>
      <button onClick={() => setOpen(false)} className="text-st-mute" aria-label="Cancel">✕</button>
    </span>
  );
}
