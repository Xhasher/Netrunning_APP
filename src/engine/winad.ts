// Active Directory visto dall'help desk (capitolo W7): il dominio, gli utenti, i gruppi, le unità
// organizzative, gli account bloccati, il reset della password con la delega del primo livello,
// i criteri di gruppo (gpresult, gpupdate) e l'ora del dominio (w32tm, klist).
//
// Lo stato vive in os.ad. I cmdlet del modulo ActiveDirectory e GroupPolicy si registrano qui con
// addCmdlets; i programmi del prompt (gpresult, gpupdate, nltest, w32tm, klist) con WINHOOKS.exe.
// installAd() va chiamata da winos.ts dopo che ha definito net, whoami e shutdown, che qui si estendono.

import { addCmdlets, obj, parseArgs, psFilter, PsError, WINHOOKS, type Ctx, type Item, type Out, type PsObj, type WinSystem } from './pwsh';
import type { Shell } from './shell';
import type { WinOs } from './winos';

export interface AdUser {
  sam: string;
  name: string;
  given: string;
  surname: string;
  /** il contenitore: OU=Sinistri,OU=Utenti,OU=Sede,DC=orsa,DC=local */
  ou: string;
  enabled: boolean;
  locked?: boolean;
  bad?: number;
  lastBad?: string;
  pwdSet: string;
  lastLogon: string;
  /** giorni dall'ultimo accesso (per Search-ADAccount -AccountInactive) */
  idle: number;
  title?: string;
  dept?: string;
  phone?: string;
  mobile?: string;
  /** sam del responsabile */
  manager?: string;
  desc?: string;
  mustChange?: boolean;
  expired?: boolean;
}

export interface AdGroup {
  name: string;
  ou: string;
  scope: 'Global' | 'DomainLocal' | 'Universal';
  desc?: string;
  /** sam degli utenti, nomi di altri gruppi, nomi dei computer */
  members: string[];
  /** gruppo protetto (Domain Admins...): il primo livello non lo tocca */
  protected?: boolean;
}

export interface AdComputer {
  name: string;
  ou: string;
  os: string;
  enabled: boolean;
  lastLogon: string;
}

export interface AdGpo {
  name: string;
  kind: 'user' | 'computer' | 'both';
  /** dove è collegato: OU o la radice del dominio */
  links: string[];
  /** filtro di sicurezza; vuoto = Authenticated Users */
  filter?: string[];
  settings: string[];
  /** un'unità di rete che il criterio collega all'accesso */
  drive?: { letter: string; remote: string };
}

export interface AdEvent {
  TimeCreated: string;
  Id: number;
  LevelDisplayName: string;
  LogName: string;
  ProviderName?: string;
  Message: string;
}

export interface AdState {
  dns: string;
  netbios: string;
  dc: string;
  dcIp: string;
  site: string;
  ous: { name: string; dn: string; desc?: string }[];
  users: AdUser[];
  groups: AdGroup[];
  computers: AdComputer[];
  gpos: AdGpo[];
  policy: { threshold: number; duration: number; window: number; minLen: number; maxAge: number; history: number };
  /** registro di sicurezza del controller di dominio (4740, 4625...) */
  dcEvents?: AdEvent[];
  /** chi è collegato a questo PC (sam) */
  me: string;
  /** i gruppi nel "pass" dell'utente collegato: cambiano solo con un nuovo accesso */
  token?: string[];
  /** l'ultima applicazione dei criteri */
  applied?: { computer: string[]; user: string[]; deniedC: string[]; deniedU: string[]; at: string; cdn: string };
  /** secondi di differenza tra l'orologio del PC e quello del controller di dominio */
  skew?: number;
  /** da dove prende l'ora il PC */
  ntp?: 'local' | 'domhier';
  synced?: boolean;
  tickets?: string[];
  /** chi entra in ogni condivisione: \\FS01\Sinistri → gruppi */
  shareAcl?: Record<string, string[]>;
  /** dove l'help desk ha la delega (reset, sblocco, disattivazione, spostamenti) */
  delegated: string[];
  /** collegato come amministratore del dominio (sul server): niente limiti della delega */
  admin?: boolean;
  /** quello che hai fatto, per i controlli delle missioni */
  log: string[];
}

const ev = (o: Out, name: string, args: string[], ok = true): void => void o.events.push({ type: 'command', name: `win:${name}`, args, ok });
const out = (o: Out, text = ''): void => void o.lines.push({ text });
const err = (o: Out, text: string): void => void o.lines.push({ text, cls: 'err' });
const info = (o: Out, text: string): void => void o.lines.push({ text, cls: 'info' });
const osOf = (sh: Shell) => ((sh.system as WinSystem | null)?.os as WinOs | undefined) ?? null;
export const adOf = (sh: Shell): AdState | null => osOf(sh)?.ad ?? null;
const lc = (s: string) => s.toLowerCase();

const domainDn = (ad: AdState) => ad.dns.split('.').map((p) => `DC=${p}`).join(',');
export const userDn = (u: AdUser) => `CN=${u.name},${u.ou}`;
const compDn = (c: AdComputer) => `CN=${c.name},${c.ou}`;
const groupDn = (g: AdGroup) => `CN=${g.name},${g.ou}`;

/** I contenitori sopra un oggetto, dal più vicino alla radice del dominio. */
function chain(dn: string): string[] {
  const parts = dn.split(',');
  const res: string[] = [];
  for (let i = 1; i < parts.length; i++) {
    const rest = parts.slice(i).join(',');
    if (/^(OU|DC)=/i.test(rest)) res.push(rest);
  }
  return res;
}

const findUser = (ad: AdState, id: string) => {
  const k = lc(id.replace(/^.*\\/, ''));
  return ad.users.find((u) => lc(u.sam) === k || lc(userDn(u)) === k || lc(u.name) === k);
};
const findGroup = (ad: AdState, id: string) => ad.groups.find((g) => lc(g.name) === lc(id) || lc(groupDn(g)) === lc(id));
const findComp = (ad: AdState, id: string) => ad.computers.find((c) => lc(c.name) === lc(id.replace(/\$$/, '')) || lc(compDn(c)) === lc(id));

/** Tutti i gruppi di un utente o computer, anche quelli presi attraverso un altro gruppo. */
export function groupsOf(ad: AdState, principal: string, computer = false): string[] {
  const res = new Set<string>([computer ? 'Domain Computers' : 'Domain Users']);
  const todo = [lc(principal), lc(computer ? 'Domain Computers' : 'Domain Users')];
  while (todo.length) {
    const p = todo.pop()!;
    for (const g of ad.groups)
      if (g.members.some((m) => lc(m) === p) && !res.has(g.name)) {
        res.add(g.name);
        todo.push(lc(g.name));
      }
  }
  return [...res];
}

const isProtectedUser = (ad: AdState, u: AdUser) => groupsOf(ad, u.sam).some((g) => findGroup(ad, g)?.protected);

/** La delega del primo livello: solo nelle OU affidate all'help desk, mai sugli amministratori. */
function needDelegation(ad: AdState, dn: string, cmd: string, u?: AdUser): void {
  if (ad.admin) return;
  const ok = ad.delegated.some((d) => lc(dn).endsWith(lc(d)));
  if (!ok || (u && isProtectedUser(ad, u))) {
    ad.log.push(`negato:${cmd}:${u?.sam ?? dn}`);
    throw new PsError(`${cmd}: Insufficient access rights to perform the operation`);
  }
}

// ---------------------------------------------------------------- criteri di gruppo

function scopeFor(ad: AdState, kind: 'user' | 'computer', dn: string, groups: string[]): { applied: string[]; denied: string[] } {
  const where = [...chain(dn)].reverse(); // dalla radice al contenitore più vicino
  const applied: string[] = [];
  const denied: string[] = [];
  const mine = new Set(['authenticated users', ...groups.map(lc)]);
  for (const c of where)
    for (const g of ad.gpos.filter((x) => (x.kind === kind || x.kind === 'both') && x.links.some((l) => lc(l) === lc(c)))) {
      if (applied.includes(g.name) || denied.includes(g.name)) continue;
      const f = g.filter?.length ? g.filter : ['Authenticated Users'];
      (f.some((x) => mine.has(lc(x))) ? applied : denied).push(g.name);
    }
  return { applied, denied };
}

