// Laboratorio "Console SIEM": eventi generati e un linguaggio di ricerca a pipe,
// semplificato ma fedele alle console vere (ricerca per campi, poi stats/sort/head/timechart).

import { makeRng, type Rng } from '../../content/drills';
import type { LabQuestion } from './pcap';

export type Ev = Record<string, string | number> & { _time: number; sourcetype: string };

export interface SiemCase {
  id: string;
  title: string;
  brief: string;
  events: Ev[];
  questions: LabQuestion[];
  /** query di partenza mostrata nella casella */
  starter: string;
}

const USERS = ['m.ferri', 'a.conti', 'l.rossetti', 'g.valli', 'r.neri', 'p.bassi', 's.gallo', 'f.marino'];
const PATHS = ['/', '/login', '/prenota', '/referti', '/static/app.js', '/static/style.css', '/api/slot', '/contatti'];
const PROBES = ['/.env', '/wp-login.php', '/admin', '/phpmyadmin/', '/.git/config', '/backup.zip', '/server-status', '/config.php', '/old/', '/test.php'];

const ip = (r: Rng, net: string) => `${net}.${r.int(2, 250)}`;
const extIp = (r: Rng) => `${r.pick([45, 91, 103, 185, 194, 212])}.${r.int(1, 254)}.${r.int(1, 254)}.${r.int(2, 250)}`;

/** inizio della giornata simulata: 08:00 */
const DAY0 = 8 * 3600;

function bruteCase(r: Rng): SiemCase {
  const ev: Ev[] = [];
  const office = Array.from({ length: 6 }, () => ip(r, '10.20.1'));
  const attacker = extIp(r);
  const decoys = [extIp(r), extIp(r)];
  const victim = r.pick(USERS);
  // accessi normali di giornata
  for (let i = 0; i < 70; i++) {
    const u = r.pick(USERS);
    const t = DAY0 + r.int(0, 9 * 3600);
    const ok = r.next() > 0.12;
    ev.push({ _time: t, sourcetype: 'auth', host: 'vpn-gw', user: u, src_ip: r.pick(office), action: ok ? 'success' : 'failure', app: 'vpn' });
  }
  // rumore esterno: pochi tentativi da due indirizzi
  for (const d of decoys)
    for (let i = 0; i < r.int(6, 11); i++)
      ev.push({ _time: DAY0 + r.int(0, 9 * 3600), sourcetype: 'auth', host: 'vpn-gw', user: r.pick(['admin', 'test', 'root']), src_ip: d, action: 'failure', app: 'vpn' });
  // l'attacco: raffica concentrata sull'account, poi un successo
  const start = DAY0 + r.int(3 * 3600, 6 * 3600);
  const tries = r.int(140, 220);
  for (let i = 0; i < tries; i++)
    ev.push({ _time: start + i * r.int(1, 3), sourcetype: 'auth', host: 'vpn-gw', user: victim, src_ip: attacker, action: 'failure', app: 'vpn' });
  const win = start + tries * 3 + r.int(10, 60);
  ev.push({ _time: win, sourcetype: 'auth', host: 'vpn-gw', user: victim, src_ip: attacker, action: 'success', app: 'vpn' });
  ev.sort((a, b) => a._time - b._time);
  return {
    id: 'brute',
    title: 'Raffica sulla VPN',
    brief: 'Il gateway VPN della clinica ha registrato una giornata strana. Trova chi ha provato a entrare per forza, su quale account e se ci è riuscito.',
    events: ev,
    starter: 'sourcetype=auth action=failure | stats count by src_ip | sort -count',
    questions: [
      {
        q: 'Da quale indirizzo IP arriva la raffica di accessi falliti?',
        a: [attacker],
        hint: 'Filtra action=failure e conta per src_ip, poi ordina dal più alto.',
        explain: `Con stats count by src_ip l'indirizzo ${attacker} ha ${tries} fallimenti: gli altri esterni ne hanno una manciata, il resto è rumore d'ufficio.`,
      },
      {
        q: "Quale account ha preso di mira l'attacco?",
        a: [victim],
        hint: "Filtra src_ip=<l'indirizzo trovato> e conta per user.",
        explain: `Tutti i tentativi da ${attacker} sono su ${victim}: è un attacco mirato, non uno "spray" su tanti account.`,
      },
      {
        q: "L'attacco è riuscito? Rispondi sì o no.",
        a: ['sì', 'si', 'yes'],
        hint: "Cerca src_ip=<l'indirizzo> action=success.",
        explain: `C'è un action=success per ${victim} dallo stesso indirizzo dopo la raffica: la password è stata indovinata. Vanno subito chiusa la sessione, cambiata la password e attivata la MFA.`,
      },
    ],
  };
}

