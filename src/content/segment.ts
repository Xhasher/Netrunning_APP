// Lezioni brevi, una cosa alla volta (principio di segmentazione, Mayer):
// chi è alle prime armi capisce di più se una spiegazione lunga arriva a pezzi,
// ognuno letto con calma prima del successivo, e se la spiegazione di un esercizio
// sta subito prima dell'esercizio. Qui, dopo che il corso è stato montato:
// - le lezioni troppo lunghe si dividono in due parti, a un titoletto;
// - la spiegazione di ogni esercizio ("perché lo fai, cosa guardare, cosa deve
//   insospettirti") va nella lezione subito prima, se è corta; altrimenti in una
//   lezione breve tutta sua, subito prima dell'esercizio.
// I passi nuovi portano "since", così i progressi salvati restano sullo stesso passo.

import type { Chapter, LessonStep, Step } from '../game/types';

export const SEGMENT_VER = 32;
/** oltre questa lunghezza (caratteri del testo) una lezione si divide in due */
export const SPLIT_AT = 2200;
/** una lezione accoglie la spiegazione dell'esercizio solo se resta sotto questa lunghezza */
export const ROOM = 2400;

const prepLen = (p: NonNullable<LessonStep['preps']>[number]) => p.brief.why.length + p.brief.look.length + (p.brief.red ?? []).join(' ').length;

/** Punti in cui si può dividere: righe-titoletto **...** fuori dai blocchi di codice. */
function splitPoint(body: string): number {
  const lines = body.split('\n');
  let fence = false;
  let pos = 0;
  const cand: number[] = [];
  for (const l of lines) {
    if (/^```/.test(l)) fence = !fence;
    else if (!fence && /^\*\*[^*].*\*\*$/.test(l.trim()) && pos > 0) cand.push(pos);
    pos += l.length + 1;
  }
  const half = body.length / 2;
  const ok = cand.filter((c) => c > body.length * 0.3 && c < body.length * 0.8);
  if (!ok.length) return -1;
  return ok.reduce((a, b) => (Math.abs(b - half) < Math.abs(a - half) ? b : a));
}

function splitLesson(s: LessonStep): LessonStep[] {
  if (s.body.length <= SPLIT_AT) return [s];
  const at = splitPoint(s.body);
  if (at < 0) return [s];
  const first = s.body.slice(0, at).trimEnd();
  const second = s.body.slice(at).trimStart();
  const part2: LessonStep = { kind: 'lesson', title: `${s.title} (2/2)`, body: second, since: SEGMENT_VER, auto: 'parte', ...(s.scheda ? { scheda: s.scheda } : {}) };
  s.title = `${s.title} (1/2)`;
  s.body = first;
  return [s, part2];
}

export function segmentLessons(chapters: readonly Chapter[]): void {
  for (const ch of chapters)
    for (const m of ch.missions) {
      const out: Step[] = [];
      const tasks = m.steps.filter((x) => x.kind === 'task');
      for (const s of m.steps) {
        if (s.kind === 'lesson') {
          // le spiegazioni degli esercizi si rimettono una per una, davanti a ciascun esercizio
          s.preps = [];
          out.push(...splitLesson(s));
          continue;
        }
        if (s.kind === 'task' && s.brief) {
          const prep = { title: s.title, brief: s.brief, goal: s.objective, n: tasks.indexOf(s) + 1, of: tasks.length };
          const prev = out[out.length - 1];
          const len = prev?.kind === 'lesson' ? prev.body.length + (prev.preps ?? []).reduce((a, p) => a + prepLen(p), 0) : Infinity;
          if (prev?.kind === 'lesson' && !(prev.preps ?? []).length && len + prepLen(prep) <= ROOM) prev.preps = [prep];
          else out.push({ kind: 'lesson', title: `Cosa farai · ${s.title}`, body: '', preps: [prep], since: SEGMENT_VER, auto: 'prep' });
        }
        out.push(s);
      }
      m.steps = out;
    }
}
