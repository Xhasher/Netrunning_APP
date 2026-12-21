// Campagna SUPPORTO IT WINDOWS · capitolo W5 · Quando il PC non va.
// La schermata blu e il registro eventi, il driver nuovo e il punto di ripristino, i file di
// sistema (sfc, DISM), il disco (chkdsk), la modalità provvisoria e i programmi all'avvio nel Registro.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { WinSystem } from '../engine/pwsh';
import { baseProcesses, registerPc, type WinAdapter, type WinOs, type WinStartup } from '../engine/winos';
import type { Chapter } from '../game/types';

// ---------------------------------------------------------------- i PC dei clienti

const eth = (net: string, host: number): WinAdapter => ({
  name: 'Ethernet',
  kind: 'Ethernet',
  desc: 'Intel(R) Ethernet Connection (17) I219-V',
  mac: '3C-52-82-4E-21-B7',
  connected: true,
  dhcp: true,
  ipv4: `${net}.${host}`,
  mask: '255.255.255.0',
  gw: `${net}.1`,
  dns: [`${net}.1`],
  dhcpServer: `${net}.1`,
});

const os = (owner: string, net: string, over: Partial<WinOs>): WinOs => ({
  edition: 'Windows 11 Pro',
  version: '24H2',
  build: '26100.2605',
  arch: '64 bit',
  manufacturer: 'LENOVO',
  model: 'ThinkCentre M70q',
  cpu: 'Intel(R) Core(TM) i5-12400T @ 1,80GHz',
  ramMb: 16384,
  ramFreeMb: 8840,
  bios: 'LENOVO M4DKT3AA',
  installed: '03/02/2044, 10:12:40',
  boot: '04/12/2045, 08:02:10',
  uptimeDays: 0,
  domain: 'WORKGROUP',
  owner,
  hotfixes: ['KB5048667'],
  adapters: [eth(net, 30)],
  disk: { totalGb: 476, freeGb: 240, label: 'Windows', serial: '5C11-90AE' },
  startup: [{ Name: 'Windows Security notification', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Basso', Key: 'HKLM', Value: 'SecurityHealth', Command: '%windir%\\system32\\SecurityHealthSystray.exe' }],
  ...over,
});

const KP41 = 'Il sistema è stato riavviato senza prima arrestarsi correttamente. Questo errore può essere causato da un blocco del sistema, da una perdita di alimentazione o da un arresto anomalo.';
const bug = (code: string, name: string) => `Il computer è stato riavviato dopo un controllo bug. Il controllo bug era: ${code} (${name}). Un dump è stato salvato in: C:\\Windows\\MEMORY.DMP.`;
const sys = (TimeCreated: string, Id: number, LevelDisplayName: string, ProviderName: string, Message: string) => ({ TimeCreated, Id, LevelDisplayName, LogName: 'System', ProviderName, Message });

// PC-FERRAMENTA: la ferramenta Ferri. Da una settimana il PC del banco va in schermata blu.
registerPc(() => ({
  hostname: 'PC-FERRAMENTA',
  user: 'gferri',
  os: os('Ferramenta Ferri', '192.168.60', {
    devices: [
      { cat: 'Schede video', name: 'Intel(R) UHD Graphics 730', cls: 'Display', driver: { ver: '31.0.101.5186', date: '12/03/2045', provider: 'Intel Corporation' } },
      { cat: 'Schede di rete', name: 'Intel(R) Ethernet Connection (17) I219-V', cls: 'Net', driver: { ver: '12.19.2.45', date: '02/06/2045', provider: 'Intel' } },
      {
        cat: 'Schede di rete',
        name: 'Realtek RTL8852BE WiFi 6 PCIe Adapter',
        cls: 'Net',
        problem: 'Impossibile avviare il dispositivo. (Codice 10)',
        driver: { ver: '2045.11.3.0', date: '20/11/2045', provider: 'Realtek Semiconductor Corp.' },
        prev: { ver: '2045.6.12.0', date: '02/06/2045' },
      },
      { cat: 'Unità disco', name: 'WDC PC SN740 SDDPNQD-512G', cls: 'DiskDrive', driver: { ver: '10.0.26100.1', date: '21/06/2006', provider: 'Microsoft' } },
    ],
    health: {
      protection: true,
      restore: [
        { n: 35, date: '19/11/2045 03:12:40', desc: 'Windows Update', type: 'WINDOWS_UPDATE' },
        { n: 36, date: '22/11/2045 16:40:02', desc: 'Installato Gestionale Cassa 7.2', type: 'APPLICATION_INSTALL' },
        { n: 37, date: '26/11/2045 10:04:51', desc: 'Device Driver Package Install: Realtek Semiconductor Corp. Net', type: 'DEVICE_DRIVER_INSTALL', fixes: ['Realtek RTL8852BE WiFi 6 PCIe Adapter'] },
      ],
    },
  }),
  events: [
    sys('19/11/2045 03:14:02', 19, 'Informazioni', 'Microsoft-Windows-WindowsUpdateClient', 'Installazione completata: è stato installato correttamente il seguente aggiornamento: Aggiornamento cumulativo per Windows 11 (KB5048667).'),
    sys('25/11/2045 08:01:12', 7001, 'Informazioni', 'Microsoft-Windows-Winlogon', 'Notifica di accesso utente per il programma Esperienza utente.'),
    sys('26/11/2045 10:05:30', 19, 'Informazioni', 'Microsoft-Windows-WindowsUpdateClient', 'Installazione completata: è stato installato correttamente il seguente aggiornamento: Realtek Semiconductor Corp. - Net - 2045.11.3.0.'),
    sys('27/11/2045 11:42:18', 41, 'Critico', 'Microsoft-Windows-Kernel-Power', KP41),
    sys('27/11/2045 11:42:31', 1001, 'Errore', 'Microsoft-Windows-WER-SystemErrorReporting', bug('0x000000d1', 'DRIVER_IRQL_NOT_LESS_OR_EQUAL')),
    sys('29/11/2045 09:15:04', 41, 'Critico', 'Microsoft-Windows-Kernel-Power', KP41),
    sys('29/11/2045 09:15:20', 1001, 'Errore', 'Microsoft-Windows-WER-SystemErrorReporting', bug('0x000000d1', 'DRIVER_IRQL_NOT_LESS_OR_EQUAL')),
    sys('02/12/2045 17:30:44', 41, 'Critico', 'Microsoft-Windows-Kernel-Power', KP41),
    sys('02/12/2045 17:30:59', 1001, 'Errore', 'Microsoft-Windows-WER-SystemErrorReporting', bug('0x000000d1', 'DRIVER_IRQL_NOT_LESS_OR_EQUAL')),
    sys('03/12/2045 12:08:10', 6008, 'Errore', 'EventLog', 'Il precedente arresto del sistema alle 12:07:51 del 03/12/2045 è stato imprevisto.'),
    sys('03/12/2045 12:08:12', 41, 'Critico', 'Microsoft-Windows-Kernel-Power', KP41),
    sys('03/12/2045 12:08:26', 1001, 'Errore', 'Microsoft-Windows-WER-SystemErrorReporting', bug('0x000000d1', 'DRIVER_IRQL_NOT_LESS_OR_EQUAL')),
    sys('04/12/2045 08:02:40', 7036, 'Informazioni', 'Service Control Manager', 'Il servizio Spooler di stampa è stato avviato.'),
  ],
}));

// PC-NERI: la tabaccheria Neri. Dopo un blackout durante un aggiornamento, il menu Start non si apre più.
registerPc(() => ({
  hostname: 'PC-NERI',
  user: 'tneri',
  os: os('Tabaccheria Neri', '192.168.70', {
    manufacturer: 'HP',
    model: 'ProDesk 400 G7',
    cpu: 'Intel(R) Core(TM) i5-10500 @ 3,10GHz',
    ramMb: 8192,
    ramFreeMb: 3120,
    disk: { totalGb: 238, freeGb: 61, label: 'Windows', serial: '2A90-7F13' },
    health: { files: 'store', fsErrors: true, protection: true },
  }),
  events: [
    sys('21/11/2045 18:02:11', 41, 'Critico', 'Microsoft-Windows-Kernel-Power', KP41),
    sys('21/11/2045 18:02:40', 55, 'Errore', 'Ntfs', 'È stato rilevato un danneggiamento nella struttura del file system sul volume C:.'),
    { TimeCreated: '04/12/2045 08:40:12', Id: 1000, LevelDisplayName: 'Errore', LogName: 'Application', ProviderName: 'Application Error', Message: 'Nome dell\'applicazione che ha generato l\'errore: StartMenuExperienceHost.exe. Nome del modulo che ha generato l\'errore: Windows.UI.Xaml.dll.' },
  ],
}));

// PC-ORLANDO: la pasticceria Orlando. Il nipote ha installato un "ottimizzatore" che non si lascia chiudere.
const TURBO: WinStartup = { Name: 'TurboPC Pro', Publisher: 'Turbo Software Ltd', Status: 'Abilitato', Impact: 'Alto', Key: 'HKLM', Command: '"C:\\Program Files (x86)\\TurboPC\\TurboPC.exe" /tray /scanonboot' };
registerPc(() => ({
  hostname: 'PC-ORLANDO',
  user: 'sorlando',
  os: os('Pasticceria Orlando', '192.168.80', {
    manufacturer: 'Acer',
    model: 'Aspire 5',
    cpu: 'Intel(R) Core(TM) i7-1165G7 @ 2,80GHz',
    startup: [
      { Name: 'Microsoft OneDrive', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Medio', Key: 'HKCU', Value: 'OneDrive', Command: '"C:\\Users\\sorlando\\AppData\\Local\\Microsoft\\OneDrive\\OneDrive.exe" /background' },
      { Name: 'Windows Security notification', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Basso', Key: 'HKLM', Value: 'SecurityHealth', Command: '%windir%\\system32\\SecurityHealthSystray.exe' },
      TURBO,
    ],
    health: { protection: true },
  }),
  processes: [
    ...baseProcesses(),
    { Name: 'TurboPC', Id: 7716, CPU: 812.4, WS: 690, Path: 'C:\\Program Files (x86)\\TurboPC\\TurboPC.exe', Parent: 'explorer', CommandLine: '"C:\\Program Files (x86)\\TurboPC\\TurboPC.exe" /tray /scanonboot', Company: 'Turbo Software Ltd', Load: 38, Startup: 'TurboPC Pro', Respawn: true },
  ],
}));

// ---------------------------------------------------------------- controlli

const winEv = (name: string, test?: (args: string[], ok: boolean) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `win:${name}` && (!test || test(ev.args, ev.ok));
const psEv = (name: string, test?: (args: string[], ok: boolean) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `ps:${name}` && (!test || test(ev.args, ev.ok));
const osOf = (sh: Shell) => (sh.system as WinSystem | null)?.os as WinOs | undefined;
const health = (sh: Shell) => osOf(sh)?.health ?? {};
const wifi = (sh: Shell) => osOf(sh)?.devices?.find((d) => d.name.startsWith('Realtek'));

export const CHW5: Chapter = {
  id: 'chW5',
  code: 'W5',
  title: 'Quando il PC non va',
  subtitle: 'Schermate blu, driver, file di sistema, disco e avvio: dal sintomo alla causa',
  missions: [
    // ================================================================== W5.1
    {
      id: 'chW5-m1',
      title: 'La schermata blu',
      tagline: 'Da una settimana il PC della ferramenta si spegne da solo, con uno schermo blu. Il titolare ha fatto una foto.',
      xp: 80,
      pc: 'PC-FERRAMENTA',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Che cos\'è una schermata blu',
          body: `@teo: Oggi siamo alla **Ferramenta Ferri**. Da una settimana il PC del banco, ogni tanto, diventa blu, scrive qualcosa in bianco e si riavvia da solo. Il titolare, Gino, mi ha mandato la foto dello schermo.

@teo: Quella schermata ha un nome: **schermata blu**, in inglese Blue Screen of Death. Succede quando il cuore di Windows, il **kernel**, trova un errore così grave che continuare sarebbe pericoloso: potrebbe rovinare i dati sul disco. Allora si ferma di colpo, scrive su un file quello che aveva in memoria e riparte.

@teo: È il salvavita dell'impianto elettrico: quando c'è un corto, stacca tutto. Fastidioso, ma ti evita l'incendio. Il problema non è il salvavita che scatta: è il corto da qualche parte.

@teo: Sulla foto di Gino ci sono due cose da leggere:
- il **codice di arresto** (stop code): un nome in maiuscolo, come \`DRIVER_IRQL_NOT_LESS_OR_EQUAL\`, che dice che tipo di errore è
- la riga **"Operazione non riuscita"**, quando c'è: il nome del file che stava lavorando quando tutto è crollato. Qui dice \`rtwlane.sys\`

@teo: I file che finiscono con **.sys** sono quasi sempre **driver**: i programmi che insegnano a Windows a parlare con un pezzo di hardware, come la scheda di rete o la stampante. Un driver sbagliato gira con i poteri del kernel, e quando sbaglia porta giù tutto.`,
        },
        {
          kind: 'lesson',
          title: 'Il metodo in sei passi',
          body: `@ilse: Prima di toccare il PC di Gino, il metodo. Chi ripara a caso, provando la prima cosa che trova su Internet, a volte ci azzecca, ma non sa perché, e la volta dopo ricomincia da zero. Il supporto serio segue sempre sei passi, gli stessi che chiede l'esame A+:
1. **Identificare il problema**: cosa succede, da quando, a chi, cosa è cambiato. Si fanno domande all'utente e si leggono i registri. Prima di toccare, si fa una copia dei dati importanti
2. **Formulare un'ipotesi** sulla causa più probabile. Si parte dalle cause semplici: un cavo, un aggiornamento, un driver
3. **Verificare l'ipotesi**: se è confermata, si passa al piano; se no, se ne formula un'altra, o si passa il caso a un livello superiore
4. **Fare un piano e applicarlo**: cosa si cambia, in che ordine, come si torna indietro se va male
5. **Verificare che tutto funzioni**, non solo il sintomo di partenza, e se possibile **prevenire** che ricapiti
6. **Documentare**: cosa hai trovato, cosa hai fatto, com'è finita. Nel ticket, non a memoria

@ilse: È il metodo del medico: prima la visita e gli esami, poi la diagnosi, poi la cura, poi il controllo. Nessun medico serio ti opera perché "di solito funziona".

@teo: Oggi seguiamo i sei passi alla lettera. Il passo 1 è già cominciato con la foto di Gino: adesso tocca al Registro eventi.`,
        },
        {
          kind: 'lesson',
          title: 'Il diario di Windows',
          body: `@teo: La foto è un indizio, ma una foto sola non basta. Vogliamo sapere **quante volte** è successo, **da quando**, e **cosa è cambiato** prima. Lo dice il **Registro eventi**: il diario in cui Windows scrive tutto quello che succede, con data, ora, gravità e un numero che identifica il tipo di evento.

@teo: L'hai già visto nel capitolo di PowerShell per la sicurezza, con il registro Security. Oggi ci interessa il registro **System**, quello dell'hardware, dei driver e dei servizi. In PowerShell si legge con \`Get-WinEvent\`:
- \`Get-WinEvent -LogName System -MaxEvents 20\` mostra gli ultimi 20 eventi di sistema, dal più recente
- la colonna **LevelDisplayName** dice la gravità: Informazioni, Avviso, Errore, **Critico**
- la colonna **Id** è il numero del tipo di evento: lo stesso tipo ha sempre lo stesso numero

@teo: Sul PC vero lo stesso diario si apre con il **Visualizzatore eventi** (\`eventvwr.msc\`). Esiste anche una vista più semplice per chi non ha tempo: **Monitoraggio affidabilità**, che si apre con \`perfmon /rel\` e mette in fila, giorno per giorno, arresti anomali, programmi che si chiudono e cose installate.`,
        },
        {
          kind: 'task',
          title: 'La storia del PC',
          body: `Apri **Monitoraggio affidabilità** e guarda, giorno per giorno, cosa è successo al PC nelle ultime settimane.`,
          objective: 'Apri Monitoraggio affidabilità.',
          hints: ['Si apre con perfmon e un\'opzione che sta per "reliability".', 'perfmon /rel'],
          check: winEv('open', (a) => a[0] === 'perfmon'),
          success: `Una fila di croci rosse dal **27 novembre** in poi: Kernel-Power, poi un errore subito dopo. Prima di quella data il PC era stabile. Adesso si va nel dettaglio con il Registro eventi.`,
        },
        {
          kind: 'task',
          title: 'Gli ultimi eventi',
          body: `Leggi gli ultimi **15** eventi del registro **System**. Qual è l'**Id** dell'evento di livello **Critico** che si ripete? Invialo con \`flag\`.`,
          objective: 'Invia l\'Id dell\'evento critico che si ripete.',
          hints: ['Get-WinEvent con -LogName e -MaxEvents.', 'Get-WinEvent -LogName System -MaxEvents 15'],
          answer: ['41'],
          success: `**41**, dalla fonte **Kernel-Power**. Ma attento a cosa dice davvero: "il sistema è stato riavviato **senza prima arrestarsi correttamente**". Non è la causa: è la constatazione che il PC si è spento male.`,
        },
        {
          kind: 'lesson',
          title: 'Kernel-Power 41 non è la causa',
          body: `@teo: Il 41 è l'evento che i principianti scambiano per il colpevole. Windows lo scrive **all'accensione successiva**, quando si accorge che l'ultima volta non si è spento come si deve. Può succedere per tre motivi molto diversi:
- una **schermata blu**: in quel caso, accanto c'è quasi sempre un evento **1001** che riporta il codice di arresto
- una **mancanza di corrente**, o qualcuno che ha tenuto premuto il tasto di accensione
- un PC che si **blocca** del tutto: alimentatore, surriscaldamento, memoria guasta

@teo: È come la scatola nera di un aereo che dice "l'aereo è atterrato male". Vero, ma il perché sta in un'altra pagina. Qui l'altra pagina è il 1001.

@teo: Per non scorrere tutto il diario a mano si filtra. \`Get-WinEvent\` accetta un filtro con la sintassi \`-FilterHashtable @{LogName='System'; Id=41}\`: le chiavi sono tra graffe, separate da punto e virgola. Con il tubo verso \`Measure-Object\` li conti, come hai fatto nel capitolo W2.

@teo: Un dettaglio che fa perdere tempo a tutti: la tabella di \`Get-WinEvent\` **taglia** i messaggi lunghi e mette tre puntini alla fine. Per leggerli interi, aggiungi in fondo \`| Format-List\`: ogni evento diventa una scheda, con il messaggio completo.`,
        },
        {
          kind: 'task',
          title: 'Quante volte',
          body: `Quante volte il PC si è spento male? Conta gli eventi **41** del registro System e invia il numero con \`flag\`.`,
          objective: 'Invia quante volte compare l\'evento 41.',
          hints: ['-FilterHashtable con LogName e Id, poi | Measure-Object.', "Get-WinEvent -FilterHashtable @{LogName='System'; Id=41} | Measure-Object"],
          answer: ['4'],
          success: `**4** volte in una settimana: 27 e 29 novembre, 2 e 3 dicembre. Non è un caso isolato, è un guasto che si ripete. Adesso vediamo se sono tutte schermate blu, e con che codice.`,
        },
        {
          kind: 'task',
          title: 'Il codice di arresto',
          body: `Leggi gli eventi **1001** del registro System. Che **codice** di arresto riportano? Invia il numero esadecimale (comincia con 0x) con \`flag\`.`,
          objective: 'Invia il codice di arresto degli eventi 1001.',
          hints: ['Lo stesso filtro di prima, con Id=1001. La tabella taglia il messaggio: aggiungi | Format-List.', "Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001} | Format-List"],
          answer: ['0x000000d1', '0xd1', 'd1', 'driver_irql_not_less_or_equal'],
          success: `Quattro eventi, sempre lo stesso: **0x000000D1**, DRIVER_IRQL_NOT_LESS_OR_EQUAL. Ogni 41 ha il suo 1001 pochi secondi dopo: erano tutte schermate blu, non blackout. E il codice dice "un driver ha fatto un accesso proibito alla memoria".`,
        },
        {
          kind: 'lesson',
          title: 'Cosa è cambiato',
          body: `@teo: Un PC che funzionava e smette di funzionare ha quasi sempre la stessa storia: **qualcosa è cambiato**. La domanda che fa risparmiare ore è "cosa è stato installato appena prima?".

@teo: I codici di arresto più comuni, e dove guardare:
- **DRIVER_IRQL_NOT_LESS_OR_EQUAL** (D1) e **SYSTEM_SERVICE_EXCEPTION**: quasi sempre un driver
- **MEMORY_MANAGEMENT** e **PAGE_FAULT_IN_NONPAGED_AREA**: memoria RAM guasta, o di nuovo un driver
- **CRITICAL_PROCESS_DIED**: un pezzo di Windows è morto, spesso per file di sistema danneggiati
- **INACCESSIBLE_BOOT_DEVICE**: Windows non trova più il disco da cui partire

@teo: Il file sulla foto, \`rtwlane.sys\`, è il driver della scheda **Wi-Fi Realtek**. Gli aggiornamenti installati da Windows Update finiscono nel registro System, con la fonte **WindowsUpdateClient** e l'Id **19**. Si possono filtrare per fonte con la chiave \`ProviderName\`.`,
        },
        {
          kind: 'task',
          title: 'Il giorno prima',
          body: `Filtra il registro System per la fonte **Microsoft-Windows-WindowsUpdateClient**. Quale aggiornamento è stato installato il giorno prima della prima schermata blu? Invia il **produttore** con \`flag\`.`,
          objective: 'Invia il produttore dell\'aggiornamento installato prima delle schermate blu.',
          hints: ['ProviderName come chiave del filtro, insieme a LogName, e | Format-List per leggere il messaggio intero.', "Get-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Microsoft-Windows-WindowsUpdateClient'} | Format-List"],
          answer: ['realtek', 'realtek semiconductor corp.', 'realtek semiconductor corp', 'realtek semiconductor'],
          success: `Il **26 novembre** alle 10:05 Windows Update ha installato il driver di rete **Realtek 2045.11.3.0**. Il giorno dopo, la prima schermata blu. Il file sulla foto è proprio il driver Wi-Fi Realtek. Tre indizi che puntano nello stesso posto.`,
        },
        {
          kind: 'quiz',
          title: 'Il colpevole sbagliato',
          question: 'Un collega scrive nel ticket: "Causa: evento Kernel-Power 41". Cosa gli rispondi?',
          options: [
            'Che il 41 dice solo che il PC si è spento male: la causa va cercata accanto',
            'Che ha ragione: il 41 indica sempre un alimentatore guasto da cambiare',
            'Che ha ragione: il 41 indica sempre una schermata blu da driver',
            'Che il 41 si ignora: è un evento informativo senza importanza',
          ],
          correct: 0,
          explain: `Il 41 si scrive all'accensione dopo uno spegnimento sporco: schermata blu, corrente mancata o blocco totale. Per sapere quale si guardano gli eventi vicini, come il 1001 con il codice di arresto.`,
        },
        {
          kind: 'quiz',
          title: 'Il passo dopo',
          question: 'Hai un\'ipotesi sulla causa di un guasto. Qual è il passo successivo del metodo?',
          options: [
            'Verificarla prima di cambiare qualcosa',
            'Scriverla nel ticket come causa certa',
            'Reinstallare Windows per sicurezza',
            'Applicare la soluzione più veloce',
          ],
          correct: 0,
          explain: `Il terzo passo è verificare l'ipotesi. Se non è confermata se ne fa un'altra, o si passa il caso al secondo livello. Cambiare qualcosa senza verifica rischia di riparare la cosa sbagliata.`,
        },
      ],
      recap: [
        ['schermata blu', 'Windows si ferma per non rovinare i dati: codice di arresto e file colpevole'],
        ['perfmon /rel', 'Monitoraggio affidabilità: la storia del PC giorno per giorno'],
        ['Get-WinEvent -LogName System -MaxEvents 15', 'Gli ultimi eventi di sistema'],
        ["Get-WinEvent -FilterHashtable @{LogName='System'; Id=41}", 'Solo gli eventi con quel numero'],
        ['Kernel-Power 41', 'Il PC si è spento male: non è la causa'],
        ['BugCheck 1001', 'La schermata blu, con il codice di arresto'],
        ["ProviderName='Microsoft-Windows-WindowsUpdateClient'", 'Cosa ha installato Windows Update'],
      ],
    },

    // ================================================================== W5.2
    {
      id: 'chW5-m2',
      title: 'Il driver nuovo',
      tagline: 'Il colpevole ha un nome. Ora va tolto, senza rompere nient\'altro.',
      xp: 90,
      pc: 'PC-FERRAMENTA',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Gestione dispositivi',
          body: `@teo: Ogni pezzo del PC, dalla scheda video al lettore di impronte, ha il suo **driver**. Per vederli tutti c'è **Gestione dispositivi** (\`devmgmt.msc\`): un elenco diviso per categorie, come le schede di rete o le unità disco.

@teo: Il segno da cercare è il **triangolo giallo** con il punto esclamativo: vuol dire che quel dispositivo ha un problema. Accanto, Windows scrive un **codice**:
- **Codice 10**: il dispositivo non si avvia. Driver sbagliato o hardware guasto
- **Codice 28**: il driver non è installato
- **Codice 43**: Windows ha fermato il dispositivo perché ha segnalato problemi
- una **freccia in giù** invece del triangolo vuol dire solo "disattivato da qualcuno"

@teo: In PowerShell lo stesso elenco si ottiene con \`Get-PnpDevice\`. PnP sta per Plug and Play, il sistema con cui Windows riconosce l'hardware. Il parametro \`-Status Error\` mostra solo i dispositivi con il triangolo giallo: su un PC con duecento dispositivi, è il filtro che ti serve.`,
        },
        {
          kind: 'task',
          title: 'Il triangolo giallo',
          body: `Apri **Gestione dispositivi** e guarda se qualche dispositivo ha un problema.`,
          objective: 'Apri Gestione dispositivi.',
          hints: ['Il nome della console comincia con devmgmt.', 'devmgmt.msc'],
          check: winEv('open', (a) => a[0] === 'devmgmt.msc'),
          success: `Triangolo giallo su **Realtek RTL8852BE WiFi 6**, driver 2045.11.3.0 del 20/11, "Impossibile avviare il dispositivo. (Codice 10)". Il driver nuovo non solo manda in schermata blu il PC: a volte non parte proprio.`,
        },
        {
          kind: 'task',
          title: 'Solo quelli rotti',
          body: `Fai lo stesso controllo da PowerShell, mostrando **solo** i dispositivi con un problema. Di che **classe** è il dispositivo? Inviala con \`flag\`.`,
          objective: 'Invia la classe del dispositivo con il problema.',
          hints: ['Get-PnpDevice con il parametro che filtra lo stato.', 'Get-PnpDevice -Status Error'],
          answer: ['net'],
          success: `Una sola riga: Status **Error**, Class **Net**, la scheda Wi-Fi Realtek. Net è la classe di tutte le schede di rete, con o senza fili.`,
        },
        {
          kind: 'lesson',
          title: 'Come si torna indietro',
          body: `@teo: Abbiamo il colpevole: un driver aggiornato da Windows Update. Per togliere un driver che fa danni ci sono più strade, dalla più leggera alla più pesante:
1. **Ripristina driver** (in inglese Roll Back Driver): in Gestione dispositivi, Proprietà del dispositivo, scheda Driver. Rimette il driver di prima, e basta
2. **Punto di ripristino**: riporta tutto Windows a un momento preciso. Tornano indietro driver, programmi e impostazioni installati dopo; **documenti, foto ed email non vengono toccati**
3. **Disinstallare il dispositivo** e lasciare che Windows lo reinstalli
4. reinstallare Windows: l'ultima spiaggia

@teo: Qui il pacchetto Realtek ha installato anche un programma di gestione del Wi-Fi, e Ripristina driver non toglie quello. Per fortuna Windows ha creato da solo un punto di ripristino **un attimo prima** di installare il driver: si chiama così perché registra com'era il sistema prima del cambiamento.

@teo: I punti si vedono con \`Get-ComputerRestorePoint\`. Ognuno ha un numero, nella colonna **SequenceNumber**, una data e una descrizione. Il tipo **DEVICE_DRIVER_INSTALL** è quello che Windows crea prima di un driver.`,
        },
        {
          kind: 'task',
          title: 'Il punto giusto',
          body: `Elenca i punti di ripristino del PC. Qual è il **numero** del punto creato prima dell'installazione del driver Realtek? Invialo con \`flag\`.`,
          objective: 'Invia il SequenceNumber del punto di ripristino giusto.',
          hints: ['Il cmdlet ha ComputerRestorePoint nel nome.', 'Get-ComputerRestorePoint'],
          answer: ['37'],
          success: `Il **37**, del 26/11 alle 10:04, un minuto prima dell'installazione delle 10:05. Ripristinando il 37 torna indietro il driver Realtek. Non torna indietro il Gestionale Cassa del 22/11: è nel punto 36, più vecchio.`,
        },
        {
          kind: 'lesson',
          title: 'Prima di toccare, una rete di sicurezza',
          body: `@teo: Una regola dell'officina che non si salta mai: **prima di una modifica rischiosa, si crea un punto di ripristino**. Se il ripristino va storto, o se il cliente scopre domani che manca qualcosa, si torna allo stato di adesso.

@teo: In PowerShell si crea con \`Checkpoint-Computer -Description "testo"\`. La descrizione la scrivi per chi verrà dopo di te: "Prima del ripristino del driver Wi-Fi" è utile, "prova" no. Se la **Protezione del sistema** è spenta, il comando fallisce: su molti PC nuovi è disattivata, e si accende con \`Enable-ComputerRestore -Drive "C:\\"\`.

@teo: Poi il ripristino vero si fa con \`Restore-Computer -RestorePoint\` seguito dal numero. Windows si riavvia, lavora qualche minuto e riparte com'era a quel momento. Avvisa sempre il cliente prima: il PC resta fermo e va salvato quello che è aperto.

!! Un punto di ripristino non è un backup. Non salva i documenti, e se il disco si rompe sparisce insieme a lui.`,
        },
        {
          kind: 'task',
          title: 'La rete di sicurezza',
          body: `Prima di ripristinare, crea un punto di ripristino con la descrizione **"Prima del ripristino del driver Wi-Fi"**.`,
          objective: 'Crea un punto di ripristino con una descrizione.',
          hints: ['Checkpoint-Computer con -Description, e il testo tra virgolette.', 'Checkpoint-Computer -Description "Prima del ripristino del driver Wi-Fi"'],
          check: psEv('checkpoint', (a) => /wi-?fi/i.test(a[0])),
          success: `Punto **38** creato. Se qualcosa va storto, si torna esattamente a questo momento.`,
        },
        {
          kind: 'task',
          title: 'Indietro nel tempo',
          body: `Gino ha salvato tutto ed è d'accordo. Riporta Windows al punto creato prima del driver Realtek.`,
          objective: 'Ripristina il sistema al punto giusto.',
          hints: ['Restore-Computer con -RestorePoint e il numero che hai trovato.', 'Restore-Computer -RestorePoint 37'],
          state: (sh) => wifi(sh)?.driver?.ver === '2045.6.12.0' && !wifi(sh)?.problem,
          success: `Due riavvii, poi Windows riparte. Il driver Wi-Fi è tornato alla versione **2045.6.12.0** di giugno.`,
        },
        {
          kind: 'task',
          title: 'La verifica',
          body: `Controlla di nuovo, da PowerShell, se ci sono dispositivi con un problema.`,
          objective: 'Nessun dispositivo con un problema.',
          hints: ['Lo stesso comando di prima.', 'Get-PnpDevice -Status Error'],
          check: psEv('pnp', (a) => a[0] === 'error' && a[3] === '0'),
          success: `Nessuna riga: nessun triangolo giallo. Il Wi-Fi si collega. Nel ticket: "4 schermate blu D1 dal 27/11, driver Realtek 2045.11.3.0 installato da Windows Update il 26/11. Ripristinato il punto 37. Da controllare tra una settimana."`,
        },
        {
          kind: 'lesson',
          title: 'Perché non torni',
          body: `@teo: Un'ultima cosa. Windows Update ha installato quel driver da solo, e se non facciamo niente tra qualche giorno lo reinstalla. Per un driver che ha già fatto danni si può:
- usare lo strumento **"Mostra o nascondi aggiornamenti"** di Microsoft, che nasconde un aggiornamento preciso
- sui PC Pro, bloccare i driver da Windows Update con i **Criteri di gruppo**
- scaricare il driver dal sito del produttore del PC, che di solito è più collaudato

@teo: E se dopo il ripristino le schermate blu continuano, il driver non era il colpevole: si passa alla memoria, con lo strumento **Diagnostica memoria Windows** (\`mdsched\`), e al disco. È il prossimo cliente.`,
        },
        {
          kind: 'quiz',
          title: 'Che cosa torna indietro',
          question: 'Ripristini un PC a un punto di tre giorni fa. Cosa succede ai documenti salvati ieri dall\'utente?',
          options: [
            'Restano dove sono: il ripristino non tocca i file personali',
            'Spariscono: tornano com\'erano tre giorni fa',
            'Finiscono nel Cestino, da dove si possono recuperare',
            'Vengono spostati in una cartella chiamata Windows.old',
          ],
          correct: 0,
          explain: `Il Ripristino configurazione di sistema riporta indietro programmi, driver, Registro e impostazioni. Documenti, foto ed email restano come sono. Per gli stessi motivi, non è un backup.`,
        },
        {
          kind: 'quiz',
          title: 'Prima di tornare indietro',
          question: 'Prima di ripristinare un punto di cinque giorni fa, cosa controlli?',
          options: [
            'Cosa è stato installato dopo quel punto',
            'Quanto spazio libero ha il disco del PC',
            'Se l\'utente ha cambiato la password',
            'La versione del BIOS della scheda madre',
          ],
          correct: 0,
          explain: `Il ripristino toglie programmi e driver installati dopo quel momento. Bisogna sapere quali sono, e avvisare il cliente se qualcosa che usa andrà reinstallato.`,
        },
      ],
      recap: [
        ['devmgmt.msc', 'Gestione dispositivi: il triangolo giallo e il codice'],
        ['Get-PnpDevice -Status Error', 'Solo i dispositivi con un problema'],
        ['Ripristina driver', 'Il driver di prima, per un solo dispositivo'],
        ['Get-ComputerRestorePoint', 'I punti di ripristino, con il numero'],
        ['Checkpoint-Computer -Description "..."', 'Un punto prima di una modifica rischiosa'],
        ['Restore-Computer -RestorePoint N', 'Windows torna a quel momento; i documenti restano'],
        ['mdsched', 'Diagnostica memoria Windows'],
      ],
    },

    // ================================================================== W5.3
    {
      id: 'chW5-m3',
      title: 'File di sistema e disco',
      tagline: 'Blackout a metà aggiornamento. Da allora il menu Start non si apre e le Impostazioni si chiudono da sole.',
      xp: 90,
      pc: 'PC-NERI',
      console: 'cmd',
      steps: [
        {
          kind: 'lesson',
          title: 'Quando si rompe Windows stesso',
          body: `@teo: Alla **Tabaccheria Neri**, tre settimane fa è mancata la corrente proprio mentre il PC installava un aggiornamento. Da quel giorno il menu Start non si apre, le Impostazioni si chiudono appena le apri e ogni tanto compare "file mancante".

@teo: Sono i sintomi tipici dei **file di sistema danneggiati**: i file che compongono Windows stesso, nella cartella \`C:\\Windows\`. Un aggiornamento interrotto, un disco con settori rovinati o un malware possono lasciarne alcuni a metà o sbagliati.

@teo: Windows ha uno strumento apposta: **Controllo file di sistema**, il comando \`sfc\`. Con \`sfc /scannow\` controlla uno per uno i file protetti di Windows e confronta ognuno con una copia buona. Quando trova un file sbagliato, lo sostituisce con la copia.

@teo: Tre cose da sapere:
- va lanciato in un **prompt dei comandi come amministratore**, altrimenti si rifiuta
- ci mette da 5 a 20 minuti, e non si interrompe
- alla fine scrive una di tre frasi: **nessuna violazione** (tutto a posto), **file ripristinati correttamente** (riparato), oppure **non è riuscito a correggerne alcuni** (serve altro)`,
        },
        {
          kind: 'task',
          title: 'Il controllo dei file',
          body: `Il prompt è già aperto come amministratore. Avvia il controllo completo dei file di sistema.`,
          objective: 'Esegui il controllo dei file di sistema.',
          hints: ['sfc con l\'opzione che controlla "adesso".', 'sfc /scannow'],
          check: winEv('sfc', (a) => a[0] === '/scannow'),
          success: `"Ha rilevato file danneggiati ma **non è riuscito a correggerne alcuni**". sfc sa che i file sono sbagliati, ma la copia buona da cui ripararli è rovinata anche lei.`,
        },
        {
          kind: 'lesson',
          title: 'Il magazzino dei ricambi',
          body: `@teo: Dove prende sfc le copie buone? Da una cartella che si chiama **archivio dei componenti** (in inglese component store, la cartella \`C:\\Windows\\WinSxS\`). È il magazzino dei ricambi di Windows. Se il blackout ha rovinato anche il magazzino, sfc non ha niente con cui riparare.

@teo: Per riparare il magazzino c'è \`DISM\`, che sta per Deployment Image Servicing and Management. Si usa sempre con \`/Online\` (cioè "il Windows acceso adesso") e \`/Cleanup-Image\`, più una di tre opzioni:
- \`/CheckHealth\`: un'occhiata veloce, pochi secondi. Dice solo se il magazzino è già segnato come danneggiato
- \`/ScanHealth\`: il controllo completo, qualche minuto
- \`/RestoreHealth\`: ripara il magazzino scaricando i pezzi buoni da Windows Update. Serve Internet

@teo: L'ordine giusto, che vale per ogni PC: **DISM prima, poi sfc**. Prima si ripara il magazzino, poi sfc ripara Windows usando i ricambi buoni.`,
        },
        {
          kind: 'task',
          title: 'Il magazzino è sano?',
          body: `Fai il controllo veloce dell'archivio dei componenti con DISM.`,
          objective: 'Controlla l\'archivio dei componenti con DISM.',
          hints: ['DISM /Online /Cleanup-Image e l\'opzione più veloce.', 'DISM /Online /Cleanup-Image /CheckHealth'],
          check: winEv('dism', (a) => a[0] === 'checkhealth'),
          success: `"L'archivio componenti è **riparabile**": è danneggiato, e DISM sa come ripararlo.`,
        },
        {
          kind: 'task',
          title: 'Ricambi nuovi',
          body: `Il PC è in rete e raggiunge Internet. Ripara l'archivio dei componenti.`,
          objective: 'Ripara l\'archivio dei componenti.',
          hints: ['La stessa riga di prima, con l\'opzione che ripara.', 'DISM /Online /Cleanup-Image /RestoreHealth'],
          state: (sh) => health(sh).files === 'fixable',
          success: `"Operazione di ripristino completata correttamente." Il magazzino è a posto. I file di Windows però sono ancora quelli rovinati: adesso tocca di nuovo a sfc.`,
        },
        {
          kind: 'task',
          title: 'Di nuovo sfc',
          body: `Ora che i ricambi sono buoni, ripeti il controllo dei file di sistema.`,
          objective: 'I file di sistema sono riparati.',
          hints: ['Lo stesso comando dell\'inizio.', 'sfc /scannow'],
          state: (sh) => health(sh).files === 'ok',
          success: `"Ha rilevato file danneggiati e **li ha ripristinati correttamente**." Il menu Start sarà a posto dopo il riavvio. Prima però c'è un'altra domanda: perché si sono rovinati?`,
        },
        {
          kind: 'lesson',
          title: 'Il disco',
          body: `@teo: Il blackout è la spiegazione più probabile. Ma i file di sistema si rovinano anche quando il **disco** ha problemi, e allora si rovineranno di nuovo. Nel registro System di questo PC c'è un evento **Ntfs 55** del giorno del blackout: "danneggiamento nella struttura del file system". NTFS è il modo in cui Windows organizza i file sul disco: l'indice che dice dove sta ogni pezzo di ogni file.

@teo: Lo strumento per controllarlo è \`chkdsk\` (check disk):
- \`chkdsk C:\` da solo **guarda e basta**: controlla l'indice e ti dice se ci sono errori. Non tocca niente
- \`chkdsk C: /f\` **corregge** gli errori dell'indice (f sta per fix)
- \`chkdsk C: /r\` fa quello che fa /f e in più cerca i **settori danneggiati** sul disco, cioè i pezzi di superficie che non tengono più i dati. Ci mette ore

@teo: Il disco di Windows non si può riparare mentre Windows lo usa: sarebbe come cambiare una gomma all'auto in corsa. Per questo \`chkdsk C: /f\` chiede di **programmare** il controllo al prossimo riavvio. Al riavvio, prima che Windows parta, lo schermo diventa nero e chkdsk lavora.`,
        },
        {
          kind: 'task',
          title: 'Solo guardare',
          body: `Controlla il disco C: **senza** correggere niente.`,
          objective: 'Controlla il disco in sola lettura.',
          hints: ['chkdsk con la lettera del disco, senza opzioni.', 'chkdsk C:'],
          check: winEv('chkdsk', (a) => a[0] === 'C:' && (a[1] === 'errors' || a[1] === 'clean')),
          success: `"Windows ha rilevato **problemi nel file system**. Eseguire chkdsk con l'opzione /F." Il blackout ha lasciato l'indice del disco in disordine.`,
        },
        {
          kind: 'task',
          title: 'Riparare al riavvio',
          body: `Programma la correzione degli errori del disco C: al prossimo riavvio.`,
          objective: 'Programma chkdsk con la correzione al riavvio.',
          hints: ['chkdsk C: con l\'opzione che corregge.', 'chkdsk C: /f'],
          state: (sh) => !!health(sh).chkdskAtBoot,
          success: `"Il volume verrà controllato al prossimo riavvio del sistema." Ora si riavvia: chkdsk e le riparazioni di sfc fanno effetto insieme.`,
        },
        {
          kind: 'task',
          title: 'Il riavvio',
          body: `Riavvia il PC subito.`,
          objective: 'Riavvia il PC e lascia lavorare chkdsk.',
          hints: ['shutdown con /r e un tempo di zero secondi.', 'shutdown /r /t 0'],
          state: (sh) => !health(sh).fsErrors && !health(sh).chkdskAtBoot,
          success: `Schermo nero, "Analisi e riparazione dell'unità C:... 100%", poi Windows. Il menu Start si apre. Nel ticket: "File di sistema danneggiati dopo blackout del 21/11: riparato l'archivio con DISM /RestoreHealth, poi sfc /scannow. Errori NTFS corretti con chkdsk /f. Consigliato un gruppo di continuità."`,
        },
        {
          kind: 'lesson',
          title: 'Perché non ricapiti',
          body: `@teo: Un blackout durante un aggiornamento si evita con un **gruppo di continuità** (UPS): una batteria tra la presa e il PC, che tiene acceso tutto per qualche minuto e dà il tempo di spegnere bene. Per un negozio con la cassa costa meno di un'ora di lavoro nostro.

@teo: E se \`chkdsk /r\` trova **settori danneggiati**, o se l'errore Ntfs torna dopo qualche settimana, il disco sta morendo: si fa subito una copia dei dati e si cambia il disco. Un disco che ha cominciato a perdere settori non guarisce.`,
        },
        {
          kind: 'quiz',
          title: 'L\'ordine dei ricambi',
          question: 'sfc /scannow dice che non è riuscito a correggere alcuni file. Cosa fai adesso?',
          options: [
            'DISM /Online /Cleanup-Image /RestoreHealth, poi di nuovo sfc /scannow',
            'Rilancio sfc /scannow finché non riesce a correggere tutto',
            'chkdsk C: /f e basta, perché è sempre un problema del disco',
            'Reinstallo Windows subito, senza perdere tempo con altre prove',
          ],
          correct: 0,
          explain: `Se sfc non ripara, di solito è rovinato l'archivio dei componenti da cui prende le copie buone. DISM lo ripara, poi sfc ha i ricambi giusti.`,
        },
        {
          kind: 'quiz',
          title: 'Il disco occupato',
          question: '`chkdsk C: /f` risponde che non può bloccare l\'unità. Perché?',
          options: [
            'Windows sta usando quel disco: si ripara al riavvio',
            'Il disco è rotto e va cambiato subito',
            'L\'utente non ha la password di amministratore',
            'L\'antivirus blocca chkdsk e va spento prima',
          ],
          correct: 0,
          explain: `Il disco di Windows è sempre in uso mentre Windows gira. Per questo la correzione si programma per il prossimo avvio, prima che Windows parta.`,
        },
      ],
      recap: [
        ['sfc /scannow', 'Controlla e ripara i file di Windows (prompt come amministratore)'],
        ['DISM /Online /Cleanup-Image /CheckHealth', 'Il magazzino dei ricambi è danneggiato?'],
        ['DISM /Online /Cleanup-Image /RestoreHealth', 'Ripara il magazzino da Windows Update'],
        ['prima DISM, poi sfc', 'L\'ordine giusto quando sfc non ripara'],
        ['chkdsk C:', 'Controlla il disco senza toccare niente'],
        ['chkdsk C: /f', 'Corregge gli errori, al prossimo riavvio'],
        ['chkdsk C: /r', 'Come /f, più la ricerca dei settori danneggiati'],
      ],
    },

    // ================================================================== W5.4
    {
      id: 'chW5-m4',
      title: 'La modalità provvisoria',
      tagline: 'Un "ottimizzatore" che promette miracoli, riempie lo schermo di avvisi e non si lascia chiudere.',
      xp: 100,
      pc: 'PC-ORLANDO',
      console: 'cmd',
      steps: [
        {
          kind: 'lesson',
          title: 'L\'ottimizzatore',
          body: `@teo: Alla **Pasticceria Orlando** il nipote della titolare ha installato un programma che si chiama **TurboPC Pro**. Promette di "velocizzare il PC del 300%". Da quel giorno, a ogni accensione, compare una finestra rossa: "Il tuo PC ha 1.248 problemi! Ripara ora per 39,90 euro". Il PC è diventato lentissimo.

@teo: Programmi così hanno un nome: **scareware**, da scare, spaventare. Non sono sempre virus in senso stretto, ma usano la paura per farsi pagare, e spesso fanno di peggio. Il primo passo è trovarlo tra i processi. Nel prompt l'elenco dei processi si ottiene con \`tasklist\`, che conosci dal primo capitolo.`,
        },
        {
          kind: 'task',
          title: 'Chi sta girando',
          body: `Elenca i processi in esecuzione. Qual è il **nome dell'eseguibile** dell'ottimizzatore? Invialo con \`flag\`.`,
          objective: 'Invia il nome del processo dell\'ottimizzatore.',
          hints: ['tasklist, senza altro.', 'Cerca un nome che ricordi "Turbo".'],
          answer: ['turbopc.exe', 'turbopc'],
          success: `**TurboPC.exe**, quasi 700 MB di memoria. Il primo istinto è chiuderlo.`,
        },
        {
          kind: 'task',
          title: 'Chiuderlo non basta',
          body: `Prova a chiudere TurboPC.exe forzatamente.`,
          objective: 'Prova a chiudere il processo con taskkill.',
          hints: ['taskkill con /IM, il nome, e /F per forzare.', 'taskkill /IM TurboPC.exe /F'],
          check: winEv('respawn'),
          success: `Chiuso, e due secondi dopo **di nuovo in esecuzione**, con un PID nuovo. Un altro processo lo tiene d'occhio e lo rilancia. Finché Windows parte normalmente, TurboPC parte con lui.`,
        },
        {
          kind: 'lesson',
          title: 'La modalità provvisoria',
          body: `@teo: Quando qualcosa parte insieme a Windows e impedisce di lavorare, si fa partire Windows **senza** quel qualcosa. È la **modalità provvisoria** (in inglese Safe Mode): Windows si avvia con il minimo indispensabile, solo i driver e i servizi di Microsoft, niente programmi all'avvio e niente driver di altri produttori. Lo schermo è a bassa risoluzione con la scritta "Modalità provvisoria" agli angoli.

@teo: Le varianti:
- **minima**: senza rete. È la più pulita
- **con rete**: aggiunge i driver di rete, utile se devi scaricare uno strumento
- **con prompt dei comandi**: al posto del desktop c'è solo il prompt

@teo: Ci sono tre modi per entrarci:
- da Windows: **Maiusc + Riavvia** nel menu Start, poi Risoluzione dei problemi, Opzioni avanzate, Impostazioni di avvio. È l'**ambiente di ripristino** di Windows (WinRE)
- con **Configurazione di sistema** (\`msconfig\`), scheda Avvio, casella "Avvio sicuro"
- dal prompt come amministratore, con \`bcdedit /set {current} safeboot minimal\`

@teo: \`bcdedit\` modifica le **opzioni di avvio** di Windows. \`{current}\` vuol dire "il Windows acceso adesso". Da quel momento, **ogni** riavvio è in modalità provvisoria, finché non togli l'opzione con \`bcdedit /deletevalue {current} safeboot\`. Non dimenticarlo, o il cliente resta in provvisoria per sempre.`,
        },
        {
          kind: 'task',
          title: 'L\'opzione di avvio',
          body: `Imposta l'avvio in modalità provvisoria **minima**.`,
          objective: 'Imposta l\'avvio in modalità provvisoria minima.',
          hints: ['bcdedit /set, l\'identificatore {current}, l\'opzione safeboot e il tipo.', 'bcdedit /set {current} safeboot minimal'],
          state: (sh) => health(sh).safeboot === 'Minimal',
          success: `"Operazione completata." Al prossimo riavvio Windows partirà in modalità provvisoria. Puoi verificarlo con \`msconfig\`: nella scheda Avvio la casella "Avvio sicuro" adesso è spuntata.`,
        },
        {
          kind: 'task',
          title: 'Riavvio in provvisoria',
          body: `Riavvia subito il PC.`,
          objective: 'Riavvia il PC in modalità provvisoria.',
          hints: ['Lo stesso riavvio del cliente precedente.', 'shutdown /r /t 0'],
          state: (sh) => !!health(sh).safeMode,
          success: `Schermo nero, scritta "Modalità provvisoria" negli angoli. Nessuna finestra rossa.`,
        },
        {
          kind: 'task',
          title: 'Silenzio',
          body: `Controlla di nuovo i processi in esecuzione.`,
          objective: 'Elenca i processi in modalità provvisoria.',
          hints: ['Lo stesso elenco dell\'inizio.', 'tasklist'],
          check: (ev, sh) => winEv('tasklist')(ev) && !!sh && !!health(sh).safeMode,
          success: `TurboPC.exe **non c'è**: in modalità provvisoria i programmi all'avvio non partono, e nemmeno il suo guardiano. Adesso si può togliere dalla radice.`,
        },
        {
          kind: 'lesson',
          title: 'Dove si nasconde l\'avvio',
          body: `@teo: Come fa un programma a partire con Windows? Il modo più comune è scriversi nel **Registro di sistema**: un grande archivio di impostazioni di Windows e dei programmi, organizzato come un albero di cartelle chiamate **chiavi**. Due chiavi contano per l'avvio:
- \`HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\`: i programmi che partono per **l'utente** che ha fatto l'accesso. HKCU sta per HKEY_CURRENT_USER
- \`HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\`: quelli che partono per **tutti** gli utenti del PC. HKLM sta per HKEY_LOCAL_MACHINE, e per scriverci servono i poteri di amministratore

@teo: Dal prompt il Registro si legge con \`reg query\` seguito dalla chiave. Ogni riga è un **valore**: un nome, il tipo (REG_SZ vuol dire testo) e il comando che parte. Per toglierne uno si usa \`reg delete\` con la chiave, \`/v\` seguito dal nome del valore, e \`/f\` per non farsi chiedere conferma.

!! Nel Registro non c'è il Cestino. Si cancella **solo il valore** che conosci, mai la chiave intera: con la chiave Run spariscono anche l'antivirus e gli altri programmi buoni.`,
        },
        {
          kind: 'task',
          title: 'La chiave Run',
          body: `TurboPC è partito per tutti gli utenti, quindi si è scritto nella chiave Run **del computer**. Leggila.`,
          objective: 'Leggi la chiave Run di HKLM.',
          hints: ['reg query seguito da HKLM e dal percorso della chiave Run.', 'reg query HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'],
          check: winEv('reg-query', (a) => a[0] === 'HKLM'),
          success: `Due valori: **SecurityHealth**, che è l'icona di Sicurezza di Windows e resta, e **TurboPCPro**, che lancia TurboPC.exe con l'opzione /scanonboot.`,
        },
        {
          kind: 'task',
          title: 'Via dall\'avvio',
          body: `Cancella **solo** il valore di TurboPC dalla chiave Run del computer.`,
          objective: 'Togli TurboPC dall\'avvio, lasciando gli altri programmi.',
          hints: ['reg delete con la stessa chiave, /v e il nome del valore, poi /f.', 'reg delete HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run /v TurboPCPro /f'],
          state: (sh) => {
            const st = osOf(sh)?.startup ?? [];
            return !st.some((s) => s.Name === 'TurboPC Pro') && st.some((s) => s.Name === 'Windows Security notification');
          },
          success: `"Operazione completata." TurboPC non è più all'avvio, e l'icona di Sicurezza di Windows è ancora lì.`,
        },
        {
          kind: 'task',
          title: 'Avvio normale',
          body: `Togli l'opzione della modalità provvisoria, così il prossimo riavvio sarà normale.`,
          objective: 'Togli l\'opzione safeboot.',
          hints: ['bcdedit /deletevalue, {current} e il nome dell\'opzione.', 'bcdedit /deletevalue {current} safeboot'],
          state: (sh) => !health(sh).safeboot,
          success: `"Operazione completata." Nessuna opzione di avvio speciale.`,
        },
        {
          kind: 'task',
          title: 'La prova del nove',
          body: `Riavvia il PC e controlla i processi: TurboPC deve essere sparito anche con l'avvio normale.`,
          objective: 'Dopo il riavvio normale, TurboPC non parte più.',
          hints: ['Prima il riavvio, poi l\'elenco dei processi.', 'shutdown /r /t 0 e poi tasklist'],
          check: (ev, sh) => winEv('tasklist')(ev) && !!sh && !health(sh).safeMode && !((sh.system as WinSystem).win.processes.some((p) => p.Name === 'TurboPC')),
          success: `Desktop normale, nessuna finestra rossa, TurboPC.exe non c'è. Restano da fare due cose: disinstallare il programma da **App installate** (\`appwiz.cpl\`), e fare una scansione completa con Microsoft Defender. Nel ticket: "Scareware TurboPC Pro: rimosso dall'avvio (HKLM Run) in modalità provvisoria, da disinstallare e scansione antimalware".`,
        },
        {
          kind: 'quiz',
          title: 'La chiave giusta',
          question: 'Un programma parte solo quando entra l\'utente Marta, non con gli altri utenti. Dove guardi per primo?',
          options: [
            'Nella chiave Run di HKCU, quando Marta ha fatto l\'accesso',
            'Nella chiave Run di HKLM, che vale per tutti gli utenti',
            'Nelle opzioni di avvio con bcdedit',
            'In Gestione dispositivi, tra i driver',
          ],
          correct: 0,
          explain: `HKCU è la parte del Registro dell'utente collegato: i programmi nella sua chiave Run partono solo per lui. HKLM vale per tutto il computer.`,
        },
        {
          kind: 'lesson',
          title: 'Il metodo, in una pagina',
          body: `@teo: Il quaderno dell'officina, capitolo "il PC non va". Sempre nei sei passi: identificare, ipotesi, verifica, piano, controllo e prevenzione, documentazione.
- **Cosa è cambiato?** Monitoraggio affidabilità e Registro eventi dicono cosa è successo e quando
- **Schermata blu**: codice di arresto e file colpevole. Il 41 dice solo che il PC si è spento male
- **Driver**: Gestione dispositivi o \`Get-PnpDevice -Status Error\`. Prima Ripristina driver, poi il punto di ripristino
- **Prima di toccare**: un punto di ripristino con una descrizione chiara
- **Windows rovinato**: prima \`DISM /RestoreHealth\`, poi \`sfc /scannow\`
- **Disco**: \`chkdsk C:\` per guardare, \`/f\` per correggere al riavvio, \`/r\` per i settori
- **Qualcosa parte e non si lascia togliere**: modalità provvisoria, poi la chiave Run giusta. E si toglie la provvisoria alla fine

@ilse: E se dopo tutto questo il PC continua a non andare, si salvano i dati e si reinstalla. Un tecnico bravo sa anche quando smettere di riparare.`,
        },
        {
          kind: 'quiz',
          title: 'Prima di riconsegnare',
          question: 'Hai finito il lavoro in modalità provvisoria, impostata con bcdedit. Cosa non devi dimenticare?',
          options: [
            'Togliere l\'opzione safeboot prima di riconsegnare',
            'Disattivare il firewall per il riavvio successivo',
            'Cancellare per intero la chiave Run di HKCU',
            'Lasciare la provvisoria attiva per una settimana',
          ],
          correct: 0,
          explain: `Con bcdedit ogni riavvio resta in provvisoria finché non togli l'opzione con /deletevalue {current} safeboot. È il passo che si dimentica più spesso.`,
        },
      ],
      recap: [
        ['scareware', 'Un programma che spaventa per farsi pagare'],
        ['modalità provvisoria', 'Windows con il minimo: niente programmi all\'avvio'],
        ['bcdedit /set {current} safeboot minimal', 'Il prossimo avvio è in provvisoria'],
        ['bcdedit /deletevalue {current} safeboot', 'Torna l\'avvio normale'],
        ['msconfig', 'Configurazione di sistema: Avvio sicuro dalla scheda Avvio'],
        ['reg query HKLM\\...\\Run', 'I programmi che partono per tutti'],
        ['reg delete CHIAVE /v NOME /f', 'Cancella un solo valore'],
      ],
    },
  ],
};
