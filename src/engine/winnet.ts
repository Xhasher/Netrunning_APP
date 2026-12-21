// La rete vista da un PC Windows simulato: DHCP, DNS, raggiungibilità, porte, unità di rete,
// stampanti, profilo di rete e firewall. Qui ci sono i dati e le regole; i comandi del prompt
// (ipconfig, ping, tracert, nslookup, net use) stanno in winos.ts, i cmdlet in pwsh.ts.
//
// Le regole sono quelle che servono al supporto:
// - con un indirizzo 169.254 (APIPA) il PC non raggiunge niente, nemmeno il gateway;
// - Internet si raggiunge solo attraverso il gateway;
// - i nomi si risolvono con un server DNS che risponde; senza, si arriva solo agli indirizzi IP.

/** Una scheda di rete, come la usa questo modulo (WinAdapter in winos.ts ha la stessa forma). */
export interface NetAdapter {
  name: string;
  connected: boolean;
  dhcp: boolean;
  ipv4?: string;
  mask?: string;
  gw?: string;
  dns: string[];
  dhcpServer?: string;
  suffix?: string;
  /** server DNS scritti a mano: il DHCP non li cambia */
  dnsManual?: boolean;
}

export interface LanHost {
  ip: string;
  /** millisecondi di risposta al ping; assente = non risponde (spento, o il ping è filtrato) */
  ms?: number;
  /** porte TCP in ascolto */
  ports?: number[];
  /** fuori dalla rete locale: si raggiunge solo passando dal gateway */
  internet?: boolean;
  /** router attraversati prima di arrivare (tracert), dopo il gateway */
  hops?: string[];
  /** cartelle condivise (\\host\nome) */
  shares?: string[];
}

export interface WinPrinter {
  Name: string;
  DriverName: string;
  PortName: string;
  Shared: boolean;
}

export interface LanInfo {
  /** nomi (minuscoli, anche con il dominio) e indirizzi degli host */
  hosts: Record<string, LanHost>;
  /** i server DNS che rispondono */
  dnsUp: string[];
  /** cosa assegna il server DHCP a un rinnovo; null = il server non risponde */
  dhcp: { ip: string; mask: string; gw: string; dns: string[]; server: string; suffix?: string } | null;
  /** unità di rete collegate (net use) */
  drives?: { letter: string; remote: string }[];
  printers?: WinPrinter[];
  /** porte delle stampanti: nome della porta → indirizzo IP */
  printerPorts?: Record<string, string>;
  /** profilo della rete a cui è collegato il PC */
  profile?: 'Public' | 'Private' | 'DomainAuthenticated';
  /** il nome della rete, come lo mostra Windows */
  networkName?: string;
  firewall?: { Domain: boolean; Private: boolean; Public: boolean };
  /** la cache DNS contiene una risposta vecchia per questi nomi (si svuota con ipconfig /flushdns) */
  staleCache?: Record<string, string>;
}

export interface NetOs {
  adapters: NetAdapter[];
  lan?: LanInfo;
  dnsNames?: Record<string, string>;
  replies?: Record<string, number>;
}

const IP = /^\d{1,3}(\.\d{1,3}){3}$/;
export const isIp = (s: string) => IP.test(s);
export const isApipa = (ip?: string) => !!ip && ip.startsWith('169.254.');

const toNum = (ip: string) => ip.split('.').reduce((n, x) => n * 256 + Number(x), 0);
export function sameNet(a: string, b: string, mask = '255.255.255.0'): boolean {
  const m = toNum(mask);
  return (toNum(a) & m) === (toNum(b) & m);
}

/** La scheda in uso: la prima collegata con un indirizzo. */
export const activeAdapter = (os: NetOs): NetAdapter | undefined => os.adapters.find((a) => a.connected && a.ipv4);

/** Il nome di un host a partire dall'indirizzo, se lo conosciamo. */
export function nameOf(os: NetOs, ip: string): string | undefined {
  const e = Object.entries(os.lan?.hosts ?? {}).find(([, h]) => h.ip === ip);
  return e?.[0];
}

const hostByIp = (os: NetOs, ip: string) => Object.values(os.lan?.hosts ?? {}).find((h) => h.ip === ip);

/** Il gateway risponde? Serve un indirizzo valido e il gateway nella stessa rete. */
function gwOk(ad: NetAdapter | undefined): boolean {
  return !!ad?.ipv4 && !isApipa(ad.ipv4) && !!ad.gw && sameNet(ad.ipv4, ad.gw, ad.mask);
}

/** Millisecondi di risposta da un indirizzo, o undefined se non risponde. */
export function reach(os: NetOs, ip: string, self?: string): number | undefined {
  const ad = activeAdapter(os);
  if (ip.startsWith('127.') || (ad?.ipv4 && ip === ad.ipv4)) return 0;
  if (!ad?.ipv4) return undefined;
  if (!os.lan) {
    const old: Record<string, number> = { ...(ad.gw ? { [ad.gw]: 1 } : {}), ...(os.replies ?? {}) };
    return old[ip];
  }
  void self;
  if (isApipa(ad.ipv4)) return isApipa(ip) ? hostByIp(os, ip)?.ms : undefined;
  if (ip === ad.gw) return gwOk(ad) ? 1 : undefined;
  const h = hostByIp(os, ip);
  if (h) {
    if (h.internet || !sameNet(ad.ipv4, ip, ad.mask)) return gwOk(ad) ? h.ms : undefined;
    return h.ms;
  }
  return os.replies?.[ip];
}

