// Windows Server visto dal tecnico (capitolo W8): i ruoli installati, il DHCP (ambito, prestiti,
// statistiche), il DNS (zone e record), gli script .ps1 con i criteri di esecuzione, le attività
// pianificate (schtasks), Microsoft Defender, LAPS e i comandi su un altro PC con Invoke-Command.
//
// Lo stato del server vive in os.srv; Defender in os.defender (anche sui PC normali, con valori
// sani se il contenuto non dice altro). I cmdlet si registrano con addCmdlets, schtasks con WINHOOKS.exe.

import { addCmdlets, obj, parseArgs, pipeline, PsError, WINHOOKS, winAbs, psPath, type Item, type Out, type PsObj, type Val, type WinSystem, type Ctx } from './pwsh';
import type { Shell } from './shell';
import type { WinOs } from './winos';
import { isIp } from './winnet';

export interface SrvFeature {
  name: string;
  display: string;
  installed: boolean;
  /** sotto-funzionalità: rientrata di due spazi nella lista */
  sub?: boolean;
}

export interface DhcpLease {
  ip: string;
  mac: string;
  host: string;
  /** "17/12/2045 09:12:40" */
  expiry: string;
  /** prenotazione: indirizzo sempre uguale per quel MAC */
  reserved?: boolean;
}

export interface DhcpScope {
  id: string;
  name: string;
  start: string;
  end: string;
  mask: string;
  /** durata del prestito, in ore */
  leaseHours: number;
  state: 'Active' | 'Inactive';
  router: string;
  dns: string[];
  domain: string;
  leases: DhcpLease[];
  /** client che chiedono un indirizzo e non lo ricevono (ambito pieno): lo avranno appena c'è posto */
  waiting?: DhcpLease[];
}

export interface DnsZone {
  name: string;
  ad: boolean;
  reverse: boolean;
  auto?: boolean;
}

export interface DnsRecord {
  zone: string;
  /** "@" per la zona stessa */
  name: string;
  type: 'A' | 'CNAME' | 'SRV' | 'NS' | 'SOA' | 'MX' | 'PTR';
  data: string;
  ttl?: string;
  /** record registrato da solo dal client (dinamico), con la data */
  stamp?: string;
}

export interface Defender {
  realtime: boolean;
  /** giorni dall'ultimo aggiornamento delle firme */
  sigAge: number;
  sigVersion: string;
  lastQuick: string;
  threats: { id: number; name: string; path: string; severity: 'Low' | 'Moderate' | 'High' | 'Severe'; removed?: boolean; found?: boolean }[];
  exclusions?: string[];
}

export interface SrvTaskInfo {
  last: string;
  result: number;
  next: string;
  /** cosa lancia, per Start-ScheduledTask */
  run?: string;
  user?: string;
}

export interface SrvState {
  features: SrvFeature[];
  dhcp?: DhcpScope[];
  dns?: { zones: DnsZone[]; records: DnsRecord[] };
  /** criteri di esecuzione degli script per ambito (quelli più in alto vincono) */
  policy: { Process?: string; CurrentUser?: string; LocalMachine: string };
  /** script scaricati o arrivati per email (Mark of the Web): RemoteSigned li blocca */
  downloaded: string[];
  taskInfo?: Record<string, SrvTaskInfo>;
  laps?: Record<string, { pwd: string; set: string; exp: string }>;
  /** i PC raggiungibili con Invoke-Command */
  remotes?: Record<string, WinSystem>;
  log: string[];
}

const ev = (o: Out, name: string, args: string[], ok = true): void => void o.events.push({ type: 'command', name: `win:${name}`, args, ok });
const out = (o: Out, text = ''): void => void o.lines.push({ text });
const err = (o: Out, text: string): void => void o.lines.push({ text, cls: 'err' });
const info = (o: Out, text: string): void => void o.lines.push({ text, cls: 'info' });
const osOf = (sh: Shell) => ((sh.system as WinSystem | null)?.os as WinOs | undefined) ?? null;
export const srvOf = (sh: Shell): SrvState | null => osOf(sh)?.srv ?? null;
const lc = (s: string) => s.toLowerCase();
const isServer = (sh: Shell) => /server/i.test(osOf(sh)?.edition ?? '');

function needSrv(c: Ctx, cmd: string): SrvState {
  const s = srvOf(c.sh);
  if (!s || !isServer(c.sh)) throw new PsError(`${cmd}: The target of the specified cmdlet cannot be a Windows client-based operating system.`);
  return s;
}

// ---------------------------------------------------------------- indirizzi

const toNum = (ip: string) => ip.split('.').reduce((n, x) => n * 256 + Number(x), 0) >>> 0;
const toIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
const scopeSize = (s: DhcpScope) => toNum(s.end) - toNum(s.start) + 1;
const inScope = (s: DhcpScope, ip: string) => toNum(ip) >= toNum(s.start) && toNum(ip) <= toNum(s.end);

/** "8.00:00:00" o "1.00:00:00" o "08:00:00" → ore */
function parseSpan(v: string): number {
  const m = v.trim().match(/^(?:(\d+)\.)?(\d{1,2}):(\d{2}):(\d{2})$/);
  if (!m) throw new PsError(`Cannot convert value "${v}" to type "System.TimeSpan". Scrivilo come giorni.ore:minuti:secondi, es. 1.00:00:00 per un giorno.`);
  return Number(m[1] ?? 0) * 24 + Number(m[2]) + Number(m[3]) / 60;
}
const fmtSpan = (h: number) => `${Math.floor(h / 24)}.${String(Math.floor(h % 24)).padStart(2, '0')}:00:00`;

/** Assegna un indirizzo libero dell'ambito ai client che aspettano. */
function serveWaiting(s: DhcpScope): number {
  let n = 0;
  const used = new Set(s.leases.map((l) => l.ip));
  for (const w of [...(s.waiting ?? [])]) {
    let ip = toNum(s.start);
    while (ip <= toNum(s.end) && used.has(toIp(ip))) ip++;
    if (ip > toNum(s.end)) break;
    used.add(toIp(ip));
    s.leases.push({ ...w, ip: toIp(ip), expiry: '17/12/2045 ' + w.expiry.slice(-8) });
    s.waiting = s.waiting!.filter((x) => x !== w);
    n++;
  }
  return n;
}

const findScope = (s: SrvState, id: string | undefined, cmd: string): DhcpScope => {
  if (!s.dhcp?.length) throw new PsError(`${cmd}: Failed to get the DHCP server. Il ruolo DHCP non è installato su questo server.`);
  if (!id) throw new PsError(`${cmd}: manca -ScopeId, es. -ScopeId ${s.dhcp[0].id}`);
  const sc = s.dhcp.find((x) => x.id === id);
  if (!sc) throw new PsError(`${cmd}: Failed to get the scope ${id} on DHCP server. The specified DHCP scope does not exist.`);
  return sc;
};

