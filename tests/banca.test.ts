import { describe, expect, it } from 'vitest';
import { EXAM_BANK } from '../src/content/exam-bank';
import { CHAPTERS } from '../src/content';
import { ERRATA } from '../src/content/errata';
import { estDifficulty, byDifficulty } from '../src/game/difficulty';
import { addReport, reportsText, MAX_REPORTS, type Report } from '../src/game/reports';

const missionQuiz = CHAPTERS.flatMap((c) => c.missions.flatMap((m) => m.steps.filter((s) => s.kind === 'quiz')));

describe('banca domande (fase 5)', () => {
  it('oltre 800 domande a scelta multipla', () => {
    expect(EXAM_BANK.length + missionQuiz.length).toBeGreaterThanOrEqual(800);
  });

  it('ogni capitolo ha almeno 10 domande a scenario nella banca', () => {
    for (const c of CHAPTERS) expect(EXAM_BANK.filter((q) => q.chapter === c.id).length, c.id).toBeGreaterThanOrEqual(10);
  });

  it('nessuna domanda della banca è doppia', () => {
    const qs = EXAM_BANK.map((q) => q.question);
    expect(qs.filter((q, i) => qs.indexOf(q) !== i)).toEqual([]);
  });

  it('difficoltà: dichiarata o stimata, con tutti e tre i livelli', () => {
    const c = { 1: 0, 2: 0, 3: 0 };
    // le domande di vocabolario (inglese tecnico) sono tutte di livello 1: si contano a parte
    const scen = EXAM_BANK.filter((q) => !q.question.startsWith('Inglese tecnico:'));
    for (const q of scen) c[estDifficulty(q)]++;
    for (const d of [1, 2, 3] as const) expect(c[d], `livello ${d}`).toBeGreaterThan(scen.length * 0.1);
    expect(estDifficulty({ question: 'x', options: ['a', 'b'], d: 3 })).toBe(3);
    const r = byDifficulty([{ question: 'q', options: ['a', 'b'], correct: 0, d: 1 }, { question: 'q2', options: ['a', 'b'], correct: 1, d: 1 }], [0, 0]);
    expect(r[1]).toEqual([1, 2]);
  });

  it('segnalazioni: niente doppioni, limite, testo da condividere', () => {
    const base: Report = { where: 'esame', q: 'Domanda?', reason: 'risposta', note: '', ver: '1.47.0', date: '2026-12-09' };
    const list: Report[] = [];
    addReport(list, base);
    addReport(list, { ...base, note: 'secondo me è la B' });
    expect(list.length).toBe(1);
    expect(list[0].note).toBe('secondo me è la B');
    addReport(list, { ...base, reason: 'refuso' });
    expect(list.length).toBe(2);
    for (let i = 0; i < 150; i++) addReport(list, { ...base, q: `q${i}` });
    expect(list.length).toBe(MAX_REPORTS);
    expect(reportsText(list.slice(0, 1))).toContain('Domanda');
  });

  it('il registro delle correzioni è compilato', () => {
    expect(ERRATA.length).toBeGreaterThan(3);
    for (const e of ERRATA) expect(e.what.length).toBeGreaterThan(20);
  });
});
