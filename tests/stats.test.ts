import { describe, expect, it } from 'vitest';
import { anonymousExport, emptyStats, hardQuestions, MAX_QS, stuckSteps, totals, track } from '../src/game/stats';
import { defaultSave } from '../src/game/state';

describe('statistiche sul dispositivo', () => {
  it('spente non registrano nulla', () => {
    const s = emptyStats();
    track({ t: 'step-error', mission: 'ch01-m1', step: 2 }, s, false);
    track({ t: 'answer', question: 'Q?', where: 'esame', ok: false }, s, false);
    expect(s.steps).toEqual({});
    expect(s.qs).toEqual({});
  });

  it('accese contano errori, suggerimenti e domande sbagliate', () => {
    const s = { ...emptyStats(5), on: true };
    for (let i = 0; i < 3; i++) track({ t: 'step-error', mission: 'ch01-m1', step: 2 }, s, false);
    track({ t: 'step-hint', mission: 'ch01-m1', step: 2 }, s, false);
    track({ t: 'step-done', mission: 'ch01-m1', step: 2 }, s, false);
    track({ t: 'step-error', mission: 'ch02-m1', step: 0 }, s, false);
    track({ t: 'answer', question: 'Cosa fa **ls**?', where: 'missione', ok: false }, s, false);
    track({ t: 'answer', question: 'Cosa fa **ls**?', where: 'verifica 01', ok: true }, s, false);
    track({ t: 'answer', question: 'Altra', where: 'esame', ok: true }, s, false);
    const stuck = stuckSteps(s);
    expect(stuck).toHaveLength(1); // un errore solo non basta
    expect(stuck[0]).toMatchObject({ mission: 'ch01-m1', step: 2, err: 3, hints: 1, done: true, weight: 5 });
    const hard = hardQuestions(s);
    expect(hard).toHaveLength(1);
    expect(hard[0]).toMatchObject({ q: 'Cosa fa ls?', wrong: 1, seen: 2, where: 'verifica 01' });
    expect(totals(s)).toEqual({ steps: 1, errors: 4, hints: 1, answers: 3, wrong: 1 });
  });

  it('il riepilogo anonimo non contiene nome né comandi', () => {
    const s = { ...emptyStats(), on: true };
    track({ t: 'step-error', mission: 'ch01-m1', step: 1 }, s, false);
    track({ t: 'step-error', mission: 'ch01-m1', step: 1 }, s, false);
    const out = JSON.parse(anonymousExport(s));
    expect(out.formato).toBe('nc-stats-1');
    expect(out.passi[0]).toEqual({ passo: 'ch01-m1:1', errori: 2, suggerimenti: 0 });
    expect(Object.keys(out).sort()).toEqual(['da', 'domande', 'formato', 'passi']);
  });

  it('non crescono senza limite', () => {
    const s = { ...emptyStats(), on: true };
    for (let i = 0; i < MAX_QS + 50; i++) track({ t: 'answer', question: `domanda ${i}`, where: 'esame', ok: i % 3 !== 0 }, s, false);
    expect(Object.keys(s.qs).length).toBeLessThanOrEqual(MAX_QS);
    // restano le sbagliate
    expect(hardQuestions(s, 1000).length).toBe(Math.ceil((MAX_QS + 50) / 3));
  });

  it('non fanno parte del salvataggio (backup e sincronizzazione)', () => {
    expect(Object.keys(defaultSave())).not.toContain('stats');
  });
});
