// Esami simulati: elenco, esame teorico a tempo, risultati.

import { track } from '../game/contracts';
import { CAMPAIGNS, missionsOf } from '../content';
import { GENERATORS } from '../content/drills';
import { today } from '../game/cards';
import { EXAMS, buildCertExam, buildExam, chapterName, examPool, grade, gradeCert, type ExamKind, type ExamRecord } from '../game/exam';
import { CERTS } from '../content/objectives';
import { CHAPTERS } from '../content';
import { openManual } from './manual';
import { READY_LABEL, readiness } from '../game/readiness';
import type { SaveData } from '../game/state';
import { recordAttempt } from '../game/engine';
import { skillsInQuiz } from '../game/skills';
import { inline, renderMarkup } from './markup';

export interface ExamHost {
  save: SaveData;
  persist(): void;
  home(): void;
  map(): void;
  startPractical(): void;
  /** apre la schermata degli obiettivi d'esame */
  objectives(): void;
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
        <span class="op-top"><span class="op-code">${k === 'pratico' ? `${e.count} SFIDE` : `${e.count} DOMANDE`} · ${e.minutes} MIN · SOGLIA ${e.pass}%</span></span>
        <span class="op-title">${e.title}</span>
        <span class="op-client">${e.blurb}${note ? ` <em>${note}</em>` : ''}</span>
        <span class="ex-hist">${historyHtml(save, k)}</span>
      </button>`;
  };
  box.innerHTML = `
    <div class="prose exam-intro">${renderMarkup(`@rook: I clienti non ti chiedono quanto hai studiato. Ti chiedono se sai fare il lavoro, sotto pressione e con l'orologio che corre. Gli esami servono a scoprirlo prima di loro.`)}</div>
    ${ready ? '<div class="success exam-ready"><p><strong>Hai superato gli ultimi tre esami finali.</strong> Le basi teoriche per un colloquio da junior ci sono: è il momento di allenarti su laboratori veri e di preparare una certificazione d\'ingresso (sezione Carriera).</p></div>' : ''}
    <button class="ch-theory ob-entry" data-obj="1"><span>🎯</span><span><b>Obiettivi d'esame · Security+ ed eJPT</b><small>quanto del programma copre il corso e quanto lo padroneggi, dominio per dominio</small></span><span>▸</span></button>
    <div class="oplist">
      ${card('parziale', pool >= 20, pool >= 20 ? '' : 'Completa qualche missione in più per sbloccarlo.')}
      ${card('pratico', practical, practical ? '' : 'Si sblocca con la prima missione di Cybersecurity: usa le sfide generate dei capitoli.')}
      ${card('finale', true, done < total ? `Campagna ${CAMPAIGNS[camp].name}: hai completato ${done} missioni su ${total}, ci saranno argomenti che non hai ancora studiato.` : '')}
    </div>
    <h3 class="coach-h">Simulazioni di certificazione</h3>
    <div class="oplist">
      ${(['secplus', 'ejpt'] as const)
        .map((k) => {
          const e = EXAMS[k];
          return `<div class="opcard exam-card cert-card">
            <span class="op-top"><span class="op-code">${e.count} DOMANDE · ${e.minutes} MIN · ${e.scale ? `SOGLIA ${e.scale[2]}/${e.scale[1]}` : `SOGLIA ${e.pass}%`}</span></span>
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
    const k = (e.target as HTMLElement).closest<HTMLElement>('[data-exam]')?.dataset.exam as ExamKind | undefined;
    if (!k) return;
    const mini = !!(e.target as HTMLElement).closest<HTMLElement>('[data-mini]');
    if (k === 'pratico') host.startPractical();
    else runTheory(box, host, k, mini);
  };
}

function runTheory(box: HTMLElement, host: ExamHost, kind: ExamKind, mini = false): void {
  const { save } = host;
  const base = EXAMS[kind];
  const spec = mini ? { ...base, count: Math.round(base.count / 3), minutes: Math.round(base.minutes / 3) } : base;
  const qs = spec.cert ? buildCertExam(spec.cert, spec.count) : buildExam(examPool(save.completed, save.known, kind === 'parziale', save.campaign ?? 'cyber'), spec.count);
  let reviewing = false;
  let filter: 'all' | 'flag' | 'empty' = 'all';
  const answers: (number | null)[] = qs.map(() => null);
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
    const answered = answers.filter((a) => a !== null).length;
    const rows = qs
      .map((q, i) => ({ q, i }))
      .filter(({ i }) => filter === 'all' || (filter === 'flag' ? flagged.has(i) : answers[i] === null));
    box.innerHTML = `
      <div class="ex-bar">
        <span class="ex-timer">⏱ ${mmss(left())}</span>
        <span>${answered}/${qs.length} risposte</span>
      </div>
      <div class="ex-review-head">
        <h3 class="coach-h">Revisione prima della consegna</h3>
        <p class="small">Come all'esame vero: controlla le domande senza risposta e quelle segnate. Tocca un numero per tornarci.</p>
        <div class="ex-filters">
          <button class="chip ${filter === 'all' ? 'on' : ''}" data-f="all">Tutte (${qs.length})</button>
          <button class="chip ${filter === 'flag' ? 'on' : ''}" data-f="flag">★ Segnate (${flagged.size})</button>
          <button class="chip ${filter === 'empty' ? 'on' : ''}" data-f="empty">Senza risposta (${qs.length - answered})</button>
        </div>
      </div>
      <ul class="ex-rev-list">${rows
        .map(
          ({ q, i }) =>
            `<li><button class="ex-rev-item ${answers[i] === null ? 'empty' : ''}" data-go="${i}"><span class="ex-rev-n">${i + 1}</span><span class="ex-rev-q">${esc(q.question.split('\n')[0].replace(/[`*]/g, '').slice(0, 90))}</span><span class="ex-rev-s">${flagged.has(i) ? '★ ' : ''}${answers[i] === null ? 'vuota' : 'risposta ' + 'ABCDEFG'[answers[i]!]}</span></button></li>`,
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
    const q = qs[cur];
    const answered = answers.filter((a) => a !== null).length;
    box.innerHTML = `
      <div class="ex-bar">
        <span class="ex-timer">⏱ ${mmss(left())}</span>
        <span>${answered}/${qs.length} risposte</span>
        <button class="ghost ex-submit" data-x="submit">Consegna</button>
      </div>
      <div class="ex-grid">${qs.map((_, i) => `<button class="ex-n ${i === cur ? 'cur' : ''} ${answers[i] !== null ? 'done' : ''} ${flagged.has(i) ? 'flag' : ''}" data-go="${i}">${i + 1}</button>`).join('')}</div>
      <div class="train-head"><span>Domanda ${cur + 1}/${qs.length}</span><span>${spec.cert ? esc(spec.title) + (mini ? ' · ridotta' : '') : esc(chapterName(q.chapter))}</span></div>
      <div class="question">${renderMarkup(q.question)}</div>
      <div class="options">
        ${q.options.map((o, i) => `<button class="opt ${answers[cur] === i ? 'picked' : ''}" data-o="${i}"><span class="opt-key">${'ABCDEFG'[i]}</span><span>${q.code ? `<code>${esc(o)}</code>` : inline(o)}</span></button>`).join('')}
      </div>
      <div class="step-actions ex-nav">
        <button class="ghost" data-x="prev" ${cur === 0 ? 'disabled' : ''}>◂</button>
        <button class="ghost ${flagged.has(cur) ? 'on' : ''}" data-x="flag">${flagged.has(cur) ? '★ Segnata' : '☆ Rivedi dopo'}</button>
        ${cur < qs.length - 1 ? '<button class="next" data-x="next">Avanti ▸</button>' : '<button class="next" data-x="submit">Consegna ▸</button>'}
      </div>`;
    box.scrollIntoView({ block: 'start' });
  };

  const finish = (timeUp: boolean) => {
    over = true;
    window.clearInterval(timer);
    const r = grade(qs, answers, spec.pass);
    const cr = spec.cert ? gradeCert(spec, qs, answers) : null;
    if (cr?.scaled !== undefined && spec.scale) r.passed = cr.scaled >= spec.scale[2];
    const secs = Math.min(spec.minutes * 60, Math.round((Date.now() - started) / 1000));
    recordExam(save, { kind, campaign: save.campaign ?? 'cyber', day: today(), score: r.score, total: r.total, pct: r.pct, passed: r.passed, secs, ...(cr ? { byDomain: cr.byDomain, byObj: cr.byObj, scaled: cr.scaled, mini: mini || undefined } : {}) });
    save.learn ??= {};
    qs.forEach((q, i) => {
      const skills = skillsInQuiz(q.question, q.options);
      if (skills.length) recordAttempt(save.learn, { skills, ok: answers[i] === q.correct, kind: 'esame', day: today(), error: answers[i] === q.correct ? undefined : 'risposta' });
    });
    track(save, 'exam');
    const xp = r.passed ? (spec.cert ? (mini ? 60 : 150) : kind === 'finale' ? 120 : 60) : 0;
    save.xp += xp;
    host.persist();
    const weak = r.byChapter.filter(([, ok, tot]) => tot >= 2 && ok / tot < 0.7);
    const wrong = qs.map((q, i) => ({ q, i })).filter(({ q, i }) => answers[i] !== q.correct);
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
      ${wrong.length ? `<h3 class="coach-h">Le risposte sbagliate (${wrong.length})</h3>` : ''}
      <div class="ex-review">
        ${wrong
          .map(({ q, i }) => {
            const a = answers[i];
            const fmt = (o: string) => (q.code ? `<code>${esc(o)}</code>` : inline(o));
            return `<details class="ex-wrong"><summary>${i + 1}. ${inline(q.question.split('\n')[0]).slice(0, 400)}</summary>
              <div class="prose">${renderMarkup(q.question)}</div>
              <p class="ex-a ko">La tua: ${a === null ? '<em>nessuna risposta</em>' : fmt(q.options[a])}</p>
              <p class="ex-a ok">Corretta: ${fmt(q.options[q.correct])}</p>
              <div class="prose">${renderMarkup(q.explain)}</div></details>`;
          })
          .join('')}
      </div>
      <div class="step-actions">
        <button class="ghost" data-x="home">Esami</button>
        <button class="next" data-x="again">Un altro ▸</button>
      </div>`;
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
    if (o) {
      answers[cur] = Number(o.dataset.o);
      box.querySelectorAll('.opt').forEach((b) => b.classList.toggle('picked', b === o));
      box.querySelector(`.ex-n[data-go="${cur}"]`)?.classList.add('done');
      const cnt = box.querySelector('.ex-bar span:nth-child(2)');
      if (cnt) cnt.textContent = `${answers.filter((a) => a !== null).length}/${qs.length} risposte`;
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
    } else if (x === 'next' && cur < qs.length - 1) {
      cur++;
      render();
    } else if (x === 'flag') {
      if (flagged.has(cur)) flagged.delete(cur);
      else flagged.add(cur);
      render();
    } else if (x === 'submit') {
      reviewing = true;
      filter = answers.some((a) => a === null) ? 'empty' : flagged.size ? 'flag' : 'all';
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
function certReport(certId: 'secplus' | 'ejpt', cr: { byDomain: Record<string, [number, number]>; byObj: Record<string, [number, number]> }): string {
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
          return `<li class="${tot && pc < 0.7 ? 'weak' : ''}"><span class="md-name">${esc(d.id)} · ${esc(d.name)} <small>(peso ${d.weight}%)</small></span><span class="md-n">${ok}/${tot}</span><span class="md-bar"><i style="width:${pc * 100}%"></i></span></li>`;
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
