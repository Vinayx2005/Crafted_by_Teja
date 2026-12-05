'use client';
// Video Editor tools ported from OpenReel Video (MIT, (c) 2024-2026 Augustus Otu and contributors,
// github.com/Augani/openreel-video): the Add menu (text, shapes, emoji, images / SVGs, backgrounds,
// captions from .srt), the panels for added elements, effects & transform & keyframes, sound effects,
// karaoke captions, and more export formats. The render side is remotion/src/elements.tsx and
// effects.tsx; the bridge keeps the data (work/edit.json or the layout's file).
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Plus, Type, Shapes, Smile, Image as ImageIcon, Paintbrush, Subtitles as Captions, ChevronUp, ChevronDown, Trash2, Diamond, Copy, Pencil, Layers } from 'lucide-react';

// The timeline switcher (next to "Timeline"): open another version of the edit, rename or delete one.
export type Timelines = { active: string; list: { name: string; created: number }[] };
export function TimelineSwitcher({ tl, onOp, busy }: { tl: Timelines; onOp: (op: 'switch' | 'rename' | 'delete', target: string, name?: string) => void; busy?: boolean }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('mousedown', off);
    return () => window.removeEventListener('mousedown', off);
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button onClick={() => setOpen((o) => !o)} disabled={busy} aria-expanded={open} aria-label={`Timeline: ${tl.active}. Switch timeline`}
        className="inline-flex max-w-[11rem] items-center gap-1 rounded-md border border-st-line px-1.5 py-0.5 text-xs font-medium hover:border-18-orange/50 disabled:opacity-40">
        <Layers size={12} aria-hidden /><span className="truncate">{tl.active}</span>{tl.list.length > 1 && <span className="text-st-mute">({tl.list.length})</span>}<ChevronDown size={12} aria-hidden />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-lg border border-st-line bg-white p-1.5 shadow-xl" role="menu">
          <p className="px-2 py-1 text-[11px] text-st-mute">Timelines in this project</p>
          {tl.list.map((t) => (
            <div key={t.name} className={`group flex items-center gap-1 rounded-md px-2 py-1 text-xs ${t.name === tl.active ? 'bg-18-orange/10 text-18-orange font-semibold' : 'hover:bg-st-surface'}`}>
              <button role="menuitem" className="flex-1 truncate text-left" onClick={() => { if (t.name !== tl.active) onOp('switch', t.name); setOpen(false); }} title={t.name === tl.active ? 'Open now' : `Open "${t.name}"`}>{t.name}</button>
              <button aria-label={`Rename ${t.name}`} title="Rename" className="p-0.5 text-st-mute hover:text-st-ink" onClick={() => { const n = window.prompt('Name this timeline', t.name); if (n && n.trim() && n.trim() !== t.name) onOp('rename', t.name, n.trim()); }}><Pencil size={11} /></button>
              {t.name !== tl.active && <button aria-label={`Delete ${t.name}`} title="Delete" className="p-0.5 text-st-mute hover:text-red-600" onClick={() => { if (window.confirm(`Delete the timeline "${t.name}"? This cannot be undone.`)) onOp('delete', t.name); }}><Trash2 size={11} /></button>}
            </div>
          ))}
          <p className="px-2 pt-1 text-[11px] text-st-mute">New or duplicate: + Add on the timeline.</p>
        </div>
      )}
    </div>
  );
}

type Obj = { [k: string]: unknown };
type SetOp = { path: (string | number)[]; value: unknown };
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
export type ClockLike = { get: () => { t: number }; sub: (f: () => void) => () => void };
const useNow = (clock: ClockLike) => useSyncExternalStore(clock.sub, () => clock.get().t, () => 0);

const h3 = 'text-xs font-semibold uppercase tracking-wider text-st-mute';
const chip = (on: boolean) => `rounded-full border px-2.5 py-1 text-xs font-medium ${on ? 'border-18-orange bg-18-orange text-white' : 'border-st-line text-st-ink hover:border-18-orange/50'}`;
const input = 'w-full rounded-md border border-st-line bg-white px-2 py-1 text-xs focus:outline-none focus:border-18-orange';

