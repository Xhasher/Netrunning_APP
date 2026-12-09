// Laboratorio "Catture di rete": traffico generato e filtri di visualizzazione come in Wireshark.
// Tre scenari, sempre con dati nuovi; ognuno ha domande la cui risposta si trova solo filtrando.

import { makeRng, type Rng } from '../../content/drills';

export type Proto = 'TCP' | 'UDP' | 'DNS' | 'HTTP' | 'TLS' | 'ICMP' | 'ARP' | 'SSH';

export interface Packet {
  no: number;
  /** secondi dall'inizio della cattura */
  t: number;
  src: string;
  dst: string;
  sport?: number;
  dport?: number;
  proto: Proto;
  len: number;
  /** flag TCP: S, SA, A, PA, R, RA, FA */
  flags?: string;
  info: string;
  /** contenuto in chiaro (HTTP, DNS, testo dei protocolli non cifrati) */
  payload?: string;
  /** campi applicativi per i filtri */
  http?: { method?: string; uri?: string; host?: string; code?: number };
  dns?: { qname: string; answer?: string };
}

export interface LabQuestion {
  q: string;
  /** risposte accettate (confronto senza maiuscole e spazi) */
  a: string[];
  hint: string;
  explain: string;
}

export interface Capture {
  id: string;
  title: string;
  brief: string;
  packets: Packet[];
  questions: LabQuestion[];
}

const LAN = '192.168.10.';
const flagText: Record<string, string> = { S: '[SYN]', SA: '[SYN, ACK]', A: '[ACK]', PA: '[PSH, ACK]', R: '[RST]', RA: '[RST, ACK]', FA: '[FIN, ACK]' };

class Builder {
  pk: Packet[] = [];
  t = 0;
  /** intervallo tra un pacchetto e l'altro */
  gap: [number, number] = [0.001, 0.4];
  constructor(private r: Rng) {}
  step(min = 0.001, max = 0.4) {
    this.t += min + this.r.next() * (max - min);
    return Math.round(this.t * 1e6) / 1e6;
  }
  add(p: Omit<Packet, 'no' | 't'>, gap?: [number, number]) {
    this.pk.push({ no: this.pk.length + 1, t: this.step(...(gap ?? this.gap)), ...p });
  }
  tcp(src: string, sport: number, dst: string, dport: number, flags: string, len = 66, extra: Partial<Packet> = {}) {
    const proto: Proto = extra.proto ?? 'TCP';
    this.add({ src, dst, sport, dport, proto, len, flags, info: `${sport} → ${dport} ${flagText[flags] ?? ''} Seq=${this.r.int(1, 9000)} Win=64240`, ...extra });
  }
  handshake(c: string, cp: number, s: string, sp: number) {
    this.tcp(c, cp, s, sp, 'S', 74);
    this.tcp(s, sp, c, cp, 'SA', 74);
    this.tcp(c, cp, s, sp, 'A');
  }
  dns(c: string, server: string, name: string, ip: string) {
    const id = this.r.hex(4);
    this.add({ src: c, dst: server, sport: this.r.int(40000, 60000), dport: 53, proto: 'DNS', len: 70 + name.length, info: `Standard query 0x${id} A ${name}`, dns: { qname: name }, payload: name });
    this.add({ src: server, dst: c, sport: 53, dport: this.r.int(40000, 60000), proto: 'DNS', len: 86 + name.length, info: `Standard query response 0x${id} A ${name} A ${ip}`, dns: { qname: name, answer: ip }, payload: `${name} ${ip}` });
  }
  tls(c: string, s: string, host: string) {
    const cp = this.r.int(40000, 60000);
    this.handshake(c, cp, s, 443);
    this.tcp(c, cp, s, 443, 'PA', 583, { proto: 'TLS', info: `Client Hello (SNI=${host})`, payload: `SNI ${host}` });
    this.tcp(s, 443, c, cp, 'PA', 1500, { proto: 'TLS', info: 'Server Hello, Certificate' });
    this.tcp(c, cp, s, 443, 'PA', 120 + this.r.int(0, 900), { proto: 'TLS', info: 'Application Data' });
    this.tcp(s, 443, c, cp, 'PA', 200 + this.r.int(0, 1200), { proto: 'TLS', info: 'Application Data' });
  }
  noise(n: number, hosts: string[], gw: string) {
    const sites: [string, string][] = [['news.nc', '151.101.1.69'], ['meteo.nc', '104.18.2.7'], ['musica.nc', '142.250.180.4'], ['mappe.nc', '172.217.16.3']];
    for (let i = 0; i < n; i++) {
      const h = this.r.pick(hosts);
      const [name, ip] = this.r.pick(sites);
      if (this.r.next() < 0.5) this.dns(h, gw, name, ip);
      else this.tls(h, ip, name);
    }
  }
}

