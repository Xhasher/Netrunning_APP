// Controllo automatico dei contenuti: i testi del corso restano leggibili per chi comincia.
// - ogni sigla tecnica citata nelle lezioni, nelle domande e nel Manuale ha una voce nel glossario
// - ogni comando che il corso fa scrivere ha la sua scheda nel Manuale dei comandi
// - nessuna frase supera le 40 parole

import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content';
import { THEORY } from '../src/content/theory';
import { GLOSSARY } from '../src/content/glossary';
import { ALIASES, MANPAGES } from '../src/engine/manpages';
import '../src/engine/manual';
import { SOLUTIONS } from './solutions';

/** Parole in maiuscolo che non sono sigle tecniche: enfasi, intestazioni di file e di output, nomi di campi. */
const NOT_TERMS = new Set(
  ('NON TAB SEMPRE QUANTE HOST NOME NOMI ESEMPI LEGGIMI TUTTI TUTTE PRIMA DA SU UNA QUALE CHI COSA SE DAVVERO DIVERSO ALLARME APERTI CHIUSI PORTA UTENTE ALTO BASSO FILE ' +
    'CLEAR GREEN RED AMBER PORT STATE SERVICE VERSION SIGTERM SIGKILL FAIL LOGIN MEM DIR NR NF FS OFS RSTART RLENGTH PUSH RESET REMOTE HAS CHANGED PY PNG OS SYSTEM ' +
    'AD MS ENC OPN AUTH MGT README TODO STAR ID TV AM MIT CI ATT CK')
    .split(' '),
);

function teachingTexts(): [string, string][] {
  const out: [string, string][] = [];
  for (const c of CHAPTERS)
    for (const m of c.missions)
      m.steps.forEach((s, i) => {
        const rec = s as unknown as Record<string, unknown>;
        for (const k of ['body', 'success', 'question', 'explain']) if (typeof rec[k] === 'string') out.push([`${m.id} passo ${i + 1}`, rec[k] as string]);
      });
  for (const [id, d] of Object.entries(THEORY)) d.sections.forEach((s, i) => out.push([`Manuale ${id} §${i + 1}`, [s.text, s.street ?? '', s.real ?? ''].join('\n')]));
  return out;
}

const prose = (t: string) => t.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]*`/g, ' ');

describe('controllo dei contenuti', () => {
  it('ogni sigla tecnica ha una voce nel glossario', () => {
    const forms = new Set(GLOSSARY.flatMap((g) => [g.term, ...(g.aliases ?? [])]).map((x) => x.toLowerCase()));
    const missing = new Map<string, string>();
    for (const [where, t] of teachingTexts())
      for (const m of prose(t).matchAll(/(?<![\w./&-])([A-Z][A-Z]{1,6})(?![\w&-])/g)) {
        const w = m[1];
        if (!forms.has(w.toLowerCase()) && !NOT_TERMS.has(w) && !missing.has(w)) missing.set(w, where);
      }
    expect([...missing].map(([w, where]) => `${w} (${where})`)).toEqual([]);
  });

  it('ogni comando che si fa scrivere ha la sua scheda nel Manuale', () => {
    const pwshDoc = JSON.stringify(MANPAGES.pwsh);
    const KEYWORDS = new Set(['do', 'done', 'then', 'else', 'fi', 'for', 'while', 'if', 'in']);
    const missing = new Set<string>();
    for (const [id, steps] of Object.entries(SOLUTIONS)) {
      // gli alias creati dentro la missione sono comandi di chi gioca, non del corso
      const own = new Set(steps.flat().flatMap((l) => [...l.matchAll(/alias (\w+)=/g)].map((m) => m[1])));
      for (const step of steps)
        for (const line of step) {
          if (line.startsWith('@')) continue;
          for (const seg of line.split(/\|\||\||&&|;/)) {
            const words = seg.trim().split(/\s+/);
            let w = words[0] === 'sudo' ? words[1] : words[0];
            if (!w || KEYWORDS.has(w) || w.startsWith('./') || /[=${}"'\\:]/.test(w) || w.startsWith('-')) continue;
            if (/^[A-Z][a-z]+-[A-Za-z]+$/.test(w)) {
              if (!pwshDoc.includes(w)) missing.add(`${w} (${id})`);
              continue;
            }
            if (/^[a-z][\w.-]*$/.test(w) && !own.has(w) && !MANPAGES[ALIASES[w] ?? w]) missing.add(`${w} (${id})`);
          }
        }
    }
    expect([...missing]).toEqual([]);
  });

  it('nessuna frase supera le 40 parole', () => {
    const long: string[] = [];
    for (const [where, t] of teachingTexts())
      for (const s of t.replace(/```[\s\S]*?```/g, ' ').split(/(?<=[.!?:])\s+|\n/)) {
        const n = s.split(/\s+/).filter(Boolean).length;
        if (n > 40) long.push(`${where} (${n} parole): ${s.slice(0, 70)}…`);
      }
    expect(long).toEqual([]);
  });
});
