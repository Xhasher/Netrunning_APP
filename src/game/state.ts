import type { Report } from './reports';
import type { Learn, Snapshot } from './engine';
import type { OrientationSave } from './orientation';
import { allMissions, campaignOf, chaptersOf, findMission, missionsOf } from '../content';
import type { CampaignId } from './types';
import type { LogEntry } from './coach';
import type { ExamRecord } from './exam';
import type { Skills } from './skills';
import type { ChapterTestRecord } from './chaptertest';
import type { ContractsSave } from './contracts';
import type { ShopSave } from './shop';

const KEY = 'nc-edgerunner-save-v1';

export interface SaveData {
  handle: string | null;
  xp: number;
  completed: string[];
  /** passo raggiunto nelle missioni in corso */
  progress: Record<string, number>;
  fontScale: number;
  /** operazioni completate */
  ops: string[];
  /** miglior punteggio nei mini giochi */
  best: Record<string, number>;
  /** comandi che il giocatore ha già usato con successo */
  known: string[];
  /** nasconde nei compiti i comandi già conosciuti (da toccare per vederli) */
  hideKnown: boolean;
  /** ultime impostazioni delle simulazioni */
  sim: { chapters: string[]; level: 1 | 2 | 3 };
  /** Palestra della memoria: per ogni carta [scatola, giorno in cui torna] */
  srs: Record<string, [number, number]>;
  /** giorni consecutivi di allenamento */
  streak: { day: number; count: number; best: number };
  /** diario dei comandi di ogni missione (l'ultima volta che è stata giocata) */
  logs: Record<string, LogEntry[]>;
  /** storico degli esami simulati (gli ultimi 30) */
  exams: ExamRecord[];
  /** effetti visivi (transizioni, animazioni) */
  effects: boolean;
  /** suoni discreti (spenti di serie) */
  sound?: boolean;
  /** oggetti della collezione già mostrati */
  collSeen?: string[];
  /** accessibilità: alto contrasto, movimento ridotto, testo più leggibile */
  a11y?: { contrast?: boolean; motion?: boolean; readable?: boolean };
  /** ultimo salvataggio, in millisecondi: serve a unire i progressi tra dispositivi */
  updatedAt: number;
  /** prove delle competenze (vedi skills.ts) */
  skills: Skills;
  /** le competenze sono già state ricostruite dal diario delle missioni */
  skillsBackfilled: boolean;
  /** verifiche di fine capitolo: risultato migliore per capitolo */
  chTests: Record<string, ChapterTestRecord>;
  /** ripasso lampo prima delle missioni nuove */
  warmup: boolean;
  /** registro del motore di apprendimento: dati per competenza (vedi engine.ts) */
  learn: Learn;
  /** andamento nel tempo: un punto al giorno */
  history: Snapshot[];
  /** orientamento professionale: interessi, assaggi, percorso scelto */
  orient: OrientationSave;
  /** versione dei contenuti per cui sono scritti i progressi (passi inseriti dopo spostano gli indici) */
  contentVer?: number;
  /** campagna in corso: cyber security o ethical hacking (null = ancora da scegliere) */
  campaign?: CampaignId | null;
  /** incarichi giornalieri, settimanali e mensili (vedi contracts.ts) */
  contracts?: ContractsSave;
  /** negozio: acquisti, oggetti usati, aspetto scelto (vedi shop.ts) */
  shop?: ShopSave;
  /** segnalazioni di errori nei contenuti (vedi reports.ts) */
  reports?: Report[];
  /** attestati rilasciati: giorno e media fissati al primo rilascio, così il codice non cambia */
  certs?: Partial<Record<CampaignId, { day: number; avg: number; sim: boolean }>>;
}

/** Versione attuale dei contenuti (vedi game/migrate.ts). */
export const CONTENT_VER = 31;

export function defaultSave(): SaveData {
  return { handle: null, xp: 0, completed: [], progress: {}, fontScale: 1, ops: [], best: {}, known: [], hideKnown: true, sim: { chapters: [], level: 1 }, srs: {}, streak: { day: 0, count: 0, best: 0 }, logs: {}, exams: [], effects: true, updatedAt: 0, skills: {}, skillsBackfilled: false, chTests: {}, warmup: true, learn: {}, history: [], orient: { answers: {}, tastes: {} }, contentVer: CONTENT_VER };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultSave();
    const data = JSON.parse(raw) as Partial<SaveData>;
    // un salvataggio senza versione è stato scritto prima dei passi aggiunti
    return { ...defaultSave(), contentVer: 0, ...data };
  } catch {
    return defaultSave();
  }
}

export function writeSave(s: SaveData): void {
  s.updatedAt = Date.now();
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* salvataggio non disponibile: il gioco continua lo stesso */
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignora */
  }
}

export const RANKS: [number, string][] = [
  [0, 'Pivello'],
  [400, 'Runner di strada'],
  [1200, 'Netrunner'],
  [2500, 'Edgerunner'],
  [4000, 'Analista di Night City'],
  [5000, 'Leggenda di Night City'],
]

