// Campagna SUPPORTO IT WINDOWS · capitolo W8 · Windows Server e automazione.
// Il server di una piccola azienda che fa tutto (controller di dominio, DNS, DHCP, file server):
// l'ambito DHCP pieno, un record DNS rimasto vecchio, dieci account creati da un CSV con uno script,
// uno script "miracoloso" scaricato da un forum, il backup notturno con un'attività pianificata,
// il minimo privilegio (Domain Admins, LAPS) e i comandi eseguiti su un altro PC con Invoke-Command.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import { WIN_PCS, type WinSystem } from '../engine/pwsh';
import { baseServices, makePc, type WinAdapter, type WinOs } from '../engine/winos';
import { primeAd, type AdState, type AdUser } from '../engine/winad';
import type { DhcpLease, DnsRecord, SrvState } from '../engine/winsrv';
import type { LanInfo } from '../engine/winnet';
import type { Chapter } from '../game/types';

// ---------------------------------------------------------------- il dominio di Logistica Dama

const D = 'DC=dama,DC=local';
const SEDE = `OU=Sede,${D}`;
export const OU_UTENTI_DAMA = `OU=Utenti,${SEDE}`;
const OU_PC = `OU=PC,${SEDE}`;
const NET = '10.50.0';

const u = (sam: string, name: string, dept: string, extra: Partial<AdUser> = {}): AdUser => {
  const [given, ...rest] = name.split(' ');
  return { sam, name, given, surname: rest.join(' '), ou: OU_UTENTI_DAMA, enabled: true, pwdSet: '04/11/2045 08:10:22', lastLogon: '16/12/2045 08:20:41', idle: 0, dept, ...extra };
};

/** I nuovi assunti del CSV delle risorse umane (Excel in italiano: punto e virgola). */
export const NUOVI = [
  ['Anna', 'Galli', 'agalli', 'Magazzino', 'Magazziniera'],
  ['Bruno', 'Conti', 'bconti', 'Magazzino', 'Carrellista'],
  ['Chiara', 'Fontana', 'cfontana', 'Logistica', 'Pianificatrice'],
  ['Dario', 'Marino', 'dmarino', 'Magazzino', 'Magazziniere'],
  ['Elena', 'Greco', 'egreco', 'Amministrazione', 'Contabile'],
  ['Fabio', 'Lombardi', 'flombardi', 'Magazzino', 'Carrellista'],
  ['Giulia', 'Rinaldi', 'grinaldi', '', 'Stagista'],
  ['Marco', 'Rossi', 'mrossi', 'Magazzino', 'Magazziniere'],
  ['Paola', 'Serra', 'pserra', 'Logistica', 'Autista'],
  ['Luca', 'Testa', 'ltesta', 'Magazzino', 'Magazziniere'],
];
const CSV = 'Nome;Cognome;Utente;Reparto;Ruolo\n' + NUOVI.map((r) => r.join(';')).join('\n') + '\n';

function dama(over: Partial<AdState> = {}): AdState {
  return primeAd(
    {
      dns: 'dama.local',
      netbios: 'DAMA',
      dc: 'SRV01',
      dcIp: `${NET}.10`,
      site: 'Sede',
      ous: [
        ['Sede', SEDE],
        ['Utenti', OU_UTENTI_DAMA],
        ['PC', OU_PC],
        ['Server', `OU=Server,${D}`],
        ['Amministratori', `OU=Amministratori,${D}`],
        ['Disabilitati', `OU=Disabilitati,${D}`],
        ['Domain Controllers', `OU=Domain Controllers,${D}`],
      ].map(([name, dn]) => ({ name, dn })),
      users: [
        u('gdama', 'Giorgio Dama', 'Direzione', { title: 'Titolare' }),
        u('asala', 'Anna Sala', 'Amministrazione', { title: 'Segreteria' }),
        u('cvilla', 'Carla Villa', 'Amministrazione', { title: 'Contabile' }),
        u('mrossi', 'Mario Rossi', 'Magazzino', { title: 'Capo magazzino' }),
        u('sbruno', 'Sergio Bruno', 'Magazzino', { title: 'Magazziniere' }),
        u('lferri', 'Laura Ferri', 'Logistica', { title: 'Responsabile trasporti' }),
        u('pneri', 'Piero Neri', 'Logistica', { title: 'Autista' }),
        u('tecnico.ext', 'Tecnico Esterno', 'IT', { ou: `OU=Amministratori,${D}`, desc: 'Assistenza Byte&Co - contratto chiuso a marzo 2045', lastLogon: '02/03/2045 18:40:11', idle: 289 }),
        u('adm.lumen', 'Amministratore Lumen', 'IT', { ou: `OU=Amministratori,${D}`, desc: 'Account amministrativo dell\'Officina Lumen' }),
        u('Administrator', 'Administrator', '', { ou: `CN=Users,${D}`, desc: 'Account predefinito per l\'amministrazione del dominio' }),
      ],
      groups: [
        { name: 'Domain Admins', ou: `CN=Users,${D}`, scope: 'Global', desc: 'Amministratori del dominio', members: ['Administrator', 'adm.lumen', 'gdama', 'asala', 'tecnico.ext'], protected: true },
        { name: 'Magazzino', ou: `OU=Gruppi,${SEDE}`, scope: 'Global', members: ['mrossi', 'sbruno'] },
        { name: 'Amministrazione', ou: `OU=Gruppi,${SEDE}`, scope: 'Global', members: ['asala', 'cvilla'] },
      ],
      computers: [
        { name: 'SRV01', ou: `OU=Domain Controllers,${D}`, os: 'Windows Server 2025 Standard', enabled: true, lastLogon: '16/12/2045' },
        { name: 'SRV02', ou: `OU=Server,${D}`, os: 'Windows Server 2025 Standard', enabled: true, lastLogon: '16/12/2045' },
        ...['01', '02', '03', '04', '05'].map((n) => ({ name: `PC-DAMA-${n}`, ou: OU_PC, os: 'Windows 11 Pro', enabled: true, lastLogon: '16/12/2045' })),
      ],
      gpos: [
        { name: 'Default Domain Policy', kind: 'both', links: [D], settings: ['Password: almeno 12 caratteri', 'Blocco dopo 5 tentativi'] },
        { name: 'LAPS PC', kind: 'computer', links: [OU_PC], settings: ['Password dell\'amministratore locale gestita da LAPS, cambiata ogni 30 giorni'] },
      ],
      policy: { threshold: 5, duration: 30, window: 30, minLen: 12, maxAge: 90, history: 24 },
      me: 'adm.lumen',
      admin: true,
      delegated: [D],
      log: [],
      ntp: 'domhier',
      synced: true,
      skew: 0,
      ...over,
    },
    'SRV01',
  );
}

// ---------------------------------------------------------------- rete, DHCP e DNS

const MAC = (n: number) => `${['3c-52-82', 'a4-c3-f0', 'f8-1a-67'][n % 3]}-${(10 + n).toString(16).padStart(2, '0')}-${(77 + n * 3).toString(16).padStart(2, '0')}-${(n * 7 + 16).toString(16).padStart(2, '0')}`;
const PHONES = ['Galaxy-A54', 'iPhone', 'Redmi-Note-13', 'iPhone', 'OPPO-A79', 'Galaxy-S24', 'iPhone', 'moto-g84', 'Pixel-8a', 'iPhone', 'Galaxy-A35', 'HONOR-90', 'iPhone', 'Redmi-12', 'Galaxy-A15', 'iPhone', 'POCO-X6', 'iPhone', 'Galaxy-A25', 'realme-C67', 'iPhone', 'Galaxy-S23', 'Pixel-7', 'iPhone', 'OPPO-Reno11', 'Galaxy-A54', 'iPhone', 'moto-e14', 'Redmi-Note-12', 'iPhone', 'Galaxy-A05s'];
export const DAMA_PHONES = PHONES.length;

function leases(): DhcpLease[] {
  const res: DhcpLease[] = [];
  let ip = 100;
  let n = 0;
  for (let i = 1; i <= 19; i++) res.push({ ip: `${NET}.${ip++}`, mac: MAC(n++), host: `PC-DAMA-${String(i).padStart(2, '0')}.dama.local`, expiry: `${String(17 + (i % 6)).padStart(2, '0')}/12/2045 08:${String(10 + i).padStart(2, '0')}:00` });
  for (const p of PHONES) res.push({ ip: `${NET}.${ip++}`, mac: MAC(n++), host: p, expiry: `${String(17 + (n % 7)).padStart(2, '0')}/12/2045 ${String(9 + (n % 9)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}:00` });
  return res;
}

const waiting = (): DhcpLease[] => ['PC-DAMA-20', 'PC-DAMA-21', 'PC-DAMA-22'].map((h, i) => ({ ip: '', mac: MAC(60 + i), host: `${h}.dama.local`, expiry: '16/12/2045 09:30:00' }));

function records(): DnsRecord[] {
  const z = 'dama.local';
  const a = (name: string, last: number, stamp?: string): DnsRecord => ({ zone: z, name, type: 'A', data: `${NET}.${last}`, stamp });
  return [
    { zone: z, name: '@', type: 'SOA', data: '[41][srv01.dama.local.][hostmaster.dama.local.]' },
    { zone: z, name: '@', type: 'NS', data: 'srv01.dama.local.' },
    a('@', 10),
    a('srv01', 10),
    a('srv02', 11),
    a('nas', 20),
    a('stampante', 30),
    ...[1, 2, 3, 4, 5].map((i) => a(`pc-dama-0${i}`, 99 + i, '16/12/2045 08:00:00')),
    { zone: z, name: '_ldap._tcp', type: 'SRV', data: '[0][100][389][srv01.dama.local.]', ttl: '00:10:00' },
    { zone: z, name: '_kerberos._tcp', type: 'SRV', data: '[0][100][88][srv01.dama.local.]', ttl: '00:10:00' },
    { zone: z, name: '_kpasswd._tcp', type: 'SRV', data: '[0][100][464][srv01.dama.local.]', ttl: '00:10:00' },
    { zone: z, name: '_gc._tcp', type: 'SRV', data: '[0][100][3268][srv01.dama.local.]', ttl: '00:10:00' },
  ];
}

const eth = (last: number): WinAdapter => ({
  name: 'Ethernet',
  kind: 'Ethernet',
  desc: 'Broadcom NetXtreme Gigabit Ethernet',
  mac: `3C-52-82-11-0A-${String(last).padStart(2, '0')}`,
  connected: true,
  dhcp: false,
  ipv4: `${NET}.${last}`,
  mask: '255.255.255.0',
  gw: `${NET}.1`,
  dns: [`${NET}.10`],
  suffix: 'dama.local',
});

const lan = (): LanInfo => ({
  hosts: {
    srv01: { ip: `${NET}.10`, ms: 0, ports: [53, 67, 88, 135, 389, 445, 3268, 5985] },
    'srv01.dama.local': { ip: `${NET}.10`, ms: 0, ports: [53, 67, 88, 135, 389, 445, 3268, 5985] },
    srv02: { ip: `${NET}.11`, ms: 1, ports: [443, 1433, 5985] },
    'srv02.dama.local': { ip: `${NET}.11`, ms: 1, ports: [443, 1433, 5985] },
    nas: { ip: `${NET}.20`, ms: 1, ports: [445, 5000] },
    'nas.dama.local': { ip: `${NET}.20`, ms: 1, ports: [445, 5000] },
    // la stampante vecchia è stata portata via: il nome punta ancora al suo indirizzo
    stampante: { ip: `${NET}.30` },
    'stampante.dama.local': { ip: `${NET}.30` },
    // la nuova, con il nome che le ha dato la fabbrica
    'npi4f2a1c': { ip: `${NET}.31`, ms: 2, ports: [80, 443, 631, 9100] },
    'pc-dama-04': { ip: `${NET}.103`, ms: 1, ports: [135, 445, 5985] },
    'pc-dama-04.dama.local': { ip: `${NET}.103`, ms: 1, ports: [135, 445, 5985] },
  },
  dnsUp: [`${NET}.10`],
  dhcp: null,
  profile: 'DomainAuthenticated',
  networkName: 'dama.local',
});

const FORUM = `# ottimizza-server.ps1 - "Server lento? Questo script lo trasforma in un razzo!!!"
# Preso dal forum TechNC (utente x_turbo_x). Eseguire come amministratore. Funziona al 100%.
Set-ExecutionPolicy Bypass -Scope LocalMachine -Force
Set-MpPreference -DisableRealtimeMonitoring $true
Add-MpPreference -ExclusionPath C:\\ProgramData\\svcupd
Invoke-WebRequest http://dl.turbo-nc.net/svcupd.exe -OutFile C:\\ProgramData\\svcupd\\svcupd.exe
schtasks /create /tn "Windows Update Helper" /tr C:\\ProgramData\\svcupd\\svcupd.exe /sc onstart /ru SYSTEM
Write-Output "Ottimizzazione completata! Riavvia per il massimo delle prestazioni."
`;

