// Campagna SUPPORTO IT WINDOWS · capitolo W7 · Active Directory per l'help desk.
// Il dominio visto da un PC (controller di dominio, Kerberos e l'ora), gli account bloccati e da dove
// arrivano i tentativi, il reset della password verificando chi chiama, la delega del primo livello,
// chi lascia l'azienda e gli account inattivi, i criteri di gruppo e i gruppi nel token.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { WinSystem } from '../engine/pwsh';
import { registerPc, type WinAdapter, type WinOs } from '../engine/winos';
import { primeAd, type AdEvent, type AdState, type AdUser } from '../engine/winad';
import type { LanInfo } from '../engine/winnet';
import type { Chapter } from '../game/types';

// ---------------------------------------------------------------- il dominio di Assicurazioni Orsa

const D = 'DC=orsa,DC=local';
const SEDE = `OU=Sede,${D}`;
const UT = `OU=Utenti,${SEDE}`;
export const OU_PC = `OU=PC,${SEDE}`;
export const OU_DISABILITATI = `OU=Disabilitati,${D}`;

const u = (sam: string, name: string, dept: string, extra: Partial<AdUser> = {}): AdUser => {
  const [given, ...rest] = name.split(' ');
  return {
    sam,
    name,
    given,
    surname: rest.join(' '),
    ou: `OU=${dept},${UT}`,
    enabled: true,
    pwdSet: '02/11/2045 08:40:12',
    lastLogon: '16/12/2045 08:31:02',
    idle: 0,
    dept,
    phone: `int. ${200 + sam.length * 7}`,
    ...extra,
  };
};

const sec = (TimeCreated: string, Id: number, Message: string, LevelDisplayName = 'Informazioni'): AdEvent => ({ TimeCreated, Id, LevelDisplayName, LogName: 'Security', ProviderName: 'Microsoft-Windows-Security-Auditing', Message });
const lockout = (when: string, who: string, from: string) =>
  sec(when, 4740, `Un account utente è stato bloccato.\n\nSoggetto:\n\tNome account: DC01$\n\tDominio account: ORSA\n\nAccount bloccato:\n\tNome account: ${who}\n\nInformazioni aggiuntive:\n\tNome computer chiamante: ${from}`);
const fail = (when: string, who: string, from: string, ip: string) =>
  sec(when, 4625, `Accesso di un account non riuscito.\n\nAccount per cui l'accesso non è riuscito:\n\tNome account: ${who}\n\tDominio account: ORSA\n\nInformazioni sull'errore:\n\tMotivo dell'errore: Nome utente sconosciuto o password non valida.\n\nInformazioni di rete:\n\tNome workstation: ${from}\n\tIndirizzo di rete di origine: ${ip}`, 'Controllo non riuscito');

/** Il dominio orsa.local come lo vede il PC "me". Ogni missione ne riceve una copia nuova. */
function orsa(me: string, host: string, over: Partial<AdState> = {}): AdState {
  return primeAd({
    dns: 'orsa.local',
    netbios: 'ORSA',
    dc: 'DC01',
    dcIp: '10.40.0.10',
    site: 'Sede',
    ous: [
      ['Sede', SEDE],
      ['Utenti', UT],
      ['Sinistri', `OU=Sinistri,${UT}`],
      ['Commerciale', `OU=Commerciale,${UT}`],
      ['Amministrazione', `OU=Amministrazione,${UT}`],
      ['Direzione', `OU=Direzione,${UT}`],
      ['PC', OU_PC],
      ['Gruppi', `OU=Gruppi,${SEDE}`],
      ['Servizi', `OU=Servizi,${D}`],
      ['Amministratori', `OU=Amministratori,${D}`],
      ['Disabilitati', OU_DISABILITATI],
      ['Domain Controllers', `OU=Domain Controllers,${D}`],
    ].map(([name, dn]) => ({ name, dn })),
    users: [
      u('lbianchi', 'Luca Bianchi', 'Sinistri', { title: 'Liquidatore', mobile: '+39 340 552 1870', manager: 'pmoro' }),
      u('pmoro', 'Paolo Moro', 'Sinistri', { title: 'Responsabile sinistri', mobile: '+39 338 410 7725', manager: 'gsala' }),
      u('drusso', 'Davide Russo', 'Sinistri', { title: 'Liquidatore', mobile: '+39 349 870 3314', manager: 'pmoro', pwdSet: '15/12/2045 09:02:40', lastLogon: '16/12/2045 08:44:10', desc: 'Assunto il 15/12/2045' }),
      u('mferri', 'Marta Ferri', 'Commerciale', { title: 'Agente', mobile: '+39 347 118 2290', manager: 'gsala', pwdSet: '15/12/2045 17:42:10', lastLogon: '15/12/2045 17:42:10', locked: true, bad: 5, lastBad: '16/12/2045 08:12:40' }),
      u('acosta', 'Alessia Costa', 'Commerciale', { title: 'Agente', mobile: '+39 333 902 4416', manager: 'gsala', locked: true, bad: 5, lastBad: '16/12/2045 07:58:31', lastLogon: '15/12/2045 18:02:11' }),
      u('rgalli', 'Roberto Galli', 'Amministrazione', { title: 'Contabile', mobile: '+39 320 771 0563', manager: 'gsala', locked: true, bad: 5, lastBad: '16/12/2045 07:58:22', lastLogon: '15/12/2045 17:30:45' }),
      u('fdonati', 'Fabio Donati', 'Amministrazione', { title: 'Contabile', mobile: '+39 328 640 1198', manager: 'rgalli', idle: 12, lastLogon: '04/12/2045 17:58:20', pwdSet: '20/09/2045 09:11:40', expired: true }),
      u('lneri', 'Lucia Neri', 'Amministrazione', { title: 'Impiegata', mobile: '+39 345 210 8877', manager: 'rgalli', lastLogon: '13/12/2045 12:40:02', idle: 3 }),
      u('erossi', 'Elena Rossi', 'Sinistri', { title: 'Liquidatrice', mobile: '+39 339 118 4402', manager: 'pmoro', idle: 152, lastLogon: '17/07/2045 17:02:33', desc: 'In congedo di maternità fino al 15/01/2046' }),
      u('tserra', 'Tommaso Serra', 'Commerciale', { title: 'Stagista', manager: 'gsala', idle: 181, lastLogon: '18/06/2045 16:10:05', desc: 'Stage commerciale giugno 2045' }),
      u('gsala', 'Giorgio Sala', 'Direzione', { title: 'Direttore generale', mobile: '+39 335 600 1122', phone: 'int. 201' }),
      { ...u('tecnico.lumen', 'Tecnico Lumen', 'Sinistri'), ou: `OU=Servizi,${D}`, dept: 'Officina Lumen', title: 'Help desk esterno', desc: 'Account del supporto Lumen (Helpdesk-L1)' },
      { ...u('svc.gestionale', 'svc.gestionale', 'Sinistri'), ou: `OU=Servizi,${D}`, dept: '', title: '', desc: 'Account di servizio del gestionale sinistri. NON modificare: referente Ilse (Lumen)', idle: 0 },
      { ...u('adm.ilse', 'Ilse (amministratore)', 'Sinistri'), ou: `OU=Amministratori,${D}`, dept: 'Officina Lumen', title: 'Amministratore di dominio', desc: 'Solo per amministrare. Non usare per la posta o il web.' },
    ],
    groups: [
      { name: 'Sinistri', ou: `OU=Gruppi,${SEDE}`, scope: 'Global', desc: 'Ufficio sinistri: accesso a \\\\FS01\\Sinistri', members: ['lbianchi', 'pmoro', 'erossi'] },
      { name: 'Commerciale', ou: `OU=Gruppi,${SEDE}`, scope: 'Global', desc: 'Ufficio commerciale: accesso a \\\\FS01\\Commerciale', members: ['mferri', 'acosta', 'tserra'] },
      { name: 'Amministrazione', ou: `OU=Gruppi,${SEDE}`, scope: 'Global', desc: 'Amministrazione e contabilità', members: ['rgalli', 'fdonati', 'lneri'] },
      { name: 'Direzione', ou: `OU=Gruppi,${SEDE}`, scope: 'Global', members: ['gsala'] },
      { name: 'Helpdesk-L1', ou: `OU=Gruppi,${SEDE}`, scope: 'Global', desc: 'Supporto di primo livello: sblocco, reset password, spostamenti nella Sede', members: ['tecnico.lumen'] },
      { name: 'Domain Admins', ou: `CN=Users,${D}`, scope: 'Global', desc: 'Amministratori designati del dominio', members: ['adm.ilse'], protected: true },
    ],
    computers: [
      { name: 'DC01', ou: `OU=Domain Controllers,${D}`, os: 'Windows Server 2025 Standard', enabled: true, lastLogon: '16/12/2045 06:00:12' },
      { name: 'FS01', ou: `OU=PC,${SEDE}`, os: 'Windows Server 2025 Standard', enabled: true, lastLogon: '16/12/2045 06:01:40' },
      { name: 'ORSA-HD01', ou: OU_PC, os: 'Windows 11 Pro', enabled: true, lastLogon: '16/12/2045 08:20:10' },
      { name: 'PC-ORSA-07', ou: OU_PC, os: 'Windows 10 Pro', enabled: true, lastLogon: '16/12/2045 07:57:48' },
      { name: 'PC-ORSA-12', ou: OU_PC, os: 'Windows 11 Pro', enabled: true, lastLogon: '16/12/2045 08:30:55' },
      { name: 'PC-ORSA-21', ou: `CN=Computers,${D}`, os: 'Windows 11 Pro', enabled: true, lastLogon: '16/12/2045 08:40:02' },
    ],
    gpos: [
      { name: 'Default Domain Policy', kind: 'both', links: [D], settings: ['Password: almeno 12 caratteri, scade dopo 90 giorni', 'Blocco dopo 5 tentativi sbagliati per 30 minuti'] },
      { name: 'Sicurezza PC Sede', kind: 'computer', links: [OU_PC], settings: ['Blocco dello schermo dopo 10 minuti', 'Firewall attivo su tutti i profili', 'BitLocker obbligatorio sul disco di sistema'] },
      { name: 'Unità P: Comune', kind: 'user', links: [UT], settings: ['Collega P: a \\\\FS01\\Comune'], drive: { letter: 'P:', remote: '\\\\FS01\\Comune' } },
      { name: 'Unità S: Sinistri', kind: 'user', links: [UT], filter: ['Sinistri'], settings: ['Collega S: a \\\\FS01\\Sinistri'], drive: { letter: 'S:', remote: '\\\\FS01\\Sinistri' } },
      { name: 'Sfondo aziendale', kind: 'user', links: [UT], settings: ['Sfondo del desktop con il logo Orsa'] },
    ],
    policy: { threshold: 5, duration: 30, window: 30, minLen: 12, maxAge: 90, history: 24 },
    me,
    delegated: [UT, OU_PC, `OU=Gruppi,${SEDE}`, `CN=Computers,${D}`, OU_DISABILITATI],
    shareAcl: { '\\\\FS01\\Sinistri': ['Sinistri'], '\\\\FS01\\Commerciale': ['Commerciale'], '\\\\FS01\\Comune': ['Domain Users'] },
    log: [],
    ntp: 'domhier',
    synced: true,
    skew: 0,
    ...over,
  }, host);
}