const myComputer = (sh: Shell, ad: AdState) => findComp(ad, sh.host);

/** Applica i criteri come fa Windows: computer con la sua OU di adesso, utente con il token. */
function applyGpos(sh: Shell, ad: AdState, when: string): void {
  const me = findUser(ad, ad.me);
  const comp = myComputer(sh, ad);
  const token = (ad.token ??= me ? groupsOf(ad, me.sam) : []);
  const c = comp ? scopeFor(ad, 'computer', compDn(comp), groupsOf(ad, comp.name, true)) : { applied: [], denied: [] };
  const u = me ? scopeFor(ad, 'user', userDn(me), token) : { applied: [], denied: [] };
  ad.applied = { computer: c.applied, user: u.applied, deniedC: c.denied, deniedU: u.denied, at: when, cdn: comp ? compDn(comp) : '' };
  // le unità di rete dei criteri utente
  const os = osOf(sh);
  if (os?.lan)
    for (const g of ad.gpos)
      if (g.drive && u.applied.includes(g.name)) {
        const drives = (os.lan.drives ??= []);
        if (!drives.some((d) => d.letter === g.drive!.letter)) drives.push({ ...g.drive });
      }
}

/** Lo stato all'accensione del PC: il token dell'utente e i criteri applicati all'avvio. */
export function primeAd(ad: AdState, host: string, when = '16/12/2045 alle 08:02:11'): AdState {
  const me = findUser(ad, ad.me);
  ad.token ??= me ? groupsOf(ad, me.sam) : [];
  const comp = findComp(ad, host);
  const c = comp ? scopeFor(ad, 'computer', compDn(comp), groupsOf(ad, comp.name, true)) : { applied: [], denied: [] };
  const u = me ? scopeFor(ad, 'user', userDn(me), ad.token) : { applied: [], denied: [] };
  ad.applied ??= { computer: c.applied, user: u.applied, deniedC: c.denied, deniedU: u.denied, at: when, cdn: comp ? compDn(comp) : '' };
  return ad;
}

/** Un nuovo accesso dell'utente: il token si rifà con i gruppi di adesso. */
function relogon(sh: Shell, ad: AdState): void {
  const me = findUser(ad, ad.me);
  ad.token = me ? groupsOf(ad, me.sam) : [];
  ad.tickets = [];
  applyGpos(sh, ad, 'adesso, al nuovo accesso');
}

const EXE = WINHOOKS.exe;

EXE.gpresult = (sh, a, o) => {
  const ad = adOf(sh);
  const os = osOf(sh);
  if (!ad || !os) {
    err(o, 'INFO: L\'utente non ha dati RSoP.');
    info(o, 'Questo PC non è in un dominio (WORKGROUP): i criteri di gruppo arrivano solo dal controller di dominio.');
    return ev(o, 'gpresult', a, false);
  }
  if (!a.some((x) => /^\/(r|v|z|scope)$/i.test(x))) {
    err(o, 'ERRORE: Argomento o opzione non valida. Usa gpresult /r (riepilogo), eventualmente con /scope user o /scope computer.');
    return ev(o, 'gpresult', a, false);
  }
  if (!ad.applied) applyGpos(sh, ad, '16/12/2045 alle 08:02:11');
  const ap = ad.applied!;
  const si = a.findIndex((x) => /^\/scope$/i.test(x));
  const scope = si >= 0 ? lc(a[si + 1] ?? '') : '';
  const me = findUser(ad, ad.me);
  out(o, '');
  out(o, 'Strumento Risultante criteri di gruppo (RSoP) del sistema operativo Microsoft (R) Windows (R) v2.0');
  out(o, '© Microsoft Corporation. Tutti i diritti riservati.');
  out(o, '');
  out(o, `Dati RSoP per ${ad.netbios}\\${ad.me} nel computer ${sh.host} : Modalità registrazione`);
  out(o, '-'.repeat(72));
  out(o, '');
  out(o, 'Configurazione sistema operativo:    Workstation membro');
  out(o, `Nome sito:                            ${ad.site}`);
  out(o, `Profilo locale:                       C:\\Users\\${ad.me}`);
  const list = (title: string, xs: string[], empty: string, extra?: (x: string) => string) => {
    out(o, '');
    out(o, `    ${title}`);
    out(o, `    ${'-'.repeat(title.length)}`);
    if (!xs.length) out(o, `        ${empty}`);
    for (const x of xs) {
      out(o, `        ${x}`);
      if (extra) out(o, `            ${extra(x)}`);
    }
  };
  if (scope !== 'user') {
    out(o, '');
    out(o, 'IMPOSTAZIONI COMPUTER');
    out(o, '---------------------');
    out(o, `    ${ap.cdn}`);
    out(o, `    Ultima applicazione Criteri di gruppo: ${ap.at}`);
    out(o, `    Criteri di gruppo applicati da:         ${ad.dc}.${ad.dns}`);
    list('Oggetti Criteri di gruppo applicati', ap.computer, 'N/D');
    list('Oggetti Criteri di gruppo seguenti non applicati perché filtrati', ap.deniedC, '(nessuno)', () => 'Filtro:  Accesso negato (filtro di sicurezza)');
    list('Il computer è membro dei seguenti gruppi di sicurezza', ['BUILTIN\\Administrators', 'Everyone', 'NT AUTHORITY\\Authenticated Users', ...groupsOf(ad, sh.host, true)], '');
  }
  if (scope !== 'computer') {
    out(o, '');
    out(o, 'IMPOSTAZIONI UTENTE');
    out(o, '-------------------');
    out(o, `    ${me ? userDn(me) : ad.me}`);
    out(o, `    Ultima applicazione Criteri di gruppo: ${ap.at}`);
    out(o, `    Criteri di gruppo applicati da:         ${ad.dc}.${ad.dns}`);
    list('Oggetti Criteri di gruppo applicati', ap.user, 'N/D');
    list('Oggetti Criteri di gruppo seguenti non applicati perché filtrati', ap.deniedU, '(nessuno)', () => 'Filtro:  Accesso negato (filtro di sicurezza)');
    list("L'utente è membro dei seguenti gruppi di sicurezza", ['Everyone', 'BUILTIN\\Users', 'NT AUTHORITY\\INTERACTIVE', 'NT AUTHORITY\\Authenticated Users', ...(ad.token ?? [])], '');
  }
  out(o, '');
  ev(o, 'gpresult', [scope || 'all', ...ap.computer, ...ap.user]);
};

EXE.gpupdate = (sh, a, o) => {
  const ad = adOf(sh);
  out(o, 'Aggiornamento dei criteri in corso...');
  out(o, '');
  if (!ad) {
    out(o, "L'aggiornamento dei criteri computer è stato completato.");
    out(o, "L'aggiornamento dei criteri utente è stato completato.");
    info(o, 'Questo PC non è in un dominio: si sono riletti solo i criteri locali.');
    return ev(o, 'gpupdate', a, false);
  }
  if (ad.skew && Math.abs(ad.skew) > 300) {
    err(o, "Impossibile aggiornare i criteri computer. Errore: l'ora del client e del server differiscono.");
    err(o, "Impossibile aggiornare i criteri utente.");
    return ev(o, 'gpupdate', a, false);
  }
  applyGpos(sh, ad, 'adesso');
  out(o, "L'aggiornamento dei criteri computer è stato completato.");
  out(o, "L'aggiornamento dei criteri utente è stato completato.");
  out(o, '');
  ad.log.push('gpupdate');
  ev(o, 'gpupdate', a.map(lc));
};

