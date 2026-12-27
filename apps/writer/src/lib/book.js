// Book engine: settings, A5 pagination, the page-flip preview and exports.
import { PageFlip } from 'page-flip';

export const FONTS = [
  'Times New Roman', 'Georgia', 'EB Garamond', 'Libre Baskerville', 'Lora', 'Merriweather',
  'Crimson Text', 'Palatino Linotype', 'Noto Serif', 'Tiro Telugu', 'Arial', 'Verdana', 'Courier New',
];
// Fallbacks so translated text in Indian scripts still renders in a book face.
// Google serves these by unicode-range, so only scripts actually used download.
const INDIC = '"Noto Serif Telugu", "Noto Serif Devanagari", "Noto Serif Tamil", "Noto Serif Kannada", "Noto Serif Malayalam", "Noto Serif Bengali", "Noto Serif Gujarati", "Noto Sans Gurmukhi", "Noto Serif Oriya", "Noto Nastaliq Urdu", "Nirmala UI", serif';
export const fontStack = f => `"${f}", ${INDIC}`;
export const FONT_CSS = 'https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,600;1,400&family=Merriweather:ital,wght@0,400;0,700;1,400&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=Noto+Serif:ital,wght@0,400;0,700;1,400&family=Tiro+Telugu:ital@0;1&family=Noto+Serif+Telugu:wght@400;600&family=Noto+Serif+Devanagari:wght@400;600&family=Noto+Serif+Tamil:wght@400;600&family=Noto+Serif+Kannada:wght@400;600&family=Noto+Serif+Malayalam:wght@400;600&family=Noto+Serif+Bengali:wght@400;600&family=Noto+Serif+Gujarati:wght@400;600&family=Noto+Sans+Gurmukhi:wght@400;600&family=Noto+Serif+Oriya:wght@400;600&display=swap';

export const DEFAULTS = {
  font: 'Times New Roman', size: 11, lineHeight: 1.5, paraSpacing: 6,
  header: { show: true, opacity: 0.55, size: 8.5 },
  // from: "<chapterId>:0" — the chapter or empty page numbering begins on ('' = first one after the cover)
  pageNumbers: { show: true, position: 'footer', align: 'center', format: 'n', size: 9, start: 1, from: '' },
  translate: { on: false, from: 'en', to: 'te' },
};
export function withDefaults(s = {}) {
  const out = { ...DEFAULTS, ...s };
  for (const k of ['header', 'pageNumbers', 'translate']) out[k] = { ...DEFAULTS[k], ...(s[k] || {}) };
  return out;
}

export function applyVars(el, s) {
  el.classList.add('book-vars');
  el.style.setProperty('--bf', fontStack(s.font));
  el.style.setProperty('--bs', s.size + 'pt');
  el.style.setProperty('--lh', s.lineHeight);
  el.style.setProperty('--ps', s.paraSpacing + 'pt');
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const PAGE_W = 559, PAGE_H = 794;
export const A4_W = 794, A4_H = 1123; // A4 manuscript pages, same 96 dpi

// ---------- pagination ----------
const textNodes = el => {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), a = [];
  while (w.nextNode()) a.push(w.currentNode);
  return a;
};
const countWords = el => textNodes(el).reduce((n, t) => n + (t.data.match(/\S+/g) || []).length, 0);

// Copy of `el` keeping only words [from, to), formatting intact.
function sliceWords(el, from, to) {
  const c = el.cloneNode(true);
  let i = 0;
  for (const t of textNodes(c)) {
    let out = '';
    for (const p of t.data.split(/(\S+)/)) {
      if (!p) continue;
      if (/\S/.test(p)) { if (i >= from && i < to) out += p; i++; }
      else if ((i > from && i < to) || (i === 0 && from === 0)) out += p;
    }
    t.data = out;
  }
  return c;
}

