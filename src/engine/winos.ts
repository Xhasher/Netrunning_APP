// Windows dal lato del tecnico: il prompt dei comandi classico (cmd.exe), i programmi di sistema
// che si lanciano da qualsiasi console (ipconfig, systeminfo, tasklist...) e le finestre più usate
// (Gestione attività, Informazioni di sistema...) mostrate come testo.
//
// L'output imita Windows in italiano. Le tabelle sono più strette di quelle vere, per stare sullo
// schermo di un telefono: la lezione lo dice quando conta.

import { WIN_PCS, WINHOOKS, psPath, winAbs, type Out, type WinSystem } from './pwsh';
import { COMMANDS, Shell } from './shell';
import { Vfs, basename, dirname, type VNode } from './vfs';
import { activeAdapter, isApipa, isIp, nameOf, reach, release, renew, resolve, route, sharesAt, workingDns, type LanInfo } from './winnet';
import type { WinDevice, WinHealth } from './winfix';
import './winfix';
import type { WinMaint } from './winmaint';
import './winmaint';
import { installAd, type AdState } from './winad';
import type { Defender, SrvState } from './winsrv';
import type { DeskState } from './windesk';
import './winsrv';
import './windesk';
import { RIGHTS, aceText, aclOf, grant, removeWho, resolveWho, sharesOf, shortWho, stopInheritance, type Right } from './winacl';

// ---------------------------------------------------------------- dati del PC

export interface WinAdapter {
  /** nome della connessione, es. "Ethernet" o "Wi-Fi" */
  name: string;
  kind: 'Ethernet' | 'LAN wireless';
  desc: string;
  mac: string;
  connected: boolean;
  dhcp: boolean;
  ipv4?: string;
  mask?: string;
  gw?: string;
  dns: string[];
  dhcpServer?: string;
  /** suffisso DNS assegnato dalla rete, es. "studio.local" */
  suffix?: string;
  /** server DNS scritti a mano: il DHCP non li cambia */
  dnsManual?: boolean;
}

export interface WinStartup {
  Name: string;
  Publisher: string;
  Status: 'Abilitato' | 'Disabilitato';
  Impact: 'Alto' | 'Medio' | 'Basso' | 'Non misurato';
  /** dove sta nel Registro (chiave Run) e cosa lancia: vedi reg query */
  Key?: 'HKCU' | 'HKLM';
  /** il nome del valore nella chiave Run, se diverso dal nome visibile */
  Value?: string;
  Command?: string;
}

export interface WinOs {
  edition: string;
  version: string;
  build: string;
  /** "64 bit" */
  arch: string;
  manufacturer: string;
  model: string;
  cpu: string;
  ramMb: number;
  ramFreeMb: number;
  bios: string;
  installed: string;
  /** ultimo avvio, come lo mostra systeminfo */
  boot: string;
  /** giorni dall'ultimo riavvio vero (con "Arresta" e l'avvio rapido non si azzera) */
  uptimeDays: number;
  /** 'WORKGROUP' o il nome del dominio */
  domain: string;
  owner: string;
  hotfixes: string[];
  adapters: WinAdapter[];
  disk: { totalGb: number; freeGb: number; label: string; serial: string };
  startup: WinStartup[];
  apps?: { Name: string; Publisher: string; Version: string; SizeMb: number }[];
  devices?: WinDevice[];
  /** salute di Windows: file di sistema, disco, avvio, punti di ripristino (vedi winfix.ts) */
  health?: WinHealth;
  /** manutenzione: aggiornamenti, firmware e TPM, app, volumi, BitLocker, backup (vedi winmaint.ts) */
  maint?: WinMaint;
  /** il dominio Active Directory visto da questo PC (vedi winad.ts) */
  ad?: AdState;
  /** Windows Server: ruoli, DHCP, DNS, criteri di esecuzione, attività, LAPS (vedi winsrv.ts) */
  srv?: SrvState;
  /** Microsoft Defender (vedi winsrv.ts); se manca, un Defender sano */
  defender?: Defender;
  /** il gestionale dei ticket dell'help desk (vedi windesk.ts) */
  desk?: DeskState;
  /** nomi che il DNS risolve, e gli host che rispondono al ping (con i millisecondi) */
  dnsNames?: Record<string, string>;
  replies?: Record<string, number>;
  /** la rete intorno al PC: host, DNS, DHCP, unità di rete, stampanti, firewall (vedi winnet.ts) */
  lan?: LanInfo;
}

const osOf = (sh: Shell): WinOs | null => ((sh.system as WinSystem | null)?.os as WinOs | undefined) ?? null;
const sysOf = (sh: Shell) => sh.system as WinSystem | null;

export interface PcSpec {
  hostname: string;
  user: string;
  os: WinOs;
  /** file da aggiungere, con percorsi alla Windows relativi a C:\ (es. "Users\\marta\\Desktop\\nota.txt") */
  files?: Record<string, string>;
  processes?: WinSystem['win']['processes'];
  services?: WinSystem['win']['services'];
  users?: WinSystem['win']['users'];
  groups?: WinSystem['win']['groups'];
  events?: WinSystem['win']['events'];
  acls?: WinSystem['win']['acls'];
  shares?: WinSystem['win']['shares'];
}

/** I processi che ci sono su ogni Windows. Load = percentuale di CPU in questo momento. */
export function baseProcesses(): WinSystem['win']['processes'] {
  const p = (Name: string, Id: number, CPU: number, WS: number, Path: string, Parent: string, Load = 0) => ({ Name, Id, CPU, WS, Path, Parent, CommandLine: Path, Company: 'Microsoft Corporation', Load });
  return [
    p('System', 4, 210.3, 1, '', '', 0.4),
    p('Registry', 120, 4.1, 48, '', 'System'),
    p('smss', 388, 0.1, 1, 'C:\\Windows\\System32\\smss.exe', 'System'),
    p('csrss', 512, 3.2, 6, 'C:\\Windows\\System32\\csrss.exe', 'smss'),
    p('wininit', 600, 0.2, 7, 'C:\\Windows\\System32\\wininit.exe', 'smss'),
    p('services', 640, 8.9, 11, 'C:\\Windows\\System32\\services.exe', 'wininit'),
    p('lsass', 652, 15.7, 24, 'C:\\Windows\\System32\\lsass.exe', 'wininit', 0.1),
    p('svchost', 788, 22.1, 31, 'C:\\Windows\\System32\\svchost.exe', 'services', 0.3),
    p('svchost', 1044, 9.4, 18, 'C:\\Windows\\System32\\svchost.exe', 'services', 0.2),
    p('MsMpEng', 2210, 64.3, 210, 'C:\\ProgramData\\Microsoft\\Windows Defender\\MsMpEng.exe', 'services', 0.8),
    p('explorer', 3120, 41.0, 120, 'C:\\Windows\\explorer.exe', 'userinit', 0.5),
  ];
}

export function baseServices(): WinSystem['win']['services'] {
  return [
    { Name: 'WinDefend', DisplayName: 'Microsoft Defender Antivirus Service', Status: 'Running', StartType: 'Automatic' },
    { Name: 'wuauserv', DisplayName: 'Windows Update', Status: 'Running', StartType: 'Manual' },
    { Name: 'Spooler', DisplayName: 'Print Spooler', Status: 'Running', StartType: 'Automatic' },
    { Name: 'Dnscache', DisplayName: 'DNS Client', Status: 'Running', StartType: 'Automatic' },
    { Name: 'Dhcp', DisplayName: 'DHCP Client', Status: 'Running', StartType: 'Automatic' },
    { Name: 'EventLog', DisplayName: 'Windows Event Log', Status: 'Running', StartType: 'Automatic' },
    { Name: 'BITS', DisplayName: 'Background Intelligent Transfer Service', Status: 'Running', StartType: 'Manual' },
    { Name: 'W32Time', DisplayName: 'Windows Time', Status: 'Running', StartType: 'Manual' },
  ];
}

/** Costruisce un PC Windows con le cartelle di sistema e quelle dell'utente. */
export function makePc(spec: PcSpec): WinSystem {
  const fs = new Vfs();
  const sys = { owner: 'SYSTEM', group: 'SYSTEM' };
  const u = { owner: spec.user, group: spec.user };
  for (const d of ['/Windows/System32/drivers/etc', '/Windows/Temp', '/Program Files/Common Files', '/Program Files (x86)', '/ProgramData', '/Users/Public/Desktop', '/Users/Public/Documents'])
    fs.mkdirp(d, sys);
  fs.writeFile('/Windows/System32/drivers/etc/hosts', '# Copyright (c) 1993-2009 Microsoft Corp.\n#\n# File HOSTS usato da Microsoft TCP/IP per Windows.\n#\n# 127.0.0.1       localhost\n', sys);
  for (const d of ['Desktop', 'Documents', 'Downloads', 'Pictures', 'Music', 'Videos', 'AppData/Local/Temp', 'AppData/Roaming']) fs.mkdirp(`/Users/${spec.user}/${d}`, u);
  for (const [p, text] of Object.entries(spec.files ?? {})) fs.writeFile('/' + p.replace(/\\/g, '/').replace(/^\/+/, ''), text, p.toLowerCase().startsWith(`users\\${spec.user.toLowerCase()}`) ? u : sys);
  return {
    hostname: spec.hostname,
    fs,
    users: [spec.user],
    homeBase: '/Users',
    local: true,
    os: spec.os,
    win: {
      processes: spec.processes ?? baseProcesses(),
      services: spec.services ?? baseServices(),
      tasks: [],
      conns: [],
      users: spec.users ?? [
        { Name: 'Administrator', Enabled: false, LastLogon: '', Description: 'Account predefinito per l\'amministrazione del computer' },
        { Name: 'Guest', Enabled: false, LastLogon: '', Description: 'Account predefinito per l\'accesso guest al computer' },
        { Name: spec.user, Enabled: true, LastLogon: spec.os.boot, Description: '' },
      ],
      groups: spec.groups ?? {
        Administrators: [
          { ObjectClass: 'User', Name: `${spec.hostname}\\Administrator`, PrincipalSource: 'Local' },
          { ObjectClass: 'User', Name: `${spec.hostname}\\${spec.user}`, PrincipalSource: 'Local' },
        ],
        Users: [{ ObjectClass: 'Group', Name: 'NT AUTHORITY\\Authenticated Users', PrincipalSource: 'Unknown' }],
      },
      events: spec.events ?? [],
      acls: spec.acls ? JSON.parse(JSON.stringify(spec.acls)) : undefined,
      shares: spec.shares ? JSON.parse(JSON.stringify(spec.shares)) : undefined,
    },
  };
}

