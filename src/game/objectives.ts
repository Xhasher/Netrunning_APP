// Copertura e padronanza degli obiettivi d'esame, calcolate dai progressi nel corso.
// Copertura: l'obiettivo è trattato da almeno un capitolo. Padronanza: quanto lo sai, dai
// risultati delle verifiche di fine capitolo dei capitoli che lo coprono.

import { CHAPTERS } from '../content';
import { CERTS, type Cert, type Objective } from '../content/objectives';
import type { ChapterTestRecord } from './chaptertest';

export type ObjState = 'gap' | 'todo' | 'studying' | 'ok' | 'strong';

export const OBJ_STATE: Record<ObjState, string> = {
  gap: 'non ancora nel corso',
  todo: 'da studiare',
  studying: 'in studio',
  ok: 'padroneggiato',
  strong: 'solido',
};

export interface ObjStatus {
  obj: Objective;
  state: ObjState;
  /** 0-100 */
  mastery: number;
  /** capitoli dell'obiettivo con almeno una missione fatta */
  studied: string[];
}

export interface Progress {
  completed: readonly string[];
  chTests: Record<string, ChapterTestRecord>;
}

const chapterById = new Map(CHAPTERS.map((c) => [c.id, c]));

/** Quanto conta un capitolo per la padronanza: verifica superata = il suo punteggio; solo missioni = al massimo 40. */
function chapterScore(chId: string, p: Progress): number {
  const ch = chapterById.get(chId);
  if (!ch) return 0;
  const t = p.chTests[chId];
  if (t?.passed) return t.best;
  const done = ch.missions.filter((m) => p.completed.includes(m.id)).length / ch.missions.length;
  return Math.round(Math.max(done * 40, t ? Math.min(t.best, 60) : 0));
}

export function objectiveStatus(obj: Objective, p: Progress): ObjStatus {
  const chs = obj.chapters.filter((c) => chapterById.has(c));
  if (!chs.length) return { obj, state: 'gap', mastery: 0, studied: [] };
  const studied = chs.filter((c) => chapterById.get(c)!.missions.some((m) => p.completed.includes(m.id)) || p.chTests[c]);
  // basta conoscerlo bene da un capitolo: conta il migliore
  const mastery = Math.max(...chs.map((c) => chapterScore(c, p)));
  const state: ObjState = !studied.length ? 'todo' : mastery >= 90 ? 'strong' : mastery >= 80 ? 'ok' : 'studying';
  return { obj, state, mastery, studied };
}

export interface DomainStatus {
  id: string;
  name: string;
  weight: number;
  objectives: ObjStatus[];
  /** obiettivi trattati dal corso / totali */
  coverage: number;
  mastery: number;
}

export function certStatus(cert: Cert, p: Progress): { domains: DomainStatus[]; coverage: number; mastery: number; gaps: Objective[] } {
  const domains = cert.domains.map((d) => {
    const objectives = d.objectives.map((ob) => objectiveStatus(ob, p));
    const coverage = objectives.filter((x) => x.state !== 'gap').length / objectives.length;
    const mastery = Math.round(objectives.reduce((s, x) => s + x.mastery, 0) / objectives.length);
    return { id: d.id, name: d.name, weight: d.weight, objectives, coverage, mastery };
  });
  const tw = domains.reduce((s, d) => s + d.weight, 0);
  return {
    domains,
    coverage: domains.reduce((s, d) => s + d.coverage * d.weight, 0) / tw,
    mastery: Math.round(domains.reduce((s, d) => s + d.mastery * d.weight, 0) / tw),
    gaps: cert.domains.flatMap((d) => d.objectives.filter((ob) => !ob.chapters.length)),
  };
}

/**
 * L'obiettivo di una domanda: tra gli obiettivi che coprono il suo capitolo, quello con più
 * parole chiave nel testo (domanda, risposte, spiegazione). Senza parole in comune, il primo.
 */
export function objectiveOf(cert: Cert, chapter: string, text: string): { domain: string; obj: Objective } | null {
  const low = text.toLowerCase();
  let best: { domain: string; obj: Objective; sc: number; pos: number } | null = null;
  for (const d of cert.domains)
    for (const ob of d.objectives) {
      const pos = ob.chapters.indexOf(chapter);
      if (pos < 0) continue;
      const sc = ob.kw.reduce((s, k) => s + (low.includes(k) ? 1 : 0), 0);
      if (!best || sc > best.sc || (sc === best.sc && pos < best.pos)) best = { domain: d.id, obj: ob, sc, pos };
    }
  return best && { domain: best.domain, obj: best.obj };
}

export const certById = (id: string) => CERTS.find((c) => c.id === id);