function blocksOf(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = (html || '').replace(/&nbsp;| /g, ' ');
  return [...tpl.content.childNodes].flatMap(n => {
    if (n.nodeType === 1) return [n];
    if (n.nodeType === 3 && n.data.trim()) { const p = document.createElement('p'); p.textContent = n.data; return [p]; }
    return [];
  });
}

const over = body => body.scrollHeight > body.clientHeight + 1;

// Fit as much of `b` as possible into what's left of `body`. → [head|null, tail|null]
function split(b, body) {
  if (b.tagName === 'UL' || b.tagName === 'OL') {
    const items = [...b.children], shell = b.cloneNode(false);
    body.append(shell);
    let n = 0;
    for (const li of items) { shell.append(li.cloneNode(true)); if (over(body)) break; n++; }
    shell.remove();
    if (!n) return [null, b];
    const head = b.cloneNode(false), tail = b.cloneNode(false);
    items.forEach((li, i) => (i < n ? head : tail).append(li));
    if (b.tagName === 'OL') tail.start = (b.start || 1) + n;
    return [head, tail.children.length ? tail : null];
  }
  if (/^H\d$/.test(b.tagName)) return [null, b];
  const total = countWords(b);
  if (total < 2) return [null, b];
  let lo = 0, hi = total - 1; // most words that still fit (always leave at least one for the next page)
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1, t = sliceWords(b, 0, mid);
    body.append(t); const ok = !over(body); t.remove();
    if (ok) lo = mid; else hi = mid - 1;
  }
  if (!lo) return [null, b];
  const head = sliceWords(b, 0, lo);
  head.classList.add('split-head');
  return [head, sliceWords(b, lo, total)];
}

async function imagesReady(chapters) {
  const srcs = new Set();
  for (const c of chapters) for (const m of (c.html || '').matchAll(/<img[^>]+src="([^"]+)"/g)) srcs.add(m[1].replace(/&amp;/g, '&'));
  await Promise.all([...srcs].map(src => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); }));
}

// An uploaded cover (front: coverMode/coverImg, back: backMode/backImg) fills the
// whole page in place of the written one. Until an image is picked the written one shows.
const coverImg = (s, side) => (s[side + 'Mode'] === 'image' && s[side + 'Img'] ? `<img class="bp-coverimg" src="${esc(s[side + 'Img'])}" alt="">` : '');

// Back cover text, shrunk just enough to fit when it is longer than the page.
function backCover(s) {
  const wrap = zoom => `<div class="bp-back"><div class="bp-fit"${zoom < 1 ? ` style="zoom:${zoom}"` : ''}>${s.backHtml || ''}</div></div>`;
  let zoom = 1;
  for (; zoom > 0.4; zoom = +(zoom - 0.02).toFixed(2)) {
    host.innerHTML = `<div class="bp-inner">${wrap(zoom)}</div>`;
    if (!over(host.querySelector('.bp-back'))) break;
  }
  host.innerHTML = '';
  return `${wrap(zoom)}${s.author ? `<div class="bp-author">${esc(s.author)}</div>` : ''}`;
}

