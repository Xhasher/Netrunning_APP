// Analogie dei concetti: ognuna è legata a un termine del glossario (o a una regola sua),
// compare al massimo una volta per campagna e al massimo due per lezione, mai dentro il codice.

import { describe, expect, it } from 'vitest';
import { CHAPTERS, campaignOf } from '../src/content';
import { GLOSSARY } from '../src/content/glossary';
import { ANALOGIE_CONCETTI, CONCEPT_FORMS } from '../src/content/analogie-concetti';
import { MAX_PER_LESSON } from '../src/content/concetti';
import { renderMarkup } from '../src/ui/markup';

const lessons = (camp: string) =>
  CHAPTERS.filter((c) => campaignOf(c.id) === camp).flatMap((c) => c.missions.flatMap((m) => m.steps.filter((s) => s.kind === 'lesson')));

describe('analogie dei concetti', () => {
  it('ogni analogia ha un termine del glossario o una regola per riconoscerlo', () => {
    const terms = new Set(GLOSSARY.map((g) => g.term));
    const orphan = Object.keys(ANALOGIE_CONCETTI).filter((k) => !terms.has(k) && !CONCEPT_FORMS[k]);
    expect(orphan).toEqual([]);
  });

  it('sono frasi vere, non etichette', () => {
    for (const [k, v] of Object.entries(ANALOGIE_CONCETTI)) {
      expect(v.length, k).toBeGreaterThan(60);
      expect(v.length, k).toBeLessThan(400);
    }
  });

  for (const camp of ['cyber', 'eh', 'it'])
    it(`campagna ${camp}: una volta sola, al massimo ${MAX_PER_LESSON} per lezione, fuori dal codice`, () => {
      const seen = new Map<string, number>();
      for (const s of lessons(camp)) {
        if (s.kind !== 'lesson') continue;
        const here = [...s.body.matchAll(/^~~\[([^\]]+)\]/gm)].map((m) => m[1]);
        expect(here.length, s.title).toBeLessThanOrEqual(MAX_PER_LESSON);
        for (const k of here) seen.set(k, (seen.get(k) ?? 0) + 1);
        // le analogie non finiscono dentro un blocco di codice
        let fence = false;
        for (const l of s.body.split('\n')) {
          if (/^```/.test(l.trim())) fence = !fence;
          else if (l.startsWith('~~[')) expect(fence, s.title).toBe(false);
        }
      }
      expect([...seen].filter(([, n]) => n > 1)).toEqual([]);
      // la campagna principale tocca quasi tutti i concetti
      // (esclusi i concetti che nascono nella campagna di supporto IT)
      const itOnly = new Set(lessons('it').flatMap((s) => [...s.body.matchAll(/^~~\[([^\]]+)\]/gm)].map((m) => m[1])));
      for (const k of seen.keys()) itOnly.delete(k);
      for (const s of lessons('eh')) for (const m of s.body.matchAll(/^~~\[([^\]]+)\]/gm)) itOnly.delete(m[1]);
      if (camp === 'cyber') expect(seen.size / (Object.keys(ANALOGIE_CONCETTI).length - itOnly.size)).toBeGreaterThan(0.85);
      else if (camp === 'eh') expect(seen.size).toBeGreaterThan(40);
    });

  it('la porta di rete non si confonde con la porta di casa', () => {
    const first = CHAPTERS.flatMap((c) => c.missions).find((m) => m.steps.some((s) => s.kind === 'lesson' && s.body.includes('~~[porta]')));
    expect(first?.id).toBe('ch02-m3');
  });

  it('il riquadro mostra il nome del concetto', () => {
    const html = renderMarkup('~~[hash] È l\'impronta digitale di un file.');
    expect(html).toContain('In parole povere · hash');
    expect(html).toContain('callout analog');
  });
});