const NET = '10.40.0';
const eth = (last: number): WinAdapter => ({
  name: 'Ethernet',
  kind: 'Ethernet',
  desc: 'Intel(R) Ethernet Connection (17) I219-LM',
  mac: `3C-52-82-4F-0A-${String(last).padStart(2, '0')}`,
  connected: true,
  dhcp: true,
  ipv4: `${NET}.${last}`,
  mask: '255.255.255.0',
  gw: `${NET}.1`,
  dns: [`${NET}.10`],
  dhcpServer: `${NET}.10`,
  suffix: 'orsa.local',
});

const lan = (drives: { letter: string; remote: string }[] = []): LanInfo => ({
  hosts: {
    dc01: { ip: `${NET}.10`, ms: 1, ports: [53, 88, 135, 389, 445, 636, 3268] },
    'dc01.orsa.local': { ip: `${NET}.10`, ms: 1, ports: [53, 88, 135, 389, 445, 636, 3268] },
    fs01: { ip: `${NET}.20`, ms: 1, ports: [445], shares: ['Sinistri', 'Commerciale', 'Comune'] },
    'fs01.orsa.local': { ip: `${NET}.20`, ms: 1, ports: [445], shares: ['Sinistri', 'Commerciale', 'Comune'] },
    'pc-orsa-07': { ip: `${NET}.57`, ms: 2, ports: [135, 445] },
  },
  dnsUp: [`${NET}.10`],
  dhcp: { ip: '', mask: '255.255.255.0', gw: `${NET}.1`, dns: [`${NET}.10`], server: `${NET}.10`, suffix: 'orsa.local' },
  drives,
  profile: 'DomainAuthenticated',
  networkName: 'orsa.local',
});

