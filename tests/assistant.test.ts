import { describe, expect, it } from 'vitest';
import { answer, commandsReply, explainError, lessonCommands, termsReply, whatToDo } from '../src/game/assistant';
import { CHAPTERS } from '../src/content';

const all = CHAPTERS.flatMap((c) => c.missions);
const chain = all.find((m) => m.id === 'ch01-m7')!;

describe('Bit, assistente', () => {
  it('spiega gli errori comuni e cosa fa && dopo un errore', () => {
    const r = explainError('cd: magazino: No such file or directory', 'cd magazino && ls');
    expect(r.text).toMatch(/non trova/);
    expect(r.text).toMatch(/non partono/);
    expect(r.refs).toContain('cd');
    expect(explainError('bash: lss: command not found', 'lss').text).toMatch(/primo nome/);
    expect(explainError('cat: x: Permission denied', 'cd a ; cat x').text).toMatch(/partiti lo stesso/);
  });

  it('conosce i comandi della lezione in corso, senza guardare avanti', () => {
    const at = chain.steps.findIndex((s) => s.kind === 'task');
    const early = lessonCommands({ steps: chain.steps, at });
    expect(early).toContain('cd');
    expect(commandsReply({ steps: chain.steps, at }).text).toMatch(/`cd`/);
  });

  it('"cosa devo fare" non rivela la soluzione', () => {
    for (const m of all)
      m.steps.forEach((s, i) => {
        if (s.kind !== 'task') return;
        const t = whatToDo({ steps: m.steps, at: i }).text;
        expect(t).toMatch(/OBIETTIVO/);
        expect(t).not.toContain(s.objective);
        for (const sol of s.solve ?? []) if (sol.length > 8 && !s.objective.includes(sol)) expect(t).not.toContain(sol);
      });
  });

  it('risponde a domande sui temi della lezione', () => {
    const ctx = { steps: chain.steps, at: chain.steps.length - 1 };
    expect(answer('a cosa serve &&?', ctx).text).toMatch(/solo se il primo/);
    expect(answer('come torno indietro di due cartelle', ctx).text).toMatch(/\.\.\//);
    expect(answer('cosa fa ls', ctx).refs).toContain('ls');
    expect(answer('cosa è la tilde', ctx).text).toMatch(/home/);
    expect(answer('No such file or directory', ctx).text).toMatch(/non trova/);
    expect(answer('zxqw', ctx).text).toMatch(/Manuale/);
  });

  it('trova parole difficili in tutte le missioni senza errori', () => {
    let n = 0;
    for (const m of all) n += termsReply({ steps: m.steps, at: m.steps.length - 1 }).text.length > 0 ? 1 : 0;
    expect(n).toBe(all.length);
  });
});