/** Scenario 1: qualcuno scansiona la rete del bar. */
function scanScenario(r: Rng): Capture {
  const b = new Builder(r);
  const gw = LAN + '1';
  const hosts = [LAN + r.int(20, 40), LAN + r.int(41, 60)];
  const attacker = LAN + r.int(150, 199);
  const target = LAN + r.int(2, 9);
  b.noise(4, hosts, gw);
  const ports = r.shuffle([21, 22, 23, 25, 53, 80, 110, 139, 143, 443, 445, 3306, 3389, 5432, 8080]).slice(0, 11);
  const open = r.shuffle(ports.filter((p) => [22, 80, 443, 3306, 8080, 445].includes(p))).slice(0, 2);
  const sp = r.int(50000, 62000);
  for (const p of ports) {
    b.tcp(attacker, sp, target, p, 'S', 58);
    if (open.includes(p)) b.tcp(target, p, attacker, sp, 'SA', 58);
    else b.tcp(target, p, attacker, sp, 'RA', 54);
    if (open.includes(p)) b.tcp(attacker, sp, target, p, 'R', 54);
  }
  b.noise(3, hosts, gw);
  const sorted = [...open].sort((x, y) => x - y);
  return {
    id: 'scan',
    title: 'Chi bussa a tutte le porte?',
    brief: `Mama sente il jukebox "rallentare". Hai catturato qualche secondo di traffico della rete del bar. Qualcuno sta provando tante porte di fila: trovalo e scopri cosa ha trovato.`,
    packets: b.pk,
    questions: [
      { q: 'Quale indirizzo IP sta facendo la scansione?', a: [attacker], hint: 'Filtra i SYN: tcp.flags.syn == 1 && tcp.flags.ack == 0', explain: `${attacker} manda SYN a ${ports.length} porte diverse dello stesso host in pochi istanti: è una scansione SYN.` },
      { q: 'Quale host viene scansionato?', a: [target], hint: `Guarda la destinazione dei SYN di ${attacker}.`, explain: `Tutti i SYN vanno verso ${target}.` },
      { q: `Quali porte risultano aperte? Scrivile in ordine crescente, separate da virgola.`, a: [sorted.join(','), sorted.join(', ')], hint: 'Una porta aperta risponde SYN, ACK; una chiusa risponde RST. Filtro: tcp.flags.syn == 1 && tcp.flags.ack == 1', explain: `Solo ${sorted.join(' e ')} rispondono con SYN, ACK. Le altre rispondono RST, ACK: chiuse.` },
    ],
  };
}

