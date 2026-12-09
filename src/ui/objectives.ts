// Schermata "Obiettivi d'esame": per ogni certificazione di riferimento, i domini con il loro peso,
// la copertura del corso e la padronanza, obiettivo per obiettivo, con le lacune dichiarate.

import { CHAPTERS } from '../content';
import { CERTS, type Cert } from '../content/objectives';
import { OBJ_STATE, certStatus, type Progress } from '../game/objectives';
import { renderMarkup } from './markup';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const chName = (id: string) => {
  const c = CHAPTERS.find((x) => x.id === id);
  return c ? `${c.code} · ${c.title}` : id;
};

const bar = (pct: number, cls = '') => `<span class="ob-bar ${cls}"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></span>`;

export function objectivesHtml(cert: Cert, p: Progress): string {
  const st = certStatus(cert, p);
  const tabs = CERTS.map((c) => `<button class="ob-tab ${c.id === cert.id ? 'on' : ''}" data-cert="${c.id}">${esc(c.short)}</button>`).join('');
  const domains = st.domains
    .map(
      (d) => `
      <details class="ob-dom" ${d.mastery < 80 ? 'open' : ''}>
        <summary>
          <span class="ob-dom-id">${esc(d.id)}</span>
          <span class="ob-dom-name">${esc(d.name)}<small>peso ${d.weight}% · copertura ${Math.round(d.coverage * 100)}%</small></span>
          <span class="ob-dom-pct">${d.mastery}%</span>
          ${bar(d.mastery, d.mastery >= 80 ? 'good' : '')}
        </summary>
        <ul class="ob-list">
          ${d.objectives
            .map(
              (x) => `
            <li class="ob-item st-${x.state}">
              <div class="ob-row"><span class="ob-id">${esc(x.obj.id)}</span><span class="ob-title">${esc(x.obj.title)}</span><span class="ob-state">${OBJ_STATE[x.state]}${x.state === 'gap' ? '' : ` · ${x.mastery}%`}</span></div>
              ${
                x.obj.chapters.length
                  ? `<div class="ob-chs">${x.obj.chapters
                      .filter((c) => CHAPTERS.some((k) => k.id === c))
                      .map((c) => `<button class="chip ob-ch ${x.studied.includes(c) ? 'seen' : ''}" data-chgo="${c}">${esc(chName(c))}</button>`)
                      .join('')}</div>`
                  : '<div class="ob-gap">Lacuna dichiarata: arriverà con i nuovi contenuti (vedi la roadmap).</div>'
              }
            </li>`,
            )
            .join('')}
        </ul>
      </details>`,
    )
    .join('');
  return `
    <div class="ob-tabs">${tabs}</div>
    <div class="ob-head">
      <div class="ob-name">${esc(cert.name)}</div>
      <p class="ob-blurb">${esc(cert.blurb)}</p>
      <div class="ob-kpis">
        <div><b>${Math.round(st.coverage * 100)}%</b><span>obiettivi coperti dal corso</span>${bar(st.coverage * 100)}</div>
        <div><b>${st.mastery}%</b><span>padronanza stimata</span>${bar(st.mastery, st.mastery >= 80 ? 'good' : '')}</div>
      </div>
      <p class="ob-note">${esc(cert.weightsNote)} La padronanza viene dalle verifiche di fine capitolo: un capitolo con la verifica superata vale il suo punteggio, uno solo giocato al massimo il 40%.</p>
    </div>
    ${domains}
    <div class="prose ob-disclaimer">${renderMarkup('!! I nomi delle certificazioni sono marchi dei rispettivi proprietari. Questo corso è **allineato agli obiettivi pubblici** ma non è affiliato né approvato dagli enti certificatori: per l\'esame vero servono anche i materiali ufficiali e laboratori pratici.')}</div>`;
}
