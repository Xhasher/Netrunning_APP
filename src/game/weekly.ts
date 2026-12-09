// Sfida della settimana: stessi dati per tutti nella stessa settimana (seme dalla settimana ISO).

import { CAPTURES } from './labs/pcap';
import { SIEM_CASES } from './labs/siem';
import { INCIDENTS } from './incident';

/** Settimana ISO 8601, es. "2026-W50" */
export function weekKey(d: Date): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear();
  const w = Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 86_400_000 + 1) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}

export function weekSeed(key: string): number {
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h >>> 0;
}

export interface WeeklyPlan {
  key: string;
  seed: number;
  pcap: string;
  siem: string;
  incident: string;
}

export function weeklyPlan(key: string): WeeklyPlan {
  const seed = weekSeed(key);
  const n = Number(key.slice(-2)) + Number(key.slice(0, 4));
  return {
    key,
    seed,
    pcap: CAPTURES[n % CAPTURES.length].id,
    siem: SIEM_CASES[(n + 1) % SIEM_CASES.length].id,
    incident: INCIDENTS[n % INCIDENTS.length].id,
  };
}

/** Punteggio: 10 per risposta trovata senza vedere la soluzione, più l'incidente (0-100) diviso 5. */
export const weeklyScore = (pcap: number, siem: number, incident: number) => pcap * 10 + siem * 10 + Math.round(incident / 5);
export const WEEKLY_MAX = 3 * 10 + 3 * 10 + 20;
