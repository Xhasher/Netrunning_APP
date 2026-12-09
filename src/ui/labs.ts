// Interfaccia dei laboratori visivi: catture di rete, console SIEM, costruttore di reti.

import { play } from './sound';
import { compileFilter, conversations, checkAnswer, makeCapture, type Capture, type LabQuestion, type Packet } from '../game/labs/pcap';
import { makeSiemCase, runSiem, fmtTime, SIEM_HELP, type SiemCase, type Table } from '../game/labs/siem';
import {
  ALL_PORTS, HOSTS, NET_SCENARIOS, PORT_NAMES, ZONES, checkNet, hostLabel, reachMatrix, ruleText,
  type NetScenario, type Rule, type Zone,
} from '../game/labs/netlab';

const esc = (t: string | number) =>
  String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** esito di un laboratorio: risposte giuste al primo colpo o comunque trovate senza la soluzione */
export interface LabResult {
  id: string;
  score: number;
  total: number;
}

// ---------------------------------------------------------------- domande

interface QState {
  done: boolean;
  tries: number;
  revealed: boolean;
}

function questionsHtml(qs: LabQuestion[], st: QState[], expert = false): string {
  return `<ol class="lab-qs">${qs
    .map((q, i) => {
      const s = st[i];
      const cls = s.done ? (s.revealed ? 'rev' : 'ok') : '';
      return `<li class="lab-q ${cls}" data-q="${i}">
        <div class="lab-q-t">${esc(q.q)}</div>
        ${
          s.done
            ? `<div class="lab-q-a">${s.revealed ? '👁 Risposta' : '✔'} <code>${esc(q.a[0])}</code></div><div class="lab-q-x">${esc(q.explain)}</div>`
            : `<div class="lab-q-in"><input class="mem-input code" data-qa="${i}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Risposta alla domanda ${i + 1}"><button class="next" data-qcheck="${i}">Verifica</button></div>
               <div class="lab-q-tools">${expert ? '' : `<button class="ghost small" data-qhint="${i}">Suggerimento</button>`}${s.tries >= (expert ? 3 : 2) ? `<button class="ghost small" data-qshow="${i}">Mostra la risposta</button>` : ''}</div>
               ${s.tries ? `<div class="lab-q-ko">✗ Non ancora (${s.tries} ${s.tries === 1 ? 'tentativo' : 'tentativi'}). Usa i filtri per cercare la prova.</div>` : ''}
               <div class="lab-q-h" hidden>${esc(q.hint)}</div>`
        }
      </li>`;
    })
    .join('')}</ol>`;
}

/** Collega il blocco domande; chiama onAll quando sono tutte risolte. */
function bindQuestions(box: HTMLElement, qs: LabQuestion[], onAll: (score: number) => void, expert = false): void {
  const st: QState[] = qs.map(() => ({ done: false, tries: 0, revealed: false }));
  const holder = box.querySelector<HTMLElement>('.lab-qs-holder')!;
  const render = () => {
    holder.innerHTML = questionsHtml(qs, st, expert);
    if (st.every((s) => s.done)) {
      const score = st.filter((s) => !s.revealed).length;
      holder.insertAdjacentHTML(
        'beforeend',
        `<div class="lab-done" role="status"><b>Indagine chiusa: ${score}/${qs.length}</b> trovate da te. ${score === qs.length ? 'Lavoro da analista vero.' : 'Riprova con dati nuovi per trovarle tutte da solo.'}</div>`,
      );
      onAll(score);
    }
  };
  holder.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const c = t.closest<HTMLElement>('[data-qcheck]')?.dataset.qcheck;
    const h = t.closest<HTMLElement>('[data-qhint]')?.dataset.qhint;
    const s = t.closest<HTMLElement>('[data-qshow]')?.dataset.qshow;
    if (c !== undefined) check(Number(c));
    if (h !== undefined) {
      const el = holder.querySelector<HTMLElement>(`[data-q="${h}"] .lab-q-h`);
      if (el) el.hidden = false;
    }
    if (s !== undefined) {
      st[Number(s)] = { done: true, tries: st[Number(s)].tries, revealed: true };
      render();
    }
  });
  holder.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.key === 'Enter' && t.dataset.qa !== undefined) check(Number(t.dataset.qa));
  });
  const check = (i: number) => {
    const inp = holder.querySelector<HTMLInputElement>(`[data-qa="${i}"]`);
    if (!inp || !inp.value.trim()) return;
    if (checkAnswer(qs[i], inp.value)) {
      st[i].done = true;
      play('ok');
    } else {
      st[i].tries++;
      play('err');
    }
    render();
    if (!st[i].done) holder.querySelector<HTMLInputElement>(`[data-qa="${i}"]`)?.focus();
  };
  render();
}