/** Scenario 2: una password che viaggia in chiaro. */
function cleartextScenario(r: Rng): Capture {
  const b = new Builder(r);
  const gw = LAN + '1';
  const hosts = [LAN + r.int(20, 40), LAN + r.int(41, 60), LAN + r.int(61, 80)];
  const victim = r.pick(hosts);
  const panel = LAN + r.int(2, 9);
  const user = r.pick(['mama', 'jukebox', 'admin', 'bar']);
  const pass = `${r.pick(['Neon', 'Cromo', 'Vapore', 'Ombra'])}${r.int(10, 99)}!`;
  b.noise(4, hosts, gw);
  const cp = r.int(40000, 60000);
  b.dns(victim, gw, 'pannello.bar.lan', panel);
  b.handshake(victim, cp, panel, 80);
  b.tcp(victim, cp, panel, 80, 'PA', 420, { proto: 'HTTP', info: 'GET /pannello/ HTTP/1.1', http: { method: 'GET', uri: '/pannello/', host: 'pannello.bar.lan' }, payload: 'GET /pannello/ HTTP/1.1\nHost: pannello.bar.lan' });
  b.tcp(panel, 80, victim, cp, 'PA', 1180, { proto: 'HTTP', info: 'HTTP/1.1 200 OK (text/html)', http: { code: 200 }, payload: 'HTTP/1.1 200 OK\nContent-Type: text/html\n\n<form method=post action=/pannello/login>' });
  b.noise(2, hosts, gw);
  const body = `user=${user}&pass=${encodeURIComponent(pass)}`;
  b.tcp(victim, cp, panel, 80, 'PA', 512, { proto: 'HTTP', info: 'POST /pannello/login HTTP/1.1 (application/x-www-form-urlencoded)', http: { method: 'POST', uri: '/pannello/login', host: 'pannello.bar.lan' }, payload: `POST /pannello/login HTTP/1.1\nHost: pannello.bar.lan\nContent-Type: application/x-www-form-urlencoded\n\n${body}` });
  b.tcp(panel, 80, victim, cp, 'PA', 310, { proto: 'HTTP', info: 'HTTP/1.1 302 Found', http: { code: 302 }, payload: 'HTTP/1.1 302 Found\nLocation: /pannello/home\nSet-Cookie: sess=' + r.hex(16) });
  b.noise(3, hosts, gw);
  return {
    id: 'clear',
    title: 'La password del jukebox',
    brief: 'Il pannello del jukebox si apre dal browser. Nella cattura c\'è un accesso: scopri se le credenziali viaggiano leggibili. Lo facciamo per dimostrare il problema a Mama, non per usarle.',
    packets: b.pk,
    questions: [
      { q: 'Quale indirizzo IP ha fatto l\'accesso al pannello?', a: [victim], hint: 'Filtro: http.request.method == "POST"', explain: `Il POST di login parte da ${victim}.` },
      { q: 'Con quale nome utente?', a: [user], hint: 'Apri il pacchetto del POST e leggi il contenuto: frame contains "user"', explain: `Il corpo del POST è \`${body}\`: in chiaro, perché la connessione è HTTP (porta 80).` },
      { q: 'Su quale porta TCP viaggia la password in chiaro?', a: ['80'], hint: 'Guarda la porta di destinazione del POST.', explain: 'La porta 80 è HTTP senza cifratura. La correzione è HTTPS (443) e il cambio della password, che va considerata esposta.' },
    ],
  };
}