let host;
// chapters: [{ id, kind, title, html }] in reading order (html already translated if needed).
// → { pages: [{ kind, first, chapter, html }], starts: { chapterId: pageIndex } }
// ponytail: re-lays out the whole book on every change; cache per chapter if long books feel slow.
// opts.manuscript: plain A4 pages for the downloads (no cover, no back cover).
export async function paginate(title, tagline, chapters, s, opts = {}) {
  const ms = !!opts.manuscript;
  await imagesReady(chapters);
  if (!host) {
    host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:absolute;left:-20000px;top:0;visibility:hidden;pointer-events:none';
    document.body.append(host);
  }
  applyVars(host, s);
  const pages = ms ? [] : [{ kind: 'title', html: coverImg(s, 'cover') || `<div class="bp-cover"><h1>${esc(title)}</h1>${tagline ? `<div class="bp-tag">${tagline}</div>` : ''}</div>${s.author ? `<div class="bp-author">${esc(s.author)}</div>` : ''}` }];
  const starts = {};
  const newBody = () => {
    host.innerHTML = `<div class="bp-inner${ms ? ' ms measure' : ''}"><div class="bp-body"></div></div>`;
    return host.querySelector('.bp-body');
  };
  for (const ch of chapters) {
    starts[ch.id] = pages.length;
    if (ch.kind === 'blank') { pages.push({ kind: 'blank', html: '', id: ch.id, k: 0 }); continue; }
    let body = newBody(), first = true, k = 0;
    if (ch.title) body.insertAdjacentHTML('beforeend', `<h1 class="bp-chtitle">${esc(ch.title)}</h1>`);
    const flush = () => { pages.push({ kind: 'text', first, chapter: ch.title, html: body.innerHTML, id: ch.id, k: k++ }); first = false; body = newBody(); };
    const queue = blocksOf(ch.html);
    while (queue.length) {
      const b = queue.shift();
      body.append(b);
      if (!over(body)) continue;
      b.remove();
      const [head, tail] = split(b, body);
      if (head) { body.append(head); flush(); if (tail) queue.unshift(tail); }
      else if (body.childNodes.length) { flush(); queue.unshift(b); }
      else { body.append(b); flush(); } // taller than a whole page: it gets clipped
    }
    if (first || body.childNodes.length) flush();
  }
  host.innerHTML = '';
  if (ms) return { pages, starts };
  // Back cover. It must land on a left-hand page on its own (an even page
  // count), so pad with an empty page first when needed — as printed books do.
  if (pages.length % 2 === 0) pages.push({ kind: 'blank', html: '' });
  pages.push({ kind: 'back', html: coverImg(s, 'back') || backCover(s) });
  return { pages, starts };
}

const NUM_FORMATS = { n: n => `${n}`, dash: n => `– ${n} –`, page: n => `Page ${n}` };
export const NUM_FORMAT_LABELS = { n: '12', dash: '– 12 –', page: 'Page 12' };

// Index of the page that carries the starting number (pages before it are unnumbered).
// A manuscript has no title page, so its numbering can start on page 0.
export function numberStart(pages, s, ms = false) {
  const id = (s.pageNumbers.from || '').split(':')[0]; // older saves may name a page inside a chapter
  const i = pages.findIndex(p => p.id === id && p.k === 0);
  return ms ? Math.max(0, i) : i > 0 ? i : 1;
}

// Full inner HTML for page i, including running header and page number.
export function pageHtml(p, i, s, from = 1) {
  const pn = s.pageNumbers, hd = s.header;
  const showNum = pn.show && p.kind === 'text' && i >= from;
  const showHead = hd.show && p.kind === 'text' && !p.first && p.chapter;
  const recto = i % 2 === 0; // page 0 (title) is a right-hand page
  const align = pn.align === 'outer' ? (recto ? 'right' : 'left') : pn.align;
  const zone = top => {
    const cols = { left: '', center: '', right: '' };
    if (top && showHead) cols.center += `<span style="opacity:${hd.opacity};font-size:${hd.size}pt">${esc(p.chapter)}</span>`;
    if (showNum && (pn.position === 'header') === top)
      cols[align] += `<span style="font-size:${pn.size}pt">${(NUM_FORMATS[pn.format] || NUM_FORMATS.n)(i - from + (+pn.start || 1))}</span>`;
    if (!cols.left && !cols.center && !cols.right) return '';
    return `<div class="bp-zone ${top ? 'top' : 'bottom'}"><span>${cols.left}</span><span>${cols.center}</span><span>${cols.right}</span></div>`;
  };
  return `${zone(true)}${p.kind === 'title' || p.kind === 'back' ? p.html : `<div class="bp-body">${p.html}</div>`}${zone(false)}`;
}

