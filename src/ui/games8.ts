// Schermate dei giochi della fase 8: incidente in diretta, Red contro Blue, sfida della settimana.

import { act, makeIncident, newIncident, report, tick, visibleActions, type IncReport, type IncState } from '../game/incident';
import { RB_STEPS, makeRbCase, redScore, type RbChoice } from '../game/redblue';
import { play } from './sound';
import { mountCapture, mountSiemCase, type LabResult } from './labs';
import { makeCapture } from '../game/labs/pcap';
import { makeSiemCase } from '../game/labs/siem';
import { weeklyPlan, weeklyScore, WEEKLY_MAX } from '../game/weekly';

const esc = (t: string | number) =>
  String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

// ---------------------------------------------------------------- incidente

export interface IncidentOpts {
  /** secondi reali per minuto di gioco (0 = solo a mano) */
  secPerMin: number;
  /** registra un timer da fermare quando si cambia schermata */
  addTimer: (id: number) => void;
}

function reportHtml(r: IncReport): string {
  return `<div class="inc-report">
    <div class="ex-verdict ${r.grade === 'A' || r.grade === 'B' ? 'ok' : 'ko'}">VOTO ${r.grade} · ${r.score}/100</div>
    <p>${r.closed ? 'Incidente chiuso.' : 'Incidente non chiuso del tutto.'} Danno finale: ${r.damage}%.</p>
    <ol class="findings">${r.lines.map((l) => `<li class="finding ${l.ok ? 'ok' : ''}"><span class="f-mark">${l.ok ? '✔' : '✘'}</span><div class="f-body">${esc(l.text)}</div></li>`).join('')}</ol>
    <p class="small muted">Nel mondo reale l'ordine tipico è: contenere (isolare, segmentare, chiudere gli accessi), conservare le prove, eradicare, ripristinare, imparare. La notifica alle autorità corre in parallelo.</p>
  </div>`;
}

export function mountIncident(box: HTMLElement, id: string, seed: number, opts: IncidentOpts, onDone: (r: IncReport) => void, onAgain?: () => void): void {
  const s: IncState = newIncident(makeIncident(id, seed));
  let paused = opts.secPerMin === 0;
  let finished = false;
  box.innerHTML = `
    <div class="prose"><p>${esc(s.sc.brief)}</p><p class="small muted">Il tempo scorre: ${opts.secPerMin ? `un minuto di gioco ogni ${opts.secPerMin} secondi` : 'avanzi tu un minuto alla volta'}. Puoi mettere in pausa per pensare. Non tutte le azioni sono buone.</p></div>
    <div class="inc-hud" role="status">
      <div class="inc-clock"></div>
      <div class="inc-meter"><span class="small">Danno</span><span class="bar-track"><span class="bar-fill inc-dmg"></span></span><b class="inc-dmg-n"></b></div>
      <div class="inc-ctl"><button class="ghost small" data-inc="pause"></button><button class="ghost small" data-inc="step">+1 minuto</button></div>
    </div>
    <h3 class="lab-h">Azioni</h3>
    <div class="inc-actions"></div>
    <h3 class="lab-h">Registro</h3>
    <ol class="inc-log" aria-live="polite"></ol>
    <div class="inc-end"></div>`;
  const clock = box.querySelector<HTMLElement>('.inc-clock')!;
  const dmg = box.querySelector<HTMLElement>('.inc-dmg')!;
  const dmgN = box.querySelector<HTMLElement>('.inc-dmg-n')!;
  const acts = box.querySelector<HTMLElement>('.inc-actions')!;
  const log = box.querySelector<HTMLElement>('.inc-log')!;
  const end = box.querySelector<HTMLElement>('.inc-end')!;
  const pauseBtn = box.querySelector<HTMLButtonElement>('[data-inc="pause"]')!;
  let alerts = s.log.filter((l) => l.kind === 'alert').length;
  const render = () => {
    const nAlerts = s.log.filter((l) => l.kind === 'alert').length;
    if (nAlerts > alerts) play('alert');
    alerts = nAlerts;
    clock.textContent = `Minuto ${s.t} di ${s.sc.minutes}`;
    dmg.style.width = `${s.damage}%`;
    dmg.classList.toggle('hi', s.damage >= 50);
    dmgN.textContent = `${s.damage}%`;
    pauseBtn.textContent = paused ? '▶ Riprendi' : '⏸ Pausa';
    pauseBtn.hidden = opts.secPerMin === 0 || s.over;
    box.querySelector<HTMLButtonElement>('[data-inc="step"]')!.hidden = s.over;
    acts.innerHTML = visibleActions(s)
      .map((a) => `<button class="inc-act ${s.done[a.id] !== undefined ? 'done' : ''}" data-a="${a.id}" ${s.over || s.done[a.id] !== undefined ? 'disabled' : ''}>${s.done[a.id] !== undefined ? '✔ ' : ''}${esc(a.label)}</button>`)
      .join('');
    log.innerHTML = s.log
      .slice()
      .reverse()
      .map((l) => `<li class="inc-l ${l.kind}"><span class="inc-t">${String(l.t).padStart(2, '0')}'</span><span>${l.kind === 'alert' ? '🚨 ' : l.kind === 'fail' ? '⚠ ' : l.kind === 'act' ? '→ ' : ''}${esc(l.text)}</span></li>`)
      .join('');
    if (s.over && !finished) {
      finished = true;
      const r = report(s);
      end.innerHTML = reportHtml(r) + (onAgain ? '<div class="step-actions"><button class="next" data-inc="again">Un altro turno ▸</button></div>' : '');
      onDone(r);
    }
  };
  box.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const a = t.closest<HTMLElement>('[data-a]')?.dataset.a;
    const c = t.closest<HTMLElement>('[data-inc]')?.dataset.inc;
    if (a) act(s, a);
    else if (c === 'pause') paused = !paused;
    else if (c === 'step') tick(s);
    else if (c === 'again') return onAgain?.();
    else return;
    render();
  });
  if (opts.secPerMin) {
    opts.addTimer(
      window.setInterval(() => {
        if (paused || s.over || !box.isConnected) return;
        tick(s);
        render();
      }, opts.secPerMin * 1000),
    );
  }
  render();
}