/** Registra un PC tra quelli raggiungibili dalle missioni (e da Enter-PSSession). */
export function registerPc(spec: () => PcSpec): void {
  const name = spec().hostname.toUpperCase();
  // due clienti con lo stesso nome di PC si sovrascriverebbero in silenzio
  if (WIN_PCS[name]) throw new Error(`PC già registrato: ${name}`);
  WIN_PCS[name] = () => makePc(spec());
}

// ---------------------------------------------------------------- utilità

const ev = (o: Out, name: string, args: string[], ok = true): void => void o.events.push({ type: 'command', name: `win:${name}`, args, ok });
const out = (o: Out, text = ''): void => void o.lines.push({ text });
const err = (o: Out, text: string): void => void o.lines.push({ text, cls: 'err' });
const info = (o: Out, text: string): void => void o.lines.push({ text, cls: 'info' });

/** Numeri all'italiana: 8.192 */
const it = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Riga "Etichetta . . . . : valore" come in ipconfig. */
const dots = (label: string, value: string, w = 34) => {
  let s = '   ' + label;
  if (s.length < w) s += ' ' + '. '.repeat(Math.ceil((w - s.length - 1) / 2)).slice(0, w - s.length - 1);
  return `${s}: ${value}`;
};

/** Riga "Etichetta:      valore" come in systeminfo. */
const col = (label: string, value: string, w = 28) => `${(label + ':').padEnd(w)}${value}`;

const procName = (n: string) => (/\.exe$/i.test(n) || n === 'System' || n === 'Registry' || n === 'System Idle Process' ? n : `${n}.exe`);

function tokens(line: string): string[] {
  const t: string[] = [];
  const re = /"([^"]*)"|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) t.push(m[1] ?? m[2]);
  return t;
}

// ---------------------------------------------------------------- programmi di Windows

const EXE = WINHOOKS.exe;

EXE.hostname = (sh, _a, o) => {
  out(o, sh.host);
  ev(o, 'hostname', []);
};

EXE.whoami = (sh, a, o) => {
  const who = `${sh.host.toLowerCase()}\\${sh.user.toLowerCase()}`;
  if (a.some((x) => /^\/groups$/i.test(x))) {
    const adm = (sysOf(sh)?.win.groups.Administrators ?? []).some((m) => m.Name.toLowerCase() === `${sh.host}\\${sh.user}`.toLowerCase());
    out(o, 'INFORMAZIONI GRUPPO');
    out(o, '-------------------');
    out(o, 'Everyone');
    out(o, 'BUILTIN\\Users');
    if (adm) out(o, 'BUILTIN\\Administrators   (attivo solo da un prompt "Esegui come amministratore")');
    out(o, 'NT AUTHORITY\\INTERACTIVE');
    out(o, 'NT AUTHORITY\\Authenticated Users');
  } else out(o, who);
  ev(o, 'whoami', a);
};

EXE.ver = (sh, _a, o) => {
  const os = osOf(sh);
  out(o, '');
  out(o, `Microsoft Windows [Versione 10.0.${os?.build ?? '22631.4460'}]`);
  ev(o, 'ver', []);
};

EXE.systeminfo = (sh, a, o) => {
  const os = osOf(sh);
  if (!os) return err(o, 'ERRORE: impossibile leggere le informazioni di sistema.');
  const lines = [
    col('Nome host', sh.host),
    col('Nome SO', `Microsoft ${os.edition}`),
    col('Versione SO', `10.0.${os.build.split('.')[0]} N/D build ${os.build.split('.')[0]}`),
    col('Produttore SO', 'Microsoft Corporation'),
    col('Configurazione SO', os.domain === 'WORKGROUP' ? 'Workstation autonoma' : 'Workstation membro'),
    col('Proprietario registrato', os.owner),
    col('Data installazione', os.installed),
    col('Tempo di avvio sistema', os.boot),
    col('Produttore sistema', os.manufacturer),
    col('Modello sistema', os.model),
    col('Tipo sistema', 'x64-based PC'),
    col('Processore(i)', os.cpu),
    col('Versione BIOS', os.bios),
    col('Memoria fisica totale', `${it(os.ramMb)} MB`),
    col('Memoria fisica disponib.', `${it(os.ramFreeMb)} MB`),
    col('Dominio', os.domain),
    col('Server di accesso', `\\\\${os.domain === 'WORKGROUP' ? sh.host : 'DC01'}`),
    col('Aggiornamenti rapidi', `${os.hotfixes.length} aggiornamenti rapidi installati.`),
    ...os.hotfixes.map((h, i) => `${''.padEnd(28)}[${String(i + 1).padStart(2, '0')}]: ${h}`),
    col('Schede di rete', `${os.adapters.length} schede NIC installate.`),
    ...os.adapters.map((ad, i) => `${''.padEnd(28)}[${String(i + 1).padStart(2, '0')}]: ${ad.desc}`),
  ];
  out(o, '');
  lines.forEach((l) => out(o, l));
  ev(o, 'systeminfo', a);
};

EXE.ipconfig = (sh, a, o) => {
  const os = osOf(sh);
  if (!os) return err(o, 'ERRORE: nessuna scheda di rete.');
  const all = a.some((x) => /^\/all$/i.test(x));
  const flush = a.some((x) => /^\/flushdns$/i.test(x));
  out(o, '');
  out(o, 'Configurazione IP di Windows');
  out(o, '');
  if (flush) {
    if (os.lan) os.lan.staleCache = {};
    out(o, 'Svuotamento della cache del resolver DNS riuscito.');
    ev(o, 'ipconfig', a);
    return;
  }
  const rel = a.some((x) => /^\/release$/i.test(x));
  const ren = a.some((x) => /^\/renew$/i.test(x));
  if (rel || ren) {
    const ad = os.adapters.find((x) => x.connected);
    if (!ad) {
      err(o, 'Impossibile eseguire alcuna operazione su Ethernet mentre il supporto è disconnesso.');
      return ev(o, 'ipconfig', a, false);
    }
    if (!ad.dhcp) {
      err(o, `Impossibile eseguire alcuna operazione sull'interfaccia ${ad.name}: DHCP non è abilitato (indirizzo statico).`);
      return ev(o, 'ipconfig', a, false);
    }
    if (rel) {
      release(ad);
      out(o, `Scheda ${ad.kind} ${ad.name}:`);
      out(o, '');
      out(o, dots('Suffisso DNS specifico', ''));
      out(o, dots('Gateway predefinito', ''));
      out(o, '');
      return ev(o, 'ipconfig', a);
    }
    const ok = renew(os, ad, sh.host.length * 31);
    if (!ok) {
      err(o, `Errore durante il rinnovo dell'interfaccia ${ad.name}: impossibile contattare il server DHCP. Timeout della richiesta.`);
      out(o, dots('IPv4 autoconfigurazione', ad.ipv4 ?? ''));
      return ev(o, 'ipconfig', a, false);
    }
    out(o, `Scheda ${ad.kind} ${ad.name}:`);
    out(o, '');
    out(o, dots('Suffisso DNS specifico', ad.suffix ?? ''));
    out(o, dots('Indirizzo IPv4', ad.ipv4 ?? ''));
    out(o, dots('Subnet mask', ad.mask ?? ''));
    out(o, dots('Gateway predefinito', ad.gw ?? ''));
    out(o, '');
    return ev(o, 'ipconfig', a);
  }
  if (all) {
    out(o, dots('Nome host', sh.host));
    out(o, dots('Suffisso DNS primario', os.domain === 'WORKGROUP' ? '' : os.domain));
    out(o, dots('Tipo nodo', 'Ibrido'));
    out(o, '');
  }
  for (const ad of os.adapters) {
    out(o, `Scheda ${ad.kind} ${ad.name}:`);
    out(o, '');
    if (!ad.connected) {
      out(o, dots('Stato supporto', 'Supporto disconnesso'));
      out(o, dots('Suffisso DNS specifico', ad.suffix ?? ''));
      if (all) {
        out(o, dots('Descrizione', ad.desc));
        out(o, dots('Indirizzo fisico', ad.mac));
        out(o, dots('DHCP abilitato', ad.dhcp ? 'Sì' : 'No'));
      }
      out(o, '');
      continue;
    }
    out(o, dots('Suffisso DNS specifico', ad.suffix ?? ''));
    if (all) {
      out(o, dots('Descrizione', ad.desc));
      out(o, dots('Indirizzo fisico', ad.mac));
      out(o, dots('DHCP abilitato', ad.dhcp ? 'Sì' : 'No'));
      out(o, dots('Configurazione automatica', 'Sì'));
    }
    const apipa = ad.ipv4?.startsWith('169.254.');
    if (ad.ipv4) out(o, dots(apipa ? 'IPv4 autoconfigurazione' : 'Indirizzo IPv4', ad.ipv4 + (all && !apipa ? '(Preferenziale)' : '')));
    if (ad.mask) out(o, dots('Subnet mask', ad.mask));
    out(o, dots('Gateway predefinito', ad.gw ?? ''));
    if (all) {
      if (ad.dhcp && ad.dhcpServer) out(o, dots('Server DHCP', ad.dhcpServer));
      ad.dns.forEach((d, i) => out(o, i === 0 ? dots('Server DNS', d) : `${''.padEnd(36)}${d}`));
    }
    out(o, '');
  }
  ev(o, 'ipconfig', a);
};

EXE.tasklist = (sh, a, o) => {
  const w = sysOf(sh)?.win;
  if (!w) return;
  out(o, '');
  out(o, `${'Nome immagine'.padEnd(22)} ${'PID'.padStart(6)} ${'Memoria'.padStart(11)}`);
  out(o, `${'='.repeat(22)} ${'='.repeat(6)} ${'='.repeat(11)}`);
  out(o, `${'System Idle Process'.padEnd(22)} ${'0'.padStart(6)} ${'8 K'.padStart(11)}`);
  for (const p of w.processes) out(o, `${procName(p.Name).slice(0, 22).padEnd(22)} ${String(p.Id).padStart(6)} ${(it(p.WS * 1024) + ' K').padStart(11)}`);
  ev(o, 'tasklist', a);
};

const CRITICAL = ['system', 'registry', 'smss', 'csrss', 'wininit', 'services', 'lsass'];