// ---------- page-flip preview ----------
export class BookView {
  constructor(stage, onFlip) {
    this.stage = stage; this.onFlip = onFlip; this.pages = []; this.s = DEFAULTS; this.flip = null; this.at = 0;
    let t;
    this.ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => this.draw(), 150); });
    this.ro.observe(stage);
    // Mouse wheel / trackpad turns pages: down = next, up = previous. Small
    // trackpad deltas add up until they make one notch, and one turn at a time.
    let sum = 0, until = 0, last = 0;
    stage.addEventListener('wheel', e => {
      if (!this.flip || e.ctrlKey) return; // ctrl+wheel stays browser zoom
      e.preventDefault();
      const now = performance.now();
      if (now - last > 300) sum = 0; // a fresh gesture
      last = now;
      if (now < until) return;
      sum += Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(sum) < 40) return;
      if (sum > 0) this.next(); else this.prev();
      sum = 0; until = now + 450;
    }, { passive: false });
    // Tap turns pages on touch screens. PageFlip only sees a tap held for 250 ms
    // or more (and swallows the click), so quick taps are handled here; its own
    // swipes and long presses stay as they are. Same zones as its mouse clicks:
    // left half of a spread / left 40% of a single page = back, the rest = next.
    let tap = null;
    stage.addEventListener('touchstart', e => {
      const t = e.touches[0];
      tap = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, at: Date.now() } : null;
    }, { passive: true });
    stage.addEventListener('touchcancel', () => { tap = null; });
    stage.addEventListener('touchend', e => {
      const from = tap, t = e.changedTouches[0];
      tap = null;
      if (!from || !this.flip || Date.now() - from.at >= 250 || Math.hypot(t.clientX - from.x, t.clientY - from.y) > 15) return;
      const r = stage.querySelector('.flipwrap').getBoundingClientRect();
      const back = this.flip.getOrientation() === 'landscape' ? 0.5 : 0.4;
      if (t.clientX < r.left + r.width * back) this.prev(); else this.next();
    });
  }
  // Stop listening to resizes and remove the page-flip instance (it watches the window).
  destroy() { this.ro.disconnect(); this.flip?.destroy(); this.flip = null; this.pages = []; }
  // ms: show A4 manuscript pages (from paginate(..., { manuscript: true })) instead of the A5 book
  show(pages, s, at = this.flip ? this.flip.getCurrentPageIndex() : this.at, ms = false) {
    this.pages = pages; this.s = s; this.ms = ms;
    this.draw(Math.max(0, Math.min(at, pages.length - 1)));
  }
  draw(at = this.flip ? this.flip.getCurrentPageIndex() : this.at) {
    const { stage, pages, s, ms } = this;
    const PW = ms ? A4_W : PAGE_W, PH = ms ? A4_H : PAGE_H;
    if (!pages.length || !stage.isConnected) return;
    const W = stage.clientWidth - 24, H = stage.clientHeight - 24;
    if (W < 50 || H < 50) return;
    const two = Math.min(W / (2 * PW), H / PH), one = Math.min(W / PW, H / PH);
    const spread = two >= (ms ? 0.3 : 0.42); // two pages side by side, else one page (phones)
    const scale = spread ? two : one;
    this.at = at;
    if (this.flip) { this.flip.destroy(); this.flip = null; }
    // PageFlip sizes itself from its parent's width, so give it a parent exactly
    // one page (or one spread) wide — otherwise it grows past the stage on phones.
    const wrap = document.createElement('div');
    wrap.className = 'flipwrap';
    wrap.style.width = Math.floor(PW * scale) * (spread ? 2 : 1) + 'px';
    const book = document.createElement('div');
    book.className = 'flipbook';
    wrap.append(book);
    stage.querySelector('.flipwrap')?.remove();
    stage.append(wrap);
    const from = numberStart(pages, s, ms);
    const nodes = pages.map((p, i) => {
      const page = document.createElement('div');
      page.className = ms ? 'page ms' : 'page';
      page.dataset.density = p.kind === 'title' || p.kind === 'back' ? 'hard' : 'soft';
      const inner = document.createElement('div');
      inner.className = ms ? 'bp-inner ms' : 'bp-inner';
      inner.style.transform = `scale(${scale})`;
      inner.style.transformOrigin = '0 0';
      inner.innerHTML = pageHtml(p, i, s, from);
      applyVars(inner, s);
      page.append(inner);
      return page;
    });
    this.flip = new PageFlip(book, {
      width: Math.floor(PW * scale), height: Math.floor(PH * scale), size: 'fixed',
      showCover: !ms, usePortrait: true, maxShadowOpacity: 0.35, flippingTime: 700,
      mobileScrollSupport: false, startPage: this.at,
    });
    this.flip.loadFromHTML(nodes);
    // `this.at` still holds the page we are leaving while the animation starts.
    // Buttons/clicks animate via 'flipping'; a mouse drag or swipe goes through
    // 'user_fold' (sometimes then 'flipping'). Sound once per turn, at its start.
    let turning = false;
    const cover = i => !ms && (i === 0 || i === pages.length - 1); // front or back cover
    this.flip.on('changeState', e => {
      if ((e.data === 'flipping' || e.data === 'user_fold') && !turning) { turning = true; this.sound?.(cover(this.at) ? 'open' : 'turn'); }
      if (e.data === 'read') turning = false;
    });
    this.flip.on('flip', e => {
      const from = this.at;
      this.at = e.data;
      if (cover(e.data) && !cover(from)) this.sound?.('close');
      this.onFlip?.(e.data, pages.length);
    });
    this.onFlip?.(this.at, pages.length);
  }
  next() { this.flip?.flipNext(); }
  prev() { this.flip?.flipPrev(); }
  go(i) { if (this.flip) { this.flip.turnToPage(Math.max(0, Math.min(i, this.pages.length - 1))); this.at = this.flip.getCurrentPageIndex(); this.onFlip?.(this.at, this.pages.length); } }
}

