// Statistiche di studio: facoltative, spente di serie, solo su questo dispositivo.
// Stanno in una chiave a parte del localStorage: non entrano nel salvataggio, quindi non
// finiscono nel backup né nella sincronizzazione. Nessun nome, nessun invio in rete.
// Servono a vedere dove ci si blocca e quali domande si sbagliano più spesso.

export interface StepStat {
  /** comandi sbagliati o risposte errate */
  err: number;
  /** suggerimenti aperti */
  hints: number;
  /** passo superato */
  done: boolean;
}

export interface QStat {
  /** testo breve della domanda, per riconoscerla */
  q: string;
  /** dove compare: missione, verifica, esame */
  where: string;
  wrong: number;
  seen: number;
}

export interface Stats {
  on: boolean;
  since: number;
  /** chiave: "idMissione:passo" */
  steps: Record<string, StepStat>;
  /** chiave: impronta del testo della domanda */
  qs: Record<string, QStat>;
}

const KEY = 'nc-stats';
/** quante domande tenere al massimo (le meno utili escono per prime) */
export const MAX_QS = 600;

export function emptyStats(day = 0): Stats {
  return { on: false, since: day, steps: {}, qs: {} };
}

function store(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadStats(): Stats {
  try {
    const raw = store()?.getItem(KEY);
    if (!raw) return emptyStats();
    const s = JSON.parse(raw) as Partial<Stats>;
    return { on: !!s.on, since: s.since ?? 0, steps: s.steps ?? {}, qs: s.qs ?? {} };
  } catch {
    return emptyStats();
  }
}

export function saveStats(s: Stats): void {
  try {
    store()?.setItem(KEY, JSON.stringify(s));
  } catch {
    /* spazio pieno o archivio bloccato: le statistiche non sono essenziali */
  }
}

/** Accende o spegne. Spegnere cancella tutto: niente dati che restano senza motivo. */
export function setStatsOn(on: boolean, day: number): Stats {
  const s = on ? { ...emptyStats(day), on: true } : emptyStats(day);
  saveStats(s);
  return s;
}

export function clearStats(day: number): Stats {
  const s = loadStats();
  const fresh = { ...emptyStats(day), on: s.on };
  saveStats(fresh);
  return fresh;
}

function qKey(question: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < question.length; i++) {
    h ^= question.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

function short(q: string): string {
  const plain = q.replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim();
  return plain.length > 140 ? plain.slice(0, 137) + '…' : plain;
}

type Ev =
  | { t: 'step-error'; mission: string; step: number }
  | { t: 'step-hint'; mission: string; step: number }
  | { t: 'step-done'; mission: string; step: number }
  | { t: 'answer'; question: string; where: string; ok: boolean };

/** Registra un evento. Se le statistiche sono spente non fa nulla. */
export function track(ev: Ev, s: Stats = loadStats(), persist = true): Stats {
  if (!s.on) return s;
  if (ev.t === 'answer') {
    const k = qKey(ev.question);
    const q = (s.qs[k] ??= { q: short(ev.question), where: ev.where, wrong: 0, seen: 0 });
    q.seen++;
    if (!ev.ok) q.wrong++;
    q.where = ev.where;
    const keys = Object.keys(s.qs);
    if (keys.length > MAX_QS) {
      // escono le domande viste meno e sbagliate meno
      keys.sort((a, b) => s.qs[a].wrong - s.qs[b].wrong || s.qs[a].seen - s.qs[b].seen);
      for (const x of keys.slice(0, keys.length - MAX_QS)) if (x !== k) delete s.qs[x];
    }
  } else {
    const st = (s.steps[`${ev.mission}:${ev.step}`] ??= { err: 0, hints: 0, done: false });
    if (ev.t === 'step-error') st.err++;
    else if (ev.t === 'step-hint') st.hints++;
    else st.done = true;
  }
  if (persist) saveStats(s);
  return s;
}

export interface StuckStep {
  mission: string;
  step: number;
  err: number;
  hints: number;
  done: boolean;
  /** peso: errori più suggerimenti (un suggerimento vale due errori) */
  weight: number;
}

/** I passi dove ti sei bloccato di più, dal peggiore. */
export function stuckSteps(s: Stats, n = 10): StuckStep[] {
  return Object.entries(s.steps)
    .map(([k, v]) => {
      const i = k.lastIndexOf(':');
      return { mission: k.slice(0, i), step: Number(k.slice(i + 1)), ...v, weight: v.err + 2 * v.hints };
    })
    .filter((x) => x.weight >= 2)
    .sort((a, b) => b.weight - a.weight || a.mission.localeCompare(b.mission))
    .slice(0, n);
}

/** Le domande sbagliate più spesso (almeno una volta), dal peggiore. */
export function hardQuestions(s: Stats, n = 10): (QStat & { rate: number })[] {
  return Object.values(s.qs)
    .filter((q) => q.wrong > 0)
    .map((q) => ({ ...q, rate: q.wrong / q.seen }))
    .sort((a, b) => b.wrong - a.wrong || b.rate - a.rate)
    .slice(0, n);
}

export function totals(s: Stats): { steps: number; errors: number; hints: number; answers: number; wrong: number } {
  const st = Object.values(s.steps);
  const qs = Object.values(s.qs);
  return {
    steps: st.filter((x) => x.done).length,
    errors: st.reduce((a, x) => a + x.err, 0),
    hints: st.reduce((a, x) => a + x.hints, 0),
    answers: qs.reduce((a, x) => a + x.seen, 0),
    wrong: qs.reduce((a, x) => a + x.wrong, 0),
  };
}

/**
 * Riepilogo anonimo da condividere volontariamente (per esempio con chi tiene un corso):
 * niente nome, niente comandi scritti, solo conteggi per passo e per domanda.
 */
export function anonymousExport(s: Stats): string {
  return JSON.stringify({
    formato: 'nc-stats-1',
    da: s.since,
    passi: stuckSteps(s, 50).map((x) => ({ passo: `${x.mission}:${x.step}`, errori: x.err, suggerimenti: x.hints })),
    domande: hardQuestions(s, 50).map((q) => ({ domanda: q.q, dove: q.where, sbagliate: q.wrong, viste: q.seen })),
  });
}
