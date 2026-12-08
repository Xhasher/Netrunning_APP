// Palestra della memoria: carte a ripetizione spaziata.
//
// Le carte nascono da due fonti: i mazzi di "codici" (porte, Event ID, permessi...)
// e il Manuale (nome dei comandi, opzioni, esempi). Una carta entra in gioco solo
// quando l'argomento è stato affrontato nel corso.
//
// Ogni carta sale di "scatola" a ogni risposta giusta: più è alta la scatola, più
// tardi torna e più difficile è l'esercizio (riconoscere -> ricomporre -> scrivere).

import { EX_TASKS } from './extasks';
import { CHAPTERS, allMissions, campaignOf } from '../content';
import type { CampaignId, Mission } from './types';
import { FACT_DECKS } from '../content/facts';
import '../content/world';
import '../engine/manual';
import { MANPAGES } from '../engine/manpages';
import { COMMANDS } from '../engine/shell';
import { commandsInLine, commandsInMarkup, flagsInLine, optHead } from './cmdparse';

export type CardKind = 'fact' | 'cmd' | 'opt' | 'ex';

export interface Card {
  id: string;
  kind: CardKind;
  /** gruppo mostrato al giocatore */
  deck: string;
  /** ordine di introduzione: prima le cose imparate prima */
  order: number;
  /** domanda (mini-markdown in linea) */
  prompt: string;
  answer: string;
  accept?: string[];
  note?: string;
  /** la risposta è codice (va mostrata in monospazio e confrontata senza toccare le maiuscole) */
  code: boolean;
  /** si può chiedere di scriverla a mano */
  typeable: boolean;
  /** risposte sbagliate plausibili */
  pool: string[];
  /** solo opzioni: comando e descrizione, per la domanda inversa */
  cmd?: string;
  desc?: string;
  descPool?: string[];
  /** solo opzioni: il corso l'ha mostrata in una missione completata (le verifiche usano solo queste) */
  taught?: boolean;
  /** esempio con un programma dentro (awk, sed...): solo a pezzi, mai da scrivere a memoria */
  buildOnly?: boolean;
}

export type Exercise =
  | { type: 'choice'; prompt: string; code?: string; options: string[]; correct: number; optionsCode: boolean }
  | { type: 'build'; prompt: string; tokens: string[]; answer: string[]; hint: string }
  | { type: 'type'; prompt: string; answer: string; accept: string[]; code: boolean; lenient: boolean; line?: boolean };

/** [scatola, giorno in cui torna] */
export type Srs = Record<string, [number, number]>;

/** Dopo quanti giorni torna una carta, per scatola. */
export const INTERVALS = [0, 1, 3, 7, 16, 35, 80];
export const MAX_BOX = INTERVALS.length - 1;
/** Da questa scatola in su la carta si considera "imparata". */
export const LEARNED_BOX = 3;

export function today(now = new Date()): number {
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
}

type Rnd = () => number;

