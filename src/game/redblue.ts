// Red contro Blue: prima scegli come attaccare (in laboratorio), poi indaghi sulle tracce
// che le tue scelte hanno lasciato nel SIEM. Le scelte più "silenziose" sono più difficili da trovare,
// ma ogni tecnica ha una ricerca che la scopre.

import { makeRng } from '../content/drills';
import type { Ev } from './labs/siem';
import type { LabQuestion } from './labs/pcap';

export interface RbOption {
  id: string;
  label: string;
  /** quanto è silenziosa (0 rumorosa, 2 silenziosa) */
  stealth: number;
  /** cosa lascia nei log */
  trace: string;
  /** la ricerca che la scopre */
  detect: string;
}

export interface RbStep {
  id: 'recon' | 'access' | 'exfil';
  title: string;
  ask: string;
  options: RbOption[];
}

export const RB_STEPS: RbStep[] = [
  {
    id: 'recon',
    title: 'Ricognizione',
    ask: 'Come esplori il sito della clinica in cerca di file dimenticati?',
    options: [
      { id: 'fast', label: 'Scansione veloce: centinaia di percorsi in un minuto', stealth: 0, trace: 'una raffica di errori 404 dallo stesso IP in pochi secondi', detect: 'sourcetype=web status=404 | stats count by src_ip | sort -count' },
      { id: 'slow', label: 'Scansione lenta: pochi percorsi all\'ora per tutto il giorno', stealth: 2, trace: 'pochi 404 sparsi, ma tutti su percorsi diversi e mai visitati dagli utenti normali', detect: 'sourcetype=web status=404 | stats dc(uri) by src_ip | sort -dc(uri)' },
    ],
  },
  {
    id: 'access',
    title: 'Accesso',
    ask: 'Come entri nella VPN?',
    options: [
      { id: 'brute', label: 'Forza bruta: tante password su un solo account', stealth: 0, trace: 'centinaia di fallimenti su un account, poi un successo', detect: 'sourcetype=auth action=failure | stats count by user, src_ip | sort -count' },
      { id: 'spray', label: 'Password spray: una password comune su tanti account', stealth: 1, trace: 'un fallimento per account, tanti account diversi dallo stesso IP', detect: 'sourcetype=auth action=failure | stats dc(user) by src_ip | sort -dc(user)' },
      { id: 'phish', label: 'Credenziali rubate con il phishing: un solo accesso pulito', stealth: 2, trace: 'nessun fallimento: solo un accesso riuscito da un IP mai visto per quell\'utente', detect: 'sourcetype=auth action=success | stats dc(src_ip) values by user  (poi: src_ip=<ip insolito>)' },
    ],
  },
  {
    id: 'exfil',
    title: 'Uscita dei dati',
    ask: 'Come porti fuori l\'archivio dei referti?',
    options: [
      { id: 'night', label: 'Tutto insieme, di notte, verso un server di file', stealth: 0, trace: 'pochi invii enormi fuori orario verso una destinazione rara', detect: 'sourcetype=proxy | stats sum(bytes_out) by dest | sort -sum(bytes_out)' },
      { id: 'drip', label: 'A gocce, in orario d\'ufficio, tanti pezzi piccoli', stealth: 1, trace: 'molti invii medi verso una destinazione che nessun altro usa', detect: 'sourcetype=proxy | stats count dc(user) by dest | where dc(user)<2 | sort -count' },
      { id: 'dns', label: 'Nascosti nelle richieste DNS', stealth: 2, trace: 'centinaia di nomi lunghi e casuali sotto lo stesso dominio', detect: 'sourcetype=dns | stats count by domain | sort -count' },
    ],
  },
];

export type RbChoice = Record<RbStep['id'], string>;

export interface RbCase {
  events: Ev[];
  questions: LabQuestion[];
  /** valori segreti (per i test e il resoconto) */
  truth: { ip: string; user: string; dest: string; host: string };
  stealth: number;
}

const USERS = ['m.ferri', 'a.conti', 'l.rossetti', 'g.valli', 'r.neri', 'p.bassi', 's.gallo', 'f.marino', 'e.costa', 'v.riva'];
const PATHS = ['/', '/login', '/prenota', '/referti', '/static/app.js', '/contatti', '/api/slot'];
const PROBES = ['/.env', '/wp-login.php', '/admin', '/phpmyadmin/', '/.git/config', '/backup.zip', '/server-status', '/config.php', '/old/', '/test.php', '/db.sql', '/.htpasswd'];
const SITES = ['mednet.example', 'mail.example', 'cdn.example', 'docs.example', 'news.example'];
const DAY0 = 8 * 3600;

