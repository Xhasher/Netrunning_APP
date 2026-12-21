// Esami simulati: elenco, esame teorico a tempo, risultati.

import { track as statTrack } from '../game/stats';
import { track } from '../game/contracts';
import { CAMPAIGNS, missionsOf } from '../content';
import { GENERATORS } from '../content/drills';
import { today } from '../game/cards';
import { EXAMS, buildCertExam, buildExam, chapterName, examPool, grade, gradeCert, type ExamKind, type ExamRecord } from '../game/exam';
import { CERTS, type CertId } from '../content/objectives';
import { CHAPTERS } from '../content';
import { openManual } from './manual';
import { READY_LABEL, readiness } from '../game/readiness';
import type { SaveData } from '../game/state';
import { recordAttempt } from '../game/engine';
import { skillsInQuiz } from '../game/skills';
import { inline, renderMarkup } from './markup';
import { KIND_LABEL, credit, isAnswered, mountPbq, newPbqState, pbqFeedbackHtml, pbqHtml } from './pbq';
import { pbqCount, pbqOf, pickCertPbq } from '../game/pbq';
import { PBQ, type Pbq } from '../content/pbq';
import { runItems, type RunItem } from './memory';
import { shuffle } from '../game/cards';
import { DIFF_LABEL, byDifficulty, diffDots, estDifficulty } from '../game/difficulty';
import { bindReports, reportBtn } from './report';