EXE.taskkill = (sh, a, o) => {
  const w = sysOf(sh)?.win;
  if (!w) return;
  const force = a.some((x) => /^\/f$/i.test(x));
  const at = (k: string) => {
    const i = a.findIndex((x) => x.toLowerCase() === k);
    return i >= 0 ? a[i + 1] : undefined;
  };
  const pid = at('/pid');
  const im = at('/im');
  if (!pid && !im) {
    err(o, 'ERRORE: sintassi non valida. Specificare /PID <numero> oppure /IM <nome.exe>.');
    info(o, 'Digita "TASKKILL /?" per visualizzare la sintassi, oppure guarda il Manuale.');
    return ev(o, 'taskkill', a, false);
  }
  const targets = w.processes.filter((p) => (pid ? p.Id === Number(pid) : procName(p.Name).toLowerCase() === procName(im!).toLowerCase()));
  if (!targets.length) {
    err(o, pid ? `ERRORE: il processo "${pid}" non è stato trovato.` : `ERRORE: il processo "${im}" non è stato trovato.`);
    return ev(o, 'taskkill', a, false);
  }
  let okAny = false;
  for (const p of targets) {
    if (CRITICAL.includes(p.Name.toLowerCase())) {
      err(o, `ERRORE: impossibile terminare il processo con PID ${p.Id}.`);
      err(o, 'Motivo: Accesso negato. È un processo di sistema: senza di lui Windows si ferma.');
      continue;
    }
    if (p.Hung && !force) {
      err(o, `ERRORE: impossibile terminare il processo con PID ${p.Id}.`);
      err(o, 'Motivo: il processo non risponde. Può essere terminato solo forzatamente (con l\'opzione /F).');
      continue;
    }
    out(o, force ? `OPERAZIONE RIUSCITA: il processo "${procName(p.Name)}" con PID ${p.Id} è stato terminato.` : `OPERAZIONE RIUSCITA: inviato il segnale di chiusura al processo "${procName(p.Name)}" con PID ${p.Id}.`);
    if (p.Respawn) {
      p.Id += 412;
      info(o, `(due secondi dopo) ${procName(p.Name)} è di nuovo in esecuzione, con il PID ${p.Id}: lo rilancia un suo processo di controllo. Chiuderlo non basta: va tolto dall'avvio.`);
      o.events.push({ type: 'command', name: 'win:respawn', args: [p.Name, String(p.Id)], ok: true });
      okAny = true;
      continue;
    }
    w.processes.splice(w.processes.indexOf(p), 1);
    w.conns = w.conns.filter((x) => x.OwningProcess !== p.Id);
    o.events.push({ type: 'command', name: 'win:killed', args: [p.Name, String(p.Id)], ok: true });
    okAny = true;
  }
  ev(o, 'taskkill', a, okAny);
};

EXE.ping = (sh, a, o) => {
  const os = osOf(sh);
  const target = a.find((x, i) => !x.startsWith('-') && !x.startsWith('/') && !(i > 0 && /^[-/]n$/i.test(a[i - 1])));
  if (!target || !os) {
    err(o, 'Sintassi: ping [-n numero] destinazione');
    return ev(o, 'ping', a, false);
  }
  const nI = a.findIndex((x) => /^[-/]n$/i.test(x));
  const n = Math.max(1, Math.min(10, nI >= 0 ? Number(a[nI + 1]) || 4 : 4));
  const ad = activeAdapter(os);
  const r = resolve(os, target, sh.host);
  if (!r.ip) {
    out(o, `Richiesta ping: impossibile trovare l'host ${target}. Verificare il nome e riprovare.`);
    return ev(o, 'ping', [target], false);
  }
  const ip = r.ip;
  const ms = reach(os, ip);
  out(o, '');
  out(o, `Esecuzione di Ping ${isIp(target) ? ip : `${target} [${ip}]`} con 32 byte di dati:`);
  const nm = nameOf(os, ip);
  const ttl = ip.startsWith('127.') || ip === ad?.ipv4 ? 128 : !os.lan ? 64 : nm && !os.lan.hosts[nm].internet ? 128 : 57;
  const unreachable = ms === undefined && (!ad?.ipv4 || isApipa(ad.ipv4)) && !isApipa(ip);
  for (let i = 0; i < n; i++) {
    if (ms !== undefined) out(o, `Risposta da ${ip}: byte=32 durata${ms < 1 ? '<1ms' : `=${ms}ms`} TTL=${ttl}`);
    else if (unreachable) out(o, 'PING: trasmissione non riuscita. Errore generale.');
    else out(o, 'Richiesta scaduta.');
  }
  out(o, '');
  out(o, `Statistiche Ping per ${ip}:`);
  out(o, `    Pacchetti: Trasmessi = ${n}, Ricevuti = ${ms === undefined ? 0 : n},`);
  out(o, `    Persi = ${ms === undefined ? n : 0} (${ms === undefined ? 100 : 0}% persi),`);
  ev(o, 'ping', [target], ms !== undefined);
};

EXE.tracert = (sh, a, o) => {
  const os = osOf(sh);
  const target = a.find((x) => !x.startsWith('-') && !x.startsWith('/'));
  if (!target || !os) {
    err(o, 'Sintassi: tracert destinazione');
    return ev(o, 'tracert', a, false);
  }
  const r = resolve(os, target, sh.host);
  if (!r.ip) {
    out(o, `Impossibile risolvere il nome del sistema di destinazione ${target}.`);
    return ev(o, 'tracert', [target], false);
  }
  const rt = route(os, r.ip);
  out(o, '');
  out(o, `Rilevazione instradamento verso ${isIp(target) ? r.ip : `${target} [${r.ip}]`}`);
  out(o, 'su un massimo di 30 punti di passaggio:');
  out(o, '');
  rt.hops.forEach((h, i) => {
    const k = String(i + 1).padStart(3);
    if (!h) return out(o, `${k}     *        *        *     Richiesta scaduta.`);
    const ms = i === 0 ? 1 : Math.min(60, 4 + i * 5);
    const t = `${ms < 2 ? '<1' : ms} ms`.padStart(6);
    const nm = nameOf(os, h);
    out(o, `${k}  ${t}  ${t}  ${t}  ${nm && nm !== h ? `${nm} [${h}]` : h}`);
  });
  out(o, '');
  out(o, rt.arrived ? 'Rilevazione completata.' : 'Rilevazione interrotta: la destinazione non risponde.');
  ev(o, 'tracert', [target], rt.arrived);
};

EXE.nslookup = (sh, a, o) => {
  const os = osOf(sh);
  const args = a.filter((x) => !x.startsWith('-'));
  const target = args[0];
  if (!target || !os) {
    err(o, 'Sintassi: nslookup nome [server]');
    return ev(o, 'nslookup', a, false);
  }
  const ad = activeAdapter(os);
  const server = args[1] ?? ad?.dns[0];
  const lan = os.lan;
  const answering = !!server && (!lan || (args[1] ? lan.dnsUp.includes(server) && reach(os, server) !== undefined : workingDns(os) === server));
  const srvName = server ? (nameOf(os, server) ?? 'UnKnown') : 'UnKnown';
  if (!server || !answering) {
    out(o, 'Timeout della richiesta DNS.');
    out(o, '    Timeout era 2 secondi.');
    out(o, `Server:  ${srvName}`);
    out(o, `Address:  ${server ?? ''}`);
    out(o, '');
    err(o, `*** Timeout della richiesta a ${srvName}.`);
    return ev(o, 'nslookup', [target, server ?? ''], false);
  }
  out(o, `Server:  ${srvName}`);
  out(o, `Address:  ${server}`);
  out(o, '');
  const t = target.toLowerCase();
  const h = t === 'localhost' ? { ip: '127.0.0.1', internet: false } : lan ? (lan.hosts[t] ?? lan.hosts[t.split('.')[0]]) : os.dnsNames?.[t] ? { ip: os.dnsNames[t], internet: true } : undefined;
  if (!h) {
    err(o, `*** ${srvName} non è in grado di trovare ${target}: Non-existent domain`);
    return ev(o, 'nslookup', [target, server], false);
  }
  if (h.internet) out(o, 'Risposta da un server non autorevole:');
  out(o, `Nome:    ${target}`);
  out(o, `Address:  ${h.ip}`);
  ev(o, 'nslookup', [target, server]);
};

EXE.shutdown = (sh, a, o) => {
  const os = osOf(sh);
  const r = a.some((x) => /^[/-]r$/i.test(x));
  const s = a.some((x) => /^[/-]s$/i.test(x));
  const fw = a.some((x) => /^[/-]fw$/i.test(x));
  if (fw && !r && !s) {
    err(o, 'shutdown /fw va insieme a /r: shutdown /r /fw /t 0 riavvia dentro le impostazioni del firmware.');
    return ev(o, 'shutdown', a, false);
  }
  if (!r && !s) {
    err(o, 'Sintassi: shutdown /r (riavvia) oppure shutdown /s (arresta). Aggiungi /t 0 per farlo subito.');
    return ev(o, 'shutdown', a, false);
  }
  info(o, r ? '(simulato) Windows si riavvia... il PC è di nuovo acceso e la console si è riaperta.' : '(simulato) Windows si arresta... il PC è stato riacceso dall\'utente.');
  if (os && (r || a.some((x) => /^[/-]full$/i.test(x)))) {
    os.uptimeDays = 0;
    os.boot = 'oggi, pochi secondi fa';
    os.ramFreeMb = Math.round(os.ramMb * 0.62);
    const w = sysOf(sh)!.win;
    for (const p of w.processes) if (p.Leak) {
      p.WS = 60;
      p.Load = 0.5;
    }
  } else if (os && s) info(o, 'Con l\'avvio rapido attivo, "Arresta" non svuota tutto: il tempo di avvio del sistema non cambia. Per ripartire da zero serve "Riavvia".');
  if (fw) WINHOOKS.firmware?.(sh, o);
  if (r || fw) WINHOOKS.reboot?.(sh, o);
  ev(o, 'shutdown', a);
};

EXE.cmd = (sh, _a, o) => {
  sh.cmd = true;
  out(o, `Microsoft Windows [Versione 10.0.${osOf(sh)?.build ?? '22631.4460'}]`);
  out(o, '(c) Microsoft Corporation. Tutti i diritti riservati.');
  info(o, 'Sei nel prompt dei comandi classico (cmd). "exit" per tornare a PowerShell.');
  ev(o, 'cmd', []);
};

// ---------------------------------------------------------------- le finestre, come testo

interface Gui {
  title: string;
  /** a cosa serve, in una riga */
  what: string;
  /** non c'è nelle edizioni Home */
  pro?: boolean;
  body?: (sh: Shell) => string[];
}

const table = (rows: string[][], widths: number[]) => rows.map((r) => r.map((c, i) => (i === r.length - 1 ? c : c.slice(0, widths[i]).padEnd(widths[i]))).join(' '));

