import { describe, expect, it } from 'vitest';
import { searchStories } from '../src/lib/studio/story-search';

const at = (d: string) => new Date(`${d}T18:00:00`).getTime();
const stories: [string, string, number][] = [
  ['చింటూ సగం మాట', "Chintu's Half-Heard Words", at('2027-01-08')],
  ['చింటూ గోడంత ఫోన్', "Chintu's Giant Phone", at('2027-01-07')],
  ['చింటూ చెత్తకొండ', "Chintu's Trash Mountain", at('2027-01-04')],
  ['చుక్క చుక్క విలువ', 'Every Drop Counts', at('2026-12-31')],
  ['తర్వాత చేద్దాం!', "We'll Do It Later!", at('2026-12-30')],
  ['కోపం మబ్బు', 'The Angry Cloud', at('2026-12-29')],
  ['నెమ్మది తాబేలు', 'Slow Tabelu', at('2026-12-28')],
  ['నీడ చెప్పిన నిజం', 'The Shadow of the Extra Coins', at('2026-12-27')],
];
const find = (q: string) => searchStories(stories, q, ([te, en, t]) => ({ titles: [te, en], scheduledFor: t })).map((s) => s[1]);

describe('story search', () => {
  it.each([
    ['sagam maata', "Chintu's Half-Heard Words"], ['chintu sagam mata', "Chintu's Half-Heard Words"], ['godantha fone', "Chintu's Giant Phone"],
    ['chetha konda', "Chintu's Trash Mountain"], ['chukka viluva', 'Every Drop Counts'], ['tarvatha cheddam', "We'll Do It Later!"],
    ['kopam mabbu', 'The Angry Cloud'], ['nemmadi thabelu', 'Slow Tabelu'], ['needa cheppina nijam', 'The Shadow of the Extra Coins'],
  ])('Tenglish: %s', (q, en) => expect(find(q)).toContain(en));
  it('Tenglish of one title does not list the others', () => {
    expect(find('kopam mabbu')).toHaveLength(1);
    expect(find('nemmadi thabelu')).toHaveLength(1);
    expect(find('sagam maata')).toHaveLength(1);
  });
  it('English and Telugu', () => {
    expect(find('angry')).toEqual(['The Angry Cloud']);
    expect(find('మబ్బు')).toEqual(['The Angry Cloud']);
    expect(find('chintus')).toHaveLength(3);
  });
  it.each(['29 dec', 'Dec 29', '29th december', '29/12', '12/29', '29-12-2026', '2026-12-29', '29 dec 2026'])('date: %s', (q) => expect(find(q)).toEqual(['The Angry Cloud']));
  it('month, weekday, and a date with a title', () => {
    expect(find('jan')).toHaveLength(3);
    expect(find('2026-12')).toHaveLength(5);
    expect(find('friday')).toEqual(["Chintu's Half-Heard Words"]);
    expect(find('chintu 7 jan')).toEqual(["Chintu's Giant Phone"]);
  });
  it('a typing slip still finds it', () => expect(find('chetakomda')).toEqual(["Chintu's Trash Mountain"]));
  it('nothing typed shows everything, nonsense shows nothing', () => {
    expect(find('  ')).toHaveLength(stories.length);
    expect(find('xyzqwk')).toHaveLength(0);
  });
});
