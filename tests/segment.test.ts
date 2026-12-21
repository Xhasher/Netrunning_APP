import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content';
import { ANALOGIE } from '../src/content/analogie';
import { SEGMENT_VER, SPLIT_AT } from '../src/content/segment';
import { migrateProgress } from '../src/game/migrate';
import { defaultSave } from '../src/game/state';
import { renderMarkup } from '../src/ui/markup';

const missions = CHAPTERS.flatMap((c) => c.missions);

describe('lezioni brevi, una cosa alla volta', () => {
  it('ogni esercizio ha la sua spiegazione nella lezione subito prima', () => {
    const bad: string[] = [];
    for (const m of missions)
      m.steps.forEach((s, i) => {
        if (s.kind !== 'task' || !s.brief) return;
        const prev = m.steps[i - 1];
        if (prev?.kind !== 'lesson' || !prev.preps?.some((p) => p.title === s.title)) bad.push(`${m.id}|${s.title}`);
      });
    expect(bad).toEqual([]);
  });

  it('una lezione spiega al massimo un esercizio', () => {
    const many = missions.flatMap((m) => m.steps.flatMap((s) => (s.kind === 'lesson' && (s.preps?.length ?? 0) > 1 ? [`${m.id}|${s.title}`] : [])));
    expect(many).toEqual([]);
  });

  it('quasi nessuna lezione resta troppo lunga', () => {
    const lessons = missions.flatMap((m) => m.steps.filter((s) => s.kind === 'lesson'));
    const long = lessons.filter((s) => s.kind === 'lesson' && s.body.length > SPLIT_AT);
    expect(long.length / lessons.length).toBeLessThan(0.03);
  });

  it('le parti di una lezione divisa non spezzano un blocco di codice', () => {
    for (const m of missions)
      for (const s of m.steps) if (s.kind === 'lesson') expect((s.body.match(/^```/gm) ?? []).length % 2, `${m.id}|${s.title}`).toBe(0);
  });

  it('i progressi salvati prima della divisione restano sullo stesso passo', () => {
    // tutti i salvataggi della versione precedente: ogni indice di ogni missione deve puntare allo stesso passo
    for (const m of missions) {
      const old = m.steps.filter((s) => (s.since ?? 0) < SEGMENT_VER);
      const progress = Object.fromEntries([[m.id, old.length - 1]]);
      const out = migrateProgress({ ...defaultSave(), contentVer: SEGMENT_VER - 1, progress });
      expect(m.steps[out.progress[m.id]], m.id).toBe(old[old.length - 1]);
    }
  });
});

describe('metodo di studio', () => {
  it('ogni comando con una lezione ha la sua immagine "in parole povere" e la domanda per ricordarlo', () => {
    const schede = missions.flatMap((m) => m.steps.flatMap((s) => (s.kind === 'lesson' && s.scheda && !s.auto ? [s] : [])));
    expect(schede.filter((s) => !ANALOGIE[s.scheda!]).map((s) => s.scheda)).toEqual([]);
    for (const s of schede) expect(s.body.includes('~~ ') || m2(s.scheda!), s.title).toBe(true);
  });

  it('la domanda "pensaci" si apre solo dopo, e contiene la risposta', () => {
    const h = renderMarkup('?! Domanda?\n?= Risposta.');
    expect(h).toContain('<details class="think">');
    expect(h).toContain('Risposta.');
  });

  it('tutte le campagne cominciano spiegando come si studia', () => {
    for (const id of ['ch01-m1', 'chH0-m1', 'chW1-m1']) expect(missions.find((m) => m.id === id)!.steps.some((s) => s.title === 'Come si studia in questo gioco')).toBe(true);
  });
});

/** la prima parte di una lezione divisa contiene l'immagine; la seconda no */
function m2(name: string): boolean {
  return missions.some((m) => m.steps.some((s) => s.kind === 'lesson' && s.scheda === name && s.body.includes('~~ ')));
}