const GUIS: Record<string, Gui> = {
  taskmgr: {
    title: 'Gestione attività',
    what: 'cosa sta girando adesso, quanta CPU e memoria usa, e cosa parte all\'accensione (scheda Avvio).',
    body: (sh) => {
      const w = sysOf(sh)!.win;
      const os = osOf(sh);
      const procs = [...w.processes].sort((a, b) => (b.Load ?? 0) - (a.Load ?? 0));
      const cpuTot = Math.min(100, Math.round(procs.reduce((s, p) => s + (p.Load ?? 0), 0) + 1));
      const memUsed = os ? Math.round(((os.ramMb - os.ramFreeMb) / os.ramMb) * 100) : 40;
      return [
        `Scheda Processi            CPU ${String(cpuTot).padStart(3)}%   Memoria ${memUsed}%`,
        ...table(
          [['Nome', 'PID', 'CPU', 'Memoria'], ...procs.slice(0, 12).map((p) => [procName(p.Name), String(p.Id), `${(p.Load ?? 0).toFixed(1).replace('.', ',')}%`, `${it(p.WS)} MB`])],
          [22, 6, 7],
        ),
        '',
        'Scheda Avvio (programmi che partono all\'accensione)',
        ...table([['Nome', 'Stato', 'Impatto'], ...(os?.startup ?? []).map((s) => [s.Name, s.Status, s.Impact])], [24, 13]),
      ];
    },
  },
  msconfig: {
    title: 'Configurazione di sistema',
    what: 'come parte Windows: avvio normale, diagnostico o in modalità provvisoria (scheda Avvio, "Avvio sicuro").',
    body: (sh) => {
      const h = osOf(sh)?.health;
      return [
        'Generale',
        `  (${h?.safeboot ? ' ' : '•'}) Avvio normale   ( ) Avvio diagnostico   (${h?.safeboot ? '•' : ' '}) Avvio selettivo`,
        'Avvio',
        `  [${h?.safeboot ? 'x' : ' '}] Avvio sicuro:  (${h?.safeboot === 'Minimal' ? '•' : ' '}) Minimo   (${h?.safeboot === 'Network' ? '•' : ' '}) Rete`,
        'Servizi · Avvio (rimanda a Gestione attività) · Strumenti',
      ];
    },
  },
  perfmon: {
    title: 'Monitoraggio affidabilità',
    what: 'la storia del PC giorno per giorno: arresti anomali, programmi che si chiudono, aggiornamenti e driver installati.',
    body: (sh) => {
      const ev = sysOf(sh)!.win.events.filter((e) => /crit|err/i.test(e.LevelDisplayName) && /^(System|Application)$/.test(e.LogName));
      const pts = osOf(sh)?.health?.restore ?? [];
      const rows = [
        ...ev.map((e) => `${e.TimeCreated.slice(0, 16).padEnd(17)} ✖ ${(e.ProviderName ?? e.LogName).replace('Microsoft-Windows-', '')} ${e.Id}`),
        ...pts.filter((p) => p.type !== 'MODIFY_SETTINGS').map((p) => `${p.date.slice(0, 16).padEnd(17)} ℹ ${p.desc}`),
      ].sort((a, b) => a.slice(6, 10).localeCompare(b.slice(6, 10)) || a.slice(3, 5).localeCompare(b.slice(3, 5)) || a.slice(0, 2).localeCompare(b.slice(0, 2)) || a.localeCompare(b));
      return rows.length ? ['Indice di stabilità: ' + Math.max(1, 10 - ev.length).toFixed(1).replace('.', ','), ...rows] : ['Indice di stabilità: 10,0', 'Nessun evento critico negli ultimi giorni.'];
    },
  },
  rstrui: {
    title: 'Ripristino configurazione di sistema',
    what: 'riporta programmi, driver e impostazioni a un momento in cui il PC funzionava. Documenti e foto non vengono toccati.',
    body: (sh) => {
      const h = osOf(sh)?.health;
      if (h?.protection === false && !h.restore?.length) return ['La protezione del sistema è disattivata su questo PC:', 'non ci sono punti di ripristino.'];
      return ['N.   Data e ora         Descrizione', ...(h?.restore ?? []).map((p) => `${String(p.n).padEnd(4)} ${p.date.padEnd(18)} ${p.desc}`)];
    },
  },
  msinfo32: {
    title: 'Informazioni di sistema',
    what: 'la carta d\'identità del PC: edizione di Windows, modello, processore, memoria, BIOS.',
    body: (sh) => {
      const os = osOf(sh)!;
      return [
        col('Nome SO', `Microsoft ${os.edition}`, 26),
        col('Versione', `10.0.${os.build} build ${os.build.split('.')[0]}`, 26),
        col('Nome sistema', sh.host, 26),
        col('Produttore sistema', os.manufacturer, 26),
        col('Modello sistema', os.model, 26),
        col('Tipo sistema', 'PC basato su x64', 26),
        col('Processore', os.cpu, 26),
        col('Versione BIOS', os.bios, 26),
        col('Memoria installata (RAM)', `${it(os.ramMb / 1024)} GB`, 26),
        col('Memoria fisica disponib.', `${(os.ramFreeMb / 1024).toFixed(1).replace('.', ',')} GB`, 26),
      ];
    },
  },
  winver: {
    title: 'Informazioni su Windows',
    what: 'edizione, versione e numero di build di Windows: la prima cosa da sapere prima di cercare una soluzione.',
    body: (sh) => {
      const os = osOf(sh)!;
      return [`Microsoft ${os.edition.replace('Windows ', 'Windows ')}`, `Versione ${os.version} (build SO ${os.build})`, '© Microsoft Corporation. Tutti i diritti riservati.', `Questo prodotto è concesso in licenza a: ${os.owner}`];
    },
  },
  control: {
    title: 'Pannello di controllo',
    what: 'le impostazioni "classiche" di Windows: molte sono passate in Impostazioni, ma alcune vivono ancora solo qui.',
    body: () => ['Sistema e sicurezza', 'Rete e Internet', 'Hardware e suoni', 'Programmi', 'Account utente', 'Aspetto e personalizzazione', 'Orologio e area geografica', 'Accessibilità'],
  },
  'ms-settings:': {
    title: 'Impostazioni',
    what: 'le impostazioni moderne di Windows: sistema, Bluetooth, rete, app, account, Windows Update.',
    body: () => ['Sistema · Bluetooth e dispositivi · Rete e Internet · Personalizzazione', 'App · Account · Data/ora e lingua · Giochi · Accessibilità', 'Privacy e sicurezza · Windows Update'],
  },
  'tpm.msc': {
    title: 'Gestione TPM nel computer locale',
    what: 'il chip TPM: c\'è, è pronto, che versione è. Windows 11 e BitLocker ci tengono dentro le chiavi.',
    body: (sh) => {
      const t = osOf(sh)?.maint?.tpm;
      if (t && !t.present) return ['Impossibile trovare un TPM compatibile.', '', 'Il TPM può essere disattivato nel firmware (BIOS/UEFI),', 'oppure il computer non ne ha uno.'];
      const v = t ?? { ready: true, spec: '2.0', maker: 'INTC' };
      return ['Stato', `  ${v.ready ? 'Il TPM è pronto per l\'uso.' : 'Il TPM non è pronto per l\'uso.'}`, '', 'Informazioni sul produttore del TPM', `  Nome produttore: ${v.maker}`, `  Versione specifica: ${v.spec}`];
    },
  },
  'eventvwr.msc': {
    title: 'Visualizzatore eventi',
    what: 'il diario di Windows: errori, avvisi e informazioni di sistema, applicazioni e sicurezza.',
    body: (sh) => {
      const ev = sysOf(sh)!.win.events;
      const logs = ['Application', 'Security', 'Setup', 'System'];
      const name: Record<string, string> = { Application: 'Applicazione', Security: 'Sicurezza', Setup: 'Installazione', System: 'Sistema' };
      return ['Registri di Windows       Errori   Avvisi   Totale', ...logs.map((l) => {
        const e = ev.filter((x) => x.LogName === l);
        return `  ${name[l].padEnd(22)} ${String(e.filter((x) => /error|errore|critical|critico/i.test(x.LevelDisplayName)).length).padStart(6)} ${String(e.filter((x) => /warn|avviso/i.test(x.LevelDisplayName)).length).padStart(8)} ${String(e.length).padStart(8)}`;
      })];
    },
  },
  'devmgmt.msc': {
    title: 'Gestione dispositivi',
    what: 'l\'hardware del PC e i suoi driver: un triangolo giallo vuol dire che qualcosa non va.',
    body: (sh) => {
      const d = osOf(sh)?.devices ?? [];
      return d.length ? d.map((x) => `${x.problem ? '⚠' : ' '} ${x.cat.padEnd(18)} ${x.name}${x.driver ? `  · driver ${x.driver.ver} del ${x.driver.date}` : ''}${x.problem ? `  (${x.problem})` : ''}`) : ['Nessun dispositivo con problemi.'];
    },
  },
  'services.msc': {
    title: 'Servizi',
    what: 'i programmi che girano in sottofondo senza finestra, con lo stato e il tipo di avvio.',
    body: (sh) => table([['Nome', 'Stato', 'Avvio'], ...sysOf(sh)!.win.services.map((s) => [s.Name, s.Status === 'Running' ? 'In esecuzione' : 'Arrestato', { Automatic: 'Automatico', Manual: 'Manuale', Disabled: 'Disabilitato' }[s.StartType] ?? s.StartType])], [18, 14]),
  },
  'compmgmt.msc': {
    title: 'Gestione computer',
    what: 'la cassetta degli attrezzi in una finestra: eventi, cartelle condivise, utenti locali, dischi, servizi.',
    body: () => ['Utilità di sistema', '  Utilità di pianificazione', '  Visualizzatore eventi', '  Cartelle condivise', '  Utenti e gruppi locali', '  Prestazioni', '  Gestione dispositivi', 'Archiviazione', '  Gestione disco', 'Servizi e applicazioni'],
  },
  'diskmgmt.msc': {
    title: 'Gestione disco',
    what: 'dischi e partizioni: dimensioni, spazio libero, lettere di unità.',
    body: (sh) => {
      const d = osOf(sh)!.disk;
      return ['Disco 0 · GPT · in linea', `  C: ${d.label} · NTFS · ${d.totalGb} GB · ${d.freeGb} GB liberi (${Math.round((d.freeGb / d.totalGb) * 100)}%)`, '  Partizione EFI · 100 MB', '  Partizione di ripristino · 750 MB'];
    },
  },
  'ncpa.cpl': {
    title: 'Connessioni di rete',
    what: 'le schede di rete del PC: collegate, disattivate, con o senza cavo.',
    body: (sh) => (osOf(sh)?.adapters ?? []).map((a) => `${a.name.padEnd(10)} ${a.connected ? 'Connesso' : 'Cavo di rete scollegato'} · ${a.desc}`),
  },
  'appwiz.cpl': {
    title: 'Programmi e funzionalità',
    what: 'i programmi installati, con editore e dimensione: da qui si disinstallano.',
    body: (sh) => table([['Nome', 'Editore', 'Versione'], ...(osOf(sh)?.apps ?? []).map((a) => [a.Name, a.Publisher, a.Version])], [24, 20]),
  },
  'sysdm.cpl': {
    title: 'Proprietà del sistema',
    what: 'nome del computer, dominio o gruppo di lavoro, impostazioni avanzate e protezione del sistema.',
    body: (sh) => {
      const os = osOf(sh)!;
      return [col('Nome completo computer', sh.host, 24), col(os.domain === 'WORKGROUP' ? 'Gruppo di lavoro' : 'Dominio', os.domain, 24)];
    },
  },
  'lusrmgr.msc': {
    title: 'Utenti e gruppi locali',
    what: 'gli account e i gruppi di questo PC.',
    pro: true,
    body: (sh) => sysOf(sh)!.win.users.map((u) => `${u.Enabled ? ' ' : '↓'} ${u.Name.padEnd(20)} ${u.Description}`),
  },
  'gpedit.msc': {
    title: 'Editor Criteri di gruppo locali',
    what: 'le regole che il PC applica a sé stesso (in azienda arrivano dal dominio).',
    pro: true,
    body: () => ['Criteri Computer locale', '  Configurazione computer', '  Configurazione utente'],
  },
  regedit: {
    title: 'Editor del Registro di sistema',
    what: 'il database delle impostazioni di Windows. Si tocca solo sapendo cosa si fa, e dopo un backup.',
    body: () => ['Computer', '  HKEY_CLASSES_ROOT', '  HKEY_CURRENT_USER', '  HKEY_LOCAL_MACHINE', '  HKEY_USERS', '  HKEY_CURRENT_CONFIG'],
  },
  explorer: {
    title: 'Esplora file',
    what: 'cartelle e file, come li vede l\'utente: in Esplora file "Documents" si chiama "Documenti".',
  },
  cleanmgr: {
    title: 'Pulizia disco',
    what: 'libera spazio togliendo file temporanei, cestino e residui degli aggiornamenti.',
  },
  'mmc': {
    title: 'Microsoft Management Console',
    what: 'il contenitore vuoto in cui si aggiungono gli strumenti di gestione (snap-in).',
  },
};
// i nomi con cui si lanciano anche senza estensione
const GUI_ALIAS: Record<string, string> = { tpm: 'tpm.msc', 'msconfig.exe': 'msconfig', 'perfmon.exe': 'perfmon', 'rstrui.exe': 'rstrui', eventvwr: 'eventvwr.msc', devmgmt: 'devmgmt.msc', 'services': 'services.msc', compmgmt: 'compmgmt.msc', diskmgmt: 'diskmgmt.msc', ncpa: 'ncpa.cpl', appwiz: 'appwiz.cpl', sysdm: 'sysdm.cpl', lusrmgr: 'lusrmgr.msc', gpedit: 'gpedit.msc', 'regedit.exe': 'regedit', 'taskmgr.exe': 'taskmgr', 'msinfo32.exe': 'msinfo32', 'winver.exe': 'winver', 'control.exe': 'control', 'explorer.exe': 'explorer', 'ms-settings': 'ms-settings:' };

