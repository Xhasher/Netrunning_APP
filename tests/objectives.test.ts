import { describe, expect, it } from 'vitest';
import { CHAPTERS, chaptersOf } from '../src/content';
import { CERTS } from '../src/content/objectives';
import { EXAM_BANK } from '../src/content/exam-bank';
import { certStatus, objectiveOf } from '../src/game/objectives';

describe('obiettivi d\'esame', () => {
  it('pesi a 100, id unici, capitoli esistenti', () => {
    for (const c of CERTS) {
      expect(c.domains.reduce((s, d) => s + d.weight, 0), c.id).toBe(100);
      const ids = c.domains.flatMap((d) => d.objectives.map((o) => o.id));
      expect(new Set(ids).size).toBe(ids.length);
      for (const d of c.domains) for (const o of d.objectives) for (const ch of o.chapters) expect(CHAPTERS.some((x) => x.id === ch), `${o.id} ${ch}`).toBe(true);
    }
  });

  it('ogni capitolo del corso serve almeno un obiettivo di una certificazione', () => {
    const used = new Set(CERTS.flatMap((c) => c.domains.flatMap((d) => d.objectives.flatMap((o) => o.chapters))));
    expect(CHAPTERS.filter((c) => !used.has(c.id)).map((c) => c.id)).toEqual([]);
  });

  it('la copertura dichiara le lacune e la padronanza parte da zero', () => {
    for (const c of CERTS) {
      const st = certStatus(c, { completed: [], chTests: {} });
      expect(st.mastery).toBe(0);
      expect(st.coverage).toBeGreaterThan(0.7);
      // Security+ è coperta per intero dalla 1.54; l'eJPT dichiara ancora le sue lacune
      if (c.id === 'ejpt') expect(st.gaps.length).toBeGreaterThan(0);
    }
  });

  it('con tutte le verifiche superate al 100% la padronanza degli obiettivi coperti è piena', () => {
    const chTests = Object.fromEntries(CHAPTERS.map((c) => [c.id, { best: 100, day: 1, passed: true, tries: 1 }]));
    const st = certStatus(CERTS[0], { completed: CHAPTERS.flatMap((c) => c.missions.map((m) => m.id)), chTests });
    for (const d of st.domains) for (const o of d.objectives) if (o.state !== 'gap') expect(o.state).toBe('strong');
  });

  it('le domande della banca si assegnano a un obiettivo, quasi sempre con parole chiave', () => {
    const sec = CERTS.find((c) => c.id === 'secplus')!;
    const cyber = new Set(chaptersOf('cyber').map((c) => c.id));
    const qs = EXAM_BANK.filter((q) => cyber.has(q.chapter));
    const mapped = qs.map((q) => objectiveOf(sec, q.chapter, `${q.question} ${q.options.join(' ')} ${q.explain}`));
    expect(mapped.filter((m) => !m).length).toBe(0);
    const byKw = qs.filter((q) => {
      const m = objectiveOf(sec, q.chapter, `${q.question} ${q.options.join(' ')} ${q.explain}`)!;
      const t = `${q.question} ${q.options.join(' ')} ${q.explain}`.toLowerCase();
      return m.obj.kw.some((k) => t.includes(k));
    });
    expect(byKw.length / qs.length).toBeGreaterThan(0.75);
  });
});
