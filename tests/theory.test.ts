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

describe('Manuale del Runner nella campagna', () => {
  it('ogni sezione del Manuale compare in una lezione del suo capitolo', async () => {
    const { lessonForSection, theoryForStep } = await import('../src/game/theorylinks');
    for (const [chId, d] of Object.entries(THEORY)) {
      const ch = CHAPTERS.find((c) => c.id === chId)!;
      d.sections.forEach((_, i) => {
        const home = lessonForSection(chId, i);
        expect(home, `${chId} ${i}`).toBeTruthy();
        const m = ch.missions.find((x) => x.id === home!.missionId)!;
        expect(m.steps[home!.step].kind).toBe('lesson');
        expect(theoryForStep(home!.missionId, home!.step).some((r) => r.chId === chId && r.idx === i)).toBe(true);
      });
    }
  });

  it('ogni sezione ha almeno tre voci collegate, esistenti e non a sé stessa', async () => {
    const { relatedSections } = await import('../src/game/theorylinks');
    for (const [chId, d] of Object.entries(THEORY))
      d.sections.forEach((_, i) => {
        const rel = relatedSections(chId, i);
        expect(rel.length, `${chId}#${i}`).toBeGreaterThanOrEqual(3);
        for (const r of rel) {
          expect(THEORY[r.chId]?.sections[r.idx], `${chId}#${i} -> ${r.chId}#${r.idx}`).toBeTruthy();
          expect(r.chId === chId && r.idx === i).toBe(false);
        }
      });
  });
});

describe('Inglese tecnico', () => {
  it('ogni capitolo ha almeno sei parole, con significato ed esempio, e compaiono nella dispensa', async () => {
    const { ENGLISH } = await import('../src/content/english');
    for (const c of CHAPTERS) {
      const list = ENGLISH[c.id];
      expect(list?.length, c.id).toBeGreaterThanOrEqual(6);
      for (const [t, m, ex] of list) expect(t && m && ex.length > 5, `${c.id} ${t}`).toBeTruthy();
      expect(new Set(list.map((x) => x[1])).size, c.id).toBe(list.length);
      expect(theoryHtml(c.id)).toContain('Inglese tecnico');
    }
  });
});