/** Apre una "finestra": il titolo, a cosa serve e il contenuto principale come testo. */
function openGui(sh: Shell, key: string, o: Out): void {
  const g = GUIS[key];
  const os = osOf(sh);
  if (g.pro && os && /home/i.test(os.edition)) {
    err(o, `${g.title}: questo snap-in non può essere usato con questa edizione di Windows.`);
    info(o, `${os.edition}: le edizioni Home non hanno ${g.title}. Serve Pro, Enterprise o Education.`);
    return ev(o, 'open', [key], false);
  }
  const body = g.body ? g.body(sh) : [];
  const w = Math.max(30, Math.min(52, ...body.map((l) => l.length + 2), g.title.length + 6));
  out(o, `┌─ ${g.title} ${'─'.repeat(Math.max(1, w - g.title.length - 4))}`);
  for (const l of body) out(o, `│ ${l}`);
  out(o, `└${'─'.repeat(w)}`);
  info(o, `${g.title}: ${g.what}`);
  ev(o, 'open', [key]);
}

// le finestre che fanno qualcosa davvero (Pulizia disco) sono già programmi: non si sovrascrivono
for (const key of Object.keys(GUIS)) EXE[key] ??= (sh, _a, o) => openGui(sh, key, o);
for (const [alias, key] of Object.entries(GUI_ALIAS)) EXE[alias] = (sh, _a, o) => openGui(sh, key, o);

/** Nomi dei programmi grafici, per i test e per il Manuale. */
export const GUI_PROGRAMS = Object.keys(GUIS);

// ---------------------------------------------------------------- il prompt dei comandi (cmd.exe)

const GAME = ['flag', 'risposta', 'hint', 'suggerimento', 'report', 'cheat', 'man'];

function expandVars(sh: Shell, s: string): string {
  const os = osOf(sh);
  const v: Record<string, string> = {
    username: sh.user,
    computername: sh.host,
    userprofile: psPath(sh, sh.home),
    homedrive: 'C:',
    systemroot: 'C:\\Windows',
    windir: 'C:\\Windows',
    os: 'Windows_NT',
    processor_architecture: 'AMD64',
    temp: psPath(sh, `${sh.home}/AppData/Local/Temp`),
    userdomain: os?.ad ? os.ad.netbios : os && os.domain !== 'WORKGROUP' ? os.domain.split('.')[0].toUpperCase() : sh.host,
    logonserver: os?.ad ? `\\\\${os.ad.dc}` : `\\\\${sh.host}`,
    ...(os?.ad ? { userdnsdomain: os.ad.dns.toUpperCase() } : {}),
    cd: psPath(sh),
  };
  return s.replace(/%([a-z_]+)%/gi, (m, k: string) => v[k.toLowerCase()] ?? m);
}

const CMD_HELP: Record<string, string> = {
  schtasks: 'Crea, elenca, avvia ed elimina le attività pianificate. schtasks /query le elenca; schtasks /create /tn NOME /tr "COMANDO" /sc daily /st 02:00 /ru SYSTEM ne crea una.',
  gpresult: 'Mostra quali criteri di gruppo (GPO) valgono per il computer e per l\'utente, e quali sono filtrati. /r riepilogo, /scope user o computer.',
  gpupdate: 'Riapplica subito i criteri di gruppo invece di aspettare 90 minuti. /force li riapplica tutti.',
  nltest: 'Prove sul dominio: /dsgetdc:DOMINIO trova il controller di dominio, /sc_query:DOMINIO controlla il canale sicuro.',
  w32tm: 'Servizio Ora di Windows: /query /status, /stripchart /computer:DC01 /samples:3, /config /syncfromflags:domhier /update, /resync.',
  klist: 'Mostra i ticket Kerberos dell\'utente; klist purge li cancella (Windows ne chiede di nuovi).',
  logoff: 'Disconnette l\'utente (come shutdown /l). Al nuovo accesso il token riceve i gruppi aggiornati.',
  cleanmgr: 'Pulizia disco: file temporanei, Cestino, vecchi file di Windows Update. /d C: /verylowdisk pulisce con le scelte predefinite.',
  'manage-bde': 'BitLocker: -status mostra lo stato, -on C: -RecoveryPassword cifra il disco, -protectors -get C: mostra la chiave di ripristino.',
  mbr2gpt: 'Converte il disco di Windows da MBR a GPT senza cancellare i dati: /validate per controllare, /convert per farlo (/allowFullOS da Windows acceso).',
  robocopy: 'Copia cartelle intere in modo affidabile: robocopy ORIGINE DESTINAZIONE /E. /L prova senza copiare, /MIR rende la destinazione identica (e cancella).',
  winget: 'Gestione pacchetti: winget list, winget upgrade (--id ID o --all), winget uninstall --id ID.',
  cd: 'Visualizza il nome della directory corrente o la modifica. CD .. sale di un livello, CD \\ va alla radice.',
  cls: 'Cancella lo schermo.',
  copy: 'Copia uno o più file in un\'altra posizione.',
  del: 'Elimina uno o più file.',
  dir: 'Visualizza l\'elenco dei file e delle sottodirectory di una directory. /A mostra anche i nascosti.',
  echo: 'Visualizza un messaggio.',
  exit: 'Esce dal prompt dei comandi.',
  findstr: 'Cerca stringhe nei file o nell\'output di un altro comando: comando | findstr testo.',
  help: 'Elenca i comandi.',
  ipconfig: 'Mostra la configurazione di rete. /all tutti i dettagli, /flushdns svuota la cache DNS.',
  md: 'Crea una directory.',
  move: 'Sposta file da una directory a un\'altra.',
  ren: 'Rinomina un file.',
  rd: 'Rimuove una directory vuota.',
  set: 'Visualizza le variabili d\'ambiente.',
  shutdown: 'Riavvia (/r) o arresta (/s) il computer. /t 0 per farlo subito, /fw per ripartire nelle impostazioni del firmware.',
  systeminfo: 'Visualizza la configurazione del computer.',
  tasklist: 'Elenca i processi in esecuzione con il loro PID.',
  taskkill: 'Termina un processo: TASKKILL /PID numero oppure /IM nome.exe; /F per forzare.',
  tree: 'Mostra graficamente la struttura delle cartelle. /F anche i file.',
  type: 'Visualizza il contenuto di un file di testo.',
  ver: 'Visualizza la versione di Windows.',
  whoami: 'Mostra l\'utente collegato (PC\\utente). /groups i gruppi.',
};

function dirListing(sh: Shell, abs: string, o: Out, showHidden: boolean): void {
  const node = sh.fs.get(abs);
  const os = osOf(sh);
  out(o, ` Il volume nell'unità C è ${os?.disk.label ?? 'OS'}`);
  out(o, ` Numero di serie del volume: ${os?.disk.serial ?? '7A3C-19F2'}`);
  out(o, '');
  out(o, ` Directory di ${psPath(sh, abs)}`);
  out(o, '');
  if (!node || node.type !== 'dir') return;
  let files = 0;
  let dirs = 0;
  let bytes = 0;
  const day = '12/11/2045  09:01';
  if (abs !== '/') {
    out(o, `${day}    <DIR>          .`);
    out(o, `${day}    <DIR>          ..`);
    dirs += 2;
  }
  for (const [name, n] of [...node.children].sort(([a], [b]) => a.localeCompare(b, 'it', { sensitivity: 'base' }))) {
    if (!showHidden && (name === 'AppData' || name.startsWith('.'))) continue;
    if (n.type === 'dir') {
      out(o, `${day}    <DIR>          ${name}`);
      dirs++;
    } else {
      const sz = sh.fs.size(n);
      out(o, `${day}    ${it(sz).padStart(14)} ${name}`);
      files++;
      bytes += sz;
    }
  }
  out(o, `${String(files).padStart(16)} File ${it(bytes).padStart(14)} byte`);
  out(o, `${String(dirs).padStart(16)} Directory ${it((os?.disk.freeGb ?? 50) * 1024 ** 3).padStart(17)} byte disponibili`);
}

