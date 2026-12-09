// Difficoltà delle domande: dichiarata da chi le scrive (campo d), altrimenti stimata dal testo.

export type Diff = 1 | 2 | 3;

export const DIFF_LABEL: Record<Diff, string> = { 1: 'base', 2: 'intermedia', 3: 'avanzata' };
export const diffDots = (d: Diff) => '●'.repeat(d) + '○'.repeat(3 - d);

interface QLike {
  question: string;
  options: readonly string[];
  explain?: string;
  d?: Diff;
}

/**
 * Stima: scenari lunghi, negazioni, opzioni lunghe o di codice, domande sul perché
 * e confronti tra concetti vicini pesano di più.
 */
export function estDifficulty(q: QLike): Diff {
  if (q.d) return q.d;
  const text = q.question;
  let s = 0;
  if (text.length > 160) s += 1;
  else if (text.length > 90) s += 0.5;
  if (/\b(NON|non è|MAI|tranne|eccetto)\b/.test(text)) s += 0.75;
  if (/^(perché|come mai)\b/i.test(text.trim()) || /\bperché\b.*\?$/i.test(text)) s += 0.5;
  if (/differenza|meglio|più (efficace|sicur|adatt)|prima cosa|per primo/i.test(text)) s += 0.75;
  const avg = q.options.reduce((a, o) => a + o.length, 0) / Math.max(1, q.options.length);
  if (avg > 45) s += 0.75;
  else if (avg > 28) s += 0.25;
  if (q.options.filter((o) => o.includes('`')).length >= 3 && q.options.some((o) => o.includes('|'))) s += 0.5;
  return s < 0.75 ? 1 : s < 1.75 ? 2 : 3;
}

/** Riepilogo per difficoltà: [giuste, totali] per livello. */
export function byDifficulty<T extends QLike & { correct: number }>(qs: readonly T[], answers: readonly (number | null)[]): Record<Diff, [number, number]> {
  const out: Record<Diff, [number, number]> = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
  qs.forEach((q, i) => {
    const d = estDifficulty(q);
    out[d][1]++;
    if (answers[i] === q.correct) out[d][0]++;
  });
  return out;
}
