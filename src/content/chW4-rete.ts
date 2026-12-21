// Campagna SUPPORTO IT WINDOWS · capitolo W4 · La rete vista dal supporto.
// "Internet non va": l'indirizzo 169.254 e il DHCP, il DNS sbagliato, il profilo di rete e
// il firewall, le porte, le unità di rete e la stampante che ha cambiato indirizzo.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { WinSystem } from '../engine/pwsh';
import { registerPc, type WinAdapter, type WinOs, type WinStartup } from '../engine/winos';
import type { LanInfo } from '../engine/winnet';
import type { Chapter } from '../game/types';

// ---------------------------------------------------------------- i PC dei clienti

const STARTUP: WinStartup[] = [{ Name: 'Windows Security notification', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Basso' }];

const eth = (over: Partial<WinAdapter>): WinAdapter => ({
  name: 'Ethernet',
  kind: 'Ethernet',
  desc: 'Intel(R) Ethernet Connection (17) I219-V',
  mac: '3C-52-82-4E-19-A0',
  connected: true,
  dhcp: true,
  dns: [],
  ...over,
});

const os = (owner: string, adapters: WinAdapter[], lan: LanInfo): WinOs => ({
  edition: 'Windows 11 Pro',
  version: '24H2',
  build: '26100.2605',
  arch: '64 bit',
  manufacturer: 'HP',
  model: 'ProDesk 400 G9',
  cpu: 'Intel(R) Core(TM) i5-12500 @ 3,00GHz',
  ramMb: 16384,
  ramFreeMb: 9120,
  bios: 'HP U01 Ver. 02.10.00',
  installed: '14/01/2044, 11:02:40',
  boot: '04/12/2045, 07:41:10',
  uptimeDays: 0,
  domain: 'WORKGROUP',
  owner,
  hotfixes: ['KB5048667'],
  adapters,
  disk: { totalGb: 476, freeGb: 288, label: 'Windows', serial: '7B20-11C4' },
  startup: STARTUP,
  lan,
});

/** Siti su Internet, uguali per tutti i clienti. */
const INTERNET = {
  'one.one.one.one': { ip: '1.1.1.1', ms: 9, internet: true, hops: ['10.64.0.1', '172.16.20.9', '172.70.48.1'] },
  'portale.fornitori.nc': { ip: '31.14.22.8', ms: 18, internet: true, ports: [443], hops: ['10.64.0.1', '172.16.20.9', '31.14.0.1'] },
  'catasto.nc': { ip: '41.22.10.5', ms: 22, internet: true, ports: [443], hops: ['10.64.0.1', '172.16.20.9', '41.22.0.1'] },
};

// PC-GALLO: il panificio Gallo. Stamattina è mancata la corrente e il PC si è acceso prima del router.
registerPc(() => ({
  hostname: 'PC-GALLO',
  user: 'lgallo',
  os: os('Panificio Gallo', [eth({ ipv4: '169.254.31.77', mask: '255.255.0.0', dhcpServer: '192.168.10.1' })], {
    hosts: { router: { ip: '192.168.10.1', ms: 1, ports: [80] }, ...INTERNET },
    dnsUp: ['192.168.10.1'],
    dhcp: { ip: '192.168.10.23', mask: '255.255.255.0', gw: '192.168.10.1', dns: ['192.168.10.1'], server: '192.168.10.1' },
    profile: 'Private',
    networkName: 'Rete',
  }),
}));

// PC-AGENZIA: l'agenzia immobiliare Riva. Il DNS scritto a mano punta a un server che non c'è più.
registerPc(() => ({
  hostname: 'PC-AGENZIA',
  user: 'mriva',
  os: os('Agenzia immobiliare Riva', [eth({ ipv4: '192.168.30.40', mask: '255.255.255.0', gw: '192.168.30.1', dns: ['192.168.30.250'], dnsManual: true, dhcpServer: '192.168.30.1' })], {
    hosts: { router: { ip: '192.168.30.1', ms: 1, ports: [80] }, ...INTERNET },
    dnsUp: ['192.168.30.1'],
    dhcp: { ip: '192.168.30.40', mask: '255.255.255.0', gw: '192.168.30.1', dns: ['192.168.30.1'], server: '192.168.30.1' },
    profile: 'Private',
    networkName: 'Rete',
  }),
}));

// PC-LUNA: lo studio grafico Luna. Dopo un aggiornamento la rete è diventata "pubblica".
registerPc(() => ({
  hostname: 'PC-LUNA',
  user: 'eluna',
  os: os('Studio grafico Luna', [eth({ ipv4: '192.168.50.12', mask: '255.255.255.0', gw: '192.168.50.1', dns: ['192.168.50.1'], dhcpServer: '192.168.50.1' })], {
    hosts: {
      router: { ip: '192.168.50.1', ms: 1, ports: [80] },
      'pc-marco': { ip: '192.168.50.14', ms: 1, ports: [445] },
      licenze: { ip: '192.168.50.5', ms: 1, ports: [3389] },
      ...INTERNET,
    },
    dnsUp: ['192.168.50.1'],
    dhcp: { ip: '192.168.50.12', mask: '255.255.255.0', gw: '192.168.50.1', dns: ['192.168.50.1'], server: '192.168.50.1' },
    profile: 'Public',
    networkName: 'Rete 2',
    firewall: { Domain: true, Private: true, Public: true },
  }),
}));

// PC-COSTA: lo studio legale Costa. NAS nuovo, unità di rete vecchia, stampante con un indirizzo nuovo.
registerPc(() => ({
  hostname: 'PC-COSTA',
  user: 'acosta',
  os: os('Studio legale Costa', [eth({ ipv4: '192.168.40.33', mask: '255.255.255.0', gw: '192.168.40.1', dns: ['192.168.40.1'], dhcpServer: '192.168.40.1' })], {
    hosts: {
      router: { ip: '192.168.40.1', ms: 1, ports: [80] },
      'nas-studio': { ip: '192.168.40.20', ms: 1, ports: [445, 443], shares: ['Documenti', 'Scansioni'] },
      'stampante-sala': { ip: '192.168.40.61', ms: 2, ports: [9100, 80] },
      ...INTERNET,
    },
    dnsUp: ['192.168.40.1'],
    dhcp: { ip: '192.168.40.33', mask: '255.255.255.0', gw: '192.168.40.1', dns: ['192.168.40.1'], server: '192.168.40.1' },
    drives: [{ letter: 'Z:', remote: '\\\\NAS-VECCHIO\\Documenti' }],
    printers: [
      { Name: 'Stampante sala riunioni', DriverName: 'HP LaserJet Pro M404-M405 PCL 6', PortName: 'IP_192.168.40.50', Shared: false },
      { Name: 'Microsoft Print to PDF', DriverName: 'Microsoft Print To PDF', PortName: 'PORTPROMPT:', Shared: false },
    ],
    printerPorts: { 'IP_192.168.40.50': '192.168.40.50' },
    profile: 'Private',
    networkName: 'Rete',
  }),
}));

// ---------------------------------------------------------------- controlli

const winEv = (name: string, test?: (args: string[], ok: boolean) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `win:${name}` && (!test || test(ev.args, ev.ok));
const psEv = (name: string, test?: (args: string[], ok: boolean) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `ps:${name}` && (!test || test(ev.args, ev.ok));
const pcOf = (sh: Shell) => sh.system as WinSystem | null;
const osOf = (sh: Shell) => pcOf(sh)?.os as WinOs | undefined;
const eth0 = (sh: Shell) => osOf(sh)?.adapters[0];

export const CHW4: Chapter = {
  id: 'chW4',
  code: 'W4',
  title: 'La rete vista dal supporto',
  subtitle: '"Internet non va": da dove si comincia, e come si arriva alla causa',
  missions: [
    // ================================================================== W4.1
    {
      id: 'chW4-m1',
      title: 'Internet non va',
      tagline: 'Il panificio non riceve gli ordini. Il PC dice di essere collegato. Ma a cosa?',
      xp: 80,
      pc: 'PC-GALLO',
      console: 'cmd',
      steps: [
        {
          kind: 'lesson',
          title: 'Da dove si comincia',
          body: `@teo: "Internet non va" è il ticket più comune del supporto. È anche il più vago: può voler dire cento cose diverse. Per questo si segue sempre lo stesso ordine, dal vicino al lontano:
1. il PC ha un **indirizzo** valido?
2. raggiunge il **gateway**, cioè il router dell'ufficio?
3. raggiunge **Internet** con un indirizzo numerico?
4. riesce a trasformare i **nomi** dei siti in indirizzi?

@teo: Ogni passo si fa solo se il precedente funziona. È come cercare un guasto all'acqua: prima guardi se apre il rubinetto di casa, poi quello in cantina, poi chiami l'acquedotto.

@teo: Oggi siamo al **Panificio Gallo**. Stamattina è mancata la corrente per mezz'ora. Da allora il PC della cassa non riceve gli ordini dal portale dei fornitori. Il primo passo si fa con \`ipconfig\`, che hai già visto al banco: mostra l'indirizzo IPv4, la subnet mask e il gateway.`,
        },
        {
          kind: 'task',
          title: "L'indirizzo",
          body: `Guarda la configurazione IP del PC. Che indirizzo IPv4 ha? Invialo con \`flag\`.`,
          objective: "Invia l'indirizzo IPv4 del PC.",
          hints: ['ipconfig, senza altro.', 'Cerca la riga con IPv4 e copia il numero.'],
          answer: ['169.254.31.77'],
          success: `**169.254.31.77**, e la riga non dice "Indirizzo IPv4" ma "**IPv4 autoconfigurazione**". Manca anche il gateway. Non è un indirizzo che gli ha dato la rete: se l'è dato da solo.`,
        },
        {
          kind: 'lesson',
          title: 'Il DHCP e il 169.254',
          body: `@teo: Quando un PC si accende, chiede un indirizzo alla rete. Chi risponde è il **DHCP**, un servizio che di solito gira sul router. Il DHCP gli assegna quattro cose: l'indirizzo, la subnet mask, il gateway e i server DNS.

@teo: Funziona come la reception di un albergo: arrivi, chiedi una stanza, ti danno la chiave con il numero. Se la reception è chiusa, Windows non resta senza: si inventa un indirizzo che comincia con **169.254**. Si chiama **APIPA**.

@teo: Un indirizzo 169.254 è un segnale chiarissimo: **il PC non ha parlato con il DHCP**. Le cause più comuni:
- il router era spento o si stava riavviando quando il PC ha chiesto l'indirizzo
- il cavo è staccato o rovinato, o la presa a muro non è collegata
- il Wi-Fi è collegato a una rete senza DHCP

@teo: Con un 169.254 il PC non raggiunge niente: né il router, né Internet. Prima però si verifica, non si suppone. Il router del panificio ha l'indirizzo **192.168.10.1**, scritto sull'etichetta. Il comando per provare a raggiungerlo è \`ping\`.`,
        },
        {
          kind: 'task',
          title: 'Il router risponde?',
          body: `Prova a raggiungere il router del panificio, all'indirizzo **192.168.10.1**.`,
          objective: 'Fai un ping a 192.168.10.1.',
          hints: ['ping seguito dall\'indirizzo.', 'ping 192.168.10.1'],
          check: winEv('ping', (a) => a[0] === '192.168.10.1'),
          success: `"Trasmissione non riuscita": il PC non sa nemmeno da che parte mandare i pacchetti. Con un 169.254 è normale. Il router però è acceso: le sue luci sono verdi, e il telefono della titolare naviga in Wi-Fi.`,
        },
        {
          kind: 'lesson',
          title: 'Chiedere di nuovo',
          body: `@teo: Quindi il DHCP adesso funziona: il telefono ha ricevuto un indirizzo. Il PC invece l'ha chiesto stamattina, quando il router stava ancora ripartendo dopo il blackout. Non ha avuto risposta, ha preso un 169.254, e da allora non ha più chiesto.

@teo: Si può fargli chiedere di nuovo senza riavviare il PC, con due comandi:
- \`ipconfig /release\`: restituisce l'indirizzo che ha. Il PC resta senza
- \`ipconfig /renew\`: chiede un indirizzo nuovo al DHCP

@teo: Se \`/renew\` risponde con un errore e lascia un 169.254, il DHCP ancora non risponde: allora si guardano cavo, presa e router. Se invece arriva un indirizzo normale, insieme al gateway, il problema era solo il momento sbagliato.

!! Su un PC in assistenza remota, \`/release\` ti scollega: il PC resta senza indirizzo e tu perdi la connessione. Da remoto si usa solo \`/renew\`, o si riavvia.`,
        },
        {
          kind: 'task',
          title: 'Un indirizzo vero',
          body: `Sei davanti al PC, non in remoto. Fai restituire l'indirizzo al PC e chiedine uno nuovo al DHCP.`,
          objective: 'Fai ottenere al PC un indirizzo dal DHCP.',
          hints: ['Prima ipconfig con /release, poi con /renew.', 'ipconfig /release poi ipconfig /renew'],
          state: (sh) => eth0(sh)?.ipv4 === '192.168.10.23',
          success: `**192.168.10.23**, subnet 255.255.255.0, gateway 192.168.10.1. Il DHCP ha risposto. Adesso si rifà il giro dal vicino al lontano, per essere sicuri.`,
        },
        {
          kind: 'task',
          title: 'Dal vicino al lontano',
          body: `Ripeti il ping al router **192.168.10.1**. Questa volta deve rispondere.`,
          objective: 'Il router risponde al ping.',
          hints: ['Lo stesso ping di prima.', 'ping 192.168.10.1'],
          check: winEv('ping', (a, ok) => a[0] === '192.168.10.1' && ok),
          success: `Quattro risposte, meno di un millisecondo l'una, zero persi. Il PC è nella rete del panificio. Il passo successivo è uscire su Internet.`,
        },
        {
          kind: 'task',
          title: 'Il portale',
          body: `Gli ordini arrivano dal sito **portale.fornitori.nc**. Prova a raggiungerlo con un ping.`,
          objective: 'Il portale dei fornitori risponde al ping.',
          hints: ['ping seguito dal nome del sito.', 'ping portale.fornitori.nc'],
          check: winEv('ping', (a, ok) => a[0].toLowerCase() === 'portale.fornitori.nc' && ok),
          success: `Il nome è diventato un indirizzo, e l'indirizzo risponde: Internet, DNS e portale funzionano. La titolare ricarica la pagina e gli ordini compaiono. Nel ticket: "Indirizzo APIPA dopo il blackout, rinnovato con ipconfig /renew".`,
        },
        {
          kind: 'quiz',
          title: 'Il segnale',
          question: 'Un PC ha l\'indirizzo 169.254.88.12 e nessun gateway. Cosa ti dice?',
          options: [
            'Il PC non ha ricevuto risposta dal DHCP',
            'Il PC è collegato a Internet ma il DNS non funziona',
            'Il PC ha un indirizzo fisso scritto a mano da qualcuno',
            'Il router ha assegnato un indirizzo di riserva per gli ospiti',
          ],
          correct: 0,
          explain: `169.254 è l'indirizzo APIPA: Windows se lo dà da solo quando nessun DHCP risponde. Si controllano cavo, presa, Wi-Fi e router, poi si rinnova l'indirizzo.`,
        },
        {
          kind: 'quiz',
          title: "L'ordine giusto",
          question: '"Internet non va". Qual è il primo controllo da fare sul PC?',
          options: [
            "Guardare con ipconfig se il PC ha un indirizzo valido",
            'Reinstallare il browser, che è il programma che non va',
            'Spegnere il firewall di Windows per vedere se è lui',
            'Chiamare il provider per segnalare un guasto alla linea',
          ],
          correct: 0,
          explain: `Si parte dal vicino: prima l'indirizzo del PC, poi il gateway, poi Internet, poi i nomi. Chiamare il provider ha senso solo quando il PC raggiunge il router ma non va oltre.`,
        },
      ],
      recap: [
        ['dal vicino al lontano', 'Indirizzo, gateway, Internet con un IP, poi i nomi'],
        ['DHCP', 'Il servizio che assegna indirizzo, subnet mask, gateway e DNS'],
        ['169.254 (APIPA)', 'Il PC non ha avuto risposta dal DHCP: non raggiunge niente'],
        ['ping INDIRIZZO', 'Risponde? In quanti millisecondi? Quanti pacchetti persi?'],
        ['ipconfig /release e /renew', 'Restituisce l\'indirizzo e ne chiede uno nuovo; da remoto solo /renew'],
      ],
    },
    // ================================================================== W4.2
    {
      id: 'chW4-m2',
      title: 'I siti non si aprono',
      tagline: "All'agenzia Riva \"Internet c'è\", ma nessun sito si apre. Il problema è un nome.",
      xp: 85,
      pc: 'PC-AGENZIA',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Numeri e nomi',
          body: `@ilse: All'**Agenzia immobiliare Riva** il PC del titolare ha un indirizzo normale e il gateway risponde. Eppure il browser dice "Impossibile raggiungere il sito". Oggi lavoriamo in PowerShell, ma i comandi classici, come ping e ipconfig, funzionano anche qui.

@ilse: Su Internet i computer si trovano con gli **indirizzi IP**, che sono numeri. Noi però scriviamo **nomi**: catasto.nc, un sito di notizie, la posta. A trasformare un nome in un indirizzo ci pensa il **DNS**, un servizio che fa da rubrica. Il PC gli chiede "che numero ha catasto.nc?", e lui risponde.

@ilse: Quindi ci sono due domande diverse:
- il PC **raggiunge** Internet? Si prova con un indirizzo numerico che risponde sempre, per esempio \`1.1.1.1\`
- il PC **trova i nomi**? Si prova con un nome

@ilse: Se il numero risponde e il nome no, la strada funziona: è la rubrica che non va.

@ilse: C'è anche \`tracert\`: mostra i router che i pacchetti attraversano, uno per riga, fino alla destinazione. Se qualcosa si ferma, vedi dove.`,
        },
        {
          kind: 'task',
          title: 'La strada',
          body: `Guarda il percorso fino all'indirizzo **1.1.1.1**, router per router.`,
          objective: 'Traccia il percorso fino a 1.1.1.1.',
          hints: ['tracert seguito dall\'indirizzo.', 'tracert 1.1.1.1'],
          check: winEv('tracert', (a, ok) => a[0] === '1.1.1.1' && ok),
          success: `Il primo salto è il router dell'agenzia, poi i router del provider, poi la destinazione: "Rilevazione completata". La strada verso Internet è aperta.`,
        },
        {
          kind: 'task',
          title: 'Il nome',
          body: `Ora prova con il nome di un sito che l'agenzia usa tutti i giorni: **catasto.nc**. Chiedi direttamente al DNS che indirizzo ha.`,
          objective: 'Chiedi al DNS l\'indirizzo di catasto.nc.',
          hints: ['Il comando che interroga il DNS si chiama nslookup.', 'nslookup catasto.nc'],
          check: winEv('nslookup', (a) => a[0].toLowerCase() === 'catasto.nc'),
          success: `"Timeout della richiesta DNS". Il PC ha chiesto il nome a un server DNS, e nessuno ha risposto. Guarda bene l'indirizzo del server, nella riga Address.`,
        },
        {
          kind: 'task',
          title: 'Chi risponde ai nomi',
          body: `Quale server DNS usa il PC? Invia il suo indirizzo con \`flag\`.`,
          objective: 'Invia l\'indirizzo del server DNS del PC.',
          hints: ['ipconfig /all mostra i server DNS; c\'è anche Get-DnsClientServerAddress.', 'Get-DnsClientServerAddress'],
          answer: ['192.168.30.250'],
          success: `**192.168.30.250**. Il router dell'agenzia è il .1, e fa anche da DNS. Il .250 era un vecchio server che l'agenzia ha dismesso in estate. Qualcuno, anni fa, l'aveva scritto a mano nelle impostazioni della scheda.`,
        },
        {
          kind: 'lesson',
          title: 'DNS automatico o scritto a mano',
          body: `@ilse: Di solito il DNS lo assegna il DHCP, insieme all'indirizzo. Ma nelle impostazioni della scheda si può anche **scrivere a mano**. Un DNS scritto a mano vince su quello del DHCP. Così, quando il server cambia, il PC continua a chiedere a quello vecchio.

@ilse: In PowerShell:
- \`Get-DnsClientServerAddress\` mostra i DNS di ogni scheda
- \`Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses 1.2.3.4\` ne scrive uno a mano
- \`Set-DnsClientServerAddress -InterfaceAlias Ethernet -ResetServerAddresses\` torna a quelli **automatici** del DHCP

@ilse: **-InterfaceAlias** è il nome della scheda, quello che vedi in ipconfig: qui è Ethernet.

@ilse: Dopo il cambio conviene svuotare la **cache DNS**: Windows ricorda le risposte per un po', anche quelle fallite. Si svuota con \`ipconfig /flushdns\` o con **Clear-DnsClientCache**.

!! Non scrivere un DNS pubblico a caso "perché così va". Negli uffici il DNS del router o del server conosce anche i nomi interni, come la stampante o il NAS. Un DNS esterno no.`,
        },
        {
          kind: 'task',
          title: 'Torna automatico',
          body: `Riporta il DNS della scheda **Ethernet** a quello assegnato dal DHCP.`,
          objective: 'Riporta il DNS della scheda Ethernet su automatico.',
          hints: ['Set-DnsClientServerAddress con -InterfaceAlias e lo switch che azzera gli indirizzi.', 'Set-DnsClientServerAddress -InterfaceAlias Ethernet -ResetServerAddresses'],
          state: (sh) => {
            const a = eth0(sh);
            return !!a && !a.dnsManual && a.dns.includes('192.168.30.1');
          },
          success: `Rileggi con Get-DnsClientServerAddress: ora c'è **192.168.30.1**, il router. E il DNS segue di nuovo il DHCP: se un giorno cambia, il PC si adegua da solo.`,
        },
        {
          kind: 'task',
          title: 'La prova del nome',
          body: `Svuota la cache DNS e chiedi di nuovo l'indirizzo di **catasto.nc**.`,
          objective: 'Il DNS risponde con l\'indirizzo di catasto.nc.',
          hints: ['ipconfig /flushdns (o Clear-DnsClientCache), poi nslookup.', 'ipconfig /flushdns poi nslookup catasto.nc'],
          check: (ev: ShellEvent) => winEv('nslookup', (a, ok) => a[0].toLowerCase() === 'catasto.nc' && ok)(ev) || psEv('resolve-dnsname', (a, ok) => a[0].toLowerCase() === 'catasto.nc' && ok)(ev),
          success: `"Risposta da un server non autorevole": vuol dire solo che il router ha chiesto a sua volta a un altro DNS su Internet. L'indirizzo c'è. Il titolare riapre il browser e il catasto si carica.`,
        },
        {
          kind: 'quiz',
          title: 'Numero sì, nome no',
          question: '`ping 1.1.1.1` risponde, `ping catasto.nc` dice "impossibile trovare l\'host". Dov\'è il problema?',
          options: ['Nel DNS: la strada c\'è, la rubrica no', 'Nel cavo di rete del PC', 'Nel server del sito, che è spento', 'Nel gateway, che non instrada'],
          correct: 0,
          explain: `Se un indirizzo numerico su Internet risponde, cavo, indirizzo e gateway funzionano. "Impossibile trovare l'host" vuol dire che il nome non è diventato un indirizzo: è il DNS.`,
        },
        {
          kind: 'quiz',
          title: 'La cache',
          question: 'Hai corretto il DNS, ma il browser continua a non trovare un sito. Cosa provi per primo?',
          options: ['Svuoto la cache DNS con ipconfig /flushdns', 'Reinstallo la scheda di rete', 'Cambio il cavo', 'Spengo il firewall'],
          correct: 0,
          explain: `Windows ricorda per un po' le risposte DNS, anche quelle sbagliate o fallite. Svuotare la cache costringe il PC a chiedere di nuovo.`,
        },
      ],
      recap: [
        ['DNS', 'La rubrica: trasforma i nomi in indirizzi IP'],
        ['ping 1.1.1.1 / ping nome', 'Il numero risponde e il nome no? È il DNS'],
        ['tracert INDIRIZZO', 'I router attraversati, uno per riga: dove si ferma?'],
        ['nslookup NOME', 'Chiede un nome al DNS e mostra quale server risponde'],
        ['Get- e Set-DnsClientServerAddress', 'Leggono e cambiano i DNS; -ResetServerAddresses torna al DHCP'],
        ['ipconfig /flushdns', 'Svuota la cache delle risposte DNS'],
      ],
    },
    // ================================================================== W4.3
    {
      id: 'chW4-m3',
      title: 'Il firewall e le porte',
      tagline: 'Dopo un aggiornamento nessuno vede più la cartella condivisa dello studio. E il programma delle licenze non parte.',
      xp: 85,
      pc: 'PC-LUNA',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Il profilo della rete',
          body: `@ilse: Allo **Studio grafico Luna** il PC di Elena condivide la cartella Progetti con gli altri due PC. Da ieri, dopo un aggiornamento, nessuno la vede più. Elena ha già provato a riavviare.

@ilse: Windows chiede a quale tipo di rete sei collegato, e si comporta di conseguenza. È il **profilo di rete**:
- **Public**, pubblica: il bar, l'aeroporto, l'albergo. Il PC si nasconde: non si fa vedere dagli altri e non condivide niente
- **Private**, privata: casa o un piccolo ufficio di cui ti fidi. Il PC si fa trovare e può condividere cartelle e stampanti
- **Domain**, di dominio: la rete di un'azienda con un server di dominio. Lo sceglie Windows da solo

@ilse: Per ogni profilo il **firewall** di Windows ha regole diverse. Il firewall è il filtro che decide quali connessioni possono entrare nel PC. Su una rete Public blocca le richieste di condivisione che arrivano dagli altri PC.

@ilse: Per vedere il profilo: **Get-NetConnectionProfile**.`,
        },
        {
          kind: 'task',
          title: 'Che rete è',
          body: `Guarda il profilo della rete a cui è collegato il PC. Qual è la categoria? Invia il valore di NetworkCategory con \`flag\`.`,
          objective: 'Invia la categoria della rete del PC.',
          hints: ['Get-NetConnectionProfile, riga NetworkCategory.', 'Get-NetConnectionProfile'],
          answer: ['public', 'pubblica'],
          success: `**Public**. E il nome della rete è "Rete 2": dopo l'aggiornamento Windows l'ha vista come una rete nuova, e per prudenza l'ha messa tra quelle pubbliche. Per questo il PC si nasconde.`,
        },
        {
          kind: 'task',
          title: 'Il firewall',
          body: `Guarda i tre profili del firewall di Windows e controlla che siano **attivi**.`,
          objective: 'Mostra i profili del firewall.',
          hints: ['Get-NetFirewallProfile', 'Get-NetFirewallProfile'],
          check: psEv('get-netfirewallprofile'),
          success: `Tutti e tre **Enabled True**: il firewall è acceso, come deve essere. E le connessioni in entrata, di serie, sono bloccate (**Block**) se non c'è una regola che le permette.`,
        },
        {
          kind: 'lesson',
          title: 'La correzione giusta',
          body: `@ilse: Un collega frettoloso a questo punto spegnerebbe il firewall: "così la cartella si vede". Ed è vero, si vedrebbe. Ma il PC accetterebbe connessioni da chiunque, anche dal portatile infetto di un cliente collegato al Wi-Fi ospiti.

!! Il firewall non si spegne per risolvere un problema. Si corregge la causa.

@ilse: Qui la causa è il profilo sbagliato. Lo studio è una rete di cui ci fidiamo, quindi il profilo giusto è **Private**:

\`\`\`
Set-NetConnectionProfile -InterfaceAlias Ethernet -NetworkCategory Private
\`\`\`

@ilse: Il firewall resta acceso. Cambia solo il gruppo di regole che usa: quelle della rete privata permettono la condivisione dei file.

!! Al contrario, un portatile che si collega al Wi-Fi di un bar deve restare **Public**. Se un utente chiede di mettere tutto su Private "così funziona", la risposta è no.`,
        },
        {
          kind: 'task',
          title: 'Rete di fiducia',
          body: `Imposta il profilo della scheda **Ethernet** su **Private**, lasciando il firewall acceso.`,
          objective: 'Profilo Private, firewall acceso.',
          hints: ['Set-NetConnectionProfile con -InterfaceAlias e -NetworkCategory.', 'Set-NetConnectionProfile -InterfaceAlias Ethernet -NetworkCategory Private'],
          state: (sh) => {
            const lan = osOf(sh)?.lan;
            return lan?.profile === 'Private' && !!lan.firewall && lan.firewall.Domain && lan.firewall.Private && lan.firewall.Public;
          },
          success: `Fatto. Marco, dall'altro PC, apre \`\\\\PC-LUNA\\Progetti\` e ritrova i file. Il firewall è ancora acceso su tutti e tre i profili.`,
        },
        {
          kind: 'lesson',
          title: 'Il ping risponde, il programma no',
          body: `@ilse: Secondo problema dello studio. Il programma di grafica controlla la licenza su un piccolo server, \`licenze\`, alla porta **27000**. Stamattina il programma dice "server delle licenze non raggiungibile".

@ilse: Una **porta** è come il numero dell'interno di un centralino. L'indirizzo IP porta al computer giusto; la porta porta al programma giusto dentro quel computer. Il web usa la 443, la condivisione dei file la 445, il desktop remoto la 3389.

@ilse: Il ping dice solo se il computer è acceso e raggiungibile. Non dice se il **programma** che ci serve sta ascoltando. Per quello c'è **Test-NetConnection** con **-Port**:

\`\`\`
Test-NetConnection licenze -Port 27000
\`\`\`

@ilse: Nella risposta guarda due righe: **PingSucceeded**, se il computer risponde, e **TcpTestSucceeded**, se la porta risponde. Il nome corto del cmdlet è \`tnc\`.`,
        },
        {
          kind: 'task',
          title: 'La porta delle licenze',
          body: `Prova la porta **27000** sul server **licenze**. Il programma che ci deve ascoltare risponde? Invia il valore di TcpTestSucceeded con \`flag\`.`,
          objective: 'Invia il risultato del test sulla porta 27000.',
          hints: ['Test-NetConnection con il nome del server e -Port.', 'Test-NetConnection licenze -Port 27000'],
          answer: ['false', 'no'],
          success: `**False**, con un avviso: la connessione TCP alla porta 27000 non è riuscita. Ma il ping al server funziona. Quindi il server è acceso e in rete: è il **servizio delle licenze**, sul server, che non è partito.`,
        },
        {
          kind: 'quiz',
          title: 'Cosa fai adesso',
          question: 'Il server delle licenze risponde al ping, ma la porta 27000 no. Il server non è tuo: lo gestisce il fornitore del programma. Cosa fai?',
          options: [
            'Apro un ticket al fornitore con il risultato del test',
            'Spengo il firewall del PC di Elena e riprovo',
            'Reinstallo il programma di grafica sul PC di Elena',
            'Riavvio il router dello studio, poi riprovo il test',
          ],
          correct: 0,
          explain: `Il PC di Elena arriva al server: il problema è sul server, dove il servizio non ascolta. Il test con PingSucceeded True e TcpTestSucceeded False è la prova da allegare al ticket del fornitore.`,
        },
        {
          kind: 'quiz',
          title: 'Il bar',
          question: 'Un commerciale usa il portatile al bar e non vede la stampante dell\'ufficio. Ti chiede di mettere la rete del bar su Private. Cosa rispondi?',
          options: [
            'No: le reti che non controlliamo restano Public',
            'Sì, e spengo anche il firewall per sicurezza',
            'Sì, tanto è solo per un\'ora',
            'Sì, ma solo se la password del Wi-Fi è lunga',
          ],
          correct: 0,
          explain: `Su una rete Private il PC si fa vedere dagli altri e accetta richieste di condivisione. Al bar gli altri sono sconosciuti. La stampante dell'ufficio, del resto, al bar non c'è.`,
        },
      ],
      recap: [
        ['profilo di rete', 'Public (bar, albergo), Private (casa, piccolo ufficio), Domain (azienda)'],
        ['Get- e Set-NetConnectionProfile', 'Leggono e cambiano il profilo: -NetworkCategory Private'],
        ['firewall', 'Filtra le connessioni in entrata; non si spegne per risolvere un problema'],
        ['Get-NetFirewallProfile', 'I tre profili del firewall: Enabled True'],
        ['porta', 'L\'interno del centralino: 443 web, 445 condivisione, 3389 desktop remoto'],
        ['Test-NetConnection NOME -Port N', 'PingSucceeded: il computer; TcpTestSucceeded: il programma'],
      ],
    },
    // ================================================================== W4.4
    {
      id: 'chW4-m4',
      title: 'Unità di rete e stampanti',
      tagline: 'Lo studio legale ha cambiato NAS e ha spostato la stampante. Il PC dell\'avvocata non se n\'è accorto.',
      xp: 90,
      pc: 'PC-COSTA',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Le unità di rete',
          body: `@teo: Allo **Studio legale Costa** i documenti stanno su un **NAS**: un piccolo computer pieno di dischi, collegato alla rete, che fa solo da archivio condiviso. Il mese scorso lo studio ha comprato un NAS nuovo, **NAS-STUDIO**, e ha spento quello vecchio.

@teo: Sul PC dell'avvocata Costa, in Esplora file c'è ancora l'unità **Z:**, con una X rossa. Un'**unità di rete** è una lettera, come Z:, che punta a una cartella condivisa su un altro computer. Per l'utente sembra un disco in più. Il percorso vero ha la forma \`\\\\SERVER\\Cartella\`.

@teo: Si gestiscono con \`net use\`, che funziona anche in PowerShell:
- \`net use\`: le unità collegate, con lo stato
- \`net use Z: /delete\`: scollega Z:
- \`net use Z: \\\\SERVER\\Cartella /persistent:yes\`: collega Z:, e la ricollega a ogni accesso`,
        },
        {
          kind: 'task',
          title: 'Dove punta Z:',
          body: `Guarda le unità di rete del PC. A quale server punta Z:? Invia il nome del server con \`flag\`.`,
          objective: 'Invia il server a cui punta l\'unità Z:.',
          hints: ['net use, senza altro.', 'net use, poi guarda la colonna Remoto.'],
          answer: ['nas-vecchio', '\\\\nas-vecchio', '\\\\nas-vecchio\\documenti'],
          success: `**NAS-VECCHIO**, stato "Non disponibile". Punta a un computer che non esiste più. Prima di collegare quello nuovo, verifichiamo che risponda.`,
        },
        {
          kind: 'task',
          title: 'Il NAS nuovo',
          body: `Verifica che il NAS nuovo, **NAS-STUDIO**, risponda in rete.`,
          objective: 'NAS-STUDIO risponde al ping.',
          hints: ['ping o Test-Connection seguito dal nome.', 'ping NAS-STUDIO'],
          check: (ev: ShellEvent) => winEv('ping', (a, ok) => a[0].toLowerCase() === 'nas-studio' && ok)(ev) || psEv('ping', (a, ok) => a[0].toLowerCase() === 'nas-studio' && ok)(ev),
          success: `Risponde in un millisecondo. Ora si sistema Z:.`,
        },
        {
          kind: 'task',
          title: 'Via la vecchia',
          body: `Scollega l'unità **Z:**.`,
          objective: "Scollega l'unità Z:.",
          hints: ['net use con la lettera e /delete.', 'net use Z: /delete'],
          state: (sh) => !osOf(sh)?.lan?.drives?.some((d) => d.letter === 'Z:' && /vecchio/i.test(d.remote)),
          success: `"Z: è stato eliminato." La lettera adesso è libera.`,
        },
        {
          kind: 'task',
          title: 'Z: sul NAS nuovo',
          body: `Collega **Z:** alla cartella **Documenti** di NAS-STUDIO, in modo che si ricolleghi a ogni accesso.`,
          objective: 'Z: punta a \\\\NAS-STUDIO\\Documenti.',
          hints: ['net use Z: seguito dal percorso con le due barre, e /persistent:yes.', 'net use Z: \\\\NAS-STUDIO\\Documenti /persistent:yes'],
          state: (sh) => !!osOf(sh)?.lan?.drives?.some((d) => d.letter === 'Z:' && /^\\\\nas-studio\\documenti$/i.test(d.remote)),
          success: `"Esecuzione comando riuscita." In Esplora file Z: non ha più la X rossa, e dentro ci sono le pratiche dello studio. Rilancia \`net use\`: stato \`OK\`.`,
        },
        {
          kind: 'lesson',
          title: 'La stampante che ha traslocato',
          body: `@teo: Seconda richiesta: la stampante della sala riunioni "è offline". L'hanno spostata in un'altra stanza la settimana scorsa e l'hanno ricollegata a un'altra presa.

@teo: Le stampanti di rete si collegano al PC attraverso una **porta TCP/IP**: un nome, di solito \`IP_\` seguito dall'indirizzo della stampante. Il PC manda le stampe a quell'indirizzo. Se la stampante cambia indirizzo, il PC continua a mandarle al vecchio, e nessuno risponde.

@teo: In PowerShell:
- **Get-Printer**: le stampanti, con la porta e lo stato
- **Get-PrinterPort**: le porte, con l'indirizzo IP
- **Add-PrinterPort -Name NOME -PrinterHostAddress IP**: crea una porta nuova
- **Set-Printer -Name "Nome stampante" -PortName NOME**: dice alla stampante quale porta usare

@teo: Il nome della stampante ha degli spazi: va tra virgolette. Sul display della stampante, nel menu Rete, c'è l'indirizzo che ha preso adesso: **192.168.40.61**.`,
        },
        {
          kind: 'task',
          title: 'Lo stato',
          body: `Elenca le stampanti del PC. In che stato è la stampante della sala riunioni? Invia il valore di PrinterStatus con \`flag\`.`,
          objective: 'Invia lo stato della stampante della sala riunioni.',
          hints: ['Get-Printer', 'Get-Printer, colonna PrinterStatus.'],
          answer: ['offline'],
          success: `**Offline**, e la porta è **IP_192.168.40.50**: il vecchio indirizzo. Il PC sta mandando le stampe a una presa dove non c'è più niente.`,
        },
        {
          kind: 'task',
          title: 'Una porta nuova',
          body: `Crea una porta TCP/IP verso il nuovo indirizzo della stampante, **192.168.40.61**, chiamata **IP_192.168.40.61**.`,
          objective: 'Crea la porta IP_192.168.40.61.',
          hints: ['Add-PrinterPort con -Name e -PrinterHostAddress.', 'Add-PrinterPort -Name IP_192.168.40.61 -PrinterHostAddress 192.168.40.61'],
          state: (sh) => osOf(sh)?.lan?.printerPorts?.['IP_192.168.40.61'] === '192.168.40.61',
          success: `La porta c'è. Rileggi con Get-PrinterPort: accanto a quella vecchia ora c'è anche questa. Manca solo dire alla stampante di usarla.`,
        },
        {
          kind: 'task',
          title: 'La stampante al suo posto',
          body: `Fai usare la nuova porta alla **Stampante sala riunioni**.`,
          objective: 'La stampante della sala riunioni usa la porta nuova.',
          hints: ['Set-Printer con -Name tra virgolette e -PortName.', 'Set-Printer -Name "Stampante sala riunioni" -PortName IP_192.168.40.61'],
          state: (sh) => osOf(sh)?.lan?.printers?.find((p) => p.Name === 'Stampante sala riunioni')?.PortName === 'IP_192.168.40.61',
          success: `Rilancia Get-Printer: **Normal**. La pagina di prova esce in sala riunioni. Nel ticket proponi una cosa sola: una **prenotazione DHCP** per la stampante, così il suo indirizzo non cambierà più.`,
        },
        {
          kind: 'quiz',
          title: 'Prenotazione',
          question: 'Perché alle stampanti di rete conviene dare un indirizzo che non cambia, con una prenotazione nel DHCP?',
          options: [
            'Perché i PC la raggiungono con quell\'indirizzo: se cambia, la stampa non arriva',
            'Perché il DHCP non riesce a dare indirizzi alle stampanti',
            'Perché così la stampante consuma meno toner',
            'Perché le stampanti non funzionano senza un DNS',
          ],
          correct: 0,
          explain: `Le porte TCP/IP dei PC puntano a un indirizzo preciso. Con una prenotazione, il DHCP dà sempre lo stesso indirizzo alla stessa stampante, riconosciuta dal suo indirizzo fisico (MAC).`,
        },
        {
          kind: 'quiz',
          title: 'La X rossa',
          question: 'Un\'unità di rete Z: ha la X rossa. `net use` dice "Non disponibile". Cosa controlli per primo?',
          options: [
            'Se il server a cui punta risponde in rete',
            'Se il disco C: del PC è pieno',
            'Se l\'utente ha la password di amministratore',
            'Se l\'antivirus è aggiornato',
          ],
          correct: 0,
          explain: `"Non disponibile" vuol dire che il PC non raggiunge la condivisione. Si prova il server con un ping o con Test-NetConnection -Port 445. Se il server non c'è più, si ricollega l'unità al nuovo percorso.`,
        },
        {
          kind: 'lesson',
          title: 'Il metodo, in una pagina',
          body: `@teo: Ricapitolo come lo scriverei sul quaderno dell'officina:
- **ipconfig**: c'è un indirizzo vero, o un 169.254?
- **ping al gateway**: il PC è nella rete dell'ufficio?
- **ping a un numero su Internet**: la strada verso fuori è aperta? **tracert** dice dove si ferma
- **nslookup**: i nomi diventano indirizzi? Quale DNS sta usando il PC?
- **Test-NetConnection -Port**: il computer c'è, ma il programma ascolta?
- **profilo e firewall**: la rete è Private o Public? Il firewall è acceso? Deve esserlo
- **net use e stampanti**: le unità e le porte puntano ancora ai computer giusti?

@ilse: E ogni passo lo scrivi nel ticket, con il risultato. Chi lo legge dopo deve poter rifare il tuo ragionamento.`,
        },
      ],
      recap: [
        ['NAS', 'Un archivio di rete: un piccolo computer pieno di dischi condivisi'],
        ['net use', 'Le unità di rete e il loro stato'],
        ['net use Z: /delete', 'Scollega un\'unità'],
        ['net use Z: \\\\SERVER\\Cartella /persistent:yes', 'Collega un\'unità che resta a ogni accesso'],
        ['Get-Printer, Get-PrinterPort', 'Le stampanti, le porte e gli indirizzi'],
        ['Add-PrinterPort, Set-Printer -PortName', 'Una porta verso il nuovo indirizzo, e la stampante che la usa'],
        ['prenotazione DHCP', 'Lo stesso indirizzo sempre alla stessa stampante'],
      ],
    },
  ],
};