function treeLines(sh: Shell, node: VNode, prefix: string, files: boolean, lines: string[]): void {
  if (node.type !== 'dir') return;
  const kids = [...node.children].filter(([n, k]) => n !== 'AppData' && (files || k.type === 'dir')).sort(([a], [b]) => a.localeCompare(b));
  kids.forEach(([name, k], i) => {
    const last = i === kids.length - 1;
    lines.push(`${prefix}${last ? '└───' : '├───'}${name}`);
    if (k.type === 'dir') treeLines(sh, k, prefix + (last ? '    ' : '│   '), files, lines);
  });
}

/** I comandi interni di cmd. Restituiscono le righe di output (per i pipe e il reindirizzamento). */
const BUILTIN: Record<string, (sh: Shell, a: string[], o: Out) => void> = {
  cd(sh, a, o) {
    const args = a.filter((x) => !/^\/d$/i.test(x));
    if (!args.length) {
      out(o, psPath(sh));
      return;
    }
    const target = args.join(' ');
    const abs = target === '\\' ? '/' : winAbs(sh, target);
    const n = sh.fs.get(abs);
    if (!n || n.type !== 'dir' || sh.blocked(abs)) {
      err(o, 'Impossibile trovare il percorso specificato.');
      return ev(o, 'cd', [target], false);
    }
    if (n.locked) {
      err(o, 'Accesso negato.');
      return ev(o, 'cd', [target], false);
    }
    sh.cwd = abs;
    o.events.push({ type: 'cd', path: abs });
    ev(o, 'cd', [target]);
  },
  dir(sh, a, o) {
    const showHidden = a.some((x) => /^\/a/i.test(x));
    const p = a.filter((x) => !x.startsWith('/')).join(' ');
    const abs = p ? winAbs(sh, p) : sh.cwd;
    const n = sh.fs.get(abs);
    if (!n || sh.blocked(abs)) {
      out(o, ` Directory di ${psPath(sh, dirname(abs))}`);
      out(o, '');
      err(o, 'File non trovato');
      return ev(o, 'dir', a, false);
    }
    if (n.locked) {
      err(o, 'Accesso negato.');
      return ev(o, 'dir', a, false);
    }
    dirListing(sh, n.type === 'dir' ? abs : dirname(abs), o, showHidden);
    o.events.push({ type: 'ls', path: abs, flags: a.filter((x) => x.startsWith('/')) });
    ev(o, 'dir', a);
  },
  type(sh, a, o) {
    if (!a.length) return err(o, 'La sintassi del comando non è corretta.');
    // senza virgolette ogni parola è un file diverso, come nel vero cmd
    if (a.length > 1) {
      for (const x of a) BUILTIN.type(sh, [x], o);
      if (sh.fs.get(winAbs(sh, a.join(' '))))
        info(o, `Il nome contiene uno spazio: senza virgolette il prompt lo legge come ${a.length} file diversi. Scrivi type "${a.join(' ')}".`);
      return;
    }
    const p = a[0];
    const abs = winAbs(sh, p);
    const n = sh.fs.get(abs);
    if (!n || sh.blocked(abs)) {
      err(o, 'Impossibile trovare il file specificato.');
      return ev(o, 'type', [p], false);
    }
    if (n.locked) {
      err(o, 'Accesso negato.');
      return ev(o, 'type', [p], false);
    }
    if (n.type === 'dir') {
      err(o, 'Accesso negato.');
      info(o, `${basename(abs)} è una cartella: per vederne il contenuto usa dir.`);
      return ev(o, 'type', [p], false);
    }
    for (const l of n.content.replace(/\n$/, '').split('\n')) out(o, l);
    o.events.push({ type: 'read', path: abs });
    ev(o, 'type', [p]);
  },
  cls(_sh, _a, o) {
    o.lines.length = 0;
    (o as Out & { clear?: boolean }).clear = true;
  },
  echo(_sh, a, o) {
    out(o, a.length ? a.join(' ') : 'ECHO attivato.');
  },
  md(sh, a, o) {
    const p = a.join(' ');
    if (!p) return err(o, 'La sintassi del comando non è corretta.');
    const abs = winAbs(sh, p);
    if (sh.fs.get(abs)) {
      err(o, `Esiste già una sottodirectory o un file ${p}.`);
      return ev(o, 'md', [p], false);
    }
    sh.fs.mkdirp(abs, { owner: sh.user, group: sh.user });
    ev(o, 'md', [p]);
  },
  rd(sh, a, o) {
    const p = a.filter((x) => !x.startsWith('/')).join(' ');
    const abs = winAbs(sh, p);
    const n = sh.fs.get(abs);
    if (!n || n.type !== 'dir') return err(o, 'Impossibile trovare il file specificato.');
    if (n.children.size && !a.some((x) => /^\/s$/i.test(x))) return err(o, 'La directory non è vuota.');
    sh.fs.removePaths([abs]);
    ev(o, 'rd', [p]);
  },
  del(sh, a, o) {
    const p = a.filter((x) => !x.startsWith('/')).join(' ');
    const abs = winAbs(sh, p);
    const n = sh.fs.get(abs);
    if (!n || sh.blocked(abs)) {
      err(o, `Impossibile trovare ${psPath(sh, abs)}`);
      return ev(o, 'del', [p], false);
    }
    if (n.type === 'dir') return err(o, `${psPath(sh, abs)}\\*, Procedere con l'operazione (S/N)? N\n(nel deck: per cancellare una cartella usa rd /s)`);
    sh.fs.removePaths([abs]);
    ev(o, 'del', [p]);
  },
  copy(sh, a, o) {
    const args = a.filter((x) => !x.startsWith('/'));
    const [src, dst] = args;
    if (!src || !dst || args.length > 2) {
      err(o, 'La sintassi del comando non è corretta.');
      if (args.length > 2) info(o, 'copy vuole due parole: origine e destinazione. Se un nome contiene spazi, mettilo tra virgolette.');
      return ev(o, 'copy', args, false);
    }
    const s = sh.fs.get(winAbs(sh, src));
    if (!s || s.type !== 'file') {
      err(o, 'Impossibile trovare il file specificato.');
      return ev(o, 'copy', [src, dst], false);
    }
    let d = winAbs(sh, dst);
    if (sh.fs.get(d)?.type === 'dir') d = `${d}/${basename(winAbs(sh, src))}`;
    sh.fs.writeFile(d, s.content, { owner: sh.user, group: sh.user });
    out(o, '        1 file copiati.');
    ev(o, 'copy', [src, dst]);
  },
  move(sh, a, o) {
    const args = a.filter((x) => !x.startsWith('/'));
    const [src, dst] = args;
    if (!src || !dst || args.length > 2) {
      err(o, 'La sintassi del comando non è corretta.');
      if (args.length > 2) info(o, 'move vuole due parole: origine e destinazione. Se un nome contiene spazi, mettilo tra virgolette.');
      return ev(o, 'move', args, false);
    }
    const sAbs = winAbs(sh, src);
    const s = sh.fs.get(sAbs);
    if (!s || s.type !== 'file') {
      err(o, 'Impossibile trovare il file specificato.');
      return ev(o, 'move', [src, dst], false);
    }
    let d = winAbs(sh, dst);
    if (sh.fs.get(d)?.type === 'dir') d = `${d}/${basename(sAbs)}`;
    sh.fs.writeFile(d, s.content, { owner: sh.user, group: sh.user });
    sh.fs.removePaths([sAbs]);
    out(o, '        1 file spostati.');
    ev(o, 'move', [src, dst]);
  },
  ren(sh, a, o) {
    const [src, name] = a;
    const sAbs = winAbs(sh, src ?? '');
    const s = sh.fs.get(sAbs);
    if (!s || !name) return err(o, 'Impossibile trovare il file specificato.');
    const parent = sh.fs.get(dirname(sAbs));
    if (parent?.type === 'dir') {
      parent.children.delete(basename(sAbs));
      parent.children.set(name, s);
    }
    ev(o, 'ren', [src, name]);
  },
  tree(sh, a, o) {
    const files = a.some((x) => /^\/f$/i.test(x));
    const p = a.filter((x) => !x.startsWith('/')).join(' ');
    const abs = p ? winAbs(sh, p) : sh.cwd;
    const n = sh.fs.get(abs);
    if (!n || n.type !== 'dir') return err(o, 'Percorso non valido');
    out(o, 'Elenco del percorso delle cartelle');
    out(o, psPath(sh, abs).toUpperCase());
    const lines: string[] = [];
    treeLines(sh, n, '', files, lines);
    lines.forEach((l) => out(o, l));
    ev(o, 'tree', a);
  },
  set(sh, a, o) {
    const keys = ['COMPUTERNAME', 'HOMEDRIVE', 'OS', 'PROCESSOR_ARCHITECTURE', 'SystemRoot', 'TEMP', 'USERDOMAIN', 'USERNAME', 'USERPROFILE', 'windir'];
    const want = a[0]?.toLowerCase();
    for (const k of keys) if (!want || k.toLowerCase().startsWith(want)) out(o, `${k}=${expandVars(sh, `%${k}%`)}`);
    ev(o, 'set', a);
  },
  help(_sh, a, o) {
    const k = a[0]?.toLowerCase();
    if (k && CMD_HELP[k]) out(o, `${k.toUpperCase()}: ${CMD_HELP[k]}`);
    else {
      out(o, 'Per ulteriori informazioni su un comando, digitare HELP nome-comando');
      for (const [n, d] of Object.entries(CMD_HELP)) out(o, `${n.toUpperCase().padEnd(11)}${d.split('.')[0]}.`);
    }
    ev(o, 'help', a);
  },
  title() {},
};
BUILTIN.chdir = BUILTIN.cd;
BUILTIN.mkdir = BUILTIN.md;
BUILTIN.rmdir = BUILTIN.rd;
BUILTIN.erase = BUILTIN.del;
BUILTIN.rename = BUILTIN.ren;