// ---------------------------------------------------------------- catture

const PCAP_CHIPS = ['tcp.flags.syn == 1 && tcp.flags.ack == 0', 'http.request', 'dns', 'tls', 'ip.addr == ', '!(dns or tls)', 'frame.len > 300'];

const fmtSec = (t: number) => t.toFixed(3);

function packetRow(p: Packet, sel: boolean): string {
  return `<tr class="pk-${p.proto.toLowerCase()}${sel ? ' sel' : ''}" data-pk="${p.no}" tabindex="0"><td>${p.no}</td><td>${fmtSec(p.t)}</td><td>${esc(p.src)}</td><td>${esc(p.dst)}</td><td>${p.proto}</td><td>${p.len}</td><td class="pk-info">${esc(p.info)}</td></tr>`;
}

function packetDetail(p: Packet): string {
  const rows: [string, string | number | undefined][] = [
    ['frame.number', p.no],
    ['frame.time_relative', fmtSec(p.t)],
    ['frame.len', p.len],
    ['ip.src', p.src],
    ['ip.dst', p.dst],
    [p.proto === 'DNS' ? 'udp.srcport' : 'tcp.srcport', p.sport],
    [p.proto === 'DNS' ? 'udp.dstport' : 'tcp.dstport', p.dport],
    ['tcp.flags', p.flags],
    ['http.request.method', p.http?.method],
    ['http.request.uri', p.http?.uri],
    ['http.host', p.http?.host],
    ['http.response.code', p.http?.code],
    ['dns.qry.name', p.dns?.qname],
    ['dns.a', p.dns?.answer],
  ];
  return `<div class="pk-detail"><div class="pk-d-h">Pacchetto ${p.no} · ${p.proto}</div><dl>${rows
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `<dt><code>${k}</code></dt><dd>${esc(v!)}</dd>`)
    .join('')}</dl>${p.payload ? `<div class="pk-d-h">Contenuto in chiaro</div><pre class="pk-payload">${esc(p.payload)}</pre>` : p.proto === 'TLS' ? '<p class="small muted">Contenuto cifrato (TLS): si vedono solo indirizzi, porte, dimensioni e tempi.</p>' : ''}</div>`;
}

export interface LabOpts {
  /** modalità esperta: niente filtri pronti, ricerca di partenza o suggerimenti */
  expert?: boolean;
}

export function mountPcapLab(box: HTMLElement, id: string, seed: number, onDone: (r: LabResult) => void, onAgain?: () => void, opts: LabOpts = {}): void {
  mountCapture(box, makeCapture(id, seed), onDone, onAgain, opts);
}