EXE.nltest = (sh, a, o) => {
  const ad = adOf(sh);
  const dsget = a.find((x) => /^\/dsgetdc:/i.test(x));
  const sc = a.find((x) => /^\/sc_query:/i.test(x));
  if (!dsget && !sc) {
    err(o, 'Sintassi: nltest /dsgetdc:DOMINIO (trova un controller di dominio) oppure nltest /sc_query:DOMINIO (il canale sicuro con il dominio).');
    return ev(o, 'nltest', a, false);
  }
  const dom = lc((dsget ?? sc)!.split(':')[1] ?? '');
  if (!ad || (dom !== lc(ad.dns) && dom !== lc(ad.netbios))) {
    err(o, `Recupero di DsGetDcName non riuscito: Status = 1355 0x54b ERROR_NO_SUCH_DOMAIN`);
    return ev(o, 'nltest', a, false);
  }
  if (sc) {
    out(o, 'Flags: 30 HAS_IP  HAS_TIMESERV');
    out(o, `Trusted DC Name \\\\${ad.dc}.${ad.dns}`);
    out(o, 'Trusted DC Connection Status Status = 0 0x0 NERR_Success');
    out(o, 'Il comando è stato completato');
    return ev(o, 'nltest', ['sc_query']);
  }
  out(o, `           DC: \\\\${ad.dc}.${ad.dns}`);
  out(o, `    Indirizzo: \\\\${ad.dcIp}`);
  out(o, `     Dom Name: ${ad.dns}`);
  out(o, `  Forest Name: ${ad.dns}`);
  out(o, ` Dc Site Name: ${ad.site}`);
  out(o, `Our Site Name: ${ad.site}`);
  out(o, '        Flags: PDC GC DS LDAP KDC TIMESERV WRITABLE DNS_DC DNS_DOMAIN DNS_FOREST CLOSE_SITE FULL_SECRET WS DS_8 DS_9 DS_10');
  out(o, 'Il comando è stato completato');
  ev(o, 'nltest', ['dsgetdc', ad.dc]);
};

const fmtSkew = (s: number) => `${s >= 0 ? '+' : ''}${s.toFixed(7).replace('.', ',')}s`;

EXE.w32tm = (sh, a, o) => {
  const ad = adOf(sh);
  const has = (x: string) => a.some((y) => lc(y) === x);
  if (!ad) {
    // fuori da un dominio Windows prende l'ora da Internet
    if (has('/query') && (has('/status') || has('/source'))) {
      if (has('/status')) {
        out(o, 'Indicatore di salto: 0(nessun avviso)');
        out(o, 'Strato: 4 (riferimento secondario - sincronizzato tramite (S)NTP)');
        out(o, "Ultima sincronizzazione dell'ora riuscita: 15/12/2045 22:10:41");
        out(o, 'Origine: time.windows.com,0x9');
        out(o, 'Intervallo di polling: 10 (1024s)');
      } else out(o, 'time.windows.com,0x9');
      return ev(o, 'w32tm', ['query', has('/status') ? 'status' : 'source', 'time.windows.com']);
    }
    info(o, 'Questo PC non è in un dominio: prende l\'ora da time.windows.com. Le prove con il controller di dominio si fanno sui PC dei clienti.');
    return ev(o, 'w32tm', a, false);
  }
  const src = ad.ntp === 'domhier' && ad.synced ? `${ad.dc}.${ad.dns}` : 'Local CMOS Clock';
  if (has('/query') && has('/status')) {
    out(o, 'Indicatore di salto: 0(nessun avviso)');
    out(o, `Strato: ${ad.synced ? 3 : 1} (${ad.synced ? 'riferimento secondario - sincronizzato tramite (S)NTP' : 'riferimento primario - sincronizzato tramite orologio radio'})`);
    out(o, 'Precisione: -23 (119.209ns per tick)');
    out(o, `Ultima sincronizzazione dell'ora riuscita: ${ad.synced ? '16/12/2045 09:04:12' : '04/12/2045 07:41:10'}`);
    out(o, `Origine: ${src}`);
    out(o, `Intervallo di polling: ${ad.synced ? '10 (1024s)' : '6 (64s)'}`);
    return ev(o, 'w32tm', ['query', 'status', src]);
  }
  if (has('/query') && has('/source')) {
    out(o, src);
    return ev(o, 'w32tm', ['query', 'source', src]);
  }
  const strip = a.find((x) => /^\/stripchart$/i.test(x));
  if (strip) {
    const comp = a.find((x) => /^\/computer:/i.test(x))?.split(':')[1] ?? '';
    if (!comp || ![lc(ad.dc), lc(`${ad.dc}.${ad.dns}`), ad.dcIp].includes(lc(comp))) {
      err(o, `Rilevamento di ${comp || '?'} in corso... Errore: 0x800705B4`);
      return ev(o, 'w32tm', ['stripchart', comp], false);
    }
    const n = Math.min(5, Number(a.find((x) => /^\/samples:/i.test(x))?.split(':')[1] ?? 3) || 3);
    out(o, `Rilevamento di ${comp} in corso...`);
    out(o, `Rilevamento di ${ad.dcIp}:123 in corso...`);
    out(o, `Tracciamento ${comp} [${ad.dcIp}:123].`);
    out(o, `Raccolta di ${n} campioni.`);
    out(o, "L'ora corrente è 16/12/2045 09:03:40.");
    const skew = -(ad.skew ?? 0);
    for (let i = 0; i < n; i++) out(o, `09:03:${String(40 + i * 2).padStart(2, '0')}, ${fmtSkew(skew + i * 0.0000213)}`);
    return ev(o, 'w32tm', ['stripchart', comp, String(Math.round(skew))]);
  }
  if (a.some((x) => /^\/config$/i.test(x))) {
    if (a.some((x) => /^\/syncfromflags:domhier$/i.test(x))) ad.ntp = 'domhier';
    if (!a.some((x) => /^\/update$/i.test(x))) {
      info(o, 'La configurazione è scritta ma il servizio Ora di Windows non la rilegge: aggiungi /update.');
      return ev(o, 'w32tm', ['config'], false);
    }
    out(o, 'Comando completato.');
    return ev(o, 'w32tm', ['config', ad.ntp === 'domhier' ? 'domhier' : '']);
  }
  if (a.some((x) => /^\/resync$/i.test(x))) {
    out(o, 'Invio del comando di risincronizzazione al computer locale in corso');
    if (ad.ntp !== 'domhier') {
      err(o, 'Il computer non è stato risincronizzato perché non erano disponibili dati sull\'ora.');
      return ev(o, 'w32tm', ['resync'], false);
    }
    ad.skew = 0;
    ad.synced = true;
    out(o, 'Comando completato.');
    return ev(o, 'w32tm', ['resync']);
  }
  out(o, 'w32tm /query /status   lo stato e la fonte dell\'ora');
  out(o, 'w32tm /stripchart /computer:DC01 /samples:3   la differenza con un altro computer');
  out(o, 'w32tm /config /syncfromflags:domhier /update   prendi l\'ora dal dominio');
  out(o, 'w32tm /resync   sincronizza adesso');
  ev(o, 'w32tm', a, false);
};

EXE.klist = (sh, a, o) => {
  const ad = adOf(sh);
  if (a.some((x) => lc(x) === 'purge')) {
    if (ad) ad.tickets = [];
    out(o, '');
    out(o, `ID di accesso corrente: 0:0x3e1c2`);
    out(o, '\tEliminazione di tutti i ticket:');
    out(o, '\tTicket eliminati.');
    return ev(o, 'klist', ['purge']);
  }
  const t = ad?.tickets ?? [];
  out(o, '');
  out(o, 'ID di accesso corrente: 0:0x3e1c2');
  out(o, '');
  out(o, `Ticket memorizzati nella cache: (${t.length})`);
  t.forEach((s, i) => {
    out(o, '');
    out(o, `#${i}>\tClient: ${ad!.me} @ ${ad!.dns.toUpperCase()}`);
    out(o, `\tServer: ${s} @ ${ad!.dns.toUpperCase()}`);
    out(o, '\tTipo di crittografia ticket KerbTicket: AES-256-CTS-HMAC-SHA1-96');
    out(o, '\tOra inizio: 16/12/2045 9:05:02 (locale)');
    out(o, '\tOra fine:   16/12/2045 19:05:02 (locale)');
    out(o, `\tKDC chiamato: ${ad!.dc}.${ad!.dns}`);
  });
  ev(o, 'klist', [String(t.length)]);
};