function scanCase(r: Rng): SiemCase {
  const ev: Ev[] = [];
  const clients = Array.from({ length: 14 }, () => extIp(r));
  const scanner = extIp(r);
  for (let i = 0; i < 160; i++) {
    const p = r.pick(PATHS);
    ev.push({ _time: DAY0 + r.int(0, 10 * 3600), sourcetype: 'web', host: 'mednet-web', src_ip: r.pick(clients), method: p === '/login' && r.next() > 0.5 ? 'POST' : 'GET', uri: p, status: r.next() > 0.96 ? 404 : 200, bytes: r.int(400, 9000) });
  }
  // la scansione dura poco più di un minuto e resta dentro una sola ora
  const start = DAY0 + r.int(2, 7) * 3600 + r.int(0, 3400);
  const probes = r.int(60, 90);
  let found = '';
  for (let i = 0; i < probes; i++) {
    const base = PROBES[i % PROBES.length];
    const uri = i < PROBES.length ? base : `${base}?v=${i}`;
    const hit = uri === '/backup.zip';
    if (hit) found = uri;
    ev.push({ _time: start + i, sourcetype: 'web', host: 'mednet-web', src_ip: scanner, method: 'GET', uri, status: hit ? 200 : 404, bytes: hit ? 48_213_004 : 210 });
  }
  ev.sort((a, b) => a._time - b._time);
  const hour = String(Math.floor(start / 3600)).padStart(2, '0');
  return {
    id: 'scan',
    title: 'Scansione del sito',
    brief: 'MedNet segnala lentezze. Nei log del web server c\'è qualcuno che cerca file dimenticati. Trova chi è, quando è successo e se ha trovato qualcosa.',
    events: ev,
    starter: 'sourcetype=web status=404 | stats count by src_ip | sort -count | head 5',
    questions: [
      {
        q: 'Quale IP genera la maggior parte degli errori 404?',
        a: [scanner],
        hint: 'status=404 | stats count by src_ip | sort -count',
        explain: `${scanner} ha ${probes - 1} errori 404 in poco più di un minuto: è uno scanner automatico che prova percorsi noti.`,
      },
      {
        q: 'In quale ora del giorno (solo il numero, es. 09) è avvenuta la scansione?',
        a: [hour, String(Number(hour))],
        hint: 'Usa timechart span=1h count by status, oppure filtra l\'IP e guarda la colonna _time.',
        explain: `Il picco di 404 nel grafico cade nella fascia delle ${hour}: con timechart le anomalie si vedono a colpo d'occhio.`,
      },
      {
        q: 'Quale percorso ha risposto 200 allo scanner?',
        a: [found],
        hint: "Filtra l'IP dello scanner e status=200.",
        explain: `${found} ha risposto 200 con circa 48 MB: lo scanner ha scaricato un backup lasciato sul server. È una fuga di dati: va tolto il file e valutata la notifica.`,
      },
    ],
  };
}

