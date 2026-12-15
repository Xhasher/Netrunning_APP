// Il Manuale in app: elenco per categoria con ricerca, e scheda dettagliata di ogni comando.

import { ICONS } from './nav';
import '../engine/manual';
import { MANPAGES, type ManPage } from '../engine/manpages';
import { inline } from './markup';
import { linkCommands, theoryHtml as theoryDoc } from './theoryview';
import { annotateGlossary } from './glossary';
import { THEORY, THEORY_COLOPHON } from '../content/theory';
import { CHAPTERS } from '../content';

const ORDER = ['Navigazione e file', 'Testo e log', 'Permessi e utenti', 'Processi e sistema', 'Rete', 'Sicurezza e analisi', 'Script e shell', 'Gioco'];

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Elenco delle dispense del Manuale del Runner, in testa al Manuale. */
function theoryListHtml(q: string): string {
  const chs = CHAPTERS.filter((c) => THEORY[c.id] && (!q || c.title.toLowerCase().includes(q) || c.code.toLowerCase() === q || (q.length > 2 && 'teoria manuale runner'.includes(q))));
  if (!chs.length) return '';
  return `<section class="man-cat man-theory"><h3>Manuale del Runner · teoria per capitolo</h3>${chs
    .map((c) => `<button class="man-item" data-theory="${c.id}"><b>${esc(c.code)}</b><span>${esc(c.title)}</span></button>`)
    .join('')}</section>`;
}

/** La dispensa di teoria di un capitolo. */
export const theoryHtml = (chId: string): string => theoryDoc(chId, THEORY_COLOPHON);

function listHtml(query: string): string {
  const q = query.trim().toLowerCase();
  const theory = theoryListHtml(q);
  const pages = Object.values(MANPAGES).filter((p) => p.description?.length && (!q || p.name.includes(q) || p.short.toLowerCase().includes(q) || (p.cat ?? '').toLowerCase().includes(q)));
  if (!pages.length) return theory || '<p class="empty">Nessun comando corrisponde. Prova con un\'altra parola.</p>';
  const cats = [...new Set([...ORDER, ...pages.map((p) => p.cat ?? 'Altro')])];
  return theory + cats
    .map((cat) => {
      const items = pages.filter((p) => (p.cat ?? 'Altro') === cat).sort((a, b) => a.name.localeCompare(b.name));
      if (!items.length) return '';
      return `<section class="man-cat"><h3>${esc(cat)}</h3>${items
        .map((p) => `<button class="man-item" data-cmd="${esc(p.name)}"><b>${esc(p.name)}</b><span>${esc(p.short)}</span></button>`)
        .join('')}</section>`;
    })
    .join('');
}

function pageHtml(p: ManPage): string {
  const parts: string[] = [];
  parts.push(`<h2 class="man-title">${esc(p.name)}</h2><p class="man-short">${esc(p.short)}</p>`);
  parts.push(`<pre class="code">${esc(p.synopsis)}</pre>`);
  parts.push('<h3>Come funziona</h3>' + p.description.map((d) => `<p>${inline(d)}</p>`).join(''));
  if (p.options?.length) parts.push('<h3>Opzioni</h3><dl class="man-opts">' + p.options.map(([o, d]) => `<div><dt><code>${esc(o)}</code></dt><dd>${inline(d)}</dd></div>`).join('') + '</dl>');
  if (p.examples?.length)
    parts.push(
      '<h3>Esempi <small>(toccali per copiarli, provali nel Terminale libero)</small></h3><ul class="man-ex">' +
        p.examples.map(([c, d]) => `<li><button class="man-cmd" data-copy="${esc(c)}"><code>${esc(c)}</code></button><span>${inline(d)}</span></li>`).join('') +
        '</ul>',
    );
  if (p.notes?.length) parts.push('<h3>Da sapere</h3><ul class="man-notes">' + p.notes.map((n) => `<li>${inline(n)}</li>`).join('') + '</ul>');
  if (p.see?.length) parts.push('<h3>Vedi anche</h3><div class="chips">' + p.see.filter((s) => MANPAGES[s]).map((s) => `<button class="chip" data-cmd="${esc(s)}">${esc(s)}</button>`).join('') + '</div>');
  return parts.join('');
}