EXE.logoff = (sh, _a, o) => {
  const ad = adOf(sh);
  info(o, '(simulato) Disconnessione in corso... l\'utente accede di nuovo e la console si riapre.');
  if (ad) relogon(sh, ad);
  ev(o, 'logoff', []);
};

// ---------------------------------------------------------------- cmdlet di Active Directory

function needAd(c: Ctx, cmd: string): AdState {
  const ad = adOf(c.sh);
  if (!ad) throw new PsError(`${cmd}: Unable to contact the server. This may be because this server does not exist, it is currently down, or it does not have the Active Directory Web Services running.`);
  return ad;
}

const idOf = (c: Ctx, a: ReturnType<typeof parseArgs>): string => {
  const v = a.named.identity ?? a.pos[0]?.t;
  if (v) return v;
  const it = c.input[0];
  if (it && typeof it !== 'string') return String((it as PsObj).SamAccountName ?? (it as PsObj).DistinguishedName ?? (it as PsObj).Name ?? '');
  return '';
};

const propsWanted = (a: ReturnType<typeof parseArgs>): string[] => (a.named.properties ?? '').split(',').map((x) => x.trim()).filter(Boolean);

function userObj(ad: AdState, u: AdUser, props: string[]): PsObj {
  const base: Record<string, string | number | boolean | null> = {
    DistinguishedName: userDn(u),
    Enabled: u.enabled,
    GivenName: u.given,
    Name: u.name,
    ObjectClass: 'user',
    SamAccountName: u.sam,
    Surname: u.surname,
    UserPrincipalName: `${u.sam}@${ad.dns}`,
  };
  const extra: Record<string, string | number | boolean | null> = {
    BadLogonCount: u.bad ?? 0,
    Department: u.dept ?? '',
    Description: u.desc ?? '',
    EmailAddress: `${u.sam}@${ad.dns.replace(/\.local$/, '.it')}`,
    LastBadPasswordAttempt: u.lastBad ?? '',
    LastLogonDate: u.lastLogon,
    LockedOut: !!u.locked,
    Manager: u.manager ? (findUser(ad, u.manager) ? userDn(findUser(ad, u.manager)!) : u.manager) : '',
    MemberOf: groupsOf(ad, u.sam).filter((g) => g !== 'Domain Users').map((g) => findGroup(ad, g) ? groupDn(findGroup(ad, g)!) : g).join('\n'),
    MobilePhone: u.mobile ?? '',
    OfficePhone: u.phone ?? '',
    PasswordExpired: !!u.expired || !!u.mustChange,
    PasswordLastSet: u.pwdSet,
    Title: u.title ?? '',
  };
  const all = props.includes('*');
  for (const p of props) {
    const k = Object.keys(extra).find((x) => lc(x) === lc(p));
    if (!k && !all && !Object.keys(base).some((x) => lc(x) === lc(p))) throw new PsError(`Get-ADUser: One or more properties are invalid. Parameter name: ${p}`);
  }
  const chosen = all ? Object.keys(extra) : Object.keys(extra).filter((k) => props.some((p) => lc(p) === lc(k)));
  const o = { ...base, ...Object.fromEntries(chosen.map((k) => [k, extra[k]])) };
  return obj(o, Object.keys(o), { type: 'Microsoft.ActiveDirectory.Management.ADUser', list: true });
}

const compObj = (ad: AdState, x: AdComputer, props: string[]): PsObj => {
  const o: Record<string, string | number | boolean | null> = {
    DistinguishedName: compDn(x),
    DNSHostName: `${x.name}.${ad.dns}`,
    Enabled: x.enabled,
    Name: x.name,
    ObjectClass: 'computer',
    SamAccountName: `${x.name}$`,
  };
  const all = props.includes('*');
  if (all || props.some((p) => lc(p) === 'operatingsystem')) o.OperatingSystem = x.os;
  if (all || props.some((p) => lc(p) === 'lastlogondate')) o.LastLogonDate = x.lastLogon;
  return obj(o, Object.keys(o), { type: 'Microsoft.ActiveDirectory.Management.ADComputer', list: true });
};

const groupObj = (g: AdGroup, props: string[]): PsObj => {
  const o: Record<string, string | number | boolean | null> = {
    DistinguishedName: groupDn(g),
    GroupCategory: 'Security',
    GroupScope: g.scope,
    Name: g.name,
    ObjectClass: 'group',
    SamAccountName: g.name,
  };
  if (props.includes('*') || props.some((p) => lc(p) === 'description')) o.Description = g.desc ?? '';
  if (props.includes('*') || props.some((p) => lc(p) === 'members')) o.Members = g.members.join('\n');
  return obj(o, Object.keys(o), { type: 'Microsoft.ActiveDirectory.Management.ADGroup', list: true });
};

const AD = 'ActiveDirectory';