export interface ExamHost {
  save: SaveData;
  persist(): void;
  home(): void;
  map(): void;
  startPractical(): void;
  /** apre la schermata degli obiettivi d'esame */
  objectives(): void;
  /** attestato di completamento e verifica dei codici */
  certificate(): void;
  /** statistiche di studio sul dispositivo */
  stats(): void;
  /** registra un timer da fermare quando si cambia schermata */
  timer(id: number): void;
  enter(): void;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const mmss = (secs: number) => `${String(Math.floor(Math.max(0, secs) / 60)).padStart(2, '0')}:${String(Math.max(0, secs) % 60).padStart(2, '0')}`;

export function recordExam(save: SaveData, r: ExamRecord): void {
  save.exams.push(r);
  if (save.exams.length > 30) save.exams.splice(0, save.exams.length - 30);
}

function historyHtml(save: SaveData, kind: ExamKind): string {
  const camp = save.campaign ?? 'cyber';
  const cert = !!EXAMS[kind].cert;
  const list = save.exams.filter((e) => e.kind === kind && (cert || kind === 'pratico' || (e.campaign ?? 'cyber') === camp));
  if (!list.length) return '<span class="ex-none">mai tentato</span>';
  const best = Math.max(...list.map((e) => e.pct));
  const last = list.slice(-5);
  const lab = (e: ExamRecord) => (e.scaled !== undefined ? String(e.scaled) : `${e.pct}%`) + (e.mini ? '·r' : '');
  return `<span class="ex-best">record ${best}%</span>${last.map((e) => `<span class="ex-chip ${e.passed ? 'ok' : 'ko'}">${lab(e)}</span>`).join('')}`;
}

export function renderExamsHome(box: HTMLElement, host: ExamHost): void {
  const { save } = host;
  const camp = save.campaign ?? 'cyber';
  const mine = missionsOf(camp).map((m) => m.id);
  const done = mine.filter((id) => save.completed.includes(id)).length;
  const total = mine.length;
  const pool = examPool(save.completed, save.known, true, camp).length;
  const finals = save.exams.filter((e) => e.kind === 'finale' && (e.campaign ?? 'cyber') === camp).slice(-3);
  const practical = Object.keys(GENERATORS).some((ch) => save.completed.some((m) => m.startsWith(`${ch}-`)));
  const ready = finals.length === 3 && finals.every((e) => e.passed);
  const card = (k: ExamKind, enabled: boolean, note: string) => {
    const e = EXAMS[k];
    return `
      <button class="opcard exam-card ${enabled ? '' : 'locked'}" data-exam="${k}" ${enabled ? '' : 'disabled'}>
        <span class="op-top"><span class="op-code">${k === 'pratico' ? `${e.count} sfide` : `${e.count} domande`} · ${e.minutes} min · soglia ${e.pass}%</span></span>
        <span class="op-title">${e.title}</span>
        <span class="op-client">${e.blurb}${note ? ` <em>${note}</em>` : ''}</span>
        <span class="ex-hist">${historyHtml(save, k)}</span>
      </button>`;
  };
  box.innerHTML = `
    <div class="prose exam-intro">${renderMarkup(`@rook: I clienti non ti chiedono quanto hai studiato. Ti chiedono se sai fare il lavoro, sotto pressione e con l'orologio che corre. Gli esami servono a scoprirlo prima di loro.`)}</div>
    ${ready ? '<div class="success exam-ready"><p><strong>Hai superato gli ultimi tre esami finali.</strong> Le basi teoriche per un colloquio da junior ci sono: è il momento di allenarti su laboratori veri e di preparare una certificazione d\'ingresso (sezione Carriera).</p></div>' : ''}
    <button class="ch-theory ob-entry" data-obj="1"><span>🎯</span><span><b>Obiettivi d'esame · Security+, eJPT e A+</b><small>quanto del programma copre il corso e quanto lo padroneggi, dominio per dominio</small></span><span>▸</span></button>
    <div class="oplist">
      ${card('parziale', pool >= 20, pool >= 20 ? '' : 'Completa qualche missione in più per sbloccarlo.')}
      ${card('pratico', practical, practical ? '' : 'Si sblocca con la prima missione di Cybersecurity: usa le sfide generate dei capitoli.')}
      ${card('finale', true, done < total ? `Campagna ${CAMPAIGNS[camp].name}: hai completato ${done} missioni su ${total}, ci saranno argomenti che non hai ancora studiato.` : '')}
    </div>
    <h3 class="coach-h">Simulazioni di certificazione</h3>
    <div class="oplist">
      ${(['secplus', 'ejpt', 'aplus'] as const)
        .map((k) => {
          const e = EXAMS[k];
          return `<div class="opcard exam-card cert-card">
            <span class="op-top"><span class="op-code">${e.count} domande · ${e.minutes} min · ${e.scale ? `soglia ${e.scale[2]}/${e.scale[1]}` : `soglia ${e.pass}%`}</span></span>
            <span class="op-title">${e.title}</span>
            <span class="op-client">${e.blurb}</span>
            <span class="ex-hist">${historyHtml(save, k)}</span>
            ${(() => {
              const r = readiness(CERTS.find((c) => c.id === k)!, { completed: save.completed, chTests: save.chTests }, save.exams, today());
              return `<span class="rd-line rd-${r.book ? 'book' : r.state}">Prontezza ${r.score}/100 · ${r.book ? 'pronto a prenotare' : READY_LABEL[r.state]}</span>`;
            })()}
            <span class="cert-btns"><button class="ghost" data-exam="${k}" data-mini="1">Ridotta · ${Math.round(e.count / 3)} domande</button><button class="next" data-exam="${k}">Completa ▸</button></span>
          </div>`;
        })
        .join('')}
    </div>
    <button class="ch-theory pbq-entry" data-pbq="1"><span>🧩</span><span><b>Domande pratiche · allenamento</b><small>${pbqPractice(save).length} domande da ordinare, abbinare, scegliere nel registro o completare. Le simulazioni di certificazione iniziano con alcune di queste.</small></span><span>▸</span></button>
    <button class="ch-theory" data-cert="1"><span>🎓</span><span><b>Attestato di completamento</b><small>Quando chiudi tutti i capitoli di una campagna ricevi un attestato con un codice di verifica. Qui puoi anche controllare il codice di qualcun altro.</small></span><span>▸</span></button>
    <button class="ch-theory" data-stats="1"><span>📊</span><span><b>Le tue statistiche</b><small>Dove ti blocchi e quali domande sbagli più spesso. Facoltative, restano solo su questo dispositivo.</small></span><span>▸</span></button>
    <details class="mem-how">
      <summary>Come funzionano</summary>
      <div class="prose">
        <p>Le domande arrivano dai quiz delle missioni, da una banca di scenari in stile certificazione e dalle carte di Memoria, bilanciate tra i capitoli. Ogni esame è diverso.</p>
        <p>Durante l'esame <strong>non vedi se la risposta è giusta</strong>: puoi tornare indietro, cambiare idea e segnare le domande da rivedere. Alla consegna (o allo scadere del tempo) vedi il punteggio, il dettaglio per capitolo e la spiegazione di ogni errore.</p>
        <p>Una regola delle certificazioni vere: se non sai una risposta, segnala e vai avanti. Il tempo perso su una domanda difficile manca a tre facili.</p>
      </div>
    </details>`;
  box.onclick = (e) => {
    if ((e.target as HTMLElement).closest('[data-obj]')) return host.objectives();
    if ((e.target as HTMLElement).closest('[data-pbq]')) return runPbqPractice(box, host);
    if ((e.target as HTMLElement).closest('[data-cert]')) return host.certificate();
    if ((e.target as HTMLElement).closest('[data-stats]')) return host.stats();
    const k = (e.target as HTMLElement).closest<HTMLElement>('[data-exam]')?.dataset.exam as ExamKind | undefined;
    if (!k) return;
    const mini = !!(e.target as HTMLElement).closest<HTMLElement>('[data-mini]');
    if (k === 'pratico') host.startPractical();
    else runTheory(box, host, k, mini);
  };
}

/** Domande pratiche sui capitoli già iniziati (tutte, se non ne hai iniziato nessuno). */
function pbqPractice(save: SaveData): Pbq[] {
  const started = CHAPTERS.filter((c) => c.missions.some((m) => save.completed.includes(m.id))).map((c) => c.id);
  const mine = pbqOf(started);
  return mine.length >= 3 ? mine : PBQ;
}

function runPbqPractice(box: HTMLElement, host: ExamHost): void {
  host.enter();
  const list = shuffle(pbqPractice(host.save)).slice(0, 6);
  const items: RunItem[] = list.map((pbq) => ({ pbq, tag: chapterName(pbq.chapter), box: 0, early: false, isNew: false }));
  runItems(
    box,
    { save: host.save, persist: () => host.persist() },
    items,
    (res) => {
      box.onclick = null;
      box.innerHTML = `
        <div class="train-end">
          <div class="kicker">// domande pratiche</div>
          <h2>${res.firstTry}/${res.total} tutte giuste al primo colpo</h2>
          <div class="xp-gain">+${res.xp} XP</div>
          <p>All'esame vero queste domande arrivano per prime e valgono anche in parte. Un consiglio delle certificazioni: se una ti blocca, segnala e torna dopo, così non ti mangia il tempo delle altre.</p>
          ${res.missed.length ? `<h3>Da rivedere</h3><ul class="ct-missed">${res.missed.map((m) => `<li>${esc(m.pbq!.title)} <small>(${esc(chapterName(m.pbq!.chapter))})</small></li>`).join('')}</ul>` : ''}
          <div class="step-actions"><button class="ghost" data-x="home">Esami</button><button class="next" data-x="again">Altre 6 ▸</button></div>
        </div>`;
      box.onclick = (e) => {
        const x = (e.target as HTMLElement).closest<HTMLElement>('[data-x]')?.dataset.x;
        if (x === 'home') host.home();
        if (x === 'again') runPbqPractice(box, host);
      };
    },
    { maxRetry: 1, xpEach: 5, alternative: () => null },
  );
}

function runTheory(box: HTMLElement, host: ExamHost, kind: ExamKind, mini = false): void {
  const { save } = host;
  const base = EXAMS[kind];
  const spec = mini ? { ...base, count: Math.round(base.count / 3), minutes: Math.round(base.minutes / 3) } : base;
  // le domande pratiche vengono per prime, come all'esame vero
  const pq = spec.cert ? pickCertPbq(spec.cert, pbqCount(spec.cert, mini)) : [];
  const pst = pq.map((x) => newPbqState(x.p));
  const P = pq.length;
  const qs = spec.cert ? buildCertExam(spec.cert, spec.count - P) : buildExam(examPool(save.completed, save.known, kind === 'parziale', save.campaign ?? 'cyber'), spec.count);
  const N = P + qs.length;
  let reviewing = false;
  let filter: 'all' | 'flag' | 'empty' = 'all';
  const answers: (number | null)[] = qs.map(() => null);
  const done = (i: number) => (i < P ? isAnswered(pst[i]) : answers[i - P] !== null);
  const nDone = () => [...Array(N).keys()].filter(done).length;
  const updCount = () => {
    box.querySelector(`.ex-n[data-go="${cur}"]`)?.classList.toggle('done', done(cur));
    const cnt = box.querySelector('.ex-bar span:nth-child(2)');
    if (cnt) cnt.textContent = `${nDone()}/${N} risposte`;
  };
  const flagged = new Set<number>();
  let cur = 0;
  const started = Date.now();
  const deadline = started + spec.minutes * 60_000;
  let over = false;
  host.enter();

  const left = () => Math.round((deadline - Date.now()) / 1000);
  const tick = () => {
    const el = box.querySelector<HTMLElement>('.ex-timer');
    const s = left();
    if (el) {
      el.textContent = `⏱ ${mmss(s)}`;
      el.classList.toggle('low', s <= 300);
    }
    if (s <= 0 && !over) finish(true);
  };
  const timer = window.setInterval(tick, 1000);
  host.timer(timer);

  const renderReview = () => {
    const answered = nDone();
    const rows = [...Array(N).keys()].filter((i) => filter === 'all' || (filter === 'flag' ? flagged.has(i) : !done(i)));
    const label = (i: number) => (i < P ? `[${KIND_LABEL[pq[i].p.kind]}] ${pq[i].p.title}` : qs[i - P].question.split('\n')[0].replace(/[`*]/g, '').slice(0, 90));
    const status = (i: number) => (!done(i) ? 'vuota' : i < P ? 'svolta' : 'risposta ' + 'ABCDEFG'[answers[i - P]!]);
    box.innerHTML = `
      <div class="ex-bar">
        <span class="ex-timer">⏱ ${mmss(left())}</span>
        <span>${answered}/${N} risposte</span>
      </div>
      <div class="ex-review-head">
        <h3 class="coach-h">Revisione prima della consegna</h3>
        <p class="small">Come all'esame vero: controlla le domande senza risposta e quelle segnate. Tocca un numero per tornarci.</p>
        <div class="ex-filters">
          <button class="chip ${filter === 'all' ? 'on' : ''}" data-f="all">Tutte (${N})</button>
          <button class="chip ${filter === 'flag' ? 'on' : ''}" data-f="flag">★ Segnate (${flagged.size})</button>
          <button class="chip ${filter === 'empty' ? 'on' : ''}" data-f="empty">Senza risposta (${N - answered})</button>
        </div>
      </div>
      <ul class="ex-rev-list">${rows
        .map(
          (i) =>
            `<li><button class="ex-rev-item ${done(i) ? '' : 'empty'}" data-go="${i}"><span class="ex-rev-n">${i + 1}</span><span class="ex-rev-q">${esc(label(i))}</span><span class="ex-rev-s">${flagged.has(i) ? '★ ' : ''}${status(i)}</span></button></li>`,
        )
        .join('') || '<li class="empty">Niente in questo filtro.</li>'}</ul>
      <div class="step-actions">
        <button class="ghost" data-x="back">◂ Torna alle domande</button>
        <button class="next" data-x="final">Consegna definitiva ▸</button>
      </div>`;
    box.scrollIntoView({ block: 'start' });
  };

  const render = () => {
    if (reviewing) return renderReview();
    const isP = cur < P;
    const q = isP ? null : qs[cur - P];
    const a = isP ? null : answers[cur - P];
    const answered = nDone();
    box.innerHTML = `
      <div class="ex-bar">
        <span class="ex-timer">⏱ ${mmss(left())}</span>
        <span>${answered}/${N} risposte</span>
        <button class="ghost ex-submit" data-x="submit">Consegna</button>
      </div>
      <div class="ex-grid">${[...Array(N).keys()].map((i) => `<button class="ex-n ${i === cur ? 'cur' : ''} ${done(i) ? 'done' : ''} ${flagged.has(i) ? 'flag' : ''} ${i < P ? 'pbq-n' : ''}" data-go="${i}">${i + 1}</button>`).join('')}</div>
      <div class="train-head"><span>Domanda ${cur + 1}/${N}${isP ? ' · pratica' : ''}</span><span>${spec.cert ? esc(spec.title) + (mini ? ' · ridotta' : '') : esc(chapterName(q!.chapter))}</span></div>
      ${
        isP
          ? '<div class="pbq-holder"></div><p class="small">Domanda pratica: vale anche il credito parziale. Puoi tornarci dopo, come alle altre.</p>'
          : `<div class="question">${renderMarkup(q!.question)}</div>
      <div class="options">
        ${q!.options.map((o, i) => `<button class="opt ${a === i ? 'picked' : ''}" data-o="${i}"><span class="opt-key">${'ABCDEFG'[i]}</span><span>${q!.code ? `<code>${esc(o)}</code>` : inline(o)}</span></button>`).join('')}
      </div>`
      }
      <div class="step-actions ex-nav">
        <button class="ghost" data-x="prev" ${cur === 0 ? 'disabled' : ''}>◂</button>
        <button class="ghost ${flagged.has(cur) ? 'on' : ''}" data-x="flag">${flagged.has(cur) ? '★ Segnata' : '☆ Rivedi dopo'}</button>
        ${cur < N - 1 ? '<button class="next" data-x="next">Avanti ▸</button>' : '<button class="next" data-x="submit">Consegna ▸</button>'}
      </div>`;
    if (isP) mountPbq(box, pst[cur], updCount);
    box.scrollIntoView({ block: 'start' });
    // sul telefono la griglia è una riga che scorre: tiene in vista la domanda corrente
    const grid = box.querySelector<HTMLElement>('.ex-grid');
    const curBtn = grid?.querySelector<HTMLElement>('.ex-n.cur');
    if (grid && curBtn && grid.scrollWidth > grid.clientWidth) grid.scrollLeft = curBtn.offsetLeft - grid.offsetLeft - grid.clientWidth / 2 + curBtn.offsetWidth / 2;
  };

  const finish = (timeUp: boolean) => {
    over = true;
    window.clearInterval(timer);
    const r = grade(qs, answers, spec.pass);
    const credits = pst.map(credit);
    if (P) {
      // le domande pratiche entrano nel punteggio con il loro credito parziale
      const got = credits.reduce((x, y) => x + y, 0);
      r.score = Math.round((r.score + got) * 10) / 10;
      r.total += P;
      r.pct = Math.round((r.score / r.total) * 100);
      r.passed = r.pct >= spec.pass;
    }
    const cr = spec.cert ? gradeCert(spec, qs, answers, pq.map((x, i) => ({ domain: x.domain, obj: x.obj, credit: credits[i] }))) : null;
    if (cr?.scaled !== undefined && spec.scale) r.passed = cr.scaled >= spec.scale[2];
    const secs = Math.min(spec.minutes * 60, Math.round((Date.now() - started) / 1000));
    recordExam(save, { kind, campaign: save.campaign ?? 'cyber', day: today(), score: r.score, total: r.total, pct: r.pct, passed: r.passed, secs, ...(cr ? { byDomain: cr.byDomain, byObj: cr.byObj, scaled: cr.scaled, mini: mini || undefined } : {}) });
    save.learn ??= {};
    qs.forEach((q, i) => {
      const skills = skillsInQuiz(q.question, q.options);
      statTrack({ t: 'answer', question: q.question, where: spec.cert ? 'simulazione d\'esame' : 'esame', ok: answers[i] === q.correct });
      if (skills.length) recordAttempt(save.learn, { skills, ok: answers[i] === q.correct, kind: 'esame', day: today(), error: answers[i] === q.correct ? undefined : 'risposta' });
    });
    track(save, 'exam');
    const xp = r.passed ? (spec.cert ? (mini ? 60 : 150) : kind === 'finale' ? 120 : 60) : 0;
    save.xp += xp;
    host.persist();
    const weak = r.byChapter.filter(([, ok, tot]) => tot >= 2 && ok / tot < 0.7);
    const wrong = qs.map((q, i) => ({ q, i })).filter(({ q, i }) => answers[i] !== q.correct);
    const bd = byDifficulty(qs, answers);
    const diffHtml = `<h3 class="coach-h">Per difficoltà</h3><ul class="mem-decks ex-areas">${([1, 2, 3] as const)
      .filter((d) => bd[d][1])
      .map((d) => `<li><span class="md-name"><span class="diff d${d}">${diffDots(d)}</span> ${DIFF_LABEL[d]}</span><span class="md-n">${bd[d][0]}/${bd[d][1]}</span><span class="md-bar"><i style="width:${(bd[d][0] / bd[d][1]) * 100}%"></i></span></li>`)
      .join('')}</ul>${bd[1][1] && bd[1][0] / bd[1][1] < 0.7 ? '<p class="small">Le domande di base sono quelle che all\'esame non si possono perdere: ripassa le lezioni prima di allenarti sulle avanzate.</p>' : ''}`;
    const pbqBlock = P
      ? `<h3 class="coach-h">Domande pratiche (${Math.round(credits.reduce((x, y) => x + y, 0) * 10) / 10}/${P})</h3>
      <div class="ex-review">${pst
        .map((st, i) => `<details class="ex-wrong ${credits[i] === 1 ? 'ok' : ''}"><summary>${i + 1}. ${esc(KIND_LABEL[st.p.kind])} · ${esc(st.p.title)} · ${Math.round(credits[i] * 100)}%</summary>${pbqHtml(st, true)}${pbqFeedbackHtml(st)}</details>`)
        .join('')}</div>`
      : '';
    box.onclick = null;
    box.innerHTML = `
      <div class="train-end exam-end">
        <div class="kicker">${timeUp ? '// tempo scaduto' : '// esame consegnato'}</div>
        <div class="ex-verdict ${r.passed ? 'ok' : 'ko'}">${r.passed ? 'SUPERATO' : 'NON SUPERATO'}</div>
        <div class="xp-gain">${cr?.scaled !== undefined ? `${cr.scaled}<small>/${spec.scale![1]}</small>` : `${r.pct}%`}</div>
        <p>${r.score}/${r.total} giuste (${r.pct}%) · soglia ${spec.scale ? `${spec.scale[2]}/${spec.scale[1]}` : `${spec.pass}%`} · tempo ${mmss(secs)} su ${spec.minutes}:00 · +${xp} XP</p>
        ${spec.scale ? '<p class="small">Il punteggio in scala è una stima lineare: l\'esame vero pesa le domande in modo non pubblico.</p>' : ''}
      </div>
      ${cr ? certReport(spec.cert!, cr) : ''}
      <h3 class="coach-h">Per capitolo</h3>
      <ul class="mem-decks ex-areas">
        ${r.byChapter
          .map(([ch, ok, tot]) => `<li class="${tot >= 2 && ok / tot < 0.7 ? 'weak' : ''}"><span class="md-name">${esc(chapterName(ch))}</span><span class="md-n">${ok}/${tot}</span><span class="md-bar"><i style="width:${(ok / tot) * 100}%"></i></span></li>`)
          .join('')}
      </ul>
      ${weak.length ? `<div class="coach-tip"><div class="ct-title">Da ripassare</div><p>${weak.map(([ch]) => esc(chapterName(ch))).join(', ')}. Rileggi le lezioni di questi capitoli e fai qualche sessione di Memoria: le carte su questi argomenti torneranno più spesso se sbagli.</p></div>` : ''}
      ${diffHtml}
      ${pbqBlock}
      ${wrong.length ? `<h3 class="coach-h">Le risposte sbagliate (${wrong.length})</h3>` : ''}
      <div class="ex-review">
        ${wrong
          .map(({ q, i }) => {
            const a = answers[i];
            const fmt = (o: string) => (q.code ? `<code>${esc(o)}</code>` : inline(o));
            const d = estDifficulty(q);
            return `<details class="ex-wrong"><summary>${i + 1 + P}. ${inline(q.question.split('\n')[0]).slice(0, 400)} <span class="diff d${d}" title="difficoltà ${DIFF_LABEL[d]}">${diffDots(d)}</span></summary>
              <div class="prose">${renderMarkup(q.question)}</div>
              <p class="ex-a ko">La tua: ${a === null ? '<em>nessuna risposta</em>' : fmt(q.options[a])}</p>
              <p class="ex-a ok">Corretta: ${fmt(q.options[q.correct])}</p>
              <div class="prose">${renderMarkup(q.explain)}</div>${reportBtn(spec.title, q.question)}</details>`;
          })
          .join('')}
      </div>
      <div class="step-actions">
        <button class="ghost" data-x="home">Esami</button>
        <button class="next" data-x="again">Un altro ▸</button>
      </div>`;
    bindReports(box);
    box.onclick = (e) => {
      const x = (e.target as HTMLElement).closest<HTMLElement>('[data-x]')?.dataset.x;
      if (x === 'home') host.home();
      if (x === 'again') runTheory(box, host, kind, mini);
      const th = (e.target as HTMLElement).closest<HTMLElement>('[data-th]')?.dataset.th;
      if (th) openManual(undefined, th);
    };
    box.scrollIntoView({ block: 'start' });
  };

  box.onclick = (e) => {
    if (over) return;
    const t = e.target as HTMLElement;
    const o = t.closest<HTMLElement>('[data-o]');
    if (o && cur >= P) {
      answers[cur - P] = Number(o.dataset.o);
      box.querySelectorAll('.opt').forEach((b) => b.classList.toggle('picked', b === o));
      updCount();
      return;
    }
    const go = t.closest<HTMLElement>('[data-go]');
    if (go) {
      cur = Number(go.dataset.go);
      reviewing = false;
      return render();
    }
    const x = t.closest<HTMLElement>('[data-x]')?.dataset.x;
    if (x === 'prev' && cur > 0) {
      cur--;
      render();
    } else if (x === 'next' && cur < N - 1) {
      cur++;
      render();
    } else if (x === 'flag') {
      if (flagged.has(cur)) flagged.delete(cur);
      else flagged.add(cur);
      render();
    } else if (x === 'submit') {
      reviewing = true;
      filter = nDone() < N ? 'empty' : flagged.size ? 'flag' : 'all';
      render();
    } else if (x === 'back') {
      reviewing = false;
      render();
    } else if (x === 'final') {
      if (confirm('Consegnare l\'esame? Dopo non si può più cambiare nessuna risposta.')) finish(false);
    } else {
      const f = t.closest<HTMLElement>('[data-f]')?.dataset.f as typeof filter | undefined;
      if (f) {
        filter = f;
        render();
      }
    }
  };
  render();
}