/** Filtri dopo il pipe: findstr, find, sort, more. */
function filter(cmd: string, lines: string[], o: Out): string[] | null {
  const t = tokens(cmd);
  const w = t[0]?.toLowerCase();
  if (w === 'findstr' || w === 'find') {
    const flags = t.slice(1).filter((x) => /^\/[a-z]$/i.test(x)).map((x) => x.toLowerCase());
    const pat = t.slice(1).filter((x) => !/^\/[a-z]$/i.test(x)).join(' ');
    if (!pat) {
      err(o, `${w.toUpperCase()}: parametri errati`);
      return [];
    }
    const ci = flags.includes('/i');
    const not = flags.includes('/v');
    const words = w === 'findstr' ? pat.split(' ') : [pat];
    const sel = lines.filter((l) => words.some((x) => (ci ? l.toLowerCase().includes(x.toLowerCase()) : l.includes(x))) !== not);
    o.events.push({ type: 'command', name: `win:${w}`, args: [pat], ok: sel.length > 0 });
    return sel;
  }
  if (w === 'sort') return [...lines].sort((a, b) => a.localeCompare(b));
  if (w === 'more') return lines;
  return null;
}

function runCmd(sh: Shell, raw: string, o: Out): void {
  let line = expandVars(sh, raw.trim());
  if (!line) return;
  // reindirizzamento: comando > file (o >> per aggiungere)
  let redir: { path: string; append: boolean } | null = null;
  const rm = line.match(/^(.*?)\s*(>>?)\s*("[^"]+"|\S+)\s*$/);
  if (rm && !/^echo\s*$/i.test(rm[1])) {
    redir = { path: rm[3].replace(/"/g, ''), append: rm[2] === '>>' };
    line = rm[1];
  }
  const parts = line.split('|').map((x) => x.trim());
  const first = tokens(parts[0]);
  if (!first.length) return;
  const word = first[0].toLowerCase().replace(/\.exe$/, '');
  const args = first.slice(1);
  if (args.length === 1 && args[0] === '/?') {
    const h = CMD_HELP[word];
    out(o, h ? `${word.toUpperCase()}: ${h}` : `Nessuna guida per ${word}: prova "help" o il Manuale.`);
    return;
  }
  if (GAME.includes(word)) {
    const r = sh.runBash(raw.trim());
    o.lines.push(...r.lines);
    o.events.push(...r.events);
    return;
  }
  if (word === 'exit') {
    sh.cmd = false;
    info(o, 'Torni a PowerShell.');
    ev(o, 'exit', []);
    return;
  }
  if (word === 'powershell' || word === 'pwsh') {
    sh.cmd = false;
    out(o, 'Windows PowerShell');
    out(o, 'Copyright (C) Microsoft Corporation. Tutti i diritti riservati.');
    ev(o, 'powershell', []);
    return;
  }
  if (word === 'start') {
    const t = args.find((x) => !x.startsWith('/'));
    if (!t) return;
    const k = t.toLowerCase().replace(/\.exe$/, '');
    if (EXE[k]) return void EXE[k](sh, [], o);
    err(o, `Impossibile trovare '${t}'. Verificare di aver digitato il nome correttamente, quindi riprovare.`);
    return;
  }
  // la "cd.." senza spazio funziona in cmd
  const m2 = parts[0].match(/^(cd|chdir)(\.\.|\\)$/i);
  const sink: Out = { lines: [], events: [] };
  if (m2) BUILTIN.cd(sh, [m2[2]], sink);
  else if (BUILTIN[word]) BUILTIN[word](sh, args, sink);
  else if (EXE[word] && word !== 'cmd') EXE[word](sh, args, sink);
  else if (word === 'cmd') info(sink, 'Sei già nel prompt dei comandi.');
  else {
    err(sink, `'${first[0]}' non è riconosciuto come comando interno o esterno,`);
    err(sink, 'un programma eseguibile o un file batch.');
    info(sink, 'HELP elenca i comandi del prompt; il Manuale ha le schede complete.');
    sink.events.push({ type: 'command', name: 'win:unknown', args: [first[0]], ok: false });
  }
  o.events.push(...sink.events);
  if ((sink as Out & { clear?: boolean }).clear) (o as Out & { clear?: boolean }).clear = true;
  let text = sink.lines.filter((l) => l.cls !== 'err' && l.cls !== 'info').map((l) => l.text);
  const extra = sink.lines.filter((l) => l.cls === 'err' || l.cls === 'info');
  for (const p of parts.slice(1)) {
    const r = filter(p, text, o);
    if (r === null) {
      err(o, `'${tokens(p)[0] ?? p}' non si può usare dopo il simbolo | in questo deck: prova findstr, find, sort o more.`);
      return;
    }
    text = r;
  }
  if (redir) {
    const abs = winAbs(sh, redir.path);
    const prev = redir.append ? ((sh.fs.get(abs) as { content?: string } | undefined)?.content ?? '') : '';
    sh.fs.writeFile(abs, prev + text.join('\n') + (text.length ? '\n' : ''), { owner: sh.user, group: sh.user });
    o.events.push({ type: 'command', name: 'win:redirect', args: [abs, word], ok: true });
    o.lines.push(...extra);
    return;
  }
  if (parts.length > 1) {
    o.lines.push(...extra);
    text.forEach((t) => out(o, t));
  } else o.lines.push(...sink.lines);
}


// ---------------------------------------------------------------- utenti, gruppi, permessi, condivisioni

const OK = 'Esecuzione comando riuscita.';
const cols3 = (names: string[]) => {
  const rows: string[] = [];
  for (let i = 0; i < names.length; i += 3) rows.push(names.slice(i, i + 3).map((n) => n.padEnd(25)).join('').trimEnd());
  return rows;
};
const memberOf = (sys: WinSystem, user: string) =>
  Object.entries(sys.win.groups)
    .filter(([, m]) => m.some((x) => shortWho(x.Name).toLowerCase() === user.toLowerCase()))
    .map(([g]) => g);

EXE.net = (sh, a, o) => {
  const sys = sysOf(sh);
  const sub = (a[0] ?? '').toLowerCase();
  if (!sys) return err(o, 'net: disponibile solo sul PC Windows.');
  const w = sys.win;
  const sw = a.filter((x) => x.startsWith('/')).map((x) => x.toLowerCase());
  const pos = a.slice(1).filter((x) => !x.startsWith('/'));
  if (sub === 'user' || sub === 'users') {
    if (!pos.length) {
      out(o, '');
      out(o, `Account utente per \\\\${sys.hostname}`);
      out(o, '');
      out(o, '-'.repeat(79));
      cols3(w.users.map((u) => u.Name).sort((x, y) => x.localeCompare(y))).forEach((r) => out(o, r));
      out(o, OK);
      return ev(o, 'net-user', []);
    }
    const name = pos[0];
    const u = w.users.find((x) => x.Name.toLowerCase() === name.toLowerCase());
    if (sw.includes('/add')) {
      if (u) {
        err(o, `L'account ${name} esiste già.`);
        return ev(o, 'net-user-add', [name], false);
      }
      w.users.push({ Name: name, Enabled: true, LastLogon: '', Description: '', PasswordLastSet: 'oggi' });
      (w.groups.Users ??= []).push({ ObjectClass: 'User', Name: `${sys.hostname}\\${name}`, PrincipalSource: 'Local' });
      if (pos[1] && pos[1] !== '*') info(o, 'Attenzione: una password scritta nel comando resta nella cronologia della console. Meglio "net user NOME *", che la chiede senza mostrarla.');
      out(o, OK);
      return ev(o, 'net-user-add', [name]);
    }
    if (!u) {
      err(o, 'Impossibile trovare il nome utente.');
      info(o, 'Più guida è disponibile digitando NET HELPMSG 2221.');
      return ev(o, 'net-user', [name], false);
    }
    if (sw.includes('/delete')) {
      w.users.splice(w.users.indexOf(u), 1);
      for (const g of Object.values(w.groups)) g.splice(0, g.length, ...g.filter((m) => shortWho(m.Name).toLowerCase() !== u.Name.toLowerCase()));
      out(o, OK);
      return ev(o, 'net-user-delete', [u.Name]);
    }
    const act = sw.find((x) => x.startsWith('/active:'));
    if (act) {
      const yes = /:(yes|si|sì)$/.test(act);
      if (!yes && !/:no$/.test(act)) return err(o, 'Sintassi: net user NOME /active:no (oppure /active:yes)');
      u.Enabled = yes;
      out(o, OK);
      return ev(o, 'net-user-active', [u.Name, yes ? 'yes' : 'no']);
    }
    if (pos[1] === '*') {
      out(o, 'Digitare una password per l\'utente: ********');
      out(o, 'Ridigitare la password per conferma: ********');
      u.PasswordLastSet = 'oggi';
      out(o, OK);
      return ev(o, 'net-user-password', [u.Name]);
    }
    const groups = memberOf(sys, u.Name);
    const row = (k: string, v: string) => out(o, `${k.padEnd(29)}${v}`);
    row('Nome utente', u.Name);
    row('Nome completo', u.FullName ?? '');
    row('Commento', u.Description);
    row('Account attivo', u.Enabled ? 'Sì' : 'No');
    row('Scadenza account', 'Mai');
    out(o, '');
    row('Ultima impostazione password', u.PasswordLastSet ?? '12/03/2044 10:15:02');
    row('Password modificabile', 'Sì');
    out(o, '');
    row('Ultimo accesso', u.LastLogon || 'Mai');
    out(o, '');
    row('Appartenenza a gruppi locali', groups.length ? groups.map((g) => `*${g}`).join('  ') : '*Nessuno');
    out(o, OK);
    return ev(o, 'net-user', [u.Name]);
  }
  if (sub === 'localgroup') {
    if (!pos.length) {
      out(o, '');
      out(o, `Alias per \\\\${sys.hostname}`);
      out(o, '');
      out(o, '-'.repeat(79));
      for (const g of Object.keys(w.groups).sort()) out(o, `*${g}`);
      out(o, OK);
      return ev(o, 'net-localgroup', []);
    }
    const gk = Object.keys(w.groups).find((k) => k.toLowerCase() === pos[0].toLowerCase());
    if (!gk) {
      err(o, 'Il gruppo locale specificato non esiste.');
      return ev(o, 'net-localgroup', [pos[0]], false);
    }
    const members = w.groups[gk];
    if (sw.includes('/add') || sw.includes('/delete')) {
      const who = pos[1];
      if (!who) return err(o, `Sintassi: net localgroup ${gk} NOME ${sw.includes('/add') ? '/add' : '/delete'}`);
      const canon = resolveWho(sys, who);
      if (!canon) {
        err(o, 'Impossibile trovare l\'utente o il gruppo specificato.');
        return ev(o, 'net-localgroup-change', [gk, who], false);
      }
      const has = members.findIndex((m) => m.Name.toLowerCase() === canon.toLowerCase());
      if (sw.includes('/add')) {
        if (has >= 0) return err(o, `Errore di sistema 1378. L'account specificato fa già parte del gruppo.`);
        members.push({ ObjectClass: 'User', Name: canon, PrincipalSource: 'Local' });
      } else {
        if (has < 0) return err(o, 'Errore di sistema 1377. L\'account specificato non fa parte del gruppo.');
        members.splice(has, 1);
      }
      out(o, OK);
      return ev(o, sw.includes('/add') ? 'net-localgroup-add' : 'net-localgroup-delete', [gk, shortWho(canon)]);
    }
    out(o, `Nome alias     ${gk}`);
    out(o, `Commento       ${gk === 'Administrators' ? 'Gli amministratori hanno accesso completo e illimitato al computer' : gk === 'Users' ? 'Gli utenti non possono apportare modifiche accidentali o intenzionali al sistema' : ''}`);
    out(o, '');
    out(o, 'Membri');
    out(o, '');
    out(o, '-'.repeat(79));
    for (const m of members) out(o, shortWho(m.Name) === m.Name || /^(NT AUTHORITY|BUILTIN)/.test(m.Name) ? m.Name : shortWho(m.Name));
    out(o, OK);
    return ev(o, 'net-localgroup', [gk]);
  }
  if (sub === 'share') {
    const shares = sharesOf(sys);
    if (!pos.length) {
      out(o, '');
      out(o, `${'Nome condivisione'.padEnd(19)}${'Risorsa'.padEnd(32)}Commento`);
      out(o, '');
      out(o, '-'.repeat(79));
      for (const x of shares) out(o, `${x.Name.padEnd(19)}${x.Path.padEnd(32)}${x.Description}`);
      out(o, OK);
      return ev(o, 'net-share', []);
    }
    const x = shares.find((y) => y.Name.toLowerCase() === pos[0].toLowerCase());
    if (!x) {
      err(o, 'Il nome della condivisione non esiste.');
      return ev(o, 'net-share', [pos[0]], false);
    }
    const row = (k: string, v: string) => out(o, `${k.padEnd(20)}${v}`);
    row('Nome condivisione', x.Name);
    row('Percorso', x.Path);
    row('Commento', x.Description);
    row('Utenti massimi', 'Nessun limite');
    row('Caching', 'Caching manuale di documenti');
    out(o, 'Autorizzazione');
    for (const ac of x.access) out(o, `${''.padEnd(20)}${ac.who}, ${ac.right.toUpperCase()}`);
    out(o, '');
    out(o, OK);
    return ev(o, 'net-share', [x.Name]);
  }
  if (sub === 'use') {
    const os = osOf(sh);
    const lan = os?.lan;
    const drives = lan ? (lan.drives ??= []) : [];
    const letter = pos.find((x) => /^[a-z]:$/i.test(x))?.toUpperCase();
    const remote = pos.find((x) => x.startsWith('\\\\'));
    if (letter && sw.includes('/delete')) {
      const d = drives.findIndex((x) => x.letter === letter);
      if (d < 0) {
        err(o, 'Impossibile trovare la connessione di rete.');
        return ev(o, 'net-use-delete', [letter], false);
      }
      drives.splice(d, 1);
      out(o, `${letter} è stato eliminato.`);
      out(o, '');
      return ev(o, 'net-use-delete', [letter]);
    }
    if (remote) {
      const m = /^\\\\([^\\]+)\\([^\\]+)/.exec(remote);
      if (!m || !os) return err(o, 'Sintassi: net use Z: \\\\SERVER\\Cartella');
      const at = sharesAt(os, m[1]);
      if (at.why || !at.shares?.some((x) => x.toLowerCase() === m[2].toLowerCase())) {
        err(o, at.why ? 'Errore di sistema 53.' : 'Errore di sistema 67.');
        out(o, '');
        err(o, at.why ? 'Impossibile trovare il percorso di rete.' : 'Impossibile trovare il nome della rete.');
        return ev(o, 'net-use-add', [letter ?? '', remote], false);
      }
      if (letter && drives.some((x) => x.letter === letter)) {
        err(o, 'Errore di sistema 85. Il nome del dispositivo locale è già in uso.');
        return ev(o, 'net-use-add', [letter, remote], false);
      }
      if (letter) drives.push({ letter, remote: `\\\\${m[1].toUpperCase()}\\${m[2]}` });
      out(o, OK);
      return ev(o, 'net-use-add', [letter ?? '', `\\\\${m[1].toUpperCase()}\\${m[2]}`, sw.includes('/persistent:yes') ? 'persistent' : '']);
    }
    out(o, 'Le nuove connessioni verranno memorizzate.');
    out(o, '');
    if (!drives.length) {
      out(o, "Non ci sono voci nell'elenco.");
      return ev(o, 'net-use', pos);
    }
    out(o, `${'Stato'.padEnd(17)}${'Locale'.padEnd(10)}${'Remoto'.padEnd(30)}Rete`);
    out(o, '');
    out(o, '-'.repeat(83));
    for (const d of drives) {
      const host = /^\\\\([^\\]+)/.exec(d.remote)?.[1] ?? '';
      const ok = !!os && !sharesAt(os, host).why;
      out(o, `${(ok ? 'OK' : 'Non disponibile').padEnd(17)}${d.letter.padEnd(10)}${d.remote.padEnd(30)}Microsoft Windows Network`);
    }
    out(o, OK);
    return ev(o, 'net-use', pos);
  }
  out(o, 'La sintassi del comando è:');
  out(o, '');
  out(o, 'NET [ ACCOUNTS | COMPUTER | CONFIG | CONTINUE | FILE | GROUP | HELP |');
  out(o, '      HELPMSG | LOCALGROUP | PAUSE | SESSION | SHARE | START |');
  out(o, '      STATISTICS | STOP | TIME | USE | USER | VIEW ]');
  info(o, 'Nel deck: net user, net localgroup, net share.');
};

EXE.icacls = (sh, a, o) => {
  const sys = sysOf(sh);
  if (!sys) return err(o, 'icacls: disponibile solo sul PC Windows.');
  const path = a.find((x) => !x.startsWith('/'));
  if (!path) {
    out(o, 'ICACLS nome [/grant[:r] Sid:perm[...]] [/deny Sid:perm [...]] [/remove[:g|:d]] Sid[...]] [/inheritance:e|d|r]');
    info(o, 'Esempio: icacls C:\\Dati\\Clienti /grant Segreteria:(OI)(CI)M');
    return;
  }
  const abs = winAbs(sh, path);
  const node = sh.fs.get(abs);
  const shown = psPath(sh, abs);
  if (!node) {
    err(o, `${shown}: Impossibile trovare il file specificato.`);
    out(o, 'Elaborazione completata per 0 file; elaborazione non riuscita per 1 file');
    return ev(o, 'icacls', [abs], false);
  }
  const isDir = node.type === 'dir';
  const i = a.findIndex((x) => /^\/(grant|deny|remove)(:[rgd])?$/i.test(x) || /^\/inheritance:[edr]$/i.test(x));
  if (i < 0) {
    const aces = aclOf(sys, abs);
    aces.forEach((x, k) => out(o, `${k === 0 ? shown : ' '.repeat(shown.length)} ${aceText(x, isDir)}`));
    out(o, '');
    out(o, 'Elaborazione completata per 1 file; elaborazione non riuscita per 0 file');
    return ev(o, 'icacls', [abs]);
  }
  const op = a[i].toLowerCase();
  const targets = a.slice(i + 1).filter((x) => !x.startsWith('/'));
  if (op.startsWith('/inheritance')) {
    if (op.endsWith(':d') || op.endsWith(':r')) stopInheritance(sys, abs, op.endsWith(':d'));
    else if (sys.win.acls?.[abs]) sys.win.acls[abs].noInherit = false;
    out(o, `File elaborato: ${shown}`);
    out(o, 'Elaborazione completata per 1 file; elaborazione non riuscita per 0 file');
    return ev(o, 'icacls-inheritance', [abs, op.slice(-1)]);
  }
  if (!targets.length) return err(o, `Parametro mancante dopo ${a[i]}: chi? Es. ${a[i]} Segreteria${op.startsWith('/remove') ? '' : ':M'}`);
  for (const t of targets) {
    const rx = /^(.+?):((?:\((?:OI|CI|IO|NP)\))*)\(?([A-Z]+)\)?$/i.exec(t);
    const m = op.startsWith('/remove') ? { who: t, perm: '' } : rx ? { who: rx[1], perm: rx[3] } : null;
    if (!m) {
      err(o, `Parametro non valido: ${t}. Forma: NOME:PERMESSO, es. Segreteria:M o Segreteria:(OI)(CI)M`);
      return ev(o, 'icacls-change', [abs, t], false);
    }
    const canon = resolveWho(sys, m.who);
    if (!canon) {
      err(o, `${m.who}: Nessun mapping tra nomi account e ID di sicurezza eseguito.`);
      out(o, 'Elaborazione completata per 0 file; elaborazione non riuscita per 1 file');
      return ev(o, 'icacls-change', [abs, m.who], false);
    }
    if (op.startsWith('/remove')) {
      const n = removeWho(sys, abs, canon);
      if (!n && aclOf(sys, abs).some((x) => x.who === canon)) info(o, `${shortWho(canon)} ha solo permessi ereditati (I): si tolgono sulla cartella da cui arrivano, o disattivando l'ereditarietà.`);
      ev(o, 'icacls-remove', [abs, shortWho(canon)]);
    } else {
      const right = m.perm.toUpperCase() as Right;
      if (!RIGHTS.includes(right)) {
        err(o, `Permesso non valido: ${m.perm}. Usa F, M, RX, R o W.`);
        return ev(o, 'icacls-change', [abs, t], false);
      }
      const deny = op === '/deny';
      grant(sys, abs, { who: canon, rights: right, deny, inherit: isDir });
      if (op === '/grant:r') {
        const e = sys.win.acls![abs];
        e.aces = e.aces.filter((x) => x.who !== canon || x.rights === right || x.deny);
      }
      ev(o, deny ? 'icacls-deny' : 'icacls-grant', [abs, shortWho(canon), right]);
    }
  }
  out(o, `File elaborato: ${shown}`);
  out(o, 'Elaborazione completata per 1 file; elaborazione non riuscita per 0 file');
};

WINHOOKS.cmd = runCmd;

/** I comandi interni di cmd, per il Manuale e i test. */
export const CMD_BUILTINS = Object.keys(BUILTIN);

// "cmd" dal deck Linux non esiste: lo spiega
Object.assign(COMMANDS, {
  'cmd.exe'(c: { err: (t: string) => void; info: (t: string) => void }) {
    c.err('bash: cmd.exe: comando non trovato');
    c.info('Il prompt dei comandi esiste solo su Windows: le missioni della campagna Supporto IT aprono la console direttamente sul PC.');
    return 127;
  },
});

// Active Directory estende net, whoami e shutdown, che sono definiti qui sopra.
installAd();
