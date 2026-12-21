// Esami simulati: domande da quiz delle missioni, banca di scenari e carte di Memoria,
// bilanciate per capitolo, a tempo, con soglia di superamento come nelle certificazioni.

import { CHAPTERS, chaptersOf } from '../content';
import type { CampaignId } from './types';
import { EXAM_BANK } from '../content/exam-bank';
import { buildCards, exerciseFor, shuffle } from './cards';
import { CERTS, type CertId } from '../content/objectives';
import { objectiveOf } from './objectives';

export interface ExamQ {
  chapter: string;
  question: string;
  options: string[];
  correct: number;
  explain: string;
  /** le opzioni sono codice (da mostrare in monospazio) */
  code?: boolean;
  /** simulazioni di certificazione: dominio e obiettivo della domanda */
  domain?: string;
  obj?: string;
  /** difficoltà dichiarata nella banca (vedi difficulty.ts) */
  d?: 1 | 2 | 3;
}

export type ExamKind = 'parziale' | 'finale' | 'pratico' | CertId;

export interface ExamSpec {
  kind: ExamKind;
  title: string;
  /** numero di domande o di sfide */
  count: number;
  minutes: number;
  /** percentuale minima per superarlo */
  pass: number;
  blurb: string;
  /** simulazione di una certificazione: domande pesate per dominio */
  cert?: CertId;
  /** punteggio in scala, come all'esame vero: [minimo, massimo, soglia] */
  scale?: [number, number, number];
}

export const EXAMS: Record<ExamKind, ExamSpec> = {
  parziale: {
    kind: 'parziale',
    title: 'Esame sui capitoli completati',
    count: 30,
    minutes: 30,
    pass: 75,
    blurb: 'Domande solo sugli argomenti che hai già studiato. Un minuto a domanda, soglia 75%: il ritmo di Security+.',
  },
  finale: {
    kind: 'finale',
    title: 'Esame finale junior',
    count: 60,
    minutes: 60,
    pass: 75,
    blurb: 'Tutto il corso, 60 domande in 60 minuti. Se lo superi con costanza, le basi teoriche per un colloquio da junior ci sono.',
  },
  pratico: {
    kind: 'pratico',
    title: 'Prova pratica a tempo',
    count: 8,
    minutes: 40,
    pass: 75,
    blurb: '8 sfide nel terminale, livello Difficile, senza suggerimenti, 40 minuti. Lo stile delle certificazioni pratiche come eJPT e BTL1.',
  },
  secplus: {
    kind: 'secplus',
    cert: 'secplus',
    title: 'Simulazione Security+',
    count: 90,
    minutes: 90,
    pass: 82,
    scale: [100, 900, 750],
    blurb: '90 domande in 90 minuti, distribuite secondo i pesi dei cinque domini. Punteggio in scala da 100 a 900, soglia 750, come all\'esame vero. Nessun aiuto, nessuna spiegazione fino alla consegna.',
  },
  ejpt: {
    kind: 'ejpt',
    cert: 'ejpt',
    title: 'Simulazione eJPT (teoria)',
    count: 35,
    minutes: 60,
    pass: 70,
    blurb: '35 domande come quelle che l\'esame pone sul laboratorio, distribuite tra le quattro aree. Soglia 70%. Il laboratorio vero va allenato a parte: qui si verifica il ragionamento.',
  },
  aplus: {
    kind: 'aplus',
    cert: 'aplus',
    title: 'Simulazione A+ Core 2',
    count: 90,
    minutes: 90,
    pass: 75,
    scale: [100, 900, 700],
    blurb: '90 domande in 90 minuti, distribuite secondo i pesi dei quattro domini della prova Core 2. Punteggio in scala da 100 a 900, soglia 700, come all\'esame vero.',
  },
};

type Rnd = () => number;

function fromOptions(chapter: string, question: string, options: string[], correct: number, explain: string, rnd: Rnd): ExamQ {
  const order = shuffle(options.map((_, i) => i), rnd);
  return { chapter, question, options: order.map((i) => options[i]), correct: order.indexOf(correct), explain };
}