/** Rapporto per dominio e obiettivi da ripassare, dopo una simulazione di certificazione. */
function certReport(certId: CertId, cr: { byDomain: Record<string, [number, number]>; byObj: Record<string, [number, number]> }): string {
  const cert = CERTS.find((c) => c.id === certId)!;
  const objs = cert.domains.flatMap((d) => d.objectives);
  const weak = Object.entries(cr.byObj)
    .filter(([, [ok, tot]]) => tot >= 2 && ok / tot < 0.7)
    .sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])
    .map(([id]) => objs.find((o) => o.id === id)!)
    .filter(Boolean);
  const exists = (c: string) => CHAPTERS.some((x) => x.id === c);
  return `
    <h3 class="coach-h">Per dominio</h3>
    <ul class="mem-decks ex-areas">
      ${cert.domains
        .map((d) => {
          const [ok, tot] = cr.byDomain[d.id] ?? [0, 0];
          const pc = tot ? ok / tot : 0;
          return `<li class="${tot && pc < 0.7 ? 'weak' : ''}"><span class="md-name">${esc(d.id)} · ${esc(d.name)} <small>(peso ${d.weight}%)</small></span><span class="md-n">${Math.round(ok * 10) / 10}/${tot}</span><span class="md-bar"><i style="width:${pc * 100}%"></i></span></li>`;
        })
        .join('')}
    </ul>
    ${
      weak.length
        ? `<div class="coach-tip"><div class="ct-title">Obiettivi da ripassare</div><ul class="ex-weak">${weak
            .map(
              (o) =>
                `<li><b>${esc(o.id)}</b> ${esc(o.title)} ${o.chapters
                  .filter(exists)
                  .slice(0, 2)
                  .map((c) => `<button class="chip" data-th="${c}">📖 ${esc(CHAPTERS.find((x) => x.id === c)!.code)}</button>`)
                  .join('')}</li>`,
            )
            .join('')}</ul></div>`
        : ''
    }`;
}