function Row({ label, value, min, max, step, shown, onChange }: { label: string; value: number; min: number; max: number; step: number; shown: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-xs"><span className="font-medium">{label}</span><span className="tabular-nums text-st-mute">{shown(value)}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full accent-[#F37335] cursor-pointer" />
    </label>
  );
}
function Color({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center justify-between gap-2 text-xs">
      <span className="font-medium">{label}</span>
      <span className="flex items-center gap-1.5"><span className="tabular-nums text-st-mute">{value}</span>
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff'} onChange={(e) => onChange(e.target.value)} className="h-6 w-8 cursor-pointer rounded border border-st-line" /></span>
    </label>
  );
}
function Pick({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center justify-between gap-2 text-xs">
      <span className="font-medium">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="rounded-md border border-st-line bg-white px-1.5 py-1 text-xs">{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  );
}
const px = (v: number) => `${Math.round(v)} px`, pct = (v: number) => `${Math.round(v * 100)}%`, deg = (v: number) => `${Math.round(v)}°`, sec = (v: number) => `${v.toFixed(1)} s`;

// ---------- lists ----------
export const ANIMS: [string, string][] = [['none', 'None'], ['fade', 'Fade'], ['slideUp', 'Slide up'], ['slideDown', 'Slide down'], ['slideLeft', 'Slide left'], ['slideRight', 'Slide right'],
  ['zoomIn', 'Zoom in'], ['zoomOut', 'Zoom out'], ['pop', 'Pop'], ['bounce', 'Bounce'], ['elastic', 'Elastic'], ['spin', 'Spin'], ['flip', 'Flip'], ['blurIn', 'Blur in'],
  ['drop', 'Drop'], ['rise', 'Rise'], ['swing', 'Swing'], ['wipe', 'Wipe'], ['typewriter', 'Typewriter'], ['letters', 'Letter by letter'], ['words', 'Word by word'], ['glitch', 'Glitch']];
const LOOPS: [string, string][] = [['none', 'None'], ['pulse', 'Pulse'], ['float', 'Float'], ['wave', 'Wave (text)'], ['shake', 'Shake'], ['spin', 'Spin'], ['glow', 'Glow']];
const EASES: [string, string][] = ['linear', 'easeIn', 'easeOut', 'easeInOut', 'sineIn', 'sineOut', 'sineInOut', 'cubicIn', 'cubicOut', 'cubicInOut', 'quartIn', 'quartOut',
  'expoIn', 'expoOut', 'circIn', 'circOut', 'backIn', 'backOut', 'elasticOut', 'bounceIn', 'bounceOut', 'step'].map((e) => [e, e]);
const BLENDS: [string, string][] = ['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge', 'color-burn', 'hard-light', 'soft-light', 'difference', 'exclusion', 'hue', 'saturation', 'color', 'luminosity', 'plus-lighter']
  .map((b) => [b, b.replace('-', ' ')]);
const FONTS: [string, string][] = [['', 'Lato'], ['Montserrat', 'Montserrat'], ['Poppins', 'Poppins'], ['Bebas Neue', 'Bebas Neue'], ['Playfair Display', 'Playfair Display'], ['Georgia', 'Georgia'], ['Impact', 'Impact'], ['Courier New', 'Courier New'], ['Comic Sans MS', 'Comic Sans']];
const EMOJI = ['😀', '😂', '😍', '🤩', '😎', '🤔', '😮', '😢', '😡', '👍', '👏', '🙌', '🔥', '💯', '✨', '🎉', '🚀', '💡', '📈', '📉', '💰', '⏰', '✅', '❌', '⚠️', '❤️', '⭐', '👀', '👉', '👇', '🎯', '🏆', '📌', '💬', '🧠', '🤝', '📣', '🎬', '🛒', '📱'];
const BG_PRESETS: { name: string; el: Obj }[] = [
  { name: 'Sunset', el: { bg: 'linear', colors: ['#F37335', '#FDC830'], angle: 135 } },
  { name: 'Ocean', el: { bg: 'linear', colors: ['#2193B0', '#6DD5ED'], angle: 160 } },
  { name: 'Mesh', el: { bg: 'mesh', colors: ['#FF9A8B', '#A18CD1', '#FAD0C4', '#84FAB0', '#FFFFFF'] } },
  { name: 'Radial', el: { bg: 'radial', colors: ['#FFFFFF', '#E0E7FF'] } },
  { name: 'Dots', el: { bg: 'dots', colors: ['#F3733540', '#FFFFFF'] } },
  { name: 'Grid', el: { bg: 'grid', colors: ['#00000014', '#FFFFFF'] } },
  { name: 'Stripes', el: { bg: 'stripes', colors: ['#FFF392', '#FFFFFF'], angle: 45 } },
  { name: 'Solid black', el: { bg: 'solid', colors: ['#000000'] } },
];

// ---------- .srt ----------
export function parseSrt(text: string): { start: number; end: number; text: string }[] {
  const t = (s: string) => { const m = s.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 10 ** m[4].length : NaN; };
  return text.replace(/\r/g, '').split(/\n\s*\n/).map((b) => {
    const lines = b.split('\n').filter((l) => l.trim());
    const i = lines.findIndex((l) => l.includes('-->'));
    if (i < 0) return null;
    const [a, z] = lines[i].split('-->');
    return { start: t(a), end: t(z), text: lines.slice(i + 1).join(' ').replace(/<[^>]+>/g, '').trim() };
  }).filter((c): c is { start: number; end: number; text: string } => !!c && Number.isFinite(c.start) && Number.isFinite(c.end) && !!c.text);
}

// ---------- Add menu ----------
export function AddMenu({ frame, clock, images, onAdd, onSrt, disabled, onTimeline }: {
  frame: { w: number; h: number }; clock: ClockLike; images: { path: string; name: string }[];
  onAdd: (el: Obj) => void; onSrt: (caps: { start: number; end: number; text: string }[]) => void; disabled?: boolean;
  onTimeline?: (op: 'new' | 'duplicate') => void; // another version of the edit
}) {
  const at = useNow(clock);
  const [open, setOpen] = useState<null | 'main' | 'shape' | 'emoji' | 'image' | 'bg' | 'text'>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(null); };
    window.addEventListener('mousedown', off);
    return () => window.removeEventListener('mousedown', off);
  }, [open]);
  const { w: W, h: H } = frame;
  const base = { start: Math.round(at * 100) / 100, end: Math.round((at + 3) * 100) / 100, x: W / 2, y: H / 2, anim: { in: 'fade', out: 'fade' } };
  const add = (el: Obj) => { onAdd({ ...base, ...el }); setOpen(null); };
  const item = 'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-st-surface';
  return (
    <div ref={box} className="relative">
      <button onClick={() => setOpen(open ? null : 'main')} disabled={disabled} aria-expanded={!!open} aria-label="Add text, shapes, emoji, images, backgrounds or captions"
        className="inline-flex items-center gap-1 rounded-md bg-18-orange/10 px-1.5 py-1 text-xs font-semibold text-18-orange hover:bg-18-orange/20 disabled:opacity-40">
        <Plus size={14} aria-hidden /> Add
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-lg border border-st-line bg-white p-1.5 shadow-xl" role="menu">
          {open === 'main' && <>
            <button className={item} onClick={() => setOpen('text')}><Type size={14} /> Text…</button>
            <button className={item} onClick={() => setOpen('shape')}><Shapes size={14} /> Shape…</button>
            <button className={item} onClick={() => setOpen('emoji')}><Smile size={14} /> Emoji / sticker…</button>
            <button className={item} onClick={() => setOpen('image')}><ImageIcon size={14} /> Image or SVG…</button>
            <button className={item} onClick={() => setOpen('bg')}><Paintbrush size={14} /> Background…</button>
            <label className={`${item} cursor-pointer`}><Captions size={14} /> Captions from .srt…
              <input type="file" accept=".srt,.vtt" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { onSrt(parseSrt(await f.text())); setOpen(null); } }} />
            </label>
            <p className="px-2 pt-1 text-[11px] text-st-mute">Added at the playhead ({at.toFixed(1)} s) for 3 s.</p>
            {onTimeline && <>
              <div className="my-1 border-t border-st-line" />
              <button className={item} onClick={() => { onTimeline('new'); setOpen(null); }}><Plus size={14} /> New empty timeline</button>
              <button className={item} onClick={() => { onTimeline('duplicate'); setOpen(null); }}><Copy size={14} /> Duplicate this timeline</button>
            </>}
          </>}
          {open === 'text' && [
            ['Title', { kind: 'text', text: 'Your title', size: Math.round(H / 9), weight: 900, w: W * 0.8, h: H / 4, anim: { in: 'pop', out: 'fade' } }],
            ['Subtitle', { kind: 'text', text: 'A short line of text', size: Math.round(H / 18), weight: 700, w: W * 0.7, h: H / 8, y: H * 0.62 }],
            ['Label in a box', { kind: 'text', text: 'LABEL', size: Math.round(H / 20), weight: 900, color: '#000000', box: { color: '#FFF392', radius: 14, pad: 18 }, w: W * 0.5, h: H / 8, upper: true, anim: { in: 'slideRight', out: 'fade' } }],
            ['Gradient headline', { kind: 'text', text: 'Big idea', size: Math.round(H / 7), weight: 900, gradient: { from: '#F37335', to: '#FDC830', angle: 90 }, w: W * 0.85, h: H / 4, anim: { in: 'letters', out: 'fade' } }],
            ['Outlined', { kind: 'text', text: 'OUTLINE', size: Math.round(H / 8), weight: 900, color: '#FFFFFF', stroke: { color: '#000000', width: 4 }, shadow: { color: '#00000080', blur: 14, y: 6 }, w: W * 0.8, h: H / 4 }],
            ['Typewriter', { kind: 'text', text: 'Typing this out…', size: Math.round(H / 14), weight: 700, font: 'Courier New', w: W * 0.8, h: H / 6, anim: { in: 'typewriter', inDur: 1.5, out: 'fade' } }],
          ].map(([n, el]) => <button key={n as string} className={item} onClick={() => add(el as Obj)}>{n as string}</button>)}
          {open === 'shape' && [['Rectangle', 'rect'], ['Circle', 'circle'], ['Arrow', 'arrow'], ['Star', 'star'], ['Polygon', 'polygon'], ['Line', 'line']].map(([n, s]) => (
            <button key={s} className={item} onClick={() => add({ kind: 'shape', shape: s, w: s === 'line' || s === 'arrow' ? W * 0.3 : H * 0.3, h: s === 'line' ? 20 : s === 'arrow' ? H * 0.12 : H * 0.3, fill: '#F37335', sides: s === 'star' ? 5 : 6, anim: { in: 'pop', out: 'fade' } })}>{n}</button>
          ))}
          {open === 'emoji' && <div className="grid grid-cols-8 gap-0.5">{EMOJI.map((e) => (
            <button key={e} className="rounded p-1 text-lg hover:bg-st-surface" onClick={() => add({ kind: 'emoji', text: e, size: Math.round(H / 6), w: H / 4, h: H / 4, anim: { in: 'pop', out: 'fade', loop: 'float' } })}>{e}</button>
          ))}</div>}
          {open === 'image' && (images.length
            ? <div className="max-h-64 overflow-y-auto">{images.map((f) => (
              <button key={f.path} className={item} onClick={() => add({ kind: 'image', src: f.path, w: W * 0.35, h: H * 0.35, anim: { in: 'zoomIn', out: 'fade' } })}><ImageIcon size={14} /> <span className="truncate">{f.name}</span></button>
            ))}</div>
            : <p className="p-2 text-xs text-st-mute">No images or SVGs in this project yet. Add one in Media files (upload), then pick it here.</p>)}
          {open === 'bg' && BG_PRESETS.map((b) => <button key={b.name} className={item} onClick={() => add({ kind: 'background', ...b.el, anim: { in: 'fade', out: 'fade' } })}>{b.name}</button>)}
        </div>
      )}
    </div>
  );
}