/** Tutte le domande disponibili. Con onlyDone, solo dai capitoli con almeno una missione completata. */
export function examPool(
  completed: readonly string[],
  known: readonly string[],
  onlyDone: boolean,
  campaign: CampaignId = 'cyber',
  rnd: Rnd = Math.random,
): ExamQ[] {
  // solo i capitoli della campagna in corso: un esame di Cybersecurity non chiede di web hacking e viceversa
  const chapters = chaptersOf(campaign);
  const allIds = chapters.flatMap((c) => c.missions.map((m) => m.id));
  const inCampaign = new Set(allIds);
  const done = new Set(completed.filter((id) => inCampaign.has(id)));
  const studied = new Set(chapters.filter((c) => c.missions.some((m) => done.has(m.id))).map((c) => c.id));
  const pool: ExamQ[] = [];

  for (const c of chapters)
    for (const m of c.missions) {
      if (onlyDone && !done.has(m.id)) continue;
      for (const s of m.steps) if (s.kind === 'quiz') pool.push(fromOptions(c.id, s.question, s.options, s.correct, s.explain, rnd));
    }
  const chIds = new Set(chapters.map((c) => c.id));
  for (const q of EXAM_BANK) if (chIds.has(q.chapter) && (!onlyDone || studied.has(q.chapter))) pool.push({ ...fromOptions(q.chapter, q.question, q.options, q.correct, q.explain, rnd), ...(q.d ? { d: q.d } : {}) });

  // carte di Memoria a scelta multipla (solo codici e concetti, non i comandi)
  const cards = buildCards(onlyDone ? [...done] : allIds, onlyDone ? known : []).filter((c) => c.kind === 'fact');
  for (const card of cards) {
    const ex = exerciseFor(card, 0, rnd);
    if (ex.type !== 'choice') continue;
    pool.push({
      chapter: 'memoria',
      question: ex.prompt,
      options: ex.options,
      correct: ex.correct,
      code: ex.optionsCode,
      explain: card.note ? `Risposta: **${card.answer}** (${card.note}).` : `Risposta: **${card.answer}**.`,
    });
  }
  return pool;
}

/**
 * Sceglie n domande bilanciando i capitoli: a turno una per capitolo, in ordine casuale,
 * con al massimo un quarto di domande dalle carte di Memoria.
 */
export function buildExam(pool: readonly ExamQ[], n: number, rnd: Rnd = Math.random): ExamQ[] {
  const byCh = new Map<string, ExamQ[]>();
  for (const q of shuffle(pool, rnd)) {
    const l = byCh.get(q.chapter) ?? [];
    l.push(q);
    byCh.set(q.chapter, l);
  }
  const maxMemory = Math.floor(n / 4);
  const out: ExamQ[] = [];
  let memory = 0;
  const chapters = shuffle([...byCh.keys()], rnd);
  while (out.length < n) {
    let added = false;
    for (const ch of chapters) {
      if (out.length >= n) break;
      if (ch === 'memoria' && memory >= maxMemory) continue;
      const q = byCh.get(ch)!.shift();
      if (!q) continue;
      out.push(q);
      if (ch === 'memoria') memory++;
      added = true;
    }
    if (!added) break;
  }
  return shuffle(out, rnd);
}

export interface ExamResult {
  score: number;
  total: number;
  pct: number;
  passed: boolean;
  /** per capitolo: [giuste, totali] */
  byChapter: [string, number, number][];
}

export function grade(qs: readonly ExamQ[], answers: readonly (number | null)[], pass: number): ExamResult {
  const per = new Map<string, [number, number]>();
  let score = 0;
  qs.forEach((q, i) => {
    const ok = answers[i] === q.correct;
    if (ok) score++;
    const cur = per.get(q.chapter) ?? [0, 0];
    per.set(q.chapter, [cur[0] + (ok ? 1 : 0), cur[1] + 1]);
  });
  const pct = qs.length ? Math.round((score / qs.length) * 100) : 0;
  const order = new Map(CHAPTERS.map((c, i) => [c.id, i]));
  const byChapter = [...per].map(([ch, [ok, tot]]) => [ch, ok, tot] as [string, number, number]).sort((a, b) => (order.get(a[0]) ?? 99) - (order.get(b[0]) ?? 99));
  return { score, total: qs.length, pct, passed: pct >= pass, byChapter };
}

export function chapterName(id: string): string {
  if (id === 'memoria') return 'Codici e concetti';
  const c = CHAPTERS.find((x) => x.id === id);
  return c ? `${c.code} · ${c.title}` : id;
}

export interface ExamRecord {
  kind: ExamKind;
  /** campagna dell'esame teorico (assente nei salvataggi vecchi = cyber) */
  campaign?: CampaignId;
  /** giorno (vedi today()) */
  day: number;
  score: number;
  total: number;
  pct: number;
  passed: boolean;
  /** secondi impiegati */
  secs: number;
  /** simulazione ridotta (un terzo delle domande e del tempo) */
  mini?: boolean;
  /** simulazioni di certificazione: per dominio [giuste, totali] */
  byDomain?: Record<string, [number, number]>;
  /** simulazioni di certificazione: per obiettivo [giuste, totali] */
  byObj?: Record<string, [number, number]>;
  /** punteggio in scala */
  scaled?: number;
}

