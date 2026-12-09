import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content';
import { THEORY } from '../src/content/theory';
import { theoryHtml } from '../src/ui/manual';

describe('Manuale del Runner', () => {
  it('ogni capitolo ha la sua dispensa di teoria', () => {
    expect(CHAPTERS.filter((c) => !THEORY[c.id]).map((c) => c.id)).toEqual([]);
    expect(Object.keys(THEORY).filter((k) => !CHAPTERS.some((c) => c.id === k))).toEqual([]);
  });

  it('ogni dispensa ha sezioni, esempi da Night City, collegamenti al mondo reale ed errori comuni', () => {
    for (const [id, d] of Object.entries(THEORY)) {
      expect(d.sections.length, id).toBeGreaterThanOrEqual(3);
      expect(d.sections.some((s) => s.street), id).toBe(true);
      expect(d.sections.some((s) => s.real), id).toBe(true);
      expect(d.mistakes.length, id).toBeGreaterThanOrEqual(3);
      expect(d.remember.length, id).toBeGreaterThanOrEqual(3);
      for (const s of d.sections) expect(s.text.length, `${id}: ${s.title}`).toBeGreaterThan(150);
    }
  });

  it('la dispensa si trasforma in HTML senza markup rimasto a metà', () => {
    for (const id of Object.keys(THEORY)) {
      const h = theoryHtml(id);
      expect(h, id).toContain('Dalla strada');
      expect(h, id).not.toMatch(/\*\*|`/);
    }
  });
});
