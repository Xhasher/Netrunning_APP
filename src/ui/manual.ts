// Il Manuale in app: elenco per categoria con ricerca, e scheda dettagliata di ogni comando.

import '../engine/manual';
import { MANPAGES, type ManPage } from '../engine/manpages';
import { inline, renderMarkup } from './markup';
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
export function theoryHtml(chId: string): string {
  const d = THEORY[chId];
  const ch = CHAPTERS.find((c) => c.id === chId);
  if (!d || !ch) return '<p class="empty">Questa dispensa non è ancora stata stampata.</p>';
  const parts: string[] = [];
  parts.push(`<div class="th-head"><div class="th-kicker">Manuale del Runner · capitolo ${esc(ch.code)}</div><h2 class="man-title">${esc(ch.title)}</h2><p class="man-short">${esc(ch.subtitle)}</p><blockquote class="th-epi">${inline(d.epigraph)}</blockquote></div>`);
  d.sections.forEach((s, i) => {
    parts.push(`<section class="th-sec"><h3><span class="th-n">${i + 1}</span> ${esc(s.title)}</h3>${renderMarkup(s.text)}`);
    if (s.street) parts.push(`<aside class="th-box th-street"><b>Dalla strada</b><p>${inline(s.street)}</p></aside>`);
    if (s.real) parts.push(`<aside class="th-box th-real"><b>Nel mondo reale</b><p>${inline(s.real)}</p></aside>`);
    parts.push('</section>');
  });
  parts.push(`<section class="th-sec"><h3>Errori da principiante</h3><ul class="th-list th-bad">${d.mistakes.map((m) => `<li>${inline(m)}</li>`).join('')}</ul></section>`);
  parts.push(`<section class="th-sec"><h3>Da ricordare per la verifica</h3><ul class="th-list th-good">${d.remember.map((m) => `<li>${inline(m)}</li>`).join('')}</ul></section>`);
  parts.push(`<p class="th-colophon">${esc(THEORY_COLOPHON)}</p>`);
  return parts.join('');
}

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
  document.querySelector('.manual-sheet')?.remove();
  const ov = document.createElement('div');
  ov.className = 'manual-sheet';
  ov.innerHTML = `
    <header class="topbar">
      <button class="iconbtn" data-m="back" aria-label="Indietro">◂</button>
      <div class="tb-title"><div class="tb-kicker">// consulta</div><div class="tb-name man-head">Manuale</div></div>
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
  const showTheory = (chId: string, push = true) => {
    if (!THEORY[chId]) return;
    if (push && current) history.push(current);
    current = 'theory:' + chId;
    head.textContent = 'Teoria · ' + (CHAPTERS.find((c) => c.id === chId)?.code ?? '');
    search.style.display = 'none';
    body.innerHTML = theoryHtml(chId);
    body.scrollTop = 0;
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
    const cmd = t.closest<HTMLElement>('[data-cmd]');
    if (cmd) return showPage(cmd.dataset.cmd!);
    const m = t.closest<HTMLElement>('[data-m]')?.dataset.m;
    if (m === 'close') ov.remove();
    else if (m === 'back') {
      if (current && history.length) showPage(history.pop()!, false);
      else if (current) showList();
      else ov.remove();
    }
  });
  document.body.appendChild(ov);
  if (theory && THEORY[theory]) showTheory(theory);
  else if (start && MANPAGES[start]) showPage(start);
  else showList();
}
