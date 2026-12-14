// La spiegazione degli esercizi, dentro la lezione che li precede:
// perché si fanno, cosa guardare nel risultato, cosa deve insospettire.
import type { Brief } from '../game/types';
import { inline, renderMarkup } from './markup';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function think(q: string, body: string): string {
  return `<details class="think"><summary><span class="ico">🤔</span><span class="think-q">${q}</span><span class="think-tap">Pensaci, poi tocca per la risposta</span></summary><div class="think-a">${body}</div></details>`;
}

function prepHtml(title: string, b: Brief): string {
  // prima si prova a rispondere, poi si legge: anche un tentativo sbagliato aiuta a ricordare
  // la risposta giusta (effetto del pre-test, Richland, Kornell e Kao, 2009)
  return `<section class="prep">
    <h3 class="prep-t"><span class="prep-k">Esercizio</span> ${esc(title)}</h3>
    <div class="br-sec br-why"><span class="br-h">Perché lo fai</span>${think('Secondo te, a cosa serve questo esercizio in un lavoro vero?', renderMarkup(b.why))}</div>
    <div class="br-sec br-look"><span class="br-h">Cosa guardare nel risultato</span>${renderMarkup(b.look)}</div>
    ${b.red?.length ? `<div class="br-sec br-red"><span class="br-h">⚠ Cosa deve insospettirti</span>${think('Prova a immaginarlo tu: cosa, in questo risultato, ti farebbe pensare a un attacco o a un errore?', `<ul>${b.red.map((r) => `<li>${inline(r)}</li>`).join('')}</ul>`)}</div>` : ''}
  </section>`;
}

export function prepsHtml(preps: readonly { title: string; brief: Brief }[] | undefined): string {
  if (!preps?.length) return '';
  const head = preps.length === 1 ? 'Prima dell\'esercizio' : `Prima dei prossimi ${preps.length} esercizi`;
  return `<div class="preps"><div class="preps-h">🎯 ${head}: cosa farai, perché, cosa cercare</div>${preps.map((p) => prepHtml(p.title, p.brief)).join('')}</div>`;
}
