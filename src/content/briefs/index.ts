// Briefing dei compiti: per ogni esercizio, PERCHÉ lo fai (quale domanda dell'indagine
// risolve), COSA GUARDARE nell'output e, quando c'entra, COSA DEVE INSOSPETTIRTI.
// Si scrivono qui, capitolo per capitolo, con chiave "idMissione|titolo del compito",
// e si agganciano ai compiti all'avvio. Il test tests/briefs.test.ts controlla che ogni
// compito ne abbia uno e che nessuna chiave sia orfana.

import type { Brief, Chapter, Step } from '../../game/types';
import { BRIEFS_H1 } from './chH1';
import { BRIEFS_13 } from './ch13';
import { BRIEFS_SJ } from './chSJ';
import { BRIEFS_GV } from './chGV';
import { BRIEFS_DS } from './chDS';
import { BRIEFS_WL } from './chWL';
import { BRIEFS_IA } from './chIA';
import { BRIEFS_DF } from './chDF';
import { BRIEFS_12 } from './ch12';
import { BRIEFS_PT } from './chPT';
import { BRIEFS_EH } from './chEH';
import { BRIEFS_11 } from './ch11';
import { BRIEFS_10 } from './ch10';
import { BRIEFS_09 } from './ch09';
import { BRIEFS_SOC } from './chSOC';
import { BRIEFS_08 } from './ch08';
import { BRIEFS_07 } from './ch07';
import { BRIEFS_PY } from './chPY';
import { BRIEFS_06 } from './ch06';
import { BRIEFS_05 } from './ch05';
import { BRIEFS_AM } from './chAM';
import { BRIEFS_04 } from './ch04';
import { BRIEFS_03 } from './ch03';
import { BRIEFS_02 } from './ch02';
import { BRIEFS_F } from './chF';
import { BRIEFS_01 } from './ch01';
import { BRIEFS_H5 } from './chH5';
import { BRIEFS_H4 } from './chH4';
import { BRIEFS_H3 } from './chH3';
import { BRIEFS_H2 } from './chH2';
import { BRIEFS_H0 } from './chH0';
import { BRIEFS_W1 } from './chW1';
import { BRIEFS_W2 } from './chW2';
import { BRIEFS_W3 } from './chW3';
import { BRIEFS_W4 } from './chW4';
import { BRIEFS_W5 } from './chW5';
import { BRIEFS_W6 } from './chW6';
import { BRIEFS_W7 } from './chW7';
import { BRIEFS_W8 } from './chW8';
import { BRIEFS_W9 } from './chW9';

export const BRIEFS: Record<string, Brief> = {
  ...BRIEFS_H1,
  ...BRIEFS_13,
  ...BRIEFS_SJ,
  ...BRIEFS_GV,
  ...BRIEFS_DS,
  ...BRIEFS_WL,
  ...BRIEFS_IA,
  ...BRIEFS_DF,
  ...BRIEFS_12,
  ...BRIEFS_PT,
  ...BRIEFS_EH,
  ...BRIEFS_11,
  ...BRIEFS_10,
  ...BRIEFS_09,
  ...BRIEFS_SOC,
  ...BRIEFS_08,
  ...BRIEFS_07,
  ...BRIEFS_PY,
  ...BRIEFS_06,
  ...BRIEFS_05,
  ...BRIEFS_AM,
  ...BRIEFS_04,
  ...BRIEFS_03,
  ...BRIEFS_02,
  ...BRIEFS_F,
  ...BRIEFS_01,
  ...BRIEFS_H5,
  ...BRIEFS_H4,
  ...BRIEFS_H3,
  ...BRIEFS_H2,
  ...BRIEFS_H0,
  ...BRIEFS_W1,
  ...BRIEFS_W2,
  ...BRIEFS_W3,
  ...BRIEFS_W4,
  ...BRIEFS_W5,
  ...BRIEFS_W6,
  ...BRIEFS_W7,
  ...BRIEFS_W8,
  ...BRIEFS_W9,
};

export const briefKey = (missionId: string, title: string) => `${missionId}|${title}`;

export function applyBriefs(chapters: readonly Chapter[]): void {
  for (const ch of chapters)
    for (const m of ch.missions)
      for (const s of m.steps) if (s.kind === 'task' && !s.brief) s.brief = BRIEFS[briefKey(m.id, s.title)];
  attachPreps(chapters);
}

/**
 * Ogni lezione spiega gli esercizi che la seguono, fino alla lezione successiva:
 * perché si fanno, cosa guardare, cosa deve insospettire. Così l'esercizio
 * contiene solo la consegna, e la teoria si legge tutta prima di metterla in pratica.
 */
export function attachPreps(chapters: readonly Chapter[]): void {
  for (const ch of chapters)
    for (const m of ch.missions) {
      let lesson: Extract<Step, { kind: 'lesson' }> | null = null;
      const tasks = m.steps.filter((x) => x.kind === 'task');
      for (const s of m.steps) {
        if (s.kind === 'lesson') {
          lesson = s;
          lesson.preps = [];
        } else if (s.kind === 'task' && s.brief && lesson) lesson.preps!.push({ title: s.title, brief: s.brief, goal: s.objective, n: tasks.indexOf(s) + 1, of: tasks.length });
      }
    }
}
