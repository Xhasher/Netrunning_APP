// Indice di prontezza: per ogni dominio di una certificazione, quanto sei pronto all'esame.
// Mette insieme le simulazioni recenti (la prova più vicina all'esame vero) e la padronanza
// dal corso (verifiche di fine capitolo). "Pronto" richiede sempre la conferma delle simulazioni.

import { CHAPTERS } from '../content';
import type { Cert, Objective } from '../content/objectives';
import type { ExamRecord } from './exam';
import { certStatus, type Progress } from './objectives';

export type Ready = 'pronto' | 'quasi' | 'non-ancora' | 'da-valutare';

export const READY_LABEL: Record<Ready, string> = {
  pronto: 'pronto',
  quasi: 'quasi',
  'non-ancora': 'non ancora',
  'da-valutare': 'serve una simulazione',
};

/** domande di simulazione su un dominio necessarie perché il giudizio conti */
export const MIN_EVIDENCE = 12;
/** simulazioni considerate: le più recenti, entro questi giorni */
export const WINDOW_DAYS = 45;

export interface DomainReady {
  id: string;
  name: string;
  weight: number;
  /** percentuale nelle simulazioni recenti (null se nessuna domanda) */
  sim: number | null;
  /** domande di simulazione considerate */
  evidence: number;
  course: number;
  score: number;
  state: Ready;
}

export interface Advice {
  text: string;
  /** capitolo da aprire (teoria o verifica) */
  chapter?: string;
  kind: 'teoria' | 'verifica' | 'simulazione';
}

export interface Readiness {
  domains: DomainReady[];
  score: number;
  state: Ready;
  /** l'esame vero si può prenotare: tutti i domini pronti e le ultime due simulazioni complete superate */
  book: boolean;
  advice: Advice[];
  sims: number;
}

export function readiness(cert: Cert, p: Progress, exams: readonly ExamRecord[], day: number): Readiness {
  const recent = exams.filter((e) => e.kind === cert.id && e.byDomain && day - e.day <= WINDOW_DAYS).slice(-6);
  const course = certStatus(cert, p);
  const domains: DomainReady[] = course.domains.map((d) => {
    let ok = 0;
    let tot = 0;
    // le simulazioni più recenti pesano di più
    recent.forEach((e, i) => {
      const w = 1 + i / Math.max(1, recent.length - 1);
      const [a, b] = e.byDomain![d.id] ?? [0, 0];
      ok += a * w;
      tot += b * w;
    });
    const evidence = recent.reduce((s, e) => s + (e.byDomain![d.id]?.[1] ?? 0), 0);
    const sim = tot ? Math.round((ok / tot) * 100) : null;
    const score = sim === null ? Math.round(d.mastery * 0.6) : Math.round(sim * 0.65 + d.mastery * 0.35);
    const state: Ready = sim === null || evidence < MIN_EVIDENCE ? (score < 50 && sim !== null ? 'non-ancora' : 'da-valutare') : score >= 80 ? 'pronto' : score >= 65 ? 'quasi' : 'non-ancora';
    return { id: d.id, name: d.name, weight: d.weight, sim, evidence, course: d.mastery, score, state };
  });
  const tw = domains.reduce((s, d) => s + d.weight, 0);
  const score = Math.round(domains.reduce((s, d) => s + d.score * d.weight, 0) / tw);
  const state: Ready = domains.some((d) => d.state === 'da-valutare') ? 'da-valutare' : domains.every((d) => d.state === 'pronto') ? 'pronto' : domains.some((d) => d.state === 'non-ancora') ? 'non-ancora' : 'quasi';
  const fulls = exams.filter((e) => e.kind === cert.id && e.byDomain && !e.mini).slice(-2);
  const book = state === 'pronto' && fulls.length === 2 && fulls.every((e) => e.passed);
  return { domains, score, state, book, advice: adviceFor(cert, p, recent, domains), sims: recent.length };
}

/** Tre consigli concreti, dal dominio più debole (pesato per importanza). */
function adviceFor(cert: Cert, p: Progress, recent: readonly ExamRecord[], domains: DomainReady[]): Advice[] {
  const out: Advice[] = [];
  if (!recent.length) out.push({ kind: 'simulazione', text: `Fai una simulazione ridotta di ${cert.short}: senza simulazioni l'indice si basa solo sul corso e non può dirti "pronto".` });
  const byObj: Record<string, [number, number]> = {};
  for (const e of recent) for (const [k, [a, b]] of Object.entries(e.byObj ?? {})) byObj[k] = [(byObj[k]?.[0] ?? 0) + a, (byObj[k]?.[1] ?? 0) + b];
  const weakDomains = [...domains].filter((d) => d.state !== 'pronto').sort((a, b) => a.score - b.score || b.weight - a.weight);
  const objs = (id: string) => cert.domains.find((d) => d.id === id)!.objectives;
  for (const d of weakDomains) {
    if (out.length >= 3) break;
    // l'obiettivo più debole del dominio: prima quelli sbagliati in simulazione, poi quelli non studiati
    const scored = objs(d.id)
      .filter((o) => o.chapters.some((c) => CHAPTERS.some((x) => x.id === c)))
      .map((o) => ({ o, sc: byObj[o.id] ? byObj[o.id][0] / byObj[o.id][1] : courseScore(o, p) / 100 }))
      .sort((a, b) => a.sc - b.sc);
    const w = scored[0];
    if (!w) continue;
    const ch = w.o.chapters.find((c) => CHAPTERS.some((x) => x.id === c))!;
    const t = p.chTests[ch];
    const code = CHAPTERS.find((x) => x.id === ch)!.code;
    out.push(
      t?.passed
        ? { kind: 'teoria', chapter: ch, text: `Dominio ${d.id}: ripassa l'obiettivo ${w.o.id} (${w.o.title}). Rileggi la teoria del capitolo ${code}.` }
        : { kind: 'verifica', chapter: ch, text: `Dominio ${d.id}: l'obiettivo ${w.o.id} (${w.o.title}) si rinforza chiudendo la verifica del capitolo ${code}.` },
    );
  }
  if (out.length < 3 && recent.length) out.push({ kind: 'simulazione', text: 'Rifai una simulazione completa: due superate di fila, con tutti i domini pronti, sono il segnale per prenotare l\'esame.' });
  return out.slice(0, 3);
}

function courseScore(o: Objective, p: Progress): number {
  const ts = o.chapters.map((c) => p.chTests[c]?.best ?? 0);
  return ts.length ? Math.max(...ts) : 0;
}