export function makeRbCase(choice: RbChoice, seed: number): RbCase {
  const r = makeRng(seed);
  const ext = () => `${r.pick([45, 91, 103, 185, 194])}.${r.int(1, 254)}.${r.int(1, 254)}.${r.int(2, 250)}`;
  const ip = ext();
  const user = r.pick(USERS);
  const hosts = new Map(USERS.map((u) => [u, `10.20.5.${r.int(2, 250)}`]));
  const host = hosts.get(user)!;
  const dest = `${r.pick(['sync', 'cloud', 'drop', 'share'])}-${r.hex(4)}.example`;
  const homeIp = new Map(USERS.map((u) => [u, `10.20.1.${r.int(2, 250)}`]));
  const ev: Ev[] = [];
  const clients = Array.from({ length: 12 }, ext);
  // ----- rumore di fondo
  for (let i = 0; i < 150; i++) {
    const p = r.pick(PATHS);
    ev.push({ _time: DAY0 + r.int(0, 10 * 3600), sourcetype: 'web', src_ip: r.pick(clients), uri: p, status: r.next() > 0.95 ? 404 : 200, bytes: r.int(400, 9000) });
  }
  // un paio di client che sbagliano indirizzo più volte (sempre lo stesso)
  for (const c of clients.slice(0, 2)) for (let i = 0; i < r.int(4, 7); i++) ev.push({ _time: DAY0 + r.int(0, 10 * 3600), sourcetype: 'web', src_ip: c, uri: '/prenota/vecchia', status: 404, bytes: 210 });
  for (let i = 0; i < 80; i++) {
    const u = r.pick(USERS);
    ev.push({ _time: DAY0 + r.int(0, 9 * 3600), sourcetype: 'auth', user: u, src_ip: homeIp.get(u)!, action: r.next() > 0.1 ? 'success' : 'failure' });
  }
  for (let i = 0; i < 200; i++) {
    const u = r.pick(USERS);
    ev.push({ _time: DAY0 + r.int(0, 10 * 3600), sourcetype: 'proxy', user: u, src_ip: hosts.get(u)!, dest: r.pick(SITES), bytes_out: r.int(500, 40_000) });
  }
  for (let i = 0; i < 160; i++) {
    const u = r.pick(USERS);
    const s = r.pick(SITES);
    ev.push({ _time: DAY0 + r.int(0, 10 * 3600), sourcetype: 'dns', src_ip: hosts.get(u)!, query: `${r.pick(['www', 'api', 'img', 'static'])}.${s}`, domain: s });
  }
  // ----- ricognizione
  const t0 = DAY0 + r.int(1, 3) * 3600;
  if (choice.recon === 'fast') {
    PROBES.concat(PROBES.map((p) => `${p}~`), PROBES.map((p) => `${p}.bak`)).forEach((u, i) => ev.push({ _time: t0 + i, sourcetype: 'web', src_ip: ip, uri: u, status: 404, bytes: 210 }));
  } else {
    PROBES.forEach((u, i) => ev.push({ _time: t0 + i * r.int(1500, 2600), sourcetype: 'web', src_ip: ip, uri: u, status: 404, bytes: 210 }));
  }
  // ----- accesso
  const t1 = DAY0 + 6 * 3600 + r.int(0, 1800);
  if (choice.access === 'brute') {
    for (let i = 0; i < 160; i++) ev.push({ _time: t1 + i * 2, sourcetype: 'auth', user, src_ip: ip, action: 'failure' });
  } else if (choice.access === 'spray') {
    USERS.forEach((u, i) => u !== user && ev.push({ _time: t1 + i * 40, sourcetype: 'auth', user: u, src_ip: ip, action: 'failure' }));
  }
  ev.push({ _time: t1 + 400, sourcetype: 'auth', user, src_ip: ip, action: 'success' });
  // ----- uscita
  if (choice.exfil === 'night') {
    for (let i = 0; i < 6; i++) ev.push({ _time: 22 * 3600 + i * 600, sourcetype: 'proxy', user, src_ip: host, dest, bytes_out: r.int(40_000_000, 90_000_000) });
  } else if (choice.exfil === 'drip') {
    for (let i = 0; i < 60; i++) ev.push({ _time: t1 + 600 + i * r.int(200, 320), sourcetype: 'proxy', user, src_ip: host, dest, bytes_out: r.int(300_000, 900_000) });
  } else {
    for (let i = 0; i < 220; i++) ev.push({ _time: t1 + 600 + i * r.int(20, 60), sourcetype: 'dns', src_ip: host, query: `${r.hex(8)}${r.hex(8)}${r.hex(6)}.${dest}`, domain: dest });
  }
  ev.sort((a, b) => a._time - b._time);
  const stealth = RB_STEPS.reduce((s, st) => s + st.options.find((o) => o.id === choice[st.id])!.stealth, 0);
  return {
    events: ev,
    truth: { ip, user, dest, host },
    stealth,
    questions: [
      { q: "Da quale IP esterno è arrivato l'attacco?", a: [ip], hint: 'Parti dalla ricognizione: chi chiede tanti percorsi che non esistono (404)?', explain: `${ip} ha cercato file dimenticati sul sito e poi è entrato nella VPN: lo stesso IP lega le due fasi.` },
      { q: "Quale account è stato usato per entrare?", a: [user], hint: "Cerca src_ip=<l'IP trovato> action=success.", explain: `L'accesso riuscito da ${ip} è a nome di ${user}.` },
      { q: 'Verso quale dominio sono usciti i dati?', a: [dest], hint: 'Guarda proxy e DNS: una destinazione che usa una sola persona, con tanti byte o tante richieste.', explain: `${dest} non lo usa nessun altro: è la destinazione dell'esfiltrazione.` },
    ],
  };
}

/** Punteggio della squadra rossa: più è silenziosa, più punti (massimo 6). */
export const redScore = (c: RbCase) => c.stealth;