export function mountCapture(box: HTMLElement, cap: Capture, onDone: (r: LabResult) => void, onAgain?: () => void, opts: LabOpts = {}): void {
  const id = cap.id;
  let shown = cap.packets;
  let sel: Packet | null = null;
  let view: 'list' | 'conv' = 'list';
  box.innerHTML = `
    <div class="prose"><p>${esc(cap.brief)}</p></div>
    <div class="lab-filter">
      <label class="small" for="pk-f">Filtro di visualizzazione</label>
      <div class="lab-row"><input id="pk-f" class="mem-input code" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="es. ip.addr == 192.168.10.5 && tcp.port == 80"><button class="next" data-pk-apply>Applica</button></div>
      ${opts.expert ? '<p class="small muted">Modalità esperta: niente filtri pronti né suggerimenti.</p>' : `<div class="lab-chips">${PCAP_CHIPS.map((c) => `<button class="chip" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>`}
      <div class="lab-err" role="alert"></div>
    </div>
    <div class="lab-tabs" role="tablist"><button class="chip on" data-view="list" role="tab">Pacchetti</button><button class="chip" data-view="conv" role="tab">Conversazioni</button><span class="lab-count small muted"></span></div>
    <div class="lab-pane"></div>
    <div class="lab-detail"></div>
    <details class="lab-help"><summary>Campi e operatori dei filtri</summary>
      <p class="small">Confronti: <code>==</code> <code>!=</code> <code>&gt;</code> <code>&lt;</code> (anche <code>eq</code>, <code>ne</code>…). Logica: <code>&amp;&amp;</code> <code>||</code> <code>!</code> (anche <code>and</code> <code>or</code> <code>not</code>) e parentesi. Testo: <code>contains "x"</code>, <code>matches "regex"</code>, <code>frame contains "x"</code>.</p>
      <p class="small">Campi: <code>ip.addr ip.src ip.dst tcp.port tcp.srcport tcp.dstport udp.port tcp.flags.syn tcp.flags.ack tcp.flags.reset tcp.flags.fin frame.len frame.number frame.time_relative http.request.method http.request.uri http.host http.response.code dns.qry.name dns.a</code>. Protocolli: <code>tcp udp http dns tls icmp arp http.request http.response</code>.</p>
    </details>
    <h3 class="lab-h">Domande</h3>
    <div class="lab-qs-holder"></div>
    ${onAgain ? '<div class="lab-again"><button class="ghost" data-again>Nuova cattura</button></div>' : ''}`;
  const pane = box.querySelector<HTMLElement>('.lab-pane')!;
  const detail = box.querySelector<HTMLElement>('.lab-detail')!;
  const err = box.querySelector<HTMLElement>('.lab-err')!;
  const count = box.querySelector<HTMLElement>('.lab-count')!;
  const input = box.querySelector<HTMLInputElement>('#pk-f')!;
  const MAX = 300;
  const render = () => {
    count.textContent = `${shown.length} di ${cap.packets.length} pacchetti`;
    if (view === 'list') {
      pane.innerHTML = shown.length
        ? `<div class="lab-scroll"><table class="pk-table"><thead><tr><th>N.</th><th>Tempo</th><th>Origine</th><th>Destinazione</th><th>Prot.</th><th>Lung.</th><th>Info</th></tr></thead><tbody>${shown
            .slice(0, MAX)
            .map((p) => packetRow(p, p === sel))
            .join('')}</tbody></table></div>${shown.length > MAX ? `<p class="small muted">Mostrati i primi ${MAX}: restringi il filtro.</p>` : ''}`
        : '<p class="small muted">Nessun pacchetto corrisponde al filtro.</p>';
    } else {
      const cv = conversations(shown);
      pane.innerHTML = `<div class="lab-scroll"><table class="pk-table"><thead><tr><th>Indirizzo A</th><th>Indirizzo B</th><th>Pacchetti</th><th>Byte</th></tr></thead><tbody>${cv
        .map((c) => `<tr data-conv="${esc(c.a)}|${esc(c.b)}" tabindex="0"><td>${esc(c.a)}</td><td>${esc(c.b)}</td><td>${c.packets}</td><td>${c.bytes}</td></tr>`)
        .join('')}</tbody></table></div><p class="small muted">Tocca una riga per filtrare quella conversazione.</p>`;
    }
    detail.innerHTML = sel && view === 'list' ? packetDetail(sel) : '';
  };
  const apply = () => {
    const f = compileFilter(input.value);
    if (typeof f === 'string') {
      err.textContent = `✗ ${f}`;
      input.classList.add('bad');
      return;
    }
    err.textContent = '';
    input.classList.remove('bad');
    shown = cap.packets.filter(f);
    if (sel && !shown.includes(sel)) sel = null;
    render();
  };
  box.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-pk-apply]')) apply();
    const chip = t.closest<HTMLElement>('[data-chip]')?.dataset.chip;
    if (chip !== undefined) {
      input.value = chip;
      input.focus();
      if (!chip.endsWith(' ')) apply();
    }
    const v = t.closest<HTMLElement>('[data-view]')?.dataset.view as 'list' | 'conv' | undefined;
    if (v) {
      view = v;
      box.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.view === v));
      render();
    }
    const row = t.closest<HTMLElement>('[data-pk]')?.dataset.pk;
    if (row) {
      sel = cap.packets[Number(row) - 1];
      render();
    }
    const cv = t.closest<HTMLElement>('[data-conv]')?.dataset.conv;
    if (cv) {
      const [a, b] = cv.split('|');
      input.value = `ip.addr == ${a} && ip.addr == ${b}`;
      view = 'list';
      box.querySelectorAll('[data-view]').forEach((x) => x.classList.toggle('on', (x as HTMLElement).dataset.view === 'list'));
      apply();
    }
    if (t.closest('[data-again]')) onAgain?.();
  });
  box.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.key === 'Enter' && t === input) apply();
    else if (e.key === 'Enter' && (t.dataset.pk || t.dataset.conv)) t.click();
  });
  render();
  bindQuestions(box, cap.questions, (score) => onDone({ id: `pcap:${id}`, score, total: cap.questions.length }), opts.expert);
}

// ---------------------------------------------------------------- SIEM

const SERIES = ['var(--cyan)', 'var(--yellow)', 'var(--pink)', 'var(--green)', 'var(--blue)', 'var(--red)'];

const fmtNum = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)}G` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${(n / 1e3).toFixed(0)}k` : String(n));

/** grafico a colonne nel tempo (una o più serie affiancate) */
export function timeChartSvg(t: Table): string {
  const series = t.cols.slice(1);
  const n = t.rows.length;
  if (!n) return '';
  const max = Math.max(1, ...t.rows.flatMap((r) => r.slice(1).map(Number)));
  const W = 320;
  const H = 150;
  const L = 34;
  const B = 22;
  const cw = (W - L - 4) / n;
  const bw = Math.max(1, (cw - 2) / series.length);
  const bars = t.rows
    .map((r, i) =>
      series
        .map((s, k) => {
          const v = Number(r[k + 1]);
          const h = (v / max) * (H - B - 8);
          return `<rect x="${(L + i * cw + 1 + k * bw).toFixed(1)}" y="${(H - B - h).toFixed(1)}" width="${(bw - 0.5).toFixed(1)}" height="${h.toFixed(1)}" fill="${SERIES[k % SERIES.length]}"><title>${fmtTime(Number(r[0]))} ${esc(s)}: ${v}</title></rect>`;
        })
        .join(''),
    )
    .join('');
  const step = Math.max(1, Math.ceil(n / 6));
  const xl = t.rows
    .map((r, i) => (i % step ? '' : `<text x="${(L + i * cw + cw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${fmtTime(Number(r[0])).slice(0, 5)}</text>`))
    .join('');
  const legend = series.length > 1 || series[0] !== 'count'
    ? `<div class="chart-legend">${series.map((s, k) => `<span><i style="background:${SERIES[k % SERIES.length]}"></i>${esc(s)}</span>`).join('')}</div>`
    : '';
  return `<figure class="lab-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafico nel tempo: ${series.map(esc).join(', ')}; massimo ${max}">
    <line x1="${L}" y1="${H - B}" x2="${W}" y2="${H - B}" class="ax"/><line x1="${L}" y1="4" x2="${L}" y2="${H - B}" class="ax"/>
    <text x="${L - 4}" y="12" text-anchor="end">${fmtNum(max)}</text><text x="${L - 4}" y="${H - B}" text-anchor="end">0</text>
    ${bars}${xl}</svg>${legend}</figure>`;
}

/** barre orizzontali per una tabella categoria → numero */
export function barChartSvg(t: Table): string {
  if (t.cols.length < 2 || !t.rows.length) return '';
  const numCol = t.cols.length - 1;
  if (t.rows.some((r) => typeof r[numCol] !== 'number')) return '';
  const rows = t.rows.slice(0, 10);
  const max = Math.max(1, ...rows.map((r) => Number(r[numCol])));
  return `<figure class="lab-bars" aria-label="Grafico a barre di ${esc(t.cols[numCol])}">${rows
    .map(
      (r) => `<div class="bar-row"><span class="bar-k">${esc(r.slice(0, numCol).join(' · '))}</span><span class="bar-track"><span class="bar-fill" style="width:${((Number(r[numCol]) / max) * 100).toFixed(1)}%"></span></span><span class="bar-v">${fmtNum(Number(r[numCol]))}</span></div>`,
    )
    .join('')}</figure>`;
}

function tableHtml(t: Table): string {
  const MAX = 200;
  const cell = (c: string, v: string | number) => (c === '_time' && typeof v === 'number' ? fmtTime(v) : esc(v));
  return `<div class="lab-scroll"><table class="pk-table"><thead><tr>${t.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows
    .slice(0, MAX)
    .map((r) => `<tr>${r.map((v, i) => `<td>${cell(t.cols[i], v)}</td>`).join('')}</tr>`)
    .join('')}</tbody></table></div>${t.rows.length > MAX ? `<p class="small muted">Mostrate le prime ${MAX} righe di ${t.rows.length}.</p>` : ''}`;
}

export function mountSiemLab(box: HTMLElement, id: string, seed: number, onDone: (r: LabResult) => void, onAgain?: () => void, opts: LabOpts = {}): void {
  const c = makeSiemCase(id, seed);
  mountSiemCase(box, opts.expert ? { ...c, starter: '' } : c, `siem:${id}`, onDone, onAgain, opts);
}

/** Console SIEM su un caso qualsiasi (anche generato da Red contro Blue). */
export function mountSiemCase(box: HTMLElement, c: Pick<SiemCase, 'brief' | 'events' | 'questions' | 'starter'>, resultId: string, onDone: (r: LabResult) => void, onAgain?: () => void, opts: LabOpts = {}): { run: (q: string) => void } {
  const history: string[] = [];
  box.innerHTML = `
    <div class="prose"><p>${esc(c.brief)}</p><p class="small muted">${c.events.length} eventi in archivio, dalle 08:00 a fine giornata.</p></div>
    <div class="lab-filter">
      <label class="small" for="siem-q">Ricerca</label>
      <textarea id="siem-q" class="mem-input code siem-q" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(c.starter)}</textarea>
      <div class="lab-row"><button class="next" data-run>Esegui</button><button class="ghost small" data-all>Tutti gli eventi</button></div>
      <div class="lab-err" role="alert"></div>
    </div>
    <details class="lab-help"><summary>Comandi della ricerca</summary><dl class="siem-help">${SIEM_HELP.map(([k, v]) => `<dt><code>${esc(k)}</code></dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <p class="small">Campi degli eventi: <code>${esc([...new Set(c.events.flatMap((e) => Object.keys(e)))].join(' '))}</code></p></details>
    <div class="siem-out" aria-live="polite"></div>
    <div class="siem-hist"></div>
    <h3 class="lab-h">Domande</h3>
    <div class="lab-qs-holder"></div>
    ${onAgain ? '<div class="lab-again"><button class="ghost" data-again>Nuovo caso</button></div>' : ''}`;
  const q = box.querySelector<HTMLTextAreaElement>('#siem-q')!;
  const out = box.querySelector<HTMLElement>('.siem-out')!;
  const err = box.querySelector<HTMLElement>('.lab-err')!;
  const hist = box.querySelector<HTMLElement>('.siem-hist')!;
  const run = () => {
    if (!q.value.trim()) {
      out.innerHTML = '<p class="small muted">Scrivi una ricerca e premi Esegui.</p>';
      return;
    }
    const r = runSiem(q.value, c.events);
    if (typeof r === 'string') {
      err.textContent = `✗ ${r}`;
      q.classList.add('bad');
      return;
    }
    err.textContent = '';
    q.classList.remove('bad');
    const v = q.value.trim();
    if (v && history[0] !== v) history.unshift(v);
    history.splice(6);
    hist.innerHTML = history.length > 1 ? `<div class="small muted">Ricerche recenti</div>${history.slice(1).map((h) => `<button class="chip" data-hist="${esc(h)}">${esc(h)}</button>`).join('')}` : '';
    const chart = r.chart === 'time' ? timeChartSvg(r) : r.rows.length > 1 && r.cols.length <= 3 && !r.cols.includes('_time') ? barChartSvg(r) : '';
    out.innerHTML = `<div class="small muted">${r.rows.length} ${r.rows.length === 1 ? 'riga' : 'righe'}</div>${chart}${tableHtml(r)}`;
  };
  box.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-run]')) run();
    if (t.closest('[data-all]')) {
      q.value = '* | head 50';
      run();
    }
    const h = t.closest<HTMLElement>('[data-hist]')?.dataset.hist;
    if (h !== undefined) {
      q.value = h;
      run();
    }
    if (t.closest('[data-again]')) onAgain?.();
  });
  q.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      run();
    }
  });
  run();
  bindQuestions(box, c.questions, (score) => onDone({ id: resultId, score, total: c.questions.length }), opts.expert);
  return {
    run: (text: string) => {
      q.value = text;
      run();
      q.scrollIntoView({ block: 'center' });
    },
  };
}

// ---------------------------------------------------------------- reti

function zoneOpts(withHosts: boolean, any: boolean, val: string): string {
  const o = (v: string, l: string) => `<option value="${v}"${v === val ? ' selected' : ''}>${esc(l)}</option>`;
  return [
    any ? o('any', 'qualsiasi') : '',
    ...ZONES.map((z) => o(z.id, `zona ${z.label}`)),
    ...(withHosts ? HOSTS.filter((h) => h.zone !== 'internet').map((h) => o(h.id, `host ${h.label}`)) : []),
  ].join('');
}

export function mountNetLab(box: HTMLElement, id: string, onDone: (r: LabResult) => void): void {
  const sc: NetScenario = NET_SCENARIOS.find((s) => s.id === id) ?? NET_SCENARIOS[0];
  let rules: Rule[] = sc.start.map((r) => ({ ...r }));
  const fixedSet = sc.id === 'order';
  let reported = false;
  box.innerHTML = `
    <div class="prose"><p>${esc(sc.brief)}</p><p class="small muted">Il firewall legge le regole dall'alto: <b>la prima che corrisponde decide</b>. Se nessuna corrisponde, il traffico è <b>bloccato</b>. Massimo ${sc.maxRules} regole.</p></div>
    <h3 class="lab-h">Regole del firewall</h3>
    <ol class="net-rules"></ol>
    ${
      fixedSet
        ? ''
        : `<div class="net-add"><div class="small">Nuova regola</div>
      <div class="net-add-row">
        <select data-nf="action" aria-label="Azione"><option value="allow">PERMETTI</option><option value="deny">BLOCCA</option></select>
        <select data-nf="from" aria-label="Da">${zoneOpts(false, true, 'internet')}</select>
        <select data-nf="to" aria-label="A">${zoneOpts(true, true, 'dmz')}</select>
        <select data-nf="port" aria-label="Porta"><option value="any">tutte le porte</option>${ALL_PORTS.map((p) => `<option value="${p}">${p} ${PORT_NAMES[p]}</option>`).join('')}</select>
        <button class="next" data-nadd>Aggiungi</button>
      </div></div>`
    }
    <h3 class="lab-h">Requisiti</h3>
    <ul class="net-flows"></ul>
    <details class="lab-help"><summary>Matrice: cosa raggiunge cosa</summary><div class="net-matrix"></div></details>
    <div class="net-verdict" role="status"></div>
    <div class="lab-again"><button class="ghost" data-nreset>Ricomincia</button></div>`;
  const ol = box.querySelector<HTMLElement>('.net-rules')!;
  const flows = box.querySelector<HTMLElement>('.net-flows')!;
  const matrix = box.querySelector<HTMLElement>('.net-matrix')!;
  const verdict = box.querySelector<HTMLElement>('.net-verdict')!;
  const render = () => {
    const k = checkNet(sc, rules);
    ol.innerHTML = rules.length
      ? rules
          .map(
            (r, i) => `<li class="net-rule ${r.action}${k.shadowed.includes(i) ? ' shadow' : ''}"><span class="nr-n">${i + 1}</span><span class="nr-t">${esc(ruleText(r))}${k.shadowed.includes(i) ? '<br><span class="small">⚠ mai usata: una regola sopra decide sempre prima</span>' : ''}</span>
            <span class="pbq-mv"><button class="ghost small" data-nup="${i}" aria-label="Sposta su la regola ${i + 1}" ${i === 0 ? 'disabled' : ''}>↑</button><button class="ghost small" data-ndown="${i}" aria-label="Sposta giù la regola ${i + 1}" ${i === rules.length - 1 ? 'disabled' : ''}>↓</button>${fixedSet ? '' : `<button class="ghost small" data-ndel="${i}" aria-label="Elimina la regola ${i + 1}">✕</button>`}</span></li>`,
          )
          .join('') + '<li class="net-rule deny implicit"><span class="nr-n">∞</span><span class="nr-t">BLOCCA tutto il resto (regola di default)</span></li>'
      : '<li class="net-rule deny implicit"><span class="nr-n">∞</span><span class="nr-t">Nessuna regola: BLOCCA tutto (regola di default)</span></li>';
    flows.innerHTML = k.results
      .map(
        (r) => `<li class="net-flow ${r.ok ? 'ok' : 'ko'}"><span class="nf-ic" aria-hidden="true">${r.ok ? '✓' : '✗'}</span><span><b>${esc(hostLabel(r.flow.from))} → ${esc(hostLabel(r.flow.to))}</b>, porta ${r.flow.port} ${PORT_NAMES[r.flow.port] ?? ''}: deve essere <b>${r.flow.want === 'allow' ? 'permesso' : 'bloccato'}</b>. <span class="small muted">${esc(r.flow.why)}</span><br><span class="small">${r.ok ? 'OK' : 'NO'} · ora è ${r.allowed ? 'permesso' : 'bloccato'} ${r.rule >= 0 ? `dalla regola ${r.rule + 1}` : 'dalla regola di default'}</span></span></li>`,
      )
      .join('');
    const m = reachMatrix(rules);
    const targets = HOSTS.filter((h) => h.ports.length);
    matrix.innerHTML = `<div class="lab-scroll"><table class="pk-table net-mx"><thead><tr><th>da ↓ a →</th>${targets.map((h) => `<th>${esc(h.label)}</th>`).join('')}</tr></thead><tbody>${ZONES.map(
      (z) => `<tr><th>${esc(z.label)}</th>${targets
        .map((h) => {
          const c = m.find((x) => x.from === z.id && x.to === h.id);
          if (!c) return '<td class="muted">—</td>';
          return `<td class="${c.open.length ? 'mx-open' : 'mx-closed'}">${c.open.length ? `✓ ${c.open.join(', ')}` : '✗'}</td>`;
        })
        .join('')}</tr>`,
    ).join('')}</tbody></table></div><p class="small muted">✓ con le porte raggiungibili, ✗ nessuna. Per ogni zona si prova un host rappresentativo.</p>`;
    verdict.innerHTML = k.solved
      ? `<b>✔ Rete a posto:</b> ${k.passed}/${k.results.length} requisiti rispettati con ${rules.length} regole.${k.shadowed.length ? ' Ci sono regole mai usate: puoi toglierle.' : ''}`
      : `${k.passed}/${k.results.length} requisiti rispettati.${k.tooMany ? ` Troppe regole: massimo ${sc.maxRules}.` : ''}`;
    verdict.className = `net-verdict ${k.solved ? 'ok' : ''}`;
    if (k.solved && !reported) {
      reported = true;
      onDone({ id: `net:${sc.id}`, score: 1, total: 1 });
    }
  };
  box.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const up = t.closest<HTMLElement>('[data-nup]')?.dataset.nup;
    const dn = t.closest<HTMLElement>('[data-ndown]')?.dataset.ndown;
    const del = t.closest<HTMLElement>('[data-ndel]')?.dataset.ndel;
    if (up !== undefined) {
      const i = Number(up);
      [rules[i - 1], rules[i]] = [rules[i], rules[i - 1]];
    } else if (dn !== undefined) {
      const i = Number(dn);
      [rules[i + 1], rules[i]] = [rules[i], rules[i + 1]];
    } else if (del !== undefined) rules.splice(Number(del), 1);
    else if (t.closest('[data-nadd]')) {
      const v = (k: string) => box.querySelector<HTMLSelectElement>(`[data-nf="${k}"]`)!.value;
      rules.push({ action: v('action') as Rule['action'], from: v('from') as Zone | 'any', to: v('to'), port: v('port') === 'any' ? 'any' : Number(v('port')) });
    } else if (t.closest('[data-nreset]')) rules = sc.start.map((r) => ({ ...r }));
    else return;
    render();
  });
  render();
}

// ---------------------------------------------------------------- menu

export interface LabEntry {
  kind: 'pcap' | 'siem' | 'net';
  id: string;
  title: string;
  what: string;
  /** caso extra: serve questo oggetto del negozio */
  extra?: string;
}

export const LAB_LIST: LabEntry[] = [
  { kind: 'pcap', id: 'scan', title: 'Chi bussa a tutte le porte', what: 'Una scansione nascosta nel traffico: trova chi scansiona, chi è il bersaglio e quali porte sono aperte.' },
  { kind: 'pcap', id: 'clear', title: 'Password in chiaro', what: 'Un login viaggia senza cifratura: leggi le credenziali nel pacchetto e capisci perché HTTPS conta.' },
  { kind: 'pcap', id: 'beacon', title: 'Il battito del malware', what: 'Un PC chiama casa a intervalli regolari e nasconde dati nel DNS: misura il ritmo e trova il dominio.' },
  { kind: 'pcap', id: 'arp', title: 'Il finto router', what: 'Risposte ARP false sulla Wi-Fi del bar: trova chi si spaccia per il router e chi sta intercettando.', extra: 'lab-arp' },
  { kind: 'siem', id: 'brute', title: 'Raffica sulla VPN', what: 'Migliaia di accessi in un giorno: con stats e sort isola l\'attaccante, l\'account e l\'esito.' },
  { kind: 'siem', id: 'scan', title: 'Scansione del sito', what: 'Errori 404 a pioggia: usa timechart per vedere il picco e scopri cosa ha trovato lo scanner.' },
  { kind: 'siem', id: 'exfil', title: 'Dati in uscita', what: 'Il proxy ha visto partire centinaia di megabyte: chi, verso dove, a che ora.' },
  { kind: 'net', id: 'dmz', title: 'La DMZ della clinica', what: 'Scrivi da zero le regole del firewall: sito pubblico, database protetto, amministrazione dal jump host.' },
  { kind: 'net', id: 'order', title: "L'ordine conta", what: 'Regole giuste nell\'ordine sbagliato: spostale finché il database smette di essere raggiungibile da tutti.' },
  { kind: 'net', id: 'ransom', title: 'Contenere il ransomware', what: 'Un PC cifra file in rete: isola gli uffici senza fermare posta e sito.' },
];

export const LAB_KIND_LABEL: Record<LabEntry['kind'], string> = {
  pcap: 'CATTURE DI RETE',
  siem: 'CONSOLE SIEM',
  net: 'COSTRUTTORE DI RETI',
};
