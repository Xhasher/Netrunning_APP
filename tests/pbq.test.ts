import { describe, expect, it } from 'vitest';
import { PBQ } from '../src/content/pbq';
import { CHAPTERS } from '../src/content';
import { certPbqPool, gradePbq, pbqCount, pickCertPbq, startOrder } from '../src/game/pbq';
import { buildChapterTest } from '../src/game/chaptertest';
import { EXAMS, gradeCert } from '../src/game/exam';
import { makeRng } from '../src/content/drills';

describe('domande pratiche', () => {
  it('sono ben formate', () => {
    const ids = new Set<string>();
    for (const p of PBQ) {
      expect(ids.has(p.id), p.id).toBe(false);
      ids.add(p.id);
      expect(CHAPTERS.some((c) => c.id === p.chapter), `${p.id}: capitolo`).toBe(true);
      expect(p.explain.length, p.id).toBeGreaterThan(40);
      if (p.kind === 'order') expect(p.items.length).toBeGreaterThanOrEqual(4);
      if (p.kind === 'match') {
        expect(p.pairs.length).toBeGreaterThanOrEqual(4);
        // le voci a destra possono ripetersi (es. "Fornitore"), ma le distrattrici no
        for (const x of p.extra ?? []) expect(p.pairs.some(([, r]) => r === x), `${p.id}: distrattore uguale a una risposta`).toBe(false);
      }
      if (p.kind === 'pick') {
        expect(p.correct.length).toBeGreaterThan(0);
        expect(p.correct.every((i) => i >= 0 && i < p.lines.length)).toBe(true);
        expect(p.correct.length).toBeLessThan(p.lines.length);
      }
      if (p.kind === 'fill') expect(p.answers.length).toBeGreaterThan(0);
    }
    // tutti e quattro i tipi, in buona quantità
    for (const k of ['order', 'match', 'pick', 'fill'] as const) expect(PBQ.filter((p) => p.kind === k).length, k).toBeGreaterThanOrEqual(6);
  });

  it('correzione con credito parziale', () => {
    const order = PBQ.find((p) => p.kind === 'order')!;
    if (order.kind !== 'order') throw 0;
    const n = order.items.length;
    expect(gradePbq(order, { order: [...Array(n).keys()] })).toBe(1);
    expect(gradePbq(order, { order: [...Array(n).keys()].reverse() })).toBe(0);
    // un solo scambio di due vicini non azzera
    const sw = [...Array(n).keys()];
    [sw[0], sw[1]] = [sw[1], sw[0]];
    const c = gradePbq(order, { order: sw });
    expect(c).toBeGreaterThan(0);
    expect(c).toBeLessThan(1);

    const match = PBQ.find((p) => p.kind === 'match')!;
    if (match.kind !== 'match') throw 0;
    expect(gradePbq(match, { match: match.pairs.map(([, r]) => r) })).toBe(1);
    expect(gradePbq(match, { match: match.pairs.map((_, i) => (i === 0 ? match.pairs[0][1] : null)) })).toBeCloseTo(1 / match.pairs.length);

    const pick = PBQ.find((p) => p.kind === 'pick' && p.correct.length >= 2)!;
    if (pick.kind !== 'pick') throw 0;
    expect(gradePbq(pick, { pick: pick.correct })).toBe(1);
    // selezionare tutto non paga
    expect(gradePbq(pick, { pick: pick.lines.map((_, i) => i) })).toBeLessThan(1);
    expect(gradePbq(pick, { pick: [] })).toBe(0);

    const fill = PBQ.find((p) => p.id === 'fill-grep')!;
    expect(gradePbq(fill, { fill: '  grep -c   "Failed password" auth.log ' })).toBe(1);
    expect(gradePbq(fill, { fill: 'grep "Failed password" auth.log' })).toBe(0);
  });

  it('l\'ordine di partenza non è mai già giusto', () => {
    const rng = makeRng(5).next;
    for (let i = 0; i < 50; i++) {
      const o = startOrder(4, rng);
      expect(o.some((x, j) => x !== j)).toBe(true);
      expect([...o].sort()).toEqual([0, 1, 2, 3]);
    }
  });

  it('entrano nelle simulazioni di certificazione', () => {
    for (const cert of ['secplus', 'ejpt'] as const) {
      const pool = certPbqPool(cert);
      expect(pool.length, cert).toBeGreaterThanOrEqual(pbqCount(cert, false));
      const k = pickCertPbq(cert, pbqCount(cert, false), makeRng(3).next);
      expect(k.length).toBe(pbqCount(cert, false));
      expect(new Set(k.map((x) => x.p.id)).size).toBe(k.length);
    }
    // il credito parziale conta nel punteggio in scala e nei domini
    const r = gradeCert(EXAMS.secplus, [], [], [
      { domain: '4', obj: '4.9', credit: 1 },
      { domain: '4', obj: '4.9', credit: 0 },
    ]);
    expect(r.byDomain['4']).toEqual([1, 2]);
    expect(r.scaled).toBe(500);
  });

  it('entrano nelle verifiche di capitolo', () => {
    const withPbq = CHAPTERS.filter((c) => PBQ.some((p) => p.chapter === c.id));
    expect(withPbq.length).toBeGreaterThanOrEqual(12);
    const ch = withPbq[0];
    const ci = CHAPTERS.indexOf(ch);
    const done = CHAPTERS.slice(0, ci + 1).flatMap((c) => c.missions.map((m) => m.id));
    const items = buildChapterTest(ch.id, done, [], {}, 100, makeRng(1).next);
    expect(items.some((i) => i.pbq && i.pbq.chapter === ch.id)).toBe(true);
  });
});