function exfilCase(r: Rng): SiemCase {
  const ev: Ev[] = [];
  const hosts = USERS.map((u) => ({ u, h: ip(r, '10.20.5') }));
  const insider = r.pick(hosts);
  const dest = `${r.pick(['files', 'share', 'drop'])}-${r.hex(4)}.example`;
  for (let i = 0; i < 220; i++) {
    const x = r.pick(hosts);
    ev.push({ _time: DAY0 + r.int(0, 10 * 3600), sourcetype: 'proxy', host: 'proxy-01', user: x.u, src_ip: x.h, dest: r.pick(['mednet.example', 'mail.example', 'cdn.example', 'docs.example', 'news.example']), bytes_out: r.int(500, 40_000), action: 'allowed' });
  }
  // di notte: grossi invii verso una destinazione mai vista
  const night = 22 * 3600;
  const sends = r.int(8, 14);
  for (let i = 0; i < sends; i++)
    ev.push({ _time: night + i * r.int(300, 700), sourcetype: 'proxy', host: 'proxy-01', user: insider.u, src_ip: insider.h, dest, bytes_out: r.int(30_000_000, 90_000_000), action: 'allowed' });
  ev.sort((a, b) => a._time - b._time);
  return {
    id: 'exfil',
    title: 'Dati in uscita',
    brief: 'Il proxy della clinica ha visto partire molti dati. Trova chi li ha mandati, dove, e in che momento della giornata.',
    events: ev,
    starter: 'sourcetype=proxy | stats sum(bytes_out) by user | sort -sum(bytes_out)',
    questions: [
      {
        q: 'Quale utente ha inviato più dati in uscita?',
        a: [insider.u],
        hint: 'stats sum(bytes_out) by user, poi ordina dal più alto.',
        explain: `${insider.u} supera tutti di ordini di grandezza: gli altri inviano kilobyte, lui centinaia di megabyte.`,
      },
      {
        q: 'Verso quale destinazione?',
        a: [dest],
        hint: 'Filtra user=<utente> e conta per dest, oppure stats sum(bytes_out) by dest.',
        explain: `${dest} non compare mai nel traffico degli altri: una destinazione rara con molti byte è un classico segnale di esfiltrazione.`,
      },
      {
        q: 'Da che ora (solo il numero) sono partiti i grossi invii?',
        a: ['22'],
        hint: 'timechart span=1h sum(bytes_out) mostra il picco.',
        explain: "Gli invii partono alle 22, fuori orario d'ufficio: orario e volume insieme rendono l'allarme molto più credibile di uno solo dei due.",
      },
    ],
  };
}

export const SIEM_CASES = [
  { id: 'brute', title: 'Raffica sulla VPN' },
  { id: 'scan', title: 'Scansione del sito' },
  { id: 'exfil', title: 'Dati in uscita' },
] as const;

export function makeSiemCase(id: string, seed: number): SiemCase {
  const r = makeRng(seed);
  if (id === 'scan') return scanCase(r);
  if (id === 'exfil') return exfilCase(r);
  return bruteCase(r);
}

// ---------------------------------------------------------------- linguaggio

export interface Table {
  cols: string[];
  rows: (string | number)[][];
  /** presente se l'ultimo comando è timechart */
  chart?: 'time';
}

export const SIEM_HELP: [string, string][] = [
  ['campo=valore', 'tiene gli eventi con quel valore (* come jolly: user=a.*)'],
  ['campo!=valore', 'li scarta'],
  ['campo>N  campo<N', 'confronti numerici (anche >= e <=)'],
  ['"testo"', 'testo libero in qualunque campo'],
  ['| stats count by f', 'conta per valore di f (anche sum(f), avg(f), max(f), dc(f))'],
  ['| sort -campo', 'ordina (meno = dal più alto)'],
  ['| head N', 'prime N righe'],
  ['| where campo>N', 'filtra il risultato (anche dopo stats)'],
  ['| table f1 f2', 'sceglie le colonne'],
  ['| dedup f', 'una riga per valore'],
  ['| timechart span=1h count [by f]', 'serie nel tempo, mostrata come grafico'],
];

function tokenize(s: string): string[] {
  const out: string[] = [];
  const re = /"([^"]*)"|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) out.push(m[1] !== undefined ? `"${m[1]}"` : m[2]);
  return out;
}

