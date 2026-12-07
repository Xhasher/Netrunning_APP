// Incarichi giornalieri, settimanali e mensili: obiettivi di studio che danno crediti.
//
// Gli incarichi premiano lo studio vero (missioni, Memoria, sfide risolte senza aiuti,
// verifiche), mai la ripetizione meccanica: i comandi contano solo se diversi, le missioni
// solo la prima volta. I crediti si spendono nel negozio (vedi shop.ts).
//
// Il salvataggio tiene un registro, non un saldo: ogni incarico riscosso è una voce
// "periodo|incarico" con il suo premio, ogni acquisto una voce "oggetto|momento". Così due
// dispositivi si uniscono senza perdere crediti e senza raddoppiarli.

import { CHAPTERS, missionsOf } from '../content';
import { OPERATIONS } from '../content/operations';
import { today } from './cards';
import type { SaveData } from './state';

export type Period = 'd' | 'w' | 'm';

export type ContractEvent =
  | 'mission' // missione completata per la prima volta
  | 'card' // risposta giusta al primo colpo (Memoria, ripassi, verifiche)
  | 'memory' // sessione di Memoria completata (chiave: il giorno)
  | 'drill' // sfida pratica risolta senza aiuti (simulazioni, Palestra, riparazioni, verifiche)
  | 'chtest' // verifica di capitolo superata (chiave: il capitolo)
  | 'op' // operazione completata
  | 'game' // partita a un gioco di ragionamento finita
  | 'exam' // esame simulato concluso
  | 'cmd' // comando riuscito nel terminale (chiave: il nome del comando)
  | 'xp'; // calcolato dalla crescita dei punti esperienza

export interface ContractDef {
  id: string;
  per: Period;
  ev: ContractEvent;
  n: number;
  reward: number;
  title: string;
  text: string;
  /** conta le chiavi diverse (giorni, comandi, capitoli), non le volte */
  distinct?: boolean;
  /** l'incarico ha senso in questo punto del corso? */
  avail?: (s: SaveData) => boolean;
}

export interface ContractsSave {
  /** incarichi scelti per periodo: "d:20500" → id */
  picks: Record<string, string[]>;
  /** avanzamento: periodo → incarico → numero o chiavi diverse */
  prog: Record<string, Record<string, number | string[]>>;
  /** XP all'inizio del periodo (per gli incarichi sui punti) */
  xp0: Record<string, number>;
  /** registro dei premi: "periodo|incarico" → crediti */
  done: Record<string, number>;
  /** cambi di incarico usati: "d:20500|1" */
  swaps: string[];
}

// ---------------------------------------------------------------- disponibilità

const anyMission = (s: SaveData) => (['cyber', 'eh'] as const).some((c) => missionsOf(c).some((m) => !s.completed.includes(m.id)));
const started = (s: SaveData) => s.completed.length >= 1;
const drills = (s: SaveData) => s.completed.length >= 2;
const chapterDone = (s: SaveData) => CHAPTERS.some((c) => c.missions.every((m) => s.completed.includes(m.id)));
const opOpen = (s: SaveData) => OPERATIONS.some((o) => !s.ops.includes(o.id) && s.completed.includes(o.requires));
const games = (s: SaveData) => s.completed.length >= 3;
const exams = (s: SaveData) => s.completed.length >= 10;

// ---------------------------------------------------------------- elenco