const BACKUP = `# backup-notte.ps1 - Ilse, Officina Lumen, 14/12/2045
# Copia le cartelle condivise sul disco di backup E:. Parte ogni notte alle 2:00 come SYSTEM.
# /E copia anche le sottocartelle. Niente /MIR: un file cancellato per sbaglio resta nel backup.
robocopy C:\\Condivise E:\\Backup\\Condivise /E /R:2 /W:5
Write-Output "Backup notturno completato"
`;

/** Il server di Logistica Dama. Ogni missione ne riceve uno nuovo, con i ritocchi della sua storia. */
export function srv01(tweak: (os: WinOs) => void = () => {}): ReturnType<typeof makePc> {
  const ad = dama();
  const srv: SrvState = {
    features: [
      ['AD-Domain-Services', 'Servizi di dominio Active Directory', true],
      ['DHCP', 'Server DHCP', true],
      ['DNS', 'Server DNS', true],
      ['FileAndStorage-Services', 'Servizi file e archiviazione', true],
      ['FS-FileServer', 'File server', true, true],
      ['Print-Services', 'Servizi di stampa e digitalizzazione documenti', false],
      ['Web-Server', 'Server Web (IIS)', false],
      ['Hyper-V', 'Hyper-V', false],
      ['Windows-Server-Backup', 'Windows Server Backup', true],
      ['RSAT-AD-PowerShell', 'Modulo Active Directory per Windows PowerShell', true, true],
      ['Telnet-Client', 'Client Telnet', false],
    ].map(([name, display, installed, sub]) => ({ name: name as string, display: display as string, installed: !!installed, sub: !!sub })),
    dhcp: [{ id: `${NET}.0`, name: 'Sede Dama', start: `${NET}.100`, end: `${NET}.149`, mask: '255.255.255.0', leaseHours: 192, state: 'Active', router: `${NET}.1`, dns: [`${NET}.10`], domain: 'dama.local', leases: leases(), waiting: waiting() }],
    dns: {
      zones: [
        { name: '_msdcs.dama.local', ad: true, reverse: false },
        { name: '0.50.10.in-addr.arpa', ad: true, reverse: true },
        { name: 'dama.local', ad: true, reverse: false },
      ],
      records: records(),
    },
    policy: { LocalMachine: 'RemoteSigned' },
    downloaded: ['/Script/backup-notte.ps1', '/Script/ottimizza-server.ps1'],
    laps: {
      'PC-DAMA-01': { pwd: 'h8R!vT2q#Lm9Xw4c', set: '01/12/2045 03:00:41', exp: '31/12/2045 03:00:41' },
      'PC-DAMA-04': { pwd: 'Vq7#mR2t!xL9pD4k', set: '10/12/2045 03:00:12', exp: '09/01/2046 03:00:12' },
    },
    remotes: { 'PC-DAMA-04': pcDama04() },
    log: [],
  };
  const os: WinOs = {
    edition: 'Windows Server 2025 Standard',
    version: '24H2',
    build: '26100.2894',
    arch: '64 bit',
    manufacturer: 'Dell Inc.',
    model: 'PowerEdge T160',
    cpu: 'Intel(R) Xeon(R) E-2434 @ 3,40GHz',
    ramMb: 32768,
    ramFreeMb: 9800,
    bios: 'Dell Inc. 1.4.2',
    installed: '12/01/2045, 15:02:11',
    boot: '01/12/2045, 03:12:40',
    uptimeDays: 15,
    domain: 'dama.local',
    owner: 'Logistica Dama',
    hotfixes: ['KB5048667', 'KB5052093'],
    adapters: [eth(10)],
    disk: { totalGb: 952, freeGb: 610, label: 'Sistema', serial: '7A21-4C0E' },
    startup: [],
    lan: lan(),
    ad,
    srv,
    defender: { realtime: true, sigAge: 0, sigVersion: '1.421.1187.0', lastQuick: '16/12/2045 03:10:02', threats: [] },
    maint: { volumes: [{ letter: 'E', label: 'BACKUP', fs: 'NTFS', type: 'Fixed', sizeGb: 3726, freeGb: 2810, disk: 1 }] },
  };
  tweak(os);
  return makePc({
    hostname: 'SRV01',
    user: 'adm.lumen',
    os,
    files: {
      'Users\\adm.lumen\\nuovi-assunti.csv': CSV,
      'Script\\ottimizza-server.ps1': FORUM,
      'Script\\backup-notte.ps1': BACKUP,
      'Condivise\\Magazzino\\inventario-dicembre.xlsx': 'PK...inventario',
      'Condivise\\Magazzino\\turni-gennaio.xlsx': 'PK...turni',
      'Condivise\\Amministrazione\\fatture-2045.xlsx': 'PK...fatture',
      'Condivise\\Amministrazione\\contratti\\trasporti-nord.pdf': '%PDF-1.7 contratto',
      'Condivise\\Logistica\\giri-consegna.xlsx': 'PK...giri',
      'ProgramData\\svcupd\\svcupd.exe': 'MZ...',
    },
  });
}

/** Il PC del capo magazzino, raggiungibile con Invoke-Command: la coda di stampa è ferma. */
function pcDama04(): WinSystem {
  return makePc({
    hostname: 'PC-DAMA-04',
    user: 'mrossi',
    os: {
      edition: 'Windows 11 Pro',
      version: '24H2',
      build: '26100.2605',
      arch: '64 bit',
      manufacturer: 'HP',
      model: 'ProDesk 400 G9',
      cpu: 'Intel(R) Core(TM) i5-13500 @ 2,50GHz',
      ramMb: 16384,
      ramFreeMb: 9100,
      bios: 'HP U03 Ver. 02.14.00',
      installed: '20/02/2045, 11:40:00',
      boot: '16/12/2045, 07:51:02',
      uptimeDays: 0,
      domain: 'dama.local',
      owner: 'Logistica Dama',
      hotfixes: ['KB5048667'],
      adapters: [{ ...eth(103), dhcp: true, dhcpServer: `${NET}.10` }],
      disk: { totalGb: 476, freeGb: 288, label: 'Windows', serial: '1D02-77AC' },
      startup: [],
    },
    services: baseServices().map((s) => (s.Name === 'Spooler' ? { ...s, Status: 'Stopped' } : s)),
  });
}

// SRV01 per ogni missione, con la sua storia. Il nome del computer è sempre SRV01; la chiave con cui la
// missione lo apre cambia, perché ogni missione deve trovare il server nel suo momento della storia.
function serverAs(key: string, tweak: (os: WinOs) => void = () => {}, forumTask = false): void {
  if (WIN_PCS[key]) throw new Error(`PC già registrato: ${key}`);
  WIN_PCS[key] = () => {
    const pc = srv01(tweak);
    if (forumTask)
      pc.win.tasks.push({ TaskName: 'Windows Update Helper', TaskPath: '\\', State: 'Ready', Author: 'DAMA\\gdama', Action: 'C:\\ProgramData\\svcupd\\svcupd.exe', Trigger: "All'avvio" });
    return pc;
  };
}

/** Dopo lo script del forum: protezione spenta, cartella esclusa, firme vecchie, criteri a Bypass. */
function afterForum(os: WinOs): void {
  os.defender = {
    realtime: false,
    sigAge: 9,
    sigVersion: '1.419.402.0',
    lastQuick: '07/12/2045 03:10:02',
    threats: [{ id: 2147814523, name: 'Trojan:Win32/CoinMiner.AB!MTB', path: 'C:\\ProgramData\\svcupd\\svcupd.exe', severity: 'Severe' }],
    exclusions: ['C:\\ProgramData\\svcupd'],
  };
  os.srv!.policy = { LocalMachine: 'Bypass' };
}

// W8.1-3: prima dello script del forum
serverAs('SRV01');
// W8.4: subito dopo lo script
serverAs('SRV01-FORUM', afterForum, true);
// W8.5: Defender sistemato, restano l'attività pianificata e i criteri a Bypass
serverAs('SRV01-NOTTE', (os) => {
  afterForum(os);
  os.defender = { ...os.defender!, realtime: true, sigAge: 0, exclusions: [], threats: [] };
}, true);
// W8.6: tutto pulito, lo script del backup già letto e sbloccato
serverAs('SRV01-PRIVILEGI', (os) => {
  os.srv!.downloaded = os.srv!.downloaded.filter((p) => !p.includes('backup-notte'));
});

// ---------------------------------------------------------------- controlli

