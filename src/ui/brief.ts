// La spiegazione degli esercizi, dentro la lezione che li precede:
// perché si fanno, cosa guardare nel risultato, cosa deve insospettire.
import type { Brief } from '../game/types';
import { inline, renderMarkup } from './markup';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function prepHtml(title: string, b: Brief): string {
  return `<section class="prep">
    <h3 class="prep-t"><span class="prep-k">Esercizio</span> ${esc(title)}</h3>
    <div class="br-sec br-why"><span class="br-h">Perché lo fai</span>${renderMarkup(b.why)}</div>
    <div class="br-sec br-look"><span class="br-h">Cosa guardare nel risultato</span>${renderMarkup(b.look)}</div>
    ${b.red?.length ? `<div class="br-sec br-red"><span class="br-h">⚠ Cosa deve insospettirti</span><ul>${b.red.map((r) => `<li>${inline(r)}</li>`).join('')}</ul></div>` : ''}
  </section>`;
}

export function prepsHtml(preps: readonly { title: string; brief: Brief }[] | undefined): string {
  if (!preps?.length) return '';
  const head = preps.length === 1 ? 'Prima dell\'esercizio' : `Prima dei prossimi ${preps.length} esercizi`;
  return `<div class="preps"><div class="preps-h">🎯 ${head}: cosa farai, perché, cosa cercare</div>${preps.map((p) => prepHtml(p.title, p.brief)).join('')}</div>`;
}