/** Tutte le domande di una certificazione, con dominio e obiettivo (dai capitoli di entrambe le campagne). */
export function certPool(certId: CertId, rnd: Rnd = Math.random): ExamQ[] {
  const cert = CERTS.find((c) => c.id === certId)!;
  const pool = (['cyber', 'eh', 'it'] as const).flatMap((c) => examPool([], [], false, c, rnd)).filter((q) => q.chapter !== 'memoria');
  const seen = new Set<string>();
  const out: ExamQ[] = [];
  for (const q of pool) {
    if (seen.has(q.question)) continue;
    const m = objectiveOf(cert, q.chapter, `${q.question} ${q.options.join(' ')} ${q.explain}`);
    if (!m) continue;
    seen.add(q.question);
    out.push({ ...q, domain: m.domain, obj: m.obj.id });
  }
  return out;
}

/** Quante domande per dominio, secondo i pesi (metodo dei resti più grandi). */
export function quotas(weights: [string, number][], n: number): Record<string, number> {
  const tot = weights.reduce((s, [, w]) => s + w, 0);
  const raw = weights.map(([id, w]) => [id, (w / tot) * n] as const);
  const q: Record<string, number> = Object.fromEntries(raw.map(([id, x]) => [id, Math.floor(x)]));
  let left = n - Object.values(q).reduce((s, x) => s + x, 0);
  for (const [id] of [...raw].sort((a, b) => (b[1] % 1) - (a[1] % 1))) {
    if (left-- <= 0) break;
    q[id]++;
  }
  return q;
}

/** Una simulazione: n domande pesate per dominio, obiettivi il più possibile vari. */
export function buildCertExam(certId: CertId, n: number, rnd: Rnd = Math.random): ExamQ[] {
  const cert = CERTS.find((c) => c.id === certId)!;
  const pool = shuffle(certPool(certId, rnd), rnd);
  const q = quotas(cert.domains.map((d) => [d.id, d.weight]), n);
  const out: ExamQ[] = [];
  for (const d of cert.domains) {
    // a turno un obiettivo alla volta, così il dominio non si riempie di domande sullo stesso tema
    const byObj = new Map<string, ExamQ[]>();
    for (const x of pool.filter((x) => x.domain === d.id)) byObj.set(x.obj!, [...(byObj.get(x.obj!) ?? []), x]);
    const lists = shuffle([...byObj.values()], rnd);
    let took = 0;
    while (took < q[d.id] && lists.some((l) => l.length))
      for (const l of lists) {
        if (took >= q[d.id]) break;
        const x = l.shift();
        if (x) {
          out.push(x);
          took++;
        }
      }
  }
  return shuffle(out, rnd);
}

export interface CertResult {
  byDomain: Record<string, [number, number]>;
  byObj: Record<string, [number, number]>;
  scaled?: number;
}

/** `extra`: domande pratiche, con il loro credito parziale (da 0 a 1). */
export function gradeCert(spec: ExamSpec, qs: readonly ExamQ[], answers: readonly (number | null)[], extra: readonly { domain: string; obj: string; credit: number }[] = []): CertResult {
  const byDomain: Record<string, [number, number]> = {};
  const byObj: Record<string, [number, number]> = {};
  qs.forEach((q, i) => {
    const ok = answers[i] === q.correct ? 1 : 0;
    if (q.domain) byDomain[q.domain] = [(byDomain[q.domain]?.[0] ?? 0) + ok, (byDomain[q.domain]?.[1] ?? 0) + 1];
    if (q.obj) byObj[q.obj] = [(byObj[q.obj]?.[0] ?? 0) + ok, (byObj[q.obj]?.[1] ?? 0) + 1];
  });
  for (const x of extra) {
    byDomain[x.domain] = [(byDomain[x.domain]?.[0] ?? 0) + x.credit, (byDomain[x.domain]?.[1] ?? 0) + 1];
    byObj[x.obj] = [(byObj[x.obj]?.[0] ?? 0) + x.credit, (byObj[x.obj]?.[1] ?? 0) + 1];
  }
  const right = qs.filter((q, i) => answers[i] === q.correct).length + extra.reduce((s, x) => s + x.credit, 0);
  const n = qs.length + extra.length;
  const scaled = spec.scale && n ? Math.round(spec.scale[0] + (spec.scale[1] - spec.scale[0]) * (right / n)) : undefined;
  return { byDomain, byObj, scaled };
}