export const CONTRACTS: ContractDef[] = [
  // giornalieri
  { id: 'd-mission', per: 'd', ev: 'mission', n: 1, reward: 20, title: 'Un passo avanti', text: 'Completa una missione nuova.', avail: anyMission },
  { id: 'd-memory', per: 'd', ev: 'memory', n: 1, reward: 15, title: 'Ripasso del giorno', text: 'Fai una sessione di Memoria.', avail: started },
  { id: 'd-cards', per: 'd', ev: 'card', n: 15, reward: 15, title: 'Risposte pronte', text: 'Rispondi giusto al primo colpo 15 volte (Memoria, ripassi, verifiche).', avail: started },
  { id: 'd-cmds', per: 'd', ev: 'cmd', n: 8, reward: 10, title: 'Mani sulla tastiera', text: 'Usa con successo 8 comandi diversi nel terminale.', distinct: true },
  { id: 'd-drills', per: 'd', ev: 'drill', n: 3, reward: 20, title: 'Senza rete di sicurezza', text: 'Risolvi 3 sfide pratiche senza suggerimenti (Palestra, Simulazioni, Riparazioni).', avail: drills },
  { id: 'd-xp', per: 'd', ev: 'xp', n: 100, reward: 15, title: 'Giornata produttiva', text: 'Guadagna 100 XP.' },
  { id: 'd-game', per: 'd', ev: 'game', n: 1, reward: 10, title: 'Occhio clinico', text: 'Finisci una partita a un gioco di ragionamento (analista SOC, phishing).', avail: games },
  // settimanali
  { id: 'w-missions', per: 'w', ev: 'mission', n: 3, reward: 60, title: 'Settimana sul campo', text: 'Completa 3 missioni nuove.', avail: anyMission },
  { id: 'w-memdays', per: 'w', ev: 'memory', n: 4, reward: 50, title: 'Costanza', text: 'Fai Memoria in 4 giorni diversi.', distinct: true, avail: started },
  { id: 'w-cards', per: 'w', ev: 'card', n: 60, reward: 45, title: 'Memoria d\'acciaio', text: 'Rispondi giusto al primo colpo 60 volte.', avail: started },
  { id: 'w-drills', per: 'w', ev: 'drill', n: 15, reward: 60, title: 'Allenamento serio', text: 'Risolvi 15 sfide pratiche senza suggerimenti.', avail: drills },
  { id: 'w-chtest', per: 'w', ev: 'chtest', n: 1, reward: 50, title: 'Esame di coscienza', text: 'Supera una verifica di capitolo (almeno 80%).', avail: chapterDone },
  { id: 'w-op', per: 'w', ev: 'op', n: 1, reward: 60, title: 'Un cliente vero', text: 'Completa un\'operazione.', avail: opOpen },
  { id: 'w-xp', per: 'w', ev: 'xp', n: 500, reward: 45, title: 'Ritmo', text: 'Guadagna 500 XP in settimana.' },
  { id: 'w-exam', per: 'w', ev: 'exam', n: 1, reward: 50, title: 'Prova generale', text: 'Fai un esame simulato fino alla fine.', avail: exams },
  { id: 'w-cmds', per: 'w', ev: 'cmd', n: 25, reward: 40, title: 'Cassetta degli attrezzi', text: 'Usa con successo 25 comandi diversi nel terminale.', distinct: true, avail: started },
  // mensili
  { id: 'm-missions', per: 'm', ev: 'mission', n: 8, reward: 180, title: 'Un capitolo di vita', text: 'Completa 8 missioni nuove.', avail: anyMission },
  { id: 'm-memdays', per: 'm', ev: 'memory', n: 15, reward: 160, title: 'Abitudine', text: 'Fai Memoria in 15 giorni diversi.', distinct: true, avail: started },
  { id: 'm-drills', per: 'm', ev: 'drill', n: 50, reward: 170, title: 'Mestiere', text: 'Risolvi 50 sfide pratiche senza suggerimenti.', avail: drills },
  { id: 'm-chtests', per: 'm', ev: 'chtest', n: 3, reward: 160, title: 'Basi solide', text: 'Supera le verifiche di 3 capitoli diversi.', distinct: true, avail: (s) => CHAPTERS.filter((c) => c.missions.every((m) => s.completed.includes(m.id))).length >= 3 },
  { id: 'm-xp', per: 'm', ev: 'xp', n: 1800, reward: 150, title: 'Mese pieno', text: 'Guadagna 1800 XP nel mese.' },
  { id: 'm-exams', per: 'm', ev: 'exam', n: 2, reward: 150, title: 'Pronto per il colloquio', text: 'Fai 2 esami simulati fino alla fine.', avail: exams },
];

export const PER_PERIOD: Record<Period, number> = { d: 3, w: 3, m: 2 };
/** Premio per aver completato tutti gli incarichi del periodo. */
export const ALL_BONUS: Record<Period, number> = { d: 15, w: 40, m: 100 };
export const PERIOD_NAME: Record<Period, string> = { d: 'Oggi', w: 'Questa settimana', m: 'Questo mese' };

// ---------------------------------------------------------------- periodi