// ---------- keyframes ----------
type Key = { t: number; x?: number; y?: number; scale?: number; rotation?: number; opacity?: number; ease?: string };
function Keyframes({ keys, base, local, dur, onChange, ranges }: {
  keys: Key[]; base: Required<Omit<Key, 't' | 'ease'>>; local: number; dur: number; onChange: (k: Key[] | null) => void;
  ranges: { x: [number, number]; y: [number, number] };
}) {
  const [sel, setSel] = useState<number | null>(null);
  const k = sel != null ? keys[sel] : null;
  const put = (next: Key[]) => onChange(next.length ? [...next].sort((a, b) => a.t - b.t) : null);
  const inside = local >= -0.01 && local <= dur + 0.01;
  return (
    <section className="space-y-2" aria-label="Keyframes">
      <div className="flex items-center justify-between">
        <h3 className={h3}>Keyframes</h3>
        <button type="button" disabled={!inside} onClick={() => { const t = Math.max(0, Math.min(dur, Math.round(local * 100) / 100)); const next = [...keys.filter((x) => Math.abs(x.t - t) > 0.02), { t, ...base, ease: 'easeInOut' }].sort((a, b) => a.t - b.t); put(next); setSel(next.findIndex((x) => x.t === t)); }}
          className="inline-flex items-center gap-1 rounded-full border border-st-line px-2 py-0.5 text-xs font-medium hover:border-18-orange/50 disabled:opacity-40" title={inside ? 'Keep the position, size, turn and opacity now, at the playhead' : 'Move the playhead onto this clip first'}>
          <Diamond size={11} /> Add at playhead ({Math.max(0, local).toFixed(1)} s)
        </button>
      </div>
      {!keys.length && <p className="text-[11px] text-st-mute">Set the clip up, add a keyframe; move the playhead, change it, add another. It animates between them.</p>}
      {keys.map((x, i) => (
        <div key={i} className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs ${sel === i ? 'border-18-orange bg-18-orange/5' : 'border-st-line'}`}>
          <button type="button" onClick={() => setSel(sel === i ? null : i)} className="flex-1 text-left tabular-nums"><Diamond size={10} className="inline mr-1" />{x.t.toFixed(2)} s</button>
          <select value={x.ease ?? 'easeInOut'} onChange={(e) => put(keys.map((y, j) => (j === i ? { ...y, ease: e.target.value } : y)))} className="rounded border border-st-line px-1 py-0.5 text-[11px]" aria-label="Easing into this keyframe">
            {EASES.map(([v]) => <option key={v} value={v}>{v}</option>)}
          </select>
          <button type="button" aria-label="Remove keyframe" onClick={() => { put(keys.filter((_, j) => j !== i)); setSel(null); }} className="p-0.5 text-st-mute hover:text-red-600"><Trash2 size={12} /></button>
        </div>
      ))}
      {k && sel != null && (
        <div className="space-y-2 rounded-md bg-st-surface p-2">
          <p className="text-[11px] text-st-mute">Keyframe at {k.t.toFixed(2)} s</p>
          <Row label="Time" value={k.t} min={0} max={dur} step={0.05} shown={sec} onChange={(v) => put(keys.map((y, j) => (j === sel ? { ...y, t: Math.round(v * 100) / 100 } : y)))} />
          <Row label="X" value={k.x ?? base.x} min={ranges.x[0]} max={ranges.x[1]} step={1} shown={px} onChange={(v) => put(keys.map((y, j) => (j === sel ? { ...y, x: v } : y)))} />
          <Row label="Y" value={k.y ?? base.y} min={ranges.y[0]} max={ranges.y[1]} step={1} shown={px} onChange={(v) => put(keys.map((y, j) => (j === sel ? { ...y, y: v } : y)))} />
          <Row label="Scale" value={k.scale ?? base.scale} min={0.05} max={4} step={0.01} shown={pct} onChange={(v) => put(keys.map((y, j) => (j === sel ? { ...y, scale: v } : y)))} />
          <Row label="Rotation" value={k.rotation ?? base.rotation} min={-360} max={360} step={1} shown={deg} onChange={(v) => put(keys.map((y, j) => (j === sel ? { ...y, rotation: v } : y)))} />
          <Row label="Opacity" value={k.opacity ?? base.opacity} min={0} max={1} step={0.01} shown={pct} onChange={(v) => put(keys.map((y, j) => (j === sel ? { ...y, opacity: v } : y)))} />
        </div>
      )}
    </section>
  );
}

// ---------- effects, transform and keyframes for any timed clip (footage, B-roll, graphics) ----------
export function FxPanel({ fx, onSet, clock, start, end, footage, noKeys }: { fx: Obj; onSet: (sets: SetOp[]) => void; clock: ClockLike; start: number; end: number; footage: boolean; noKeys?: boolean }) {
  const now = useNow(clock);
  const f = (k: string, d: number) => num(fx[k]) ?? d;
  const set = (k: string, v: unknown) => onSet([{ path: ['fx', k], value: v }]);
  return (
    <div className="space-y-4">
      <section className="space-y-3" aria-label="Transform">
        <h3 className={h3}>Rotate, tilt &amp; crop</h3>
        <Row label="Rotation" value={f('rotation', 0)} min={-180} max={180} step={1} shown={deg} onChange={(v) => set('rotation', v)} />
        <Row label="3D tilt (up / down)" value={f('rotX', 0)} min={-60} max={60} step={1} shown={deg} onChange={(v) => set('rotX', v)} />
        <Row label="3D turn (left / right)" value={f('rotY', 0)} min={-60} max={60} step={1} shown={deg} onChange={(v) => set('rotY', v)} />
        <div className="grid grid-cols-2 gap-x-3 gap-y-2">
          {([['cropL', 'Crop left'], ['cropR', 'Crop right'], ['cropT', 'Crop top'], ['cropB', 'Crop bottom']] as const).map(([k, l]) => (
            <Row key={k} label={l} value={f(k, 0)} min={0} max={0.45} step={0.005} shown={pct} onChange={(v) => set(k, v)} />
          ))}
        </div>
      </section>
      <section className="space-y-3" aria-label="Effects">
        <h3 className={h3}>Effects</h3>
        <Row label="Blur" value={f('blur', 0)} min={0} max={30} step={0.5} shown={(v) => `${v.toFixed(1)} px`} onChange={(v) => set('blur', v)} />
        <Row label="Sharpen" value={f('sharpen', 0)} min={0} max={1} step={0.01} shown={pct} onChange={(v) => set('sharpen', v)} />
        <Row label="Glow" value={f('glow', 0)} min={0} max={1} step={0.01} shown={pct} onChange={(v) => set('glow', v)} />
        <Pick label="Chroma key (green screen)" value={String(fx.chroma ?? '')} options={[['', 'Off'], ['green', 'Green screen'], ['blue', 'Blue screen']]} onChange={(v) => set('chroma', v || null)} />
        {!!fx.chroma && <Row label="Key strength" value={f('chromaAmt', 0.6)} min={0} max={1} step={0.01} shown={pct} onChange={(v) => set('chromaAmt', v)} />}
        <Pick label="Blend mode" value={String(fx.blend ?? 'normal')} options={BLENDS} onChange={(v) => set('blend', v)} />
        {footage && !!fx.chroma && <p className="text-[11px] text-st-mute">The keyed-out area shows what is under the footage (black, or a Background element sent behind).</p>}
      </section>
      {!noKeys && (
        <Keyframes keys={(Array.isArray(fx.keys) ? fx.keys : []) as Key[]} local={now - start} dur={Math.max(0.1, end - start)}
          base={{ x: f('x', 0), y: f('y', 0), scale: f('scale', 1), rotation: f('rotation', 0), opacity: f('opacity', 1) }} ranges={{ x: [-1920, 1920], y: [-1080, 1080] }}
          onChange={(k) => set('keys', k)} />
      )}
    </div>
  );
}

// ---------- added elements ----------
export function ElementPanel({ el, onSet, clock, frame, onLayer, images }: {
  el: Obj; onSet: (sets: SetOp[]) => void; clock: ClockLike; frame: { w: number; h: number }; onLayer: (dir: 1 | -1) => void; images: { path: string; name: string }[];
}) {
  const now = useNow(clock);
  const set = (k: string, v: unknown) => onSet([{ path: [k], value: v }]);
  const n = (k: string, d: number) => num(el[k]) ?? d;
  const s = (k: string, d: string) => (typeof el[k] === 'string' ? (el[k] as string) : d);
  const o = (k: string) => (isObj(el[k]) ? (el[k] as Obj) : null);
  const kind = String(el.kind);
  const anim = o('anim') ?? {};
  const setAnim = (k: string, v: unknown) => set('anim', { ...anim, [k]: v });
  const { w: W, h: H } = frame;
  const start = n('start', 0), end = n('end', start + 3);
  return (
    <div className="space-y-4">
      {(kind === 'text' || kind === 'emoji') && (
        <section className="space-y-2" aria-label="Text">
          <h3 className={h3}>{kind === 'emoji' ? 'Emoji' : 'Text'}</h3>
          <textarea value={s('text', '')} rows={2} onChange={(e) => set('text', e.target.value)} className={`${input} text-sm`} />
          {kind === 'text' && <>
            <Pick label="Font" value={s('font', '')} options={FONTS} onChange={(v) => set('font', v || null)} />
            <Row label="Size" value={n('size', 72)} min={12} max={400} step={1} shown={px} onChange={(v) => set('size', v)} />
            <Pick label="Weight" value={String(n('weight', 800))} options={[['400', 'Regular'], ['700', 'Bold'], ['800', 'Extra bold'], ['900', 'Black']]} onChange={(v) => set('weight', Number(v))} />
            <div className="flex flex-wrap gap-1.5">
              {(['left', 'center', 'right'] as const).map((a) => <button key={a} type="button" className={chip(s('align', 'center') === a)} onClick={() => set('align', a)}>{a}</button>)}
              <button type="button" className={chip(!!el.italic)} onClick={() => set('italic', !el.italic)}>Italic</button>
              <button type="button" className={chip(!!el.upper)} onClick={() => set('upper', !el.upper)}>UPPERCASE</button>
            </div>
            <Color label="Colour" value={s('color', '#FFFFFF')} onChange={(v) => set('color', v)} />
            <Row label="Letter spacing" value={n('letter', 0)} min={-5} max={30} step={0.5} shown={px} onChange={(v) => set('letter', v)} />
            <Row label="Line height" value={n('lineH', 1.15)} min={0.8} max={2.5} step={0.05} shown={(v) => v.toFixed(2)} onChange={(v) => set('lineH', v)} />
            <Toggle label="Outline" on={!!o('stroke')} onToggle={(on) => set('stroke', on ? { color: '#000000', width: 4 } : null)}>
              <Color label="Outline colour" value={String(o('stroke')?.color ?? '#000000')} onChange={(v) => set('stroke', { ...o('stroke'), color: v })} />
              <Row label="Outline width" value={num(o('stroke')?.width) ?? 4} min={1} max={20} step={0.5} shown={px} onChange={(v) => set('stroke', { ...o('stroke'), width: v })} />
            </Toggle>
            <Toggle label="Shadow" on={!!o('shadow')} onToggle={(on) => set('shadow', on ? { color: '#00000099', blur: 14, x: 0, y: 6 } : null)}>
              <Color label="Shadow colour" value={String(o('shadow')?.color ?? '#000000')} onChange={(v) => set('shadow', { ...o('shadow'), color: v })} />
              <Row label="Shadow blur" value={num(o('shadow')?.blur) ?? 14} min={0} max={60} step={1} shown={px} onChange={(v) => set('shadow', { ...o('shadow'), blur: v })} />
              <Row label="Shadow distance" value={num(o('shadow')?.y) ?? 6} min={-40} max={40} step={1} shown={px} onChange={(v) => set('shadow', { ...o('shadow'), y: v })} />
            </Toggle>
            <Toggle label="Gradient fill" on={!!o('gradient')} onToggle={(on) => set('gradient', on ? { from: '#F37335', to: '#FDC830', angle: 90 } : null)}>
              <Color label="From" value={String(o('gradient')?.from ?? '#F37335')} onChange={(v) => set('gradient', { ...o('gradient'), from: v })} />
              <Color label="To" value={String(o('gradient')?.to ?? '#FDC830')} onChange={(v) => set('gradient', { ...o('gradient'), to: v })} />
              <Row label="Angle" value={num(o('gradient')?.angle) ?? 90} min={0} max={360} step={1} shown={deg} onChange={(v) => set('gradient', { ...o('gradient'), angle: v })} />
            </Toggle>
            <Toggle label="Box behind" on={!!o('box')} onToggle={(on) => set('box', on ? { color: '#000000', radius: 12, pad: 18 } : null)}>
              <Color label="Box colour" value={String(o('box')?.color ?? '#000000')} onChange={(v) => set('box', { ...o('box'), color: v })} />
              <Row label="Corner radius" value={num(o('box')?.radius) ?? 12} min={0} max={80} step={1} shown={px} onChange={(v) => set('box', { ...o('box'), radius: v })} />
              <Row label="Padding" value={num(o('box')?.pad) ?? 18} min={0} max={80} step={1} shown={px} onChange={(v) => set('box', { ...o('box'), pad: v })} />
            </Toggle>
          </>}
          {kind === 'emoji' && <Row label="Size" value={n('size', 160)} min={24} max={600} step={1} shown={px} onChange={(v) => set('size', v)} />}
        </section>
      )}
      {kind === 'shape' && (
        <section className="space-y-2" aria-label="Shape">
          <h3 className={h3}>Shape</h3>
          <div className="flex flex-wrap gap-1.5">{[['rect', 'Rectangle'], ['circle', 'Circle'], ['arrow', 'Arrow'], ['star', 'Star'], ['polygon', 'Polygon'], ['line', 'Line']].map(([v, l]) => (
            <button key={v} type="button" className={chip(s('shape', 'rect') === v)} onClick={() => set('shape', v)}>{l}</button>))}</div>
          <Color label="Fill" value={s('fill', '#F37335')} onChange={(v) => set('fill', v)} />
          <Color label="Outline" value={s('line', '#000000')} onChange={(v) => set('line', v)} />
          <Row label="Outline width" value={n('lineW', 0)} min={0} max={30} step={1} shown={px} onChange={(v) => set('lineW', v)} />
          {s('shape', 'rect') === 'rect' && <Row label="Corner radius" value={n('radius', 16)} min={0} max={300} step={1} shown={px} onChange={(v) => set('radius', v)} />}
          {['star', 'polygon'].includes(s('shape', 'rect')) && <Row label={s('shape', '') === 'star' ? 'Points' : 'Sides'} value={n('sides', 5)} min={3} max={12} step={1} shown={(v) => String(v)} onChange={(v) => set('sides', v)} />}
        </section>
      )}
      {kind === 'image' && (
        <section className="space-y-2" aria-label="Image">
          <h3 className={h3}>Image / SVG</h3>
          <Pick label="File" value={s('src', '')} options={images.map((f) => [f.path, f.name] as [string, string])} onChange={(v) => set('src', v)} />
          <Toggle label="Tint (one colour, e.g. an SVG icon)" on={!!el.tint} onToggle={(on) => set('tint', on ? '#F37335' : null)}>
            <Color label="Tint colour" value={s('tint', '#F37335')} onChange={(v) => set('tint', v)} />
          </Toggle>
          <Pick label="Fit" value={s('fit', 'contain')} options={[['contain', 'Whole image'], ['cover', 'Fill the box']]} onChange={(v) => set('fit', v)} />
        </section>
      )}
      {kind === 'video' && (
        <section className="space-y-2" aria-label="Picture in picture">
          <h3 className={h3}>Picture in picture</h3>
          <Row label="Volume" value={n('volume', 1)} min={0} max={4} step={0.01} shown={(v) => (v > 0 ? `${Math.round(v * 100)}%` : 'Muted')} onChange={(v) => set('volume', v)} />
          <Row label="Corner radius" value={n('radius', 24)} min={0} max={Math.round(Math.min(n('w', 400), n('h', 400)) / 2)} step={1} shown={px} onChange={(v) => set('radius', v)} />
          <Toggle label="Border" on={!!el.line && el.line !== 'none'} onToggle={(on) => set('line', on ? '#FFFFFF' : null)}>
            <Color label="Border colour" value={s('line', '#FFFFFF')} onChange={(v) => set('line', v)} />
            <Row label="Border width" value={n('lineW', 6)} min={1} max={30} step={1} shown={px} onChange={(v) => set('lineW', v)} />
          </Toggle>
          <Pick label="Fit" value={s('fit', 'cover')} options={[['cover', 'Fill the box'], ['contain', 'Whole picture']]} onChange={(v) => set('fit', v)} />
          <p className="text-[11px] text-st-mute">Starts {n('from', 0).toFixed(1)} s into the clip. Drag its edges on the timeline to trim it.</p>
        </section>
      )}
      {kind === 'background' && (
        <section className="space-y-2" aria-label="Background">
          <h3 className={h3}>Background</h3>
          <div className="flex flex-wrap gap-1.5">{[['solid', 'Solid'], ['linear', 'Gradient'], ['radial', 'Radial'], ['mesh', 'Mesh'], ['dots', 'Dots'], ['grid', 'Grid'], ['stripes', 'Stripes']].map(([v, l]) => (
            <button key={v} type="button" className={chip(s('bg', 'linear') === v)} onClick={() => set('bg', v)}>{l}</button>))}</div>
          {(Array.isArray(el.colors) ? (el.colors as string[]) : ['#F37335', '#FDC830']).map((c, i, all) => (
            <Color key={i} label={`Colour ${i + 1}`} value={c} onChange={(v) => set('colors', all.map((x, j) => (j === i ? v : x)))} />
          ))}
          <div className="flex gap-2 text-xs">
            <button type="button" className="text-18-orange hover:underline" onClick={() => set('colors', [...(Array.isArray(el.colors) ? (el.colors as string[]) : ['#F37335', '#FDC830']), '#FFFFFF'].slice(0, 5))}>+ colour</button>
            {Array.isArray(el.colors) && (el.colors as string[]).length > 1 && <button type="button" className="text-18-orange hover:underline" onClick={() => set('colors', (el.colors as string[]).slice(0, -1))}>− colour</button>}
          </div>
          {['linear', 'stripes'].includes(s('bg', 'linear')) && <Row label="Angle" value={n('angle', 135)} min={0} max={360} step={1} shown={deg} onChange={(v) => set('angle', v)} />}
        </section>
      )}
      {kind !== 'background' && (
        <section className="space-y-2" aria-label="Position">
          <h3 className={h3}>Position &amp; size</h3>
          <Row label="Left / right" value={n('x', W / 2)} min={-W / 2} max={W * 1.5} step={1} shown={px} onChange={(v) => set('x', v)} />
          <Row label="Up / down" value={n('y', H / 2)} min={-H / 2} max={H * 1.5} step={1} shown={px} onChange={(v) => set('y', v)} />
          <Row label="Width" value={n('w', 600)} min={10} max={W * 2} step={1} shown={px} onChange={(v) => set('w', v)} />
          <Row label="Height" value={n('h', 200)} min={10} max={H * 2} step={1} shown={px} onChange={(v) => set('h', v)} />
          <Row label="Scale" value={n('scale', 1)} min={0.1} max={4} step={0.01} shown={pct} onChange={(v) => set('scale', v)} />
          <Row label="Rotation" value={n('rotation', 0)} min={-180} max={180} step={1} shown={deg} onChange={(v) => set('rotation', v)} />
          <Row label="3D tilt" value={n('rotX', 0)} min={-70} max={70} step={1} shown={deg} onChange={(v) => set('rotX', v)} />
          <Row label="3D turn" value={n('rotY', 0)} min={-70} max={70} step={1} shown={deg} onChange={(v) => set('rotY', v)} />
        </section>
      )}
      <section className="space-y-2" aria-label="Look">
        <Row label="Opacity" value={n('opacity', 1)} min={0} max={1} step={0.01} shown={pct} onChange={(v) => set('opacity', v)} />
        <Pick label="Blend mode" value={s('blend', 'normal')} options={BLENDS} onChange={(v) => set('blend', v === 'normal' ? null : v)} />
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium">Layer</span>
          <span className="flex gap-1">
            <button type="button" onClick={() => onLayer(1)} className="inline-flex items-center gap-0.5 rounded-full border border-st-line px-2 py-0.5 hover:border-18-orange/50"><ChevronUp size={12} /> Bring forward</button>
            <button type="button" onClick={() => onLayer(-1)} className="inline-flex items-center gap-0.5 rounded-full border border-st-line px-2 py-0.5 hover:border-18-orange/50"><ChevronDown size={12} /> Send back</button>
          </span>
        </div>
      </section>
      <section className="space-y-2" aria-label="Animation">
        <h3 className={h3}>Animation</h3>
        <Pick label="In" value={String(anim.in ?? 'none')} options={ANIMS} onChange={(v) => setAnim('in', v)} />
        <Row label="In length" value={num(anim.inDur) ?? 0.5} min={0.1} max={3} step={0.1} shown={sec} onChange={(v) => setAnim('inDur', v)} />
        <Pick label="Out" value={String(anim.out ?? 'none')} options={ANIMS.filter(([v]) => !['typewriter', 'letters', 'words'].includes(v))} onChange={(v) => setAnim('out', v)} />
        <Row label="Out length" value={num(anim.outDur) ?? 0.4} min={0.1} max={3} step={0.1} shown={sec} onChange={(v) => setAnim('outDur', v)} />
        <Pick label="While on screen" value={String(anim.loop ?? 'none')} options={LOOPS} onChange={(v) => setAnim('loop', v)} />
      </section>
      {kind !== 'background' && (
        <Keyframes keys={(Array.isArray(el.keys) ? el.keys : []) as Key[]} local={now - start} dur={Math.max(0.1, end - start)}
          base={{ x: n('x', W / 2), y: n('y', H / 2), scale: n('scale', 1), rotation: n('rotation', 0), opacity: n('opacity', 1) }} ranges={{ x: [-W / 2, W * 1.5], y: [-H / 2, H * 1.5] }}
          onChange={(k) => set('keys', k)} />
      )}
    </div>
  );
}
function Toggle({ label, on, onToggle, children }: { label: string; on: boolean; onToggle: (on: boolean) => void; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-xs font-medium cursor-pointer"><input type="checkbox" checked={on} onChange={(e) => onToggle(e.target.checked)} className="accent-[#F37335]" /> {label}</label>
      {on && <div className="space-y-2 border-l-2 border-st-line pl-3">{children}</div>}
    </div>
  );
}

// ---------- sound effects ----------
export function AfxPanel({ afx, onSet, busy, error, scope }: { afx: Obj | null; onSet: (sets: SetOp[]) => void; busy: boolean; error: string | null; scope: string }) {
  const a = afx ?? {};
  const v = (k: string) => num(a[k]) ?? 0;
  const set = (k: string, x: number) => onSet([{ path: ['afx'], value: { ...a, [k]: x } }]);
  return (
    <section className="space-y-3" aria-label="Sound effects">
      <div className="flex items-center justify-between">
        <h3 className={h3}>Sound effects</h3>
        {afx && <button type="button" onClick={() => onSet([{ path: ['afx'], value: null }])} className="text-xs text-18-orange hover:underline">Reset</button>}
      </div>
      <p className="text-[11px] text-st-mute">{scope} {busy ? 'Applying…' : 'Rendered into a copy of the sound, so the preview and the export match.'}{error ? ` Last error: ${error}` : ''}</p>
      <Row label="Noise reduction" value={v('denoise')} min={0} max={1} step={0.05} shown={pct} onChange={(x) => set('denoise', x)} />
      <div className="grid grid-cols-3 gap-2">
        <Row label="Bass" value={v('low')} min={-12} max={12} step={0.5} shown={(x) => `${x > 0 ? '+' : ''}${x} dB`} onChange={(x) => set('low', x)} />
        <Row label="Mids" value={v('mid')} min={-12} max={12} step={0.5} shown={(x) => `${x > 0 ? '+' : ''}${x} dB`} onChange={(x) => set('mid', x)} />
        <Row label="Treble" value={v('high')} min={-12} max={12} step={0.5} shown={(x) => `${x > 0 ? '+' : ''}${x} dB`} onChange={(x) => set('high', x)} />
      </div>
      <Row label="Compressor" value={v('comp')} min={0} max={1} step={0.05} shown={pct} onChange={(x) => set('comp', x)} />
      <Row label="Reverb" value={v('reverb')} min={0} max={1} step={0.05} shown={pct} onChange={(x) => set('reverb', x)} />
      <Row label="Delay (echo)" value={v('delay')} min={0} max={800} step={10} shown={(x) => (x ? `${x} ms` : 'Off')} onChange={(x) => set('delay', x)} />
      {v('delay') > 0 && <Row label="Echo level" value={num(a.delayMix) ?? 0.35} min={0.05} max={0.9} step={0.05} shown={pct} onChange={(x) => set('delayMix', x)} />}
      <Row label="Chorus" value={v('chorus')} min={0} max={1} step={0.05} shown={pct} onChange={(x) => set('chorus', x)} />
      <Row label="Flanger" value={v('flanger')} min={0} max={1} step={0.05} shown={pct} onChange={(x) => set('flanger', x)} />
      <Row label="Distortion" value={v('distortion')} min={0} max={1} step={0.05} shown={pct} onChange={(x) => set('distortion', x)} />
      <Row label="Pan (left / right)" value={v('pan')} min={-1} max={1} step={0.05} shown={(x) => (Math.abs(x) < 0.01 ? 'Centre' : x < 0 ? `${Math.round(-x * 100)}% left` : `${Math.round(x * 100)}% right`)} onChange={(x) => set('pan', x)} />
    </section>
  );
}

// ---------- captions: karaoke + .srt ----------
export function CaptionsPanel({ karaoke, onKaraoke, onSrt }: { karaoke: Obj | null; onKaraoke: (k: { on: boolean; color: string }) => void; onSrt: (caps: { start: number; end: number; text: string }[], mode: 'replace' | 'add') => void }) {
  const on = !!karaoke?.on, color = typeof karaoke?.color === 'string' ? karaoke.color : '#FFD60A';
  const [mode, setMode] = useState<'replace' | 'add'>('replace');
  return (
    <section className="space-y-2" aria-label="Captions">
      <h3 className={h3}>All captions</h3>
      <label className="flex items-center gap-2 text-xs font-medium cursor-pointer"><input type="checkbox" checked={on} onChange={(e) => onKaraoke({ on: e.target.checked, color })} className="accent-[#F37335]" /> Karaoke: words light up as they are spoken</label>
      {on && <Color label="Highlight colour" value={color} onChange={(v) => onKaraoke({ on, color: v })} />}
      <div className="flex items-center gap-2 text-xs">
        <select value={mode} onChange={(e) => setMode(e.target.value as 'replace' | 'add')} className="rounded-md border border-st-line px-1.5 py-1"><option value="replace">Replace all captions</option><option value="add">Add to the captions</option></select>
        <label className="inline-flex items-center gap-1 rounded-full border border-st-line px-2.5 py-1 font-medium cursor-pointer hover:border-18-orange/50">Import .srt
          <input type="file" accept=".srt,.vtt" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onSrt(parseSrt(await f.text()), mode); }} />
        </label>
      </div>
      <p className="text-[11px] text-st-mute">Edit a caption&apos;s words in its Text box above. Karaoke works on the Edit layout&apos;s captions.</p>
    </section>
  );
}

// ---------- more export formats + project file ----------
export const EXPORT_FORMATS: [string, string][] = [
  ['mp4-h264', 'MP4 · H.264'], ['mp4-h265', 'MP4 · H.265 (HEVC)'], ['webm-vp9', 'WebM · VP9'], ['webm-vp8', 'WebM · VP8'], ['webm-av1', 'WebM · AV1'],
  ['mov-prores-proxy', 'MOV · ProRes Proxy'], ['mov-prores-lt', 'MOV · ProRes LT'], ['mov-prores-standard', 'MOV · ProRes'], ['mov-prores-hq', 'MOV · ProRes HQ'], ['mov-prores-4444', 'MOV · ProRes 4444'],
  ['gif', 'GIF'], ['mp3', 'Audio · MP3'], ['wav', 'Audio · WAV'], ['aac', 'Audio · AAC'], ['png-seq', 'Image sequence · PNG'], ['jpeg-seq', 'Image sequence · JPEG'],
];
export function MoreFormats({ busy, onStart, onProjectSave, onProjectLoad }: {
  busy: boolean; onStart: (opts: { format: string; res: string; crf?: number; bitrate?: string; fps?: number }) => void;
  onProjectSave: () => void; onProjectLoad: (bundle: unknown) => void;
}) {
  const [format, setFormat] = useState('mp4-h265');
  const [res, setRes] = useState('source');
  const [q, setQ] = useState<'crf' | 'bitrate'>('crf');
  const [crf, setCrf] = useState(20);
  const [bitrate, setBitrate] = useState('8M');
  const [fps, setFps] = useState('');
  const video = !['mp3', 'wav', 'aac', 'png-seq', 'jpeg-seq'].includes(format);
  const crfOk = ['mp4-h264', 'mp4-h265', 'webm-vp9', 'webm-vp8'].includes(format);
  return (
    <div className="space-y-3 rounded-lg border border-st-line p-3">
      <p className="text-sm font-semibold">More formats</p>
      <Pick label="Format" value={format} options={EXPORT_FORMATS} onChange={setFormat} />
      {format !== 'mp3' && format !== 'wav' && format !== 'aac' && (
        <Pick label="Resolution" value={res} options={[['source', 'As edited'], ['2160', '4K (2160p)'], ['1440', '1440p'], ['1080', '1080p'], ['720', '720p'], ['480', '480p']]} onChange={setRes} />
      )}
      {crfOk && <>
        <div className="flex gap-1.5">{(['crf', 'bitrate'] as const).map((k) => <button key={k} type="button" className={chip(q === k)} onClick={() => setQ(k)}>{k === 'crf' ? 'Quality' : 'Bitrate'}</button>)}</div>
        {q === 'crf'
          ? <Row label="Quality (lower = better, bigger)" value={crf} min={10} max={36} step={1} shown={(v) => `CRF ${v}`} onChange={setCrf} />
          : <Pick label="Bitrate" value={bitrate} options={[['2M', '2 Mb/s'], ['5M', '5 Mb/s'], ['8M', '8 Mb/s'], ['12M', '12 Mb/s'], ['20M', '20 Mb/s'], ['40M', '40 Mb/s']]} onChange={setBitrate} />}
      </>}
      {video && format !== 'gif' && <Pick label="Frame rate" value={fps} options={[['', 'As edited'], ['24', '24 fps'], ['25', '25 fps'], ['30', '30 fps'], ['50', '50 fps'], ['60', '60 fps']]} onChange={setFps} />}
      <button type="button" disabled={busy} onClick={() => onStart({ format, res, ...(crfOk ? (q === 'crf' ? { crf } : { bitrate }) : {}), ...(fps ? { fps: Number(fps) } : {}) })}
        className="rounded-full bg-18-orange px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#E5601F] disabled:opacity-40">Export this format</button>
      <div className="border-t border-st-line pt-3 space-y-2">
        <p className="text-sm font-semibold">Project file</p>
        <p className="text-[11px] text-st-mute">The whole edit (cuts, graphics, captions, settings, markers) as one .json file to keep, share or load back. Media files stay in the project folder.</p>
        <div className="flex gap-2">
          <button type="button" onClick={onProjectSave} className="rounded-full border border-st-line px-3 py-1 text-xs font-medium hover:border-18-orange/50">Download project file</button>
          <label className="rounded-full border border-st-line px-3 py-1 text-xs font-medium cursor-pointer hover:border-18-orange/50">Load a project file…
            <input type="file" accept=".json" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { try { onProjectLoad(JSON.parse(await f.text())); } catch { onProjectLoad(null); } } }} />
          </label>
        </div>
      </div>
    </div>
  );
}