/** Scenario 3: un PC infetto chiama casa, a intervalli regolari, e usa il DNS per uscire. */
function beaconScenario(r: Rng): Capture {
  const b = new Builder(r);
  const gw = LAN + '1';
  const hosts = [LAN + r.int(20, 40), LAN + r.int(41, 60), LAN + r.int(61, 80)];
  const infected = r.pick(hosts);
  const c2 = `${r.int(45, 95)}.${r.int(10, 250)}.${r.int(1, 250)}.${r.int(2, 250)}`;
  const domain = `${r.pick(['upd', 'cdn', 'sync', 'telemetry'])}-${r.hex(4)}.${r.pick(['xyz', 'top', 'click'])}`;
  const period = r.pick([30, 60]);
  let beacons = 0;
  // il traffico normale e le chiamate regolari si mescolano (traffico di notte: rado)
  b.gap = [0.3, 2.5];
  b.noise(3, hosts, gw);
  for (let k = 0; k < 5; k++) {
    const target = k * period;
    while (b.t < target - 0.5) b.noise(1, hosts, gw);
    b.t = Math.max(b.t, target);
    b.gap = [0.001, 0.05];
    const cp = r.int(40000, 60000);
    b.handshake(infected, cp, c2, 443);
    b.tcp(infected, cp, c2, 443, 'PA', 312, { proto: 'TLS', info: 'Application Data', payload: '' });
    b.tcp(c2, 443, infected, cp, 'PA', 140, { proto: 'TLS', info: 'Application Data' });
    b.tcp(infected, cp, c2, 443, 'FA');
    beacons++;
    // dati che escono a pezzi dentro nomi DNS lunghi
    const chunk = Array.from({ length: 2 }, () => r.hex(24)).join('');
    b.dns(infected, gw, `${chunk}.${domain}`, '127.0.0.1');
    b.gap = [0.3, 2.5];
  }
  return {
    id: 'beacon',
    title: 'Il PC che chiama casa',
    brief: `Un PC della rete del bar si comporta in modo strano di notte. In questa cattura c'è un malware che "chiama casa" a intervalli regolari e porta fuori dati nascosti nelle domande DNS.`,
    packets: b.pk,
    questions: [
      { q: 'Quale PC della rete è infetto?', a: [infected], hint: 'Cerca connessioni ripetute verso lo stesso indirizzo esterno con la stessa dimensione. Prova: tls && frame.len == 312', explain: `${infected} contatta sempre ${c2} con pacchetti di 312 byte.` },
      { q: 'Ogni quanti secondi chiama il server di comando?', a: [String(period)], hint: `Filtra ip.dst == ${c2} && tcp.flags.syn == 1 e confronta i tempi.`, explain: `Le connessioni partono ogni ${period} secondi esatti: ${beacons} chiamate regolari. Le persone non navigano così.` },
      { q: 'Quale dominio usa per far uscire dati nel DNS?', a: [domain], hint: 'Filtro: dns e guarda i nomi lunghissimi e casuali.', explain: `Le domande DNS verso sottodomini casuali di ${domain} trasportano dati codificati: è DNS tunneling. Si blocca il dominio e si isola il PC.` },
    ],
  };
}

/** Scenario extra (dal negozio): qualcuno si spaccia per il router con risposte ARP false. */
function arpScenario(r: Rng): Capture {
  const b = new Builder(r);
  const gw = LAN + '1';
  const mac = () => Array.from({ length: 6 }, () => r.hex(2)).join(':');
  const gwMac = mac();
  const atkMac = mac();
  const attacker = LAN + r.int(150, 199);
  const victim = LAN + r.int(20, 60);
  const others = [LAN + r.int(61, 90), LAN + r.int(91, 120)];
  const BC = 'ff:ff:ff:ff:ff:ff';
  const arp = (src: string, dst: string, info: string) => b.add({ src, dst, proto: 'ARP', len: 42, info, payload: info });
  // traffico normale: chi chiede il router riceve il MAC vero
  for (const h of [victim, ...others]) {
    arp(mac(), BC, `Who has ${gw}? Tell ${h}`);
    arp(gwMac, h, `${gw} is at ${gwMac}`);
  }
  b.noise(4, [victim, ...others], gw);
  // il router chiede chi è l'attaccante: l'attaccante risponde onestamente col suo IP
  arp(gwMac, BC, `Who has ${attacker}? Tell ${gw}`);
  arp(atkMac, gwMac, `${attacker} is at ${atkMac}`);
  // l'attacco: risposte non richieste che dicono "il router sono io", solo alla vittima
  const n = r.int(6, 11);
  for (let i = 0; i < n; i++) {
    b.gap = [1.5, 2.5];
    arp(atkMac, victim, `${gw} is at ${atkMac} (risposta non richiesta)`);
    b.gap = [0.001, 0.4];
    if (i % 3 === 0) b.noise(1, [victim], gw);
  }
  b.noise(3, others, gw);
  return {
    id: 'arp',
    title: 'Il finto router',
    brief: `La Wi-Fi del bar è lenta e una cliente dice che i siti le danno errori di certificato. Il router è ${gw}. Guarda il traffico ARP: qualcuno si sta mettendo in mezzo?`,
    packets: b.pk,
    questions: [
      { q: `Quale MAC dichiara di essere il router ${gw} senza esserlo?`, a: [atkMac], hint: `Filtro: arp && frame contains "${gw} is at". Il router vero risponde sempre con lo stesso MAC; c'è un secondo MAC che dice la stessa cosa.`, explain: `${atkMac} manda risposte ARP non richieste in cui dice di essere ${gw}: è ARP spoofing. Il MAC vero del router è ${gwMac}.` },
      { q: "Qual è l'indirizzo IP dell'attaccante?", a: [attacker], hint: `Cerca la risposta ARP in cui quel MAC dichiara il proprio IP: arp && frame contains "${atkMac}".`, explain: `Quando il router ha chiesto chi fosse ${attacker}, ha risposto lo stesso MAC ${atkMac}: l'attaccante è ${attacker}.` },
      { q: 'Quale cliente sta ricevendo le risposte false?', a: [victim], hint: 'Le risposte false hanno un destinatario preciso: guarda la colonna Destinazione.', explain: `Le risposte false vanno solo a ${victim}: il suo traffico verso Internet passa dall'attaccante, che può leggerlo o alterarlo. Per questo gli errori di certificato: l'attaccante prova a intercettare HTTPS.` },
    ],
  };
}

