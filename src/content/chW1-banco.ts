// Campagna SUPPORTO IT WINDOWS · capitolo W1 · Il banco del tecnico.
// Primo giorno all'Officina Lumen, l'assistenza tecnica del quartiere: cosa fa un help desk,
// le edizioni di Windows, le console di amministrazione, il prompt dei comandi, la scheda
// del PC e il primo "il computer è lento". Ogni missione si gioca sul PC di un cliente,
// in assistenza remota, nel prompt dei comandi.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { WinSystem } from '../engine/pwsh';
import { baseProcesses, registerPc, type WinOs } from '../engine/winos';
import type { Chapter, PlannedChapter } from '../game/types';
import { studyLesson } from './metodo';

// ---------------------------------------------------------------- i PC dei clienti

const lan = (net: string, host: number, extra: Partial<WinOs['adapters'][number]> = {}): WinOs['adapters'][number] => ({
  name: 'Ethernet',
  kind: 'Ethernet',
  desc: 'Intel(R) Ethernet Connection (17) I219-LM',
  mac: `3C-52-82-1A-${String(host).padStart(2, '0')}-7E`,
  connected: true,
  dhcp: true,
  ipv4: `${net}.${host}`,
  mask: '255.255.255.0',
  gw: `${net}.1`,
  dns: [`${net}.1`],
  dhcpServer: `${net}.1`,
  ...extra,
});