/** Chiave del periodo che contiene il giorno: "d:20500", "w:2928", "m:2026-12". */
export function periodKey(p: Period, day = today()): string {
  if (p === 'd') return `d:${day}`;
  // il giorno 4 dall'epoca (5 gennaio 1970) è un lunedì
  if (p === 'w') return `w:${Math.floor((day - 4) / 7)}`;
  const d = new Date(day * 86400000);
  return `m:${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Giorni che restano nel periodo, oggi compreso. */
export function daysLeft(p: Period, day = today()): number {
  if (p === 'd') return 1;
  if (p === 'w') return 7 - ((day - 4) % 7 + 7) % 7;
  const d = new Date(day * 86400000);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  return last - d.getUTCDate() + 1;
}

// ---------------------------------------------------------------- stato

export function contractsOf(s: SaveData): ContractsSave {
  s.contracts ??= { picks: {}, prog: {}, xp0: {}, done: {}, swaps: [] };
  const c = s.contracts;
  c.picks ??= {};
  c.prog ??= {};
  c.xp0 ??= {};
  c.done ??= {};
  c.swaps ??= [];
  return c;
}

/** Generatore pseudo-casuale con seme (stessa scelta su tutti i dispositivi). */
function seeded(text: string): () => number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function choose(s: SaveData, p: Period, key: string, n: number, not: readonly string[]): string[] {
  const rnd = seeded(`${s.handle ?? ''}|${key}|${not.length}`);
  const pool = CONTRACTS.filter((d) => d.per === p && !not.includes(d.id) && (!d.avail || d.avail(s)));
  const out: string[] = [];
  while (pool.length && out.length < n) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0].id);
  return out;
}

/** Incarichi in più al giorno (dall'agenda del negozio). */
let extraDaily = 0;
export function setExtraDaily(n: number): void {
  extraDaily = n;
}

/** Gli incarichi del periodo in corso: li sceglie la prima volta e poi restano quelli. */
export function activeContracts(s: SaveData, p: Period, day = today()): ContractDef[] {
  const c = contractsOf(s);
  const key = periodKey(p, day);
  if (!c.picks[key]) {
    c.picks[key] = choose(s, p, key, PER_PERIOD[p] + (p === 'd' ? extraDaily : 0), []);
    c.xp0[key] ??= s.xp;
    prune(c, day);
  }
  return c.picks[key].map((id) => CONTRACTS.find((d) => d.id === id)).filter((d): d is ContractDef => !!d);
}

/** Toglie i periodi vecchi (il registro dei premi resta). */
function prune(c: ContractsSave, day: number): void {
  const keep = new Set<string>();
  for (let i = 0; i < 3; i++) keep.add(periodKey('d', day - i));
  for (let i = 0; i < 3; i++) keep.add(periodKey('w', day - 7 * i));
  for (let i = 0; i < 3; i++) keep.add(periodKey('m', day - 31 * i));
  for (const obj of [c.picks, c.prog, c.xp0]) for (const k of Object.keys(obj)) if (!keep.has(k)) delete obj[k];
  c.swaps = c.swaps.filter((k) => keep.has(k.split('|')[0]));
}

export function progressOf(s: SaveData, d: ContractDef, day = today()): number {
  const c = contractsOf(s);
  const key = periodKey(d.per, day);
  if (d.ev === 'xp') return Math.max(0, s.xp - (c.xp0[key] ?? s.xp));
  const v = c.prog[key]?.[d.id];
  return Array.isArray(v) ? v.length : (v ?? 0);
}

export const isDone = (s: SaveData, d: ContractDef, day = today()): boolean => `${periodKey(d.per, day)}|${d.id}` in contractsOf(s).done;

export interface Award {
  title: string;
  reward: number;
  per: Period;
  bonus?: boolean;
}

/** Riscuote gli incarichi completati (e il bonus di periodo). Restituisce i premi nuovi. */
export function settle(s: SaveData, day = today()): Award[] {
  const c = contractsOf(s);
  const out: Award[] = [];
  for (const p of ['d', 'w', 'm'] as Period[]) {
    const key = periodKey(p, day);
    const list = activeContracts(s, p, day);
    for (const d of list) {
      const k = `${key}|${d.id}`;
      if (k in c.done || progressOf(s, d, day) < d.n) continue;
      c.done[k] = d.reward;
      out.push({ title: d.title, reward: d.reward, per: p });
    }
    const bk = `${key}|tutti`;
    if (list.length && !(bk in c.done) && list.every((d) => `${key}|${d.id}` in c.done)) {
      c.done[bk] = ALL_BONUS[p];
      out.push({ title: `Tutti gli incarichi: ${PERIOD_NAME[p].toLowerCase()}`, reward: ALL_BONUS[p], per: p, bonus: true });
    }
  }
  return out;
}

type Listener = (awards: Award[]) => void;
let listener: Listener | null = null;
/** L'interfaccia si iscrive per mostrare un avviso quando un incarico viene completato. */
export function onAwards(fn: Listener | null): void {
  listener = fn;
}

/** Registra un'attività: fa avanzare gli incarichi attivi che la riguardano. */
export function track(s: SaveData, ev: ContractEvent, n = 1, key?: string, day = today()): Award[] {
  if (!s.handle) return [];
  const c = contractsOf(s);
  for (const p of ['d', 'w', 'm'] as Period[]) {
    const pk = periodKey(p, day);
    for (const d of activeContracts(s, p, day)) {
      if (d.ev !== ev || `${pk}|${d.id}` in c.done) continue;
      const prog = (c.prog[pk] ??= {});
      if (d.distinct) {
        const k = key ?? String(day);
        const list = Array.isArray(prog[d.id]) ? (prog[d.id] as string[]) : [];
        if (!list.includes(k)) prog[d.id] = [...list, k];
      } else prog[d.id] = ((prog[d.id] as number | undefined) ?? 0) + n;
    }
  }
  const awards = settle(s, day);
  if (awards.length) listener?.(awards);
  return awards;
}

/** Cambi di incarico disponibili oggi (uno gratis, più quelli della rubrica). */
let swapsPerDay = 1;
export function setSwapsPerDay(n: number): void {
  swapsPerDay = n;
}

export function swapsLeft(s: SaveData, day = today()): number {
  const key = periodKey('d', day);
  return Math.max(0, swapsPerDay - contractsOf(s).swaps.filter((k) => k.startsWith(`${key}|`)).length);
}

/** Sostituisce un incarico giornaliero non ancora completato con un altro. */
export function swapContract(s: SaveData, id: string, day = today()): boolean {
  const c = contractsOf(s);
  const key = periodKey('d', day);
  const list = c.picks[key];
  if (!list || !list.includes(id) || `${key}|${id}` in c.done || swapsLeft(s, day) <= 0) return false;
  const used = c.swaps.filter((k) => k.startsWith(`${key}|`)).length;
  const repl = choose(s, 'd', `${key}|swap${used}`, 1, [...list]);
  if (!repl.length) return false;
  c.picks[key] = list.map((x) => (x === id ? repl[0] : x));
  c.swaps.push(`${key}|${used + 1}`);
  return true;
}

/** Crediti guadagnati in tutto. */
export function earned(s: SaveData): number {
  return Object.values(contractsOf(s).done).reduce((a, b) => a + b, 0);
}

/** Unisce gli incarichi di due dispositivi senza perdere né raddoppiare i premi. */
export function mergeContracts(newer: ContractsSave | undefined, older: ContractsSave | undefined): ContractsSave | undefined {
  if (!newer && !older) return undefined;
  const a = { picks: {}, prog: {}, xp0: {}, done: {}, swaps: [], ...older };
  const b = { picks: {}, prog: {}, xp0: {}, done: {}, swaps: [], ...newer };
  const prog: ContractsSave['prog'] = {};
  for (const src of [a.prog, b.prog])
    for (const [pk, obj] of Object.entries(src)) {
      const dst = (prog[pk] ??= {});
      for (const [id, v] of Object.entries(obj)) {
        const o = dst[id];
        if (Array.isArray(v) || Array.isArray(o)) dst[id] = [...new Set([...((Array.isArray(o) ? o : []) as string[]), ...((Array.isArray(v) ? v : []) as string[])])];
        else dst[id] = Math.max((o as number | undefined) ?? 0, v ?? 0);
      }
    }
  const xp0: Record<string, number> = { ...a.xp0 };
  for (const [k, v] of Object.entries(b.xp0)) xp0[k] = Math.min(xp0[k] ?? v, v);
  return {
    picks: { ...a.picks, ...b.picks },
    prog,
    xp0,
    done: { ...a.done, ...b.done },
    swaps: [...new Set([...a.swaps, ...b.swaps])],
  };
}
