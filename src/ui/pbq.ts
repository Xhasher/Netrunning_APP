// Interfaccia delle domande pratiche: ordinare con le frecce, abbinare con i menu,
// toccare le righe di un registro, scrivere il pezzo mancante di un comando.

import type { Pbq } from '../content/pbq';
import { gradePbq, pbqAnswered, startOrder, type PbqAnswer } from '../game/pbq';
import { shuffle } from '../game/cards';
import { inline, renderMarkup } from './markup';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export interface PbqState {
  p: Pbq;
  a: PbqAnswer;
  /** abbina: le voci del menu, mescolate una volta sola */
  rights: string[];
  touched: boolean;
}

export const KIND_LABEL: Record<Pbq['kind'], string> = { order: 'Ordina', match: 'Abbina', pick: 'Scegli le righe', fill: 'Completa il comando' };

export function newPbqState(p: Pbq, rnd: () => number = Math.random): PbqState {
  const a: PbqAnswer = {};
  let rights: string[] = [];
  if (p.kind === 'order') a.order = startOrder(p.items.length, rnd);
  if (p.kind === 'match') {
    rights = shuffle([...new Set([...p.pairs.map(([, r]) => r), ...(p.extra ?? [])])], rnd);
    a.match = p.pairs.map(() => null);
  }
  if (p.kind === 'pick') a.pick = [];
  if (p.kind === 'fill') a.fill = '';
  return { p, a, rights, touched: false };
}

export const isAnswered = (s: PbqState) => pbqAnswered(s.p, s.a, s.touched);
export const credit = (s: PbqState) => gradePbq(s.p, s.a);