/** Una porta TCP è raggiungibile? (Test-NetConnection -Port) */
export function tcpOpen(os: NetOs, ip: string, port: number): boolean {
  const ad = activeAdapter(os);
  if (!ad?.ipv4 || isApipa(ad.ipv4)) return false;
  const h = hostByIp(os, ip);
  if (!h) return false;
  if ((h.internet || !sameNet(ad.ipv4, ip, ad.mask)) && !gwOk(ad)) return false;
  return !!h.ports?.includes(port);
}

/** Un server DNS configurato che risponde, o undefined. */
export function workingDns(os: NetOs): string | undefined {
  const ad = activeAdapter(os);
  if (!ad?.ipv4 || isApipa(ad.ipv4)) return undefined;
  return ad.dns.find((d) => os.lan!.dnsUp.includes(d) && (sameNet(ad.ipv4!, d, ad.mask) || gwOk(ad)));
}

export type Resolved = { ip: string; via: 'ip' | 'dns' | 'locale' | 'cache' } | { ip?: undefined; why: 'nodns' | 'notfound' };

/** Risolve un nome come farebbe Windows: cache, DNS, poi i nomi della rete locale. */
export function resolve(os: NetOs, name: string, hostname = ''): Resolved {
  const n = name.toLowerCase().replace(/\.$/, '');
  if (isIp(n)) return { ip: n, via: 'ip' };
  const ad = activeAdapter(os);
  if (n === 'localhost') return { ip: '127.0.0.1', via: 'locale' };
  if (n === hostname.toLowerCase()) return { ip: ad?.ipv4 ?? '127.0.0.1', via: 'locale' };
  if (!os.lan) {
    const ip = os.dnsNames?.[n];
    return ip ? { ip, via: 'dns' } : { why: 'notfound' };
  }
  const cached = os.lan.staleCache?.[n];
  if (cached) return { ip: cached, via: 'cache' };
  const h = os.lan.hosts[n] ?? os.lan.hosts[n.split('.')[0]];
  if (workingDns(os)) return h ? { ip: h.ip, via: 'dns' } : { why: 'notfound' };
  // senza DNS, i nomi brevi della rete locale si trovano lo stesso (LLMNR / NetBIOS)
  if (h && !h.internet && ad?.ipv4 && !isApipa(ad.ipv4) && sameNet(ad.ipv4, h.ip, ad.mask) && !n.includes('.')) return { ip: h.ip, via: 'locale' };
  return { why: 'nodns' };
}

/** I salti di tracert fino a un indirizzo: [indirizzo o null se non risponde, ms]. */
export function route(os: NetOs, ip: string): { hops: (string | null)[]; arrived: boolean } {
  const ad = activeAdapter(os);
  if (!ad?.ipv4 || isApipa(ad.ipv4)) return { hops: [null, null, null], arrived: false };
  const h = hostByIp(os, ip);
  const local = sameNet(ad.ipv4, ip, ad.mask) && !h?.internet;
  if (local) return { hops: [reach(os, ip) !== undefined ? ip : null], arrived: reach(os, ip) !== undefined };
  if (!gwOk(ad)) return { hops: [null, null, null], arrived: false };
  const mid = h?.hops ?? ['10.64.0.1', '172.16.20.9'];
  const ok = reach(os, ip) !== undefined;
  return { hops: [ad.gw!, ...mid, ok ? ip : null, ...(ok ? [] : [null, null])], arrived: ok };
}

/** ipconfig /release */
export function release(ad: NetAdapter): void {
  if (!ad.dhcp) return;
  ad.ipv4 = undefined;
  ad.mask = undefined;
  ad.gw = undefined;
}

/** ipconfig /renew: true se il server DHCP ha risposto, altrimenti un indirizzo 169.254. */
export function renew(os: NetOs, ad: NetAdapter, seed = 77): boolean {
  if (!ad.dhcp) return false;
  const d = os.lan?.dhcp;
  if (!d) {
    ad.ipv4 = `169.254.${(seed * 7) % 250 + 2}.${(seed * 13) % 250 + 2}`;
    ad.mask = '255.255.0.0';
    ad.gw = undefined;
    return false;
  }
  ad.ipv4 = d.ip;
  ad.mask = d.mask;
  ad.gw = d.gw;
  ad.dhcpServer = d.server;
  if (!ad.dnsManual) ad.dns = [...d.dns];
  if (d.suffix) ad.suffix = d.suffix;
  return true;
}

/** Le cartelle condivise di un host raggiungibile, per net use. */
export function sharesAt(os: NetOs, host: string): { ip?: string; shares?: string[]; why?: string } {
  const r = resolve(os, host);
  if (!r.ip) return { why: 'nome' };
  const h = hostByIp(os, r.ip);
  if (!h || !tcpOpen(os, r.ip, 445)) return { ip: r.ip, why: 'rete' };
  return { ip: r.ip, shares: h.shares ?? [] };
}
