// Palestra della memoria: schermata riassuntiva e sessione di esercizi.

import { track as statTrack } from '../game/stats';
import {
  LEARNED_BOX,
  buildCards,
  buildSession,
  bumpStreak,
  checkBuild,
  checkTyped,
  exerciseFor,
  liveStreak,
  review,
  stats,
  today,
  type Card,
  type Exercise,
  type SessionItem,
} from '../game/cards';
import type { SaveData } from '../game/state';
import { recordAttempt } from '../game/engine';
import { track } from '../game/contracts';
import { useRestIfNeeded } from '../game/shop';
import { isWhyQuestion, skillsInLine, skillsInQuiz } from '../game/skills';
import { openManual } from './manual';
import { inline, renderMarkup } from './markup';
import { credit, mountPbq, newPbqState, pbqFeedbackHtml, pbqHtml, type PbqState } from './pbq';
import type { Pbq } from '../content/pbq';
import { bindReports, reportBtn } from './report';

export interface MemoryHost {
  save: SaveData;
  persist(): void;
  /** torna alla schermata riassuntiva */
  home(): void;
  /** entra nella sessione (serve al tasto indietro) */
  enter(): void;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const days = (n: number) => (n === 1 ? '1 giorno' : `${n} giorni`);

/** Una domanda a scelta multipla presa dalle missioni o dalla banca degli esami. */
export interface QuizItem {
  question: string;
  options: string[];
  correct: number;
  explain: string;
}

/** Un elemento di una sessione: una carta di Memoria oppure una domanda. */
export interface RunItem {
  card?: Card;
  quiz?: QuizItem;
  /** domanda pratica interattiva */
  pbq?: Pbq;
  /** etichetta mostrata in alto (argomento o capitolo) */
  tag?: string;
  box: number;
  early: boolean;
  isNew: boolean;
}

const itemKey = (it: RunItem): string => (it.card ? `c|${it.card.id}` : it.pbq ? `p|${it.pbq.id}` : `q|${it.quiz?.question ?? ''}`);

/** Argomento di una carta: il comando che allena, o il mazzo per le carte di fatti. */
function cardTopic(c: Card): string {
  if (c.kind === 'fact') return `deck:${c.deck}`;
  return skillsInLine(c.cmd ?? c.answer)[0] ?? `deck:${c.deck}`;
}

/**
 * Sceglie un esercizio diverso sullo stesso argomento: un'altra carta sullo stesso comando
 * (o dello stesso mazzo), oppure un'altra domanda che tocca le stesse competenze.
 */
export function makeAlternative(cards: readonly Card[], quizzes: readonly { quiz: QuizItem; tag?: string }[]) {
  return (item: RunItem, used: ReadonlySet<string>): RunItem | null => {
    if (item.card) {
      const topic = cardTopic(item.card);
      const pool = cards.filter((c) => c.id !== item.card!.id && !used.has(`c|${c.id}`) && cardTopic(c) === topic);
      if (!pool.length) return null;
      const card = pool[Math.floor(Math.random() * pool.length)];
      return { card, tag: item.tag, box: 0, early: false, isNew: false };
    }
    if (item.quiz) {
      const want = new Set(skillsInQuiz(item.quiz.question, item.quiz.options));
      if (!want.size) return null;
      const pool = quizzes.filter((q) => q.quiz.question !== item.quiz!.question && !used.has(`q|${q.quiz.question}`) && skillsInQuiz(q.quiz.question, q.quiz.options).some((k) => want.has(k)));
      if (pool.length) {
        const q = pool[Math.floor(Math.random() * pool.length)];
        return { quiz: q.quiz, tag: q.tag ?? item.tag, box: 0, early: false, isNew: false };
      }
      // nessuna domanda simile: un esercizio attivo sul comando della domanda
      const cardPool = cards.filter((c) => c.kind !== 'fact' && want.has(cardTopic(c)) && !used.has(`c|${c.id}`));
      if (!cardPool.length) return null;
      return { card: cardPool[Math.floor(Math.random() * cardPool.length)], tag: item.tag, box: 0, early: false, isNew: false };
    }
    return null;
  };
}

export interface RunResult {
  firstTry: number;
  total: number;
  xp: number;
  /** elementi sbagliati al primo tentativo */
  missed: RunItem[];
}

export interface RunHost {
  save: SaveData;
  persist(): void;
}


export function dueCount(save: SaveData): number {
  return stats(buildCards(save.completed, save.known), save.srs, today()).due;
}

/** Schermata riassuntiva: serie, carte in scadenza, progressi per argomento. */
export function renderMemoryHome(box: HTMLElement, host: MemoryHost): void {
  const { save } = host;
  const day = today();
  const cards = buildCards(save.completed, save.known);
  if (cards.length === 0) {
    box.innerHTML = `<p class="empty">Qui alleni la memoria con esercizi brevi: scegliere l'opzione giusta, ricomporre un comando, scriverlo senza aiuti. Le carte arrivano man mano che avanzi nel corso: completa la prima missione per sbloccare le prime.</p>`;
    return;
  }
  const st = stats(cards, save.srs, day);
  if (useRestIfNeeded(save, day)) host.persist();
  const streak = liveStreak(save.streak, day);
  const doneToday = save.streak.day === day;
  const plan = buildSession(cards, save.srs, day);
  const early = plan.length > 0 && plan.every((i) => i.early);

  const byDeck = new Map<string, { total: number; learned: number; seen: number }>();
  for (const c of cards) {
    const d = byDeck.get(c.deck) ?? { total: 0, learned: 0, seen: 0 };
    d.total++;
    const s = save.srs[c.id];
    if (s) d.seen++;
    if (s && s[0] >= LEARNED_BOX) d.learned++;
    byDeck.set(c.deck, d);
  }

  box.innerHTML = `
    <div class="mem-top">
      <div class="mem-streak ${doneToday ? 'on' : ''}">
        <span class="mem-num">${streak}</span>
        <span class="mem-lab">${streak === 1 ? 'giorno di fila' : 'giorni di fila'}</span>
        <span class="mem-sub">${doneToday ? 'allenamento di oggi fatto' : streak > 0 ? 'allenati oggi per non perdere la serie' : 'inizia oggi la tua serie'} · record ${save.streak.best}</span>
      </div>
      <div class="mem-stats">
        <div><b>${st.due}</b><span>da ripassare</span></div>
        <div><b>${st.fresh}</b><span>nuove</span></div>
        <div><b>${st.learned}</b><span>imparate</span></div>
      </div>
    </div>
    <button class="continue mem-go" data-m="start">
      <span class="c-kicker">${early ? 'RIPASSO ANTICIPATO' : doneToday ? 'UN\'ALTRA SESSIONE' : 'ALLENAMENTO DI OGGI'} · ${plan.length} ESERCIZI · 3-5 MINUTI</span>
      <span class="c-title">${early ? 'Nessuna carta in scadenza: ripassa le più deboli' : 'Inizia ▸'}</span>
      <span class="c-tag">${early ? 'Le carte torneranno da sole nel giorno giusto. Un ripasso in più non fa male.' : 'Prima le carte che stai per dimenticare, poi qualche carta nuova.'}</span>
    </button>
    <h3 class="mem-h">Argomenti</h3>
    <ul class="mem-decks">
      ${[...byDeck]
        .map(
          ([name, d]) => `<li>
            <span class="md-name">${esc(name)}</span>
            <span class="md-n">${d.learned}/${d.total}</span>
            <span class="md-bar"><i class="seen" style="width:${(d.seen / d.total) * 100}%"></i><i style="width:${(d.learned / d.total) * 100}%"></i></span>
          </li>`,
        )
        .join('')}
    </ul>
    <details class="mem-how">
      <summary>Come funziona (e perché funziona)</summary>
      <div class="prose">
        <p><strong>Ricordare è un esercizio, non una lettura.</strong> Rileggere dà l'illusione di sapere; sforzarsi di tirare fuori la risposta dalla testa è ciò che la fissa davvero.</p>
        <p><strong>Ripetizione spaziata.</strong> Ogni carta torna poco prima che tu la dimentichi: dopo 1 giorno, poi 3, 7, 16, 35, 80. Se sbagli torna subito e riparte da più vicino. Così studi solo quello che serve.</p>
        <p><strong>Difficoltà che cresce.</strong> La stessa carta prima ti chiede di <em>riconoscere</em> la risposta tra alcune scelte, poi di <em>ricomporre</em> il comando con i pezzi, infine di <em>scriverlo</em> a mano senza aiuti.</p>
        <p><strong>Poco, ma ogni giorno.</strong> Cinque minuti al giorno valgono più di un'ora la domenica. La serie di giorni serve a questo.</p>
        <p>Una carta è "imparata" quando l'hai ricordata abbastanza volte da non rivederla per almeno una settimana.</p>
      </div>
    </details>`;

  box.onclick = (e) => {
    if ((e.target as HTMLElement).closest('[data-m="start"]')) runSession(box, host, cards, plan);
  };
}

function runSession(box: HTMLElement, host: MemoryHost, cards: Card[], plan: SessionItem[]): void {
  const { save } = host;
  const day = today();
  host.enter();
  runItems(box, host, plan, ({ firstTry, total, xp: gained }) => {
    let xp = gained;
    useRestIfNeeded(save, day);
    const before = save.streak;
    save.streak = bumpStreak(save.streak, day);
    track(save, 'memory', 1, String(day));
    const bonus = before.day === day ? 5 : 15;
    xp += bonus;
    save.xp += bonus;
    host.persist();
    const st = stats(cards, save.srs, day);
    const tomorrow = cards.filter((c) => save.srs[c.id] && save.srs[c.id][1] === day + 1).length;
    box.onclick = null;
    box.innerHTML = `
      <div class="train-end">
        <div class="xp-gain">+${xp} XP</div>
        <p><strong>${firstTry}/${total}</strong> al primo colpo${firstTry === total ? '. Perfetto.' : '. Le carte sbagliate torneranno presto.'}</p>
        <p class="mem-endline">Serie: <strong>${days(save.streak.count)}</strong> · imparate: <strong>${st.learned}</strong> · domani ne tornano <strong>${tomorrow}</strong></p>
        <div class="step-actions">
          <button class="ghost" data-m="home">Fine</button>
          <button class="next" data-m="again">Ancora ▸</button>
        </div>
      </div>`;
    box.onclick = (e) => {
      const m = (e.target as HTMLElement).closest<HTMLElement>('[data-m]')?.dataset.m;
      if (m === 'home') host.home();
      if (m === 'again') {
        const next = buildSession(buildCards(save.completed, save.known), save.srs, today());
        if (next.length) runSession(box, host, cards, next);
        else host.home();
      }
    };
  });
}

/**
 * Esegue una serie di esercizi (carte di Memoria e domande) con spiegazione dopo ogni
 * risposta. Gli errori tornano in coda finché non vengono corretti (al massimo maxRetry volte).
 * Le carte aggiornano la ripetizione spaziata; il punteggio conta solo il primo tentativo.
 */
export function runItems(
  box: HTMLElement,
  host: RunHost,
  plan: RunItem[],
  onFinish: (r: RunResult) => void,
  opts: { maxRetry?: number; xpEach?: number; where?: string; alternative?: (item: RunItem, used: ReadonlySet<string>) => RunItem | null } = {},
): void {
  const { save } = host;
  const day = today();
  const maxRetry = opts.maxRetry ?? 2;
  const alternative = opts.alternative ?? makeAlternative(buildCards(save.completed, save.known), []);
  const used = new Set(plan.map(itemKey));
  const xpEach = opts.xpEach ?? 2;
  const queue: { item: RunItem; retry: number }[] = plan.map((item) => ({ item, retry: 0 }));
  const total = plan.length;
  let pos = 0;
  let firstTry = 0;
  let xp = 0;
  const missed: RunItem[] = [];
  let ex: Exercise | null = null;
  let answered = false;
  let built: number[] = [];

  const finish = () => {
    box.onclick = null;
    onFinish({ firstTry, total, xp, missed });
  };

  const quizExercise = (q: QuizItem): Exercise => {
    const order = q.options.map((_, i) => i).sort(() => Math.random() - 0.5);
    return { type: 'choice', prompt: q.question, options: order.map((i) => q.options[i]), correct: order.indexOf(q.correct), optionsCode: false };
  };

  const render = () => {
    if (pos >= queue.length) return finish();
    const { item, retry } = queue[pos];
    if (item.pbq) return renderPbq(item, retry);
    // al secondo tentativo si torna a un esercizio più facile (per i comandi: completarne uno scegliendo il pezzo mancante)
    ex = item.quiz ? quizExercise(item.quiz) : exerciseFor(item.card!, retry ? (item.card!.kind === 'ex' ? 0 : Math.min(item.box, 1)) : item.box);
    answered = false;
    built = [];
    const left = queue.length - total;
    const head = `
      <div class="mem-prog"><i style="width:${(Math.min(pos, total) / total) * 100}%"></i></div>
      <div class="train-head"><span>${esc(item.tag ?? item.card?.deck ?? '')}</span><span>${retry ? `DA RIVEDERE${left > 1 ? ` · ${queue.length - pos} rimaste` : ''}` : item.quiz ? `${pos + 1}/${total}` : item.isNew ? 'NUOVA' : (ex.type === 'build' ? 'Ricomponi' : ex.type === 'type' ? 'Scrivi' : 'Riconosci').toUpperCase()}</span></div>
      <div class="question mem-q">${item.quiz ? renderMarkup(ex.prompt) : `<p>${inline(ex.prompt)}</p>`}</div>`;
    let body = '';
    if (ex.type === 'choice') {
      const code = ex.optionsCode;
      body = `${ex.code ? `<pre class="mem-code">${esc(ex.code)}</pre>` : ''}
        <div class="options ${code ? 'mem-grid' : ''}">
          ${ex.options.map((o, i) => `<button class="opt ${code ? 'mem-codeopt' : ''}" data-o="${i}"><span>${code ? `<code>${esc(o)}</code>` : item.quiz ? inline(o) : esc(o)}</span></button>`).join('')}
        </div>`;
    } else if (ex.type === 'build') {
      body = `<p class="mem-hint">${inline(ex.hint)}</p>
        <div class="mem-line" data-m="line"></div>
        <div class="mem-bank">${ex.tokens.map((t, i) => `<button class="chip" data-k="${i}">${esc(t)}</button>`).join('')}</div>
        <div class="step-actions"><button class="next" data-m="check" disabled>Verifica</button></div>`;
    } else {
      body = `<input class="mem-input ${ex.code ? 'code' : ''}" type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${ex.code ? 'scrivi qui' : 'la tua risposta'}" />
        <div class="step-actions"><button class="ghost" data-m="dunno">Non lo ricordo</button><button class="next" data-m="check">Verifica</button></div>`;
    }
    box.innerHTML = `${head}${body}<div class="train-explain"></div>`;
    const input = box.querySelector<HTMLInputElement>('.mem-input');
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submitTyped();
      });
      if (window.matchMedia?.('(pointer: fine)').matches) input.focus();
    }
    box.scrollIntoView({ block: 'start' });
  };

  let ps: PbqState | null = null;
  const renderPbq = (item: RunItem, retry: number) => {
    ex = null;
    answered = false;
    ps = newPbqState(item.pbq!);
    box.innerHTML = `
      <div class="mem-prog"><i style="width:${(Math.min(pos, total) / total) * 100}%"></i></div>
      <div class="train-head"><span>${esc(item.tag ?? '')}</span><span>${retry ? 'DA RIVEDERE' : `${pos + 1}/${total} · PRATICA`}</span></div>
      <div class="pbq-holder"></div>
      <div class="step-actions"><button class="next" data-m="pcheck">Verifica</button></div>
      <div class="train-explain"></div>`;
    mountPbq(box, ps);
    box.scrollIntoView({ block: 'start' });
  };

  const drawLine = () => {
    if (ex?.type !== 'build') return;
    const tokens = ex.tokens;
    const line = box.querySelector<HTMLElement>('[data-m="line"]')!;
    line.innerHTML = built.map((k) => `<button class="chip on" data-u="${k}">${esc(tokens[k])}</button>`).join('');
    box.querySelectorAll<HTMLButtonElement>('.mem-bank .chip').forEach((b) => b.classList.toggle('used', built.includes(Number(b.dataset.k))));
    box.querySelector<HTMLButtonElement>('[data-m="check"]')!.disabled = built.length === 0;
  };

  /** Registra l'esito e mostra la spiegazione. */
  const settle = (ok: boolean, given?: string) => {
    const cur = queue[pos];
    const card = cur.item.card;
    const quiz = cur.item.quiz;
    answered = true;
    if (cur.retry === 0) {
      if (card) review(save.srs, card.id, ok, day, cur.item.early);
      // il motore di apprendimento riceve anche le risposte di Memoria, ripassi e verifiche
      const skills = card ? (card.kind === 'fact' ? [] : skillsInLine(card.cmd ?? card.answer)) : quiz ? skillsInQuiz(quiz.question, quiz.options) : [];
      if (skills.length) {
        save.learn ??= {};
        recordAttempt(save.learn, { skills, ok, day, kind: card ? 'memoria' : quiz && isWhyQuestion(quiz.question) ? 'ragionamento' : 'quiz', error: ok ? undefined : 'risposta' });
      }
      if (quiz) statTrack({ t: 'answer', question: quiz.question, where: opts.where ?? 'Memoria', ok });
      if (ok) {
        track(save, 'card');
        firstTry++;
        xp += xpEach;
        save.xp += xpEach;
      } else missed.push(cur.item);
      host.persist();
    }
    // dopo un errore torna un esercizio DIVERSO sullo stesso punto, se esiste: verifica la comprensione, non il ricordo della risposta
    let swapped = false;
    if (!ok && cur.retry < maxRetry) {
      const alt = alternative(cur.item, used);
      if (alt) {
        used.add(itemKey(alt));
        swapped = true;
      }
      queue.push({ item: alt ?? cur.item, retry: cur.retry + 1 });
    }
    box.querySelectorAll<HTMLButtonElement>('.opt, .chip, [data-m="check"], [data-m="dunno"], [data-m="pcheck"]').forEach((b) => (b.disabled = true));
    const input = box.querySelector<HTMLInputElement>('.mem-input');
    if (input) input.disabled = true;
    const sol = !card ? '' : card.code ? `<pre class="mem-code">${esc(card.answer)}</pre>` : `<p class="mem-sol">${esc(card.answer)}</p>`;
    const note = card?.note ? `<p>${inline(card.note)}</p>` : '';
    const man = card ? (card.cmd ?? (card.kind === 'cmd' ? card.answer : null)) : null;
    const again =
      !ok && cur.retry < maxRetry
        ? swapped
          ? '<p class="mem-again">Tra poco arriva una domanda diversa sullo stesso argomento: serve a verificare che il punto sia chiaro, non che tu ricordi questa risposta.</p>'
          : '<p class="mem-again">Tornerà tra poco: l\'obiettivo è chiudere la sessione sapendola.</p>'
        : '';
    box.querySelector('.train-explain')!.innerHTML = `
      <div class="${ok ? 'success' : 'feedback wrong'}">
        ${cur.item.pbq ? '' : `<p>${ok ? 'Giusto.' : 'Non ancora.'}`}${!ok && given ? ` Hai scritto: <code>${esc(given)}</code>` : ''}${cur.item.pbq ? '' : '</p>'}
        ${quiz ? renderMarkup(quiz.explain) : ''}
        ${cur.item.pbq && ps ? pbqFeedbackHtml(ps) : ''}
        ${!card ? '' : ok && ex?.type === 'choice' && !card.note ? '' : `${ok ? '' : '<p>Risposta corretta:</p>'}${ok && ex?.type !== 'type' ? '' : sol}${note}`}
        ${card && card.kind === 'opt' && card.desc ? `<p><code>${esc(card.cmd!)} ${esc(card.answer)}</code>: ${inline(card.desc)}</p>` : ''}
        ${again}
      </div>
      <div class="step-actions">
        ${quiz || cur.item.pbq ? reportBtn(cur.item.tag ?? 'ripasso', quiz ? quiz.question : `[pratica] ${cur.item.pbq!.title}`) : ''}
        ${man ? `<button class="ghost" data-m="man" data-cmd="${esc(man)}">Manuale: ${esc(man)}</button>` : ''}
        <button class="next" data-m="next">${pos + 1 < queue.length ? 'Avanti ▸' : 'Risultato ▸'}</button>
      </div>`;
    box.querySelector('.train-explain')!.scrollIntoView({ block: 'nearest' });
  };

  /** Risposta scritta diversa da quella attesa ma forse equivalente: decide il giocatore. */
  const selfGrade = (given: string) => {
    answered = true;
    const card = queue[pos].item.card!;
    box.querySelectorAll<HTMLButtonElement>('[data-m="check"], [data-m="dunno"]').forEach((b) => (b.disabled = true));
    box.querySelector<HTMLInputElement>('.mem-input')!.disabled = true;
    box.querySelector('.train-explain')!.innerHTML = `
      <div class="feedback mem-self">
        <p>Non coincide con la soluzione attesa. Un comando si può scrivere in più modi: confronta e giudica tu, con onestà.</p>
        <p class="mem-k">LA TUA</p><pre class="mem-code">${esc(given)}</pre>
        <p class="mem-k">ATTESA</p><pre class="mem-code">${esc(card.answer)}</pre>
      </div>
      <div class="step-actions">
        <button class="ghost" data-m="self-no">Era sbagliata</button>
        <button class="next" data-m="self-ok">Era equivalente</button>
      </div>`;
    box.querySelector('.train-explain')!.scrollIntoView({ block: 'nearest' });
  };

  const submitTyped = () => {
    if (answered || ex?.type !== 'type') return;
    const given = box.querySelector<HTMLInputElement>('.mem-input')!.value.trim();
    if (!given) return;
    if (checkTyped(ex, given)) settle(true);
    else if (ex.lenient) selfGrade(given);
    else settle(false, given);
  };

  box.onclick = (e) => {
    const t = e.target as HTMLElement;
    const m = t.closest<HTMLElement>('[data-m]')?.dataset.m;
    if (m === 'man') return openManual(t.closest<HTMLElement>('[data-cmd]')!.dataset.cmd);
    if (m === 'next') {
      pos++;
      return render();
    }
    if (m === 'self-ok') return settle(true);
    if (m === 'self-no') return settle(false);
    if (m === 'pcheck' && !answered && ps) {
      const holder = box.querySelector<HTMLElement>('.pbq-holder')!;
      holder.innerHTML = pbqHtml(ps, true);
      return settle(credit(ps) === 1);
    }
    if (answered || !ex) return;
    if (ex.type === 'choice') {
      const o = t.closest<HTMLElement>('[data-o]');
      if (!o) return;
      const chosen = Number(o.dataset.o);
      const correct = ex.correct;
      box.querySelectorAll<HTMLButtonElement>('.opt').forEach((b) => {
        const v = Number(b.dataset.o);
        if (v === correct) b.classList.add('right');
        else if (v === chosen) b.classList.add('wrong');
      });
      return settle(chosen === correct);
    }
    if (ex.type === 'build') {
      const add = t.closest<HTMLElement>('[data-k]');
      const del = t.closest<HTMLElement>('[data-u]');
      if (add && !built.includes(Number(add.dataset.k))) built.push(Number(add.dataset.k));
      else if (del) built = built.filter((k) => k !== Number(del.dataset.u));
      else if (m === 'check') {
        const tokens = ex.tokens;
        const given = built.map((k) => tokens[k]).join(' ');
        return settle(checkBuild(ex, built.map((k) => tokens[k])), given);
      }
      return drawLine();
    }
    if (m === 'check') return submitTyped();
    if (m === 'dunno') return settle(false);
  };

  bindReports(box);
  render();
}
