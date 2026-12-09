import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content';
import { CERTS } from '../src/content/objectives';
import { readiness } from '../src/game/readiness';
import type { ExamRecord } from '../src/game/exam';

const sec = CERTS.find((c) => c.id === 'secplus')!;
const all = { completed: CHAPTERS.flatMap((c) => c.missions.map((m) => m.id)), chTests: Object.fromEntries(CHAPTERS.map((c) => [c.id, { best: 95, day: 1, passed: true, tries: 1 }])) };
const sim = (day: number, pct: number, mini = false): ExamRecord => ({
  kind: 'secplus', day, score: 0, total: 90, pct, passed: pct >= 82, secs: 100, mini,
  byDomain: Object.fromEntries(sec.domains.map((d) => [d.id, [Math.round((d.weight * pct) / 100), d.weight]])),
});

describe('indice di prontezza', () => {
  it('senza simulazioni non dice mai "pronto", anche col corso perfetto', () => {
    const r = readiness(sec, all, [], 100);
    expect(r.state).toBe('da-valutare');
    expect(r.book).toBe(false);
    expect(r.advice[0].kind).toBe('simulazione');
  });

  it('con simulazioni alte e corso completo è pronto, e due complete superate permettono di prenotare', () => {
    const r = readiness(sec, all, [sim(98, 90), sim(99, 92)], 100);
    expect(r.domains.every((d) => d.state === 'pronto')).toBe(true);
    expect(r.book).toBe(true);
  });

  it('una simulazione ridotta non basta per prenotare', () => {
    const r = readiness(sec, all, [sim(98, 90), sim(99, 92, true)], 100);
    expect(r.book).toBe(false);
  });

  it('simulazioni basse portano a "non ancora" con consigli sui domini deboli', () => {
    const r = readiness(sec, { completed: [], chTests: {} }, [sim(99, 40), sim(100, 45)], 100);
    expect(r.state).toBe('non-ancora');
    expect(r.advice.length).toBeGreaterThan(0);
    expect(r.advice.some((a) => a.chapter)).toBe(true);
  });

  it('le simulazioni troppo vecchie non contano', () => {
    const r = readiness(sec, all, [sim(1, 95), sim(2, 95)], 200);
    expect(r.sims).toBe(0);
  });
});