function splitPipes(q: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let inQ = false;
  for (const ch of q) {
    if (ch === '"') inQ = !inQ;
    if (ch === '|' && !inQ) {
      parts.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  parts.push(cur.trim());
  return parts;
}

const globRe = (v: string) => new RegExp('^' + v.replace(/[.+?^${}()[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i');

type Row = Record<string, string | number>;

function cmpTerm(tok: string): ((e: Row) => boolean) | string {
  if (tok.startsWith('"')) {
    const needle = tok.slice(1, -1).toLowerCase();
    return (e) => Object.values(e).some((v) => String(v).toLowerCase().includes(needle));
  }
  const m = /^([A-Za-z_][\w()]*)(!=|>=|<=|=|>|<)(.*)$/.exec(tok);
  if (!m) {
    const needle = tok.toLowerCase();
    return (e) => Object.values(e).some((v) => String(v).toLowerCase().includes(needle));
  }
  const [, f, op, raw] = m;
  const v = raw.replace(/^"|"$/g, '');
  if (v === '') return `manca il valore dopo ${f}${op}`;
  if (op === '=' || op === '!=') {
    const re = globRe(v);
    const pos = (e: Row) => e[f] !== undefined && re.test(String(e[f]));
    return op === '=' ? pos : (e) => !pos(e);
  }
  const n = Number(v);
  if (Number.isNaN(n)) return `${f}${op}${v}: con ${op} serve un numero`;
  return (e) => {
    const x = Number(e[f]);
    if (e[f] === undefined || Number.isNaN(x)) return false;
    return op === '>' ? x > n : op === '<' ? x < n : op === '>=' ? x >= n : x <= n;
  };
}

function parseSpan(s: string): number | null {
  const m = /^(\d+)(s|m|h)$/.exec(s);
  if (!m) return null;
  return Number(m[1]) * (m[2] === 's' ? 1 : m[2] === 'm' ? 60 : 3600);
}

export const fmtTime = (t: number) => {
  const h = Math.floor(t / 3600) % 24;
  const m = Math.floor((t % 3600) / 60);
  const s = Math.floor(t % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

type Agg = { label: string; fn: 'count' | 'sum' | 'avg' | 'max' | 'min' | 'dc'; field?: string };

function parseAggs(tokens: string[]): Agg[] | string {
  const out: Agg[] = [];
  for (const t of tokens.join(' ').split(/[\s,]+/).filter(Boolean)) {
    if (t === 'count') {
      out.push({ label: 'count', fn: 'count' });
      continue;
    }
    const m = /^(sum|avg|max|min|dc|count)\((\w+)\)$/.exec(t);
    if (!m) return `funzione sconosciuta: ${t} (usa count, sum(f), avg(f), max(f), min(f), dc(f))`;
    out.push({ label: t, fn: m[1] as Agg['fn'], field: m[2] });
  }
  return out.length ? out : 'stats vuoto: scrivi per esempio stats count by src_ip';
}

function aggregate(rows: Row[], a: Agg): number {
  if (a.fn === 'count') return a.field ? rows.filter((r) => r[a.field!] !== undefined).length : rows.length;
  const vals = rows.map((r) => r[a.field!]).filter((v) => v !== undefined);
  if (a.fn === 'dc') return new Set(vals.map(String)).size;
  const nums = vals.map(Number).filter((x) => !Number.isNaN(x));
  if (!nums.length) return 0;
  if (a.fn === 'sum') return nums.reduce((s, x) => s + x, 0);
  if (a.fn === 'avg') return Math.round((nums.reduce((s, x) => s + x, 0) / nums.length) * 100) / 100;
  if (a.fn === 'max') return Math.max(...nums);
  return Math.min(...nums);
}

/** Esegue una ricerca; restituisce una tabella o un messaggio d'errore. */
export function runSiem(query: string, events: readonly Ev[]): Table | string {
  const stages = splitPipes(query.trim());
  if (!stages[0] && stages.length > 1) stages[0] = '*';
  // ricerca iniziale
  let rows: Row[] = events.slice();
  for (const tok of tokenize(stages[0] ?? '')) {
    if (tok === '*' || /^(search|index=\S+)$/i.test(tok)) continue;
    const f = cmpTerm(tok);
    if (typeof f === 'string') return f;
    rows = rows.filter(f);
  }
  let cols: string[] = ['_time', ...[...new Set(rows.flatMap((r) => Object.keys(r)))].filter((k) => k !== '_time')];
  let chart: Table['chart'];
  for (const st of stages.slice(1)) {
    const tk = tokenize(st);
    const cmd = (tk[0] ?? '').toLowerCase();
    const args = tk.slice(1);
    chart = undefined;
    if (cmd === 'search') {
      for (const tok of args) {
        const f = cmpTerm(tok);
        if (typeof f === 'string') return f;
        rows = rows.filter(f);
      }
    } else if (cmd === 'where') {
      if (!args.length) return 'where vuoto: scrivi per esempio where count>10';
      for (const tok of args) {
        const f = cmpTerm(tok);
        if (typeof f === 'string') return f;
        rows = rows.filter(f);
      }
    } else if (cmd === 'stats') {
      const byIdx = args.findIndex((a) => a.toLowerCase() === 'by');
      const aggs = parseAggs(byIdx < 0 ? args : args.slice(0, byIdx));
      if (typeof aggs === 'string') return aggs;
      const by = byIdx < 0 ? [] : args.slice(byIdx + 1).join(' ').split(/[\s,]+/).filter(Boolean);
      if (byIdx >= 0 && !by.length) return 'dopo "by" serve il nome di un campo';
      const groups = new Map<string, Row[]>();
      for (const r of rows) {
        if (by.some((b) => r[b] === undefined)) continue;
        const k = by.map((b) => String(r[b])).join('\u0000');
        (groups.get(k) ?? groups.set(k, []).get(k)!).push(r);
      }
      if (!by.length) groups.set('', rows);
      rows = [...groups.entries()].map(([k, rs]) => {
        const o: Row = {};
        const parts = k.split('\u0000');
        by.forEach((b, i) => (o[b] = typeof rs[0][b] === 'number' ? Number(parts[i]) : parts[i]));
        for (const a of aggs) o[a.label] = aggregate(rs, a);
        return o;
      });
      cols = [...by, ...aggs.map((a) => a.label)];
    } else if (cmd === 'sort') {
      if (!args.length) return 'sort vuoto: scrivi per esempio sort -count';
      const keys = args.join(' ').split(/[\s,]+/).filter(Boolean).map((k) => ({ desc: k.startsWith('-'), f: k.replace(/^[-+]/, '') }));
      rows = rows.slice().sort((a, b) => {
        for (const k of keys) {
          const x = a[k.f];
          const y = b[k.f];
          if (x === y) continue;
          if (x === undefined) return 1;
          if (y === undefined) return -1;
          const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
          if (c) return k.desc ? -c : c;
        }
        return 0;
      });
    } else if (cmd === 'head' || cmd === 'tail') {
      const n = args.length ? Number(args[0]) : 10;
      if (!Number.isInteger(n) || n < 0) return `${cmd} vuole un numero intero`;
      rows = cmd === 'head' ? rows.slice(0, n) : rows.slice(-n);
    } else if (cmd === 'table' || cmd === 'fields') {
      const fs = args.join(' ').split(/[\s,]+/).filter(Boolean);
      if (!fs.length) return `${cmd} vuole i nomi dei campi`;
      cols = fs;
    } else if (cmd === 'dedup') {
      if (!args.length) return 'dedup vuole un campo';
      const seen = new Set<string>();
      rows = rows.filter((r) => {
        const k = args.map((a) => String(r[a])).join('\u0000');
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    } else if (cmd === 'timechart') {
      let span = 3600;
      const rest: string[] = [];
      for (const a of args) {
        if (a.startsWith('span=')) {
          const s = parseSpan(a.slice(5));
          if (s === null) return `span non valido: ${a.slice(5)} (usa per esempio 10m o 1h)`;
          span = s;
        } else rest.push(a);
      }
      const byIdx = rest.findIndex((a) => a.toLowerCase() === 'by');
      const aggs = parseAggs(byIdx < 0 ? rest : rest.slice(0, byIdx));
      if (typeof aggs === 'string') return aggs;
      const agg = aggs[0];
      const by = byIdx < 0 ? undefined : rest[byIdx + 1];
      if (byIdx >= 0 && !by) return 'dopo "by" serve il nome di un campo';
      if (rows.some((r) => typeof r._time !== 'number')) return 'timechart funziona solo sugli eventi (mettilo prima di stats)';
      const series = by ? [...new Set(rows.map((r) => String(r[by] ?? 'NULL')))].sort().slice(0, 6) : [agg.label];
      const buckets = new Map<number, Row[]>();
      for (const r of rows) {
        const b = Math.floor((r._time as number) / span) * span;
        (buckets.get(b) ?? buckets.set(b, []).get(b)!).push(r);
      }
      const times = [...buckets.keys()].sort((a, b) => a - b);
      if (times.length) {
        const all: number[] = [];
        for (let t = times[0]; t <= times[times.length - 1]; t += span) all.push(t);
        rows = all.map((t) => {
          const rs = buckets.get(t) ?? [];
          const o: Row = { _time: t };
          if (by) for (const s of series) o[s] = aggregate(rs.filter((r) => String(r[by] ?? 'NULL') === s), agg);
          else o[agg.label] = aggregate(rs, agg);
          return o;
        });
      } else rows = [];
      cols = ['_time', ...series];
      chart = 'time';
    } else {
      return `comando sconosciuto: ${cmd || '(vuoto)'}. Comandi: stats, sort, head, tail, where, table, dedup, timechart, search`;
    }
  }
  return { cols, rows: rows.map((r) => cols.map((c) => r[c] ?? '')), chart };
}
