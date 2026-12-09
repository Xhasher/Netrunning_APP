// Correzione delle domande pratiche interattive, con credito parziale.

import { PBQ, type Pbq } from '../content/pbq';
import { CERTS } from '../content/objectives';
import { objectiveOf } from './objectives';
import { shuffle } from './cards';

type Rnd = () => number;

export interface PbqAnswer {
  /** ordina: indici di p.items nell'ordine dato */
  order?: number[];
  /** abbina: per ogni coppia, il testo scelto a destra (null = nessuno) */
  match?: (string | null)[];
  /** scegli: righe selezionate */
  pick?: number[];
  /** completa: testo scritto */
  fill?: string;
}

const norm = (s: string) => s.trim().replace(/\s+/g, ' ');

/** Credito da 0 a 1. */
export function gradePbq(p: Pbq, a: PbqAnswer): number {
  switch (p.kind) {
    case 'order': {
      // coppie consecutive nell'ordine giusto: un solo elemento fuori posto non azzera tutto
      const o = a.order ?? [];
      if (o.length !== p.items.length) return 0;
      let ok = 0;
      for (let i = 0; i + 1 < o.length; i++) if (o[i + 1] === o[i] + 1) ok++;
      return ok / (o.length - 1);
    }
    case 'match': {
      const m = a.match ?? [];
      return p.pairs.filter(([, r], i) => m[i] === r).length / p.pairs.length;
    }
    case 'pick': {
      const s = new Set(a.pick ?? []);
      const hit = p.correct.filter((i) => s.has(i)).length;
      const wrong = [...s].filter((i) => !p.correct.includes(i)).length;
      return Math.max(0, (hit - wrong) / p.correct.length);
    }
    case 'fill': {
      const g = norm(a.fill ?? '');
      return p.answers.some((x) => norm(x) === g) ? 1 : 0;
    }
  }
}

/** La risposta è stata data (per contare le domande senza risposta all'esame). */
export function pbqAnswered(p: Pbq, a: PbqAnswer, touched: boolean): boolean {
  if (p.kind === 'fill') return !!a.fill?.trim();
  if (p.kind === 'match') return (a.match ?? []).some((x) => x !== null);
  if (p.kind === 'pick') return (a.pick ?? []).length > 0;
  return touched;
}

/** Un ordine di partenza mescolato, mai già giusto. */
export function startOrder(n: number, rnd: Rnd = Math.random): number[] {
  const ids = [...Array(n).keys()];
  for (let k = 0; k < 10; k++) {
    const o = shuffle(ids, rnd);
    if (o.some((x, i) => x !== i)) return o;
  }
  return ids.reverse();
}

/** Domande pratiche di un insieme di capitoli. */
export function pbqOf(chapters: readonly string[]): Pbq[] {
  const set = new Set(chapters);
  return PBQ.filter((p) => set.has(p.chapter));
}

export function pbqText(p: Pbq): string {
  const parts = p.kind === 'order' ? p.items : p.kind === 'match' ? p.pairs.flat() : p.kind === 'pick' ? p.lines : p.answers;
  return `${p.title} ${p.prompt} ${parts.join(' ')} ${p.explain}`;
}

export interface CertPbq {
  p: Pbq;
  domain: string;
  obj: string;
}

/** Domande pratiche che rientrano in una certificazione, con dominio e obiettivo. */
export function certPbqPool(certId: 'secplus' | 'ejpt'): CertPbq[] {
  const cert = CERTS.find((c) => c.id === certId)!;
  const out: CertPbq[] = [];
  for (const p of PBQ) {
    const m = objectiveOf(cert, p.chapter, pbqText(p));
    if (m) out.push({ p, domain: m.domain, obj: m.obj.id });
  }
  return out;
}

/** k domande pratiche per una simulazione, da domini diversi quando si può. */
export function pickCertPbq(certId: 'secplus' | 'ejpt', k: number, rnd: Rnd = Math.random): CertPbq[] {
  const pool = shuffle(certPbqPool(certId), rnd);
  const out: CertPbq[] = [];
  const doms = new Set<string>();
  for (const x of pool) if (out.length < k && !doms.has(x.domain)) (out.push(x), doms.add(x.domain));
  for (const x of pool) if (out.length < k && !out.includes(x)) out.push(x);
  return out;
}

/** Quante domande pratiche in una simulazione (all'inizio, come all'esame vero). */
export function pbqCount(certId: 'secplus' | 'ejpt', mini: boolean): number {
  return certId === 'secplus' ? (mini ? 2 : 4) : mini ? 1 : 3;
}