// ---------------------------------------------------------------- red contro blue

export function mountRedBlue(box: HTMLElement, seed: number, onDone: (red: number, blue: number) => void): void {
  const choice: Partial<RbChoice> = {};
  const renderRed = () => {
    box.innerHTML = `
      <div class="prose"><p><b>Fase rossa.</b> Sei in un laboratorio autorizzato: la clinica ha ingaggiato la tua squadra per un esercizio. Scegli come attaccare. Più sei silenzioso, più punti prendi come squadra rossa, ma poi dovrai trovare le tue stesse tracce come squadra blu.</p></div>
      ${RB_STEPS.map(
        (st, i) => `<fieldset class="rb-step"><legend>${i + 1}. ${esc(st.title)}</legend><p class="small">${esc(st.ask)}</p>${st.options
          .map(
            (o) => `<label class="rb-opt ${choice[st.id] === o.id ? 'on' : ''}"><input type="radio" name="rb-${st.id}" value="${o.id}" ${choice[st.id] === o.id ? 'checked' : ''}><span>${esc(o.label)}<br><span class="small muted">Silenzio: ${'●'.repeat(o.stealth)}${'○'.repeat(2 - o.stealth)}</span></span></label>`,
          )
          .join('')}</fieldset>`,
      ).join('')}
      <div class="step-actions"><button class="next" data-rb="go" ${RB_STEPS.every((st) => choice[st.id]) ? '' : 'disabled'}>Lancia l'attacco ▸</button></div>`;
  };
  box.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name?.startsWith('rb-')) {
      choice[t.name.slice(3) as keyof RbChoice] = t.value;
      renderRed();
    }
  });
  let blueConsole: { run: (q: string) => void } | null = null;
  box.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-rb="go"]') && RB_STEPS.every((st) => choice[st.id])) renderBlue(choice as RbChoice);
    const q = t.closest<HTMLElement>('[data-q]')?.dataset.q;
    if (q && blueConsole) blueConsole.run(q);
    if (t.closest('[data-rb="again"]')) {
      for (const k of Object.keys(choice)) delete choice[k as keyof RbChoice];
      seed = (seed * 1103515245 + 12345) >>> 0;
      blueConsole = null;
      renderRed();
    }
  });
  const renderBlue = (ch: RbChoice) => {
    const c = makeRbCase(ch, seed);
    const red = redScore(c);
    box.innerHTML = `
      <div class="prose"><p><b>Fase blu.</b> L'attacco è finito. Ora sei l'analista della clinica: hai una giornata di log da VPN, web server, proxy e DNS. Gli indirizzi e gli account sono stati generati a caso: non li conosci. Ritrova le tracce dell'attacco.</p>
      <p class="small muted">Punteggio rosso: ${red}/6 di silenzio.</p></div>
      <div class="rb-blue"></div>
      <div class="rb-debrief"></div>`;
    const blue = box.querySelector<HTMLElement>('.rb-blue')!;
    blueConsole = mountSiemCase(
      blue,
      { brief: 'Archivio di una giornata: sourcetype=web, auth, proxy, dns.', events: c.events, questions: c.questions, starter: 'sourcetype=web status=404 | stats count by src_ip | sort -count | head 5' },
      'redblue',
      (r: LabResult) => {
        const deb = box.querySelector<HTMLElement>('.rb-debrief')!;
        deb.innerHTML = `<h3 class="lab-h">Resoconto</h3>
          <p>Rosso: <b>${red}/6</b> di silenzio · Blu: <b>${r.score}/3</b> tracce trovate da sole.</p>
          <ol class="findings">${RB_STEPS.map((st) => {
            const o = st.options.find((x) => x.id === ch[st.id])!;
            return `<li class="finding"><span class="f-mark">${'●'.repeat(o.stealth)}${'○'.repeat(2 - o.stealth)}</span><div class="f-body"><div class="f-title">${esc(st.title)}: ${esc(o.label)}</div><div class="small">Traccia lasciata: ${esc(o.trace)}.</div><div class="small">La ricerca che la scopre: <button class="linkbtn" data-q="${esc(o.detect.split('  (')[0])}"><code>${esc(o.detect)}</code></button></div></div></li>`;
          }).join('')}</ol>
          <p class="small muted">Una tecnica silenziosa non è invisibile: cambia solo la domanda da fare ai log. Contare (count) trova il rumore, contare i valori diversi (dc) trova chi prova tante cose diverse, guardare chi è l'unico a usare una destinazione trova l'esfiltrazione lenta.</p>
          <div class="step-actions"><button class="next" data-rb="again">Un'altra partita ▸</button></div>`;
        onDone(red, r.score);
      },
    );
  };
  renderRed();
}

