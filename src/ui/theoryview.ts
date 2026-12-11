// Come si mostra il Manuale del Runner: una sezione (dentro una lezione o nella dispensa),
// le voci collegate e i collegamenti ipertestuali sui comandi.

import { CHAPTERS } from '../content';
import { THEORY } from '../content/theory';
import { ENGLISH } from '../content/english';
import { MANPAGES } from '../engine/manpages';
import { glossaryTerms, lessonForSection, manualCommands, relatedSections, sectionOf } from '../game/theorylinks';
import { inline, renderMarkup } from './markup';
import { diagramForSection, diagramHtml } from './diagrams';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const code = (chId: string) => CHAPTERS.find((c) => c.id === chId)?.code ?? chId;

/** Le voci collegate a una sezione: altre sezioni, schede dei comandi, termini del glossario. */
export function relatedHtml(chId: string, idx: number): string {
  const sec = sectionOf({ chId, idx });
  if (!sec) return '';
  const all = `${sec.text}\n${sec.street ?? ''}\n${sec.real ?? ''}`;
  const rel = relatedSections(chId, idx);
  const cmds = manualCommands(all).slice(0, 8);
  const gl = glossaryTerms(all).filter((t) => !cmds.includes(t.toLowerCase())).slice(0, 8);
  const rows: string[] = [];
  if (rel.length)
    rows.push(
      `<div class="th-rel-row"><span class="th-rel-k">Manuale</span>${rel
        .map((r) => `<button class="chip th-link" data-theory="${r.chId}#${r.idx}"><b>${esc(code(r.chId))}</b> ${esc(sectionOf(r)!.title)}</button>`)
        .join('')}</div>`,
    );
  if (cmds.length) rows.push(`<div class="th-rel-row"><span class="th-rel-k">Comandi</span>${cmds.map((c) => `<button class="chip" data-ref="${esc(c)}">${esc(c)}</button>`).join('')}</div>`);
  if (gl.length) rows.push(`<div class="th-rel-row"><span class="th-rel-k">Glossario</span>${gl.map((t) => `<button class="chip gl-chip gl" data-gl="${esc(t)}">${esc(t)}</button>`).join('')}</div>`);
  return rows.length ? `<div class="th-rel"><div class="th-rel-h">Voci collegate</div>${rows.join('')}</div>` : '';
}

/** Il corpo di una sezione: spiegazione, "Dalla strada", "Nel mondo reale". */
export function sectionBody(chId: string, idx: number): string {
  const s = sectionOf({ chId, idx });
  if (!s) return '';
  let h = renderMarkup(s.text);
  const dg = diagramForSection(chId, idx);
  if (dg) h += diagramHtml(dg);
  if (s.street) h += `<aside class="th-box th-street"><b>Dalla strada</b><p>${inline(s.street)}</p></aside>`;
  if (s.real) h += `<aside class="th-box th-real"><b>Nel mondo reale</b><p>${inline(s.real)}</p></aside>`;
  return h;
}

/** L'approfondimento del Manuale dentro una lezione della campagna. */
export function inlineTheoryHtml(chId: string, idx: number): string {
  const s = sectionOf({ chId, idx });
  if (!s) return '';
  return `<section class="th-inline">
    <h3 class="th-inline-h"><span class="th-inline-k">📖 Manuale del Runner · ${esc(code(chId))}</span><span class="th-inline-t">${esc(s.title)}</span></h3>
    <div class="th-inline-body">${sectionBody(chId, idx)}${relatedHtml(chId, idx)}
      <button class="th-open" data-theory="${chId}#${idx}">Apri la dispensa completa del capitolo ▸</button>
    </div>
  </section>`;
}

/** La dispensa completa di un capitolo. */
export function theoryHtml(chId: string, colophon: string): string {
  const d = THEORY[chId];
  const ch = CHAPTERS.find((c) => c.id === chId);
  if (!d || !ch) return '<p class="empty">Questa dispensa non è ancora stata stampata.</p>';
  const parts: string[] = [];
  parts.push(
    `<div class="th-head"><div class="th-kicker">Manuale del Runner · capitolo ${esc(ch.code)}</div><h2 class="man-title">${esc(ch.title)}</h2><p class="man-short">${esc(ch.subtitle)}</p><blockquote class="th-epi">${inline(d.epigraph)}</blockquote></div>`,
  );
  parts.push(`<nav class="th-toc" aria-label="Indice della dispensa">${d.sections.map((s, i) => `<button class="th-toc-i" data-theory="${chId}#${i}"><span class="th-n">${i + 1}</span>${esc(s.title)}</button>`).join('')}</nav>`);
  d.sections.forEach((s, i) => {
    const home = lessonForSection(chId, i);
    const m = home && ch.missions.find((x) => x.id === home.missionId);
    parts.push(
      `<section class="th-sec" id="th-${chId}-${i}"><h3><span class="th-n">${i + 1}</span> ${esc(s.title)}</h3>${m ? `<p class="th-where">Nella campagna: missione «${esc(m.title)}»</p>` : ''}${sectionBody(chId, i)}${relatedHtml(chId, i)}</section>`,
    );
  });
  parts.push(`<section class="th-sec"><h3>Errori da principiante</h3><ul class="th-list th-bad">${d.mistakes.map((m) => `<li>${inline(m)}</li>`).join('')}</ul></section>`);
  parts.push(`<section class="th-sec"><h3>Da ricordare per la verifica</h3><ul class="th-list th-good">${d.remember.map((m) => `<li>${inline(m)}</li>`).join('')}</ul></section>`);
  const en = ENGLISH[chId];
  if (en?.length)
    parts.push(
      `<section class="th-sec th-en"><h3>Inglese tecnico</h3><p class="th-where">Le parole del capitolo come le trovi nella documentazione, negli strumenti e negli esami.</p><dl class="th-en-list">${en.map(([t, m, ex]) => `<div class="th-en-i"><dt lang="en">${esc(t)}</dt><dd>${esc(m)}<span class="th-en-ex" lang="en">${esc(ex)}</span></dd></div>`).join('')}</dl></section>`,
    );
  parts.push(`<p class="th-colophon">${esc(colophon)}</p>`);
  return parts.join('');
}

/** Rende cliccabili i comandi scritti nel testo (fuori dai blocchi di codice): portano alla loro scheda. */
export function linkCommands(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('code').forEach((el) => {
    if (el.closest('pre, button, .objective, .spoiler, .ispoiler') || el.dataset.ref) return;
    const first = (el.textContent ?? '').trim().split(/\s+/)[0];
    if (first && MANPAGES[first]?.description?.length && first !== 'assign' && first !== 'script') {
      el.dataset.ref = first;
      el.classList.add('lnk');
      el.setAttribute('role', 'link');
      el.title = `Scheda di ${first}`;
    }
  });
}
