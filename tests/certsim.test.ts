import { describe, expect, it } from 'vitest';
import { CERTS } from '../src/content/objectives';
import { EXAMS, buildCertExam, certPool, gradeCert, quotas } from '../src/game/exam';
import { makeRng } from '../src/content/drills';

describe('simulatore d\'esame', () => {
  it('le quote per dominio rispettano i pesi e sommano al totale', () => {
    const q = quotas([['1', 12], ['2', 22], ['3', 18], ['4', 28], ['5', 20]], 90);
    expect(Object.values(q).reduce((s, x) => s + x, 0)).toBe(90);
    expect(q['4']).toBe(25);
    expect(q['1']).toBe(11);
  });

  for (const cert of CERTS)
    it(`${cert.short}: la simulazione completa ha il numero giusto di domande, divise per dominio, senza doppioni`, () => {
      const spec = EXAMS[cert.id];
      const pool = certPool(cert.id, makeRng(3).next);
      for (const d of cert.domains) expect(pool.filter((x) => x.domain === d.id).length, `${cert.id} ${d.id}`).toBeGreaterThanOrEqual(Math.ceil((d.weight / 100) * spec.count));
      const qs = buildCertExam(cert.id, spec.count, makeRng(5).next);
      expect(qs.length).toBe(spec.count);
      expect(new Set(qs.map((x) => x.question)).size).toBe(qs.length);
      const want = quotas(cert.domains.map((d) => [d.id, d.weight]), spec.count);
      for (const d of cert.domains) expect(qs.filter((x) => x.domain === d.id).length).toBe(want[d.id]);
      // più obiettivi per dominio, non tutte le domande sullo stesso
      for (const d of cert.domains) {
        const objs = new Set(qs.filter((x) => x.domain === d.id).map((x) => x.obj));
        expect(objs.size, `${cert.id} ${d.id}`).toBeGreaterThanOrEqual(Math.min(2, d.objectives.filter((o) => o.chapters.length).length));
      }
    });

  it('il punteggio in scala va da 100 a 900 e conta per dominio', () => {
    const spec = EXAMS.secplus;
    const qs = buildCertExam('secplus', 30, makeRng(1).next);
    const all = gradeCert(spec, qs, qs.map((q) => q.correct));
    expect(all.scaled).toBe(900);
    const none = gradeCert(spec, qs, qs.map(() => null));
    expect(none.scaled).toBe(100);
    expect(Object.values(all.byDomain).reduce((s, [, t]) => s + t, 0)).toBe(30);
  });
});