// ---------------------------------------------------------------- sfida della settimana

export function mountWeekly(box: HTMLElement, key: string, best: number | undefined, opts: IncidentOpts, onDone: (score: number) => void): void {
  const plan = weeklyPlan(key);
  const got = { pcap: -1, siem: -1, inc: -1 };
  box.innerHTML = `
    <div class="prose"><p><b>Settimana ${esc(key)}.</b> Tre prove, uguali per tutti fino a domenica: una cattura di rete, un caso SIEM e un incidente in diretta. Fino a 10 punti per ogni risposta trovata da solo, fino a 20 per l'incidente. Massimo ${WEEKLY_MAX}.</p>
    ${best !== undefined ? `<p class="small">Il tuo record di questa settimana: <b>${best}/${WEEKLY_MAX}</b>. Puoi riprovare: i dati sono gli stessi, conta come lavori.</p>` : ''}</div>
    <ol class="wk-parts">
      <li><h3 class="lab-h">1 · Cattura di rete</h3><div class="wk-pcap lab"></div></li>
      <li><h3 class="lab-h">2 · Console SIEM</h3><div class="wk-siem lab"></div></li>
      <li><h3 class="lab-h">3 · Incidente in diretta</h3><div class="wk-inc"><button class="next" data-wk="inc">Inizia l'incidente ▸</button><p class="small muted">Il tempo parte quando premi.</p></div></li>
    </ol>
    <div class="wk-total" role="status"></div>`;
  const total = box.querySelector<HTMLElement>('.wk-total')!;
  const upd = () => {
    const done = Object.values(got).filter((v) => v >= 0).length;
    const sc = weeklyScore(Math.max(0, got.pcap), Math.max(0, got.siem), Math.max(0, got.inc));
    total.innerHTML = `${done}/3 prove completate · <b>${sc}/${WEEKLY_MAX}</b>`;
    if (done === 3) {
      total.classList.add('ok');
      onDone(sc);
    }
  };
  mountCapture(box.querySelector<HTMLElement>('.wk-pcap')!, makeCapture(plan.pcap, plan.seed), (r) => ((got.pcap = r.score), upd()));
  mountSiemCase(box.querySelector<HTMLElement>('.wk-siem')!, makeSiemCase(plan.siem, plan.seed + 1), 'weekly', (r) => ((got.siem = r.score), upd()));
  box.querySelector('[data-wk="inc"]')!.addEventListener('click', () => {
    mountIncident(box.querySelector<HTMLElement>('.wk-inc')!, plan.incident, plan.seed + 2, opts, (r) => ((got.inc = r.score), upd()));
  });
  upd();
}
