// La spiegazione degli esercizi, dentro la lezione che li precede:
// perché si fanno, cosa guardare nel risultato, cosa deve insospettire.
import type { Prep } from '../game/types';
import { inline, renderMarkup } from './markup';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function think(q: string, body: string): string {
  return `<details class="think"><summary><span class="ico">🤔</span><span class="think-q">${q}</span><span class="think-tap">Pensaci, poi tocca per la risposta</span></summary><div class="think-a">${body}</div></details>`;
}

const plain = (s: string) => s.replace(/\s*[.:]\s*$/, '');

function prepHtml(p: Prep): string {
  const b = p.brief;
  const which = p.n && p.of ? `Esercizio ${p.n} di ${p.of}` : 'Esercizio';
  const name = `«${esc(p.title)}»`;
  // prima si prova a rispondere, poi si legge: anche un tentativo sbagliato aiuta a ricordare
  // la risposta giusta (effetto del pre-test, Richland, Kornell e Kao, 2009)
  const qWhy = p.goal
    ? `Secondo te, perché in un lavoro vero serve fare questo: «${inline(plain(p.goal))}»?`
    : `Secondo te, a cosa serve l'esercizio ${name} in un lavoro vero?`;
  const qRed = `Prova a immaginarlo tu: nel risultato dell'esercizio ${name}, cosa ti farebbe pensare a un attacco o a un errore?`;
  return `<section class="prep">
    <h3 class="prep-t"><span class="prep-k">${which}</span> ${esc(p.title)}</h3>
    ${p.goal ? `<p class="prep-goal"><span class="br-h">Cosa ti chiederà</span>${inline(p.goal)}</p>` : ''}
    <div class="br-sec br-why"><span class="br-h">Perché lo fai</span>${think(qWhy, renderMarkup(b.why))}</div>
    <div class="br-sec br-look"><span class="br-h">Cosa guardare nel risultato</span>${renderMarkup(b.look)}</div>
    ${b.red?.length ? `<div class="br-sec br-red"><span class="br-h">⚠ Cosa deve insospettirti</span>${think(qRed, `<ul>${b.red.map((r) => `<li>${inline(r)}</li>`).join('')}</ul>`)}</div>` : ''}
  </section>`;
}

export function prepsHtml(preps: readonly Prep[] | undefined): string {
  if (!preps?.length) return '';
  const head = preps.length === 1 ? 'Prima del prossimo esercizio' : `Prima dei prossimi ${preps.length} esercizi`;
  return `<div class="preps"><div class="preps-h">🎯 ${head}: cosa farai, perché, cosa cercare</div>${preps.map((p) => prepHtml(p)).join('')}</div>`;
}