const scopeObj = (x: DhcpScope): PsObj =>
  obj({ ScopeId: x.id, SubnetMask: x.mask, Name: x.name, State: x.state, StartRange: x.start, EndRange: x.end, LeaseDuration: fmtSpan(x.leaseHours) }, ['ScopeId', 'SubnetMask', 'Name', 'State', 'StartRange', 'EndRange', 'LeaseDuration']);

// ---------------------------------------------------------------- DNS

function syncHost(sh: Shell, s: SrvState, zone: string, name: string): void {
  const os = osOf(sh);
  if (!os?.lan || !s.dns) return;
  const key = lc(name);
  const full = `${key}.${lc(zone)}`;
  const a = s.dns.records.find((r) => lc(r.zone) === lc(zone) && lc(r.name) === key && r.type === 'A');
  const cn = s.dns.records.find((r) => lc(r.zone) === lc(zone) && lc(r.name) === key && r.type === 'CNAME');
  let ip = a?.data;
  if (!ip && cn) {
    const target = lc(cn.data).replace(/\.$/, '');
    ip = os.lan.hosts[target]?.ip ?? os.lan.hosts[target.split('.')[0]]?.ip;
  }
  if (!ip) {
    delete os.lan.hosts[key];
    delete os.lan.hosts[full];
    return;
  }
  const old = Object.values(os.lan.hosts).find((h) => h.ip === ip);
  const h = { ip, ms: old?.ms ?? 1, ports: old?.ports };
  os.lan.hosts[key] = h;
  os.lan.hosts[full] = h;
}

const zoneOf = (s: SrvState, name: string | undefined, cmd: string) => {
  if (!s.dns) throw new PsError(`${cmd}: Failed to get the DNS server. Il ruolo DNS non è installato su questo server.`);
  if (!name) throw new PsError(`${cmd}: manca -ZoneName, es. -ZoneName ${s.dns.zones[0]?.name}`);
  const z = s.dns.zones.find((x) => lc(x.name) === lc(name));
  if (!z) throw new PsError(`${cmd}: The zone ${name} was not found on server ${'SRV01'}.`);
  return z;
};

const recType = (r: DnsRecord) => ({ A: 1, NS: 2, CNAME: 5, SOA: 6, PTR: 12, MX: 15, SRV: 33 })[r.type];

// ---------------------------------------------------------------- Defender

export function defenderOf(sh: Shell): Defender | null {
  const os = osOf(sh);
  if (!os) return null;
  return (os.defender ??= { realtime: true, sigAge: 0, sigVersion: '1.421.1187.0', lastQuick: '16/12/2045 03:12:40', threats: [] });
}
const needDef = (c: Ctx, cmd: string) => {
  const d = defenderOf(c.sh);
  if (!d) throw new PsError(`${cmd}: questo cmdlet esiste solo su Windows.`);
  return d;
};

// ---------------------------------------------------------------- script e criteri di esecuzione

const SCOPES = ['Process', 'CurrentUser', 'LocalMachine'] as const;
const POLICIES = ['Restricted', 'AllSigned', 'RemoteSigned', 'Unrestricted', 'Bypass', 'Undefined'];
const policyOf = (s: SrvState) => s.policy.Process ?? s.policy.CurrentUser ?? s.policy.LocalMachine;
/** I criteri sui PC dove il contenuto non dice niente: quelli di Windows. */
const DEFAULT_POLICY = (sh: Shell) => (isServer(sh) ? 'RemoteSigned' : 'Restricted');
const srvOrDefault = (sh: Shell): SrvState | null => {
  const os = osOf(sh);
  if (!os) return null;
  return (os.srv ??= { features: [], policy: { LocalMachine: DEFAULT_POLICY(sh) }, downloaded: [], log: [] });
};

/** Esegue uno script .ps1 riga per riga. asSystem: lanciato da un'attività pianificata (conta solo LocalMachine). */
function runScript(sh: Shell, path: string, o: Out, asSystem = false): Item[] {
  const s = srvOrDefault(sh);
  if (!s) throw new PsError(`${path}: The term '${path}' is not recognized as a name of a cmdlet, function, script file, or executable program.`);
  const abs = winAbs(sh, path);
  const node = sh.fs.get(abs);
  if (!node || node.type !== 'file') {
    const hint = /^[a-z]/i.test(path) && !/^[a-z]:/i.test(path) ? ` Se lo script è nella cartella corrente, scrivi .\\${path}` : '';
    throw new PsError(`${path}: The term '${path}' is not recognized as a name of a cmdlet, function, script file, or executable program.${hint}`);
  }
  if (/^[a-z][\w-]*\.ps1$/i.test(path)) throw new PsError(`${path}: The term '${path}' is not recognized as a name of a cmdlet, function, script file, or executable program. PowerShell non lancia gli script della cartella corrente senza percorso: scrivi .\\${path}`);
  const pol = asSystem ? s.policy.LocalMachine : policyOf(s);
  const shown = psPath(sh, abs);
  const signed = /^# SIG # Begin signature block/m.test(node.content);
  const blocked = pol === 'Restricted' || (pol === 'AllSigned' && !signed) || (pol === 'RemoteSigned' && s.downloaded.includes(abs) && !signed);
  if (blocked) o.events.push({ type: 'command', name: 'ps:script-blocked', args: [shown, pol], ok: false });
  if (pol === 'Restricted') throw new PsError(`File ${shown} cannot be loaded because running scripts is disabled on this system. For more information, see about_Execution_Policies.`);
  if (pol === 'AllSigned' && !signed) throw new PsError(`File ${shown} cannot be loaded. The file ${shown} is not digitally signed. You cannot run this script on the current system.`);
  if (pol === 'RemoteSigned' && s.downloaded.includes(abs) && !signed)
    throw new PsError(`File ${shown} cannot be loaded. The file ${shown} is not digitally signed. You cannot run this script on the current system. For more information about running scripts and setting execution policy, see about_Execution_Policies.`);
  s.log.push(`script:${shown}`);
  o.events.push({ type: 'command', name: 'ps:script', args: [shown], ok: true });
  const items: Item[] = [];
  for (const raw of node.content.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    items.push(...pipeline(sh, line, o));
  }
  return items;
}

WINHOOKS.script = (sh, path, _args, o) => runScript(sh, path, o);

// ---------------------------------------------------------------- attività pianificate (schtasks)

const taskOf = (sh: Shell) => (sh.system as WinSystem | null)?.win ?? null;

function flag(a: string[], name: string): string | undefined {
  const i = a.findIndex((x) => lc(x) === `/${name}`);
  return i >= 0 ? a[i + 1] : undefined;
}