/** catture extra, sbloccate dal negozio (non entrano nella sfida della settimana) */
export const EXTRA_CAPTURES = [{ id: 'arp', title: 'Il finto router', make: arpScenario }] as const;

export const CAPTURES = [
  { id: 'scan', title: 'Chi bussa a tutte le porte?', make: scanScenario },
  { id: 'clear', title: 'La password del jukebox', make: cleartextScenario },
  { id: 'beacon', title: 'Il PC che chiama casa', make: beaconScenario },
] as const;

export function makeCapture(id: string, seed: number): Capture {
  const r = makeRng(seed);
  const s = [...CAPTURES, ...EXTRA_CAPTURES].find((x) => x.id === id) ?? CAPTURES[0];
  return s.make(r);
}

// ---------------------------------------------------------------- filtri di visualizzazione

type Val = string | number | boolean | undefined;

/** Il valore di un campo di filtro per un pacchetto (undefined se il campo non c'è). */
function field(p: Packet, name: string): Val | Val[] {
  const isTcp = ['TCP', 'HTTP', 'TLS', 'SSH'].includes(p.proto);
  const isUdp = p.proto === 'UDP' || p.proto === 'DNS';
  const f = p.flags ?? '';
  switch (name) {
    case 'ip.src':
      return p.src;
    case 'ip.dst':
      return p.dst;
    case 'ip.addr':
      return [p.src, p.dst];
    case 'tcp.port':
      return isTcp ? [p.sport, p.dport] : undefined;
    case 'tcp.srcport':
      return isTcp ? p.sport : undefined;
    case 'tcp.dstport':
      return isTcp ? p.dport : undefined;
    case 'udp.port':
      return isUdp ? [p.sport, p.dport] : undefined;
    case 'udp.srcport':
      return isUdp ? p.sport : undefined;
    case 'udp.dstport':
      return isUdp ? p.dport : undefined;
    case 'tcp.flags.syn':
      return isTcp ? (f.includes('S') ? 1 : 0) : undefined;
    case 'tcp.flags.ack':
      return isTcp ? (f.includes('A') ? 1 : 0) : undefined;
    case 'tcp.flags.reset':
      return isTcp ? (f.includes('R') ? 1 : 0) : undefined;
    case 'tcp.flags.fin':
      return isTcp ? (f.includes('F') ? 1 : 0) : undefined;
    case 'tcp.flags.push':
      return isTcp ? (f.includes('P') ? 1 : 0) : undefined;
    case 'frame.len':
      return p.len;
    case 'frame.number':
      return p.no;
    case 'frame.time_relative':
      return p.t;
    case 'http.request.method':
      return p.http?.method;
    case 'http.request.uri':
      return p.http?.uri;
    case 'http.host':
      return p.http?.host;
    case 'http.response.code':
      return p.http?.code;
    case 'dns.qry.name':
      return p.dns?.qname;
    case 'dns.a':
      return p.dns?.answer;
    case 'tcp':
      return isTcp;
    case 'udp':
      return isUdp;
    case 'http':
      return p.proto === 'HTTP';
    case 'dns':
      return p.proto === 'DNS';
    case 'tls':
      return p.proto === 'TLS';
    case 'icmp':
      return p.proto === 'ICMP';
    case 'arp':
      return p.proto === 'ARP';
    case 'ssh':
      return p.proto === 'SSH';
    case 'ip':
      return p.proto !== 'ARP';
    case 'http.request':
      return !!p.http?.method;
    case 'http.response':
      return p.http?.code !== undefined;
    case 'dns.flags.response':
      return p.dns ? (p.dns.answer ? 1 : 0) : undefined;
  }
  return UNKNOWN;
}
const UNKNOWN = '\u0000campo-sconosciuto';