addCmdlets({
  'get-addomain': {
    nice: 'Get-ADDomain',
    source: AD,
    help: 'il dominio: nome DNS e NetBIOS, controller di dominio principale, contenitori predefiniti.',
    fn(c) {
      const ad = needAd(c, 'Get-ADDomain');
      const d = domainDn(ad);
      return [
        obj(
          { DNSRoot: ad.dns, NetBIOSName: ad.netbios, DistinguishedName: d, DomainMode: 'Windows2016Domain', PDCEmulator: `${ad.dc}.${ad.dns}`, ComputersContainer: `CN=Computers,${d}`, UsersContainer: `CN=Users,${d}` },
          undefined,
          { type: 'Microsoft.ActiveDirectory.Management.ADDomain', list: true },
        ),
      ];
    },
  },
  'get-addefaultdomainpasswordpolicy': {
    nice: 'Get-ADDefaultDomainPasswordPolicy',
    source: AD,
    help: 'le regole delle password del dominio: lunghezza, scadenza, cronologia e blocco dopo N tentativi.',
    fn(c) {
      const ad = needAd(c, 'Get-ADDefaultDomainPasswordPolicy');
      const p = ad.policy;
      const t = (m: number) => `00:${String(m).padStart(2, '0')}:00`;
      return [
        obj(
          { ComplexityEnabled: true, LockoutDuration: t(p.duration), LockoutObservationWindow: t(p.window), LockoutThreshold: p.threshold, MaxPasswordAge: `${p.maxAge}.00:00:00`, MinPasswordAge: '1.00:00:00', MinPasswordLength: p.minLen, PasswordHistoryCount: p.history },
          undefined,
          { type: 'Microsoft.ActiveDirectory.Management.ADDefaultDomainPasswordPolicy', list: true },
        ),
      ];
    },
  },
  'get-adorganizationalunit': {
    nice: 'Get-ADOrganizationalUnit',
    source: AD,
    params: ['Filter', 'Identity'],
    help: 'le unità organizzative (OU), le "cartelle" del dominio. -Filter * le elenca tutte.',
    fn(c) {
      const ad = needAd(c, 'Get-ADOrganizationalUnit');
      const a = parseArgs(c.toks, []);
      if (a.named.filter === undefined && !a.named.identity) throw new PsError("Get-ADOrganizationalUnit: manca -Filter. Esempio: Get-ADOrganizationalUnit -Filter * | Select-Object Name,DistinguishedName");
      const items = ad.ous.map((x) => obj({ Name: x.name, DistinguishedName: x.dn }, ['Name', 'DistinguishedName']));
      return items.filter((it) => psFilter(a.named.filter ?? '*', it));
    },
  },
  'get-aduser': {
    nice: 'Get-ADUser',
    source: AD,
    params: ['Identity', 'Filter', 'Properties', 'SearchBase'],
    help: 'un account utente del dominio, o quelli che rispettano -Filter. -Properties aggiunge LockedOut, BadLogonCount, Title...',
    examples: [
      ['Get-ADUser mferri -Properties LockedOut,BadLogonCount', 'Lo stato di blocco di un account.'],
      ["Get-ADUser -Filter \"Enabled -eq 'False'\"", 'Gli account disattivati.'],
    ],
    fn(c) {
      const ad = needAd(c, 'Get-ADUser');
      const a = parseArgs(c.toks, []);
      const props = propsWanted(a);
      if (a.named.filter !== undefined) {
        const base = a.named.searchbase;
        return ad.users
          .filter((u) => !base || lc(userDn(u)).endsWith(lc(base)))
          .map((u) => userObj(ad, u, props.includes('*') ? ['*'] : [...props, ...['LockedOut', 'Department', 'Title', 'LastLogonDate', 'Description'].filter((p) => new RegExp(p, 'i').test(a.named.filter!))]))
          .filter((it) => psFilter(a.named.filter!, it));
      }
      const id = idOf(c, a);
      if (!id) throw new PsError('Get-ADUser: indica un account (es. Get-ADUser mferri) oppure -Filter *.');
      const u = findUser(ad, id);
      if (!u) throw new PsError(`Get-ADUser: Cannot find an object with identity: '${id}' under: '${domainDn(ad)}'.`);
      return [userObj(ad, u, props)];
    },
  },
  'search-adaccount': {
    nice: 'Search-ADAccount',
    source: AD,
    params: ['LockedOut', 'AccountDisabled', 'AccountInactive', 'PasswordExpired', 'TimeSpan', 'UsersOnly'],
    switches: ['LockedOut', 'AccountDisabled', 'AccountInactive', 'PasswordExpired', 'UsersOnly'],
    help: 'cerca gli account in uno stato: -LockedOut bloccati, -AccountDisabled disattivati, -AccountInactive -TimeSpan 90 inattivi da 90 giorni.',
    fn(c) {
      const ad = needAd(c, 'Search-ADAccount');
      const a = parseArgs(c.toks, ['lockedout', 'accountdisabled', 'accountinactive', 'passwordexpired', 'usersonly']);
      const sw = a.switches;
      let sel: AdUser[];
      if (sw.has('lockedout')) sel = ad.users.filter((u) => u.locked);
      else if (sw.has('accountdisabled')) sel = ad.users.filter((u) => !u.enabled);
      else if (sw.has('passwordexpired')) sel = ad.users.filter((u) => u.expired);
      else if (sw.has('accountinactive')) {
        const days = Number((a.named.timespan ?? '').split('.')[0]);
        if (!days) throw new PsError('Search-ADAccount: con -AccountInactive serve -TimeSpan, es. -TimeSpan 90 (giorni).');
        sel = ad.users.filter((u) => u.idle >= days && u.enabled);
      } else throw new PsError('Search-ADAccount: scegli cosa cercare: -LockedOut, -AccountDisabled, -AccountInactive -TimeSpan 90 o -PasswordExpired.');
      return sel.map((u) => obj({ Name: u.name, SamAccountName: u.sam, Enabled: u.enabled, LockedOut: !!u.locked, LastLogonDate: u.lastLogon, DistinguishedName: userDn(u) }, ['Name', 'SamAccountName', 'Enabled', 'LockedOut', 'LastLogonDate']));
    },
  },
  'unlock-adaccount': {
    nice: 'Unlock-ADAccount',
    source: AD,
    params: ['Identity'],
    help: 'sblocca un account bloccato dai troppi tentativi sbagliati. Non cambia la password.',
    fn(c) {
      const ad = needAd(c, 'Unlock-ADAccount');
      const id = idOf(c, parseArgs(c.toks, []));
      const u = findUser(ad, id);
      if (!u) throw new PsError(`Unlock-ADAccount: Cannot find an object with identity: '${id}'.`);
      needDelegation(ad, userDn(u), 'Unlock-ADAccount', u);
      u.locked = false;
      u.bad = 0;
      ad.log.push(`unlock:${u.sam}`);
      return [];
    },
  },
  'set-adaccountpassword': {
    nice: 'Set-ADAccountPassword',
    source: AD,
    params: ['Identity', 'Reset', 'NewPassword'],
    switches: ['Reset'],
    help: 'cambia la password di un account. -Reset la reimposta senza conoscere quella vecchia: la console te la chiede senza mostrarla.',
    fn(c) {
      const ad = needAd(c, 'Set-ADAccountPassword');
      const a = parseArgs(c.toks, ['reset']);
      const u = findUser(ad, idOf(c, a));
      if (!u) throw new PsError(`Set-ADAccountPassword: Cannot find an object with identity: '${idOf(c, a)}'.`);
      if (!a.switches.has('reset')) throw new PsError('Set-ADAccountPassword: senza -Reset serve la password vecchia, che il tecnico non conosce (e non deve conoscere). Usa -Reset.');
      needDelegation(ad, userDn(u), 'Set-ADAccountPassword', u);
      if (a.named.newpassword !== undefined) c.o.lines.push({ text: 'Attenzione: una password scritta nel comando resta nella cronologia di PowerShell. Meglio lasciare che la console la chieda.', cls: 'info' });
      else {
        c.o.lines.push({ text: `Please enter the desired password for '${userDn(u)}'`, cls: 'dim' });
        c.o.lines.push({ text: 'Password: ****************', cls: 'dim' });
        c.o.lines.push({ text: 'Repeat Password: ****************', cls: 'dim' });
      }
      u.pwdSet = '16/12/2045 09:20:14';
      u.expired = false;
      ad.log.push(`reset:${u.sam}`);
      return [];
    },
  },
  'set-aduser': {
    nice: 'Set-ADUser',
    source: AD,
    params: ['Identity', 'ChangePasswordAtLogon', 'Description', 'Title', 'Department', 'MobilePhone'],
    help: 'cambia le proprietà di un account: -ChangePasswordAtLogon $true, -Description "testo"...',
    fn(c) {
      const ad = needAd(c, 'Set-ADUser');
      const a = parseArgs(c.toks, []);
      const u = findUser(ad, idOf(c, a));
      if (!u) throw new PsError(`Set-ADUser: Cannot find an object with identity: '${idOf(c, a)}'.`);
      needDelegation(ad, userDn(u), 'Set-ADUser', u);
      const n = a.named;
      if (n.changepasswordatlogon !== undefined) {
        if (!/^\$(true|false)$/i.test(n.changepasswordatlogon)) throw new PsError('Set-ADUser: -ChangePasswordAtLogon vuole $true o $false.');
        u.mustChange = /true/i.test(n.changepasswordatlogon);
        ad.log.push(`mustchange:${u.sam}:${u.mustChange}`);
      }
      if (n.description !== undefined) {
        u.desc = n.description;
        ad.log.push(`desc:${u.sam}`);
      }
      if (n.title !== undefined) u.title = n.title;
      if (n.department !== undefined) u.dept = n.department;
      if (n.mobilephone !== undefined) u.mobile = n.mobilephone;
      return [];
    },
  },
  'new-aduser': {
    nice: 'New-ADUser',
    source: AD,
    params: ['Name', 'GivenName', 'Surname', 'SamAccountName', 'UserPrincipalName', 'Path', 'Department', 'Title', 'AccountPassword', 'Enabled', 'ChangePasswordAtLogon', 'WhatIf'],
    switches: ['WhatIf'],
    help: "crea un account utente. Senza -Path finisce nel contenitore predefinito CN=Users; senza password nasce disattivato. -WhatIf mostra cosa farebbe senza farlo.",
    examples: [["New-ADUser -Name 'Anna Galli' -SamAccountName agalli -Department Magazzino -Path 'OU=Utenti,DC=dama,DC=local' -WhatIf", 'La prova: cosa verrebbe creato, e dove.']],
    fn(c) {
      const ad = needAd(c, 'New-ADUser');
      const a = parseArgs(c.toks, ['whatif']);
      const n = a.named;
      const name = n.name ?? a.pos[0]?.t;
      if (!name) throw new PsError('New-ADUser: manca -Name, il nome completo (es. -Name "Anna Galli").');
      const sam = n.samaccountname;
      if (!sam) throw new PsError(`New-ADUser: manca -SamAccountName per '${name}': senza, non c'è un nome con cui accedere.`);
      if (sam.length > 20) throw new PsError(`New-ADUser: SamAccountName '${sam}' è più lungo di 20 caratteri.`);
      const path = n.path ?? `CN=Users,${domainDn(ad)}`;
      if (n.path && !ad.ous.some((x) => lc(x.dn) === lc(n.path!)) && !/^CN=Users,/i.test(n.path)) throw new PsError(`New-ADUser: Directory object not found: '${n.path}'. Controlla il percorso con Get-ADOrganizationalUnit -Filter *.`);
      const dn = `CN=${name},${path}`;
      if (a.switches.has('whatif')) {
        c.o.lines.push({ text: `What if: Performing the operation "New" on target "${dn}".`, cls: 'dim' });
        c.o.events.push({ type: 'command', name: 'ps:new-aduser-whatif', args: [sam, path, n.department ?? ''], ok: true });
        ad.log.push(`whatif:${sam}:${path}`);
        return [];
      }
      if (findUser(ad, sam) || ad.users.some((u) => lc(u.sam) === lc(sam))) throw new PsError(`New-ADUser: The specified account already exists (${sam})`);
      if (ad.users.some((u) => lc(userDn(u)) === lc(dn))) throw new PsError(`New-ADUser: An attempt was made to add an object to the directory with a name that is already in use (${dn})`);
      needDelegation(ad, dn, 'New-ADUser');
      const enabled = /^\$true$/i.test(n.enabled ?? '');
      if (enabled && n.accountpassword === undefined) throw new PsError(`New-ADUser: The password does not meet the length, complexity, or history requirement of the domain. Senza -AccountPassword l'account si può creare solo disattivato.`);
      const [given, ...rest] = name.split(' ');
      ad.users.push({
        sam,
        name,
        given: n.givenname ?? given,
        surname: n.surname ?? rest.join(' '),
        ou: path,
        enabled,
        pwdSet: '',
        lastLogon: '',
        idle: 0,
        dept: n.department || undefined,
        title: n.title || undefined,
        mustChange: /^\$true$/i.test(n.changepasswordatlogon ?? ''),
      });
      ad.log.push(`new:${sam}`);
      return [];
    },
  },
  'disable-adaccount': {
    nice: 'Disable-ADAccount',
    source: AD,
    params: ['Identity'],
    help: 'disattiva un account: nessuno può più entrare, ma l\'account, i suoi gruppi e i suoi file restano.',
    fn(c) {
      const ad = needAd(c, 'Disable-ADAccount');
      const id = idOf(c, parseArgs(c.toks, []));
      const u = findUser(ad, id);
      if (!u) throw new PsError(`Disable-ADAccount: Cannot find an object with identity: '${id}'.`);
      needDelegation(ad, userDn(u), 'Disable-ADAccount', u);
      u.enabled = false;
      ad.log.push(`disable:${u.sam}`);
      return [];
    },
  },
  'enable-adaccount': {
    nice: 'Enable-ADAccount',
    source: AD,
    params: ['Identity'],
    help: 'riattiva un account disattivato.',
    fn(c) {
      const ad = needAd(c, 'Enable-ADAccount');
      const id = idOf(c, parseArgs(c.toks, []));
      const u = findUser(ad, id);
      if (!u) throw new PsError(`Enable-ADAccount: Cannot find an object with identity: '${id}'.`);
      needDelegation(ad, userDn(u), 'Enable-ADAccount', u);
      u.enabled = true;
      ad.log.push(`enable:${u.sam}`);
      return [];
    },
  },
  'get-adgroup': {
    nice: 'Get-ADGroup',
    source: AD,
    params: ['Identity', 'Filter', 'Properties'],
    help: 'un gruppo del dominio (o quelli di -Filter): ambito, categoria, descrizione con -Properties Description.',
    fn(c) {
      const ad = needAd(c, 'Get-ADGroup');
      const a = parseArgs(c.toks, []);
      const props = propsWanted(a);
      if (a.named.filter !== undefined) return ad.groups.map((g) => groupObj(g, props)).filter((it) => psFilter(a.named.filter!, it));
      const id = idOf(c, a);
      const g = findGroup(ad, id);
      if (!g) throw new PsError(`Get-ADGroup: Cannot find an object with identity: '${id}' under: '${domainDn(ad)}'.`);
      return [groupObj(g, props)];
    },
  },
  'get-adgroupmember': {
    nice: 'Get-ADGroupMember',
    source: AD,
    params: ['Identity', 'Recursive'],
    switches: ['Recursive'],
    help: 'chi c\'è in un gruppo. -Recursive entra anche nei gruppi dentro il gruppo.',
    fn(c) {
      const ad = needAd(c, 'Get-ADGroupMember');
      const a = parseArgs(c.toks, ['recursive']);
      const id = idOf(c, a);
      const g = findGroup(ad, id);
      if (!g) throw new PsError(`Get-ADGroupMember: Cannot find an object with identity: '${id}'.`);
      const res: Item[] = [];
      const seen = new Set<string>();
      const walk = (gr: AdGroup) => {
        for (const m of gr.members) {
          if (seen.has(lc(m))) continue;
          seen.add(lc(m));
          const u = findUser(ad, m);
          const sub = findGroup(ad, m);
          const pc = findComp(ad, m);
          if (sub && a.switches.has('recursive')) walk(sub);
          else if (u) res.push(obj({ name: u.name, SamAccountName: u.sam, objectClass: 'user', distinguishedName: userDn(u) }, ['name', 'SamAccountName', 'objectClass']));
          else if (sub) res.push(obj({ name: sub.name, SamAccountName: sub.name, objectClass: 'group', distinguishedName: groupDn(sub) }, ['name', 'SamAccountName', 'objectClass']));
          else if (pc) res.push(obj({ name: pc.name, SamAccountName: `${pc.name}$`, objectClass: 'computer', distinguishedName: compDn(pc) }, ['name', 'SamAccountName', 'objectClass']));
        }
      };
      walk(g);
      return res;
    },
  },
  'add-adgroupmember': {
    nice: 'Add-ADGroupMember',
    source: AD,
    params: ['Identity', 'Members'],
    help: 'aggiunge utenti (o gruppi) a un gruppo: Add-ADGroupMember -Identity Gruppo -Members utente1,utente2.',
    fn(c) {
      const ad = needAd(c, 'Add-ADGroupMember');
      const a = parseArgs(c.toks, []);
      const g = findGroup(ad, a.named.identity ?? a.pos[0]?.t ?? '');
      if (!g) throw new PsError(`Add-ADGroupMember: Cannot find an object with identity: '${a.named.identity ?? a.pos[0]?.t ?? ''}'.`);
      const raw = a.named.members ?? a.pos[1]?.t ?? '';
      if (!raw) throw new PsError('Add-ADGroupMember: manca -Members, es. -Members drusso');
      if (g.protected && !ad.admin) {
        ad.log.push(`negato:add:${g.name}`);
        throw new PsError('Add-ADGroupMember: Insufficient access rights to perform the operation');
      }
      needDelegation(ad, groupDn(g), 'Add-ADGroupMember');
      for (const m of raw.split(',').map((x) => x.trim()).filter(Boolean)) {
        const u = findUser(ad, m) ?? findGroup(ad, m) ?? findComp(ad, m);
        if (!u) throw new PsError(`Add-ADGroupMember: Cannot find an object with identity: '${m}'.`);
        const key = 'sam' in u ? u.sam : u.name;
        if (!g.members.some((x) => lc(x) === lc(key))) g.members.push(key);
        ad.log.push(`add:${g.name}:${key}`);
      }
      return [];
    },
  },
  'remove-adgroupmember': {
    nice: 'Remove-ADGroupMember',
    source: AD,
    params: ['Identity', 'Members', 'Confirm'],
    help: 'toglie utenti da un gruppo. Chiede conferma; -Confirm:$false non la chiede.',
    fn(c) {
      const ad = needAd(c, 'Remove-ADGroupMember');
      const a = parseArgs(c.toks, []);
      const g = findGroup(ad, a.named.identity ?? a.pos[0]?.t ?? '');
      if (!g) throw new PsError(`Remove-ADGroupMember: Cannot find an object with identity: '${a.named.identity ?? a.pos[0]?.t ?? ''}'.`);
      if (g.protected && !ad.admin) throw new PsError('Remove-ADGroupMember: Insufficient access rights to perform the operation');
      needDelegation(ad, groupDn(g), 'Remove-ADGroupMember');
      const raw = a.named.members ?? a.pos[1]?.t ?? '';
      if (!/\$false/i.test(c.toks.map((t) => t.t).join(' '))) c.o.lines.push({ text: `Conferma: rimuovere i membri dal gruppo '${g.name}'? [S] Sì  → S`, cls: 'dim' });
      for (const m of raw.split(',').map((x) => x.trim()).filter(Boolean)) {
        const i = g.members.findIndex((x) => lc(x) === lc(m));
        if (i < 0) throw new PsError(`Remove-ADGroupMember: '${m}' non è membro di '${g.name}'.`);
        g.members.splice(i, 1);
        ad.log.push(`remove:${g.name}:${m}`);
      }
      return [];
    },
  },
  'get-adprincipalgroupmembership': {
    nice: 'Get-ADPrincipalGroupMembership',
    source: AD,
    params: ['Identity'],
    help: 'i gruppi di un utente o di un computer (quelli diretti, compreso il gruppo principale Domain Users).',
    fn(c) {
      const ad = needAd(c, 'Get-ADPrincipalGroupMembership');
      const id = idOf(c, parseArgs(c.toks, []));
      const u = findUser(ad, id);
      const pc = u ? null : findComp(ad, id);
      if (!u && !pc) throw new PsError(`Get-ADPrincipalGroupMembership: Cannot find an object with identity: '${id}'.`);
      const key = u ? u.sam : pc!.name;
      const direct = [u ? 'Domain Users' : 'Domain Computers', ...ad.groups.filter((g) => g.members.some((m) => lc(m) === lc(key))).map((g) => g.name)];
      return direct.map((n) => {
        const g = findGroup(ad, n);
        return obj({ name: n, GroupCategory: 'Security', GroupScope: g?.scope ?? 'Global', distinguishedName: g ? groupDn(g) : `CN=${n},CN=Users,${domainDn(ad)}` }, ['name', 'GroupCategory', 'GroupScope']);
      });
    },
  },
  'get-adcomputer': {
    nice: 'Get-ADComputer',
    source: AD,
    params: ['Identity', 'Filter', 'Properties'],
    help: 'l\'account di un computer nel dominio: dove si trova (DistinguishedName), se è attivo; -Properties OperatingSystem,LastLogonDate.',
    fn(c) {
      const ad = needAd(c, 'Get-ADComputer');
      const a = parseArgs(c.toks, []);
      const props = propsWanted(a);
      if (a.named.filter !== undefined) return ad.computers.map((x) => compObj(ad, x, props.includes('*') ? ['*'] : [...props, ...['OperatingSystem', 'LastLogonDate'].filter((p) => new RegExp(p, 'i').test(a.named.filter!))])).filter((it) => psFilter(a.named.filter!, it));
      const id = idOf(c, a);
      const x = findComp(ad, id);
      if (!x) throw new PsError(`Get-ADComputer: Cannot find an object with identity: '${id}' under: '${domainDn(ad)}'.`);
      return [compObj(ad, x, props)];
    },
  },
  'move-adobject': {
    nice: 'Move-ADObject',
    source: AD,
    params: ['Identity', 'TargetPath'],
    help: 'sposta un oggetto (utente, computer) in un\'altra OU: Get-ADComputer PC | Move-ADObject -TargetPath "OU=...,DC=...".',
    fn(c) {
      const ad = needAd(c, 'Move-ADObject');
      const a = parseArgs(c.toks, []);
      const target = a.named.targetpath;
      if (!target) throw new PsError('Move-ADObject: manca -TargetPath, il DistinguishedName della OU di destinazione.');
      const ou = ad.ous.find((x) => lc(x.dn) === lc(target));
      if (!ou) throw new PsError(`Move-ADObject: Directory object not found (la OU '${target}' non esiste: copiala da Get-ADOrganizationalUnit -Filter *).`);
      const ids = c.input.length && !a.named.identity && !a.pos[0] ? c.input.map((it) => (typeof it === 'string' ? it : String((it as PsObj).DistinguishedName ?? ''))) : [a.named.identity ?? a.pos[0]?.t ?? ''];
      for (const id of ids) {
        const u = ad.users.find((x) => lc(userDn(x)) === lc(id));
        const pc = ad.computers.find((x) => lc(compDn(x)) === lc(id));
        if (!u && !pc) throw new PsError(`Move-ADObject: Cannot find an object with identity: '${id}'. -Identity vuole il DistinguishedName (o passa l'oggetto con la pipeline).`);
        needDelegation(ad, u ? userDn(u) : compDn(pc!), 'Move-ADObject', u);
        needDelegation(ad, ou.dn, 'Move-ADObject');
        if (u) u.ou = ou.dn;
        else pc!.ou = ou.dn;
        ad.log.push(`move:${u ? u.sam : pc!.name}:${ou.dn}`);
      }
      return [];
    },
  },
  'get-gpo': {
    nice: 'Get-GPO',
    source: 'GroupPolicy',
    params: ['All', 'Name'],
    switches: ['All'],
    help: 'gli oggetti Criteri di gruppo (GPO) del dominio: -All tutti, -Name uno.',
    fn(c) {
      const ad = needAd(c, 'Get-GPO');
      const a = parseArgs(c.toks, ['all']);
      const name = a.named.name ?? a.pos[0]?.t;
      const sel = name ? ad.gpos.filter((g) => lc(g.name) === lc(name)) : ad.gpos;
      if (!a.switches.has('all') && !name) throw new PsError('Get-GPO: usa -All per vederli tutti o -Name "nome".');
      if (name && !sel.length) throw new PsError(`Get-GPO: A GPO with the name ${name} was not found in the ${ad.dns} domain.`);
      return sel.map((g) =>
        obj({ DisplayName: g.name, GpoStatus: g.kind === 'user' ? 'ComputerSettingsDisabled' : g.kind === 'computer' ? 'UserSettingsDisabled' : 'AllSettingsEnabled', Applies: g.kind === 'user' ? 'Utenti' : g.kind === 'computer' ? 'Computer' : 'Computer e utenti', Links: g.links.map((l) => l.split(',')[0]).join(', '), Filter: (g.filter?.length ? g.filter : ['Authenticated Users']).join(', ') }, ['DisplayName', 'Applies', 'Links', 'Filter']),
      );
    },
  },
  'get-gpinheritance': {
    nice: 'Get-GPInheritance',
    source: 'GroupPolicy',
    params: ['Target'],
    help: 'quali GPO valgono per una OU: quelle collegate lì e quelle ereditate dai contenitori sopra.',
    fn(c) {
      const ad = needAd(c, 'Get-GPInheritance');
      const a = parseArgs(c.toks, []);
      const t = a.named.target ?? a.pos[0]?.t ?? '';
      const isCn = /^CN=/i.test(t);
      if (!ad.ous.some((x) => lc(x.dn) === lc(t)) && lc(t) !== lc(domainDn(ad)) && !isCn) throw new PsError(`Get-GPInheritance: The specified target '${t}' was not found.`);
      const here = ad.gpos.filter((g) => g.links.some((l) => lc(l) === lc(t))).map((g) => g.name);
      const up = [...chain(`X=x,${t}`)].filter((x) => lc(x) !== lc(t)).reverse();
      const inh = isCn ? ad.gpos.filter((g) => g.links.some((l) => lc(l) === lc(domainDn(ad)))).map((g) => g.name) : [...up, t].flatMap((x) => ad.gpos.filter((g) => g.links.some((l) => lc(l) === lc(x))).map((g) => g.name));
      return [obj({ Name: t.split(',')[0].replace(/^\w+=/, ''), ContainerType: isCn ? 'Container (non si possono collegare GPO)' : lc(t) === lc(domainDn(ad)) ? 'Domain' : 'OU', Path: t, GpoInheritanceBlocked: 'No', GpoLinks: here.join(', ') || '(nessuna)', InheritedGpoLinks: inh.join(', ') || '(nessuna)' }, undefined, { list: true })];
    },
  },
});