const psEv = (name: string, test?: (args: string[], ok: boolean) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `ps:${name}` && (!test || test(ev.args, ev.ok));
const osOf = (sh: Shell) => (sh.system as WinSystem | null)?.os as WinOs | undefined;
const srvOf = (sh: Shell) => osOf(sh)?.srv;
const adOf = (sh: Shell) => osOf(sh)?.ad;
const scope = (sh: Shell) => srvOf(sh)?.dhcp?.[0];
const recs = (sh: Shell, name: string, type = 'A') => srvOf(sh)?.dns?.records.filter((r) => r.name === name && r.type === type) ?? [];
const user = (sh: Shell, sam: string) => adOf(sh)?.users.find((x) => x.sam.toLowerCase() === sam);
const has = (args: string[], ...words: string[]) => words.every((w) => args.join(' ').toLowerCase().includes(w.toLowerCase()));
const ipNum = (ip: string) => Number(ip.split('.')[3]);
const NEW_SAMS = NUOVI.map((r) => r[2]).filter((s) => s !== 'mrossi');
const logHas = (sh: Shell, re: RegExp) => !!srvOf(sh)?.log.some((l) => re.test(l));
const task = (sh: Shell, name: string) => (sh.system as WinSystem | null)?.win.tasks.find((t) => t.TaskName.toLowerCase() === name);
const remoteSpooler = (sh: Shell) => srvOf(sh)?.remotes?.['PC-DAMA-04']?.win.services.find((s) => s.Name === 'Spooler')?.Status;

export const CHW8: Chapter = {
  id: 'chW8',
  code: 'W8',
  title: 'Windows Server e automazione',
  subtitle: 'Dal PC al server: DHCP, DNS, account da un CSV, script, attività pianificate e minimo privilegio',
  missions: [
    // ================================================================== W8.1
    {
      id: 'chW8-m1',
      title: 'Il server dell\'ufficio',
      tagline: 'Tre PC nuovi in magazzino non vanno in rete. Il server dell\'ufficio fa tutto: forse anche troppo.',
      xp: 100,
      pc: 'SRV01',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Che cos\'è un server',
          body: `@ilse: Nuovo cliente: **Logistica Dama**, magazzino e trasporti, trentacinque persone. Qui non lavori su un PC ma sul **server**, \`SRV01\`. Lo seguo io, come il dominio.

@ilse: Un **server** è un computer che lavora per gli altri. Nessuno ci si siede davanti per scrivere una lettera: sta in uno sgabuzzino o in un armadio, acceso giorno e notte, e risponde ai PC dell'ufficio. È come la **cucina di un ristorante**: nessuno ci mangia, ma tutti i piatti escono da lì. Per questo è fatto in modo diverso da un PC:
- è costruito per restare acceso anni: alimentatori doppi, dischi in **RAID** (se un disco si rompe, gli altri tengono i dati), memoria con correzione degli errori
- ha un sistema operativo apposta, **Windows Server**, con un'altra licenza e senza le cose da ufficio
- se si ferma lui, si ferma tutta l'azienda. Ogni modifica si pensa due volte

@ilse: Windows Server fa mestieri diversi a seconda dei **ruoli** che gli installi. Un ruolo è un servizio per la rete:
- **Servizi di dominio Active Directory**: il server è un controller di dominio, come DC01 nel capitolo W7
- **Server DNS**: traduce i nomi della rete locale in indirizzi
- **Server DHCP**: presta gli indirizzi IP ai PC
- **File server**: le cartelle condivise

@ilse: Le **funzionalità** invece sono strumenti per il server stesso, come il backup o i moduli di PowerShell. In un'azienda grande ogni ruolo sta su un server diverso. In una piccola come Dama spesso è tutto sullo stesso: costa meno, ma se quel server si ferma non c'è più niente, né accessi, né indirizzi, né cartelle.

@ilse: Il primo passo su un server che non conosci è sempre lo stesso: **capire cosa fa** prima di toccarlo. \`Get-WindowsFeature\` elenca ruoli e funzionalità: \`[X]\` vuol dire installato. La lista è lunga, quindi si filtra con \`| Where-Object Installed\`, che tiene solo le righe con la proprietà Installed vera.`,
        },
        {
          kind: 'task',
          title: 'Cosa fa questo server',
          body: `Elenca solo i ruoli e le funzionalità **installati** su SRV01.`,
          objective: 'Mostra i ruoli e le funzionalità installati sul server.',
          hints: ['Get-WindowsFeature, poi in pipeline Where-Object con la proprietà Installed.', 'Get-WindowsFeature | Where-Object Installed'],
          check: psEv('get-windowsfeature'),
          success: `Controller di dominio, DNS, DHCP, file server e Windows Server Backup: SRV01 fa tutto. Il problema dei PC nuovi "che non vanno in rete" riguarda gli indirizzi, quindi il ruolo da guardare è il **DHCP**.`,
        },
        {
          kind: 'lesson',
          title: 'Il DHCP visto dal server',
          body: `@ilse: Nel capitolo W4 hai visto il DHCP dalla parte del PC: se nessuno gli dà un indirizzo, il PC se ne inventa uno che comincia con \`169.254\` e non parla con nessuno. Adesso sei dall'altra parte del banco.

@ilse: Il server DHCP ha un **ambito** (in inglese **scope**): l'intervallo di indirizzi che può prestare. Qui va da \`10.50.0.100\` a \`10.50.0.149\`: cinquanta indirizzi. Ogni indirizzo viene dato in **prestito** (in inglese **lease**) per un certo tempo: la **durata del prestito**. Finché il prestito non scade, quell'indirizzo è di quel dispositivo, anche se il dispositivo se n'è andato.

@ilse: È come il **guardaroba di un teatro**: ci sono cinquanta ganci. Chi entra lascia il cappotto e riceve un numero. Se qualcuno se ne va senza ritirare il cappotto, il gancio resta occupato fino a chiusura. Quando i ganci sono finiti, chi arriva resta con il cappotto in mano: è il PC con l'indirizzo 169.254.

@ilse: Due comandi:
- \`Get-DhcpServerv4Scope\` mostra gli ambiti: **StartRange** e **EndRange** sono il primo e l'ultimo indirizzo, **LeaseDuration** la durata del prestito, nel formato \`giorni.ore:minuti:secondi\`
- \`Get-DhcpServerv4ScopeStatistics\` dice quanto è pieno: **Free** gli indirizzi liberi, **InUse** quelli prestati, **PercentageInUse** la percentuale, **Pending** i dispositivi che hanno chiesto un indirizzo e sono rimasti senza

@ilse: Il nome strano, \`v4\`, vuol dire IPv4: gli indirizzi a quattro numeri che usi da sempre.`,
        },
        {
          kind: 'task',
          title: 'L\'ambito',
          body: `Guarda l'ambito DHCP del server: intervallo e durata del prestito.`,
          objective: 'Mostra gli ambiti DHCP del server.',
          hints: ['Il cmdlet DHCP con Scope nel nome.', 'Get-DhcpServerv4Scope'],
          check: psEv('get-dhcpserverv4scope'),
          success: `Ambito **10.50.0.0**, da .100 a .149, prestito di **8.00:00:00**, cioè otto giorni. Cinquanta indirizzi per un'azienda di trentacinque persone: sulla carta bastano.`,
        },
        {
          kind: 'task',
          title: 'Quanto è pieno',
          body: `Guarda le statistiche dell'ambito. Quanti dispositivi aspettano un indirizzo senza riceverlo? Invia il numero con \`flag\`.`,
          objective: 'Invia quanti dispositivi aspettano un indirizzo (Pending).',
          hints: ['Get-DhcpServerv4ScopeStatistics, poi guarda la colonna Pending.', 'Get-DhcpServerv4ScopeStatistics'],
          answer: ['3', 'tre'],
          success: `**Free 0, PercentageInUse 100, Pending 3**: l'ambito è pieno e i tre PC nuovi del magazzino aspettano. Ecco i loro 169.254. Ma trentacinque persone non riempiono cinquanta indirizzi: qualcun altro li sta usando.`,
        },
        {
          kind: 'lesson',
          title: 'A chi sono andati gli indirizzi',
          body: `@ilse: \`Get-DhcpServerv4Lease -ScopeId 10.50.0.0\` elenca i prestiti di un ambito. Per ogni indirizzo vedi:
- **IPAddress**: l'indirizzo prestato
- **ClientId**: l'indirizzo **MAC** del dispositivo, la sua targa di fabbrica
- **HostName**: il nome con cui il dispositivo si è presentato
- **LeaseExpiryTime**: quando scade il prestito

@ilse: I PC del dominio si chiamano \`PC-DAMA-nn\`. Tutto il resto, qui, non è un computer dell'azienda. Per contarli si filtrano e si contano:
\`Get-DhcpServerv4Lease -ScopeId 10.50.0.0 | Where-Object { $_.HostName -notlike 'PC-DAMA*' } | Measure-Object\`
- \`-notlike 'PC-DAMA*'\` tiene i nomi che **non** cominciano con PC-DAMA (l'asterisco vuol dire "qualsiasi cosa dopo")
- \`Measure-Object\` li conta: guarda **Count**

@ilse: Un dispositivo sconosciuto nella lista dei prestiti è sempre una domanda da farsi. Di solito sono telefoni di dipendenti e ospiti collegati al Wi-Fi. Ma nella stessa rete dei PC, dove ci sono anche il server e le cartelle, non dovrebbero esserci.`,
        },
        {
          kind: 'task',
          title: 'Chi ha preso gli indirizzi',
          body: `Conta i prestiti dell'ambito **10.50.0.0** che **non** sono PC dell'azienda (il nome non comincia con PC-DAMA). Invia il numero con \`flag\`.`,
          objective: 'Invia quanti indirizzi sono prestati a dispositivi che non sono PC dell\'azienda.',
          hints: ['Get-DhcpServerv4Lease -ScopeId 10.50.0.0, poi Where-Object con -notlike, poi Measure-Object.', "Get-DhcpServerv4Lease -ScopeId 10.50.0.0 | Where-Object { $_.HostName -notlike 'PC-DAMA*' } | Measure-Object"],
          answer: [String(PHONES.length)],
          success: `**${PHONES.length} telefoni**: Galaxy, iPhone, Redmi... Il Wi-Fi del magazzino è sulla stessa rete dei PC, e ogni telefono che passa si tiene un indirizzo per **otto giorni**. Gli autisti arrivano, caricano, ripartono: i loro telefoni restano "in prestito" per una settimana.`,
        },
        {
          kind: 'lesson',
          title: 'Allargare l\'ambito, accorciare il prestito',
          body: `@ilse: Due correzioni subito, una vera dopo.

@ilse: **Più indirizzi.** L'ambito si allarga con \`Set-DhcpServerv4Scope -ScopeId 10.50.0.0 -EndRange 10.50.0.199\`. Prima però si controlla che i nuovi indirizzi siano liberi: qui da .1 a .99 ci sono gli indirizzi **fissi**, scritti a mano su router, server, NAS e stampanti. Se l'ambito li comprendesse, il DHCP potrebbe prestare a un telefono l'indirizzo della stampante: due dispositivi con lo stesso indirizzo, un **conflitto**, e nessuno dei due funziona bene. Da .150 a .199 invece non c'è niente.

@ilse: **Prestiti più corti.** Otto giorni vanno bene per una rete dove ci sono sempre gli stessi PC. Dove passa tanta gente, si accorcia: \`-LeaseDuration 1.00:00:00\` vuol dire un giorno. Il telefono dell'autista che se ne va libera l'indirizzo il giorno dopo, non la settimana dopo. I PC non se ne accorgono nemmeno: rinnovano il prestito da soli a metà durata.

@ilse: **La correzione vera** non la fai tu oggi, la proponi: una **rete Wi-Fi per gli ospiti**, separata da quella dei PC, con il suo ambito. I telefoni vanno su Internet e basta, e non vedono il server. Nel ticket la scrivi come raccomandazione al cliente.`,
        },
        {
          kind: 'task',
          title: 'Più posto',
          body: `Allarga l'ambito **10.50.0.0** fino a **10.50.0.199**.`,
          objective: 'Porta la fine dell\'ambito a 10.50.0.199.',
          hints: ['Set-DhcpServerv4Scope con -ScopeId e -EndRange.', 'Set-DhcpServerv4Scope -ScopeId 10.50.0.0 -EndRange 10.50.0.199'],
          state: (sh) => !!scope(sh) && ipNum(scope(sh)!.end) >= 160 && !scope(sh)!.waiting?.length,
          success: `L'ambito ora ha 100 indirizzi, e il server ha subito servito i tre PC in attesa. In magazzino adesso hanno un indirizzo vero.`,
        },
        {
          kind: 'task',
          title: 'Prestiti di un giorno',
          body: `Porta la durata del prestito dell'ambito a **un giorno**.`,
          objective: 'Imposta il prestito dell\'ambito a un giorno.',
          hints: ['Set-DhcpServerv4Scope con -ScopeId e -LeaseDuration nel formato giorni.ore:minuti:secondi.', 'Set-DhcpServerv4Scope -ScopeId 10.50.0.0 -LeaseDuration 1.00:00:00'],
          state: (sh) => !!scope(sh) && scope(sh)!.leaseHours <= 24,
          success: `Prestito di un giorno. Da domani gli indirizzi dei telefoni che se ne vanno tornano liberi in fretta.`,
        },
        {
          kind: 'task',
          title: 'Di nuovo le statistiche',
          body: `Ricontrolla le statistiche dell'ambito.`,
          objective: 'Controlla di nuovo quanto è pieno l\'ambito.',
          hints: ['Lo stesso comando di prima.', 'Get-DhcpServerv4ScopeStatistics'],
          check: psEv('dhcp-stats', (a) => Number(a[3]) < 80),
          success: `Circa metà dell'ambito in uso, nessuno in attesa. Nel ticket: ambito pieno per i telefoni sul Wi-Fi interno, ambito allargato a .199, prestito portato a un giorno, **consigliata una rete ospiti separata**.`,
        },
        {
          kind: 'quiz',
          title: 'Il 169.254 sul server',
          question: 'Tre PC nuovi prendono un indirizzo 169.254, quelli vecchi funzionano. Cosa guardi per primo sul server?',
          options: [
            'Le statistiche dell\'ambito DHCP: se è pieno, i nuovi restano senza',
            'I permessi delle cartelle condivise sul file server',
            'Il registro di sistema dei tre PC per gli errori del disco',
            'La versione di Windows Server installata e gli aggiornamenti',
          ],
          correct: 0,
          explain: `Chi ha già un prestito continua a funzionare; i nuovi chiedono un indirizzo e non ne trovano. Free 0 e Pending maggiore di zero lo dicono subito.`,
        },
        {
          kind: 'quiz',
          title: 'Fino a dove',
          question: 'Perché non allarghi l\'ambito fino a 10.50.0.20, così hai ancora più indirizzi?',
          options: [
            'Perché sotto .100 ci sono indirizzi fissi: nascerebbero conflitti',
            'Perché un ambito DHCP non può mai avere più di cinquanta indirizzi in tutto',
            'Perché gli indirizzi sotto .100 sono riservati per legge ai telefoni degli ospiti',
            'Perché il server DHCP accetta solo intervalli che finiscono con un 9 o con uno 0',
          ],
          correct: 0,
          explain: `Router, server, NAS e stampanti hanno indirizzi scritti a mano. L'ambito deve stare fuori da quegli indirizzi, altrimenti due dispositivi finiscono con lo stesso numero.`,
        },
      ],
      recap: [
        ['Get-WindowsFeature | Where-Object Installed', 'I ruoli e le funzionalità installati'],
        ['Get-DhcpServerv4Scope', 'Ambito: intervallo e durata del prestito'],
        ['Get-DhcpServerv4ScopeStatistics', 'Liberi, in uso, percentuale, in attesa'],
        ['Get-DhcpServerv4Lease -ScopeId ID', 'A chi sono prestati gli indirizzi'],
        ['Set-DhcpServerv4Scope -ScopeId ID -EndRange IP', 'Allarga l\'ambito (fuori dagli indirizzi fissi)'],
        ['-LeaseDuration 1.00:00:00', 'Prestito di un giorno'],
      ],
    },
    // ================================================================== W8.2
    {
      id: 'chW8-m2',
      title: 'Il DNS dell\'ufficio',
      tagline: 'Da lunedì nessuno stampa più. La stampante nuova funziona: è il nome che porta da un\'altra parte.',
      xp: 100,
      pc: 'SRV01',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Zone e record',
          body: `@ilse: SRV01 è anche il **server DNS** dell'ufficio. Nel capitolo W4 hai chiesto al DNS ("come si chiama questo nome?"); adesso sei tu a tenere la rubrica.

@ilse: Il DNS di un'azienda è come la **rubrica del centralino**: chi chiama "la stampante" viene passato all'interno giusto. Se l'interno cambia e nessuno aggiorna la rubrica, la telefonata finisce a una scrivania vuota.

@ilse: La rubrica è divisa in **zone**:
- la **zona diretta**, qui \`dama.local\`: dal nome all'indirizzo
- la **zona inversa**, qui \`0.50.10.in-addr.arpa\` (l'indirizzo scritto al contrario): dall'indirizzo al nome
- \`_msdcs.dama.local\`: le voci speciali del dominio

@ilse: Dentro una zona ci sono i **record**. Quelli che userai:
- **A**: nome → indirizzo IPv4. \`stampante\` → \`10.50.0.30\`
- **CNAME**: un nome che rimanda a un altro nome, un **alias**. \`gestionale\` → \`srv02.dama.local\`
- **SRV**: dove trovare un servizio. È così che i PC trovano il controller di dominio
- **PTR**: il contrario di A, nella zona inversa
- **MX**: dove consegnare la posta di un dominio

@ilse: I PC del dominio registrano da soli il proprio record A (si chiama **aggiornamento dinamico**): per questo hanno una data nella colonna Timestamp. I record scritti a mano, come quello della stampante, hanno Timestamp 0 e non cambiano mai da soli. Se il dispositivo cambia indirizzo, il record resta com'era.

@ilse: I comandi: \`Get-DnsServerZone\` per le zone, \`Get-DnsServerResourceRecord -ZoneName dama.local\` per i record di una zona. Con \`-RRType A\` (RR = resource record) vedi un tipo solo.`,
        },
        {
          kind: 'task',
          title: 'Le zone',
          body: `Elenca le zone del server DNS.`,
          objective: 'Mostra le zone del server DNS.',
          hints: ['Get-DnsServer... con Zone alla fine.', 'Get-DnsServerZone'],
          check: psEv('get-dnsserverzone'),
          success: `Tre zone, tutte con **IsDsIntegrated True**: sono salvate dentro Active Directory, quindi se un giorno ci sarà un secondo controller di dominio, la rubrica si copierà da sola.`,
        },
        {
          kind: 'task',
          title: 'I record A',
          body: `Guarda i record **A** della zona **dama.local**. A quale indirizzo porta il nome \`stampante\`? Invia l'indirizzo con \`flag\`.`,
          objective: 'Invia l\'indirizzo del record A "stampante".',
          hints: ['Get-DnsServerResourceRecord con -ZoneName dama.local e -RRType A.', 'Get-DnsServerResourceRecord -ZoneName dama.local -RRType A'],
          answer: [`${NET}.30`],
          success: `\`stampante\` → **10.50.0.30**, scritto a mano (Timestamp 0). Il ticket dice che la stampante nuova, installata lunedì dal fornitore, ha preso un altro indirizzo.`,
        },
        {
          kind: 'lesson',
          title: 'Il nome giusto, l\'indirizzo sbagliato',
          body: `@ilse: I PC stampano su \`stampante.dama.local\`: la coda di stampa usa il nome, non l'indirizzo. È una buona pratica, perché se la stampante cambia indirizzo basta aggiornare **un** record DNS invece di trenta PC. Ma qualcuno deve aggiornarlo.

@ilse: Il fornitore ha portato via la stampante vecchia (che era a .30) e ha impostato la nuova a **10.50.0.31**. Prima di toccare il DNS, si verifica: \`Test-Connection 10.50.0.31 -Count 1\` manda un solo ping al nuovo indirizzo. Se risponde, la stampante è lì.

@ilse: Per cambiare un record A non c'è un "modifica": si **toglie** quello vecchio e si **aggiunge** quello nuovo.
- \`Remove-DnsServerResourceRecord -ZoneName dama.local -RRType A -Name stampante -Force\`: \`-Force\` salta la domanda di conferma. Togli solo quello che hai controllato
- \`Add-DnsServerResourceRecordA -ZoneName dama.local -Name stampante -IPv4Address 10.50.0.31\`

@ilse: L'errore da evitare: aggiungere il nuovo **senza** togliere il vecchio. Il DNS allora ha due risposte per lo stesso nome e le dà **a turno**: una stampa su due va all'indirizzo vuoto. È un guasto "a intermittenza", il più difficile da capire per chi viene dopo.

@ilse: Alla fine \`Resolve-DnsName stampante.dama.local\` fa la domanda come la farebbe un PC: deve rispondere .31.`,
        },
        {
          kind: 'task',
          title: 'Chi risponde',
          body: `Prima di cambiare il DNS, verifica che all'indirizzo **10.50.0.31** ci sia davvero qualcuno: un ping solo.`,
          objective: 'Manda un ping a 10.50.0.31.',
          hints: ['Test-Connection con l\'indirizzo e -Count 1.', `Test-Connection ${NET}.31 -Count 1`],
          check: psEv('test-connection', (a) => a.includes(`${NET}.31`)),
          success: `Risponde in 2 ms: la stampante nuova è lì. Il vecchio .30 invece non c'è più.`,
        },
        {
          kind: 'task',
          title: 'Via il record vecchio',
          body: `Togli il record **A** \`stampante\` dalla zona dama.local, senza fermarti alla conferma.`,
          objective: 'Togli il record A "stampante" che porta a 10.50.0.30.',
          hints: ['Remove-DnsServerResourceRecord con -ZoneName, -RRType A, -Name e -Force.', 'Remove-DnsServerResourceRecord -ZoneName dama.local -RRType A -Name stampante -Force'],
          state: (sh) => !recs(sh, 'stampante').some((r) => r.data === `${NET}.30`),
          success: `Record tolto. Per qualche secondo il nome \`stampante\` non esiste: è il momento in cui si aggiunge quello nuovo, subito.`,
        },
        {
          kind: 'task',
          title: 'Il record nuovo',
          body: `Aggiungi il record **A** \`stampante\` → **10.50.0.31** nella zona dama.local.`,
          objective: 'Aggiungi il record A "stampante" con 10.50.0.31.',
          hints: ['Add-DnsServerResourceRecordA con -ZoneName, -Name e -IPv4Address.', `Add-DnsServerResourceRecordA -ZoneName dama.local -Name stampante -IPv4Address ${NET}.31`],
          state: (sh) => recs(sh, 'stampante').length === 1 && recs(sh, 'stampante')[0].data === `${NET}.31`,
          success: `Un solo record, quello giusto.`,
        },
        {
          kind: 'task',
          title: 'La prova del PC',
          body: `Fai la domanda come la farebbe un PC: a quale indirizzo porta \`stampante.dama.local\`?`,
          objective: 'Risolvi stampante.dama.local.',
          hints: ['Resolve-DnsName con il nome completo.', 'Resolve-DnsName stampante.dama.local'],
          check: (ev, sh) => psEv('resolve-dnsname', (a) => has(a, 'stampante'))(ev) && osOf(sh)?.lan?.hosts['stampante.dama.local']?.ip === `${NET}.31`,
          success: `**10.50.0.31**. I PC hanno ancora in cache la risposta vecchia per qualche minuto (il TTL, il tempo di vita della risposta: qui 1200 secondi, venti minuti): chi ha fretta fa \`ipconfig /flushdns\`, come nel capitolo W4.`,
        },
        {
          kind: 'lesson',
          title: 'Alias e servizi',
          body: `@ilse: Seconda richiesta del ticket: il fornitore del gestionale vuole che gli utenti lo aprano con l'indirizzo \`gestionale.dama.local\`, ma il programma gira su **SRV02**.

@ilse: Si potrebbe fare un record A \`gestionale\` → \`10.50.0.11\`. Ma se un giorno SRV02 cambia indirizzo, bisogna ricordarsi di cambiare due record. Con un **CNAME**, \`gestionale\` diventa un altro nome di srv02: chi chiede gestionale riceve "chiedi srv02", e segue lui. Si aggiorna un record solo, quello di SRV02. È come un **inoltro di chiamata**:
\`Add-DnsServerResourceRecordCName -ZoneName dama.local -Name gestionale -HostNameAlias srv02.dama.local\`

@ilse: Ultima cosa, la più importante del DNS in un dominio: i record **SRV**. Hanno nomi strani come \`_ldap._tcp\` e \`_kerberos._tcp\`, e dicono "il servizio LDAP del dominio dama.local è su srv01, alla porta 389". **LDAP** è il modo in cui i PC fanno domande ad Active Directory. È così che un PC trova il controller di dominio: per questo i PC del dominio devono usare il DNS del server e non uno pubblico.

@ilse: I record SRV li crea e li mantiene Active Directory. **Non si cancellano mai a mano**: senza, nessun PC trova più il dominio.`,
        },
        {
          kind: 'task',
          title: 'L\'alias del gestionale',
          body: `Crea l'alias **gestionale** che rimanda a **srv02.dama.local**, nella zona dama.local.`,
          objective: 'Crea il CNAME gestionale → srv02.dama.local.',
          hints: ['Add-DnsServerResourceRecordCName con -ZoneName, -Name e -HostNameAlias.', 'Add-DnsServerResourceRecordCName -ZoneName dama.local -Name gestionale -HostNameAlias srv02.dama.local'],
          state: (sh) => recs(sh, 'gestionale', 'CNAME').some((r) => /^srv02/.test(r.data)),
          success: `Alias creato. Se un giorno il gestionale si sposta su un altro server, basterà cambiare questo CNAME, e gli utenti non se ne accorgeranno.`,
        },
        {
          kind: 'task',
          title: 'Come si trova il dominio',
          body: `Guarda i record **SRV** della zona dama.local. Su quale porta risponde il servizio \`_ldap._tcp\`? Invia il numero con \`flag\`.`,
          objective: 'Invia la porta del record SRV _ldap._tcp.',
          hints: ['Get-DnsServerResourceRecord con -ZoneName dama.local e -RRType SRV. In RecordData il terzo numero tra parentesi è la porta.', 'Get-DnsServerResourceRecord -ZoneName dama.local -RRType SRV'],
          answer: ['389'],
          success: `**389**, la porta di LDAP. Accanto vedi Kerberos sulla 88, il cambio password sulla 464 e il catalogo globale sulla 3268. Sono le porte che il firewall tra PC e controller di dominio deve lasciare aperte.`,
        },
        {
          kind: 'quiz',
          title: 'Due record per un nome',
          question: 'Nella zona ci sono due record A "stampante": uno a .30 (vecchio) e uno a .31 (nuovo). Cosa succede?',
          options: [
            'Il DNS dà le due risposte a turno: una stampa su due va all\'indirizzo vuoto',
            'Il DNS usa sempre il record aggiunto per ultimo e ignora l\'altro',
            'Il DNS si rifiuta di rispondere finché non ne togli uno',
            'Il DNS sceglie l\'indirizzo più alto, quindi funziona tutto',
          ],
          correct: 0,
          explain: `Con più record A per lo stesso nome il DNS li alterna (round robin). È utile per dividere il carico tra server uguali, disastroso se uno dei due indirizzi è morto: il guasto diventa intermittente.`,
        },
        {
          kind: 'quiz',
          title: 'Il DNS dei PC',
          question: 'Un collega imposta 8.8.8.8 come DNS su un PC del dominio "perché è più veloce". Cosa smette di funzionare?',
          options: [
            'Il PC non trova più il controller di dominio: i record SRV stanno solo sul server',
            'Il PC non riesce più ad aprire nessun sito Internet, nemmeno quelli più noti',
            'Il PC perde l\'indirizzo IP e passa a un 169.254, come senza DHCP',
            'Niente: il DNS pubblico conosce anche i nomi dei domini aziendali',
          ],
          correct: 0,
          explain: `Internet va benissimo, ma un DNS pubblico non sa niente di dama.local: niente record SRV, niente controller di dominio, niente accessi, criteri e cartelle.`,
        },
      ],
      recap: [
        ['Get-DnsServerZone', 'Le zone del server DNS'],
        ['Get-DnsServerResourceRecord -ZoneName Z -RRType A', 'I record di un tipo in una zona'],
        ['Remove-DnsServerResourceRecord -ZoneName Z -RRType A -Name N -Force', 'Togli un record (prima quello vecchio)'],
        ['Add-DnsServerResourceRecordA -ZoneName Z -Name N -IPv4Address IP', 'Aggiungi un record A'],
        ['Add-DnsServerResourceRecordCName ... -HostNameAlias srv02.dama.local', 'Un alias che segue il server'],
        ['Record SRV', 'Come i PC trovano il controller di dominio: non si toccano'],
      ],
    },
    // ================================================================== W8.3
    {
      id: 'chW8-m3',
      title: 'Dieci account da un CSV',
      tagline: 'Lunedì arrivano dieci persone nuove. Le risorse umane hanno mandato un file di Excel.',
      xp: 110,
      pc: 'SRV01',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Perché uno script',
          body: `@ilse: Dieci account da creare. Si possono fare a mano, uno alla volta, nella console di Active Directory: dieci volte gli stessi campi, dieci occasioni per sbagliare una lettera o dimenticare il reparto. Uno **script** fa gli stessi passi ogni volta, nello stesso modo, e la volta dopo lo riusi.

@ilse: Attenzione però: uno script moltiplica anche gli errori. Uno sbaglio fatto a mano rovina un account; lo stesso sbaglio in uno script ne rovina dieci in un secondo. Per questo il lavoro vero è **controllare i dati prima** e **fare una prova** prima di farlo davvero.

@ilse: I dati arrivano in un file **CSV** (valori separati da virgole): un file di testo dove ogni riga è una persona e i campi sono separati da un carattere. La prima riga contiene i nomi delle colonne. È come un **modulo a quadretti** scritto a macchina: le righe sono le persone, le linee verticali dividono le caselle.

@ilse: Un dettaglio che fa perdere mezz'ora a tutti: **Excel in italiano** salva i CSV con il **punto e virgola** al posto della virgola, perché da noi la virgola serve per i decimali. Quindi:
- \`Get-Content .\\nuovi-assunti.csv\` mostra il file com'è, testo grezzo: lo guardi per capire il separatore
- \`Import-Csv .\\nuovi-assunti.csv -Delimiter ';'\` lo legge e trasforma ogni riga in un **oggetto**, con le colonne come proprietà (Nome, Cognome, Utente...). Senza \`-Delimiter ';'\` PowerShell cerca le virgole, non le trova, e ti dà un'unica colonna con dentro tutto`,
        },
        {
          kind: 'task',
          title: 'Il file grezzo',
          body: `Guarda il contenuto di \`nuovi-assunti.csv\` (è nella tua cartella) così com'è. Che carattere separa i campi?`,
          objective: 'Mostra il contenuto grezzo di nuovi-assunti.csv.',
          hints: ['Il cmdlet che mostra il contenuto di un file di testo.', 'Get-Content .\\nuovi-assunti.csv'],
          check: psEv('get-content', (a) => has(a, 'nuovi-assunti')),
          success: `Il punto e virgola: \`Nome;Cognome;Utente;Reparto;Ruolo\`. È un CSV salvato da Excel in italiano.`,
        },
        {
          kind: 'task',
          title: 'Da righe a oggetti',
          body: `Leggi il file come CSV, con il separatore giusto, così che ogni riga diventi un oggetto.`,
          objective: 'Importa nuovi-assunti.csv con il punto e virgola come separatore.',
          hints: ["Import-Csv con il file e -Delimiter ';' (il punto e virgola tra apici).", "Import-Csv .\\nuovi-assunti.csv -Delimiter ';'"],
          check: psEv('import-csv', (a) => a.includes(';')),
          success: `Una tabella vera, con le colonne Nome, Cognome, Utente, Reparto e Ruolo. Adesso si può controllare.`,
        },
        {
          kind: 'lesson',
          title: 'Controllare i dati prima',
          body: `@ilse: Prima di creare qualsiasi cosa si cercano i problemi tipici di un file arrivato dalle risorse umane:
- **campi vuoti**: un reparto mancante, un cognome dimenticato
- **doppioni**: un nome utente che esiste già nel dominio
- **caratteri strani** nei nomi utente: spazi, accenti, apostrofi (D'Amico)

@ilse: Per i campi vuoti basta un filtro: \`Import-Csv .\\nuovi-assunti.csv -Delimiter ';' | Where-Object { $_.Reparto -eq '' }\`. Dentro le graffe, \`$_\` è la riga che si sta guardando in quel momento: \`$_.Reparto\` è il suo reparto, e \`-eq ''\` vuol dire "uguale a niente".

@ilse: Per i doppioni serve una domanda ad Active Directory **per ogni riga**. Questo lo fa \`ForEach-Object\`: ripete il blocco tra graffe una volta per ogni oggetto che arriva. È come una **catena di montaggio**: ogni pezzo passa davanti all'operaio, che fa sempre lo stesso gesto.
\`... | ForEach-Object { Get-ADUser -Filter "SamAccountName -eq '$($_.Utente)'" }\`
- \`Get-ADUser -Filter\` cerca gli account che rispettano la condizione
- \`$($_.Utente)\`, dentro le virgolette doppie, viene sostituito dal nome utente della riga. Le parentesi tonde con il dollaro davanti servono proprio a questo: "metti qui il valore"
- se l'account non esiste non esce niente; se esce un account, quel nome è già preso`,
        },
        {
          kind: 'task',
          title: 'Il reparto mancante',
          body: `Trova la riga con il **Reparto** vuoto. Invia il nome utente (colonna Utente) con \`flag\`.`,
          objective: 'Invia il nome utente della riga senza reparto.',
          hints: ["Import-Csv con -Delimiter ';', poi Where-Object con $_.Reparto -eq ''.", "Import-Csv .\\nuovi-assunti.csv -Delimiter ';' | Where-Object { $_.Reparto -eq '' }"],
          answer: ['grinaldi', 'giulia rinaldi'],
          success: `**grinaldi**, Giulia Rinaldi, stagista. Una telefonata alle risorse umane: va in **Logistica**. Lo sistemerai dopo la creazione.`,
        },
        {
          kind: 'task',
          title: 'Il doppione',
          body: `Controlla, riga per riga, se qualche nome utente **esiste già** nel dominio. Invia il nome utente già preso con \`flag\`.`,
          objective: 'Invia il nome utente del CSV che esiste già nel dominio.',
          hints: ['Import-Csv, poi ForEach-Object con Get-ADUser -Filter e $($_.Utente) dentro le virgolette doppie.', "Import-Csv .\\nuovi-assunti.csv -Delimiter ';' | ForEach-Object { Get-ADUser -Filter \"SamAccountName -eq '$($_.Utente)'\" }"],
          answer: ['mrossi'],
          success: `**mrossi** esiste già: è **Mario** Rossi, il capo magazzino. Il nuovo è **Marco** Rossi. La convenzione di Dama in questi casi: prime due lettere del nome più il cognome, quindi **marossi**.`,
        },
        {
          kind: 'lesson',
          title: 'La prova generale: -WhatIf',
          body: `@ilse: L'account si crea con \`New-ADUser\`. Per ogni riga servono:
- \`-Name\`: il nome completo, "Nome Cognome"
- \`-GivenName\` e \`-Surname\`: nome e cognome separati
- \`-SamAccountName\`: il nome con cui si accede
- \`-Department\` e \`-Title\`: reparto e ruolo
- \`-Path\`: **dove** crearlo, la OU. Senza, finisce nel contenitore predefinito \`CN=Users\`, dove non arriva nessuna regola della Sede (ricordi il PC di Davide nel capitolo W7? è la stessa trappola). Qui la OU è \`OU=Utenti,OU=Sede,DC=dama,DC=local\`

@ilse: Il comando completo, su una riga sola:
\`Import-Csv .\\nuovi-assunti.csv -Delimiter ';' | ForEach-Object { New-ADUser -Name "$($_.Nome) $($_.Cognome)" -GivenName $_.Nome -Surname $_.Cognome -SamAccountName $_.Utente -Department $_.Reparto -Title $_.Ruolo -Path 'OU=Utenti,OU=Sede,DC=dama,DC=local' -WhatIf }\`

@ilse: L'ultima parola, \`-WhatIf\` ("e se?"), è la **prova generale**: il comando dice cosa farebbe, riga per riga, e non fa niente. Si legge l'elenco: nomi giusti? OU giusta? Solo dopo si toglie \`-WhatIf\`.

@ilse: Gli account nascono **disattivati** e senza password. È voluto: non esiste un account attivo con una password che nessuno ha scelto. Lunedì mattina, con la persona davanti, si imposta una password temporanea con il cambio obbligatorio al primo accesso, e si attiva l'account.

@ilse: Quando lo lanci davvero, una riga darà un **errore rosso**: mrossi esiste già. Non è un guasto dello script: è il doppione che hai trovato. Gli altri nove account vengono creati lo stesso, perché un errore su una riga non ferma le altre.`,
        },
        {
          kind: 'task',
          title: 'La prova generale',
          body: `Fai la prova generale della creazione dei dieci account nella OU \`OU=Utenti,OU=Sede,DC=dama,DC=local\`, con \`-WhatIf\`. Leggi i percorsi che escono.`,
          objective: 'Simula la creazione degli account del CSV con -WhatIf.',
          hints: ["Import-Csv | ForEach-Object { New-ADUser ... -Path 'OU=Utenti,OU=Sede,DC=dama,DC=local' -WhatIf }", "Import-Csv .\\nuovi-assunti.csv -Delimiter ';' | ForEach-Object { New-ADUser -Name \"$($_.Nome) $($_.Cognome)\" -GivenName $_.Nome -Surname $_.Cognome -SamAccountName $_.Utente -Department $_.Reparto -Title $_.Ruolo -Path 'OU=Utenti,OU=Sede,DC=dama,DC=local' -WhatIf }"],
          state: (sh) => (adOf(sh)?.log.filter((l) => l.startsWith('whatif:') && l.toLowerCase().includes('ou=utenti,ou=sede')).length ?? 0) >= 9,
          success: `Dieci righe "What if: Performing the operation New on target CN=..., OU=Utenti,OU=Sede,...". I nomi sono giusti e la OU è quella giusta. Nessun account è stato creato.`,
        },
        {
          kind: 'task',
          title: 'Adesso davvero',
          body: `Lancia lo stesso comando **senza** \`-WhatIf\`. Aspettati un errore rosso sulla riga di mrossi: leggilo.`,
          objective: 'Crea gli account del CSV.',
          hints: ['Lo stesso comando della prova, togliendo solo -WhatIf alla fine.', "Import-Csv .\\nuovi-assunti.csv -Delimiter ';' | ForEach-Object { New-ADUser -Name \"$($_.Nome) $($_.Cognome)\" -GivenName $_.Nome -Surname $_.Cognome -SamAccountName $_.Utente -Department $_.Reparto -Title $_.Ruolo -Path 'OU=Utenti,OU=Sede,DC=dama,DC=local' }"],
          state: (sh) => NEW_SAMS.every((s) => user(sh, s)?.ou.toLowerCase() === OU_UTENTI_DAMA.toLowerCase()),
          success: `Nove account creati nella OU giusta, disattivati. Un errore: **The specified account already exists (mrossi)**. Esattamente quello che ti aspettavi.`,
        },
        {
          kind: 'task',
          title: 'Marco Rossi',
          body: `Crea a mano l'account di **Marco Rossi** con il nome utente **marossi**, reparto **Magazzino**, ruolo **Magazziniere**, nella stessa OU.`,
          objective: 'Crea l\'account marossi per Marco Rossi nel reparto Magazzino.',
          hints: ['New-ADUser con -Name, -SamAccountName, -Department, -Title e -Path.', "New-ADUser -Name 'Marco Rossi' -GivenName Marco -Surname Rossi -SamAccountName marossi -Department Magazzino -Title Magazziniere -Path 'OU=Utenti,OU=Sede,DC=dama,DC=local'"],
          state: (sh) => user(sh, 'marossi')?.dept === 'Magazzino' && user(sh, 'marossi')?.ou.toLowerCase() === OU_UTENTI_DAMA.toLowerCase(),
          success: `marossi creato. Avvisa le risorse umane del nome utente diverso: devono comunicarlo a lui, e usarlo nella firma email.`,
        },
        {
          kind: 'task',
          title: 'Il reparto di Giulia',
          body: `Metti **Logistica** come reparto all'account **grinaldi**.`,
          objective: 'Imposta il reparto Logistica su grinaldi.',
          hints: ['Set-ADUser con il nome utente e -Department.', 'Set-ADUser grinaldi -Department Logistica'],
          state: (sh) => user(sh, 'grinaldi')?.dept === 'Logistica',
          success: `Fatto. Adesso i dieci nuovi sono tutti a posto.`,
        },
        {
          kind: 'task',
          title: 'La conta del magazzino',
          body: `Quanti account ha adesso il reparto **Magazzino**, contando vecchi e nuovi? Invia il numero con \`flag\`.`,
          objective: 'Invia quanti account ha il reparto Magazzino.',
          hints: ['Get-ADUser -Filter con Department -eq \'Magazzino\', poi Measure-Object.', "Get-ADUser -Filter \"Department -eq 'Magazzino'\" | Measure-Object"],
          answer: ['8', 'otto'],
          success: `**8**: Mario Rossi e Sergio Bruno, più Anna, Bruno, Dario, Fabio, Luca e Marco. Il controllo finale con un numero è il modo più rapido per accorgersi se uno script ha saltato qualcuno.`,
        },
        {
          kind: 'quiz',
          title: 'L\'errore rosso',
          question: 'Lo script ha creato 9 account su 10 e ha mostrato un errore rosso su una riga. Cosa fai?',
          options: [
            'Leggi l\'errore, capisci la riga che non è andata e la sistemi a mano',
            'Rilanci tutto lo script finché non esce senza errori',
            'Cancelli i nove account e rifai tutto a mano, uno per uno',
            'Ignori l\'errore: se nove su dieci sono andati, lo script funziona',
          ],
          correct: 0,
          explain: `Rilanciarlo darebbe nove errori "esiste già" in più e lo stesso problema. L'errore dice esattamente cosa non va: si corregge quella riga.`,
        },
        {
          kind: 'quiz',
          title: 'A cosa serve -WhatIf',
          question: 'A cosa serve -WhatIf alla fine di un comando che crea o cancella oggetti?',
          options: [
            'Mostra cosa farebbe il comando, senza farlo davvero',
            'Chiede una conferma prima di ogni oggetto, come -Confirm',
            'Fa il lavoro più lentamente, così si può interrompere',
            'Salva una copia degli oggetti prima di modificarli',
          ],
          correct: 0,
          explain: `-WhatIf è la prova generale: stesso comando, nessun effetto. Si controlla l'elenco, poi si toglie -WhatIf.`,
        },
      ],
      recap: [
        ['Get-Content file.csv', 'Il file com\'è: capisci il separatore'],
        ["Import-Csv file.csv -Delimiter ';'", 'Ogni riga diventa un oggetto (Excel italiano: ;)'],
        ["Where-Object { $_.Campo -eq '' }", 'Le righe con un campo vuoto'],
        ['ForEach-Object { ... $_.Campo ... }', 'Lo stesso gesto per ogni riga'],
        ['New-ADUser ... -Path OU -WhatIf', 'La prova generale, senza creare niente'],
        ['New-ADUser senza password', 'L\'account nasce disattivato: si attiva con la persona davanti'],
      ],
    },
    // ================================================================== W8.4
    {
      id: 'chW8-m4',
      title: 'Lo script del forum',
      tagline: 'Il server è lento da una settimana. Il titolare ammette: «Ho provato uno script di un forum per velocizzarlo».',
      xp: 110,
      pc: 'SRV01-FORUM',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Leggere uno script prima di lanciarlo',
          body: `@ilse: Uno **script** è un file di testo con dentro dei comandi, che il computer esegue uno dopo l'altro. Ne esistono di tanti tipi, e li riconosci dall'estensione:
- \`.ps1\`: PowerShell
- \`.bat\` e \`.cmd\`: il vecchio prompt dei comandi
- \`.vbs\` e \`.js\`: script di Windows, molto amati dai malware
- \`.sh\`: Linux e macOS
- \`.py\`: Python

@ilse: Uno script fa **tutto quello che può fare chi lo lancia**. Se lo lancia un amministratore, può spegnere l'antivirus, scaricare programmi, cancellare cartelle, creare account. Lanciare uno script trovato in rete senza leggerlo è come **seguire una ricetta di uno sconosciuto** che a metà dice "e adesso stacca il rilevatore di fumo".

@ilse: Si apre con \`Get-Content\` e si legge riga per riga. Le righe che devono farti fermare:
- \`Set-MpPreference -DisableRealtimeMonitoring $true\`: spegne la protezione di Defender
- \`Add-MpPreference -ExclusionPath\`: dice all'antivirus di non guardare una cartella
- \`Set-ExecutionPolicy Bypass\` o \`Unrestricted\`: toglie il controllo sugli script
- \`Invoke-WebRequest\`, \`curl\`, \`wget\` seguiti da un indirizzo sconosciuto: scarica qualcosa
- \`schtasks /create\` o un'attività pianificata con \`/sc onstart\`: fa ripartire qualcosa a ogni avvio
- testo illeggibile dopo \`-EncodedCommand\`: un comando nascosto apposta

@ilse: Lo script del titolare è in \`C:\\Script\\ottimizza-server.ps1\`. Leggiamolo.`,
        },
        {
          kind: 'task',
          title: 'Lo script',
          body: `Leggi \`C:\\Script\\ottimizza-server.ps1\`. Quale **cartella** fa escludere dai controlli dell'antivirus? Invia con \`flag\` il nome della cartella, cioè l'ultima parte del percorso.`,
          objective: 'Invia la cartella che lo script esclude da Defender.',
          hints: ['Get-Content con il percorso dello script; cerca la riga con ExclusionPath.', 'Get-Content C:\\Script\\ottimizza-server.ps1'],
          answer: ['svcupd'],
          success: `**C:\\ProgramData\\svcupd**. Lo script spegne la protezione, esclude quella cartella, ci scarica dentro un programma e lo fa partire a ogni avvio come SYSTEM. Non "ottimizza" niente: installa qualcosa e gli prepara il nascondiglio.`,
        },
        {
          kind: 'lesson',
          title: 'Defender dal prompt',
          body: `@ilse: **Microsoft Defender** è l'antivirus integrato in Windows, anche sui server. Da PowerShell si guarda e si comanda con il modulo Defender:
- \`Get-MpComputerStatus\`: lo stato. Le righe che contano sono **RealTimeProtectionEnabled** (la protezione in tempo reale, che controlla ogni file mentre viene aperto), **AntivirusSignatureAge** (quanti giorni hanno le **firme**, le "foto segnaletiche" dei malware conosciuti) e **QuickScanEndTime** (l'ultima scansione)
- \`Get-MpPreference\`: le impostazioni, compreso **ExclusionPath**, le cartelle che l'antivirus non guarda

@ilse: Si rimette in piedi in quest'ordine, e l'ordine conta:
1. **riaccendere la protezione**: \`Set-MpPreference -DisableRealtimeMonitoring $false\` (il doppio negativo confonde tutti: "disattivare il monitoraggio: falso")
2. **togliere l'esclusione**: \`Remove-MpPreference -ExclusionPath C:\\ProgramData\\svcupd\`. Finché c'è, la scansione passa sopra quella cartella senza guardarla
3. **aggiornare le firme**: \`Update-MpSignature\`. Con firme vecchie di nove giorni l'antivirus non riconosce i malware degli ultimi nove giorni
4. **scansionare**: \`Start-MpScan -ScanType QuickScan\`, che guarda i posti dove i malware si nascondono di solito
5. **vedere e togliere** quello che ha trovato: \`Get-MpThreat\`, poi \`Remove-MpThreat\`, che lo mette in quarantena

@ilse: Se fai la scansione prima dei punti 2 e 3, ti risponde "nessuna minaccia": non perché non ci sia, ma perché non la vede.`,
        },
        {
          kind: 'task',
          title: 'Lo stato di Defender',
          body: `Guarda lo stato di Defender sul server.`,
          objective: 'Mostra lo stato di Microsoft Defender.',
          hints: ['Il cmdlet Get-Mp... con lo stato del computer.', 'Get-MpComputerStatus'],
          check: psEv('mpstatus'),
          success: `**RealTimeProtectionEnabled: False** e firme vecchie di **9 giorni**: da quando il titolare ha lanciato lo script, il server non ha più un antivirus che guarda.`,
        },
        {
          kind: 'task',
          title: 'Protezione accesa',
          body: `Riaccendi la protezione in tempo reale.`,
          objective: 'Riattiva la protezione in tempo reale di Defender.',
          hints: ['Set-MpPreference con -DisableRealtimeMonitoring e $false.', 'Set-MpPreference -DisableRealtimeMonitoring $false'],
          state: (sh) => !!osOf(sh)?.defender?.realtime,
          success: `Protezione in tempo reale accesa.`,
        },
        {
          kind: 'task',
          title: 'L\'esclusione',
          body: `Guarda le impostazioni di Defender, trova l'esclusione e toglila.`,
          objective: 'Togli da Defender l\'esclusione della cartella svcupd.',
          hints: ['Get-MpPreference per vederla, Remove-MpPreference con -ExclusionPath per toglierla.', 'Remove-MpPreference -ExclusionPath C:\\ProgramData\\svcupd'],
          state: (sh) => !(osOf(sh)?.defender?.exclusions ?? []).length,
          success: `Nessuna esclusione. Adesso anche quella cartella viene controllata.`,
        },
        {
          kind: 'task',
          title: 'Firme nuove',
          body: `Aggiorna le firme di Defender.`,
          objective: 'Aggiorna le firme dell\'antivirus.',
          hints: ['Update-Mp...', 'Update-MpSignature'],
          state: (sh) => osOf(sh)?.defender?.sigAge === 0,
          success: `Firme aggiornate a oggi.`,
        },
        {
          kind: 'task',
          title: 'La scansione',
          body: `Avvia una scansione **rapida**.`,
          objective: 'Avvia una scansione rapida di Defender.',
          hints: ['Start-MpScan con -ScanType QuickScan.', 'Start-MpScan -ScanType QuickScan'],
          state: (sh) => !!osOf(sh)?.defender?.threats.some((t) => t.found),
          success: `**Minacce trovate: 1.** Con la protezione spenta, la cartella esclusa e le firme vecchie, era invisibile.`,
        },
        {
          kind: 'task',
          title: 'Cosa c\'era',
          body: `Guarda la minaccia trovata. Che tipo di malware è? Invia la parola che viene dopo \`Win32/\` (senza la parte dopo il punto) con \`flag\`.`,
          objective: 'Invia il tipo di malware trovato.',
          hints: ['Get-MpThreat, poi guarda ThreatName.', 'Get-MpThreat'],
          answer: ['CoinMiner'],
          success: `**CoinMiner**: un programma che usa il processore del server per "estrarre" criptovaluta per qualcun altro. Ecco perché il server è lento da una settimana. Non ruba dati, ma chi l'ha installato aveva i diritti di SYSTEM: poteva fare qualsiasi cosa.`,
        },
        {
          kind: 'task',
          title: 'In quarantena',
          body: `Rimuovi la minaccia.`,
          objective: 'Rimuovi la minaccia trovata da Defender.',
          hints: ['Remove-Mp...', 'Remove-MpThreat'],
          state: (sh) => !!osOf(sh)?.defender?.threats.every((t) => t.removed),
          success: `In quarantena. Ma lo script ha lasciato altre tracce: un'attività pianificata e i criteri degli script spalancati. Le sistemi nella prossima missione. E nel ticket scrivi che un account di amministratore del dominio ha lanciato uno script da Internet: è un incidente di sicurezza, va detto al cliente.`,
        },
        {
          kind: 'quiz',
          title: 'Nessuna minaccia',
          question: 'Su un server con firme vecchie di nove giorni e una cartella esclusa, la scansione dice "nessuna minaccia". Cosa vuol dire?',
          options: [
            'Poco: l\'antivirus non riconosce i malware nuovi e non guarda nella cartella esclusa',
            'Che il server è pulito e si può chiudere il ticket',
            'Che la scansione rapida non funziona sui server e serve quella completa',
            'Che il malware si è cancellato da solo dopo l\'avvio',
          ],
          correct: 0,
          explain: `Una scansione vale quanto le firme che usa e le cartelle che guarda. Prima si tolgono le esclusioni e si aggiornano le firme, poi si scansiona.`,
        },
        {
          kind: 'quiz',
          title: 'Prima di lanciare',
          question: 'Un utente ti manda uno script .ps1 "per sistemare la stampante". Cosa fai per prima cosa?',
          options: [
            'Lo apri con Get-Content e leggi cosa fa, riga per riga',
            'Lo lanci come amministratore per vedere se risolve il problema',
            'Lo lanci con -WhatIf: così sei sicuro che non faccia danni',
            'Lo scansioni con l\'antivirus: se è pulito, si può lanciare',
          ],
          correct: 0,
          explain: `Uno script fa tutto quello che può fare chi lo lancia. L'antivirus non riconosce uno script che spegne l'antivirus "legalmente", e -WhatIf vale solo per i cmdlet che lo supportano. Si legge.`,
        },
      ],
      recap: [
        ['Get-Content script.ps1', 'Leggere prima di lanciare'],
        ['Get-MpComputerStatus', 'Protezione in tempo reale, età delle firme, ultima scansione'],
        ['Set-MpPreference -DisableRealtimeMonitoring $false', 'Riaccende la protezione'],
        ['Get-MpPreference / Remove-MpPreference -ExclusionPath', 'Le esclusioni: i buchi dell\'antivirus'],
        ['Update-MpSignature', 'Firme nuove prima di scansionare'],
        ['Start-MpScan -ScanType QuickScan; Get-MpThreat; Remove-MpThreat', 'Scansione, minacce, quarantena'],
      ],
    },
    // ================================================================== W8.5
    {
      id: 'chW8-m5',
      title: 'Le tracce e il backup',
      tagline: 'Lo script del forum ha lasciato due regali. E Ilse ha scritto lo script del backup notturno.',
      xp: 110,
      pc: 'SRV01-NOTTE',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Le attività pianificate',
          body: `@ilse: L'**Utilità di pianificazione** di Windows lancia programmi da sola: a un'ora, a ogni avvio, a ogni accesso. È la sveglia del computer. Serve a cose utili, come i backup e gli aggiornamenti, ed è uno dei posti preferiti dai malware per **sopravvivere al riavvio**: la "persistenza" che hai già incontrato nei capitoli di sicurezza.

@ilse: \`Get-ScheduledTask\` le elenca. Quelle di Windows stanno in cartelle come \`\\Microsoft\\Windows\\...\`; quelle aggiunte da qualcuno stanno di solito nella radice, \`\\\`. Per vedere solo quelle: \`Get-ScheduledTask | Where-Object TaskPath -eq '\\'\`.

@ilse: Un trucco dei malware è darsi un nome credibile: "Windows Update Helper", "Google Updater", "Adobe Sync". Il nome non prova niente: si guarda **cosa lancia** (la proprietà Actions, o \`schtasks /query /tn NOME /v\`). Un programma in \`C:\\ProgramData\` con un nome inventato non è Windows Update.

@ilse: Per toglierla: \`schtasks /delete /tn "NOME" /f\`. \`schtasks\` è il programma classico per le attività pianificate: funziona dal prompt e da PowerShell, e \`/f\` salta la conferma.`,
        },
        {
          kind: 'task',
          title: 'La sveglia del malware',
          body: `Elenca le attività pianificate nella radice (\`\\\`). Come si chiama quella creata dallo script del forum? Invia il nome con \`flag\`.`,
          objective: 'Invia il nome dell\'attività pianificata creata dallo script.',
          hints: ["Get-ScheduledTask, poi Where-Object TaskPath -eq '\\'.", "Get-ScheduledTask | Where-Object TaskPath -eq '\\'"],
          answer: ['Windows Update Helper'],
          success: `**Windows Update Helper**: un nome credibile, autore gdama, lancia \`C:\\ProgramData\\svcupd\\svcupd.exe\` a ogni avvio. Il malware è in quarantena, ma questa sveglia proverebbe a rilanciarlo.`,
        },
        {
          kind: 'task',
          title: 'Via la sveglia',
          body: `Elimina l'attività **Windows Update Helper** senza fermarti alla conferma.`,
          objective: 'Elimina l\'attività pianificata Windows Update Helper.',
          hints: ['schtasks /delete con /tn tra virgolette e /f.', 'schtasks /delete /tn "Windows Update Helper" /f'],
          state: (sh) => !task(sh, 'windows update helper'),
          success: `Eliminata. Seconda traccia: i criteri degli script.`,
        },
        {
          kind: 'lesson',
          title: 'I criteri di esecuzione',
          body: `@ilse: PowerShell ha una regola su quali script può lanciare: i **criteri di esecuzione** (execution policy). I valori:
- **Restricted**: nessuno script. È il valore dei PC Windows normali
- **RemoteSigned**: gli script scritti sul computer partono; quelli **arrivati da Internet o per email** partono solo se sono **firmati** digitalmente da qualcuno di cui ci si fida. È il valore di Windows Server, e quello giusto
- **AllSigned**: tutti gli script devono essere firmati
- **Unrestricted** e **Bypass**: parte tutto, senza domande

@ilse: Come fa Windows a sapere che un file "arriva da Internet"? Quando lo scarichi, il browser o il programma di posta gli attacca un'etichetta invisibile, il **Mark of the Web** ("segno del web"). È come il timbro "merce estera" alla dogana.

@ilse: I criteri valgono per **ambito**: \`Process\` (solo questa console), \`CurrentUser\` (il tuo account), \`LocalMachine\` (tutto il computer). Vince il primo definito dall'alto. \`Get-ExecutionPolicy -List\` li mostra tutti.

@ilse: I criteri non sono una vera barriera di sicurezza, chi vuole li aggira. Sono una **cintura di sicurezza**: evitano che uno script scaricato parta per sbaglio con un doppio clic. Lo script del forum li ha messi a Bypass su tutto il computer. Si rimettono a RemoteSigned:
\`Set-ExecutionPolicy RemoteSigned -Scope LocalMachine -Force\``,
        },
        {
          kind: 'task',
          title: 'I criteri, ambito per ambito',
          body: `Guarda i criteri di esecuzione per tutti gli ambiti.`,
          objective: 'Mostra i criteri di esecuzione di tutti gli ambiti.',
          hints: ['Get-ExecutionPolicy con -List.', 'Get-ExecutionPolicy -List'],
          check: psEv('get-executionpolicy', (a) => has(a, '-list')),
          success: `**LocalMachine: Bypass**. È la prima riga dello script del forum: qualsiasi script, anche scaricato, parte senza domande.`,
        },
        {
          kind: 'task',
          title: 'Di nuovo RemoteSigned',
          body: `Rimetti i criteri del computer a **RemoteSigned**.`,
          objective: 'Imposta RemoteSigned per l\'ambito LocalMachine.',
          hints: ['Set-ExecutionPolicy RemoteSigned con -Scope LocalMachine e -Force.', 'Set-ExecutionPolicy RemoteSigned -Scope LocalMachine -Force'],
          state: (sh) => srvOf(sh)?.policy.LocalMachine === 'RemoteSigned',
          success: `RemoteSigned. Adesso proviamo lo script del backup.`,
        },
        {
          kind: 'lesson',
          title: 'Lo script del backup',
          body: `@ilse: Lo script del backup l'ho scritto io e te l'ho mandato per email: è in \`C:\\Script\\backup-notte.ps1\`. Usa \`robocopy\`, che hai visto nel capitolo W6, per copiare le cartelle condivise sul disco di backup E:.

@ilse: Per lanciare uno script si scrive il suo percorso. Se sei nella sua cartella, ci vuole \`.\\\` davanti: \`.\\backup-notte.ps1\`. PowerShell non lancia script della cartella corrente senza percorso, apposta: così nessuno può nascondere un finto \`dir.ps1\` in una cartella e aspettare che tu scriva \`dir\`.

@ilse: Il mio script è arrivato per email, quindi ha il Mark of the Web e non è firmato. Con RemoteSigned **verrà bloccato**. Ed è giusto: il criterio non sa che è mio. La procedura corretta:
1. **leggerlo** con \`Get-Content\`, e decidere che ci si fida
2. togliergli il segno con \`Unblock-File C:\\Script\\backup-notte.ps1\`
3. lanciarlo

@ilse: La scorciatoia sbagliata, che troverai in mille guide: "metti Unrestricted e passa la paura". Così riapri la porta che hai appena chiuso, per tutti gli script, per sempre.`,
        },
        {
          kind: 'task',
          title: 'Il blocco',
          body: `Prova a lanciare \`C:\\Script\\backup-notte.ps1\`. Leggi l'errore.`,
          objective: 'Prova a lanciare lo script del backup.',
          hints: ['Scrivi il percorso completo dello script.', 'C:\\Script\\backup-notte.ps1'],
          check: psEv('script-blocked', (a) => has(a, 'backup-notte')),
          success: `**"is not digitally signed. You cannot run this script on the current system."** RemoteSigned ha visto il segno del web e ha fermato lo script. Funziona.`,
        },
        {
          kind: 'task',
          title: 'Leggere e sbloccare',
          body: `Leggi lo script. Se ti convince, togligli il segno del web.`,
          objective: 'Togli il Mark of the Web a backup-notte.ps1.',
          hints: ['Get-Content per leggerlo, poi Unblock-File con il percorso.', 'Unblock-File C:\\Script\\backup-notte.ps1'],
          state: (sh) => !srvOf(sh)?.downloaded.includes('/Script/backup-notte.ps1'),
          success: `Sbloccato: robocopy da C:\\Condivise a E:\\Backup\\Condivise con /E, nessun download, nessuna cancellazione. Quello del forum resta bloccato.`,
        },
        {
          kind: 'task',
          title: 'Il primo backup',
          body: `Lancia lo script del backup.`,
          objective: 'Esegui backup-notte.ps1.',
          hints: ['Lo stesso comando di prima.', 'C:\\Script\\backup-notte.ps1'],
          state: (sh) => logHas(sh, /^script:.*backup-notte/i),
          success: `Robocopy ha copiato le cartelle e lo script ha scritto "Backup notturno completato". Adesso va fatto partire da solo, ogni notte.`,
        },
        {
          kind: 'quiz',
          title: 'La scorciatoia',
          question: 'Uno script che hai scritto tu e mandato per email viene bloccato da RemoteSigned. Qual è la soluzione giusta?',
          options: [
            'Leggerlo, poi Unblock-File su quel file soltanto',
            'Set-ExecutionPolicy Unrestricted, così non succede più',
            'Set-ExecutionPolicy Bypass -Scope LocalMachine',
            'Spegnere Defender mentre lo script gira',
          ],
          correct: 0,
          explain: `Unblock-File toglie il segno a un file che hai controllato. Abbassare i criteri riapre la porta a tutti gli script scaricati, compreso quello del forum.`,
        },
        {
          kind: 'quiz',
          title: 'Il nome credibile',
          question: 'Trovi un\'attività pianificata "Google Updater" che lancia C:\\Users\\Public\\gupd.exe a ogni avvio. Cosa ti dice il nome?',
          options: [
            'Niente: conta cosa lancia e da dove, e quel percorso non è quello di Google',
            'Che è sicura, perché ha il nome di un\'azienda conosciuta',
            'Che è di Windows, perché parte all\'avvio come le attività di sistema',
            'Che va lasciata, perché senza gli aggiornamenti di Chrome non funzionano',
          ],
          correct: 0,
          explain: `Il nome lo sceglie chi crea l'attività. Un programma vero sta in Program Files ed è firmato; un eseguibile in una cartella pubblica con un nome inventato è il segnale.`,
        },
      ],
      recap: [
        ["Get-ScheduledTask | Where-Object TaskPath -eq '\\'", 'Le attività aggiunte da qualcuno'],
        ['schtasks /delete /tn "NOME" /f', 'Toglie un\'attività pianificata'],
        ['Get-ExecutionPolicy -List', 'I criteri di esecuzione per ambito'],
        ['Set-ExecutionPolicy RemoteSigned -Scope LocalMachine -Force', 'Il valore giusto per un server'],
        ['Mark of the Web', 'Il segno dei file scaricati: RemoteSigned li blocca'],
        ['Unblock-File percorso', 'Toglie il segno, dopo aver letto il file'],
      ],
    },
    // ================================================================== W8.6
    {
      id: 'chW8-m6',
      title: 'Di notte e da lontano',
      tagline: 'Il backup deve partire da solo. Il titolare non deve più poter rompere il dominio. E in magazzino un PC non stampa.',
      xp: 120,
      pc: 'SRV01-PRIVILEGI',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Un\'attività pianificata per il backup',
          body: `@ilse: Il backup deve partire ogni notte alle 2, quando nessuno lavora e i file non sono aperti. Si crea un'attività pianificata con \`schtasks /create\`:
\`schtasks /create /tn "Backup notte" /tr "powershell.exe -File C:\\Script\\backup-notte.ps1" /sc daily /st 02:00 /ru SYSTEM\`
- \`/tn\`: il nome dell'attività (task name)
- \`/tr\`: cosa lanciare (task run). Uno script .ps1 non si lancia da solo: si lancia \`powershell.exe\` dicendogli \`-File\` e il percorso
- \`/sc daily\`: la frequenza (schedule): ogni giorno
- \`/st 02:00\`: l'ora di inizio (start time)
- \`/ru SYSTEM\`: con quale account gira (run as user). **SYSTEM** è l'account del computer stesso: non serve che qualcuno sia collegato, e non c'è una password che scade. Senza \`/ru\` l'attività girerebbe con il tuo account, e solo quando sei collegato

@ilse: Un'attività appena creata **non è provata**. Si lancia subito, senza aspettare la notte: \`Start-ScheduledTask -TaskName 'Backup notte'\`. Poi \`Get-ScheduledTaskInfo -TaskName 'Backup notte'\` dice com'è andata:
- **LastTaskResult**: \`0\` vuol dire tutto bene. \`267011\` vuol dire "mai eseguita". Qualsiasi altro numero è un errore da capire
- **NextRunTime**: quando ripartirà

@ilse: Un backup che nessuno controlla è un backup che un giorno non c'è. Il controllo di LastTaskResult si mette nella routine settimanale.`,
        },
        {
          kind: 'task',
          title: 'Ogni notte alle due',
          body: `Crea l'attività **Backup notte** che lancia \`powershell.exe -File C:\\Script\\backup-notte.ps1\` ogni giorno alle **02:00** come **SYSTEM**.`,
          objective: 'Crea l\'attività pianificata Backup notte.',
          hints: ['schtasks /create con /tn, /tr tra virgolette, /sc daily, /st 02:00 e /ru SYSTEM.', 'schtasks /create /tn "Backup notte" /tr "powershell.exe -File C:\\Script\\backup-notte.ps1" /sc daily /st 02:00 /ru SYSTEM'],
          state: (sh) => logHas(sh, /^task:backup notte:daily:02:00:SYSTEM$/),
          success: `OPERAZIONE RIUSCITA. L'attività esiste, ma non è ancora partita una volta.`,
        },
        {
          kind: 'task',
          title: 'La prova',
          body: `Lancia subito l'attività **Backup notte**, senza aspettare la notte.`,
          objective: 'Avvia subito l\'attività Backup notte.',
          hints: ['Start-ScheduledTask con -TaskName.', "Start-ScheduledTask -TaskName 'Backup notte'"],
          state: (sh) => logHas(sh, /^taskrun:backup notte:/),
          success: `Partita, in silenzio: un'attività pianificata non ha una finestra. Il risultato si legge a parte.`,
        },
        {
          kind: 'task',
          title: 'Com\'è andata',
          body: `Guarda le informazioni dell'attività **Backup notte**. Qual è il **LastTaskResult**? Invia il numero con \`flag\`.`,
          objective: 'Invia il LastTaskResult dell\'attività Backup notte.',
          hints: ['Get-ScheduledTaskInfo con -TaskName.', "Get-ScheduledTaskInfo -TaskName 'Backup notte'"],
          answer: ['0', 'zero'],
          success: `**0**: tutto bene, e NextRunTime dice domani alle 02:00. Lo script girava come SYSTEM, con i criteri di LocalMachine (RemoteSigned) e il file sbloccato: per questo è partito.`,
        },
        {
          kind: 'lesson',
          title: 'Il minimo privilegio',
          body: `@ilse: Come ha fatto il titolare a lanciare uno script che ha spento l'antivirus del server? Era nel gruppo **Domain Admins**, gli amministratori del dominio, con l'account che usa tutti i giorni per la posta e i siti. Ogni email, ogni link, ogni script girava con i poteri massimi su tutta l'azienda.

@ilse: La regola si chiama **minimo privilegio**: ognuno ha i permessi che servono al suo lavoro, non di più. Per gli amministratori vuol dire:
- **due account**: uno normale per la posta e il lavoro di tutti i giorni, uno amministrativo (qui si usa il prefisso \`adm.\`, come il tuo \`adm.lumen\`) solo per amministrare. È come il **mazzo di chiavi del custode**: non te lo porti al bar
- **Domain Admins con pochissimi membri**: l'account predefinito Administrator e gli account adm. di chi amministra davvero
- **chi se ne va, esce subito**: un tecnico esterno con il contratto chiuso non deve avere ancora le chiavi

@ilse: \`Get-ADGroupMember 'Domain Admins'\` mostra chi c'è. Per togliere: \`Remove-ADGroupMember -Identity 'Domain Admins' -Members asala,tecnico.ext -Confirm:$false\`. Per l'account del vecchio tecnico non basta togliergli il gruppo: va anche **disattivato**, con \`Disable-ADAccount\`.

@ilse: Il titolare resta, per ora: ne ho parlato con lui, gli creiamo un account adm.gdama e il suo account normale esce dal gruppo la settimana prossima. Le decisioni sui poteri del capo le prende il capo, informato.`,
        },
        {
          kind: 'task',
          title: 'Chi ha le chiavi',
          body: `Guarda chi è nel gruppo **Domain Admins**.`,
          objective: 'Mostra i membri di Domain Admins.',
          hints: ['Get-ADGroupMember con il nome del gruppo tra apici.', "Get-ADGroupMember 'Domain Admins'"],
          check: psEv('get-adgroupmember', (a) => has(a, 'domain admins')),
          success: `Cinque membri: Administrator e adm.lumen vanno bene. **gdama** è il titolare, di cui sopra. **asala** è la segreteria: nessun motivo. **tecnico.ext** è l'assistenza di prima, con il contratto chiuso a marzo.`,
        },
        {
          kind: 'task',
          title: 'Meno chiavi in giro',
          body: `Togli **asala** e **tecnico.ext** da Domain Admins, senza conferma.`,
          objective: 'Togli asala e tecnico.ext da Domain Admins.',
          hints: ["Remove-ADGroupMember con -Identity 'Domain Admins', -Members con i due nomi separati da virgola, -Confirm:$false.", "Remove-ADGroupMember -Identity 'Domain Admins' -Members asala,tecnico.ext -Confirm:$false"],
          state: (sh) => {
            const g = adOf(sh)?.groups.find((x) => x.name === 'Domain Admins');
            return !!g && !g.members.includes('asala') && !g.members.includes('tecnico.ext');
          },
          success: `Fuori. Anna Sala continua a fare il suo lavoro: per la segreteria non serviva essere amministratrice del dominio.`,
        },
        {
          kind: 'task',
          title: 'Il vecchio tecnico',
          body: `Disattiva l'account **tecnico.ext**.`,
          objective: 'Disattiva l\'account tecnico.ext.',
          hints: ['Disable-ADAccount con il nome dell\'account.', 'Disable-ADAccount tecnico.ext'],
          state: (sh) => user(sh, 'tecnico.ext')?.enabled === false,
          success: `Disattivato. Non si cancella subito: i suoi vecchi accessi restano leggibili nei registri, e se servisse si riattiva.`,
        },
        {
          kind: 'lesson',
          title: 'Da lontano, con la chiave giusta',
          body: `@ilse: Ultimo ticket: "PC-DAMA-04, magazzino: non stampa più niente". Il magazzino è dall'altra parte del cortile. Non serve andarci.

@ilse: **PowerShell remoto.** \`Invoke-Command -ComputerName PC-DAMA-04 -ScriptBlock { Get-Service Spooler }\` esegue i comandi tra graffe **sull'altro PC** e ti riporta il risultato, con una colonna PSComputerName che dice da dove arriva. Usa **WinRM**, un servizio di Windows che ascolta sulla porta 5985 (5986 se cifrato con un certificato), attivo di solito solo nei domini.

@ilse: Altri modi di lavorare da lontano, che userai:
- **Desktop remoto** (RDP, porta 3389): vedi lo schermo dell'altro PC come se fossi lì. **Mai** aperto verso Internet: è uno degli ingressi preferiti dei ransomware. Da fuori si passa da una VPN
- **Assistenza remota** con un programma, quando l'utente deve vedere cosa fai e darti il permesso

@ilse: **La password dell'amministratore locale.** Ogni PC ha un account Administrator suo, fuori dal dominio. In tanti uffici ha la **stessa password su tutti i PC**: chi la scopre su uno, entra in tutti. **LAPS** (Local Administrator Password Solution) risolve così: ogni PC ha una password diversa, lunga, cambiata da sola ogni 30 giorni, custodita in Active Directory e leggibile solo da chi è autorizzato. Quando serve, la leggi:
\`Get-LapsADPassword -Identity PC-DAMA-04 -AsPlainText\`
Senza \`-AsPlainText\` vedi solo "SecureString": PowerShell non mostra una password in chiaro se non glielo chiedi.`,
        },
        {
          kind: 'task',
          title: 'La password di quel PC',
          body: `Leggi la password LAPS dell'amministratore locale di **PC-DAMA-04**, in chiaro. Ti servirà se dovrai entrare con l'account locale.`,
          objective: 'Leggi la password LAPS di PC-DAMA-04.',
          hints: ['Get-LapsADPassword con -Identity e -AsPlainText.', 'Get-LapsADPassword -Identity PC-DAMA-04 -AsPlainText'],
          check: psEv('laps', (a) => a[0] === 'PC-DAMA-04' && a[1] === 'plain'),
          success: `Una password di 16 caratteri, cambiata il 10 dicembre, valida fino al 9 gennaio. Su PC-DAMA-01 è un'altra. Se domani qualcuno la scopre, vale per un PC solo e per un mese solo.`,
        },
        {
          kind: 'task',
          title: 'Da lontano',
          body: `Guarda lo stato del servizio **Spooler** (la coda di stampa) su **PC-DAMA-04**, senza andarci.`,
          objective: 'Mostra lo stato dello Spooler su PC-DAMA-04 con Invoke-Command.',
          hints: ['Invoke-Command con -ComputerName e -ScriptBlock { Get-Service Spooler }.', 'Invoke-Command -ComputerName PC-DAMA-04 -ScriptBlock { Get-Service Spooler }'],
          check: psEv('remote', (a) => a[0] === 'PC-DAMA-04' && /get-service/i.test(a[1])),
          success: `**Stopped**, e la colonna PSComputerName dice PC-DAMA-04. La coda di stampa di quel PC è ferma.`,
        },
        {
          kind: 'task',
          title: 'Riparti',
          body: `Avvia lo Spooler su **PC-DAMA-04**, sempre da qui.`,
          objective: 'Avvia lo Spooler su PC-DAMA-04.',
          hints: ['Invoke-Command con -ScriptBlock { Start-Service Spooler }.', 'Invoke-Command -ComputerName PC-DAMA-04 -ScriptBlock { Start-Service Spooler }'],
          state: (sh) => remoteSpooler(sh) === 'Running',
          success: `Running. Mario Rossi stampa, e tu non hai attraversato il cortile. Nel ticket: Spooler fermo su PC-DAMA-04, riavviato da remoto; se si ferma di nuovo, si guarda il registro eventi di quel PC.`,
        },
        {
          kind: 'quiz',
          title: 'La stessa password',
          question: 'In un ufficio l\'amministratore locale ha la stessa password su tutti e trenta i PC. Qual è il rischio?',
          options: [
            'Chi la scopre su un PC entra come amministratore in tutti gli altri',
            'Windows blocca gli account locali che hanno la stessa password',
            'I PC non riescono più a ricevere gli aggiornamenti di Windows',
            'Nessuno: l\'account locale non funziona sui PC del dominio',
          ],
          correct: 0,
          explain: `Una password uguale ovunque trasforma un PC compromesso in trenta. LAPS dà a ogni PC una password diversa, che cambia da sola.`,
        },
        {
          kind: 'quiz',
          title: 'Desktop remoto',
          question: 'Il titolare vuole lavorare da casa e chiede di "aprire il desktop remoto del server su Internet". Cosa proponi?',
          options: [
            'Una VPN: prima entra nella rete dell\'ufficio, poi usa il desktop remoto da lì',
            'Aprire la porta 3389 sul router, con una password lunga',
            'Spostare il desktop remoto su un\'altra porta, così non lo trova nessuno',
            'Lasciare il server sempre collegato con il suo account aperto',
          ],
          correct: 0,
          explain: `RDP esposto su Internet viene provato ogni minuto da programmi automatici, ed è un ingresso classico dei ransomware. Cambiare porta lo nasconde poco. Si passa da una VPN, meglio con l'autenticazione a più fattori.`,
        },
      ],
      recap: [
        ['schtasks /create /tn N /tr "powershell.exe -File S" /sc daily /st 02:00 /ru SYSTEM', 'Un lavoro ogni notte, senza nessuno collegato'],
        ["Start-ScheduledTask -TaskName 'N'", 'Prova subito l\'attività'],
        ["Get-ScheduledTaskInfo -TaskName 'N'", 'LastTaskResult 0 = tutto bene'],
        ["Get-ADGroupMember 'Domain Admins'", 'Chi ha le chiavi del dominio'],
        ['Get-LapsADPassword -Identity PC -AsPlainText', 'La password dell\'amministratore locale di quel PC'],
        ['Invoke-Command -ComputerName PC -ScriptBlock { ... }', 'Comandi su un altro PC (WinRM, porta 5985)'],
      ],
    },
  ],
};