export const FILTER_FIELDS = [
  'ip.addr', 'ip.src', 'ip.dst', 'tcp.port', 'tcp.srcport', 'tcp.dstport', 'udp.port', 'tcp.flags.syn', 'tcp.flags.ack', 'tcp.flags.reset', 'tcp.flags.fin',
  'frame.len', 'frame.number', 'frame.time_relative', 'http.request.method', 'http.request.uri', 'http.host', 'http.response.code', 'dns.qry.name', 'dns.a',
  'tcp', 'udp', 'http', 'dns', 'tls', 'icmp', 'arp', 'http.request', 'http.response',
];

type Tok = { t: 'id' | 'str' | 'num' | 'op' | 'lp' | 'rp'; v: string };

function tokenize(s: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === '(') (out.push({ t: 'lp', v: c }), i++);
    else if (c === ')') (out.push({ t: 'rp', v: c }), i++);
    else if (c === '"') {
      const j = s.indexOf('"', i + 1);
      if (j < 0) throw new Error('virgolette non chiuse');
      out.push({ t: 'str', v: s.slice(i + 1, j) });
      i = j + 1;
    } else {
      const m = s.slice(i).match(/^(==|!=|>=|<=|>|<|&&|\|\||!|and\b|or\b|not\b|eq\b|ne\b|gt\b|lt\b|ge\b|le\b|contains\b|matches\b)/);
      if (m) {
        const map: Record<string, string> = { and: '&&', or: '||', not: '!', eq: '==', ne: '!=', gt: '>', lt: '<', ge: '>=', le: '<=' };
        out.push({ t: 'op', v: map[m[1]] ?? m[1] });
        i += m[1].length;
        continue;
      }
      const w = s.slice(i).match(/^[A-Za-z0-9_.:\-/]+/);
      if (!w) throw new Error(`carattere inatteso: ${c}`);
      out.push({ t: /^\d+(\.\d+)?$/.test(w[0]) ? 'num' : 'id', v: w[0] });
      i += w[0].length;
    }
  }
  return out;
}

export type Pred = (p: Packet) => boolean;

