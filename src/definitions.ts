import type { Entry } from './logic.ts';

// A stored definition is plain text, "~text" when it was written for this app, or "=KIND base" for an inflection.
// "=KIND base|text" adds the meaning to show when the base word's own definition is for another part of speech.
const KINDS: Record<string, [label: string, tag: string]> = {
  s: ['Plural of', 'plural'],
  v: ['Third-person form of', 'verb form'],
  p: ['Past tense of', 'past tense'],
  g: ['Present participle of', '-ing form'],
  c: ['Comparative of', 'comparative'],
  t: ['Superlative of', 'superlative'],
  a: ['Another spelling of', 'another spelling'],
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Turns the stored form into what the app shows. `d` goes with the word. `h` stands alone, so it hides the word. */
export function describe(w: string, get: (word: string) => string | undefined): Entry {
  let raw = get(w) ?? '';
  let label = '';
  let tag = '';
  for (let depth = 0; raw.startsWith('='); depth++) {
    const [base, given] = raw.slice(3).split('|');
    const [text, short] = KINDS[raw[1]];
    if (depth === 0) { label = `${text} ${base.toUpperCase()}`; tag = ` (${short})`; }
    raw = given ?? (depth < 3 && base !== w ? get(base) ?? '' : '');
  }
  const own = raw.startsWith('~');
  const text = cap(own ? raw.slice(1) : raw);
  const out: Entry = { w, d: label ? (text ? `${label}: ${text}` : label) : text };
  const hint = text ? text.replace(new RegExp(`\\b${w}\\b`, 'gi'), '___') + tag : '';
  if (hint !== out.d) out.h = hint;
  if (own) out.own = true;
  return out;
}
