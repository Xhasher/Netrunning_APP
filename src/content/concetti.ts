// Le analogie dei concetti dentro le lezioni: per ogni campagna, l'immagine "in parole povere"
// compare subito dopo il paragrafo della prima lezione che nomina il concetto. Al massimo due
// per lezione, perché una lezione resti leggibile: le altre aspettano la lezione successiva che
// nomina quel concetto. Si aggiunge solo testo, quindi i passi delle missioni non cambiano.

import type { Chapter } from '../game/types';
import { GLOSSARY } from './glossary';
import { ANALOGIE_CONCETTI, CONCEPT_FORMS } from './analogie-concetti';

export const MAX_PER_LESSON = 2;

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Come si riconosce ogni concetto nel testo: le forme del glossario o una regola apposta. */
export const CONCEPT_RE: Record<string, RegExp> = Object.fromEntries(
  Object.keys(ANALOGIE_CONCETTI).map((k) => {
    if (CONCEPT_FORMS[k]) return [k, CONCEPT_FORMS[k]];
    const e = GLOSSARY.find((g) => g.term === k);
    const forms = [k, ...(e?.aliases ?? [])];
    return [k, new RegExp(`(?<![\\p{L}\\p{N}_&/.-])(${forms.map(escRe).join('|')})(?![\\p{L}\\p{N}_/-])`, e?.exact ? 'u' : 'iu')];
  }),
);

/** Il testo di un blocco senza codice, dove cercare i concetti. */
const prose = (b: string) => b.replace(/`[^`]*`/g, ' ');

export function addConceptAnalogies(chapters: readonly Chapter[]): void {
  const seen = new Set<string>();
  for (const ch of chapters)
    for (const m of ch.missions)
      for (const s of m.steps) {
        if (s.kind !== 'lesson' || !s.body || s.auto === 'prep' || s.noAnalogies) continue;
        const blocks = s.body.split('\n\n');
        const inFence: boolean[] = [];
        let fence = false;
        for (const b of blocks) {
          inFence.push(fence);
          for (const l of b.split('\n')) if (/^```/.test(l.trim())) fence = !fence;
        }
        const add: { at: number; key: string }[] = [];
        for (const key of Object.keys(ANALOGIE_CONCETTI)) {
          if (add.length >= MAX_PER_LESSON) break;
          if (seen.has(key)) continue;
          const at = blocks.findIndex((b, i) => !inFence[i] && !/^(~~|\?!|\?=|!!)/.test(b.trim()) && !b.includes('```') && CONCEPT_RE[key].test(prose(b)));
          if (at < 0) continue;
          seen.add(key);
          add.push({ at, key });
        }
        if (!add.length) continue;
        // dal fondo, così gli indici dei blocchi restano validi
        // una frase che finisce con i due punti introduce il blocco dopo: l'analogia va dopo quello
        const after = (i: number) => {
          while (i + 1 < blocks.length && /:\**\s*$/.test(blocks[i].trim())) i++;
          return i;
        };
        for (const { at, key } of add.map((a) => ({ ...a, at: after(a.at) })).sort((a, b) => b.at - a.at)) blocks.splice(at + 1, 0, `~~[${key}] ${ANALOGIE_CONCETTI[key]}`);
        s.body = blocks.join('\n\n');
      }
}