/** Compila un filtro di visualizzazione. Errore: messaggio in italiano. */
export function compileFilter(src: string): Pred | string {
  if (!src.trim()) return () => true;
  let toks: Tok[];
  try {
    toks = tokenize(src);
  } catch (e) {
    return (e as Error).message;
  }
  let i = 0;
  const peek = () => toks[i];
  const isOp = (v: string) => peek()?.t === 'op' && peek()!.v === v;
  const orE = (): Pred => {
    let a = andE();
    while (isOp('||')) {
      i++;
      const l = a;
      const r = andE();
      a = (p) => l(p) || r(p);
    }
    return a;
  };
  const andE = (): Pred => {
    let a = notE();
    while (isOp('&&')) {
      i++;
      const l = a;
      const r = notE();
      a = (p) => l(p) && r(p);
    }
    return a;
  };
  const notE = (): Pred => {
    if (isOp('!')) {
      i++;
      const x = notE();
      return (p) => !x(p);
    }
    return prim();
  };
  const prim = (): Pred => {
    const t = peek();
    if (!t) throw new Error('filtro incompleto');
    if (t.t === 'lp') {
      i++;
      const x = orE();
      if (peek()?.t !== 'rp') throw new Error('manca una parentesi chiusa');
      i++;
      return x;
    }
    if (t.t !== 'id') throw new Error(`atteso un campo, trovato "${t.v}"`);
    i++;
    const name = t.v;
    if (name === 'frame' && isOp('contains')) {
      i++;
      const v = peek();
      if (!v || (v.t !== 'str' && v.t !== 'id' && v.t !== 'num')) throw new Error('dopo contains serve un testo tra virgolette');
      i++;
      const needle = v.v.toLowerCase();
      return (p) => `${p.info}\n${p.payload ?? ''}`.toLowerCase().includes(needle);
    }
    const probe = field({ no: 0, t: 0, src: '', dst: '', proto: 'TCP', len: 0, info: '' }, name);
    if (probe === UNKNOWN) throw new Error(`campo sconosciuto: ${name}`);
    const op = peek();
    if (!op || op.t !== 'op' || ['&&', '||', '!'].includes(op.v)) {
      // campo da solo: vero se c'è (o se è un protocollo presente)
      return (p) => {
        const v = field(p, name);
        if (Array.isArray(v)) return v.some((x) => x !== undefined);
        return v !== undefined && v !== false && v !== 0;
      };
    }
    i++;
    const rhs = peek();
    if (!rhs || !['str', 'num', 'id'].includes(rhs.t)) throw new Error(`manca il valore dopo ${op.v}`);
    i++;
    const want = rhs.v;
    const cmp = (v: Val): boolean => {
      if (v === undefined || typeof v === 'boolean') return false;
      if (op.v === 'contains') return String(v).toLowerCase().includes(want.toLowerCase());
      if (op.v === 'matches') {
        try {
          return new RegExp(want, 'i').test(String(v));
        } catch {
          return false;
        }
      }
      const isNum = typeof v === 'number' && /^-?\d+(\.\d+)?$/.test(want);
      const a: number | string = isNum ? (v as number) : String(v).toLowerCase();
      const b: number | string = isNum ? Number(want) : want.toLowerCase();
      switch (op.v) {
        case '==':
          return a === b;
        case '!=':
          return a !== b;
        case '>':
          return a > b;
        case '<':
          return a < b;
        case '>=':
          return a >= b;
        case '<=':
          return a <= b;
      }
      return false;
    };
    return (p) => {
      const v = field(p, name);
      // come in Wireshark: ip.addr != x è vero se ALMENO un indirizzo è diverso; si consiglia !(ip.addr == x)
      return Array.isArray(v) ? v.some(cmp) : cmp(v);
    };
  };
  try {
    const pred = orE();
    if (i < toks.length) throw new Error(`parte in più: "${toks[i].v}"`);
    return pred;
  } catch (e) {
    return (e as Error).message;
  }
}

/** Conversazioni: coppie di indirizzi con pacchetti e byte. */
export function conversations(pk: readonly Packet[]): { a: string; b: string; packets: number; bytes: number }[] {
  const m = new Map<string, { a: string; b: string; packets: number; bytes: number }>();
  for (const p of pk) {
    const [a, b] = [p.src, p.dst].sort();
    const k = `${a}|${b}`;
    const e = m.get(k) ?? { a, b, packets: 0, bytes: 0 };
    e.packets++;
    e.bytes += p.len;
    m.set(k, e);
  }
  return [...m.values()].sort((x, y) => y.packets - x.packets);
}

export const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, '').replace(/\.$/, '');
export const checkAnswer = (q: LabQuestion, given: string) => q.a.some((x) => norm(x) === norm(given));