WINHOOKS.exe.schtasks = (sh, a, o) => {
  const w = taskOf(sh);
  const s = srvOrDefault(sh);
  if (!w || !s) return void err(o, 'schtasks: disponibile solo su Windows.');
  const op = lc(a[0] ?? '');
  const tn = flag(a, 'tn');
  const find = () => w.tasks.find((t) => lc(t.TaskName) === lc((tn ?? '').replace(/^\\/, '')));
  if (op === '/create') {
    const tr = flag(a, 'tr');
    const sc = lc(flag(a, 'sc') ?? '');
    const st = flag(a, 'st');
    const ru = flag(a, 'ru');
    if (!tn || !tr || !sc) {
      err(o, 'ERRORE: Argomento o opzione non valida. Servono /tn (nome), /tr (cosa lanciare) e /sc (frequenza).');
      info(o, 'Esempio: schtasks /create /tn "Backup notte" /tr "powershell.exe -File C:\\Script\\backup.ps1" /sc daily /st 02:00 /ru SYSTEM');
      return ev(o, 'schtasks', ['create'], false);
    }
    if (!['minute', 'hourly', 'daily', 'weekly', 'monthly', 'once', 'onstart', 'onlogon'].includes(sc)) {
      err(o, `ERRORE: Valore non valido per l'opzione /sc: "${sc}".`);
      return ev(o, 'schtasks', ['create'], false);
    }
    if (st && !/^\d{2}:\d{2}$/.test(st)) {
      err(o, 'ERRORE: Ora di inizio non valida. Formato: HH:mm, es. 02:00.');
      return ev(o, 'schtasks', ['create'], false);
    }
    if (find() && !a.some((x) => lc(x) === '/f')) {
      err(o, `ERRORE: Impossibile creare l'attività. L'attività "${tn}" esiste già. Aggiungi /f per sostituirla.`);
      return ev(o, 'schtasks', ['create'], false);
    }
    w.tasks = w.tasks.filter((t) => t !== find());
    const when = { daily: 'Ogni giorno', weekly: 'Ogni settimana', monthly: 'Ogni mese', hourly: 'Ogni ora', minute: 'Ogni minuto', once: 'Una volta', onstart: "All'avvio", onlogon: "All'accesso" }[sc];
    const user = ru ? (/^(system|nt authority\\system)$/i.test(ru) ? 'SYSTEM' : ru) : sh.user;
    w.tasks.push({ TaskName: tn, TaskPath: '\\', State: 'Ready', Author: `${osOf(sh)?.ad?.netbios ?? sh.host}\\${sh.user}`, Action: tr, Trigger: `${when}${st ? ` alle ${st}` : ''}` });
    (s.taskInfo ??= {})[lc(tn)] = { last: '30/11/1999 00:00:00', result: 267011, next: `17/12/2045 ${st ?? '00:00'}:00`, run: tr, user };
    if (!ru) info(o, 'Senza /ru l\'attività gira con il tuo account e solo quando sei collegato: per un lavoro notturno del server si usa /ru SYSTEM.');
    out(o, `OPERAZIONE RIUSCITA: l'attività pianificata "${tn}" è stata creata.`);
    s.log.push(`task:${lc(tn)}:${sc}:${st ?? ''}:${user}`);
    return ev(o, 'schtasks', ['create', tn, sc, st ?? '', user, tr]);
  }
  if (op === '/query') {
    const list = tn ? w.tasks.filter((t) => t === find()) : w.tasks;
    if (tn && !list.length) {
      err(o, `ERRORE: Impossibile trovare il file specificato. (${tn})`);
      return ev(o, 'schtasks', ['query', tn], false);
    }
    const verbose = a.some((x) => lc(x) === '/v');
    out(o, '');
    out(o, `Cartella: \\`);
    out(o, `${'Nome attività'.padEnd(34)} ${'Prossima esecuzione'.padEnd(22)} Stato`);
    out(o, `${'='.repeat(34)} ${'='.repeat(22)} ${'='.repeat(10)}`);
    for (const t of list) {
      const inf = s.taskInfo?.[lc(t.TaskName)];
      out(o, `${t.TaskName.slice(0, 34).padEnd(34)} ${(t.State === 'Disabled' ? 'Disabilitata' : inf?.next ?? 'N/D').padEnd(22)} ${t.State === 'Disabled' ? 'Disabilitata' : 'Pronta'}`);
      if (verbose) {
        out(o, `    Esegui come utente:  ${inf?.user ?? t.Author}`);
        out(o, `    Attività da eseguire: ${t.Action}`);
        out(o, `    Pianificazione:       ${t.Trigger}`);
        out(o, `    Ultimo risultato:     ${inf?.result ?? 0}`);
      }
    }
    return ev(o, 'schtasks', ['query', tn ?? '', ...(verbose ? ['v'] : [])]);
  }
  if (op === '/run') {
    const t = find();
    if (!t) {
      err(o, `ERRORE: Impossibile trovare il file specificato. (${tn ?? ''})`);
      return ev(o, 'schtasks', ['run', tn ?? ''], false);
    }
    out(o, `OPERAZIONE RIUSCITA: tentativo di esecuzione di "${t.TaskName}".`);
    runTask(sh, s, t.TaskName);
    return ev(o, 'schtasks', ['run', t.TaskName]);
  }
  if (op === '/delete') {
    const t = find();
    if (!t) {
      err(o, `ERRORE: Impossibile trovare il file specificato. (${tn ?? ''})`);
      return ev(o, 'schtasks', ['delete', tn ?? ''], false);
    }
    if (!a.some((x) => lc(x) === '/f')) {
      info(o, `Eliminare l'attività "${t.TaskName}"? Nel gioco la conferma si dà con /f.`);
      return ev(o, 'schtasks', ['delete', t.TaskName], false);
    }
    w.tasks = w.tasks.filter((x) => x !== t);
    out(o, `OPERAZIONE RIUSCITA: l'attività pianificata "${t.TaskName}" è stata eliminata.`);
    return ev(o, 'schtasks', ['delete', t.TaskName]);
  }
  out(o, 'SCHTASKS /parametro [argomenti]');
  out(o, '  /create   crea un\'attività:  /tn nome /tr "comando" /sc daily /st 02:00 /ru SYSTEM');
  out(o, '  /query    elenca le attività (/tn nome per una sola, /v per i dettagli)');
  out(o, '  /run      la lancia subito:   /tn nome');
  out(o, '  /delete   la elimina:         /tn nome /f');
  ev(o, 'schtasks', a, false);
};

/** Lancia un'attività pianificata come la lancerebbe Windows, senza console: conta il risultato. */
function runTask(sh: Shell, s: SrvState, name: string): number {
  const inf = s.taskInfo?.[lc(name)];
  if (!inf) return 0;
  const file = inf.run?.match(/-file\s+("?)([^"]+?\.ps1)\1(\s|$)/i)?.[2];
  const sink: Out = { lines: [], events: [] };
  let result = 0;
  try {
    if (file) runScript(sh, file, sink, inf.user === 'SYSTEM');
  } catch (e) {
    if (!(e instanceof PsError)) throw e;
    result = 1;
  }
  if (sink.lines.some((l) => l.cls === 'err')) result = 1;
  inf.last = '16/12/2045 10:42:10';
  inf.result = result;
  s.log.push(`taskrun:${lc(name)}:${result}`);
  return result;
}

// ---------------------------------------------------------------- cmdlet

const SRV = 'ServerManager';