const os = (owner: string, last: number, ad: AdState, over: Partial<WinOs> = {}): WinOs => ({
  edition: 'Windows 11 Pro',
  version: '24H2',
  build: '26100.2605',
  arch: '64 bit',
  manufacturer: 'Lenovo',
  model: 'ThinkCentre M70q Gen 5',
  cpu: 'Intel(R) Core(TM) i5-14400T @ 1,50GHz',
  ramMb: 16384,
  ramFreeMb: 8800,
  bios: 'LENOVO M5AKT2AA',
  installed: '03/03/2045, 10:12:40',
  boot: '16/12/2045, 08:02:11',
  uptimeDays: 0,
  domain: 'orsa.local',
  owner,
  hotfixes: ['KB5048667', 'KB5052093'],
  adapters: [eth(last)],
  disk: { totalGb: 476, freeGb: 301, label: 'Windows', serial: '5C11-90AE' },
  startup: [{ Name: 'Windows Security notification', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Basso', Key: 'HKLM', Value: 'SecurityHealth', Command: '%windir%\\system32\\SecurityHealthSystray.exe' }],
  lan: lan(),
  ad,
  ...over,
});

// PC-ORSA-12: il PC di Luca Bianchi. Una settimana fa è tornato da un'assistenza esterna che ha
// impostato l'ora "a mano": adesso è indietro di più di nove minuti e Kerberos rifiuta tutto.
export const ORSA12_SKEW = 552;
registerPc(() => ({
  hostname: 'PC-ORSA-12',
  user: 'lbianchi',
  os: os('Assicurazioni Orsa', 112, orsa('lbianchi', 'PC-ORSA-12', { skew: -ORSA12_SKEW, ntp: 'local', synced: false, tickets: [] }), { lan: lan([{ letter: 'P:', remote: '\\\\FS01\\Comune' }]) }),
}));

// ORSA-HD01: la postazione dell'help desk, con gli strumenti di amministrazione (RSAT) e la delega Helpdesk-L1.
registerPc(() => ({
  hostname: 'ORSA-HD01',
  user: 'tecnico.lumen',
  os: os('Assicurazioni Orsa', 100, orsa('tecnico.lumen', 'ORSA-HD01', {
    dcEvents: [
      lockout('14/12/2045 08:12:33', 'mferri', 'TEL-MFERRI'),
      fail('15/12/2045 17:50:02', 'mferri', 'TEL-MFERRI', '10.40.0.180'),
      lockout('15/12/2045 18:05:41', 'mferri', 'TEL-MFERRI'),
      fail('16/12/2045 07:58:20', 'rgalli', 'PC-ORSA-07', '10.40.0.57'),
      fail('16/12/2045 07:58:22', 'rgalli', 'PC-ORSA-07', '10.40.0.57'),
      lockout('16/12/2045 07:58:22', 'rgalli', 'PC-ORSA-07'),
      fail('16/12/2045 07:58:29', 'acosta', 'PC-ORSA-07', '10.40.0.57'),
      fail('16/12/2045 07:58:31', 'acosta', 'PC-ORSA-07', '10.40.0.57'),
      lockout('16/12/2045 07:58:31', 'acosta', 'PC-ORSA-07'),
      fail('16/12/2045 07:58:38', 'pmoro', 'PC-ORSA-07', '10.40.0.57'),
      fail('16/12/2045 07:58:40', 'pmoro', 'PC-ORSA-07', '10.40.0.57'),
      lockout('16/12/2045 07:58:40', 'pmoro', 'PC-ORSA-07'),
      fail('16/12/2045 08:12:38', 'mferri', 'TEL-MFERRI', '10.40.0.180'),
      lockout('16/12/2045 08:12:40', 'mferri', 'TEL-MFERRI'),
    ],
    users: orsa('x', 'X').users.map((x) => (x.sam === 'pmoro' ? { ...x, locked: true, bad: 5, lastBad: '16/12/2045 07:58:40', lastLogon: '15/12/2045 18:10:22' } : x)),
  })),
}));

// PC-ORSA-21: il PC nuovo di Davide Russo, assunto ieri. Aggiunto al dominio senza spostarlo nella sua
// OU, e Davide non è nel gruppo Sinistri: niente unità S:, niente criteri di sicurezza del PC.
registerPc(() => ({
  hostname: 'PC-ORSA-21',
  user: 'drusso',
  os: os('Assicurazioni Orsa', 121, orsa('drusso', 'PC-ORSA-21'), { boot: '16/12/2045, 08:38:50' }),
}));

// ---------------------------------------------------------------- controlli

const winEv = (name: string, test?: (args: string[], ok: boolean) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `win:${name}` && (!test || test(ev.args, ev.ok));
const psEv = (name: string, test?: (args: string[], ok: boolean) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `ps:${name}` && (!test || test(ev.args, ev.ok));
const adOf = (sh: Shell): AdState | undefined => ((sh.system as WinSystem | null)?.os as WinOs | undefined)?.ad;
const userOf = (sh: Shell, sam: string) => adOf(sh)?.users.find((x) => x.sam === sam);
const has = (args: string[], ...words: string[]) => words.every((w) => args.join(' ').toLowerCase().includes(w.toLowerCase()));
const drivesOf = (sh: Shell) => ((sh.system as WinSystem | null)?.os as WinOs | undefined)?.lan?.drives ?? [];

export const CHW7: Chapter = {
  id: 'chW7',
  code: 'W7',
  title: 'Active Directory per l\'help desk',
  subtitle: 'Il dominio aziendale dal primo livello: ora, account bloccati, chi chiama davvero, criteri di gruppo',
  missions: [
    // ================================================================== W7.1
    {
      id: 'chW7-m1',
      title: 'Benvenuti nel dominio',
      tagline: 'Luca non vede più la cartella Sinistri, e Outlook gli chiede la password ogni dieci minuti.',
      xp: 90,
      pc: 'PC-ORSA-12',
      console: 'cmd',
      steps: [
        {
          kind: 'lesson',
          title: 'Che cos\'è un dominio',
          body: `@ilse: Da oggi entriamo in un'azienda vera: **Assicurazioni Orsa**, quaranta persone, un contratto di assistenza con noi. Qui i PC non stanno ognuno per conto suo: sono in un **dominio**. Questo capitolo lo seguo io, perché il dominio è il mio mestiere.

@ilse: Finora hai visto PC in **gruppo di lavoro** (WORKGROUP). Ogni PC ha i suoi account, scritti dentro di lui: se Marta deve usare tre PC, servono tre account "marta", con tre password, e se se ne va bisogna ricordarsi di cancellarli tutti e tre. Con cinque PC si fa. Con quaranta, no.

@ilse: In un **dominio** gli account stanno in un unico posto, una specie di anagrafe centrale. Si chiama **Active Directory** (AD), e gira su uno o più server che si chiamano **controller di dominio** (in inglese domain controller, DC). Qui il controller si chiama \`DC01\`. Quando Luca accende il PC e scrive la password, il PC non la controlla da solo: la chiede a DC01. È come il **badge aziendale**: lo stesso badge apre tutte le porte dell'edificio, e se lo disattivi alla reception non apre più nessuna porta.

@ilse: Cosa cambia per te:
- gli utenti si chiamano **DOMINIO\\utente**: qui \`ORSA\\lbianchi\`, non \`PC-ORSA-12\\lbianchi\`
- le cartelle condivise, le stampanti e le regole dei PC arrivano dal dominio
- se il PC non riesce a parlare con il controller di dominio, quasi tutto smette di funzionare, anche se Internet va

@ilse: Primo passo di ogni ticket in un dominio: capire **chi sei** e **chi ti risponde**. \`whoami\` ti dice con quale account stai lavorando.`,
        },
        {
          kind: 'task',
          title: 'Chi sei',
          body: `Sei sul PC di Luca, con il suo account aperto. Esegui \`whoami\` e guarda la parte prima della barra rovesciata: è il nome del PC o del dominio?`,
          objective: 'Mostra l\'account con cui sei collegato.',
          hints: ['Il comando che risponde alla domanda "chi sono io?".', 'whoami'],
          check: winEv('whoami'),
          success: `\`orsa\\lbianchi\`: prima della barra c'è **orsa**, il dominio. Luca è entrato con l'account del dominio, quello che vale su tutti i PC dell'azienda. Se avessi visto \`pc-orsa-12\\lbianchi\`, sarebbe stato un account locale, che il dominio non conosce.`,
        },
        {
          kind: 'lesson',
          title: 'Trovare il controller di dominio',
          body: `@ilse: Il PC trova il controller di dominio attraverso il **DNS**, lo stesso che traduce i nomi dei siti. Il DNS di un dominio contiene delle voci speciali che dicono "il controller di dominio di orsa.local è DC01, a questo indirizzo". Per questo nei PC di un dominio il DNS deve essere **quello del controller**, mai un DNS pubblico: con un DNS pubblico Internet va benissimo, ma il PC non trova più il dominio.

@ilse: Il comando per chiedere "chi è il mio controller di dominio?" è \`nltest /dsgetdc:orsa.local\`:
- \`nltest\` è lo strumento di prova delle connessioni con il dominio
- \`/dsgetdc:\` vuol dire "trovami un controller di dominio" (Directory Service Get Domain Controller), seguito dal nome del dominio

@ilse: Nella risposta leggi tre cose:
- **DC**: il nome del controller che ti risponde
- **Indirizzo**: il suo indirizzo IP
- **Flags**: le cose che sa fare. Tra queste ci sono **KDC**, il servizio che rilascia i "biglietti" d'accesso, e **TIMESERV**, l'orologio ufficiale del dominio. Tra poco vedrai perché contano

@ilse: Se invece compare un errore come \`ERROR_NO_SUCH_DOMAIN\`, il PC non trova il dominio: si controlla il DNS, come nel capitolo W4.`,
        },
        {
          kind: 'task',
          title: 'Il controller di dominio',
          body: `Chiedi al PC quale controller di dominio usa per **orsa.local**.`,
          objective: 'Trova il controller di dominio di orsa.local.',
          hints: ['nltest con l\'opzione /dsgetdc: seguita dal nome del dominio.', 'nltest /dsgetdc:orsa.local'],
          check: winEv('nltest', (a, ok) => ok && a[0] === 'dsgetdc'),
          success: `Risponde **DC01**, all'indirizzo 10.40.0.10, con KDC e TIMESERV tra le capacità. Quindi il PC trova il dominio: il DNS è a posto. Il problema è da un'altra parte.`,
        },
        {
          kind: 'task',
          title: 'La cartella Sinistri',
          body: `Prova a collegare la cartella dell'ufficio come unità **S:**: \`\\\\FS01\\Sinistri\`. Leggi bene il numero dell'errore.`,
          objective: 'Prova a collegare S: a \\\\FS01\\Sinistri.',
          hints: ['net use, la lettera, poi il percorso di rete.', 'net use S: \\\\FS01\\Sinistri'],
          check: winEv('net-use-add', (a, ok) => !ok && a[2] === '1398'),
          success: `**Errore di sistema 1398: c'è una differenza di orario e/o data tra il client e il server.** Non è un problema di permessi né di rete: è l'orologio. Sembra un dettaglio, ma in un dominio l'ora è una questione di sicurezza.`,
        },
        {
          kind: 'lesson',
          title: 'Kerberos e i cinque minuti',
          body: `@ilse: In un dominio, quando apri una cartella condivisa non mandi la password al file server. Funziona come al cinema:
- all'accesso, il controller di dominio controlla la tua password e ti dà un **biglietto** (in gergo un **ticket**) che dice "questo è Luca, verificato"
- quando apri \`\\\\FS01\\Sinistri\`, il PC mostra il biglietto al file server, che si fida perché il biglietto è firmato dal controller
- la password non gira mai sulla rete

@ilse: Questo sistema si chiama **Kerberos**. Ogni biglietto ha l'**ora** stampata sopra, come un biglietto timbrato. Se l'ora del PC e quella del server sono troppo diverse, il server pensa che il biglietto sia vecchio o falso, magari rubato e riusato da qualcun altro, e lo rifiuta. La tolleranza è di **5 minuti**. Oltre, niente cartelle, niente posta, password chieste in continuazione: proprio quello che vede Luca.

@ilse: In un dominio l'ora la dà il controller: i PC la prendono da lui, lui da un orologio esterno affidabile. Il servizio che se ne occupa si chiama **Ora di Windows**, e si comanda con \`w32tm\`:
- \`w32tm /query /status\` mostra lo stato: guarda la riga **Origine**, da dove il PC prende l'ora. In un dominio deve essere il controller. Se c'è scritto \`Local CMOS Clock\`, il PC sta usando il suo orologio interno, quello con la pila sulla scheda madre, e nessuno lo corregge
- \`w32tm /stripchart /computer:DC01 /samples:3 /dataonly\` misura la differenza con DC01, tre volte. Il numero in secondi dice di quanto il controller è **avanti** rispetto al PC (con il meno, indietro)

@ilse: Questo PC è tornato una settimana fa da un'assistenza esterna. Teniamolo a mente.`,
        },
        {
          kind: 'task',
          title: 'Da dove prende l\'ora',
          body: `Guarda lo stato del servizio Ora di Windows. Da dove prende l'ora questo PC?`,
          objective: 'Mostra lo stato del servizio Ora di Windows.',
          hints: ['w32tm con /query e /status.', 'w32tm /query /status'],
          check: winEv('w32tm', (a) => a[0] === 'query' && a[1] === 'status'),
          success: `**Origine: Local CMOS Clock.** Il PC non chiede l'ora al dominio: va avanti con il suo orologio interno, e nessuno lo corregge. Chi l'ha riparato l'ha lasciato così.`,
        },
        {
          kind: 'task',
          title: 'Quanto è indietro',
          body: `Misura la differenza con **DC01** (tre campioni bastano). Di quanti **minuti interi** il PC è indietro? Invia il numero con \`flag\`.`,
          objective: 'Invia di quanti minuti il PC è indietro rispetto a DC01.',
          hints: ['w32tm /stripchart con /computer:DC01, /samples:3 e /dataonly. Poi dividi i secondi per 60.', 'w32tm /stripchart /computer:DC01 /samples:3 /dataonly'],
          answer: ['9', '09', 'nove'],
          success: `Circa **+552 secondi**: il controller è avanti di 552 secondi, cioè il PC è indietro di **9 minuti** e 12 secondi. Ben oltre i 5 minuti di Kerberos: ecco perché la cartella non si apre e Outlook chiede la password.`,
        },
        {
          kind: 'lesson',
          title: 'Rimettere l\'ora del dominio',
          body: `@ilse: L'errore da principiante è correggere l'ora a mano dall'orologio di Windows. Funziona per un giorno, poi l'orologio interno torna a sbandare, perché il PC continua a non chiedere l'ora a nessuno. La correzione vera è dire al PC **da dove** prendere l'ora:

@ilse: \`w32tm /config /syncfromflags:domhier /update\`
- \`/config\` cambia la configurazione del servizio
- \`/syncfromflags:domhier\` vuol dire "sincronizzati con la gerarchia del dominio" (domain hierarchy): il PC chiede l'ora al controller, il controller alla sua fonte
- \`/update\` dice al servizio di rileggere subito la configurazione. Senza, la modifica resta scritta e basta

@ilse: Poi \`w32tm /resync\` sincronizza adesso, senza aspettare il prossimo controllo. Se la sorgente è ancora l'orologio locale, \`/resync\` risponde che "non erano disponibili dati sull'ora": è il segno che la configurazione non è cambiata.

@ilse: Il comando di configurazione va dato da un prompt con i diritti di amministratore. Qui lavori dal tuo strumento di assistenza remota, che li ha.`,
        },
        {
          kind: 'task',
          title: 'L\'ora dal dominio',
          body: `Configura il servizio Ora di Windows perché prenda l'ora dal dominio, e fagli rileggere subito la configurazione.`,
          objective: 'Imposta la sincronizzazione dell\'ora con il dominio.',
          hints: ['w32tm /config con /syncfromflags:domhier e /update.', 'w32tm /config /syncfromflags:domhier /update'],
          state: (sh) => adOf(sh)?.ntp === 'domhier',
          success: `Configurazione cambiata e riletta. Adesso il PC sa a chi chiedere l'ora. Manca solo chiederla.`,
        },
        {
          kind: 'task',
          title: 'Sincronizza',
          body: `Sincronizza l'ora adesso.`,
          objective: 'Sincronizza subito l\'ora con il controller di dominio.',
          hints: ['w32tm con l\'opzione di risincronizzazione.', 'w32tm /resync'],
          state: (sh) => !!adOf(sh)?.synced && adOf(sh)?.skew === 0,
          success: `Comando completato: l'orologio è allineato con DC01. Se ripeti \`w32tm /query /status\`, l'Origine ora è \`DC01.orsa.local\`.`,
        },
        {
          kind: 'task',
          title: 'Di nuovo la cartella',
          body: `Riprova a collegare **S:** a \`\\\\FS01\\Sinistri\`.`,
          objective: 'Collega S: a \\\\FS01\\Sinistri.',
          hints: ['Lo stesso comando di prima.', 'net use S: \\\\FS01\\Sinistri'],
          state: (sh) => drivesOf(sh).some((d) => d.letter === 'S:'),
          success: `Esecuzione comando riuscita. Con l'ora giusta il controller ha dato a Luca i biglietti, e il file server li ha accettati.`,
        },
        {
          kind: 'task',
          title: 'I biglietti',
          body: `Guarda i biglietti Kerberos di Luca con \`klist\`. Quanti ce ne sono nella cache? Invia il numero con \`flag\`.`,
          objective: 'Invia quanti ticket Kerberos ha Luca.',
          hints: ['klist senza opzioni. Il numero è nella riga "Ticket memorizzati nella cache".', 'klist'],
          answer: ['2', 'due'],
          success: `Due biglietti: **krbtgt**, il "biglietto per avere biglietti" ricevuto dal controller, e **cifs/FS01**, il biglietto per le cartelle condivise del file server (cifs è il nome del servizio di condivisione file). Prima erano zero. Nel ticket scrivi: orologio del PC configurato a mano da un'assistenza esterna, sincronizzazione con il dominio ripristinata, verificato l'accesso a S:.`,
        },
        {
          kind: 'quiz',
          title: 'L\'errore 1398',
          question: 'Un PC del dominio non apre le cartelle condivise: "Errore di sistema 1398". Internet funziona. Cosa controlli per primo?',
          options: [
            'Da dove il PC prende l\'ora e quanto è lontano dal controller di dominio',
            'I permessi NTFS della cartella condivisa sul file server',
            'Il cavo di rete e la spia della scheda di rete del PC',
            'Lo spazio libero sul disco del file server',
          ],
          correct: 0,
          explain: `1398 vuol dire differenza di orario tra client e server. Kerberos tollera 5 minuti; oltre, rifiuta i biglietti. Se Internet va, il cavo è a posto, e un problema di permessi darebbe "Accesso negato" (errore 5).`,
        },
        {
          kind: 'quiz',
          title: 'La correzione vera',
          question: 'Il PC è indietro di nove minuti. Perché non basta correggere l\'ora a mano dall\'orologio di Windows?',
          options: [
            'Perché il PC continua a non chiedere l\'ora a nessuno, e l\'orologio interno torna a sbandare',
            'Perché Windows non permette di cambiare l\'ora ai PC che sono in un dominio',
            'Perché l\'ora cambiata a mano non viene mai mostrata nella barra delle applicazioni',
            'Perché serve prima reinstallare il servizio Ora di Windows da zero',
          ],
          correct: 0,
          explain: `Correggere l'ora cura il sintomo. La causa è la sorgente sbagliata (Local CMOS Clock): finché il PC non la prende dal dominio, il problema torna.`,
        },
      ],
      recap: [
        ['whoami', 'DOMINIO\\utente: con quale account lavori'],
        ['nltest /dsgetdc:orsa.local', 'Quale controller di dominio risponde'],
        ['Errore di sistema 1398', 'Ora del PC e del server troppo diverse'],
        ['w32tm /query /status', 'Da dove il PC prende l\'ora (Origine)'],
        ['w32tm /stripchart /computer:DC01 /samples:3 /dataonly', 'Quanto il PC è lontano dall\'ora del controller'],
        ['w32tm /config /syncfromflags:domhier /update', 'Prendi l\'ora dal dominio'],
        ['w32tm /resync', 'Sincronizza adesso'],
        ['klist', 'I biglietti Kerberos dell\'utente'],
      ],
    },

    // ================================================================== W7.2
    {
      id: 'chW7-m2',
      title: 'L\'account bloccato',
      tagline: 'Marta resta chiusa fuori ogni mattina. E stamattina, alle 7:58, qualcuno ha bloccato altri tre account.',
      xp: 100,
      pc: 'ORSA-HD01',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'La console dell\'help desk',
          body: `@ilse: Adesso lavori dalla postazione dell'help desk, \`ORSA-HD01\`. Ha installati gli **strumenti di amministrazione remota** (in inglese \`RSAT\`): la console "Utenti e computer di Active Directory" e i comandi PowerShell del modulo **ActiveDirectory**. Con quelli leggi e modifichi il dominio senza toccare il controller.

@ilse: Come è organizzato un dominio:
- **utenti**, **computer** e **gruppi** sono **oggetti**
- gli oggetti stanno in **unità organizzative** (OU), che sono come le cartelle di un archivio: qui c'è \`Sede\`, dentro \`Utenti\`, dentro \`Sinistri\`, \`Commerciale\`, e così via
- ogni oggetto ha un indirizzo completo, il **DistinguishedName** (DN), che si legge da destra a sinistra come un indirizzo postale. \`CN=Marta Ferri,OU=Commerciale,OU=Utenti,OU=Sede,DC=orsa,DC=local\` vuol dire: dominio orsa.local, OU Sede, OU Utenti, OU Commerciale, e lì l'oggetto (CN, il nome) Marta Ferri

@ilse: Una cosa importante: **tu non sei amministratore del dominio**. Il tuo account, \`tecnico.lumen\`, è nel gruppo \`Helpdesk-L1\`, che ha una **delega**: può sbloccare account, reimpostare password e spostare oggetti, ma solo nelle OU della Sede. Gli account degli amministratori e quelli di servizio sono fuori dalla tua portata, ed è giusto così: si chiama **minimo privilegio**, l'hai visto nel capitolo W3. Se il tuo account venisse rubato, il danno resterebbe piccolo.

@ilse: Il comando base è \`Get-ADUser\`: con il nome dell'account (il **SamAccountName**, come \`mferri\`) mostra le proprietà principali. Le altre, come lo stato di blocco, si chiedono con \`-Properties\` seguito dai nomi separati da virgole.`,
        },
        {
          kind: 'lesson',
          title: 'Perché un account si blocca',
          body: `@ilse: Il ticket: "Marta Ferri, ufficio commerciale. Da due giorni la mattina non riesce a entrare: account bloccato. L'abbiamo già sbloccata ieri."

@ilse: Il **blocco dell'account** (lockout) è una difesa: dopo un certo numero di password sbagliate di fila, il dominio chiude l'account per un po'. È come il bancomat che dopo tre PIN sbagliati si tiene la carta: chi prova a indovinare la password ha pochi tentativi, poi deve aspettare. Le regole sono nei **criteri password del dominio**:
- **LockoutThreshold**: quanti tentativi sbagliati prima del blocco
- **LockoutDuration**: per quanto tempo resta bloccato
- **LockoutObservationWindow**: in quanto tempo vengono contati i tentativi

@ilse: Le proprietà da guardare su un account bloccato:
- **LockedOut**: True se adesso è bloccato
- **BadLogonCount**: quante password sbagliate di fila ha contato il controller
- **LastBadPasswordAttempt**: quando è arrivato l'ultimo tentativo sbagliato. È il dato più utile: l'ora dice spesso **chi** sta sbagliando
- **PasswordLastSet**: quando è stata cambiata l'ultima volta la password

@ilse: Il segnale classico: la password è stata cambiata da poco, e i tentativi sbagliati arrivano a orari regolari, anche quando la persona non è al PC. Vuol dire che c'è un **dispositivo** che usa ancora la password vecchia: un telefono con la posta aziendale, un'unità di rete collegata con le credenziali salvate, un vecchio PC acceso in un angolo.`,
        },
        {
          kind: 'task',
          title: 'L\'account di Marta',
          body: `Guarda l'account **mferri** con le proprietà \`LockedOut\`, \`BadLogonCount\`, \`LastBadPasswordAttempt\` e \`PasswordLastSet\`.`,
          objective: 'Mostra lo stato di blocco dell\'account di Marta.',
          hints: ['Get-ADUser con il nome dell\'account e -Properties con le quattro proprietà separate da virgole, senza spazi.', 'Get-ADUser mferri -Properties LockedOut,BadLogonCount,LastBadPasswordAttempt,PasswordLastSet'],
          check: psEv('get-aduser', (a) => has(a, 'mferri', 'lockedout', 'lastbadpasswordattempt')),
          success: `Bloccato, 5 tentativi sbagliati, l'ultimo stamattina alle **08:12:40**. La password è stata cambiata **ieri alle 17:42**. Marta arriva in ufficio alle 8:30: alle 8:12 non era lei a sbagliare.`,
        },
        {
          kind: 'task',
          title: 'Le regole del blocco',
          body: `Leggi i criteri password del dominio. Dopo quanti tentativi sbagliati si blocca un account? Invia il numero con \`flag\`.`,
          objective: 'Invia la soglia di blocco del dominio.',
          hints: ['Il cmdlet che mostra i criteri password predefiniti del dominio: guarda LockoutThreshold.', 'Get-ADDefaultDomainPasswordPolicy'],
          answer: ['5', 'cinque'],
          success: `**5 tentativi**, poi 30 minuti di blocco. Ricorda anche gli altri valori: password di almeno 12 caratteri, scadenza a 90 giorni, cronologia di 24. Sono le regole che citerai agli utenti quando chiedono "perché devo cambiarla di nuovo?".`,
        },
        {
          kind: 'task',
          title: 'Chi altro è bloccato',
          body: `Prima di occuparti di Marta, guarda se ci sono altri account bloccati in questo momento. Quanti sono in tutto? Invia il numero con \`flag\`.`,
          objective: 'Invia quanti account sono bloccati adesso.',
          hints: ['Search-ADAccount cerca gli account in uno stato. Quello giusto è -LockedOut.', 'Search-ADAccount -LockedOut'],
          answer: ['4', 'quattro'],
          success: `**Quattro**: Marta, e poi Roberto Galli, Alessia Costa e Paolo Moro. Tre persone di tre uffici diversi, bloccate tutte prima delle otto, quando l'ufficio era ancora chiuso. Non è una coincidenza.`,
        },
        {
          kind: 'lesson',
          title: 'Il registro del controller di dominio',
          body: `@ilse: Ogni volta che un account si blocca, il controller di dominio scrive un evento nel suo registro di **Sicurezza**: l'evento **4740**, "Un account utente è stato bloccato". Dentro c'è il dato che cerchiamo: il **Nome computer chiamante**, cioè il dispositivo da cui sono arrivati i tentativi sbagliati.

@ilse: Gli eventi si leggono con \`Get-WinEvent\`, come nel capitolo W5. Due cose nuove:
- \`-ComputerName DC01\` legge il registro di un **altro** computer, il controller, senza collegarti a lui
- nel filtro metti \`LogName='Security'\` e \`Id=4740\`

@ilse: Il comando completo è \`Get-WinEvent -ComputerName DC01 -FilterHashtable @{LogName='Security'; Id=4740}\`. In tabella vedi solo la prima riga del messaggio: per leggerlo tutto aggiungi \`| Format-List\`, come hai fatto con la schermata blu.

@ilse: Accanto c'è l'evento **4625**, "Accesso non riuscito": uno per ogni password sbagliata, con il nome della postazione e l'indirizzo IP da cui è partito. I 4740 dicono **dove** si è bloccato, i 4625 **come** ci si è arrivati.`,
        },
        {
          kind: 'task',
          title: 'Da dove arrivano',
          body: `Leggi gli eventi **4740** del registro di sicurezza di **DC01**, con il messaggio completo. Da quale dispositivo arrivano i tentativi che bloccano Marta? Invia il nome con \`flag\`.`,
          objective: 'Invia il nome del dispositivo che blocca l\'account di Marta.',
          hints: ['Get-WinEvent con -ComputerName DC01 e -FilterHashtable con LogName e Id; poi | Format-List.', "Get-WinEvent -ComputerName DC01 -FilterHashtable @{LogName='Security'; Id=4740} | Format-List"],
          answer: ['tel-mferri'],
          success: `**TEL-MFERRI**: il telefono di Marta. Ieri alle 17:42 ha cambiato la password dal PC, ma l'app della posta sul telefono ha ancora quella vecchia e ci riprova da sola ogni tanto. Cinque tentativi e l'account si blocca. Ogni mattina, puntuale. E negli stessi eventi c'è un'altra cosa: tre blocchi alle 7:58, tutti da **PC-ORSA-07**.`,
        },
        {
          kind: 'lesson',
          title: 'Prima la causa, poi lo sblocco',
          body: `@ilse: Per Marta la procedura è questa:
1. si chiama Marta e le si fa aggiornare la password nell'app della posta del telefono (o togliere l'account e rimetterlo)
2. **solo dopo** si sblocca l'account

@ilse: Se sblocchi prima, il telefono ci riprova e dopo mezz'ora sei di nuovo al punto di partenza. È quello che è successo ieri.

@ilse: Lo sblocco si fa con \`Unlock-ADAccount\` e il nome dell'account. Sbloccare **non** cambia la password: azzera solo il contatore e riapre l'account.

@ilse: Adesso PC-ORSA-07. Rileggi quello che hai visto:
- tre account di **tre uffici diversi**
- tutti bloccati tra le 7:58:22 e le 7:58:40, cioè in **diciotto secondi**
- da un PC solo, con l'ufficio ancora chiuso

@ilse: Nessun dipendente sbaglia la password di tre colleghi in diciotto secondi. Questo è uno schema d'attacco: qualcuno, o un programma su quel PC, prova password comuni su tanti account diversi. Si chiama **password spraying**: invece di provare tante password su un account, cosa che lo bloccherebbe subito, prova poche password su tanti account. Qui ha superato la soglia e ha lasciato le tracce.

@ilse: In questi casi il primo livello **non sblocca e non indaga da solo**. Raccoglie i dati (quale PC, quali account, a che ora) e passa subito il caso a chi si occupa di sicurezza, cioè a me. Il PC va isolato dalla rete, e quei tre account vanno sbloccati solo con una password nuova, decisa insieme.`,
        },
        {
          kind: 'task',
          title: 'Sblocca Marta',
          body: `Marta ha aggiornato la password nell'app della posta del telefono (l'hai guidata al telefono). Adesso sblocca l'account **mferri**.`,
          objective: 'Sblocca l\'account di Marta.',
          hints: ['Il cmdlet che sblocca un account del dominio.', 'Unlock-ADAccount mferri'],
          state: (sh) => userOf(sh, 'mferri')?.locked === false,
          success: `Sbloccato. Il telefono adesso usa la password nuova: domani mattina Marta entra al primo colpo. Gli altri tre account li lasci bloccati.`,
        },
        {
          kind: 'task',
          title: 'Il PC delle 7:58',
          body: `Raccogli i dati su **PC-ORSA-07** per il passaggio a Ilse: guarda l'account del computer con le proprietà \`OperatingSystem\` e \`LastLogonDate\`.`,
          objective: 'Mostra sistema operativo e ultimo accesso di PC-ORSA-07.',
          hints: ['Get-ADComputer con il nome del PC e -Properties con le due proprietà.', 'Get-ADComputer PC-ORSA-07 -Properties OperatingSystem,LastLogonDate'],
          check: psEv('get-adcomputer', (a) => has(a, 'pc-orsa-07', 'operatingsystem')),
          success: `**Windows 10 Pro**, ultimo accesso al dominio alle **07:57:48**, un minuto prima dei blocchi. Windows 10 non riceve più aggiornamenti di sicurezza: è il PC più debole della rete. Il tuo passaggio a Ilse: "PC-ORSA-07 (Windows 10, fuori supporto), 16/12 dalle 7:58:22 alle 7:58:40, tentativi falliti e blocco su rgalli, acosta, pmoro. Account lasciati bloccati. Chiedo isolamento del PC e verifica." Breve, con i fatti, senza conclusioni affrettate.`,
        },
        {
          kind: 'quiz',
          title: 'Sbloccare subito?',
          question: 'Marta è bloccata di nuovo, e hai trovato che il suo telefono usa la password vecchia. Perché non la sblocchi subito?',
          options: [
            'Perché il telefono riproverebbe con la password vecchia e la bloccherebbe di nuovo',
            'Perché lo sblocco cambia la password, e Marta non potrebbe più entrare',
            'Perché un account bloccato si può sbloccare solo dal controller di dominio',
            'Perché dopo lo sblocco bisogna sempre aspettare il riavvio del telefono',
          ],
          correct: 0,
          explain: `Lo sblocco azzera il contatore ma non toglie la causa. Finché il dispositivo usa la password vecchia, l'account torna a bloccarsi. Prima la causa, poi lo sblocco.`,
        },
        {
          kind: 'quiz',
          title: 'Tre account in diciotto secondi',
          question: 'Tre account di uffici diversi si bloccano in pochi secondi, tutti dallo stesso PC, a ufficio chiuso. Cosa fa il primo livello?',
          options: [
            'Non li sblocca, raccoglie PC, account e orari e passa subito il caso alla sicurezza',
            'Li sblocca tutti e tre, così i colleghi possono lavorare quando arrivano',
            'Disattiva gli account dei tre colleghi, perché sono stati compromessi',
            'Riavvia il PC da remoto e chiude il ticket come errore di battitura',
          ],
          correct: 0,
          explain: `È lo schema del password spraying: poche password su tanti account. Sbloccare darebbe all'attaccante altri tentativi; disattivare o riavviare cancellerebbe tracce utili. Si raccolgono i fatti e si passa il caso.`,
        },
      ],
      recap: [
        ['Get-ADUser mferri -Properties LockedOut,BadLogonCount,LastBadPasswordAttempt,PasswordLastSet', 'Lo stato di blocco di un account'],
        ['Get-ADDefaultDomainPasswordPolicy', 'Le regole delle password e del blocco'],
        ['Search-ADAccount -LockedOut', 'Tutti gli account bloccati adesso'],
        ["Get-WinEvent -ComputerName DC01 -FilterHashtable @{LogName='Security'; Id=4740} | Format-List", 'Chi è stato bloccato, e da quale dispositivo'],
        ['4740 / 4625', 'Account bloccato / accesso non riuscito'],
        ['Unlock-ADAccount mferri', 'Sblocca (dopo aver tolto la causa)'],
        ['Get-ADComputer PC -Properties OperatingSystem,LastLogonDate', 'I dati di un computer del dominio'],
      ],
    },

    // ================================================================== W7.3
    {
      id: 'chW7-m3',
      title: 'Chi chiama davvero',
      tagline: 'Il direttore chiede una password nuova, subito, sulla sua mail personale. La voce è la sua. Il numero no.',
      xp: 110,
      pc: 'ORSA-HD01',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'L\'help desk è una porta',
          body: `@ilse: Reimpostare una password è un'operazione da un minuto. Il difficile è un altro: **essere sicuri che chi chiama sia davvero chi dice di essere**.

@ilse: Pensaci: chi vuole entrare in un'azienda non ha bisogno di forzare niente se può telefonare all'help desk e farsi dare una password nuova. È una tecnica di **ingegneria sociale**, cioè l'attacco alle persone invece che ai computer. Nel 2023 una grande catena di hotel e casinò americana è stata bloccata per giorni proprio così: una telefonata all'help desk, una password reimpostata, e da lì gli attaccanti sono entrati nei sistemi.

@ilse: Chi attacca così usa sempre gli stessi ingredienti:
- **fretta**: "devo entrare subito, ho una riunione tra cinque minuti"
- **autorità**: "sono il direttore", "chiamo per conto del direttore"
- **un canale diverso**: "mandala alla mia mail personale", "sono fuori, chiamami su questo numero"
- a volte una voce credibile: con l'intelligenza artificiale oggi si imita anche la voce di una persona

@ilse: La regola che ti protegge: **non ti fidi del canale da cui arriva la richiesta**. Richiami tu, a un numero che conosci già, quello scritto nella directory, non quello che ti dà chi chiama. È come la banca, che per una cosa importante ti richiama al numero che ha in archivio, non a quello da cui le hai telefonato. In più, per le richieste insolite, si chiede conferma al **responsabile** della persona, anche lui scritto nell'account (la proprietà \`Manager\`).

@ilse: Le proprietà utili: \`Title\` (il ruolo), \`OfficePhone\` (il numero interno), \`MobilePhone\` (il cellulare aziendale), \`Manager\` (il responsabile).`,
        },
        {
          kind: 'task',
          title: 'Il numero in directory',
          body: `Ticket 1, telefonata delle 9:05: "Sono Giorgio Sala, il direttore. Sono a Milano, ho perso l'accesso e tra dieci minuti presento il bilancio. Reimpostami la password e mandala a giorgio.sala.privato@gmail.com. Sono al +39 351 044 9187." Prima di tutto, guarda l'account **gsala** con \`Title\`, \`OfficePhone\` e \`MobilePhone\`. Qual è il **cellulare** registrato in directory? Invialo con \`flag\`.`,
          objective: 'Invia il cellulare di Giorgio Sala registrato in directory.',
          hints: ['Get-ADUser gsala -Properties con le tre proprietà separate da virgole.', 'Get-ADUser gsala -Properties Title,OfficePhone,MobilePhone'],
          answer: ['+39 335 600 1122', '+393356001122', '3356001122', '335 600 1122', '335 6001122'],
          success: `In directory c'è **+39 335 600 1122**, non il numero da cui ha chiamato. Richiami quel numero: risponde la segreteria, poi Giorgio Sala in persona, che ti richiama dalla riunione in sede. Non è a Milano e non ha chiamato nessuno. Era un tentativo.`,
        },
        {
          kind: 'quiz',
          title: 'Il finto direttore',
          question: 'Hai scoperto che la telefonata del "direttore" era falsa. Cosa fai adesso?',
          options: [
            'Lo segnali subito a Ilse con ora, numero chiamante e richiesta, e avvisi il direttore',
            'Niente: non hai reimpostato la password, quindi non è successo niente',
            'Richiami il numero +39 351 per chiedere spiegazioni a chi ha telefonato',
            'Reimposti comunque la password del direttore, per sicurezza, e gliela mandi in chat',
          ],
          correct: 0,
          explain: `Un tentativo fallito è un'informazione preziosa: vuol dire che qualcuno sta prendendo di mira l'azienda, e magari ha già chiamato o chiamerà altri colleghi. Si segnala subito, con i dettagli. Richiamare l'attaccante non serve a niente.`,
        },
        {
          kind: 'lesson',
          title: 'Il reset fatto bene',
          body: `@ilse: Ticket 2: Fabio Donati, amministrazione, è tornato dalle ferie: la password è scaduta e non ricorda quella vecchia. Hai richiamato Fabio al numero interno, e il suo responsabile, Roberto Galli, ha confermato. Si procede.

@ilse: Il reset si fa con \`Set-ADAccountPassword\`:
- l'opzione \`-Reset\` vuol dire "reimposta senza conoscere la password vecchia". Il tecnico non deve mai conoscere la password vecchia di nessuno, e **non la chiede mai**
- senza altro, la console ti chiede la password nuova due volte, senza mostrarla. Esiste anche \`-NewPassword\` per scriverla nel comando, ma così resta nella cronologia di PowerShell: meglio di no

@ilse: La password che scegli è **temporanea**: la conosci tu, quindi non deve durare. Per questo, subito dopo, si obbliga l'utente a cambiarla al primo accesso con \`Set-ADUser\` e \`-ChangePasswordAtLogon $true\`. \`$true\` in PowerShell è il valore "vero".

@ilse: Come si consegna la password temporanea: a voce, alla persona verificata, oppure in busta chiusa. Mai per email, mai in chat, mai su un post-it sul monitor.`,
        },
        {
          kind: 'task',
          title: 'Verifica Fabio',
          body: `Prima del reset, controlla l'account **fdonati** con \`MobilePhone\`, \`Manager\` e \`PasswordExpired\`: il responsabile è Roberto Galli, e la password risulta davvero scaduta?`,
          objective: 'Mostra cellulare, responsabile e scadenza della password di Fabio.',
          hints: ['Get-ADUser fdonati -Properties con le tre proprietà.', 'Get-ADUser fdonati -Properties MobilePhone,Manager,PasswordExpired'],
          check: psEv('get-aduser', (a) => has(a, 'fdonati', 'manager', 'passwordexpired')),
          success: `Manager: \`CN=Roberto Galli,...\`, quello che ha confermato. PasswordExpired: **True**. Tutto torna con il racconto di Fabio.`,
        },
        {
          kind: 'task',
          title: 'Reimposta',
          body: `Reimposta la password di **fdonati**, lasciando che la console te la chieda.`,
          objective: 'Reimposta la password di Fabio.',
          hints: ['Set-ADAccountPassword con il nome dell\'account e -Reset.', 'Set-ADAccountPassword fdonati -Reset'],
          state: (sh) => !!adOf(sh)?.log.includes('reset:fdonati'),
          success: `Password temporanea impostata. Gliela detti a voce, lettera per lettera.`,
        },
        {
          kind: 'task',
          title: 'Da cambiare al primo accesso',
          body: `Obbliga Fabio a cambiare la password al primo accesso.`,
          objective: 'Imposta il cambio password al prossimo accesso di Fabio.',
          hints: ['Set-ADUser con -ChangePasswordAtLogon e il valore vero di PowerShell.', 'Set-ADUser fdonati -ChangePasswordAtLogon $true'],
          state: (sh) => !!userOf(sh, 'fdonati')?.mustChange,
          success: `Fatto. Al primo accesso Windows chiederà a Fabio una password sua, che tu non conoscerai mai.`,
        },
        {
          kind: 'lesson',
          title: 'Dove arriva il primo livello',
          body: `@ilse: Ticket 3, una mail: "Siamo il fornitore del gestionale sinistri. Per un aggiornamento urgente ci serve la password dell'account svc.gestionale. Potete reimpostarla e mandarcela?"

@ilse: Ci sono tre tipi di account in un dominio:
- gli **account delle persone**: uno per persona, mai condivisi. Sono quelli che gestisci tu
- gli **account di servizio**: li usano i programmi, come il gestionale, per collegarsi al database o alle cartelle. Hanno spesso molti permessi e password lunghe che nessuno digita. Se cambi la password, il programma si ferma finché non la aggiorni anche nel programma
- gli **account amministrativi**: quelli degli amministratori del dominio, come \`adm.ilse\`. Chi li ruba si prende tutta l'azienda

@ilse: Per questo la tua delega copre solo la Sede. Gli account di servizio stanno nella OU \`Servizi\`, gli amministratori in \`Amministratori\`, e lì \`Helpdesk-L1\` non ha diritti: se ci provi, la risposta è \`Insufficient access rights to perform the operation\`. Non è un guasto, è il sistema che funziona.

@ilse: E comunque una password non si manda mai a un fornitore per email. Se il fornitore deve lavorare, si organizza con il referente, si dà un accesso temporaneo e tracciato, e si chiude alla fine.`,
        },
        {
          kind: 'task',
          title: 'L\'account di servizio',
          body: `Guarda l'account **svc.gestionale** con la proprietà \`Description\`. In quale **OU** si trova? (Leggi il DistinguishedName.) Invia il nome della OU con \`flag\`.`,
          objective: 'Invia la OU in cui si trova svc.gestionale.',
          hints: ['Get-ADUser svc.gestionale -Properties Description. Nel DistinguishedName, la OU è subito dopo CN=...', 'Get-ADUser svc.gestionale -Properties Description'],
          answer: ['servizi', 'ou=servizi'],
          success: `OU **Servizi**, fuori dalla tua delega. E la descrizione dice: "NON modificare: referente Ilse". Rispondi al fornitore che la richiesta passa a Ilse, e inoltri la mail a lei. Ilse verificherà con il fornitore al numero del contratto, non a quello nella mail.`,
        },
        {
          kind: 'lesson',
          title: 'Chi se ne va',
          body: `@ilse: Ticket 4, dalle risorse umane: "Lucia Neri, amministrazione, ha lasciato l'azienda venerdì 13. Ticket 4471."

@ilse: Quando qualcuno lascia l'azienda, l'account **non si cancella subito**: si **disattiva**. Perché:
- cancellato, l'account sparisce con i suoi identificativi, e i permessi sulle cartelle diventano numeri senza nome. Se serve un file di Lucia, o una sua mail, è un problema
- disattivato, nessuno può entrare, ma tutto resta lì, e si può riattivare in un minuto se ci si è sbagliati
- la cancellazione vera si fa dopo un periodo deciso dall'azienda (per esempio 90 giorni), con il via libera del responsabile

@ilse: I passi, in ordine:
1. \`Disable-ADAccount lneri\`: nessuno può più entrare
2. \`Set-ADUser lneri -Description "..."\`: scrivi perché e quando, con il numero del ticket. Chi guarda l'account tra sei mesi deve capire senza chiedere
3. sposti l'account nella OU \`Disabilitati\`, così non si confonde con gli attivi. Lo spostamento si fa con \`Move-ADObject\`, che vuole la destinazione con \`-TargetPath\` (il DN della OU). Il modo più comodo è prendere l'account e passarlo con la pipeline: \`Get-ADUser lneri | Move-ADObject -TargetPath "OU=Disabilitati,DC=orsa,DC=local"\`

@ilse: Gli account dimenticati attivi sono un regalo per gli attaccanti: nessuno li usa, quindi nessuno si accorge se li usa qualcun altro.`,
        },
        {
          kind: 'task',
          title: 'Disattiva',
          body: `Disattiva l'account **lneri**.`,
          objective: 'Disattiva l\'account di Lucia Neri.',
          hints: ['Il cmdlet che disattiva un account del dominio.', 'Disable-ADAccount lneri'],
          state: (sh) => userOf(sh, 'lneri')?.enabled === false,
          success: `Disattivato: da adesso le credenziali di Lucia non aprono più niente, né i PC né la posta.`,
        },
        {
          kind: 'task',
          title: 'La descrizione',
          body: `Scrivi nella descrizione di **lneri** il motivo, la data e il ticket, per esempio: "Uscita 13/12/2045 - ticket 4471". Ricorda le virgolette: il testo ha degli spazi.`,
          objective: 'Scrivi nella descrizione di Lucia uscita e numero del ticket.',
          hints: ['Set-ADUser lneri -Description seguito dal testo tra virgolette.', 'Set-ADUser lneri -Description "Uscita 13/12/2045 - ticket 4471"'],
          state: (sh) => /4471/.test(userOf(sh, 'lneri')?.desc ?? ''),
          success: `Fatto. Chi aprirà l'account tra qualche mese saprà subito cosa è successo e dove cercare il ticket.`,
        },
        {
          kind: 'task',
          title: 'Nella OU Disabilitati',
          body: `Sposta l'account di Lucia nella OU **Disabilitati**: \`OU=Disabilitati,DC=orsa,DC=local\`.`,
          objective: 'Sposta lneri nella OU Disabilitati.',
          hints: ['Prendi l\'account con Get-ADUser e passalo con | a Move-ADObject -TargetPath "...".', 'Get-ADUser lneri | Move-ADObject -TargetPath "OU=Disabilitati,DC=orsa,DC=local"'],
          state: (sh) => userOf(sh, 'lneri')?.ou === OU_DISABILITATI,
          success: `Spostato. Nella OU Amministrazione restano solo le persone che lavorano davvero lì.`,
        },
        {
          kind: 'task',
          title: 'Gli account dimenticati',
          body: `Cerca gli account **attivi** che non entrano da almeno **90 giorni**. Uno dei due è di una persona che tornerà a gennaio, l'altro va segnalato al responsabile per la disattivazione. Leggi le descrizioni (con \`Get-ADUser NOME -Properties Description\`) e invia con \`flag\` il **nome account** da segnalare.`,
          objective: 'Invia l\'account inattivo da segnalare per la disattivazione.',
          hints: ['Search-ADAccount con -AccountInactive e -TimeSpan 90. Poi la descrizione dei due account trovati.', 'Search-ADAccount -AccountInactive -TimeSpan 90'],
          answer: ['tserra'],
          success: `**tserra**: lo stage di Tommaso è finito a giugno e nessuno ha chiuso l'account. Elena Rossi invece è in maternità fino a gennaio: il suo account è inattivo, ma è giusto che resti. "Inattivo" non vuol dire "da disattivare": si chiede sempre a chi conosce le persone. Mandi a Giorgio Sala, responsabile di Tommaso, la richiesta di conferma.`,
        },
        {
          kind: 'quiz',
          title: 'Disattivare o cancellare',
          question: 'Un dipendente lascia l\'azienda oggi. Cosa fa l\'help desk con il suo account?',
          options: [
            'Lo disattiva, scrive motivo e ticket nella descrizione e lo sposta tra i disattivati',
            'Lo cancella subito, così nessuno può più usarlo in nessun modo',
            'Gli cambia la password e la comunica al responsabile, che la userà per la posta',
            'Lo lascia attivo per un mese, nel caso debba ancora consultare qualcosa',
          ],
          correct: 0,
          explain: `Disattivare chiude l'accesso e conserva tutto (file, permessi, posta) per il tempo deciso dall'azienda. Cancellare subito fa perdere i riferimenti; condividere una password o lasciare l'account aperto sono rischi.`,
        },
        {
          kind: 'quiz',
          title: 'La richiesta del fornitore',
          question: 'Un fornitore chiede per email la password di un account di servizio, "per un aggiornamento urgente". Cosa fai?',
          options: [
            'Non la mandi e passi la richiesta al referente, che verificherà con il fornitore per altra via',
            'La reimposti e la mandi in risposta alla stessa email, visto che è urgente',
            'Mandi la password attuale, che è già scritta nella descrizione dell\'account',
            'Crei un nuovo account amministratore per il fornitore e gli mandi quello',
          ],
          correct: 0,
          explain: `Gli account di servizio sono fuori dalla delega del primo livello, e le password non viaggiano per email. Una richiesta urgente da un canale non verificato è esattamente lo schema dell'ingegneria sociale.`,
        },
      ],
      recap: [
        ['Get-ADUser NOME -Properties Title,OfficePhone,MobilePhone,Manager', 'I dati per verificare chi chiama'],
        ['richiamata', 'Al numero in directory, mai a quello dato da chi chiama'],
        ['Set-ADAccountPassword NOME -Reset', 'Reimposta: la console chiede la password'],
        ['Set-ADUser NOME -ChangePasswordAtLogon $true', 'Da cambiare al primo accesso'],
        ['Insufficient access rights', 'Fuori dalla delega: si passa il caso'],
        ['Disable-ADAccount NOME', 'Chi se ne va: disattivato, non cancellato'],
        ['Get-ADUser NOME | Move-ADObject -TargetPath "OU=...,DC=..."', 'Sposta in un\'altra OU'],
        ['Search-ADAccount -AccountInactive -TimeSpan 90', 'Gli account fermi da 90 giorni'],
      ],
    },

    // ================================================================== W7.4
    {
      id: 'chW7-m4',
      title: 'I criteri di gruppo',
      tagline: 'Davide è stato assunto ieri. Non vede l\'unità S: e il suo PC non si blocca mai da solo.',
      xp: 110,
      pc: 'PC-ORSA-21',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Che cosa sono i criteri di gruppo',
          body: `@ilse: In un dominio non si configura un PC alla volta. Le regole si scrivono una volta sola, sul controller, e arrivano da sole a tutti i PC e a tutti gli utenti a cui servono. Questo sistema si chiama **Criteri di gruppo** (in inglese Group Policy), e ogni pacchetto di regole è un **oggetto Criteri di gruppo**, in sigla **GPO**.

@ilse: Pensa a un condominio. C'è il regolamento del condominio, che vale per tutti. Poi ogni scala può avere il suo regolamento, che vale solo per chi abita lì. Con i criteri di gruppo è uguale:
- una GPO si **collega** a un contenitore: al dominio intero o a una OU
- vale per gli oggetti in quel contenitore **e in tutte le OU sotto**: si chiama **ereditarietà**
- ogni GPO ha una parte **computer** (si applica al PC, qualunque sia l'utente: il blocco dello schermo, il firewall, BitLocker) e una parte **utente** (segue la persona su qualunque PC: le unità di rete, lo sfondo)

@ilse: Le GPO di Orsa:
- **Default Domain Policy**, collegata al dominio: le regole delle password per tutti
- **Sicurezza PC Sede**, collegata alla OU \`PC\`: blocco dello schermo dopo 10 minuti, firewall, BitLocker
- **Unità P: Comune**, **Unità S: Sinistri** e **Sfondo aziendale**, collegate alla OU \`Utenti\`

@ilse: Un dettaglio che conta: la GPO "Unità S: Sinistri" ha un **filtro di sicurezza**. Non vale per tutti gli utenti della OU, ma solo per i membri del gruppo \`Sinistri\`: è inutile collegare S: a chi non ha il permesso di aprirla.

@ilse: Per sapere quali GPO arrivano davvero a un PC e al suo utente si usa \`gpresult /r\` (r come riepilogo), direttamente sul PC. Funziona anche in PowerShell.`,
        },
        {
          kind: 'task',
          title: 'Cosa arriva a Davide',
          body: `Sei sul PC di Davide, collegato con il tuo strumento di assistenza (che ha anche i comandi di Active Directory). Guarda il riepilogo dei criteri applicati. Nella parte **IMPOSTAZIONI UTENTE**, quale GPO **non** viene applicata perché filtrata? Invia il nome con \`flag\`.`,
          objective: 'Invia il nome della GPO utente filtrata.',
          hints: ['gpresult con l\'opzione del riepilogo. Cerca il riquadro "non applicati perché filtrati" sotto IMPOSTAZIONI UTENTE.', 'gpresult /r'],
          answer: ['unità s: sinistri', 'unita s: sinistri', 'unità s', 'unita s', 'unità s sinistri', 'unita s sinistri'],
          success: `**Unità S: Sinistri**, "Accesso negato (filtro di sicurezza)": Davide non è nel gruppo Sinistri. E guarda anche la parte **IMPOSTAZIONI COMPUTER**: c'è solo Default Domain Policy. "Sicurezza PC Sede" non compare nemmeno tra le filtrate. Leggi la prima riga di quella parte: \`CN=PC-ORSA-21,CN=Computers,DC=orsa,DC=local\`.`,
        },
        {
          kind: 'lesson',
          title: 'Due cause, due correzioni',
          body: `@ilse: Hai trovato due problemi diversi.

@ilse: **Il PC è nel posto sbagliato.** Quando un PC entra nel dominio, se nessuno dice dove metterlo, finisce in \`CN=Computers\`. Nota la sigla: **CN**, non OU. \`Computers\` non è un'unità organizzativa ma un **contenitore** predefinito, e ai contenitori **non si possono collegare GPO**. Un PC lì riceve solo le regole del dominio intero: niente blocco dello schermo, niente BitLocker obbligatorio. Succede spesso con i PC nuovi, ed è un rischio vero: proprio i portatili nuovi, i più facili da perdere, restano senza cifratura. La correzione: spostarlo nella OU \`PC\`, con \`Move-ADObject\`, come hai fatto con Lucia.

@ilse: **Davide non è nel gruppo.** I gruppi si vedono con \`Get-ADPrincipalGroupMembership\` e il nome dell'account, e si modificano con \`Add-ADGroupMember -Identity GRUPPO -Members utente\`. Il permesso di aggiungerlo l'ha dato il suo responsabile, Paolo Moro, nel ticket.

@ilse: C'è un tranello. Quando un utente accede, il controller gli prepara un **token**: una specie di pass con scritto sopra a quali gruppi appartiene. Windows usa quel pass per tutta la sessione e **non lo rilegge**. Se aggiungi Davide al gruppo adesso, il suo pass dice ancora il contrario finché lui non esce e rientra. È il motivo di tanti "ho aggiunto il gruppo ma non funziona": funziona, al prossimo accesso.

@ilse: Le regole dei computer invece si rileggono con \`gpupdate /force\`: Windows lo fa da solo ogni 90 minuti circa, \`gpupdate\` lo fa subito, e \`/force\` riapplica tutto, non solo quello che è cambiato.`,
        },
        {
          kind: 'task',
          title: 'I gruppi di Davide',
          body: `Guarda i gruppi dell'account **drusso**.`,
          objective: 'Mostra i gruppi di Davide.',
          hints: ['Il cmdlet che elenca i gruppi di un utente (principal).', 'Get-ADPrincipalGroupMembership drusso'],
          check: psEv('get-adprincipalgroupmembership', (a) => has(a, 'drusso')),
          success: `Solo **Domain Users**, il gruppo in cui finisce chiunque abbia un account. Davide non è in Sinistri: il ticket di assunzione è stato chiuso senza questo passaggio.`,
        },
        {
          kind: 'task',
          title: 'Nel gruppo Sinistri',
          body: `Aggiungi **drusso** al gruppo **Sinistri** (l'ha chiesto Paolo Moro, il suo responsabile).`,
          objective: 'Aggiungi Davide al gruppo Sinistri.',
          hints: ['Add-ADGroupMember con -Identity per il gruppo e -Members per l\'utente.', 'Add-ADGroupMember -Identity Sinistri -Members drusso'],
          state: (sh) => !!adOf(sh)?.groups.find((g) => g.name === 'Sinistri')?.members.includes('drusso'),
          success: `Aggiunto. Nella directory adesso Davide è nel gruppo. Nel suo pass, non ancora.`,
        },
        {
          kind: 'task',
          title: 'Dov\'è il PC',
          body: `Guarda l'account del computer **PC-ORSA-21**. Nel DistinguishedName, il PC sta in una OU o in un contenitore CN?`,
          objective: 'Mostra l\'account del computer PC-ORSA-21.',
          hints: ['Get-ADComputer con il nome del PC.', 'Get-ADComputer PC-ORSA-21'],
          check: psEv('get-adcomputer', (a) => has(a, 'pc-orsa-21')),
          success: `\`CN=PC-ORSA-21,CN=Computers,DC=orsa,DC=local\`: è nel contenitore predefinito. Lì nessuna GPO della Sede lo raggiunge.`,
        },
        {
          kind: 'task',
          title: 'Nella OU dei PC',
          body: `Sposta **PC-ORSA-21** nella OU dei PC: \`OU=PC,OU=Sede,DC=orsa,DC=local\`.`,
          objective: 'Sposta PC-ORSA-21 nella OU PC.',
          hints: ['Prendi il computer con Get-ADComputer e passalo con | a Move-ADObject -TargetPath "...".', 'Get-ADComputer PC-ORSA-21 | Move-ADObject -TargetPath "OU=PC,OU=Sede,DC=orsa,DC=local"'],
          state: (sh) => adOf(sh)?.computers.find((c) => c.name === 'PC-ORSA-21')?.ou === OU_PC,
          success: `Spostato. Adesso il PC è dove la GPO "Sicurezza PC Sede" lo può raggiungere. Ma il PC non lo sa ancora.`,
        },
        {
          kind: 'task',
          title: 'Riapplica i criteri',
          body: `Fai riapplicare subito tutti i criteri al PC.`,
          objective: 'Riapplica i criteri di gruppo.',
          hints: ['gpupdate con l\'opzione che riapplica tutto.', 'gpupdate /force'],
          check: winEv('gpupdate', (a, ok) => ok && a.includes('/force')),
          success: `"L'aggiornamento dei criteri computer è stato completato." Controlliamo cosa è cambiato.`,
        },
        {
          kind: 'task',
          title: 'Di nuovo il riepilogo',
          body: `Guarda di nuovo il riepilogo dei criteri. Quale GPO compare adesso tra quelle applicate al **computer**, che prima mancava? Invia il nome con \`flag\`.`,
          objective: 'Invia la GPO computer applicata dopo lo spostamento.',
          hints: ['Lo stesso comando del riepilogo. Guarda IMPOSTAZIONI COMPUTER, poi anche IMPOSTAZIONI UTENTE.', 'gpresult /r'],
          answer: ['sicurezza pc sede'],
          success: `**Sicurezza PC Sede**: blocco dello schermo, firewall e BitLocker adesso valgono anche qui. Ma nella parte utente "Unità S: Sinistri" è ancora filtrata, e nella lista dei gruppi di Davide Sinistri non c'è. È il token: Davide deve uscire e rientrare.`,
        },
        {
          kind: 'task',
          title: 'Esci e rientra',
          body: `Davide ha salvato il suo lavoro. Disconnettilo, così al nuovo accesso riceve un token con i gruppi aggiornati.`,
          objective: 'Disconnetti l\'utente e fallo rientrare.',
          hints: ['Il comando che disconnette l\'utente; in alternativa shutdown con l\'opzione /l.', 'logoff'],
          check: winEv('logoff'),
          success: `Nuovo accesso: il controller ha preparato un pass nuovo, con Sinistri. All'accesso si applicano anche i criteri utente.`,
        },
        {
          kind: 'task',
          title: 'L\'unità S:',
          body: `Controlla le unità di rete collegate. C'è **S:**?`,
          objective: 'Mostra le unità di rete collegate.',
          hints: ['net use senza altro elenca le unità di rete.', 'net use'],
          check: winEv('net-use'),
          success: `**S:** collegata a \`\\\\FS01\\Sinistri\`, insieme a P:. Nessuno l'ha collegata a mano: l'ha fatto la GPO, e lo rifarà su qualunque PC Davide usi. Nel ticket: PC spostato da CN=Computers alla OU PC (mancavano blocco schermo, firewall e BitLocker), utente aggiunto a Sinistri su richiesta del responsabile, verificato dopo un nuovo accesso.`,
        },
        {
          kind: 'quiz',
          title: 'Il gruppo che non funziona',
          question: 'Hai aggiunto un utente a un gruppo, ma la cartella del gruppo gli dice ancora "Accesso negato". Qual è la spiegazione più probabile?',
          options: [
            'Il suo token è stato creato all\'accesso, prima dell\'aggiunta: deve uscire e rientrare',
            'I gruppi del dominio si aggiornano solo una volta al giorno, durante la notte',
            'Bisogna anche aggiungere l\'utente al gruppo locale Administrators del PC',
            'Il file server va riavviato per leggere i membri nuovi dei gruppi',
          ],
          correct: 0,
          explain: `I gruppi entrano nel token al momento dell'accesso, e Windows non lo rilegge durante la sessione. gpupdate non basta: serve un nuovo accesso.`,
        },
        {
          kind: 'quiz',
          title: 'CN=Computers',
          question: 'Un PC nuovo è in CN=Computers e non riceve la GPO con BitLocker obbligatorio. Perché?',
          options: [
            'Perché Computers è un contenitore, non una OU, e ai contenitori non si collegano GPO',
            'Perché i PC nuovi ricevono le GPO solo dopo trenta giorni nel dominio',
            'Perché BitLocker si attiva solo sui PC che hanno già un utente amministratore locale',
            'Perché il filtro di sicurezza blocca tutti i computer che hanno un nome con il trattino',
          ],
          correct: 0,
          explain: `CN=Computers è il contenitore predefinito dove finiscono i PC appena aggiunti. Riceve solo le GPO collegate al dominio. Si sposta il PC nella OU giusta, e lì arrivano le sue regole.`,
        },
      ],
      recap: [
        ['GPO', 'Un pacchetto di regole, collegato al dominio o a una OU'],
        ['gpresult /r', 'Le GPO applicate e filtrate, per computer e utente'],
        ['gpupdate /force', 'Riapplica subito tutti i criteri'],
        ['Get-ADPrincipalGroupMembership NOME', 'I gruppi di un utente'],
        ['Add-ADGroupMember -Identity GRUPPO -Members NOME', 'Aggiunge a un gruppo'],
        ['CN=Computers', 'Il contenitore dei PC nuovi: nessuna GPO della Sede'],
        ['Get-ADComputer PC | Move-ADObject -TargetPath "OU=..."', 'Sposta il PC nella OU giusta'],
        ['logoff', 'Nuovo accesso: il token prende i gruppi aggiornati'],
      ],
    },
  ],
};