/** Il widget. Con `done` mostra anche cosa è giusto e cosa no. */
export function pbqHtml(s: PbqState, done = false): string {
  const { p, a } = s;
  const dis = done ? 'disabled' : '';
  let body = '';
  if (p.kind === 'order') {
    const o = a.order!;
    body = `<ol class="pbq-order">${o
      .map((ix, pos) => {
        const mark = done ? (ix === pos ? 'ok' : 'ko') : '';
        return `<li class="${mark}"><span class="pbq-n">${pos + 1}</span><span class="pbq-t">${inline(p.items[ix])}</span>
          <span class="pbq-mv"><button class="ghost" data-pb-up="${pos}" ${dis || pos === 0 ? 'disabled' : ''} aria-label="Sposta su">▲</button><button class="ghost" data-pb-dn="${pos}" ${dis || pos === o.length - 1 ? 'disabled' : ''} aria-label="Sposta giù">▼</button></span></li>`;
      })
      .join('')}</ol>`;
  } else if (p.kind === 'match') {
    body = `<div class="pbq-match">${p.pairs
      .map(([l, r], i) => {
        const v = a.match![i];
        const mark = done ? (v === r ? 'ok' : 'ko') : '';
        return `<label class="pbq-pair ${mark}"><span class="pbq-l">${inline(l)}</span><select data-pb-m="${i}" ${dis}><option value="">— scegli —</option>${s.rights
          .map((x) => `<option value="${esc(x)}" ${v === x ? 'selected' : ''}>${esc(x.replace(/[`*]/g, ''))}</option>`)
          .join('')}</select>${done && v !== r ? `<span class="pbq-sol">→ ${inline(r)}</span>` : ''}</label>`;
      })
      .join('')}</div>`;
  } else if (p.kind === 'pick') {
    const sel = new Set(a.pick);
    body = `<div class="pbq-lines">${p.lines
      .map((l, i) => {
        const on = sel.has(i);
        const want = p.correct.includes(i);
        const mark = done ? (want && on ? 'ok' : want ? 'miss' : on ? 'ko' : '') : '';
        return `<button class="pbq-line ${on ? 'on' : ''} ${mark}" data-pb-p="${i}" ${dis} aria-pressed="${on}"><span class="pbq-box">${on ? '☑' : '☐'}</span><code>${esc(l)}</code></button>`;
      })
      .join('')}</div>`;
  } else {
    const ok = done && gradePbq(p, a) === 1;
    body = `<div class="pbq-fill ${done ? (ok ? 'ok' : 'ko') : ''}">${p.before ? `<code class="pbq-pre">${esc(p.before)}</code>` : ''}<input class="mem-input code" data-pb-f type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(a.fill ?? '')}" ${dis} placeholder="scrivi qui" /></div>
      ${done && !ok ? `<p class="small">Una risposta giusta: <code>${esc(p.answers[0])}</code></p>` : ''}`;
  }
  return `<div class="pbq" data-kind="${p.kind}">
    <div class="pbq-kind">${KIND_LABEL[p.kind]} · ${esc(p.title)}</div>
    <div class="question">${renderMarkup(p.prompt)}</div>
    ${body}
  </div>`;
}

/** Collega gli eventi del widget. `onChange` riceve true se serve ridisegnare. */
export function bindPbq(root: HTMLElement, s: PbqState, onChange: (redraw: boolean) => void): void {
  const el = root.querySelector<HTMLElement>('.pbq');
  if (!el) return;
  el.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const up = t.closest<HTMLElement>('[data-pb-up]')?.dataset.pbUp;
    const dn = t.closest<HTMLElement>('[data-pb-dn]')?.dataset.pbDn;
    const pk = t.closest<HTMLElement>('[data-pb-p]')?.dataset.pbP;
    if (up !== undefined || dn !== undefined) {
      const o = s.a.order!;
      const i = Number(up ?? dn);
      const j = up !== undefined ? i - 1 : i + 1;
      if (j < 0 || j >= o.length) return;
      [o[i], o[j]] = [o[j], o[i]];
      s.touched = true;
      onChange(true);
      // il fuoco resta sull'elemento spostato
      root.querySelector<HTMLButtonElement>(`[data-pb-${up !== undefined ? 'up' : 'dn'}="${j}"]`)?.focus();
    } else if (pk !== undefined) {
      const i = Number(pk);
      const cur = new Set(s.a.pick);
      if (cur.has(i)) cur.delete(i);
      else cur.add(i);
      s.a.pick = [...cur].sort((x, y) => x - y);
      s.touched = true;
      onChange(true);
    }
  });
  el.addEventListener('change', (e) => {
    const t = e.target as HTMLSelectElement;
    if (t.dataset.pbM === undefined) return;
    s.a.match![Number(t.dataset.pbM)] = t.value || null;
    s.touched = true;
    onChange(false);
  });
  el.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.pbF === undefined) return;
    s.a.fill = t.value;
    s.touched = true;
    onChange(false);
  });
}

/** Ridisegna solo il widget dentro `root`, mantenendo i suoi eventi. */
export function mountPbq(root: HTMLElement, s: PbqState, onChange: () => void = () => {}): void {
  const draw = () => {
    const holder = root.querySelector<HTMLElement>('.pbq-holder');
    if (!holder) return;
    holder.innerHTML = pbqHtml(s);
    bindPbq(holder, s, (redraw) => {
      if (redraw) draw();
      onChange();
    });
  };
  draw();
}

/** Esito con credito parziale e spiegazione. */
export function pbqFeedbackHtml(s: PbqState): string {
  const c = credit(s);
  const pct = Math.round(c * 100);
  const parts =
    s.p.kind === 'order'
      ? `${Math.round(c * (s.p.items.length - 1))}/${s.p.items.length - 1} coppie consecutive giuste`
      : s.p.kind === 'match'
        ? `${Math.round(c * s.p.pairs.length)}/${s.p.pairs.length} abbinamenti giusti`
        : s.p.kind === 'pick'
          ? `${s.p.correct.filter((i) => s.a.pick?.includes(i)).length}/${s.p.correct.length} righe giuste${(s.a.pick ?? []).some((i) => !(s.p as { correct: number[] }).correct.includes(i)) ? ', con righe in più che tolgono punti' : ''}`
          : c === 1
            ? 'comando giusto'
            : 'comando non riconosciuto';
  const sol =
    s.p.kind === 'order' && c < 1 ? `<p>Ordine giusto:</p><ol class="pbq-solution">${s.p.items.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>` : '';
  return `<div class="${c === 1 ? 'success' : 'feedback wrong'}">
    <p><b>${c === 1 ? 'Tutto giusto.' : c > 0 ? `Credito parziale: ${pct}%.` : 'Non ancora.'}</b> ${parts}.</p>
    ${sol}
    ${renderMarkup(s.p.explain)}
  </div>`;
}