addCmdlets({
  'get-windowsfeature': {
    nice: 'Get-WindowsFeature',
    source: SRV,
    params: ['Name'],
    help: 'i ruoli e le funzionalità del server: [X] vuol dire installato. Solo su Windows Server.',
    examples: [['Get-WindowsFeature | Where-Object Installed', 'Solo i ruoli e le funzionalità installati.']],
    fn(c) {
      const s = needSrv(c, 'Get-WindowsFeature');
      const a = parseArgs(c.toks, []);
      const name = a.named.name ?? a.pos[0]?.t;
      const re = name ? new RegExp('^' + name.replace(/\*/g, '.*') + '$', 'i') : null;
      return s.features
        .filter((f) => !re || re.test(f.name))
        .map((f) => obj({ 'Display Name': `${f.sub ? '    ' : ''}[${f.installed ? 'X' : ' '}] ${f.display}`, Name: f.name, 'Install State': f.installed ? 'Installed' : 'Available', Installed: f.installed }, ['Display Name', 'Name', 'Install State']));
    },
  },
  'get-dhcpserverv4scope': {
    nice: 'Get-DhcpServerv4Scope',
    source: 'DhcpServer',
    params: ['ScopeId'],
    help: "gli ambiti DHCP: l'intervallo di indirizzi che il server presta e per quanto tempo (LeaseDuration).",
    fn(c) {
      const s = needSrv(c, 'Get-DhcpServerv4Scope');
      const a = parseArgs(c.toks, []);
      if (!s.dhcp?.length) throw new PsError('Get-DhcpServerv4Scope: Failed to get the DHCP server. Il ruolo DHCP non è installato su questo server.');
      const id = a.named.scopeid ?? a.pos[0]?.t;
      return (id ? [findScope(s, id, 'Get-DhcpServerv4Scope')] : s.dhcp).map(scopeObj);
    },
  },
  'get-dhcpserverv4scopestatistics': {
    nice: 'Get-DhcpServerv4ScopeStatistics',
    source: 'DhcpServer',
    params: ['ScopeId'],
    help: 'quanti indirizzi dell\'ambito sono liberi e quanti in uso. PercentageInUse vicino a 100 = i nuovi dispositivi restano senza indirizzo.',
    fn(c) {
      const s = needSrv(c, 'Get-DhcpServerv4ScopeStatistics');
      const a = parseArgs(c.toks, []);
      if (!s.dhcp?.length) throw new PsError('Get-DhcpServerv4ScopeStatistics: Il ruolo DHCP non è installato su questo server.');
      const id = a.named.scopeid ?? a.pos[0]?.t;
      return (id ? [findScope(s, id, 'Get-DhcpServerv4ScopeStatistics')] : s.dhcp).map((x) => {
        const used = x.leases.filter((l) => inScope(x, l.ip)).length;
        const size = scopeSize(x);
        const pct = Math.round((used / size) * 1000) / 10;
        c.o.events.push({ type: 'command', name: 'ps:dhcp-stats', args: [x.id, String(size - used), String(used), String(pct)], ok: true });
        return obj({ ScopeId: x.id, Free: size - used, InUse: used, PercentageInUse: pct, Reserved: x.leases.filter((l) => l.reserved).length, Pending: x.waiting?.length ?? 0 }, ['ScopeId', 'Free', 'InUse', 'PercentageInUse', 'Reserved', 'Pending']);
      });
    },
  },
  'get-dhcpserverv4lease': {
    nice: 'Get-DhcpServerv4Lease',
    source: 'DhcpServer',
    params: ['ScopeId', 'IPAddress'],
    help: 'gli indirizzi prestati in un ambito: a quale dispositivo (HostName, ClientId = indirizzo MAC) e fino a quando.',
    examples: [["Get-DhcpServerv4Lease -ScopeId 10.50.0.0 | Where-Object { $_.HostName -like 'Telefono*' }", 'Solo i prestiti ai telefoni.']],
    fn(c) {
      const s = needSrv(c, 'Get-DhcpServerv4Lease');
      const a = parseArgs(c.toks, []);
      const sc = findScope(s, a.named.scopeid ?? a.pos[0]?.t, 'Get-DhcpServerv4Lease');
      return sc.leases
        .filter((l) => !a.named.ipaddress || l.ip === a.named.ipaddress)
        .map((l) => obj({ IPAddress: l.ip, ScopeId: sc.id, ClientId: l.mac, HostName: l.host, AddressState: l.reserved ? 'ActiveReservation' : 'Active', LeaseExpiryTime: l.reserved ? '' : l.expiry }, ['IPAddress', 'ClientId', 'HostName', 'AddressState', 'LeaseExpiryTime']));
    },
  },
  'set-dhcpserverv4scope': {
    nice: 'Set-DhcpServerv4Scope',
    source: 'DhcpServer',
    params: ['ScopeId', 'StartRange', 'EndRange', 'LeaseDuration', 'State', 'Name'],
    help: "cambia un ambito DHCP: l'intervallo (-StartRange, -EndRange), la durata del prestito (-LeaseDuration 1.00:00:00), lo stato.",
    fn(c) {
      const s = needSrv(c, 'Set-DhcpServerv4Scope');
      const a = parseArgs(c.toks, []);
      const sc = findScope(s, a.named.scopeid ?? a.pos[0]?.t, 'Set-DhcpServerv4Scope');
      const n = a.named;
      const net = toNum(sc.id);
      const mask = toNum(sc.mask);
      for (const k of ['startrange', 'endrange'] as const) {
        const v = n[k];
        if (v === undefined) continue;
        if (!isIp(v) || ((toNum(v) & mask) >>> 0) !== net) throw new PsError(`Set-DhcpServerv4Scope: ${v} non è un indirizzo della rete ${sc.id}/${sc.mask}.`);
        if (/\.(0|255)$/.test(v)) throw new PsError(`Set-DhcpServerv4Scope: ${v} è l'indirizzo della rete o di broadcast: non si presta.`);
      }
      const start = n.startrange ?? sc.start;
      const end = n.endrange ?? sc.end;
      if (toNum(end) < toNum(start)) throw new PsError('Set-DhcpServerv4Scope: EndRange deve venire dopo StartRange.');
      // un intervallo che copre indirizzi fissi (server, stampanti) crea conflitti
      const fixed = Object.values(osOf(c.sh)?.lan?.hosts ?? {}).filter((h) => !h.internet && toNum(h.ip) >= toNum(start) && toNum(h.ip) <= toNum(end) && !sc.leases.some((l) => l.ip === h.ip));
      if (fixed.length) throw new PsError(`Set-DhcpServerv4Scope: l'intervallo ${start}-${end} comprende ${fixed[0].ip}, che è già usato da un dispositivo con indirizzo fisso. Due dispositivi con lo stesso indirizzo = conflitto.`);
      const dropped = sc.leases.filter((l) => !(toNum(l.ip) >= toNum(start) && toNum(l.ip) <= toNum(end)));
      if (dropped.length) throw new PsError(`Set-DhcpServerv4Scope: ${dropped.length} indirizzi prestati (es. ${dropped[0].ip}) resterebbero fuori dall'intervallo. Allarga l'ambito, non stringerlo.`);
      sc.start = start;
      sc.end = end;
      if (n.leaseduration !== undefined) sc.leaseHours = parseSpan(n.leaseduration);
      if (n.state) sc.state = /^inactive$/i.test(n.state) ? 'Inactive' : 'Active';
      if (n.name) sc.name = n.name;
      const served = serveWaiting(sc);
      if (served) c.o.lines.push({ text: `${served} dispositivi in attesa hanno appena ricevuto un indirizzo.`, cls: 'info' });
      s.log.push(`scope:${sc.start}-${sc.end}:${sc.leaseHours}`);
      return [];
    },
  },
  'get-dnsserverzone': {
    nice: 'Get-DnsServerZone',
    source: 'DnsServer',
    params: ['Name'],
    help: 'le zone che il server DNS gestisce: la zona diretta (nomi → indirizzi) e quella inversa (indirizzi → nomi).',
    fn(c) {
      const s = needSrv(c, 'Get-DnsServerZone');
      if (!s.dns) throw new PsError('Get-DnsServerZone: Il ruolo DNS non è installato su questo server.');
      return s.dns.zones.map((z) => obj({ ZoneName: z.name, ZoneType: 'Primary', IsAutoCreated: !!z.auto, IsDsIntegrated: z.ad, IsReverseLookupZone: z.reverse, IsSigned: false }, ['ZoneName', 'ZoneType', 'IsDsIntegrated', 'IsReverseLookupZone']));
    },
  },
  'get-dnsserverresourcerecord': {
    nice: 'Get-DnsServerResourceRecord',
    source: 'DnsServer',
    params: ['ZoneName', 'Name', 'RRType'],
    help: 'i record di una zona DNS: A (nome → indirizzo), CNAME (un nome che rimanda a un altro), SRV (dove trovare un servizio, es. il controller di dominio).',
    examples: [['Get-DnsServerResourceRecord -ZoneName dama.local -RRType A', 'Solo i record A della zona.']],
    fn(c) {
      const s = needSrv(c, 'Get-DnsServerResourceRecord');
      const a = parseArgs(c.toks, []);
      const z = zoneOf(s, a.named.zonename ?? a.pos[0]?.t, 'Get-DnsServerResourceRecord');
      const name = a.named.name;
      const type = a.named.rrtype;
      const sel = s.dns!.records.filter((r) => lc(r.zone) === lc(z.name) && (!name || lc(r.name) === lc(name)) && (!type || lc(r.type) === lc(type)));
      if (name && !sel.length) throw new PsError(`Get-DnsServerResourceRecord: Failed to get ${name} record in ${z.name} zone on SRV01 server.`);
      return sel.map((r) => obj({ HostName: r.name, RecordType: r.type, Type: recType(r), Timestamp: r.stamp ?? '0', TimeToLive: r.ttl ?? '01:00:00', RecordData: r.data }, ['HostName', 'RecordType', 'Timestamp', 'TimeToLive', 'RecordData']));
    },
  },
  'add-dnsserverresourcerecorda': {
    nice: 'Add-DnsServerResourceRecordA',
    source: 'DnsServer',
    params: ['ZoneName', 'Name', 'IPv4Address', 'CreatePtr'],
    switches: ['CreatePtr'],
    help: 'aggiunge un record A: il nome -Name nella zona -ZoneName risponde con l\'indirizzo -IPv4Address.',
    fn(c) {
      const s = needSrv(c, 'Add-DnsServerResourceRecordA');
      const a = parseArgs(c.toks, ['createptr']);
      const z = zoneOf(s, a.named.zonename, 'Add-DnsServerResourceRecordA');
      const name = a.named.name;
      const ip = a.named.ipv4address;
      if (!name || !ip) throw new PsError('Add-DnsServerResourceRecordA: servono -Name e -IPv4Address, es. -Name stampante -IPv4Address 10.50.0.31');
      if (!isIp(ip)) throw new PsError(`Add-DnsServerResourceRecordA: '${ip}' non è un indirizzo IPv4.`);
      const recs = s.dns!.records;
      if (recs.some((r) => lc(r.zone) === lc(z.name) && lc(r.name) === lc(name) && r.type === 'CNAME'))
        throw new PsError(`Add-DnsServerResourceRecordA: Failed to create resource record ${name} in ${z.name} zone: a CNAME record with the same name already exists.`);
      if (recs.some((r) => lc(r.zone) === lc(z.name) && lc(r.name) === lc(name) && r.type === 'A' && r.data === ip))
        throw new PsError(`Add-DnsServerResourceRecordA: Failed to create resource record ${name} in ${z.name} zone: the record already exists.`);
      const twin = recs.find((r) => lc(r.zone) === lc(z.name) && lc(r.name) === lc(name) && r.type === 'A');
      recs.push({ zone: z.name, name: lc(name), type: 'A', data: ip });
      if (twin) c.o.lines.push({ text: `Attenzione: ${name} ha adesso due record A (${twin.data} e ${ip}). Il DNS li darà a turno: metà delle volte risponderà con quello vecchio. Togli quello sbagliato con Remove-DnsServerResourceRecord.`, cls: 'info' });
      syncHost(c.sh, s, z.name, name);
      s.log.push(`dns-add:${lc(name)}:A:${ip}`);
      return [];
    },
  },
  'add-dnsserverresourcerecordcname': {
    nice: 'Add-DnsServerResourceRecordCName',
    source: 'DnsServer',
    params: ['ZoneName', 'Name', 'HostNameAlias'],
    help: 'aggiunge un CNAME: il nome -Name è un altro nome (alias) per -HostNameAlias. Se il server cambia indirizzo, l\'alias lo segue da solo.',
    fn(c) {
      const s = needSrv(c, 'Add-DnsServerResourceRecordCName');
      const a = parseArgs(c.toks, []);
      const z = zoneOf(s, a.named.zonename, 'Add-DnsServerResourceRecordCName');
      const name = a.named.name;
      const target = a.named.hostnamealias;
      if (!name || !target) throw new PsError('Add-DnsServerResourceRecordCName: servono -Name e -HostNameAlias, es. -Name gestionale -HostNameAlias srv02.dama.local');
      if (s.dns!.records.some((r) => lc(r.zone) === lc(z.name) && lc(r.name) === lc(name)))
        throw new PsError(`Add-DnsServerResourceRecordCName: Failed to create resource record ${name} in ${z.name} zone: a record with the same name already exists.`);
      s.dns!.records.push({ zone: z.name, name: lc(name), type: 'CNAME', data: lc(target).replace(/\.?$/, '.') });
      syncHost(c.sh, s, z.name, name);
      s.log.push(`dns-add:${lc(name)}:CNAME:${lc(target).replace(/\.$/, '')}`);
      return [];
    },
  },
  'remove-dnsserverresourcerecord': {
    nice: 'Remove-DnsServerResourceRecord',
    source: 'DnsServer',
    params: ['ZoneName', 'Name', 'RRType', 'RecordData', 'Force'],
    switches: ['Force'],
    help: 'toglie un record dalla zona: -ZoneName, -RRType (A, CNAME...), -Name e, se ce ne sono più di uno, -RecordData. -Force salta la conferma.',
    fn(c) {
      const s = needSrv(c, 'Remove-DnsServerResourceRecord');
      const a = parseArgs(c.toks, ['force']);
      const z = zoneOf(s, a.named.zonename, 'Remove-DnsServerResourceRecord');
      const { name, rrtype, recorddata } = a.named;
      if (!name || !rrtype) throw new PsError('Remove-DnsServerResourceRecord: servono -RRType e -Name, es. -RRType A -Name stampante');
      const sel = s.dns!.records.filter((r) => lc(r.zone) === lc(z.name) && lc(r.name) === lc(name) && lc(r.type) === lc(rrtype) && (!recorddata || lc(r.data).replace(/\.$/, '') === lc(recorddata).replace(/\.$/, '')));
      if (!sel.length) throw new PsError(`Remove-DnsServerResourceRecord: Failed to get ${name} record in ${z.name} zone on SRV01 server.`);
      if (sel.some((r) => r.type === 'SRV' || r.type === 'SOA' || r.type === 'NS'))
        throw new PsError('Remove-DnsServerResourceRecord: i record SRV, NS e SOA li gestisce Active Directory: toglierli a mano rompe gli accessi al dominio.');
      if (!a.switches.has('force')) {
        c.o.lines.push({ text: `Confirm: Removing DNS resource record ${name} of type ${rrtype.toUpperCase()} from zone ${z.name}. Do you want to continue?`, cls: 'dim' });
        c.o.lines.push({ text: 'Nel gioco la conferma si dà aggiungendo -Force al comando.', cls: 'info' });
        return [];
      }
      s.dns!.records = s.dns!.records.filter((r) => !sel.includes(r));
      syncHost(c.sh, s, z.name, name);
      s.log.push(`dns-del:${lc(name)}:${rrtype.toUpperCase()}:${sel.map((r) => r.data).join(',')}`);
      return [];
    },
  },
  'get-executionpolicy': {
    nice: 'Get-ExecutionPolicy',
    source: 'Microsoft.PowerShell.Security',
    params: ['Scope', 'List'],
    switches: ['List'],
    help: 'i criteri di esecuzione: se PowerShell lancia gli script .ps1. -List li mostra per ambito; vince il primo definito dall\'alto.',
    fn(c) {
      const s = srvOrDefault(c.sh);
      if (!s) return ['Restricted'];
      const a = parseArgs(c.toks, ['list']);
      if (a.switches.has('list'))
        return [...['MachinePolicy', 'UserPolicy'].map((x) => obj({ Scope: x, ExecutionPolicy: 'Undefined' }, ['Scope', 'ExecutionPolicy'])), ...SCOPES.map((x) => obj({ Scope: x, ExecutionPolicy: s.policy[x] ?? 'Undefined' }, ['Scope', 'ExecutionPolicy']))];
      if (a.named.scope) {
        const sc = SCOPES.find((x) => lc(x) === lc(a.named.scope!));
        if (!sc) throw new PsError(`Get-ExecutionPolicy: Cannot bind parameter 'Scope'. Usa Process, CurrentUser o LocalMachine.`);
        return [s.policy[sc] ?? 'Undefined'];
      }
      return [policyOf(s)];
    },
  },
  'set-executionpolicy': {
    nice: 'Set-ExecutionPolicy',
    source: 'Microsoft.PowerShell.Security',
    params: ['ExecutionPolicy', 'Scope', 'Force'],
    switches: ['Force'],
    help: 'cambia i criteri di esecuzione. RemoteSigned (gli script scaricati devono essere firmati) è il giusto mezzo; Unrestricted e Bypass tolgono la protezione.',
    fn(c) {
      const s = srvOrDefault(c.sh);
      if (!s) throw new PsError('Set-ExecutionPolicy: questo cmdlet esiste solo su Windows.');
      const a = parseArgs(c.toks, ['force']);
      const p = a.named.executionpolicy ?? a.pos[0]?.t;
      const pol = POLICIES.find((x) => lc(x) === lc(p ?? ''));
      if (!pol) throw new PsError(`Set-ExecutionPolicy: Cannot bind parameter 'ExecutionPolicy'. Valori possibili: ${POLICIES.join(', ')}.`);
      const sc = SCOPES.find((x) => lc(x) === lc(a.named.scope ?? 'LocalMachine'));
      if (!sc) throw new PsError('Set-ExecutionPolicy: -Scope vuole Process, CurrentUser o LocalMachine.');
      if (pol === 'Undefined') delete s.policy[sc as 'Process'];
      else s.policy[sc] = pol;
      if (sc === 'LocalMachine' && pol === 'Undefined') s.policy.LocalMachine = DEFAULT_POLICY(c.sh);
      if (pol === 'Unrestricted' || pol === 'Bypass') c.o.lines.push({ text: `Attenzione: con ${pol} qualsiasi script parte, anche uno scaricato da chissà dove. Si usa solo per una prova, con -Scope Process, che vale fino alla chiusura della console.`, cls: 'info' });
      s.log.push(`policy:${sc}:${pol}`);
      return [];
    },
  },
  'unblock-file': {
    nice: 'Unblock-File',
    source: 'Microsoft.PowerShell.Utility',
    params: ['Path'],
    help: 'toglie a un file il segno "scaricato da Internet" (Mark of the Web). Si fa solo dopo averlo letto e aver deciso che ci si fida.',
    fn(c) {
      const s = srvOrDefault(c.sh);
      if (!s) throw new PsError('Unblock-File: questo cmdlet esiste solo su Windows.');
      const a = parseArgs(c.toks, []);
      const p = a.named.path ?? a.pos[0]?.t;
      if (!p) throw new PsError('Unblock-File: manca il file, es. Unblock-File .\\backup.ps1');
      const abs = winAbs(c.sh, p);
      if (!c.sh.fs.get(abs)) throw new PsError(`Unblock-File: Cannot find path '${psPath(c.sh, abs)}' because it does not exist.`);
      s.downloaded = s.downloaded.filter((x) => x !== abs);
      s.log.push(`unblock:${psPath(c.sh, abs)}`);
      return [];
    },
  },
  'get-scheduledtaskinfo': {
    nice: 'Get-ScheduledTaskInfo',
    source: 'ScheduledTasks',
    params: ['TaskName'],
    help: "quando un'attività pianificata è partita l'ultima volta, con che risultato (LastTaskResult 0 = tutto bene) e quando ripartirà.",
    fn(c) {
      const w = (c.sh.system as WinSystem | null)?.win;
      const s = srvOrDefault(c.sh);
      if (!w || !s) throw new PsError('Get-ScheduledTaskInfo: questo cmdlet esiste solo su Windows.');
      const a = parseArgs(c.toks, []);
      const name = a.named.taskname ?? a.pos[0]?.t ?? (c.input[0] && typeof c.input[0] !== 'string' ? String(c.input[0].TaskName ?? '') : '');
      const t = w.tasks.find((x) => lc(x.TaskName) === lc(name));
      if (!t) throw new PsError(`Get-ScheduledTaskInfo: No MSFT_ScheduledTask objects found with property 'TaskName' equal to '${name}'.`);
      const inf = s.taskInfo?.[lc(t.TaskName)] ?? { last: '16/12/2045 03:00:00', result: 0, next: '17/12/2045 03:00:00' };
      c.o.events.push({ type: 'command', name: 'ps:taskinfo', args: [t.TaskName, String(inf.result)], ok: true });
      return [obj({ LastRunTime: inf.last, LastTaskResult: inf.result, NextRunTime: inf.next, NumberOfMissedRuns: 0, TaskName: t.TaskName, TaskPath: t.TaskPath }, ['LastRunTime', 'LastTaskResult', 'NextRunTime', 'NumberOfMissedRuns', 'TaskName'], { list: true })];
    },
  },
  'start-scheduledtask': {
    nice: 'Start-ScheduledTask',
    source: 'ScheduledTasks',
    params: ['TaskName'],
    help: "lancia subito un'attività pianificata, per provarla senza aspettare l'orario.",
    fn(c) {
      const w = (c.sh.system as WinSystem | null)?.win;
      const s = srvOrDefault(c.sh);
      if (!w || !s) throw new PsError('Start-ScheduledTask: questo cmdlet esiste solo su Windows.');
      const a = parseArgs(c.toks, []);
      const name = a.named.taskname ?? a.pos[0]?.t ?? '';
      const t = w.tasks.find((x) => lc(x.TaskName) === lc(name));
      if (!t) throw new PsError(`Start-ScheduledTask: The system cannot find the file specified. (${name})`);
      runTask(c.sh, s, t.TaskName);
      return [];
    },
  },
  'get-mpcomputerstatus': {
    nice: 'Get-MpComputerStatus',
    source: 'Defender',
    help: "lo stato di Microsoft Defender: protezione in tempo reale, età delle firme, ultima scansione.",
    fn(c) {
      const d = needDef(c, 'Get-MpComputerStatus');
      c.o.events.push({ type: 'command', name: 'ps:mpstatus', args: [String(d.realtime), String(d.sigAge)], ok: true });
      return [
        obj(
          {
            AMServiceEnabled: true,
            AntivirusEnabled: true,
            RealTimeProtectionEnabled: d.realtime,
            BehaviorMonitorEnabled: d.realtime,
            AntivirusSignatureVersion: d.sigVersion,
            AntivirusSignatureAge: d.sigAge,
            QuickScanEndTime: d.lastQuick,
            IsTamperProtected: false,
          },
          undefined,
          { list: true },
        ),
      ];
    },
  },
  'set-mppreference': {
    nice: 'Set-MpPreference',
    source: 'Defender',
    params: ['DisableRealtimeMonitoring', 'ExclusionPath'],
    help: 'cambia le impostazioni di Defender: -DisableRealtimeMonitoring $false riaccende la protezione in tempo reale.',
    fn(c) {
      const d = needDef(c, 'Set-MpPreference');
      const a = parseArgs(c.toks, []);
      const v = a.named.disablerealtimemonitoring;
      if (v !== undefined) {
        if (!/^\$(true|false)$/i.test(v)) throw new PsError('Set-MpPreference: -DisableRealtimeMonitoring vuole $true o $false.');
        d.realtime = /false/i.test(v);
        if (!d.realtime) c.o.lines.push({ text: 'Attenzione: hai spento la protezione in tempo reale. Un malware adesso entra senza che nessuno lo fermi.', cls: 'info' });
        srvOrDefault(c.sh)?.log.push(`realtime:${d.realtime}`);
      }
      if (a.named.exclusionpath) (d.exclusions ??= []).push(a.named.exclusionpath);
      return [];
    },
  },
  'get-mppreference': {
    nice: 'Get-MpPreference',
    source: 'Defender',
    help: 'le impostazioni di Defender, comprese le esclusioni (ExclusionPath): le cartelle che l\'antivirus non controlla.',
    fn(c) {
      const d = needDef(c, 'Get-MpPreference');
      c.o.events.push({ type: 'command', name: 'ps:mppref', args: [...(d.exclusions ?? [])], ok: true });
      return [obj({ DisableRealtimeMonitoring: !d.realtime, ExclusionPath: (d.exclusions ?? []).join(', ') || '{}', ExclusionProcess: '{}', SignatureUpdateInterval: 8, ScanScheduleQuickScanTime: '03:00:00' }, undefined, { list: true })];
    },
  },
  'add-mppreference': {
    nice: 'Add-MpPreference',
    source: 'Defender',
    params: ['ExclusionPath'],
    help: 'aggiunge un\'esclusione a Defender. Ogni esclusione è un buco: un malware nascosto lì non viene visto.',
    fn(c) {
      const d = needDef(c, 'Add-MpPreference');
      const p = parseArgs(c.toks, []).named.exclusionpath;
      if (!p) throw new PsError('Add-MpPreference: manca -ExclusionPath.');
      (d.exclusions ??= []).push(p);
      return [];
    },
  },
  'remove-mppreference': {
    nice: 'Remove-MpPreference',
    source: 'Defender',
    params: ['ExclusionPath'],
    help: "toglie un'esclusione da Defender: da adesso anche quella cartella viene controllata.",
    fn(c) {
      const d = needDef(c, 'Remove-MpPreference');
      const p = parseArgs(c.toks, []).named.exclusionpath;
      if (!p) throw new PsError('Remove-MpPreference: manca -ExclusionPath, es. -ExclusionPath C:\\ProgramData\\cartella');
      const before = (d.exclusions ?? []).length;
      d.exclusions = (d.exclusions ?? []).filter((x) => lc(x).replace(/\\$/, '') !== lc(p).replace(/\\$/, ''));
      if (d.exclusions.length === before) throw new PsError(`Remove-MpPreference: '${p}' non è tra le esclusioni. Controlla con Get-MpPreference.`);
      srvOrDefault(c.sh)?.log.push(`unexclude:${lc(p)}`);
      return [];
    },
  },
  'update-mpsignature': {
    nice: 'Update-MpSignature',
    source: 'Defender',
    help: 'scarica le firme nuove di Defender: senza, l\'antivirus non riconosce i malware degli ultimi giorni.',
    fn(c) {
      const d = needDef(c, 'Update-MpSignature');
      d.sigAge = 0;
      d.sigVersion = '1.421.1187.0';
      srvOrDefault(c.sh)?.log.push('sigupdate');
      return [];
    },
  },
  'start-mpscan': {
    nice: 'Start-MpScan',
    source: 'Defender',
    params: ['ScanType'],
    help: 'avvia una scansione di Defender: -ScanType QuickScan (i posti dove si nascondono i malware) o FullScan (tutto il disco).',
    fn(c) {
      const d = needDef(c, 'Start-MpScan');
      const a = parseArgs(c.toks, []);
      const t = a.named.scantype ?? 'QuickScan';
      if (!/^(quickscan|fullscan|customscan)$/i.test(t)) throw new PsError('Start-MpScan: -ScanType vuole QuickScan, FullScan o CustomScan.');
      if (!d.realtime) c.o.lines.push({ text: 'La scansione gira, ma con la protezione in tempo reale spenta il prossimo file infetto entra lo stesso.', cls: 'info' });
      const old = d.sigAge > 3;
      let found = 0;
      const excluded = (p: string) => (d.exclusions ?? []).some((x) => lc(p).startsWith(lc(x).replace(/\\?$/, '\\')) || lc(p) === lc(x));
      for (const th of d.threats)
        if (!th.removed && !old && !excluded(th.path)) {
          th.found = true;
          found++;
        }
      d.lastQuick = '16/12/2045 10:31:02';
      const hidden = d.threats.some((t) => !t.removed && excluded(t.path));
      c.o.lines.push({ text: `Scansione completata. ${found ? `Minacce trovate: ${found}. Get-MpThreat le elenca.` : old ? 'Nessuna minaccia trovata (ma con firme vecchie di giorni, "nessuna" vuol dire poco).' : 'Nessuna minaccia trovata.'}`, cls: found ? undefined : 'dim' });
      if (hidden && !found) c.o.lines.push({ text: 'Le cartelle escluse (Get-MpPreference, ExclusionPath) non vengono controllate.', cls: 'dim' });
      srvOrDefault(c.sh)?.log.push(`scan:${found}${old ? ':old' : ''}`);
      return [];
    },
  },
  'get-mpthreat': {
    nice: 'Get-MpThreat',
    source: 'Defender',
    help: 'le minacce che Defender ha trovato, con il nome, la gravità e il file.',
    fn(c) {
      const d = needDef(c, 'Get-MpThreat');
      return d.threats.filter((t) => t.found && !t.removed).map((t) => obj({ ThreatID: t.id, ThreatName: t.name, SeverityID: { Low: 1, Moderate: 2, High: 4, Severe: 5 }[t.severity], IsActive: true, Resources: `file:_${t.path}` }, ['ThreatID', 'ThreatName', 'SeverityID', 'IsActive', 'Resources'], { list: true }));
    },
  },
  'remove-mpthreat': {
    nice: 'Remove-MpThreat',
    source: 'Defender',
    help: 'rimuove (mette in quarantena) le minacce trovate da Defender.',
    fn(c) {
      const d = needDef(c, 'Remove-MpThreat');
      const left = d.threats.filter((t) => t.found && !t.removed);
      if (!left.length) throw new PsError('Remove-MpThreat: nessuna minaccia attiva da rimuovere. Prima Start-MpScan, poi Get-MpThreat.');
      for (const t of left) t.removed = true;
      srvOrDefault(c.sh)?.log.push(`threat-removed:${left.map((t) => t.name).join(',')}`);
      return [];
    },
  },
  'get-lapsadpassword': {
    nice: 'Get-LapsADPassword',
    source: 'LAPS',
    params: ['Identity', 'AsPlainText'],
    switches: ['AsPlainText'],
    help: "la password dell'amministratore locale di un PC, diversa per ogni PC e cambiata da sola (LAPS). -AsPlainText la mostra in chiaro.",
    fn(c) {
      const s = needSrv(c, 'Get-LapsADPassword');
      const a = parseArgs(c.toks, ['asplaintext']);
      const id = (a.named.identity ?? a.pos[0]?.t ?? '').toUpperCase();
      if (!id) throw new PsError('Get-LapsADPassword: manca il PC, es. Get-LapsADPassword -Identity PC-DAMA-04 -AsPlainText');
      const l = s.laps?.[id];
      const ad = osOf(c.sh)?.ad;
      const comp = ad?.computers.find((x) => x.name.toUpperCase() === id);
      if (!comp) throw new PsError(`Get-LapsADPassword: Failed to find a computer object named '${id}'.`);
      if (!l) throw new PsError(`Get-LapsADPassword: il PC ${id} non ha ancora una password LAPS: i criteri LAPS non gli sono arrivati.`);
      c.o.events.push({ type: 'command', name: 'ps:laps', args: [id, a.switches.has('asplaintext') ? 'plain' : 'secure'], ok: true });
      s.log.push(`laps:${id}`);
      return [obj({ ComputerName: id, DistinguishedName: `CN=${id},${comp.ou}`, Account: 'Administrator', Password: a.switches.has('asplaintext') ? l.pwd : 'System.Security.SecureString', PasswordUpdateTime: l.set, ExpirationTimestamp: l.exp, Source: 'EncryptedPassword' }, undefined, { list: true })];
    },
  },
  'invoke-command': {
    nice: 'Invoke-Command',
    aliases: ['icm'],
    source: 'Microsoft.PowerShell.Core',
    params: ['ComputerName', 'ScriptBlock'],
    help: "esegue i comandi tra graffe su un altro PC (WinRM) e ti riporta il risultato, senza alzarti dalla sedia.",
    examples: [['Invoke-Command -ComputerName PC-DAMA-04 -ScriptBlock { Get-Service Spooler }', 'Lo stato della coda di stampa su un altro PC.']],
    fn(c) {
      const s = srvOrDefault(c.sh);
      const a = parseArgs(c.toks, []);
      const block = c.toks.find((t) => t.k === 'block');
      const names = (a.named.computername ?? '').split(',').map((x) => x.trim().toUpperCase()).filter(Boolean);
      if (!names.length) throw new PsError('Invoke-Command: manca -ComputerName, es. Invoke-Command -ComputerName PC-DAMA-04 -ScriptBlock { Get-Service Spooler }');
      if (!block) throw new PsError('Invoke-Command: scrivi i comandi da eseguire tra graffe dopo -ScriptBlock.');
      const res: Item[] = [];
      for (const n of names) {
        const sys = s?.remotes?.[n];
        if (!sys) {
          c.o.lines.push({ text: `[${n}] Connecting to remote server ${n} failed with the following error message: WinRM cannot complete the operation. Verify that the specified computer name is valid, that the computer is accessible over the network.`, cls: 'err' });
          continue;
        }
        c.sh.connect(sys, sys.users[0]);
        try {
          for (const stmt of block.t.split(/;|\n/).map((x) => x.trim()).filter(Boolean))
            for (const it of pipeline(c.sh, stmt, c.o)) res.push(typeof it === 'string' ? it : obj({ ...(it as Record<string, Val>), PSComputerName: n }, [...Object.keys(it).slice(0, 4), "PSComputerName"]));
        } catch (e) {
          if (!(e instanceof PsError)) throw e;
          c.o.lines.push({ text: `[${n}] ${e.message}`, cls: 'err' });
        } finally {
          c.sh.disconnect();
        }
        s!.log.push(`remote:${n}:${block.t.trim()}`);
        c.o.events.push({ type: 'command', name: 'ps:remote', args: [n, block.t.trim()], ok: true });
      }
      return res;
    },
  },
});
