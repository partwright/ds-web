// What the search matches, apart from the page: folding, the word match and the snippet. A query
// word matches a text word whole, as its start, or, from FUZZY_FROM letters, within a typo budget
// of the word's start: inflected languages change the ending, so a whole-word distance punishes
// "токенов" for "токены" as much as a typo. Distance is Damerau's, so a swap costs one edit.

/** Letters typed before a word forgives typos. */
export const FUZZY_FROM = 4;
/** Letters per forgiven edit past the first: one edit from 4 letters, two from 9. */
export const LETTERS_PER_EDIT = 4;
/** A query word shorter than this matches only whole words or their starts. */
export const INSIDE_FROM = 3;
/** Characters of context a snippet keeps before its first match. */
export const LEAD = 24;

const WORD = /[\p{L}\p{N}]+/gu;

/** What a query word scores against a text word, by how it matched. */
export const SCORE = Object.freeze({ whole: 1, start: 0.9, stem: 0.8, inside: 0.6, typo: 0.5 });

/**
 * Lower case with ё as е, one code unit per code unit, so a range in the folded text is the
 * same range in the original.
 * @param {string} text
 */
export function fold(text) {
  let out = '';
  for (const c of text) {
    const lower = c.toLowerCase();
    const one = lower.length === c.length ? lower : c;
    out += one === 'ё' ? 'е' : one;
  }
  return out;
}

/**
 * The words of a folded text with where each starts.
 * @param {string} folded
 * @returns {Array<{ word: string, at: number }>}
 */
export function words(folded) {
  return [...folded.matchAll(WORD)].map((m) => ({ word: m[0], at: m.index ?? 0 }));
}

/**
 * Optimal string alignment distance, giving up past `limit`.
 * @param {string} a
 * @param {string} b
 * @param {number} limit
 * @returns {number} the distance, or limit + 1 when it is larger
 */
export function distance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before = /** @type {number[]} */ ([]);
  let last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, before[j - 2] + 1);
      row.push(d);
      best = Math.min(best, d);
    }
    if (best > limit) return limit + 1;
    before = last;
    last = row;
  }
  return last[b.length];
}

/**
 * How well a folded query word matches a folded text word; 0 for no match.
 * @param {string} q
 * @param {string} w
 */
export function score(q, w) {
  if (w === q) return SCORE.whole;
  if (w.startsWith(q)) return SCORE.start;
  // The query ran past the word's ending: "токенов" finds "токен".
  if (q.length >= FUZZY_FROM && w.length >= FUZZY_FROM && q.startsWith(w) && q.length - w.length <= 2) return SCORE.stem;
  if (q.length >= INSIDE_FROM && w.includes(q)) return SCORE.inside;
  if (q.length < FUZZY_FROM) return 0;
  const limit = Math.floor((q.length - 1) / LETTERS_PER_EDIT);
  // Against the word's start a letter shorter, as long or longer: a typo may drop or add one.
  for (let n = q.length - 1; n <= q.length + 1; n++) {
    if (n > w.length) break;
    if (distance(q, w.slice(0, n), limit) <= limit) return SCORE.typo;
  }
  return 0;
}

/**
 * @typedef {object} Unit one line a hit can be: a paragraph, list item, row or heading
 * @property {string} text
 * @property {number} [weight] multiplies its score; a heading weighs more
 */

/**
 * @typedef {object} Hit
 * @property {number} unit its index in the units searched
 * @property {number} score
 * @property {Array<[number, number]>} ranges the matched words, in order
 */

/**
 * The units holding every query word, best first, then in reading order.
 * @param {Unit[]} units
 * @param {string} query
 * @returns {Hit[]}
 */
export function search(units, query) {
  const terms = words(fold(query)).map((t) => t.word);
  if (!terms.length || terms.join('').length < 2) return [];
  /** @type {Array<Map<string, number>>} scores already worked out, per term */
  const seen = terms.map(() => new Map());
  /** @type {Hit[]} */
  const hits = [];
  units.forEach((unit, i) => {
    const found = words(fold(unit.text));
    let total = 0;
    /** @type {Array<[number, number]>} */
    const ranges = [];
    for (const [k, term] of terms.entries()) {
      let best = 0;
      for (const { word, at } of found) {
        let s = seen[k].get(word);
        if (s === undefined) seen[k].set(word, (s = score(term, word)));
        if (!s) continue;
        best = Math.max(best, s);
        ranges.push([at, at + word.length]);
      }
      if (!best) return;
      total += best;
    }
    ranges.sort((a, b) => a[0] - b[0]);
    hits.push({ unit: i, score: total * (unit.weight ?? 1), ranges });
  });
  return hits.sort((a, b) => b.score - a.score || a.unit - b.unit);
}

/**
 * One line around the first match: the text from a word start LEAD characters before it, the
 * matched words marked. The line's end is the stylesheet's to cut.
 * @param {string} text
 * @param {Array<[number, number]>} ranges
 * @returns {Array<{ text: string, mark: boolean }>}
 */
export function snippet(text, ranges) {
  const first = ranges[0]?.[0] ?? 0;
  let start = Math.max(0, first - LEAD);
  if (start > 0) {
    const space = text.indexOf(' ', start);
    start = space >= 0 && space < first ? space + 1 : first;
  }
  /** @type {Array<{ text: string, mark: boolean }>} */
  const parts = start > 0 ? [{ text: '…', mark: false }] : [];
  let at = start;
  for (const [from, to] of ranges) {
    if (to <= at) continue;
    if (from > at) parts.push({ text: text.slice(at, from), mark: false });
    parts.push({ text: text.slice(Math.max(from, at), to), mark: true });
    at = to;
  }
  parts.push({ text: text.slice(at), mark: false });
  return parts.filter((p) => p.text);
}
