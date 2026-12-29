// Search for Scheduled Stories: by title in Telugu, English or Tenglish (Telugu typed in English letters),
// and by date ("27 dec", "27/12", "2026-12-27", "friday").

const VOWELS: Record<string, string> = { అ: 'a', ఆ: 'a', ఇ: 'i', ఈ: 'i', ఉ: 'u', ఊ: 'u', ఋ: 'ru', ఎ: 'e', ఏ: 'e', ఐ: 'ai', ఒ: 'o', ఓ: 'o', ఔ: 'au' };
const SIGNS: Record<string, string> = { 'ా': 'a', 'ి': 'i', 'ీ': 'i', 'ు': 'u', 'ూ': 'u', 'ృ': 'ru', 'ె': 'e', 'ే': 'e', 'ై': 'ai', 'ొ': 'o', 'ో': 'o', 'ౌ': 'au' };
const CONSONANTS: Record<string, string> = {
  క: 'k', ఖ: 'k', గ: 'g', ఘ: 'g', ఙ: 'n', చ: 'ch', ఛ: 'ch', జ: 'j', ఝ: 'j', ఞ: 'n', ట: 't', ఠ: 't', డ: 'd', ఢ: 'd', ణ: 'n',
  త: 't', థ: 't', ద: 'd', ధ: 'd', న: 'n', ప: 'p', ఫ: 'p', బ: 'b', భ: 'b', మ: 'm', య: 'y', ర: 'r', ఱ: 'r', ల: 'l', ళ: 'l', వ: 'v', శ: 's', ష: 's', స: 's', హ: 'h',
};
const VIRAMA = '్', ANUSVARA = 'ం', AI_LENGTH = 'ౖ';

function toLatin(text: string) {
  const c = [...text.normalize('NFC')];
  let out = '';
  for (let i = 0; i < c.length; i++) {
    const next = c[i + 1];
    if (CONSONANTS[c[i]]) {
      out += CONSONANTS[c[i]];
      if (next === VIRAMA) i++;
      else if (SIGNS[next]) { out += SIGNS[next]; i++; } else out += 'a';
    } else if (VOWELS[c[i]]) out += VOWELS[c[i]];
    else if (c[i] === ANUSVARA) out += !CONSONANTS[next] || 'పఫబభమ'.includes(next) ? 'm' : 'n';
    else if (c[i] === '\u200c' || c[i] === '\u200d' || c[i] === AI_LENGTH) continue;
    else out += c[i];
  }
  return out;
}

// One spelling for the many ways the same sound is typed: maata / mata, thabelu / tabelu, fone / phone.
const sound = (w: string) => w
  .replace(/oo/g, 'u').replace(/ee/g, 'i').replace(/ou/g, 'au').replace(/w/g, 'v').replace(/f/g, 'p').replace(/z/g, 'j').replace(/x/g, 'ks')
  .replace(/([bcdgjkpst])h+/g, '$1').replace(/(.)\1+/g, '$1');

const split = (text: string) => toLatin(text.toLowerCase()).replace(/['’]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);

// Is `a` within `max` typing slips of `b`, or of the start of `b`?
function near(a: string, b: string, max: number) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return Math.min(...row.slice(Math.max(0, a.length - max))) <= max;
}

function inTitle(token: string, words: string[], loose: boolean) {
  const t = sound(token);
  const slips = !loose ? 0 : t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0;
  return words.some((w) => w.startsWith(t) || (t.length >= 3 && w.includes(t)) || (slips > 0 && w[0] === t[0] && near(t, w, slips)));
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

function inDate(token: string, d: Date) {
  const n = token.match(/^(\d{1,2})(st|nd|rd|th)?$/);
  if (n) return Number(n[1]) === d.getDate();
  if (/^\d{4}$/.test(token)) return Number(token) === d.getFullYear();
  return token.length >= 3 && (MONTHS[d.getMonth()].startsWith(token) || DAYS[d.getDay()].startsWith(token));
}

// 2026-12-27, 27/12, 27-12-26 (day first; month first also counts, since both are in use). Else null.
function wholeDate(token: string, d: Date): boolean | null {
  const iso = token.match(/^(\d{4})[-/.](\d{1,2})(?:[-/.](\d{1,2}))?$/);
  if (iso) return Number(iso[1]) === d.getFullYear() && Number(iso[2]) === d.getMonth() + 1 && (!iso[3] || Number(iso[3]) === d.getDate());
  const m = token.match(/^(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{2}|\d{4}))?$/);
  if (!m) return null;
  const [a, b] = [Number(m[1]), Number(m[2])];
  const [day, month] = [d.getDate(), d.getMonth() + 1];
  return ((a === day && b === month) || (b === day && a === month)) && (!m[3] || Number(m[3]) % 100 === d.getFullYear() % 100);
}

type Item = { titles: (string | undefined)[]; scheduledFor: number };

// Every word typed must match the story's titles or its scheduled date.
function matches(query: string, { titles, scheduledFor }: Item, loose: boolean) {
  const d = new Date(scheduledFor);
  const words = titles.flatMap((t) => split(t ?? '')).map(sound);
  return query.toLowerCase().trim().split(/[\s,]+/).filter(Boolean).every((part) => {
    const date = wholeDate(part, d);
    if (date !== null) return date;
    return split(part).every((token) => inDate(token, d) || inTitle(token, words, loose));
  });
}

/** The stories that match; only when none does, the ones that match with a typing slip or two. */
export function searchStories<T>(stories: T[], query: string, item: (s: T) => Item): T[] {
  const exact = stories.filter((s) => matches(query, item(s), false));
  return exact.length ? exact : stories.filter((s) => matches(query, item(s), true));
}