export function shuffle<T>(arr: readonly T[], rnd: Rnd = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------- cosa è sbloccato

/** Comandi del Manuale non trattati nelle missioni: si sbloccano finendo il capitolo indicato. */
const EXTRA: Record<string, string[]> = {
  ch01: ['rmdir', 'which', 'file', 'stat'],
  ch03: ['chown', 'groups', 'df', 'du', 'free', 'uname', 'uptime', 'who', 'w', 'last', 'lastb', 'systemctl', 'tar', 'lsb_release'],
  ch04: ['tr', 'tee', 'xargs', 'diff', 'awk', 'sed', 'journalctl', 'strings'],
  ch05: ['seq', 'true', 'false'],
  ch06: ['md5sum', 'sha1sum', 'xxd'],
  ch09: ['netstat', 'traceroute', 'nslookup', 'nc'],
  ch10: ['crtsh', 'cve'],
};

let taughtAt: Map<string, number[]> | null = null;

/**
 * Per ogni comando, l'indice (in allMissions) della prima missione che lo spiega,
 * una per campagna: chi segue solo l'ethical hacking sblocca i comandi dalle sue missioni.
 */
function taughtIndex(): Map<string, number[]> {
  if (!taughtAt) {
    const map = new Map<string, number[]>();
    const first = new Map<string, number>();
    const add = (c: string, i: number, camp: string) => {
      const k = `${camp}:${c}`;
      if (first.has(k)) return;
      first.set(k, i);
      map.set(c, [...(map.get(c) ?? []), i]);
    };
    let i = 0;
    for (const ch of CHAPTERS)
      for (const m of ch.missions) {
        const camp = campaignOf(ch.id);
        for (const s of m.steps) {
          if (s.kind === 'quiz') continue;
          const text = s.kind === 'task' ? [s.body, ...s.hints.map((h) => h)].join('\n') : s.body;
          for (const c of commandsInMarkup(text)) add(c, i, camp);
        }
        i++;
      }
    // comandi che il corso non spiega in una missione: entrano dopo il capitolo più vicino (corso di cyber security)
    let end = 0;
    for (const ch of CHAPTERS) {
      end += ch.missions.length;
      for (const c of EXTRA[ch.id] ?? []) if (MANPAGES[c] && !first.has(`cyber:${c}`)) add(c, end - 1, 'cyber');
    }
    taughtAt = map;
  }
  return taughtAt;
}

/**
 * Comandi che il giocatore ha incontrato: spiegati in missioni completate oppure già usati.
 * Con `prefer` si usa, se completata, la missione di quella campagna (serve alle verifiche di capitolo).
 */
export function unlockedCommands(completed: readonly string[], known: readonly string[], prefer?: CampaignId): Map<string, number> {
  const out = new Map<string, number>();
  const done = new Set(completed);
  const idx = taughtIndex();
  const missions = allMissions();
  const campOf = missionCampaign();
  for (const [c, list] of idx) {
    const ok = list.filter((i) => done.has(missions[i].id));
    if (!ok.length) continue;
    const pref = prefer ? ok.filter((i) => campOf[i] === prefer) : [];
    out.set(c, Math.min(...(pref.length ? pref : ok)));
  }
  for (const c of known) if (!out.has(c) && MANPAGES[c] && !MANPAGES[c].game) out.set(c, idx.get(c)?.[0] ?? missions.length);
  return out;
}

let campCache: CampaignId[] | null = null;
function missionCampaign(): CampaignId[] {
  return (campCache ??= CHAPTERS.flatMap((ch) => ch.missions.map(() => campaignOf(ch.id))));
}

// ---------------------------------------------------------------- opzioni spiegate nel corso

/**
 * Le righe di codice che una missione mostra a tutti: lezioni, consegne, spiegazioni dopo
 * l'esercizio, domande e spiegazioni dei quiz. Gli aiuti no: si vedono solo se richiesti.
 */
export function missionCodeLines(m: Mission): string[] {
  const out: string[] = [];
  for (const s of m.steps) {
    const txt =
      s.kind === 'quiz'
        ? [s.question, ...s.options, s.explain ?? ''].join('\n')
        : s.kind === 'task'
          ? [s.body, s.success].join('\n')
          : s.body;
    for (const b of txt.matchAll(/```\n?([\s\S]*?)```/g)) out.push(...b[1].split('\n').map((l) => l.replace(/^[$#]\s*/, '')));
    for (const b of txt.replace(/```[\s\S]*?```/g, '').matchAll(/`([^`]+)`/g)) out.push(b[1]);
  }
  return out;
}

let flagCache: Map<string, Set<string>> | null = null;

/** Per ogni missione, le opzioni "comando opzione" che mostra. */
function flagsByMission(): Map<string, Set<string>> {
  if (!flagCache) {
    flagCache = new Map();
    for (const m of allMissions()) {
      const set = new Set<string>();
      for (const l of missionCodeLines(m)) for (const [c, fs] of Object.entries(flagsInLine(l))) for (const f of fs) set.add(`${c} ${f}`);
      flagCache.set(m.id, set);
    }
  }
  return flagCache;
}

/** Le opzioni che il giocatore ha visto nelle missioni completate ("ls -l", "grep -i"...). */
export function taughtFlags(completed: readonly string[]): Set<string> {
  const by = flagsByMission();
  const out = new Set<string>();
  for (const id of completed) for (const f of by.get(id) ?? []) out.add(f);
  return out;
}

/** La riga usa solo opzioni già viste? */
export function usesTaughtFlags(line: string, taught: ReadonlySet<string>): boolean {
  return Object.entries(flagsInLine(line)).every(([c, fs]) => fs.every((f) => taught.has(`${c} ${f}`)));
}

/** Descrizioni del Manuale che hanno senso solo dopo l'esempio precedente ("lo stesso, ma..."). */
export const CONTEXTUAL_DESC = /^(\.\.\.|…|lo stesso|la stessa|gli stessi|le stesse|stesso|stessa|come sopra|come prima|applica|quell[aoie]\b|poi\b|e poi\b|anche\b|di nuovo|ancora\b|ora\b|adesso\b|forma abbreviata|leggerne|due modifiche)/i;

// ---------------------------------------------------------------- generazione

/** Spezza un comando in pezzi, tenendo insieme ciò che sta tra virgolette. */
export function tokenize(cmd: string): string[] {
  return cmd.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? [];
}

const flagOf = (key: string) => key.split(/\s+/)[0];

function exampleOk(line: string, desc: string): boolean {
  if (line.includes('\n') || line.length > 64 || desc.length < 6) return false;
  const n = tokenize(line).length;
  return n >= 1 && n <= 9;
}

/** Tutte le carte disponibili per questo giocatore. */
export function buildCards(completed: readonly string[], known: readonly string[], prefer?: CampaignId): Card[] {
  const cards: Card[] = [];
  const done = new Set(completed);
  const missions = allMissions();
  const cmds = unlockedCommands(completed, known, prefer);
  const taught = taughtFlags(completed);
  const chainTaught = missions.some((m) => done.has(m.id) && missionCodeLines(m).some((l) => /&&/.test(l)));
  const names = [...cmds.keys()].filter((c) => COMMANDS[c] && MANPAGES[c]?.short);
  const allFlags = new Set<string>();
  for (const c of cmds.keys()) for (const [k] of MANPAGES[c]?.options ?? []) if (!k.includes(' / ')) allFlags.add(flagOf(k));

  for (const deck of FACT_DECKS) {
    if (!done.has(deck.unlock)) continue;
    const base = missions.findIndex((m) => m.id === deck.unlock) * 1000 + 500;
    const answers = [...new Set(deck.items.map((i) => i.a))];
    const questions = deck.items.map((i) => i.q);
    deck.items.forEach((it, n) => {
      cards.push({
        id: `f:${deck.id}:${it.q}`,
        kind: 'fact',
        deck: deck.title,
        order: base + n * 2,
        prompt: deck.ask(it.q),
        answer: it.a,
        accept: it.accept,
        note: it.note,
        code: false,
        typeable: !!deck.typeFwd,
        pool: answers.filter((a) => a !== it.a && !(it.accept ?? []).includes(a.toLowerCase())),
      });
      if (deck.askReverse)
        cards.push({
          id: `r:${deck.id}:${it.q}`,
          kind: 'fact',
          deck: deck.title,
          order: base + n * 2 + 1,
          prompt: deck.askReverse(it.a),
          answer: it.q,
          accept: it.q.startsWith('/') ? [it.q.slice(1)] : undefined,
          note: it.note,
          code: false,
          typeable: true,
          pool: questions.filter((q) => q !== it.q),
        });
    });
  }

  for (const [name, idx] of cmds) {
    const page = MANPAGES[name];
    if (!page || page.game) continue;
    const base = idx * 1000;
    const deck = page.cat ?? 'Comandi';
    if (COMMANDS[name] && page.short)
      cards.push({
        id: `c:${name}`,
        kind: 'cmd',
        deck,
        order: base,
        prompt: `Quale comando serve a questo: **${page.short}**?`,
        answer: name,
        // un comando che fa lo stesso lavoro (ss / netstat) è giusto anche lui: mai tra le alternative
        accept: names.filter((n) => n !== name && sameJob(n, name)),
        code: true,
        typeable: true,
        pool: names.filter((n) => n !== name && MANPAGES[n].short !== page.short && !sameJob(n, name)),
      });
    const opts = (page.options ?? []).filter(([k]) => !k.includes(' / '));
    const flags = opts.map(([k]) => flagOf(k));
    opts.forEach(([key, desc], n) => {
      const flag = flagOf(key);
      if (flags.indexOf(flag) !== n) return; // stessa opzione con due forme: una carta sola
      cards.push({
        id: `o:${name}:${flag}`,
        kind: 'opt',
        deck,
        order: base + 10 + n,
        prompt: `In \`${name}\`, quale opzione fa questo: **${desc}**?`,
        answer: flag,
        accept: key !== flag ? [key] : undefined,
        code: true,
        typeable: true,
        pool: [...flags.filter((f) => f !== flag), ...[...allFlags].filter((f) => !flags.includes(f))],
        cmd: name,
        desc,
        descPool: opts.filter(([k]) => flagOf(k) !== flag).map(([, d]) => d),
        taught: taught.has(`${name} ${flag}`),
      });
    });
    (page.examples ?? []).forEach(([line, desc], n) => {
      // solo gli esempi con una consegna completa (cosa fare e con quali file): vedi extasks.ts
      const task = EX_TASKS[line];
      if (!task || !exampleOk(line, desc)) return;
      // più comandi in una riga (; e &&) solo dopo la missione che li spiega
      if (!chainTaught && /&&|;/.test(line.replace(/"[^"]*"|'[^']*'/g, ''))) return;
      const used = commandsInLine(line);
      if (!used.every((c) => cmds.has(c) || c === 'assign' || c === 'script')) return;
      // si chiede di ricomporre o scrivere solo ciò che il corso ha mostrato: niente opzioni mai viste
      if (!usesTaughtFlags(line, taught)) return;
      const toks = tokenize(line);
      cards.push({
        id: `x:${name}:${n}`,
        kind: 'ex',
        deck,
        order: base + 100 + n,
        prompt: `Scrivi il comando: **${task.task}**`,
        answer: line,
        buildOnly: task.buildOnly,
        code: true,
        typeable: true,
        pool: [...flags.filter((f) => !toks.includes(f)), ...names.filter((c) => !toks.includes(c))],
        cmd: name,
      });
    });
  }
  return cards.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

// ---------------------------------------------------------------- esercizi

function pick(pool: readonly string[], n: number, rnd: Rnd, not: readonly string[] = []): string[] {
  return shuffle([...new Set(pool)].filter((p) => !not.includes(p)), rnd).slice(0, n);
}

function choice(prompt: string, right: string, wrong: string[], optionsCode: boolean, rnd: Rnd, code?: string): Exercise {
  const options = shuffle([right, ...wrong], rnd);
  return { type: 'choice', prompt, code, options, correct: options.indexOf(right), optionsCode };
}

/** L'esercizio adatto alla scatola: 0-1 riconoscere, 2 ricomporre, 3+ scrivere. */
export function exerciseFor(card: Card, box: number, rnd: Rnd = Math.random): Exercise {
  const typed = (lenient = false): Exercise => ({
    type: 'type',
    prompt: card.prompt,
    answer: card.answer,
    accept: card.accept ?? [],
    code: card.code,
    lenient,
    line: card.kind === 'ex',
  });
  const fallback = () => choice(card.prompt, card.answer, pick(card.pool, 3, rnd, [card.answer]), card.code, rnd);

  if (card.kind === 'opt') {
    if (box === 0 && card.descPool && card.desc) {
      // con poche opzioni le alternative vengono da altri comandi (pescate dal pool delle descrizioni)
      const wrong = pick(card.descPool, 3, rnd, [card.desc]);
      if (wrong.length >= 2) return choice(`Cosa fa l'opzione \`${card.answer}\` di \`${card.cmd}\`?`, card.desc, wrong, false, rnd);
    }
    if (box <= 1) return fallback();
    return typed();
  }

  if (card.kind === 'ex') {
    const toks = tokenize(card.answer);
    if (box === 0 || toks.length < 2) {
      if (box >= 2) return typed(true);
      // completa: si nasconde un'opzione (se c'è e ha alternative) oppure il nome del comando
      const flagIdx = toks.findIndex((t, i) => i > 0 && /^-{1,2}[A-Za-z]/.test(t));
      const used = commandsInLine(card.answer);
      for (const hide of flagIdx > 0 ? [flagIdx, 0] : [0]) {
        const isFlag = hide > 0;
        const wrong = pick(
          card.pool.filter((p) => p.startsWith('-') === isFlag && (isFlag || (COMMANDS[p] && !WRAPPERS.has(p) && !used.some((u) => sameJob(u, p))))),
          3,
          rnd,
          [toks[hide]],
        );
        if (wrong.length >= 2) {
          const shown = toks.map((t, i) => (i === hide ? '____' : t)).join(' ');
          return choice(`Completa il comando: **${card.prompt.replace(/^Scrivi il comando: \*\*|\*\*$/g, '')}**`, toks[hide], wrong, true, rnd, shown);
        }
      }
    }
    if (box <= 2 || card.buildOnly) return buildExercise(card, toks, rnd);
    return typed(true);
  }

  // codici e nomi dei comandi
  if (box <= 1 || !card.typeable) {
    const n = box >= 2 ? 5 : 3;
    return choice(card.prompt, card.answer, pick(card.pool, n, rnd, [card.answer]), card.code, rnd);
  }
  return typed();
}

/** Comandi che possono fare lo stesso lavoro: mai l'uno come pezzo di troppo per l'altro. */
const SAME_JOB = [
  ['nslookup', 'dig', 'host'],
  ['ss', 'netstat'],
  ['cat', 'less', 'more', 'bat', 'nl'],
  ['ip', 'ifconfig'],
  ['ls', 'tree', 'dir'],
  ['find', 'locate'],
  ['curl', 'wget'],
  ['ps', 'top', 'htop', 'pgrep'],
  ['grep', 'egrep', 'rg'],
  ['man', 'help', 'info', 'tldr', 'whatis'],
  ['python3', 'python'],
  ['md5sum', 'sha1sum', 'sha256sum'],
  ['rm', 'rmdir'],
  ['whoami', 'id'],
  ['hostname', 'uname'],
  ['test', '['],
];
/** Comandi che ne avviano un altro: aggiunti davanti lasciano il comando giusto (sudo chmod...). */
const WRAPPERS = new Set(['sudo', 'time', 'env', 'xargs', 'watch', 'nohup', 'exec', 'command', 'builtin', 'bash', 'sh', 'tee']);
const sameJob = (a: string, b: string) => a === b || SAME_JOB.some((g) => g.includes(a) && g.includes(b));

/**
 * Ricomporre un comando: i pezzi sono quelli della soluzione più UN solo pezzo di troppo.
 * Il pezzo di troppo è il nome di un ALTRO comando già incontrato, che non può fare lo stesso
 * lavoro: si scarta ragionando su cosa fa ogni comando (copia o sposta? inizio o fine?).
 * Mai un'opzione: un'opzione in più spesso lascia il comando giusto, e la risposta "sbagliata"
 * sarebbe in realtà corretta. L'aiuto dice da dove si parte e quanti pezzi servono.
 */
function buildExercise(card: Card, toks: string[], rnd: Rnd): Exercise {
  const head = toks[0];
  const used = commandsInLine(card.answer);
  const names = card.pool.filter((p) => !p.startsWith('-') && !toks.includes(p) && COMMANDS[p] && !WRAPPERS.has(p) && !used.some((u) => sameJob(u, p)));
  const deck = MANPAGES[card.cmd ?? head]?.cat;
  const near = names.filter((n) => MANPAGES[n]?.cat === deck);
  const extra = pick(near.length ? near : names, 1, rnd);
  const desc = card.prompt.replace(/^Scrivi il comando: /, '');
  const pipes = toks.filter((t) => t === '|').length;
  const hint = `Parti da \`${head}\`: servono ${toks.length} pezzi${extra.length ? ', uno è di troppo' : ''}${pipes ? `. Il simbolo \`|\` passa il risultato al comando dopo` : ''}.`;
  return { type: 'build', prompt: `Ricomponi il comando: ${desc}`, tokens: shuffle([...toks, ...extra], rnd), answer: toks, hint };
}

/** Opzioni del Manuale che si portano dietro un valore ("-n NUM", "-p PORTE"). */
function takesValue(cmd: string, flag: string): boolean {
  return (MANPAGES[cmd]?.options ?? []).some(([k]) => optHead(k) === flag && /^-{1,2}[\w-]+[ =][^\s/-]/.test(k.trim()));
}

/** Comandi i cui argomenti si possono dare in qualsiasi ordine ("cat a b" o "cat b a", "mkdir x y"...). */
const ARGS_ANY_ORDER = new Set(['ls', 'mkdir', 'rmdir', 'rm', 'touch', 'cat', 'wc', 'stat', 'file', 'md5sum', 'sha1sum', 'sha256sum', 'head', 'tail', 'du', 'tree', 'strings']);

/** Comandi in cui l'ordine dei pezzi conta sempre (espressioni, argomenti posizionali). */
const STRICT_ORDER = new Set(['find', 'xargs', 'sed', 'awk', 'tr', 'test', '[', 'echo', 'printf', 'ssh', 'scp', 'git', 'docker', 'systemctl', 'ip', 'python3', 'bash', 'sh']);

/**
 * Forma "normale" di una riga di comando: per ogni pezzo della pipeline il comando,
 * le opzioni (con il loro valore) come insieme e gli argomenti nell'ordine dato.
 * Così `ls -a -l` e `ls -l -a`, o `nmap -sV -p 22 h` e `nmap -p 22 -sV h`, risultano uguali.
 */
export function normalizeCommand(line: string): string {
  const toks = tokenize(line.trim().replace(/[“”]/g, '"').replace(/[‘’]/g, "'"));
  const segs: string[][] = [[]];
  for (const t of toks) {
    if (t === '|' || t === '&&' || t === '||' || t === ';') segs.push([t], []);
    else segs[segs.length - 1].push(t);
  }
  return segs
    .map((seg) => {
      if (seg.length <= 1) return seg.join(' ');
      let i = 0;
      const pre: string[] = [];
      while (i < seg.length - 1 && (seg[i] === 'sudo' || /^\w+=/.test(seg[i]))) pre.push(seg[i++]);
      const cmd = seg[i++];
      const rest = seg.slice(i);
      if (STRICT_ORDER.has(cmd)) return [...pre, cmd, ...rest].join(' ');
      const opts: string[] = [];
      const args: string[] = [];
      for (let j = 0; j < rest.length; j++) {
        const t = rest[j];
        if (/^-{1,2}[A-Za-z]/.test(t)) {
          if (/^-[A-Za-z]{2,}$/.test(t) && !takesValue(cmd, t) && !(MANPAGES[cmd]?.options ?? []).some(([k]) => optHead(k) === t)) {
            // opzioni unite: -la equivale a -l -a
            for (const ch of t.slice(1)) opts.push('-' + ch);
          } else if (takesValue(cmd, t) && j + 1 < rest.length) opts.push(`${t} ${rest[++j]}`);
          else opts.push(t);
        } else args.push(t);
      }
      return [...pre, cmd, ...opts.sort(), ...(ARGS_ANY_ORDER.has(cmd) ? [...args].sort() : args)].join(' ');
    })
    .join(' ');
}

/** La ricomposizione è giusta? Accetta anche un ordine diverso delle opzioni. */
export function checkBuild(ex: Extract<Exercise, { type: 'build' }>, given: readonly string[]): boolean {
  const g = given.join(' ');
  const a = ex.answer.join(' ');
  return g === a || normalizeCommand(g) === normalizeCommand(a);
}

const plain = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ');

const codeNorm = (s: string) => s.trim().replace(/\s+/g, ' ').replace(/[“”]/g, '"').replace(/[‘’]/g, "'");

/** La risposta scritta a mano è giusta? */
export function checkTyped(ex: Extract<Exercise, { type: 'type' }>, given: string): boolean {
  const all = [ex.answer, ...ex.accept];
  if (ex.code) {
    const g = codeNorm(given);
    if (ex.line && all.some((a) => normalizeCommand(a) === normalizeCommand(g))) return true;
    return all.some((a) => codeNorm(a) === g || codeNorm(a).replace(/'/g, '"') === g.replace(/'/g, '"'));
  }
  const g = plain(given);
  return g !== '' && all.some((a) => plain(a) === g);
}

// ---------------------------------------------------------------- ripetizione spaziata

/** Aggiorna la scatola dopo una risposta. Nel ripasso anticipato una risposta giusta non sposta nulla. */
export function review(srs: Srs, id: string, ok: boolean, day: number, early = false): void {
  const cur = srs[id];
  if (ok) {
    if (early && cur) return;
    const box = Math.min(MAX_BOX, (cur?.[0] ?? 0) + 1);
    srs[id] = [box, day + INTERVALS[box]];
  } else {
    const box = Math.max(0, (cur?.[0] ?? 0) - 2);
    srs[id] = [box, day + INTERVALS[box]];
  }
}

export interface SessionItem {
  card: Card;
  box: number;
  isNew: boolean;
  early: boolean;
}

export interface Stats {
  total: number;
  seen: number;
  learned: number;
  due: number;
  fresh: number;
}

export function stats(cards: readonly Card[], srs: Srs, day: number): Stats {
  let seen = 0;
  let learned = 0;
  let due = 0;
  for (const c of cards) {
    const s = srs[c.id];
    if (!s) continue;
    seen++;
    if (s[0] >= LEARNED_BOX) learned++;
    if (s[1] <= day) due++;
  }
  return { total: cards.length, seen, learned, due, fresh: cards.length - seen };
}

/**
 * Compone una sessione breve e mescolata: prima le carte in scadenza, poi qualche carta nuova.
 * Se non c'è nulla in scadenza né di nuovo, propone un ripasso anticipato delle carte più deboli.
 */
export function buildSession(cards: readonly Card[], srs: Srs, day: number, size = 12, maxNew = 6, rnd: Rnd = Math.random): SessionItem[] {
  const due = cards.filter((c) => srs[c.id] && srs[c.id][1] <= day).sort((a, b) => srs[a.id][1] - srs[b.id][1] || srs[a.id][0] - srs[b.id][0]);
  const fresh = cards.filter((c) => !srs[c.id]);
  const nNew = Math.min(maxNew, fresh.length, Math.max(size - due.length, Math.min(3, size)));
  const items: SessionItem[] = [];
  for (const c of due.slice(0, size - nNew)) items.push({ card: c, box: srs[c.id][0], isNew: false, early: false });
  for (const c of fresh.slice(0, nNew)) items.push({ card: c, box: 0, isNew: true, early: false });
  if (items.length < size) {
    const used = new Set(items.map((i) => i.card.id));
    const rest = cards.filter((c) => srs[c.id] && !used.has(c.id)).sort((a, b) => srs[a.id][0] - srs[b.id][0] || srs[a.id][1] - srs[b.id][1]);
    // ripasso anticipato solo se la sessione sarebbe altrimenti vuota o quasi
    if (items.length < 4) for (const c of rest.slice(0, size - items.length)) items.push({ card: c, box: srs[c.id][0], isNew: false, early: true });
  }
  return shuffle(items, rnd);
}

export interface Streak {
  day: number;
  count: number;
  best: number;
}

/** Registra una sessione completata oggi e restituisce la serie aggiornata. */
export function bumpStreak(s: Streak, day: number): Streak {
  if (s.day === day) return s;
  const count = s.day === day - 1 ? s.count + 1 : 1;
  return { day, count, best: Math.max(s.best, count) };
}

/** La serie è ancora viva? (oggi o ieri) */
export function liveStreak(s: Streak, day: number): number {
  return s.day >= day - 1 ? s.count : 0;
}
