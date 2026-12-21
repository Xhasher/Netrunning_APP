// Attestato di completamento di una campagna, con un codice di verifica.
// Il codice contiene i dati dell'attestato (nome, campagna, data, media delle verifiche)
// più un controllo: chi lo riceve lo incolla nell'app e vede se i dati tornano.
// Non è una firma crittografica (l'app non ha un server): scopre errori di battitura e
// modifiche maldestre, non una falsificazione fatta da chi conosce il formato. L'app lo dice.

import { CAMPAIGNS, chaptersOf } from '../content';
import type { CampaignId } from './types';
import { chapterCleared, chapterComplete, type ChapterTestRecord } from './chaptertest';

export interface CertData {
  handle: string;
  campaign: CampaignId;
  /** giorno di rilascio (come today()) */
  day: number;
  /** media delle verifiche di fine capitolo, in percentuale */
  avg: number;
  /** capitoli chiusi */
  chapters: number;
  /** simulazione di certificazione superata (Security+ o eJPT, allineate, non affiliate) */
  sim: boolean;
}

export interface CertProgress {
  total: number;
  cleared: number;
  /** capitoli ancora da chiudere, nell'ordine */
  missing: { id: string; code: string; title: string; why: 'missioni' | 'verifica' }[];
  ready: boolean;
  avg: number;
}

export function certProgress(campaign: CampaignId, completed: readonly string[], tests: Record<string, ChapterTestRecord>): CertProgress {
  const chs = chaptersOf(campaign);
  const missing: CertProgress['missing'] = [];
  let sum = 0;
  let n = 0;
  for (const ch of chs) {
    const r = tests[ch.id];
    if (r?.passed) {
      sum += r.best;
      n++;
    }
    if (!chapterComplete(ch, completed)) missing.push({ id: ch.id, code: ch.code, title: ch.title, why: 'missioni' });
    else if (!chapterCleared(ch.id, tests)) missing.push({ id: ch.id, code: ch.code, title: ch.title, why: 'verifica' });
  }
  return { total: chs.length, cleared: chs.length - missing.length, missing, ready: missing.length === 0, avg: n ? Math.round(sum / n) : 0 };
}

const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford: niente I, L, O, U
const SALT = 'nightcity-netrunning/attestato/v1';
const VERSION = 1;

function mac(bytes: readonly number[]): number[] {
  // FNV-1a a 32 bit, due passate con il sale: basta a scoprire modifiche e refusi
  let h = 0x811c9dc5;
  const feed = (b: number) => {
    h ^= b & 0xff;
    h = Math.imul(h, 0x01000193) >>> 0;
  };
  for (const c of SALT) feed(c.charCodeAt(0));
  bytes.forEach(feed);
  for (const c of SALT) feed(c.charCodeAt(0));
  return [h >>> 24, (h >>> 16) & 0xff, (h >>> 8) & 0xff, h & 0xff];
}

function toBase32(bytes: readonly number[]): string {
  let bits = 0;
  let val = 0;
  let out = '';
  for (const b of bytes) {
    val = (val << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += ALPHA[(val >>> (bits - 5)) & 31];
      bits -= 5;
    }
    val &= (1 << bits) - 1;
  }
  if (bits > 0) out += ALPHA[(val << (5 - bits)) & 31];
  return out;
}

function fromBase32(s: string): number[] | null {
  let bits = 0;
  let val = 0;
  const out: number[] = [];
  for (const ch of s) {
    const i = ALPHA.indexOf(ch);
    if (i < 0) return null;
    val = (val << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((val >>> (bits - 8)) & 0xff);
      bits -= 8;
      val &= (1 << bits) - 1;
    }
  }
  return out;
}

/** Il nome entra nel codice: al massimo 24 caratteri. */
export function cleanHandle(h: string): string {
  return [...h.trim().replace(/\s+/g, ' ')].slice(0, 24).join('') || 'runner';
}

export function encodeCert(d: CertData): string {
  const name = [...new TextEncoder().encode(cleanHandle(d.handle))];
  // bit 0: ethical hacking, bit 1: simulazione superata, bit 2: supporto IT (i codici vecchi restano validi)
  const flags = (d.campaign === 'eh' ? 1 : 0) | (d.sim ? 2 : 0) | (d.campaign === 'it' ? 4 : 0);
  const body = [VERSION, flags, (d.day >>> 8) & 0xff, d.day & 0xff, Math.max(0, Math.min(100, Math.round(d.avg))), Math.min(255, d.chapters), ...name];
  const raw = toBase32([...body, ...mac(body)]);
  return 'NC-' + (raw.match(/.{1,4}/g) ?? []).join('-');
}

/** Normalizza ciò che l'utente incolla: maiuscole, niente spazi, lettere ambigue corrette. */
export function normalizeCode(s: string): string {
  return s
    .toUpperCase()
    .replace(/^\s*NC/, '')
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
}

export function decodeCert(code: string): CertData | null {
  const bytes = fromBase32(normalizeCode(code));
  if (!bytes || bytes.length < 11) return null;
  const body = bytes.slice(0, -4);
  const tag = bytes.slice(-4);
  if (body[0] !== VERSION) return null;
  const want = mac(body);
  if (want.some((b, i) => b !== tag[i])) return null;
  let handle: string;
  try {
    handle = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(body.slice(6)));
  } catch {
    return null;
  }
  if (!handle) return null;
  const avg = body[4];
  if (avg > 100) return null;
  return { handle, campaign: body[1] & 4 ? 'it' : body[1] & 1 ? 'eh' : 'cyber', sim: !!(body[1] & 2), day: (body[2] << 8) | body[3], avg, chapters: body[5] };
}

/** La certificazione a cui è allineata ogni campagna, come si scrive sull'attestato. */
export const CERT_NAME: Record<CampaignId, string> = { cyber: 'CompTIA Security+', eh: 'eJPT', it: 'CompTIA A+' };

export function certDate(day: number): string {
  const d = new Date(day * 86400000);
  return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function certTitle(c: CampaignId): string {
  return `Percorso ${CAMPAIGNS[c].name}`;
}

/** Testo semplice dell'attestato, da copiare o condividere. */
export function certText(d: CertData, code: string): string {
  const cert = CERT_NAME[d.campaign];
  return [
    'NIGHT CITY NETRUNNING · ATTESTATO DI COMPLETAMENTO',
    `${cleanHandle(d.handle)} ha completato il ${certTitle(d.campaign)}: ${d.chapters} capitoli, ognuno chiuso con la verifica finale.`,
    `Media delle verifiche: ${d.avg}%.${d.sim ? ` Simulazione d'esame allineata a ${cert} superata.` : ''}`,
    `Rilasciato il ${certDate(d.day)}.`,
    `Codice di verifica: ${code}`,
    "Per controllarlo: app Night City Netrunning, Esami → Attestato → Verifica un codice.",
    `Contenuti allineati agli obiettivi d'esame, non affiliati né approvati dagli enti di certificazione.`,
  ].join('\n');
}