// ---------------------------------------------------------------- il registro del controller di dominio

WINHOOKS.remoteEvents = (sh, computer) => {
  const ad = adOf(sh);
  if (!ad) return null;
  const k = lc(computer);
  if (k !== lc(ad.dc) && k !== lc(`${ad.dc}.${ad.dns}`)) return null;
  return ad.dcEvents ?? [];
};

// ---------------------------------------------------------------- net, whoami, shutdown /l, riavvio

/** Estende i comandi definiti in winos.ts: va chiamata dopo che li ha creati. */
export function installAd(): void {
  const net = EXE.net;
  EXE.net = (sh, a, o) => {
    const ad = adOf(sh);
    const sub = lc(a[0] ?? '');
    const dom = a.some((x) => lc(x) === '/domain');
    const pos = a.slice(1).filter((x) => !x.startsWith('/'));
    if (ad && dom && (sub === 'user' || sub === 'users')) {
      out(o, `La richiesta verrà elaborata dal controller di dominio per il dominio ${ad.dns}.`);
      out(o, '');
      if (!pos.length) {
        out(o, `Account utente per \\\\${ad.dc}.${ad.dns}`);
        out(o, '');
        out(o, '-'.repeat(79));
        const names = ad.users.map((u) => u.sam).sort();
        for (let i = 0; i < names.length; i += 3) out(o, names.slice(i, i + 3).map((x) => x.padEnd(25)).join('').trimEnd());
        out(o, 'Esecuzione comando riuscita.');
        return ev(o, 'net-user-domain', []);
      }
      const u = findUser(ad, pos[0]);
      if (!u) {
        err(o, 'Impossibile trovare il nome utente.');
        out(o, '');
        out(o, 'Per ulteriori informazioni, digitare NET HELPMSG 2221.');
        return ev(o, 'net-user-domain', [pos[0]], false);
      }
      const row = (k: string, v: string) => out(o, `${k.padEnd(31)}${v}`);
      row('Nome utente', u.sam);
      row('Nome completo', u.name);
      row('Commento', u.desc ?? '');
      row('Account attivo', !u.enabled ? 'No' : u.locked ? 'Bloccato' : 'Sì');
      row('Scadenza account', 'Mai');
      out(o, '');
      row('Ultima impostazione password', u.pwdSet);
      row('Scadenza password', u.mustChange ? 'Al prossimo accesso' : 'tra ' + ad.policy.maxAge + ' giorni dall\'ultima impostazione');
      row('Password modificabile', 'Sì');
      row('Password richiesta', 'Sì');
      row("L'utente può cambiare password", 'Sì');
      out(o, '');
      row('Ultimo accesso', u.lastLogon);
      out(o, '');
      const gs = groupsOf(ad, u.sam);
      row('Appartenenze a gruppi globali', gs.map((g) => `*${g}`).join('  '));
      out(o, 'Esecuzione comando riuscita.');
      return ev(o, 'net-user-domain', [u.sam, u.locked ? 'locked' : u.enabled ? 'active' : 'disabled']);
    }
    if (ad && dom && sub === 'group') {
      out(o, `La richiesta verrà elaborata dal controller di dominio per il dominio ${ad.dns}.`);
      out(o, '');
      if (!pos.length) {
        out(o, `Account gruppo per \\\\${ad.dc}.${ad.dns}`);
        out(o, '-'.repeat(79));
        for (const g of ad.groups) out(o, `*${g.name}`);
        out(o, 'Esecuzione comando riuscita.');
        return ev(o, 'net-group-domain', []);
      }
      const g = findGroup(ad, pos.join(' '));
      if (!g) {
        err(o, 'Impossibile trovare il nome del gruppo.');
        return ev(o, 'net-group-domain', [pos.join(' ')], false);
      }
      out(o, `Nome gruppo     ${g.name}`);
      out(o, `Commento        ${g.desc ?? ''}`);
      out(o, '');
      out(o, 'Membri');
      out(o, '');
      out(o, '-'.repeat(79));
      out(o, g.members.join('   '));
      out(o, 'Esecuzione comando riuscita.');
      return ev(o, 'net-group-domain', [g.name]);
    }
    if (ad && dom && sub === 'accounts') {
      const p = ad.policy;
      out(o, `La richiesta verrà elaborata dal controller di dominio per il dominio ${ad.dns}.`);
      out(o, '');
      const row = (k: string, v: string | number) => out(o, `${k.padEnd(58)}${v}`);
      row('Durata minima password (giorni):', 1);
      row('Durata massima password (giorni):', p.maxAge);
      row('Lunghezza minima password:', p.minLen);
      row('Lunghezza della cronologia password:', p.history);
      row('Soglia di blocco:', p.threshold);
      row('Durata blocco (minuti):', p.duration);
      row('Finestra di osservazione blocco (minuti):', p.window);
      row('Ruolo computer:', 'WORKSTATION');
      out(o, 'Esecuzione comando riuscita.');
      return ev(o, 'net-accounts-domain', [String(p.threshold)]);
    }
    if (ad && sub === 'use') {
      const remote = pos.find((x) => x.startsWith('\\\\'));
      if (remote) {
        if (ad.skew && Math.abs(ad.skew) > 300) {
          err(o, 'Errore di sistema 1398.');
          out(o, '');
          err(o, "C'è una differenza di orario e/o data tra il client e il server.");
          out(o, '');
          return ev(o, 'net-use-add', [pos.find((x) => /^[a-z]:$/i.test(x))?.toUpperCase() ?? '', remote, '1398'], false);
        }
        const m = /^\\\\([^\\]+)\\([^\\]+)/.exec(remote);
        const key = m ? `\\\\${m[1].toUpperCase()}\\${lc(m[2])}` : '';
        const acl = Object.entries(ad.shareAcl ?? {}).find(([k]) => lc(k) === lc(key))?.[1];
        if (acl && !acl.some((g) => (ad.token ??= groupsOf(ad, ad.me)).some((t) => lc(t) === lc(g)) || lc(g) === 'domain users')) {
          err(o, 'Errore di sistema 5.');
          out(o, '');
          err(o, 'Accesso negato.');
          out(o, '');
          return ev(o, 'net-use-add', [pos.find((x) => /^[a-z]:$/i.test(x))?.toUpperCase() ?? '', remote, '5'], false);
        }
        const t = (ad.tickets ??= []);
        if (!t.includes('krbtgt/' + ad.dns.toUpperCase())) t.push('krbtgt/' + ad.dns.toUpperCase());
        if (m && !t.includes(`cifs/${m[1].toUpperCase()}`)) t.push(`cifs/${m[1].toUpperCase()}`);
      }
    }
    return net(sh, a, o);
  };

  const whoami = EXE.whoami;
  EXE.whoami = (sh, a, o) => {
    const ad = adOf(sh);
    if (!ad) return whoami(sh, a, o);
    const me = findUser(ad, ad.me);
    if (a.some((x) => /^\/upn$/i.test(x))) out(o, `${ad.me}@${ad.dns}`);
    else if (a.some((x) => /^\/fqdn$/i.test(x))) out(o, me ? userDn(me) : ad.me);
    else if (a.some((x) => /^\/groups$/i.test(x))) {
      out(o, 'INFORMAZIONI GRUPPO');
      out(o, '-------------------');
      for (const g of ['Everyone', 'BUILTIN\\Users', 'NT AUTHORITY\\INTERACTIVE', 'NT AUTHORITY\\Authenticated Users', ...(ad.token ?? (me ? groupsOf(ad, me.sam) : [])).map((x) => `${ad.netbios}\\${x}`)]) out(o, g);
    } else out(o, `${lc(ad.netbios)}\\${lc(ad.me)}`);
    ev(o, 'whoami', a);
  };

  const shutdown = EXE.shutdown;
  EXE.shutdown = (sh, a, o) => {
    if (a.some((x) => /^[/-]l$/i.test(x))) return EXE.logoff(sh, [], o);
    return shutdown(sh, a, o);
  };

  const reboot = WINHOOKS.reboot;
  WINHOOKS.reboot = (sh, o) => {
    reboot?.(sh, o);
    const ad = adOf(sh);
    if (ad) relogon(sh, ad);
  };
}
