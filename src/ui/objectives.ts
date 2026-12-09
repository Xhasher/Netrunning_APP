// Schermata "Obiettivi d'esame": per ogni certificazione di riferimento, i domini con il loro peso,
// la copertura del corso e la padronanza, obiettivo per obiettivo, con le lacune dichiarate.

import { CHAPTERS } from '../content';
import { CERTS, type Cert } from '../content/objectives';
import { OBJ_STATE, certStatus, type Progress } from '../game/objectives';
import { READY_LABEL, readiness, type Readiness } from '../game/readiness';
import type { ExamRecord } from '../game/exam';
import { renderMarkup } from './markup';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const chName = (id: string) => {
  const c = CHAPTERS.find((x) => x.id === id);
  return c ? `${c.code} · ${c.title}` : id;
};

const bar = (pct: number, cls = '') => `<span class="ob-bar ${cls}"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></span>`;

/** Pannello dell'indice di prontezza. */
export function readinessHtml(cert: Cert, r: Readiness): string {
  const verdict = r.book
    ? 'Tutti i domini sono pronti e le ultime due simulazioni complete sono superate: puoi prenotare l\'esame vero.'
    : r.state === 'da-valutare'
      ? `Mancano dati: ${r.sims ? 'alcuni domini hanno ancora poche domande di simulazione' : 'non hai ancora fatto simulazioni'}. L'indice diventa affidabile dopo qualche simulazione.`
      : r.state === 'pronto'
        ? 'Tutti i domini sono pronti. Per prenotare servono due simulazioni complete superate di fila.'
        : r.state === 'quasi'
          ? 'Ci sei quasi: lavora sui domini segnati in giallo.'
          : 'Non ancora: c\'è almeno un dominio sotto il 65%. Parti dai consigli qui sotto.';
  return `
    <section class="rd-panel rd-${r.book ? 'book' : r.state}">
      <div class="rd-top"><span class="rd-k">Indice di prontezza</span><span class="rd-score">${r.score}<small>/100</small></span></div>
      <p class="rd-verdict">${esc(verdict)}</p>
      <div class="rd-doms">${r.domains
        .map(
          (d) =>
            `<div class="rd-dom rd-${d.state}" title="${esc(d.name)}"><b>${esc(d.id)}</b><span>${READY_LABEL[d.state]}</span><small>${d.sim === null ? 'corso ' + d.course + '%' : `sim ${d.sim}% · ${d.evidence} dom.`}</small></div>`,
        )
        .join('')}</div>
      ${
        r.advice.length
          ? `<ol class="rd-adv">${r.advice
              .map(
                (a) =>
                  `<li>${esc(a.text)} ${
                    a.kind === 'teoria' && a.chapter
                      ? `<button class="chip" data-chgo="${a.chapter}">📖 Teoria</button>`
                      : a.kind === 'verifica' && a.chapter
                        ? `<button class="chip" data-chtest="${a.chapter}">Verifica ▸</button>`
                        : `<button class="chip" data-gosim="${cert.id}">Simulazioni ▸</button>`
                  }</li>`,
              )
              .join('')}</ol>`
          : ''
      }
      <p class="rd-how">Come si calcola: per ogni dominio, il 65% viene dalle simulazioni degli ultimi 45 giorni (le più recenti pesano di più) e il 35% dalle verifiche di fine capitolo. "Pronto" richiede almeno 80 e ${12} domande di simulazione sul dominio.</p>
    </section>`;
}

export function objectivesHtml(cert: Cert, p: Progress, exams: readonly ExamRecord[] = [], day = 0): string {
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
    ${readinessHtml(cert, readiness(cert, p, exams, day))}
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