// ---------- exports ----------
const fileName = (title, ext) => (title || 'book').replace(/[\\/:*?"<>|]+/g, '').trim() + '.' + ext;
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// PDF: print A4 manuscript pages (from paginate(..., { manuscript: true }));
// the browser's "Save as PDF" keeps text selectable and Indian scripts shaped
// correctly (a canvas-based PDF would not). No running headers, page numbers kept.
export function exportPdf(title, pages, s) {
  s = { ...s, header: { ...s.header, show: false } };
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.append(frame);
  const d = frame.contentDocument;
  d.open();
  d.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
    <link rel="stylesheet" href="${new URL('/book.css', location.origin)}"><link rel="stylesheet" href="${FONT_CSS}">
    <style>@page { size: A4; margin: 0 } html, body { margin: 0 } .bp-inner { break-after: page; -webkit-print-color-adjust: exact; print-color-adjust: exact; }</style>
    </head><body></body></html>`);
  d.close();
  applyVars(d.body, s);
  const from = numberStart(pages, s, true);
  d.body.innerHTML = pages.map((p, i) => `<div class="bp-inner ms">${pageHtml(p, i, s, from)}</div>`).join('');
  const go = async () => {
    await d.fonts?.ready;
    await Promise.all([...d.images].map(i => i.decode().catch(() => {})));
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => frame.remove(), 60000);
  };
  // stylesheets need a moment to arrive before fonts can be resolved
  setTimeout(go, 600);
}

// DOC: Word-flavoured HTML as an A4 manuscript: chapters on new pages, empty
// pages kept, the book's font / size / spacing / indents, page numbers in the
// footer or header. No cover, back cover or running headers.
export function exportDoc(title, tagline, chapters, s) {
  const pn = s.pageNumbers;
  const startAt = Math.max(0, chapters.findIndex(c => c.id === (pn.from || '').split(':')[0]));
  // Word reads line-height only as a percentage; the editor saves 1.75 etc.
  const pct = h => `${Math.round(parseFloat(h) * 100)}%`;
  const wordHtml = h => (h || '').replace(/&nbsp;| /g, ' ').replace(/line-height:\s*([\d.]+)\s*(;|")/g, (_, v, e) => `line-height:${pct(v)}${e}`);
  const BREAK = '<br clear="all" style="mso-special-character:line-break;page-break-before:always">';
  // Word only numbers a whole section, so the pages before the chosen start get their own (unnumbered) section
  const part = list => list.map((c, j) => (j ? BREAK : '') + (c.kind === 'blank'
    ? '<p>&nbsp;</p>'
    : `${c.title ? `<h1 style="text-align:center;font-size:${(s.size * 1.9).toFixed(1)}pt;font-weight:bold;line-height:125%;margin:42pt 0 27pt">${esc(c.title)}</h1>` : ''}${wordHtml(c.html)}`)).join('');
  const fmt = { n: ['', ''], dash: ['– ', ' –'], page: ['Page ', ''] }[pn.format] || ['', ''];
  const align = pn.align === 'outer' ? 'right' : pn.align;
  const field = `<p class="MsoFooter" style="text-align:${align};font-size:${pn.size}pt">${fmt[0]}<!--[if supportFields]><span style="mso-element:field-begin"></span> PAGE <span style="mso-element:field-separator"></span><![endif]-->1<!--[if supportFields]><span style="mso-element:field-end"></span><![endif]-->${fmt[1]}</p>`;
  const where = pn.position === 'header' ? 'header' : 'footer';
  const numbered = pn.show;
  const pre = chapters.slice(0, startAt), rest = chapters.slice(startAt);
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
@page S0 { size: 210mm 297mm; margin: 25.4mm; mso-header-margin: 12.7mm; mso-footer-margin: 12.7mm; }
@page S1 { size: 210mm 297mm; margin: 25.4mm; mso-header-margin: 12.7mm; mso-footer-margin: 12.7mm;${numbered ? ` mso-${where}: n1; mso-page-numbers: ${+pn.start || 1};` : ''} }
div.S0 { page: S0; } div.S1 { page: S1; }
body { font-family: ${fontStack(s.font)}; font-size: ${s.size}pt; line-height: ${pct(s.lineHeight)}; }
p { margin: 0 0 ${s.paraSpacing}pt; text-align: justify; line-height: ${pct(s.lineHeight)}; } img { max-width: 100%; }
h1, h2, h3 { font-family: ${fontStack(s.font)}; color: #000; text-align: left; line-height: 125%; }
p.MsoFooter, p.MsoHeader { margin: 0; line-height: 100%; }
/* the footer's source sits in the body; push it off the page so it only shows as the footer */
table.hf { margin: 0 0 0 900in; width: 1px; height: 1px; overflow: hidden; }
</style></head>
<body>${pre.length ? `<div class="S0">${part(pre)}</div><br clear="all" style="page-break-before:always;mso-break-type:section-break">` : ''}<div class="S1">${part(rest)}</div>${numbered ? `<table class="hf"><tr><td><div style="mso-element:${where}" id="n1">${field}</div></td></tr></table>` : ''}</body></html>`;
  download(new Blob(['\uFEFF', html], { type: 'application/msword' }), fileName(title, 'doc'));
}

// DOCX: built natively with the `docx` library as an A4 manuscript — one
// section per chapter, page numbers per the book's settings, no cover, back
// cover or running headers.
export async function exportDocx(title, tagline, chapters, s) {
  const D = await import('docx');
  const mm = D.convertMillimetersToTwip;
  const font = s.font, half = pt => Math.round(pt * 2);
  const ALIGN = { left: D.AlignmentType.LEFT, center: D.AlignmentType.CENTER, right: D.AlignmentType.RIGHT, justify: D.AlignmentType.JUSTIFIED };
  const grey = o => { const v = Math.round(255 - o * (255 - 22)).toString(16).padStart(2, '0'); return v + v + v; };
  const hex = c => {
    if (!c) return undefined;
    if (c.startsWith('#')) return c.length === 4 ? [...c.slice(1)].map(x => x + x).join('') : c.slice(1, 7);
    const m = c.match(/\d+/g); return m ? m.slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('') : undefined;
  };
  const bytes = async src => new Uint8Array(await (await fetch(src)).arrayBuffer());
  let listInstance = 0;

  async function runs(node, f = {}) {
    const out = [];
    for (const n of node.childNodes) {
      if (n.nodeType === 3) { if (n.data) out.push(new D.TextRun({ text: n.data.replace(/ /g, ' '), ...f })); continue; }
      if (n.nodeType !== 1) continue;
      const t = n.tagName, st = n.style, g = { ...f };
      if (t === 'BR') { out.push(new D.TextRun({ break: 1 })); continue; }
      if (t === 'IMG') {
        try {
          const w = Math.min(n.naturalWidth || 400, 400), h = Math.round(w * ((n.naturalHeight || 300) / (n.naturalWidth || 400)));
          out.push(new D.ImageRun({ type: /png/.test(n.src.slice(0, 30)) ? 'png' : 'jpg', data: await bytes(n.src), transformation: { width: w, height: h } }));
        } catch {}
        continue;
      }
      if (t === 'STRONG' || t === 'B') g.bold = true;
      if (t === 'EM' || t === 'I') g.italics = true;
      if (t === 'U') g.underline = {};
      if (t === 'S' || t === 'STRIKE') g.strike = true;
      if (t === 'SUB') g.subScript = true;
      if (t === 'SUP') g.superScript = true;
      if (st.fontFamily) g.font = st.fontFamily.split(',')[0].replace(/["']/g, '').trim();
      if (st.fontSize) g.size = half(parseFloat(st.fontSize) * (st.fontSize.endsWith('px') ? 0.75 : 1));
      if (st.color) g.color = hex(st.color);
      if (st.backgroundColor) g.shading = { type: D.ShadingType.CLEAR, fill: hex(st.backgroundColor), color: 'auto' };
      out.push(...await runs(n, g));
    }
    return out;
  }
  // ruler indents are saved in cm (1 cm = 567 twips); a negative first line is a hanging indent
  const cmTwip = v => (v && v.endsWith('cm') ? Math.round(parseFloat(v) * 567) : 0);
  const indentOf = st => {
    const left = cmTwip(st?.marginLeft), right = cmTwip(st?.marginRight), first = cmTwip(st?.textIndent);
    if (!left && !right && !first) return {};
    return { indent: { left, right, ...(first < 0 ? { hanging: -first } : { firstLine: first }) } };
  };
  const paraOpts = el => ({
    alignment: ALIGN[el.style?.textAlign] || D.AlignmentType.JUSTIFIED,
    spacing: { line: Math.round((parseFloat(el.style?.lineHeight) || s.lineHeight) * 240), after: Math.round(s.paraSpacing * 20) },
    ...indentOf(el.style),
  });
  async function blocks(html) {
    const out = [];
    const tpl = document.createElement('template');
    tpl.innerHTML = html || '';
    // images need natural sizes
    await Promise.all([...tpl.content.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    for (const el of tpl.content.childNodes) {
      if (el.nodeType === 3) { if (el.data.trim()) out.push(new D.Paragraph({ children: [new D.TextRun(el.data)], ...paraOpts({}) })); continue; }
      if (el.nodeType !== 1) continue;
      const t = el.tagName;
      if (/^H[1-6]$/.test(t)) {
        const em = { 1: 1.7, 2: 1.35, 3: 1.15 }[t[1]] || 1;
        out.push(new D.Paragraph({ heading: D.HeadingLevel['HEADING_' + t[1]], ...paraOpts(el), alignment: ALIGN[el.style.textAlign] || D.AlignmentType.LEFT,
          spacing: { before: Math.round(s.size * em * 0.9 * 20), after: Math.round(s.size * em * 0.45 * 20), line: 300 },
          children: await runs(el, { bold: true, color: '000000', font, size: half(s.size * em) }) }));
      } else if (t === 'UL' || t === 'OL') {
        const inst = ++listInstance;
        for (const li of el.children) out.push(new D.Paragraph({
          ...paraOpts(li), alignment: ALIGN[li.style.textAlign] || D.AlignmentType.LEFT,
          ...(t === 'UL' ? { bullet: { level: 0 } } : { numbering: { reference: 'num', level: 0, instance: inst } }),
          children: await runs(li),
        }));
      } else {
        out.push(new D.Paragraph({ ...paraOpts(el), children: await runs(el) }));
      }
    }
    return out;
  }

  const pn = s.pageNumbers, hd = s.header;
  const numFmt = { n: [], dash: ['– ', ' –'], page: ['Page ', ''] }[pn.format] || [];
  const numRun = () => [
    ...(numFmt[0] ? [new D.TextRun({ text: numFmt[0], size: half(pn.size), font })] : []),
    new D.TextRun({ children: [D.PageNumber.CURRENT], size: half(pn.size), font }),
    ...(numFmt[1] ? [new D.TextRun({ text: numFmt[1], size: half(pn.size), font })] : []),
  ];
  // Odd pages are right-hand pages in Word; `outer` flips between them.
  const numAlign = odd => ALIGN[pn.align === 'outer' ? (odd ? 'right' : 'left') : pn.align];
  const zone = (Kind, withTitle, withNum, odd, chapter) => {
    const kids = [];
    if (withTitle) kids.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.TextRun({ text: chapter, size: half(hd.size), color: grey(hd.opacity), font })] }));
    if (withNum) kids.push(new D.Paragraph({ alignment: numAlign(odd), children: numRun() }));
    return new Kind({ children: kids.length ? kids : [new D.Paragraph('')] });
  };
  const pageBase = { size: { width: mm(210), height: mm(297) }, margin: { top: mm(25.4), bottom: mm(25.4), left: mm(25.4), right: mm(25.4), header: mm(12.7), footer: mm(12.7) } };
  const tagTpl = document.createElement('template');
  tagTpl.innerHTML = tagline || '';

  const sections = [];
  // numbering starts at the chosen chapter / empty page (its own section)
  const fromId = pn.from.split(':')[0];
  const startAt = Math.max(0, chapters.findIndex(c => c.id === fromId));
  for (const [ci, c] of chapters.entries()) {
    const numbered = ci >= startAt;
    const inHead = numbered && pn.show && pn.position === 'header', inFoot = numbered && pn.show && pn.position === 'footer';
    const page = ci === startAt ? { ...pageBase, pageNumbers: { start: +pn.start || 1 } } : pageBase;
    const bands = {
      headers: { default: zone(D.Header, false, inHead, true), even: zone(D.Header, false, inHead, false) },
      footers: { default: zone(D.Footer, false, inFoot, true), even: zone(D.Footer, false, inFoot, false) },
    };
    if (c.kind === 'blank') { sections.push({ properties: { page }, ...bands, children: [new D.Paragraph('')] }); continue; }
    sections.push({
      properties: { page }, ...bands,
      children: [
        ...(c.title ? [new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { before: 840, after: 540 }, children: [new D.TextRun({ text: c.title, size: half(s.size * 1.9), font, bold: true })] })] : []),
        ...await blocks(c.html),
      ],
    });
  }
  if (!sections.length) sections.push({ properties: { page: pageBase }, children: [new D.Paragraph('')] });

  const doc = new D.Document({
    title, creator: s.author || undefined, description: tagTpl.content.textContent.trim() || undefined,
    // left/right page numbers only when they alternate; otherwise Word adds blank pages to keep odd numbers on the right
    evenAndOddHeaderAndFooters: pn.align === 'outer',
    styles: { default: { document: { run: { font, size: half(s.size) } } } },
    numbering: { config: [{ reference: 'num', levels: [{ level: 0, format: D.LevelFormat.DECIMAL, text: '%1.', alignment: D.AlignmentType.START }] }] },
    sections,
  });
  download(await D.Packer.toBlob(doc), fileName(title, 'docx'));
}
