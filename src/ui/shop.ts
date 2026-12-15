// Schermate degli incarichi e del negozio.

import { ALL_BONUS, PERIOD_NAME, activeContracts, contractsOf, daysLeft, isDone, periodKey, progressOf, settle, swapContract, swapsLeft, type Period } from '../game/contracts';
import { ITEMS, SLOT_NAME, balance, buy, canBuy, equip, lookOf, owns, stock, type Dept, type ShopItem, type Slot } from '../game/shop';
import type { SaveData } from '../game/state';
import { inline } from './markup';
import { COLLECTION, collected } from '../game/collection';

export interface ShopHost {
  save: SaveData;
  persist(): void;
  toast(text: string): void;
  /** riapplica l'aspetto scelto (temi, prompt, tasti) */
  applyLook(): void;
  contracts(): void;
  shop(dept?: Dept): void;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const cr = (n: number) => `${n} cr`;

function left(p: Period): string {
  if (p === 'd') {
    const now = new Date();
    const h = 23 - now.getHours();
    return h >= 1 ? `scade tra ${h} h` : 'scade a mezzanotte';
  }
  const n = daysLeft(p);
  return n === 1 ? 'ultimo giorno' : `ancora ${n} giorni`;
}

/** Riquadro compatto per la mappa: incarichi di oggi e crediti. */
export function contractsStrip(s: SaveData): string {
  const list = activeContracts(s, 'd');
  const done = list.filter((d) => isDone(s, d)).length;
  return `<button class="cstrip" data-act="contracts" aria-label="Incarichi di oggi: ${done} su ${list.length}. ${balance(s)} crediti">
      <span class="cs-dots" aria-hidden="true">${list.map((d) => `<i class="${isDone(s, d) ? 'on' : ''}"></i>`).join('')}</span>
      <span><b>Incarichi ${done}/${list.length}</b><small>${cr(balance(s))}</small></span>
    </button>`;
}

export function renderContracts(box: HTMLElement, host: ShopHost): void {
  const s = host.save;
  if (settle(s).length) host.persist();
  const swaps = swapsLeft(s);
  const section = (p: Period) => {
    const list = activeContracts(s, p);
    if (!list.length) return '';
    const key = periodKey(p);
    const all = `${key}|tutti` in contractsOf(s).done;
    return `<section class="csec">
        <h3>${PERIOD_NAME[p]} <span>${left(p)}</span></h3>
        ${list
          .map((d) => {
            const prog = Math.min(d.n, progressOf(s, d));
            const done = isDone(s, d);
            return `<article class="contract ${done ? 'done' : ''}">
              <div class="ct-top"><b>${esc(d.title)}</b><span class="ct-cr">${done ? '✔' : '+'}${cr(d.reward)}</span></div>
              <p>${inline(d.text)}</p>
              <div class="ct-bar"><i style="width:${(prog / d.n) * 100}%"></i></div>
              <div class="ct-foot"><span>${prog}/${d.n}</span>${p === 'd' && !done && swaps > 0 ? `<button class="ghost small" data-swap="${d.id}">Cambia incarico</button>` : ''}</div>
            </article>`;
          })
          .join('')}
        <p class="cbonus ${all ? 'on' : ''}">${all ? '✔' : '★'} Tutti e ${list.length}: +${cr(ALL_BONUS[p])}</p>
      </section>`;
  };
  box.innerHTML = `
    <div class="wallet">
      <div><span class="w-k">Crediti</span><span class="w-n">${cr(balance(s))}</span></div>
      <button class="next" data-go="shop">Negozio ▸</button>
    </div>
    ${section('d')}${section('w')}${section('m')}
    <p class="small">Gli incarichi vengono scelti in base a dove sei arrivato nel corso, e restano quelli fino alla fine del periodo. Contano le missioni nuove, non quelle rigiocate; i comandi solo se diversi; le sfide solo se risolte senza suggerimenti. ${swaps > 0 ? `Puoi cambiare ${swaps === 1 ? 'un incarico' : `${swaps} incarichi`} di oggi.` : 'Per oggi hai già cambiato gli incarichi che potevi.'}</p>`;
  box.onclick = (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-swap],[data-go]');
    if (!t) return;
    if (t.dataset.go) return host.shop();
    if (t.dataset.swap && swapContract(s, t.dataset.swap)) {
      host.persist();
      host.contracts();
    }
  };
}

const DEPTS: [Dept, string][] = [
  ['aspetto', 'Aspetto'],
  ['postazione', 'Postazione'],
  ['laboratori', 'Laboratori'],
  ['consumabili', 'Consumabili'],
  ['collezione', 'Collezione'],
];

function collectionHtml(s: SaveData): string {
  const got = new Set(collected(s).map((c) => c.id));
  return `<p class="small">Oggetti di Night City che si guadagnano finendo capitoli e giochi: non si comprano. ${got.size}/${COLLECTION.length} trovati.</p>
    <div class="coll">${COLLECTION.map((c) =>
      got.has(c.id)
        ? `<details class="coll-it got"><summary><span class="coll-ic" aria-hidden="true">${c.icon}</span><b>${esc(c.name)}</b></summary><p>${esc(c.story)}</p></details>`
        : `<div class="coll-it"><span class="coll-ic" aria-hidden="true">❔</span><div><b>Ancora da trovare</b><p class="small">${esc(c.how)}</p></div></div>`,
    ).join('')}</div>`;
}