const STARTUP_BASE: WinOs['startup'] = [
  { Name: 'Microsoft OneDrive', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Medio' },
  { Name: 'Windows Security notification', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Basso' },
];

// il PC del banco dell'Officina: Windows 11 Pro, l'attrezzo di chi impara
registerPc(() => ({
  hostname: 'BANCO-01',
  user: 'tecnico',
  os: {
    edition: 'Windows 11 Pro',
    version: '24H2',
    build: '26100.2605',
    arch: '64 bit',
    manufacturer: 'LENOVO',
    model: 'ThinkCentre M70q Gen 4',
    cpu: 'Intel(R) Core(TM) i5-13400T @ 1,30GHz',
    ramMb: 16384,
    ramFreeMb: 9870,
    bios: 'LENOVO M4BKT3AA',
    installed: '12/03/2045, 09:14:22',
    boot: '02/12/2045, 08:02:51',
    uptimeDays: 1,
    domain: 'WORKGROUP',
    owner: 'Officina Lumen',
    hotfixes: ['KB5048667', 'KB5046617'],
    adapters: [lan('192.168.40', 21)],
    disk: { totalGb: 476, freeGb: 301, label: 'Windows', serial: 'A2F4-91C0' },
    startup: STARTUP_BASE,
    devices: [
      { cat: 'Schede video', name: 'Intel(R) UHD Graphics 730' },
      { cat: 'Schede di rete', name: 'Intel(R) Ethernet Connection (17) I219-LM' },
      { cat: 'Unità disco', name: 'SAMSUNG MZVL2512HCJQ' },
    ],
  },
  processes: [
    ...baseProcesses(),
    { Name: 'notepad', Id: 5120, CPU: 1.2, WS: 24, Path: 'C:\\Windows\\System32\\notepad.exe', Parent: 'explorer', CommandLine: 'notepad.exe', Company: 'Microsoft Corporation', Load: 0.1 },
  ],
  files: {
    'Users\\tecnico\\Documents\\checklist.txt': 'CHECKLIST DEL PRIMO CONTATTO · Officina Lumen\n1. Chi sei, che PC è, cosa non va (con parole tue)\n2. Da quando? Cosa è cambiato prima?\n3. Permesso per collegarsi, scritto nel ticket\n4. Edizione e versione di Windows (winver)\n5. Annotare tutto quello che fai\n',
    'Users\\tecnico\\Documents\\note banco.txt': 'Banco 01: per le prove, mai i dati dei clienti.\n',
  },
}));

// PC-FERRI: il portatile della merceria di Gilda Ferri, Windows 11 Home
registerPc(() => ({
  hostname: 'PC-FERRI',
  user: 'gilda',
  os: {
    edition: 'Windows 11 Home',
    version: '23H2',
    build: '22631.4602',
    arch: '64 bit',
    manufacturer: 'HP',
    model: 'HP Laptop 15s-fq5xxx',
    cpu: 'Intel(R) Core(TM) i3-1215U @ 1,20GHz',
    ramMb: 8192,
    ramFreeMb: 3120,
    bios: 'Insyde F.28',
    installed: '04/09/2043, 17:40:03',
    boot: '01/12/2045, 09:12:44',
    uptimeDays: 2,
    domain: 'WORKGROUP',
    owner: 'gilda',
    hotfixes: ['KB5048685'],
    adapters: [lan('192.168.1', 34, { name: 'Wi-Fi', kind: 'LAN wireless', desc: 'Realtek RTL8821CE 802.11ac PCIe Adapter' })],
    disk: { totalGb: 238, freeGb: 61, label: 'Windows', serial: '5C1E-0B77' },
    startup: STARTUP_BASE,
  },
  files: {
    'Users\\gilda\\Documents\\Negozio\\Contratto affitto.txt': 'CONTRATTO DI LOCAZIONE · Merceria Ferri, via dei Telai 12\nLocatore: Immobiliare Corso Nove\nCanone mensile: 1.250 eddies\nScadenza: 31 gennaio 2046\nDisdetta: con sei mesi di preavviso, per raccomandata\n',
    'Users\\gilda\\Documents\\Negozio\\Fornitori.txt': 'Filati Delta · ordini il martedì\nBottoni Nord · catalogo nuovo a marzo\n',
    'Users\\gilda\\Documents\\Negozio\\2045\\Fatture novembre.txt': 'FT-0442 Filati Delta 380 eddies\nFT-0447 Bottoni Nord 95 eddies\n',
    'Users\\gilda\\Documents\\Ricette\\torta di mele.txt': 'farina, uova, mele, zucchero\n',
    'Users\\gilda\\Downloads\\modulo iscrizione corso.txt': 'Corso di cucito · iscrizioni entro il 15\n',
  },
}));

// PC-RIVA: lo studio del geometra Riva, Windows 10 Pro acceso da tre settimane
registerPc(() => ({
  hostname: 'PC-RIVA',
  user: 'mriva',
  os: {
    edition: 'Windows 10 Pro',
    version: '22H2',
    build: '19045.5247',
    arch: '64 bit',
    manufacturer: 'Dell Inc.',
    model: 'OptiPlex 7070',
    cpu: 'Intel(R) Core(TM) i5-9500 @ 3,00GHz',
    ramMb: 8192,
    ramFreeMb: 812,
    bios: 'Dell Inc. 1.24.0',
    installed: '18/06/2041, 11:02:09',
    boot: '10/11/2045, 08:41:05',
    uptimeDays: 23,
    domain: 'WORKGROUP',
    owner: 'Studio Riva',
    hotfixes: ['KB5048652', 'KB5011048'],
    adapters: [lan('192.168.10', 37)],
    disk: { totalGb: 476, freeGb: 88, label: 'Windows', serial: '7D02-44A1' },
    startup: STARTUP_BASE,
  },
  processes: [
    ...baseProcesses(),
    { Name: 'CadViewer', Id: 6644, CPU: 812.4, WS: 1850, Path: 'C:\\Program Files\\CadViewer\\CadViewer.exe', Parent: 'explorer', CommandLine: 'CadViewer.exe', Company: 'CadViewer Srl', Load: 4.2, Leak: true },
  ],
  files: {
    'Users\\mriva\\Documents\\Pratiche\\catasto via Ronda.txt': 'Pratica 2045/118 · consegna entro il 20\n',
  },
}));

// PC-BAR: la cassa del Bar Ritorno, Windows 11 Home, lentissima
registerPc(() => ({
  hostname: 'PC-BAR',
  user: 'cassa',
  os: {
    edition: 'Windows 11 Home',
    version: '24H2',
    build: '26100.2605',
    arch: '64 bit',
    manufacturer: 'ASUSTeK COMPUTER INC.',
    model: 'VivoBook 15',
    cpu: 'AMD Ryzen 5 5500U with Radeon Graphics',
    ramMb: 8192,
    ramFreeMb: 1450,
    bios: 'ASUS X1500EA.312',
    installed: '22/02/2044, 15:31:10',
    boot: '02/12/2045, 06:55:02',
    uptimeDays: 0,
    domain: 'WORKGROUP',
    owner: 'Bar Ritorno',
    hotfixes: ['KB5048667'],
    adapters: [lan('192.168.0', 15)],
    disk: { totalGb: 476, freeGb: 190, label: 'Windows', serial: '1BB0-7E3C' },
    startup: [
      ...STARTUP_BASE,
      { Name: 'GameLauncher', Publisher: 'Arcadia Games', Status: 'Abilitato', Impact: 'Alto' },
      { Name: 'PrintBridge', Publisher: 'PrintBridge Srl', Status: 'Abilitato', Impact: 'Medio' },
      { Name: 'Assistente stampante', Publisher: 'Epson', Status: 'Disabilitato', Impact: 'Basso' },
    ],
  },
  processes: [
    ...baseProcesses(),
    { Name: 'PrintBridge', Id: 5120, CPU: 4310.2, WS: 640, Path: 'C:\\Program Files\\PrintBridge\\PrintBridge.exe', Parent: 'explorer', CommandLine: '"C:\\Program Files\\PrintBridge\\PrintBridge.exe" --tray', Company: 'PrintBridge Srl', Load: 96.3, Hung: true },
    { Name: 'GameLauncher', Id: 7310, CPU: 120.8, WS: 380, Path: 'C:\\Program Files (x86)\\Arcadia\\GameLauncher.exe', Parent: 'explorer', CommandLine: 'GameLauncher.exe --silent', Company: 'Arcadia Games', Load: 1.4 },
    { Name: 'CassaFacile', Id: 4012, CPU: 95.1, WS: 210, Path: 'C:\\Program Files\\CassaFacile\\CassaFacile.exe', Parent: 'explorer', CommandLine: 'CassaFacile.exe', Company: 'CassaFacile Srl', Load: 0.6 },
  ],
}));

// ---------------------------------------------------------------- controlli

const cmd = (name: string, test?: (args: string[]) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `win:${name}` && ev.ok && (!test || test(ev.args));
const opened = (key: string) => cmd('open', (a) => a[0] === key);
const pcOf = (sh: Shell) => sh.system as WinSystem | null;

export const CHW1: Chapter = {
  id: 'chW1',
  code: 'W1',
  title: 'Il banco del tecnico',
  subtitle: 'Il primo giorno all\'help desk: conoscere Windows prima di ripararlo',
  missions: [
    // ================================================================== W1.1
    {
      id: 'chW1-m1',
      title: 'Il primo giorno',
      tagline: 'L\'Officina Lumen, il banco, e la prima domanda di ogni ticket: che Windows è?',
      xp: 60,
      pc: 'BANCO-01',
      console: 'cmd',
      steps: [
        studyLesson(0),
        {
          kind: 'lesson',
          title: 'Benvenuto all\'Officina Lumen',
          body: `@teo: Io sono Teo. Questa è l'**Officina Lumen**: aggiustiamo i computer di chi non può permettersi di restare fermo. Il bar sotto casa, la merceria, lo studio del geometra, la farmacia. Per loro un PC che non va è una giornata di lavoro persa.

@teo: Il nostro mestiere si chiama **supporto tecnico**, o **help desk**. Funziona a livelli, come un pronto soccorso:
- **primo livello**: risponde a tutte le chiamate, risolve i problemi comuni (password, stampante, programma bloccato) e annota tutto
- **secondo livello**: i casi più difficili, che chiedono più tempo e più permessi
- **terzo livello**: gli specialisti, o il produttore del programma

@teo: Tu parti dal primo livello, come tutti. Ogni richiesta diventa un **ticket**: una scheda con chi chiama, che problema ha, cosa hai fatto e come è finita. Il ticket serve al collega del turno dopo, al cliente che chiede "a che punto siamo?", e a te tra un mese quando lo stesso problema torna.

@ilse: Io sono Ilse, mi occupo dei server e delle reti dei clienti più grandi. Un consiglio: il ticket scrivilo **mentre** lavori, non dopo. Dopo te ne dimentichi metà.

@teo: Quasi sempre lavoriamo in **assistenza remota**: il cliente ci dà il permesso, e noi vediamo e usiamo il suo PC da qui. Nel gioco la console sotto è già aperta sul PC del cliente. Oggi però è il PC del nostro banco, **BANCO-01**: qui si prova senza paura di rompere niente.`,
        },
        {
          kind: 'lesson',
          title: 'Che Windows è?',
          body: `@teo: La prima domanda di quasi ogni ticket è: **che Windows è?** Sembra pignoleria, ma la risposta cambia tutto. Una soluzione trovata in rete può valere solo per un'edizione, o solo per una versione.

@teo: Windows si distingue in tre modi:
- **edizione**: Home per le case, Pro per i professionisti e le piccole aziende, Enterprise ed Education per le organizzazioni grandi. Pro ha cose che Home non ha: la cifratura BitLocker completa, l'ingresso in un dominio aziendale, alcuni strumenti di amministrazione
- **versione**: un nome come 23H2 o 24H2, cioè anno e semestre di uscita (24H2 = 2024, secondo semestre). Ogni versione riceve aggiornamenti per un tempo limitato
- **build**: un numero preciso, come 26100.2605. La prima parte dice la famiglia, la seconda quanti aggiornamenti sono installati

@teo: Il modo più veloce per saperlo è la finestra **Informazioni su Windows**. Sul PC vero premi **Win+R** (il tasto con il logo di Windows più la R): si apre la finestra Esegui. Scrivi \`winver\` e premi Invio.

@teo: Nel gioco le finestre di Windows non ci sono: quello che su un PC vero si scrive in Win+R, qui lo scrivi nella console. La "finestra" compare come testo, con il suo titolo e quello che contiene.`,
        },
        {
          kind: 'task',
          title: 'La finestra delle informazioni',
          body: `Apri la finestra Informazioni su Windows del PC del banco.`,
          objective: 'Apri Informazioni su Windows.',
          hints: ['Il nome è "win" più "ver", cioè versione.', 'winver'],
          check: opened('winver'),
          success: `Edizione, versione e build in tre righe. In fondo c'è anche a chi è "concesso in licenza" Windows: utile per capire se il PC è dell'azienda o di qualcuno che l'ha portato da casa.`,
        },
        {
          kind: 'task',
          title: 'L\'edizione',
          body: `Che **edizione** di Windows ha BANCO-01? Inviala con \`flag\`, per esempio \`flag Home\`.`,
          objective: 'Invia l\'edizione di Windows.',
          hints: ['È scritta nella prima riga della finestra, dopo "Windows 11".', 'flag Pro'],
          answer: ['pro', 'windows 11 pro', '11 pro'],
          success: `**Pro**. Vuol dire che su questo PC ci sono gli strumenti di amministrazione completi: li usiamo nella prossima lezione. Sul portatile di un cliente con Home, alcuni non li troverai.`,
        },
        {
          kind: 'quiz',
          title: 'Edizioni',
          question: 'Un cliente chiede di aggiungere il suo PC al dominio aziendale del nuovo ufficio. winver dice "Windows 11 Home". Cosa gli dici?',
          options: ['Che con Home non si può entrare in un dominio: serve passare a Pro', 'Che basta aggiornare Windows all\'ultima versione', 'Che il dominio funziona con tutte le edizioni', 'Che deve reinstallare Windows da capo con la stessa edizione'],
          correct: 0,
          explain: `Le edizioni Home non possono entrare in un dominio Active Directory. Si passa a Pro con un aggiornamento della licenza, senza reinstallare. La versione (23H2, 24H2) non c'entra: conta l'edizione.`,
        },
        {
          kind: 'lesson',
          title: 'Le console di amministrazione',
          body: `@teo: Windows ha due "pannelli" per le impostazioni, e il tecnico li conosce tutti e due:
- **Impostazioni**, l'app moderna (scorciatoia **Win+I**, o \`ms-settings:\` da Win+R): rete, account, aggiornamenti, app
- il **Pannello di controllo**, quello classico (\`control\` da Win+R): alcune opzioni vivono ancora solo lì

@teo: Poi ci sono gli strumenti veri del mestiere: le **console di amministrazione**. Sono file con estensione **.msc** che si aprono da Win+R scrivendone il nome. Le più usate:
- \`compmgmt.msc\` **Gestione computer**: le contiene quasi tutte in una finestra sola
- \`devmgmt.msc\` **Gestione dispositivi**: l'hardware e i driver. Un triangolo giallo vuol dire che qualcosa non va
- \`eventvwr.msc\` **Visualizzatore eventi**: il diario di Windows, con errori e avvisi
- \`services.msc\` **Servizi**: i programmi che girano in sottofondo, senza finestra
- \`diskmgmt.msc\` **Gestione disco**: dischi e partizioni
- \`lusrmgr.msc\` **Utenti e gruppi locali**: gli account del PC. Non c'è nelle edizioni Home

@teo: Non serve impararle a memoria oggi. Serve sapere che esistono e dove stanno. C'è anche una scorciatoia: **Win+X** (o il tasto destro sul pulsante Start) apre un menu con quasi tutte.

!! Nel gioco, le console si aprono scrivendone il nome nel prompt, come in Win+R.`,
        },
        {
          kind: 'task',
          title: 'La cassetta degli attrezzi',
          body: `Apri **Gestione computer** e guarda cosa contiene.`,
          objective: 'Apri Gestione computer.',
          hints: ['È la console .msc che contiene quasi tutte le altre: "comp" per computer, "mgmt" per management.', 'compmgmt.msc'],
          check: opened('compmgmt.msc'),
          success: `Utilità di pianificazione, Visualizzatore eventi, Cartelle condivise, Utenti e gruppi locali, Gestione dispositivi, Gestione disco, Servizi. Se ti ricordi un solo nome, ricorda questo: da qui arrivi a tutto il resto.`,
        },
        {
          kind: 'task',
          title: 'Gli account del PC',
          body: `Apri la console **Utenti e gruppi locali** e guarda quali account esistono su BANCO-01.`,
          objective: 'Apri Utenti e gruppi locali.',
          hints: ['"lusr" sta per local users, "mgr" per manager.', 'lusrmgr.msc'],
          check: opened('lusrmgr.msc'),
          success: `Tre account: **Administrator** e **Guest** hanno la freccia in giù, cioè sono disattivati, come deve essere. **tecnico** è l'account con cui lavori. Un Guest attivo su un PC di lavoro sarebbe una porta aperta: lo vedremo nel capitolo sugli utenti.`,
        },
        {
          kind: 'quiz',
          title: 'Quale console?',
          question: 'La stampante del cliente non stampa più e in una console c\'è un triangolo giallo accanto al suo nome. Quale console stai guardando?',
          options: ['Gestione dispositivi (devmgmt.msc)', 'Gestione disco (diskmgmt.msc)', 'Utenti e gruppi locali (lusrmgr.msc)', 'Informazioni su Windows (winver)'],
          correct: 0,
          explain: `Il triangolo giallo è il segnale di Gestione dispositivi: l'hardware c'è, ma il driver ha un problema. Spesso si risolve aggiornando o reinstallando il driver.`,
        },
        {
          kind: 'lesson',
          title: 'Prima regola: chiedere e annotare',
          body: `@teo: Un'ultima cosa, la più importante del primo giorno. Il PC del cliente **non è tuo**. Ci sono dentro le sue foto, la sua posta, i conti del negozio. Per questo:
- **chiedi il permesso** prima di collegarti, e scrivi nel ticket che l'hai avuto
- **spiega cosa fai**, con parole semplici: "chiudo il programma bloccato", non "termino il processo con PID 5120"
- **non aprire quello che non serve**: per sistemare la stampante non si leggono le email
- **annota** ogni cosa che cambi, così si può tornare indietro

@teo: Sul banco c'è un file con la nostra lista per il primo contatto. Leggila, prima o poi: \`type Documents\\checklist.txt\`.

@ilse: E non usare il gergo con i clienti. "Il DNS non risolve" a te dice tutto, a loro niente. "Il computer non trova l'indirizzo dei siti" è la stessa cosa, detta in italiano.`,
        },
        {
          kind: 'quiz',
          title: 'Professionalità',
          question: 'Sei collegato in assistenza remota per un problema alla stampante. Sul desktop del cliente vedi un file "stipendi dipendenti". Cosa fai?',
          options: ['Niente: non c\'entra con il problema e non lo apri', 'Lo apri per controllare che non sia un virus', 'Lo copi in una cartella più sicura', 'Chiedi al cliente perché tiene gli stipendi sul desktop'],
          correct: 0,
          explain: `Si tocca solo quello che serve al problema. I dati del cliente sono riservati: aprirli senza motivo è una violazione della sua fiducia, e spesso anche della legge sulla privacy.`,
        },
      ],
      recap: [
        ['help desk', 'Il supporto tecnico, a livelli: il primo risolve i problemi comuni, il secondo i casi difficili, il terzo gli specialisti'],
        ['ticket', 'La scheda di una richiesta: chi, cosa, cosa hai fatto, come è finita'],
        ['winver', 'Edizione (Home, Pro...), versione (24H2) e build di Windows'],
        ['Home e Pro', 'Pro ha BitLocker completo, il dominio, gpedit e lusrmgr; Home no'],
        ['Win+R', 'La finestra Esegui: si scrive il nome di un programma o di una console'],
        ['compmgmt.msc', 'Gestione computer: eventi, utenti locali, dispositivi, dischi, servizi in una finestra'],
        ['devmgmt.msc', 'Gestione dispositivi: hardware e driver, il triangolo giallo segnala un problema'],
        ['lusrmgr.msc', 'Utenti e gruppi locali (non nelle edizioni Home)'],
      ],
    },
    // ================================================================== W1.2
    {
      id: 'chW1-m2',
      title: 'Il prompt dei comandi',
      tagline: 'Gilda Ferri ha perso il contratto d\'affitto. È sul PC, da qualche parte.',
      xp: 70,
      pc: 'PC-FERRI',
      console: 'cmd',
      steps: [
        {
          kind: 'lesson',
          title: 'Perché il prompt, se c\'è il mouse?',
          body: `@teo: Primo cliente vero: **Gilda Ferri**, la merceria in via dei Telai. Al telefono è disperata: domani scade il termine per la disdetta dell'affitto e non trova più il contratto. "L'avevo salvato sul computer, ma non so dove."

@teo: Potremmo cercarlo con Esplora file, cliccando cartella per cartella. Ma il tecnico usa spesso il **prompt dei comandi**, per tre motivi:
- è **più veloce**: un comando mostra tutte le cartelle in una volta
- funziona anche quando il collegamento è lento e le finestre arrivano a scatti
- quello che scrivi **resta scritto**: puoi copiarlo nel ticket, ripeterlo uguale su un altro PC, metterlo in uno script

@teo: Il prompt dei comandi si chiama **cmd**. Sul PC vero lo apri con Win+R e \`cmd\`, oppure cercando "Prompt dei comandi" nel menu Start. Nel capitolo prossimo conosceremo il suo fratello più moderno, **PowerShell**. Il prompt classico però lo trovi ovunque, e i suoi comandi funzionano anche dentro PowerShell.`,
        },
        {
          kind: 'lesson',
          title: 'Com\'è fatto un percorso di Windows',
          body: `@teo: Guarda la riga in fondo alla console: \`C:\\Users\\gilda>\`. È il **prompt**, e ti dice dove sei.
- **C:** è l'**unità**, cioè il disco. Su Windows ogni disco ha una lettera: C: è quasi sempre quello del sistema, D: o E: una chiavetta o un secondo disco
- le cartelle sono separate dalla barra rovesciata **\\** (su Linux era la barra normale /)
- \`C:\\Users\\gilda\` è la **cartella personale** di Gilda: dentro ci sono Desktop, Documents, Downloads, Pictures

@teo: Due cose che spiazzano chi arriva da Linux:
- **maiuscole e minuscole non contano**: \`documents\`, \`Documents\` e \`DOCUMENTS\` sono la stessa cartella
- Esplora file mostra "Documenti" e "Immagini", ma sul disco le cartelle si chiamano **Documents** e **Pictures**. Il nome italiano è solo un'etichetta: nel prompt usi quello inglese

@teo: Il primo comando è \`dir\`: mostra il contenuto della cartella in cui sei. Accanto alle cartelle c'è la scritta **<DIR>**, accanto ai file la dimensione in byte. In fondo dice quanti file e cartelle ha contato, e quanto spazio resta sul disco.`,
        },
        {
          kind: 'task',
          title: 'Cosa c\'è qui',
          body: `Guarda il contenuto della cartella personale di Gilda.`,
          objective: 'Elenca il contenuto della cartella in cui sei.',
          hints: ['Il comando di Windows è l\'abbreviazione di "directory".', 'dir'],
          check: cmd('dir'),
          success: `Le cartelle di sempre: Desktop, Documents, Downloads, Pictures, Music, Videos. Più AppData, che di solito è nascosta e contiene le impostazioni dei programmi. Un contratto si salva quasi sempre in Documents o sul Desktop.`,
        },
        {
          kind: 'lesson',
          title: 'Spostarsi tra le cartelle',
          body: `@teo: Per entrare in una cartella si usa \`cd\`, come su Linux: \`cd Documents\` entra nei Documenti. Il prompt cambia e ti dice dove sei arrivato.
- \`cd ..\` sale di un livello, alla cartella che contiene quella in cui sei
- \`cd \\\` torna alla radice del disco, \`C:\\\`
- \`cd\` da solo, senza niente dopo, ti dice in che cartella sei

@teo: Il tasto **Tab** completa i nomi anche qui: scrivi \`cd Doc\` e premi Tab.

@teo: Quando non sai dove cercare, aprire le cartelle una a una è lento. \`tree\` disegna l'albero delle cartelle sotto quella in cui sei. Con \`/f\` mostra anche i **file**. Su Windows le opzioni cominciano con la barra **/**, non con il trattino come su Linux.`,
        },
        {
          kind: 'task',
          title: 'Nei Documenti',
          body: `Entra nella cartella dei documenti di Gilda.`,
          objective: 'Entra in Documents.',
          hints: ['cd seguito dal nome della cartella, quello inglese.', 'cd Documents'],
          state: (sh) => /\/Users\/gilda\/Documents$/i.test(sh.cwd) && !!pcOf(sh),
          success: `Il prompt ora dice \`C:\\Users\\gilda\\Documents>\`. Sei dove Esplora file direbbe "Documenti".`,
        },
        {
          kind: 'task',
          title: 'L\'albero',
          body: `Disegna l'albero di tutto quello che c'è nei Documenti, **file compresi**, e cerca il contratto.`,
          objective: 'Mostra l\'albero dei Documenti con i file.',
          hints: ['tree mostra le cartelle; serve l\'opzione per i file.', 'tree /f'],
          check: cmd('tree', (a) => a.some((x) => /^\/f$/i.test(x))),
          success: `Eccolo: \`Contratto affitto.txt\`, nella cartella **Negozio**. Gilda l'aveva salvato in una sottocartella e poi se n'era dimenticata. Succede in metà dei ticket "ho perso un file".`,
        },
        {
          kind: 'lesson',
          title: 'Leggere e copiare',
          body: `@teo: Per leggere un file di testo si usa \`type\`, l'equivalente di \`cat\` su Linux: stampa il contenuto a schermo. Funziona sui file di testo (.txt, .csv, .log). Su un documento Word o una foto vedresti solo simboli senza senso: non sono rotti, non sono testo.

@teo: Attenzione agli **spazi**. "Contratto affitto.txt" sono due parole. Se scrivi \`type Negozio\\Contratto affitto.txt\`, il prompt cerca un file "Contratto" e poi un file "affitto.txt". Il percorso con gli spazi va **tra virgolette**:

\`\`\`
type "Negozio\\Contratto affitto.txt"
\`\`\`

@teo: Per copiare si usa \`copy origine destinazione\`. Se la destinazione è una cartella, il file ci finisce dentro con lo stesso nome. L'originale resta dov'era: è la differenza con \`move\`, che invece lo sposta.

@teo: Per non sbagliare cartella, puoi scrivere la destinazione per intero: \`C:\\Users\\gilda\\Desktop\`. Un percorso che parte da \`C:\\\` si chiama **assoluto** e funziona da qualunque cartella tu sia.`,
        },
        {
          kind: 'task',
          title: 'Il contratto',
          body: `Leggi il contratto d'affitto e trova la **scadenza**: è quella che preoccupa Gilda. Inviala con \`flag\` (basta il giorno e il mese, per esempio \`flag 15 marzo\`).`,
          objective: 'Leggi il contratto e invia la scadenza.',
          hints: ['type, con il percorso tra virgolette perché contiene uno spazio.', 'type "Negozio\\Contratto affitto.txt" poi flag 31 gennaio'],
          answer: ['31 gennaio', '31 gennaio 2046', '31/01/2046', '31/01'],
          success: `Scadenza il **31 gennaio 2046**, disdetta con sei mesi di preavviso. Gilda è in tempo, per un pelo. Nota che non hai letto le fatture né le ricette: solo il file che serviva.`,
        },
        {
          kind: 'task',
          title: 'Sul Desktop',
          body: `Gilda vuole trovare il contratto **sul Desktop**, senza toglierlo dalla cartella Negozio. Fanne una copia.`,
          objective: 'Copia il contratto sul Desktop di Gilda.',
          hints: ['copy, con l\'origine tra virgolette e la destinazione C:\\Users\\gilda\\Desktop.', 'copy "Negozio\\Contratto affitto.txt" C:\\Users\\gilda\\Desktop'],
          state: (sh) => !!pcOf(sh)?.fs.get('/Users/gilda/Desktop/Contratto affitto.txt') && !!pcOf(sh)?.fs.get('/Users/gilda/Documents/Negozio/Contratto affitto.txt'),
          success: `"1 file copiati." Ora il contratto è in due posti: sul Desktop, comodo per Gilda, e in Negozio, dove sta in ordine. Nel ticket scrivi: "Trovato il file in Documenti\\Negozio, copiato sul Desktop su richiesta della cliente".`,
        },
        {
          kind: 'quiz',
          title: 'Gli spazi',
          question: 'Scrivi `type Fatture novembre.txt` e Windows risponde "Impossibile trovare il file specificato". Il file esiste. Perché?',
          options: ['Il nome ha uno spazio e va tra virgolette', 'type funziona solo con i file .log', 'Bisogna scrivere TYPE in maiuscolo', 'Il file è troppo grande per essere letto'],
          correct: 0,
          explain: `Senza virgolette il prompt divide il nome allo spazio e cerca un file chiamato "Fatture". Con \`type "Fatture novembre.txt"\` legge il nome intero. Le maiuscole su Windows non contano.`,
        },
        {
          kind: 'quiz',
          title: 'Documenti o Documents?',
          question: 'In Esplora file l\'utente vede la cartella "Immagini". Nel prompt, come la raggiungi dalla sua cartella personale?',
          options: ['cd Pictures', 'cd Immagini', 'cd /Immagini', 'cd ..\\Immagini'],
          correct: 0,
          explain: `Sul disco le cartelle personali hanno il nome inglese (Pictures, Documents, Downloads, Desktop). "Immagini" è solo l'etichetta che Esplora file mostra in italiano.`,
        },
      ],
      recap: [
        ['cmd', 'Il prompt dei comandi classico di Windows'],
        ['C:\\Users\\nome', 'La cartella personale: Desktop, Documents, Downloads, Pictures'],
        ['dir', 'Elenca file e cartelle (<DIR> = cartella); /a anche i nascosti'],
        ['cd cartella · cd .. · cd \\', 'Entra, sale di un livello, torna alla radice del disco'],
        ['tree /f', 'L\'albero delle cartelle con i file: per trovare un file "salvato da qualche parte"'],
        ['type file', 'Mostra il contenuto di un file di testo'],
        ['copy origine destinazione', 'Copia un file; l\'originale resta dov\'è'],
        ['"tra virgolette"', 'I percorsi con gli spazi vanno sempre tra virgolette'],
      ],
    },
    // ================================================================== W1.3
    {
      id: 'chW1-m3',
      title: 'Chi è questo PC?',
      tagline: 'Lo studio Riva dice che "il computer va a rilento da giorni". Prima di tutto, la scheda del PC.',
      xp: 70,
      pc: 'PC-RIVA',
      console: 'cmd',
      steps: [
        {
          kind: 'lesson',
          title: 'La scheda del PC',
          body: `@teo: Lo **studio del geometra Riva** chiama: il computer è lento da qualche giorno, i disegni si aprono a fatica. Prima di cercare il colpevole, si compila la **scheda del PC**. Nel ticket vanno scritti:
- il **nome** del computer, perché in un ufficio ce ne sono tanti e bisogna sapere quale
- l'**utente** collegato
- **edizione e build** di Windows
- **modello**, **processore** e **memoria**: dicono se il PC regge il lavoro che gli si chiede

@teo: Quattro comandi bastano:
- \`hostname\` il nome del PC
- \`whoami\` chi è collegato, nella forma **PC\\utente**. In azienda diventa DOMINIO\\utente
- \`ver\` la versione in una riga
- \`systeminfo\` tutto il resto, in un colpo solo

@teo: Un trucco su \`ver\`: anche Windows 11 si presenta come "10.0", per motivi storici. A distinguerli è la **build**. 19045 è Windows 10, da 22000 in su è Windows 11.`,
        },
        {
          kind: 'task',
          title: 'Chi sei',
          body: `Controlla con che utente sei collegato.`,
          objective: 'Mostra l\'utente collegato.',
          hints: ['Il comando è una domanda in inglese: "chi sono io?"', 'whoami'],
          check: cmd('whoami'),
          success: `\`pc-riva\\mriva\`: il PC si chiama PC-RIVA e l'utente è mriva. La forma "computer\\utente" dice che l'account è **locale**, cioè esiste solo su questo PC.`,
        },
        {
          kind: 'task',
          title: 'Windows 10 o 11?',
          body: `Guarda la versione di Windows di PC-RIVA. È Windows **10** o **11**? Invia il numero con \`flag\`.`,
          objective: 'Invia 10 o 11.',
          hints: ['ver mostra la build: 19045 o un numero da 22000 in su?', 'ver poi flag 10'],
          answer: ['10', 'windows 10'],
          success: `Build **19045**: è **Windows 10**, l'ultima versione, 22H2. E qui c'è un problema serio per lo studio: te lo spiego nella prossima lezione.`,
        },
        {
          kind: 'task',
          title: 'La memoria',
          body: `Apri la scheda completa del PC. Quanta **memoria fisica totale** ha, in MB come la scrive Windows? Inviala con \`flag\`.`,
          objective: 'Invia la memoria fisica totale.',
          hints: ['systeminfo, riga "Memoria fisica totale".', 'systeminfo poi flag 8.192'],
          answer: ['8.192', '8192', '8.192 mb', '8 gb', '8gb'],
          success: `**8.192 MB**, cioè 8 GB. Ma guarda la riga sotto: ne restano liberi solo **812**. E guarda il "Tempo di avvio sistema": **10 novembre**. Il PC è acceso da più di tre settimane.`,
        },
        {
          kind: 'lesson',
          title: 'Tre settimane senza riavviare',
          body: `@teo: Un PC acceso da settimane accumula sporcizia in memoria. Alcuni programmi, a ogni operazione, prendono un po' di memoria e non la restituiscono più: si chiama **perdita di memoria** (*memory leak*). Dopo giorni la memoria libera finisce, Windows comincia a usare il disco al suo posto, e tutto rallenta.

@teo: La cura più semplice è la più vecchia: **riavviare**. Ma attenzione a una trappola. Con l'**avvio rapido**, attivo di serie, "Arresta il sistema" non spegne davvero: salva lo stato del sistema su disco e lo ricarica all'accensione. Molti utenti spengono ogni sera e il PC, per Windows, non si è mai riavviato. Solo **Riavvia** riparte da zero.

@teo: Dal prompt si riavvia con:

\`\`\`
shutdown /r /t 0
\`\`\`

\`/r\` vuol dire riavvia, \`/t 0\` subito, senza il minuto di attesa. Prima però si avvisa l'utente: perde tutto quello che non ha salvato. In assistenza remota la console si chiude e, dopo un minuto, ti ricolleghi.

@teo: Prima di riavviare, annota l'**indirizzo** del PC: ti serve per ricollegarti e va nel ticket. Lo mostra \`ipconfig\`, alla riga "Indirizzo IPv4". La rete la vedremo bene in un capitolo tutto suo.`,
        },
        {
          kind: 'task',
          title: 'L\'indirizzo',
          body: `Trova l'**indirizzo IPv4** di PC-RIVA e invialo con \`flag\`.`,
          objective: 'Invia l\'indirizzo IPv4.',
          hints: ['Il comando di Windows per la configurazione di rete.', 'ipconfig poi flag 192.168.10.37'],
          answer: ['192.168.10.37'],
          success: `**192.168.10.37**. Lo scrivi nel ticket: se dopo il riavvio il collegamento non riparte, sai già dove cercare il PC.`,
        },
        {
          kind: 'task',
          title: 'Riavvio vero',
          body: `Il signor Riva ha salvato tutto e ti dà il via. **Riavvia** il PC subito.`,
          objective: 'Riavvia PC-RIVA subito.',
          hints: ['shutdown con l\'opzione per riavviare e un\'attesa di zero secondi.', 'shutdown /r /t 0'],
          check: cmd('shutdown', (a) => a.some((x) => /^[/-]r$/i.test(x))),
          success: `Riavviato. Se rilanci \`systeminfo\`, il tempo di avvio è "oggi" e la memoria libera è tornata sopra i 5 GB. Il CAD si apre veloce. Nel ticket: "PC acceso da 23 giorni, memoria libera 812 MB su 8 GB. Riavviato, problema risolto. Consigliato riavviare almeno una volta a settimana."`,
        },
        {
          kind: 'lesson',
          title: 'Il problema vero dello studio Riva',
          body: `@teo: Ora il problema serio. PC-RIVA ha **Windows 10**. Microsoft ha smesso di supportarlo: dopo la **fine del supporto** non arrivano più aggiornamenti di sicurezza. Ogni falla scoperta da quel giorno resta aperta per sempre.

@teo: Per un'azienda le strade sono tre:
- **aggiornare a Windows 11**, se il PC ha i requisiti (processore recente, il chip di sicurezza TPM 2.0, avvio protetto)
- **cambiare il PC**, se i requisiti non ci sono
- pagare gli **aggiornamenti di sicurezza estesi**, per un tempo limitato, mentre si organizza il passaggio

@teo: Il nostro compito non è decidere al posto del cliente. È **spiegarglielo** chiaramente e scriverlo nel ticket: "PC con Windows 10, fuori supporto. Consigliato il passaggio a Windows 11, da verificare i requisiti." Se domani lo studio viene colpito da un virus, quella riga dice che l'avevamo avvisato.

?? Nel mondo reale Windows 10 ha smesso di ricevere aggiornamenti gratuiti il **14 ottobre 2025**. Gli aggiornamenti di sicurezza estesi (ESU) si comprano anno per anno, per un massimo di tre anni nelle aziende.`,
        },
        {
          kind: 'quiz',
          title: 'Arresta o riavvia?',
          question: 'Un utente giura che spegne il PC ogni sera. systeminfo però dice che l\'ultimo avvio è di tre settimane fa. Come si spiega?',
          options: ['Con l\'avvio rapido, "Arresta" non riavvia davvero Windows: solo "Riavvia" riparte da zero', 'systeminfo sbaglia sempre la data', 'L\'utente mente, il PC non si può spegnere senza riavviarlo', 'L\'orologio del BIOS è indietro di tre settimane'],
          correct: 0,
          explain: `L'avvio rapido salva lo stato del sistema allo spegnimento e lo ricarica all'accensione: per Windows è come una lunga pausa, non un riavvio. Per ripartire puliti serve "Riavvia" o \`shutdown /r\`.`,
        },
        {
          kind: 'quiz',
          title: 'Fine del supporto',
          question: 'Cosa vuol dire, in pratica, che una versione di Windows è "fuori supporto"?',
          options: ['Non riceve più aggiornamenti di sicurezza: le falle nuove restano aperte', 'Smette di accendersi alla data di scadenza', 'Non si può più usare per navigare in Internet', 'Microsoft la cancella dai PC con un aggiornamento'],
          correct: 0,
          explain: `Il sistema continua a funzionare, ma senza correzioni. Ogni vulnerabilità scoperta dopo quella data resta sfruttabile: per questo un PC fuori supporto in un'azienda è un rischio da segnalare nel ticket.`,
        },
      ],
      recap: [
        ['hostname · whoami', 'Il nome del PC e l\'utente collegato (PC\\utente)'],
        ['ver', 'La versione in una riga: build 19045 = Windows 10, da 22000 = Windows 11'],
        ['systeminfo', 'Scheda completa: edizione, modello, memoria totale e libera, ultimo avvio, aggiornamenti'],
        ['ipconfig', 'L\'indirizzo IPv4 del PC, la maschera e il gateway'],
        ['shutdown /r /t 0', 'Riavvia subito (avvisando prima l\'utente)'],
        ['avvio rapido', '"Arresta" non riavvia davvero: solo "Riavvia" azzera la memoria'],
        ['memory leak', 'Un programma che prende memoria e non la restituisce: dopo giorni tutto rallenta'],
        ['fine del supporto', 'Niente più aggiornamenti di sicurezza: un rischio da scrivere nel ticket'],
      ],
    },
    // ================================================================== W1.4
    {
      id: 'chW1-m4',
      title: 'Il PC è lento',
      tagline: 'La cassa del Bar Ritorno si blocca all\'ora di punta. Il colpevole ha un nome e un numero.',
      xp: 80,
      pc: 'PC-BAR',
      console: 'cmd',
      steps: [
        {
          kind: 'lesson',
          title: 'Gestione attività',
          body: `@teo: Ore otto, **Bar Ritorno**. La cassa è lentissima, gli scontrini escono dopo un minuto, la coda arriva alla porta. "Il computer è impallato." Quasi mai è il computer: quasi sempre è **un programma**.

@teo: Lo strumento per trovarlo è **Gestione attività**. Sul PC vero si apre con **Ctrl+Maiusc+Esc**, che funziona anche quando tutto il resto sembra fermo; da Win+R è \`taskmgr\`. Ha due schede che ci interessano:
- **Processi**: ogni programma in esecuzione, con quanta **CPU** (il processore) e quanta **memoria** usa in questo momento
- **Avvio**: i programmi che partono da soli all'accensione, con il loro **impatto** sui tempi di avvio

@teo: Un processo è un programma in esecuzione. Come si legge la scheda Processi:
- un clic sull'intestazione **CPU** mette in cima il più affamato
- un programma che lavora davvero usa molta CPU per pochi secondi, poi si calma
- uno fermo al **90%** per minuti di solito è **bloccato**: gira a vuoto e rallenta tutto il resto

!! Nel gioco Gestione attività mostra già i processi ordinati per CPU, dal più affamato.`,
        },
        {
          kind: 'task',
          title: 'Chi si mangia la CPU',
          body: `Apri Gestione attività sulla cassa del bar. Quale processo sta usando quasi tutta la CPU? Invia il suo nome con \`flag\` (per esempio \`flag programma.exe\`).`,
          objective: 'Invia il nome del processo che usa più CPU.',
          hints: ['Gestione attività: il primo della lista è quello che usa più CPU.', 'taskmgr poi flag PrintBridge.exe'],
          answer: ['printbridge.exe', 'printbridge'],
          success: `**PrintBridge.exe** al 96%. È il programma che manda gli scontrini alla stampante: si è piantato e trascina con sé tutta la cassa. Ora va chiuso, e serve il suo numero.`,
        },
        {
          kind: 'lesson',
          title: 'tasklist e taskkill',
          body: `@teo: In assistenza remota, Gestione attività a volte non basta: la finestra è lenta, o il collegamento è solo testo. Dal prompt ci sono due comandi gemelli:
- \`tasklist\` elenca i processi con il **PID** e la memoria. Il PID (*process identifier*) è il numero che Windows dà a ogni processo
- \`taskkill\` chiude un processo, indicato per numero (\`/PID 1234\`) o per nome (\`/IM programma.exe\`)

@teo: Perché il PID, se c'è il nome? Perché più processi possono avere lo **stesso nome**: \`svchost.exe\` ne ha decine. Con \`/IM\` li chiudi tutti; con \`/PID\` solo quello giusto.

@teo: \`taskkill\` da solo chiede al programma di chiudersi, come cliccare la X della finestra. Un programma **bloccato** però non risponde, e la richiesta cade nel vuoto. Allora si aggiunge \`/F\`, che vuol dire **forzato**: Windows lo chiude senza chiedere.

!! Chiudere a forza fa perdere quello che non era salvato. Prima si chiede all'utente. Qui il barista ha già chiuso lo scontrino in corso.

@teo: E una regola: i processi di sistema (\`csrss\`, \`lsass\`, \`wininit\`, \`services\`...) non si toccano. Windows nega l'accesso, e se ci riuscissi il PC si spegnerebbe di colpo.`,
        },
        {
          kind: 'task',
          title: 'Il numero',
          body: `Elenca i processi dal prompt e trova il **PID** di PrintBridge. Invialo con \`flag\`.`,
          objective: 'Invia il PID di PrintBridge.',
          hints: ['tasklist; il PID è la seconda colonna.', 'tasklist poi flag 5120'],
          answer: ['5120'],
          success: `**5120**. Con questo numero chiudi solo lui, senza toccare la cassa né il resto.`,
        },
        {
          kind: 'task',
          title: 'Chiudilo',
          body: `Chiudi PrintBridge con \`taskkill\` e il suo PID. Prova prima **senza** chiusura forzata, e leggi cosa risponde Windows.`,
          objective: 'Chiudi il processo 5120.',
          hints: ['taskkill /PID 5120; se Windows dice che non risponde, aggiungi l\'opzione per forzare.', 'taskkill /PID 5120 /F'],
          check: (ev) => ev.type === 'command' && ev.name === 'win:killed' && ev.args[0] === 'PrintBridge',
          success: `Senza \`/F\` Windows ha risposto che il processo **non risponde**: la richiesta educata non arriva a un programma piantato. Con \`/F\` è chiuso. La CPU scende, gli scontrini ripartono. Il programma si riavvia da solo alla prossima accensione: se si pianta ancora, va aggiornato o reinstallato.`,
        },
        {
          kind: 'lesson',
          title: 'Quello che parte da solo',
          body: `@teo: Il barista dice anche che ogni mattina la cassa ci mette **cinque minuti** ad accendersi. Questo è un altro problema, e si guarda nella scheda **Avvio** di Gestione attività.

@teo: Ogni programma che "parte con Windows" allunga l'avvio e occupa memoria tutto il giorno. Per ognuno la scheda mostra:
- lo **stato**: Abilitato o Disabilitato
- l'**impatto** sull'avvio: Alto, Medio, Basso

@teo: Come si decide cosa togliere:
- si **tiene** quello che serve al lavoro e alla sicurezza: l'antivirus, il programma della cassa, i driver
- si **disabilita** quello che non c'entra con il lavoro, soprattutto se ha impatto alto
- nel dubbio si cerca il nome e si chiede all'utente

@teo: Disabilitare non vuol dire disinstallare: il programma resta, solo che non parte da solo. Sul PC vero basta un clic destro sulla riga e "Disabilita".

@ilse: E se trovi all'avvio un nome che non conosci, con un editore sconosciuto e un percorso strano, non disabilitarlo e basta: segnalalo. A volte è così che si nasconde un programma malevolo.`,
        },
        {
          kind: 'task',
          title: 'L\'intruso all\'avvio',
          body: `Riapri Gestione attività e guarda la scheda Avvio. Quale programma abilitato ha l'impatto **più alto** e non serve a una cassa? Invia il suo nome con \`flag\`.`,
          objective: 'Invia il programma da disabilitare all\'avvio.',
          hints: ['Nella scheda Avvio, la colonna Impatto: quale dice "Alto"?', 'flag GameLauncher'],
          answer: ['gamelauncher', 'gamelauncher.exe'],
          success: `**GameLauncher**, impatto alto: un programma di videogiochi installato da qualcuno del bar sulla cassa. Si disabilita all'avvio, e si segnala al titolare: sulla cassa non si installano giochi. Nel ticket: "Disabilitato GameLauncher all'avvio (impatto alto). Avvio da 5 minuti a meno di uno."`,
        },
        {
          kind: 'quiz',
          title: '/F',
          question: '`taskkill /PID 3300` risponde che il processo può essere terminato solo forzatamente. Cosa vuol dire?',
          options: ['Il programma non risponde alla richiesta di chiudersi: serve /F, sapendo che si perde ciò che non è salvato', 'Il processo è di sistema e non si può chiudere', 'Il PID è sbagliato', 'Bisogna riavviare il PC prima di chiuderlo'],
          correct: 0,
          explain: `Senza /F Windows chiede gentilmente al programma di chiudersi. Un programma bloccato non risponde, quindi serve la chiusura forzata. Per i processi di sistema il messaggio sarebbe un altro: "Accesso negato".`,
        },
        {
          kind: 'quiz',
          title: 'Nome o numero?',
          question: 'Ci sono tre processi chiamati chrome.exe e uno solo è bloccato. Come lo chiudi senza chiudere gli altri?',
          options: ['taskkill /PID con il numero di quello bloccato', 'taskkill /IM chrome.exe', 'taskkill /IM chrome.exe /F', 'shutdown /r /t 0'],
          correct: 0,
          explain: `/IM chiude tutti i processi con quel nome. /PID chiude solo quello con quel numero. Il PID si legge in tasklist o nella scheda Dettagli di Gestione attività.`,
        },
        {
          kind: 'lesson',
          title: 'Chiudere il ticket',
          body: `@teo: Il bar funziona. Prima di andare, si chiude il ticket. Un buon ticket chiuso dice:
- **il problema**, come l'ha descritto il cliente: "cassa lentissima, scontrini dopo un minuto"
- **la causa** che hai trovato: "PrintBridge.exe bloccato al 96% di CPU"
- **cosa hai fatto**: "chiuso il processo con taskkill /F; disabilitato GameLauncher all'avvio"
- **come hai verificato**: "scontrini di nuovo immediati, avvio sotto il minuto"
- **cosa consigli**: "aggiornare PrintBridge; non installare giochi sulla cassa"

@teo: E si chiede al cliente se è soddisfatto, **prima** di chiudere. Un ticket chiuso con il problema ancora lì è peggio di un ticket aperto.

@ilse: Benvenuto nel mestiere. Domani si comincia con PowerShell.`,
        },
      ],
      recap: [
        ['taskmgr', 'Gestione attività (Ctrl+Maiusc+Esc): processi per CPU e memoria, programmi all\'avvio'],
        ['processo bloccato', 'Fermo al 90% di CPU per minuti: gira a vuoto e rallenta tutto'],
        ['tasklist', 'I processi con il PID'],
        ['taskkill /PID n', 'Chiede a un processo di chiudersi'],
        ['taskkill ... /F', 'Lo chiude a forza: si perde ciò che non è salvato'],
        ['taskkill /IM nome.exe', 'Chiude tutti i processi con quel nome'],
        ['scheda Avvio', 'Cosa parte all\'accensione e con che impatto: si disabilita ciò che non serve'],
        ['ticket chiuso', 'Problema, causa, cosa hai fatto, come hai verificato, cosa consigli'],
      ],
    },
  ],
};

/** I capitoli in arrivo della campagna di supporto IT. */
export const PLANNED_IT: PlannedChapter[] = [
  { code: 'W2', title: 'PowerShell da zero', subtitle: 'La console moderna di Windows', topics: ['verbo-nome: Get-Help e Get-Command', 'oggetti e pipeline', 'file e cartelle da PowerShell'] },
  { code: 'W3', title: 'Utenti, gruppi e permessi', subtitle: 'Chi può fare cosa su un PC', topics: ['account locali e UAC', 'gruppi e amministratori', 'permessi NTFS e cartelle condivise'] },
  { code: 'W4', title: 'La rete vista dal supporto', subtitle: '"Internet non va": da dove si comincia', topics: ['ipconfig /all, DHCP e 169.254', 'DNS, ping, tracert', 'firewall, unità di rete e stampanti'] },
  { code: 'W5', title: 'Quando il PC non va', subtitle: 'Il metodo per risolvere i problemi', topics: ['i sei passi del troubleshooting', 'Visualizzatore eventi', 'sfc, DISM, chkdsk, modalità provvisoria e schermata blu'] },
  { code: 'W6', title: 'Manutenzione', subtitle: 'Aggiornamenti, driver, dischi e backup', topics: ['Windows Update e driver', 'winget e le app', 'dischi, backup e la chiave di BitLocker'] },
  { code: 'W7', title: 'Active Directory per l\'help desk', subtitle: 'Il dominio aziendale dal primo livello', topics: ['domini, OU, utenti e gruppi', 'sblocco e reset della password, verificando chi chiama', 'criteri di gruppo: gpupdate e gpresult'] },
  { code: 'W8', title: 'Windows Server e automazione', subtitle: 'Dal PC al server', topics: ['ruoli: AD, DNS, DHCP, file server', 'uno script che crea dieci account', 'attività pianificate, LAPS e minimo privilegio'] },
  { code: 'W9', title: 'Una settimana al supporto', subtitle: 'Il finale della campagna', topics: ['ticket, priorità e tempi di risposta', 'comunicare con l\'utente', 'documentare e passare il caso al livello superiore'] },
];
