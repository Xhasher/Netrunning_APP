// Prepara il copione della partita automatica nel browser (scripts/playtest.cjs): per ogni
// missione, i passi con i comandi da scrivere e la risposta giusta dei quiz.
// Scrive il file solo se PLAN_OUT è impostata; nei test normali controlla soltanto il copione.

import { expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { CHAPTERS, campaignOf } from '../src/content';
import { DOCM_HASH } from '../src/content/chSOC-turno';
import { SOLUTIONS } from './solutions';

export function playPlan() {
  return CHAPTERS.flatMap((ch) =>
    ch.missions.map((m) => {
      let k = 0;
      const sol = SOLUTIONS[m.id] ?? [];
      return {
        id: m.id,
        ch: ch.id,
        campaign: campaignOf(ch.id),
        steps: m.steps.map((s) =>
          s.kind === 'task'
            ? { kind: 'task', title: s.title, cmds: (s.since ? (s.solve ?? []) : sol[k++] ?? []).map((c) => (c === '@hash' ? `flag ${DOCM_HASH.slice(0, 8)}` : c)) }
            : s.kind === 'quiz'
              ? { kind: 'quiz', correct: s.correct }
              : { kind: 'lesson' },
        ),
      };
    }),
  );
}

it('copione della partita automatica', () => {
  const plan = playPlan();
  expect(plan.length).toBeGreaterThan(100);
  for (const m of plan) for (const s of m.steps) if (s.kind === 'task') expect(s.cmds?.length ?? 0, `${m.id} ${s.title}`).toBeGreaterThan(0);
  if (process.env.PLAN_OUT) {
    mkdirSync(dirname(process.env.PLAN_OUT), { recursive: true });
    writeFileSync(process.env.PLAN_OUT, JSON.stringify(plan));
  }
});