function swatch(it: ShopItem): string {
  if (!it.preview) return '';
  if (it.slot === 'prompt') return `<pre class="sw-prompt">${esc(it.preview)}</pre>`;
  const cols = it.preview.split(',');
  if (it.slot === 'frame') return `<span class="sw-frame ${it.id}">tu</span>`;
  if (it.slot === 'term')
    return `<span class="sw-term" style="background:${cols[0]}"><b style="color:${cols[2]}">tu@deck</b><span style="color:${cols[1]}">:</span><b style="color:${cols[3]}">~</b><span style="color:${cols[1]}">$ ls -la</span></span>`;
  return `<span class="sw-dots">${cols.map((c) => `<i style="background:${c}"></i>`).join('')}</span>`;
}

function action(s: SaveData, it: ShopItem): string {
  const bal = balance(s);
  if (it.dept === 'consumabili') {
    const st = stock(s, it.id);
    const can = canBuy(s, it.id);
    return `<span class="it-own">${st}/${it.max ?? 1}</span>${can === 'full' ? '<span class="it-state">Scorta piena</span>' : `<button class="${can === 'ok' ? 'next' : 'ghost'} small" data-buy="${it.id}" ${can === 'ok' ? '' : 'disabled'}>Compra · ${cr(it.price)}</button>`}`;
  }
  if (owns(s, it.id)) {
    if (!it.slot) return '<span class="it-state on">✔ Tua</span>';
    return lookOf(s, it.slot) === it.id ? '<span class="it-state on">In uso</span>' : `<button class="ghost small" data-equip="${it.id}">Usa</button>`;
  }
  return bal >= it.price
    ? `<button class="next small" data-buy="${it.id}">Compra · ${cr(it.price)}</button>`
    : `<button class="ghost small" disabled>${cr(it.price)} · ne mancano ${it.price - bal}</button>`;
}

export function renderShop(box: HTMLElement, host: ShopHost, dept: Dept = 'aspetto'): void {
  const s = host.save;
  const items = ITEMS.filter((i) => i.dept === dept);
  let body = '';
  if (dept === 'collezione') {
    body = collectionHtml(s);
  } else if (dept === 'aspetto') {
    for (const slot of Object.keys(SLOT_NAME) as Slot[]) {
      body += `<h3 class="shop-h">${SLOT_NAME[slot]}</h3>`;
      body += items
        .filter((i) => i.slot === slot)
        .map((it) => `<article class="item ${lookOf(s, slot) === it.id ? 'worn' : ''}"><div class="it-main"><b>${esc(it.name)}</b>${swatch(it)}<p>${esc(it.effect)}</p></div><div class="it-act">${action(s, it)}</div></article>`)
        .join('');
    }
  } else {
    body = items
      .map(
        (it) => `<article class="item gear"><div class="it-main"><b>${it.badge ? `${it.badge} ` : ''}${esc(it.name)}</b>
          <p class="it-eff">${esc(it.effect)}</p>
          ${it.why ? `<details${owns(s, it.id) ? ' open' : ''}><summary>Perché esiste davvero</summary><p>${esc(it.why)}</p></details>` : ''}</div>
          <div class="it-act">${action(s, it)}</div></article>`,
      )
      .join('');
  }
  box.innerHTML = `
    <div class="wallet">
      <div><span class="w-k">Crediti</span><span class="w-n">${cr(balance(s))}</span></div>
      <button class="ghost" data-go="contracts">Incarichi ▸</button>
    </div>
    <div class="tabs shop-tabs">${DEPTS.map(([d, n]) => `<button class="${d === dept ? 'on' : ''}" data-dept="${d}">${n}</button>`).join('')}</div>
    ${dept === 'postazione' ? '<p class="small">Attrezzatura che i professionisti usano davvero. Ognuna spiega a cosa serve; alcune cambiano anche qualcosa nel gioco.</p>' : dept === 'laboratori' ? '<p class="small">Casi in più e modi più difficili per allenarsi nei Laboratori visivi (Giochi). Non danno punti né risposte: solo più pratica.</p>' : dept === 'consumabili' ? '<p class="small">Si usano da soli, quando servono.</p>' : dept === 'collezione' ? '' : '<p class="small">Solo estetica: scegli come vuoi il tuo deck.</p>'}
    ${body}`;
  box.onclick = (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-buy],[data-equip],[data-dept],[data-go]');
    if (!t) return;
    if (t.dataset.go) return host.contracts();
    if (t.dataset.dept) return host.shop(t.dataset.dept as Dept);
    if (t.dataset.equip) {
      equip(s, t.dataset.equip);
      host.persist();
      host.applyLook();
      return host.shop(dept);
    }
    if (t.dataset.buy) {
      const it = ITEMS.find((i) => i.id === t.dataset.buy)!;
      if (!confirm(`Comprare "${it.name}" per ${cr(it.price)}?`)) return;
      if (buy(s, it.id) === 'ok') {
        host.persist();
        host.applyLook();
        host.toast(`Acquistato: ${it.name}`);
      }
      host.shop(dept);
    }
  };
}