export function rankFor(xp: number): { name: string; next: number | null; floor: number } {
  let idx = 0;
  RANKS.forEach(([min], i) => {
    if (xp >= min) idx = i;
  });
  return { name: RANKS[idx][1], floor: RANKS[idx][0], next: RANKS[idx + 1]?.[0] ?? null };
}

/** Le missioni si sbloccano in ordine: una è aperta se la precedente è completata (o se è già stata completata). */
let chapterGate: ((s: SaveData, chapterId: string) => boolean) | null = null;
/** Registra il controllo "capitolo chiuso" (verifica di fine capitolo superata). */
export function setChapterGate(fn: (s: SaveData, chapterId: string) => boolean): void {
  chapterGate = fn;
}

/** Il capitolo precedente a quello della missione, se la missione è la prima del suo capitolo. */
export function gateBefore(missionId: string): string | null {
  const found = findMission(missionId);
  if (!found || found.index !== 0) return null;
  const list = chaptersOf(campaignOf(found.chapter.id));
  const ci = list.findIndex((c) => c.id === found.chapter.id);
  return ci > 0 ? list[ci - 1].id : null;
}

export function isUnlocked(s: SaveData, missionId: string): boolean {
  const found = findMission(missionId);
  const list = found ? missionsOf(campaignOf(found.chapter.id)) : allMissions();
  const i = list.findIndex((m) => m.id === missionId);
  if (i <= 0) return i === 0;
  // una missione già completata resta sempre rigiocabile, anche se nel corso ne sono state aggiunte di nuove prima
  if (s.completed.includes(missionId)) return true;
  // missioni aggiunte al corso "dietro" a chi è già più avanti: restano aperte
  if (list.slice(i + 1).some((m) => s.completed.includes(m.id))) return true;
  if (!s.completed.includes(list[i - 1].id)) return false;
  // la prima missione di un capitolo si apre solo dopo la verifica di fine capitolo precedente
  const prev = gateBefore(missionId);
  return !prev || !chapterGate || chapterGate(s, prev);
}

/** La missione è chiusa solo perché manca la verifica del capitolo prima: restituisce quel capitolo. */
export function blockedByTest(s: SaveData, missionId: string): string | null {
  const prev = gateBefore(missionId);
  if (!prev || isUnlocked(s, missionId)) return null;
  const found = findMission(missionId)!;
  const list = missionsOf(campaignOf(found.chapter.id));
  const i = list.findIndex((m) => m.id === missionId);
  return i > 0 && s.completed.includes(list[i - 1].id) ? prev : null;
}

/** La prossima missione da fare nella campagna indicata (di default quella in corso). */
export function nextMissionId(s: SaveData, campaign: CampaignId = s.campaign ?? 'cyber'): string | null {
  return missionsOf(campaign).find((m) => !s.completed.includes(m.id))?.id ?? null;
}

/** Nome utente valido per Linux: minuscole, cifre, trattino e underscore, inizia con una lettera. */
export function validHandle(h: string): boolean {
  return /^[a-z][a-z0-9_-]{1,15}$/.test(h);
}

const FS_KEY = 'nc-deck-home-v1';

/** Salva la home del deck (file creati, permessi cambiati...) e gli alias. */
export function saveDeck(data: unknown): void {
  try {
    const json = JSON.stringify(data);
    if (json.length < 1_500_000) localStorage.setItem(FS_KEY, json);
  } catch {
    /* spazio esaurito o archiviazione non disponibile: si continua senza */
  }
}

export function loadDeck(): { home?: unknown; deleted?: string[]; aliases?: Record<string, string> } | null {
  try {
    const raw = localStorage.getItem(FS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDeck(): void {
  try {
    localStorage.removeItem(FS_KEY);
  } catch {
    /* ignora */
  }
}

// ---------------------------------------------------------------- backup dei progressi

const BACKUP_PREFIX = 'NCB1:';

function utf8ToB64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function b64ToUtf8(b64: string): string {
  const bin = atob(b64);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** Trasforma salvataggio e file del deck in un codice di testo da copiare. */
export function makeBackup(save: SaveData, deck: unknown): string {
  return BACKUP_PREFIX + utf8ToB64(JSON.stringify({ v: 1, save, deck }));
}

/** Legge un codice di backup; restituisce null se non è valido. */
export function parseBackup(code: string): { save: SaveData; deck: unknown } | null {
  try {
    const clean = code.trim().replace(/\s+/g, '');
    if (!clean.startsWith(BACKUP_PREFIX)) return null;
    const data = JSON.parse(b64ToUtf8(clean.slice(BACKUP_PREFIX.length)));
    const s = data?.save;
    if (!s || typeof s !== 'object' || (s.handle !== null && typeof s.handle !== 'string')) return null;
    if (typeof s.xp !== 'number' || !Array.isArray(s.completed) || !s.completed.every((x: unknown) => typeof x === 'string')) return null;
    const save: SaveData = { ...defaultSave(), contentVer: 0, ...s };
    save.completed = [...new Set(save.completed)];
    return { save, deck: data.deck ?? null };
  } catch {
    return null;
  }
}
