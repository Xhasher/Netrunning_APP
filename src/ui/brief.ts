// Il briefing di un compito: tre riquadri prima dell'obiettivo.
import type { Brief } from '../game/types';
import { inline, renderMarkup } from './markup';

export function briefHtml(b: Brief, done: boolean): string {
  return `<details class="brief" ${done ? '' : 'open'}>
    <summary>🎯 Perché lo fai e cosa cercare</summary>
    <div class="br-sec br-why"><span class="br-h">Perché lo fai</span>${renderMarkup(b.why)}</div>
    <div class="br-sec br-look"><span class="br-h">Cosa guardare</span>${renderMarkup(b.look)}</div>
    ${b.red?.length ? `<div class="br-sec br-red"><span class="br-h">⚠ Cosa deve insospettirti</span><ul>${b.red.map((r) => `<li>${inline(r)}</li>`).join('')}</ul></div>` : ''}
  </details>`;
}
