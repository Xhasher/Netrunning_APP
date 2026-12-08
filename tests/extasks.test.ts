import { describe, expect, it } from 'vitest';
import { allMissions } from '../src/content';
import { buildCards, exerciseFor, tokenize } from '../src/game/cards';
import { EX_TASKS } from '../src/game/extasks';
import { COMMANDS } from '../src/engine/shell';
import { MANPAGES } from '../src/engine/manpages';

const ALL = allMissions().map((m) => m.id);
/** pezzi che fanno parte del "sapere il comando": non vanno detti nella consegna */
const KNOW = new Set(['|', '&&', '||', ';', '>', '>>', '2>/dev/null', 'aux', 'status', 'restart', 'neigh', 'route', 'list', 'is-active', 'deny', 'from', 'A', 'MX', 'TXT', '+x', 'go-rwx', '600', '-4000', '+2', '.', '..', '../..', '[', ']']);
const NUM: Record<string, string[]> = { '1': ['una', 'uno', 'un solo', 'ultima', 'prima'], '2': ['2', 'due'], '3': ['3', 'tre'], '5': ['5', 'cinque'] };
const strip = (t: string) => t.replace(/^["']|["']$/g, '');

describe('consegne degli esercizi sui comandi', () => {
  it('ogni consegna nomina i file, le cartelle, gli host e i valori del comando', () => {
    const bad: string[] = [];
    for (const [line, { task, buildOnly }] of Object.entries(EX_TASKS)) {
      if (buildOnly) continue; // si vedono i pezzi
      const low = task.toLowerCase();
      for (const [i, t] of tokenize(line).entries()) {
        if (i === 0 || KNOW.has(t) || /^-{1,2}[A-Za-z]/.test(t) || COMMANDS[t] || t === 'sudo') continue;
        const v = strip(t).toLowerCase();
        if (low.includes(v)) continue;
        if (NUM[v]?.some((w) => low.includes(w))) continue;
        bad.push(`${line}  →  manca "${t}" in: ${task}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('nessuna consegna svela le opzioni', () => {
    const bad = Object.entries(EX_TASKS).filter(([line, { task }]) =>
      tokenize(line).some((t) => /^-{1,2}[A-Za-z]{1,}/.test(t) && !['-4000'].includes(t) && new RegExp(`\`${t.replace(/[-]/g, '\\-')}\``).test(task)),
    );
    expect(bad.map(([l]) => l)).toEqual([]);
  });

  it('le carte "esempio" esistono solo con una consegna, e quelle con un programma non si scrivono a memoria', () => {
    for (const camp of ['cyber', 'eh'] as const)
      for (const c of buildCards(ALL, [], camp).filter((c) => c.kind === 'ex')) {
        expect(EX_TASKS[c.answer], c.answer).toBeDefined();
        expect(c.prompt).toContain(EX_TASKS[c.answer].task);
        if (c.buildOnly) for (const b of [3, 4, 5]) expect(exerciseFor(c, b).type).toBe('build');
      }
  });

  it('nessuna consegna orfana: ogni chiave è un esempio del Manuale', () => {
    const lines = new Set(Object.values(MANPAGES).flatMap((p) => (p.examples ?? []).map(([l]) => l)));
    expect(Object.keys(EX_TASKS).filter((k) => !lines.has(k))).toEqual([]);
  });
});