/** Apre il Manuale a tutto schermo, sopra qualsiasi schermata (non perde lo stato della missione). */
export function openManual(start?: string, theory?: string): void {
  const [thCh, thIdx] = (theory ?? '').split('#');
  document.querySelector('.manual-sheet')?.remove();
  const ov = document.createElement('div');
  ov.className = 'manual-sheet';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'Manuale');
  ov.innerHTML = `
    <header class="topbar">
      <button class="iconbtn" data-m="back" aria-label="Indietro">${ICONS.back}</button>
      <div class="tb-title"><div class="tb-kicker">Consulta</div><div class="tb-name man-head">Manuale</div></div>
      <button class="iconbtn" data-m="close" aria-label="Chiudi il manuale">✕</button>
    </header>
    <div class="man-search"><input type="search" placeholder="Cerca un comando o un argomento…" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Cerca nel manuale" /></div>
    <div class="man-body"></div>`;
  const body = ov.querySelector<HTMLElement>('.man-body')!;
  const head = ov.querySelector<HTMLElement>('.man-head')!;
  const search = ov.querySelector<HTMLInputElement>('.man-search')!;
  const input = search.querySelector('input')!;
  const history: string[] = [];
  let current: string | null = null;

  const showList = () => {
    current = null;
    head.textContent = 'Manuale';
    search.style.display = '';
    body.innerHTML = listHtml(input.value);
    body.scrollTop = 0;
  };
  const showTheory = (ref: string, push = true) => {
    const [chId, idx] = ref.split('#');
    if (!THEORY[chId]) return;
    const same = current === 'theory:' + chId;
    if (push && current && !same) history.push(current);
    if (!same) {
      current = 'theory:' + chId;
      head.textContent = 'Teoria · ' + (CHAPTERS.find((c) => c.id === chId)?.code ?? '');
      search.style.display = 'none';
      body.innerHTML = theoryHtml(chId);
      linkCommands(body);
      annotateGlossary(body, new Set());
    }
    const target = idx !== undefined ? body.querySelector<HTMLElement>(`#th-${chId}-${idx}`) : null;
    if (!target) body.scrollTop = 0;
    else body.scrollTop += target.getBoundingClientRect().top - body.getBoundingClientRect().top - 8;
  };
  const showPage = (name: string, push = true) => {
    if (name.startsWith('theory:')) return showTheory(name.slice(7), push);
    const p = MANPAGES[name];
    if (!p) return;
    if (push && current) history.push(current);
    current = name;
    head.textContent = name;
    search.style.display = 'none';
    body.innerHTML = pageHtml(p);
    linkCommands(body);
    body.scrollTop = 0;
  };

  input.addEventListener('input', () => {
    if (!current) body.innerHTML = listHtml(input.value);
  });
  ov.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const copy = t.closest<HTMLElement>('[data-copy]');
    if (copy) {
      const text = copy.dataset.copy!;
      try {
        navigator.clipboard?.writeText(text)?.catch(() => {});
      } catch {
        /* ignora */
      }
      copy.classList.add('copied');
      setTimeout(() => copy.classList.remove('copied'), 900);
      return;
    }
    const th = t.closest<HTMLElement>('[data-theory]');
    if (th) return showTheory(th.dataset.theory!);
    const cmd = t.closest<HTMLElement>('[data-cmd],[data-ref]');
    if (cmd) return showPage(cmd.dataset.cmd ?? cmd.dataset.ref!);
    const m = t.closest<HTMLElement>('[data-m]')?.dataset.m;
    if (m === 'close') ov.remove();
    else if (m === 'back') {
      if (current && history.length) showPage(history.pop()!, false);
      else if (current) showList();
      else ov.remove();
    }
  });
  document.body.appendChild(ov);
  if (thCh && THEORY[thCh]) showTheory(thIdx !== undefined ? `${thCh}#${thIdx}` : thCh);
  else if (start && MANPAGES[start]) showPage(start);
  else showList();
}
