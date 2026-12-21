// Campagna SUPPORTO IT WINDOWS · capitolo W2 · PowerShell da zero.
// La console moderna di Windows: i cmdlet Verbo-Nome, Get-Help e Get-Command per orientarsi,
// gli oggetti con le loro proprietà, la pipeline che filtra e ordina, file e cartelle con
// -WhatIf, i servizi e il primo report da allegare al ticket. Si gioca tutto in PowerShell.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { WinSystem } from '../engine/pwsh';
import { baseProcesses, baseServices, registerPc, type WinAdapter, type WinStartup } from '../engine/winos';
import type { Chapter } from '../game/types';

// ---------------------------------------------------------------- i PC dei clienti

const lan = (net: string, host: number): WinAdapter => ({
  name: 'Ethernet',
  kind: 'Ethernet',
  desc: 'Intel(R) Ethernet Connection (17) I219-LM',
  mac: `3C-52-82-2B-${String(host).padStart(2, '0')}-4D`,
  connected: true,
  dhcp: true,
  ipv4: `${net}.${host}`,
  mask: '255.255.255.0',
  gw: `${net}.1`,
  dns: [`${net}.1`],
  dhcpServer: `${net}.1`,
});

const STARTUP: WinStartup[] = [
  { Name: 'Microsoft OneDrive', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Medio' },
  { Name: 'Windows Security notification', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Basso' },
];

const proc = (Name: string, Id: number, CPU: number, WS: number, Path: string, Company: string, Load = 0.2, CommandLine = Path) => ({ Name, Id, CPU, WS, Path, Parent: 'explorer', CommandLine, Company, Load });

// PC-SARTI: lo studio della commercialista Carla Sarti, lento e con un ospite che nessuno ha invitato
registerPc(() => ({
  hostname: 'PC-SARTI',
  user: 'csarti',
  os: {
    edition: 'Windows 11 Pro',
    version: '23H2',
    build: '22631.4602',
    arch: '64 bit',
    manufacturer: 'HP',
    model: 'EliteDesk 800 G6',
    cpu: 'Intel(R) Core(TM) i7-10700 @ 2,90GHz',
    ramMb: 16384,
    ramFreeMb: 1920,
    bios: 'HP S01 Ver. 02.17.00',
    installed: '09/01/2043, 10:12:40',
    boot: '01/12/2045, 08:30:02',
    uptimeDays: 1,
    domain: 'WORKGROUP',
    owner: 'Studio Sarti',
    hotfixes: ['KB5048685', 'KB5046633'],
    adapters: [lan('192.168.20', 14)],
    disk: { totalGb: 476, freeGb: 212, label: 'Windows', serial: '0E41-9A2C' },
    startup: STARTUP,
  },
  processes: [
    ...baseProcesses(),
    proc('ArchiviaPro', 4480, 1544.2, 2350, 'C:\\Program Files\\ArchiviaPro\\ArchiviaPro.exe', 'ArchiviaPro Srl', 3.1),
    proc('chrome', 5012, 402.7, 420, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'Google LLC', 1.2),
    proc('chrome', 5088, 88.1, 260, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'Google LLC'),
    proc('chrome', 5140, 61.4, 230, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'Google LLC'),
    proc('chrome', 5196, 40.9, 210, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'Google LLC'),
    proc('chrome', 5230, 22.3, 190, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'Google LLC'),
    proc('chrome', 5318, 12.0, 180, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'Google LLC'),
    proc('OneDrive', 3880, 35.6, 120, 'C:\\Users\\csarti\\AppData\\Local\\Microsoft\\OneDrive\\OneDrive.exe', 'Microsoft Corporation', 0.3),
    proc('FirmaFacile', 4720, 18.2, 95, 'C:\\Program Files (x86)\\FirmaFacile\\FirmaFacile.exe', 'FirmaFacile Srl'),
    proc('updater', 6120, 611.9, 88, 'C:\\Users\\csarti\\AppData\\Roaming\\SysCache\\updater.exe', '', 0.9, '"C:\\Users\\csarti\\AppData\\Roaming\\SysCache\\updater.exe" -silent -sync'),
  ],
  files: {
    'Users\\csarti\\Documents\\Clienti\\elenco 2045.txt': 'Clienti seguiti nel 2045: 212\n',
  },
}));

// PC-ORSI: l'agenzia Viaggi Orsi, con i Download pieni di tutto
registerPc(() => ({
  hostname: 'PC-ORSI',
  user: 'porsi',
  os: {
    edition: 'Windows 11 Pro',
    version: '24H2',
    build: '26100.2605',
    arch: '64 bit',
    manufacturer: 'LENOVO',
    model: 'ThinkCentre M75q Gen 2',
    cpu: 'AMD Ryzen 5 PRO 5650GE with Radeon Graphics',
    ramMb: 16384,
    ramFreeMb: 8120,
    bios: 'LENOVO M3AKT4AA',
    installed: '15/05/2044, 09:40:11',
    boot: '02/12/2045, 08:05:40',
    uptimeDays: 0,
    domain: 'WORKGROUP',
    owner: 'Viaggi Orsi',
    hotfixes: ['KB5048667'],
    adapters: [lan('192.168.30', 22)],
    disk: { totalGb: 238, freeGb: 19, label: 'Windows', serial: '6B2D-11F0' },
    startup: STARTUP,
  },
  files: {
    'Users\\porsi\\Downloads\\biglietto_Lisbona_Rossi.pdf': '%PDF biglietto aereo Lisbona, passeggero Rossi\n',
    'Users\\porsi\\Downloads\\biglietto_Oslo_Bianchi.pdf': '%PDF biglietto aereo Oslo, passeggera Bianchi\n',
    'Users\\porsi\\Downloads\\voucher_hotel_Rossi.pdf': '%PDF voucher hotel, 4 notti\n',
    'Users\\porsi\\Downloads\\carta_imbarco_Neri.pdf': '%PDF carta d\'imbarco Neri\n',
    'Users\\porsi\\Downloads\\setup_stampante_1.tmp': 'file temporaneo dell\'installazione della stampante\n',
    'Users\\porsi\\Downloads\\setup_stampante_2.tmp': 'file temporaneo dell\'installazione della stampante\n',
    'Users\\porsi\\Downloads\\cache_browser.tmp': 'file temporaneo\n',
    'Users\\porsi\\Downloads\\listino inverno 2046.xlsx': 'listino prezzi inverno 2046\n',
    'Users\\porsi\\Downloads\\foto spiaggia Sardegna.jpg': 'JFIF foto per la vetrina\n',
    'Users\\porsi\\Documents\\Clienti\\Rossi\\preventivo Lisbona.txt': 'PREVENTIVO · Famiglia Rossi · Lisbona, 4 notti\nVolo andata e ritorno, 2 adulti: 620 eddies\nHotel Alfama, 4 notti: 860 eddies\nTotale: 1.480 eddies\nValido fino al 20 dicembre 2045\n',
    'Users\\porsi\\Documents\\Clienti\\Bianchi\\preventivo Oslo.txt': 'PREVENTIVO · Bianchi · Oslo\nTotale: 990 eddies\n',
  },
}));

// PC-DELTA: il banco della Farmacia Delta, dove la stampante non stampa più
registerPc(() => ({
  hostname: 'PC-DELTA',
  user: 'banco',
  os: {
    edition: 'Windows 11 Pro',
    version: '24H2',
    build: '26100.2605',
    arch: '64 bit',
    manufacturer: 'Dell Inc.',
    model: 'OptiPlex 3000',
    cpu: 'Intel(R) Core(TM) i5-12500T @ 2,00GHz',
    ramMb: 8192,
    ramFreeMb: 4310,
    bios: 'Dell Inc. 1.19.0',
    installed: '20/03/2044, 16:05:33',
    boot: '02/12/2045, 07:58:20',
    uptimeDays: 0,
    domain: 'WORKGROUP',
    owner: 'Farmacia Delta',
    hotfixes: ['KB5048667', 'KB5046617'],
    adapters: [lan('192.168.50', 31)],
    disk: { totalGb: 238, freeGb: 140, label: 'Windows', serial: '9C3A-02E7' },
    startup: STARTUP,
  },
  services: [
    ...baseServices().map((s) => (s.Name === 'Spooler' ? { ...s, Status: 'Stopped', StartType: 'Disabled' } : s)),
    { Name: 'Fax', DisplayName: 'Fax', Status: 'Stopped', StartType: 'Manual' },
    { Name: 'RemoteRegistry', DisplayName: 'Remote Registry', Status: 'Stopped', StartType: 'Disabled' },
  ],
}));

// ---------------------------------------------------------------- controlli

const ps = (name: string, test?: (args: string[]) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `ps:${name}` && ev.ok && (!test || test(ev.args));
const pcOf = (sh: Shell) => sh.system as WinSystem | null;
const filesIn = (sh: Shell, dir: string, re: RegExp) => {
  const n = pcOf(sh)?.fs.get(dir);
  return n?.type === 'dir' ? [...n.children.keys()].filter((k) => re.test(k)) : [];
};

export const CHW2: Chapter = {
  id: 'chW2',
  code: 'W2',
  title: 'PowerShell da zero',
  subtitle: 'La console moderna di Windows: comandi che si spiegano da soli',
  missions: [
    // ================================================================== W2.1
    {
      id: 'chW2-m1',
      title: 'Verbo-Nome',
      tagline: 'Una console dove i comandi si chiamano con il loro nome, e ti spiegano come si usano.',
      xp: 70,
      pc: 'BANCO-01',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Perché un\'altra console',
          body: `@ilse: Oggi ti insegno io. Il prompt dei comandi va bene per guardare. Ma quando devi controllare venti PC, cercare un servizio fermo o preparare un elenco per il cliente, ti serve **PowerShell**.

@ilse: PowerShell è la console moderna di Windows. Rispetto al prompt classico ha tre vantaggi:
- i comandi hanno **nomi che si capiscono**: Get-Process vuol dire "prendi i processi"
- ogni comando ha il suo **aiuto** dentro la console, con gli esempi
- i risultati non sono solo testo: sono **oggetti** con delle proprietà, che puoi filtrare e ordinare. Lo vedremo nella prossima missione

@ilse: Su ogni Windows c'è **Windows PowerShell 5.1**. Esiste anche **PowerShell 7**, più nuovo, che si installa a parte e gira anche su Linux e macOS. Per il nostro lavoro i comandi sono quasi gli stessi.

@ilse: Sul PC vero lo apri con **Win+X** e "Terminale", oppure cercando "PowerShell" nel menu Start. Con il tasto destro c'è anche "Esegui come amministratore": serve per i comandi che cambiano il sistema. Ne parleremo nel capitolo sugli utenti.

@ilse: Guarda la console sotto: il prompt ora comincia con \`PS\`. Sei ancora su BANCO-01, ma in PowerShell.`,
        },
        {
          kind: 'lesson',
          title: 'I nomi dei comandi',
          body: `@ilse: I comandi di PowerShell si chiamano **cmdlet** (si legge "commandlet"). Il nome ha sempre due parti, separate da un trattino: un **verbo** e un **nome**.
- il **verbo** dice cosa fai: **Get** (leggi), **Set** (cambi), **New** (crei), **Remove** (cancelli), **Start**, **Stop**, **Restart**
- il **nome** dice su cosa: Process (i processi), Service (i servizi), ChildItem (il contenuto di una cartella), Content (il contenuto di un file)

@ilse: Questa regola è la tua salvezza. Non devi ricordare centinaia di comandi: ti basta indovinare il verbo e il nome. Vuoi fermare un servizio? Probabilmente è **Stop-Service**. Vuoi le informazioni del computer? **Get-ComputerInfo**.

@ilse: Una regola di sicurezza che viene gratis: i cmdlet con il verbo **Get** non cambiano mai niente, leggono soltanto. Con un Get non rompi nulla. Con Set, Remove o Stop sì: lì si pensa prima di premere Invio.

@ilse: Per cercare un cmdlet c'è **Get-Command**. Puoi filtrare per verbo o per nome:
- \`Get-Command -Verb Stop\`: tutti i cmdlet che fermano qualcosa
- \`Get-Command -Noun Service\`: tutti quelli che lavorano sui servizi
- \`Get-Command *process*\`: quelli con "process" nel nome. L'asterisco vuol dire "qualunque cosa"

@ilse: Le maiuscole non contano: \`get-command\` funziona uguale. Le scriviamo per leggibilità. E il tasto **Tab** completa i nomi: scrivi \`Get-Comm\` e premi Tab.`,
        },
        {
          kind: 'task',
          title: 'Il cmdlet giusto',
          body: `Un cliente ha la coda di stampa bloccata e la cura è riavviare il servizio. Cerca tra i cmdlet che lavorano sui **servizi** quello che li **riavvia**, e invia il suo nome con \`flag\`.`,
          objective: 'Invia il nome del cmdlet che riavvia un servizio.',
          hints: ['Get-Command con il parametro che filtra per nome: Service.', 'Get-Command -Noun Service poi flag Restart-Service'],
          answer: ['restart-service'],
          success: `**Restart-Service**. Guarda gli altri della lista: Get-Service, Set-Service, Start-Service, Stop-Service. Stesso nome, verbi diversi: una volta capita la regola, li conosci tutti.`,
        },
        {
          kind: 'lesson',
          title: 'Get-Help: il manuale dentro la console',
          body: `@ilse: Trovato il cmdlet, devi sapere come si usa. Ogni cmdlet ha il suo aiuto: **Get-Help** seguito dal nome.

@ilse: L'aiuto ha alcune parti:
- \`NOME\` e \`SINTESI\`: cosa fa, in una riga
- \`SINTASSI\`: i parametri che accetta. Quelli tra parentesi quadre sono facoltativi. \`<valore>\` vuol dire che dopo il parametro va scritto qualcosa, come un nome
- gli \`ALIAS\`, cioè i nomi corti dello stesso comando

@ilse: La parte più utile però sono gli **esempi**: \`Get-Help NOME -Examples\`. Spesso c'è già il comando che ti serve, da copiare e adattare.

!! Sul PC vero, la prima volta l'aiuto è ridotto: si scarica quello completo con \`Update-Help\`, da una console come amministratore. Nel deck l'aiuto è già pronto.`,
        },
        {
          kind: 'task',
          title: 'Leggi le istruzioni',
          body: `Prima di riavviare un servizio sul PC di un cliente, leggi l'aiuto di **Restart-Service**. Guarda la sintassi: come si indica il servizio?`,
          objective: 'Mostra l\'aiuto di Restart-Service.',
          hints: ['Get-Help seguito dal nome del cmdlet.', 'Get-Help Restart-Service'],
          check: ps('get-help', (a) => a.some((x) => /^restart-service$/i.test(x))),
          success: `Il servizio si indica con **-Name**: \`Restart-Service -Name Spooler\`. Ci sono anche **-WhatIf**, che mostra cosa succederebbe senza farlo, e **-PassThru**, che mostra il servizio dopo. Fra tre missioni lo userai davvero.`,
        },
        {
          kind: 'task',
          title: 'Gli esempi',
          body: `Ora guarda gli **esempi** di **Get-Process**: uno di questi ti servirà presto.`,
          objective: 'Mostra gli esempi di Get-Process.',
          hints: ['Get-Help NOME con il parametro per gli esempi.', 'Get-Help Get-Process -Examples'],
          check: ps('get-help', (a) => a.some((x) => /^get-process$/i.test(x)) && a.some((x) => /^-examples?$/i.test(x))),
          success: `Tre esempi pronti: i processi con un certo nome, i cinque che hanno usato più CPU, quelli che occupano più di 500 MB. Non sono ancora chiari? Normale: tra poco li capirai pezzo per pezzo.`,
        },
        {
          kind: 'lesson',
          title: 'Gli alias: i nomi corti',
          body: `@ilse: Prova a scrivere \`dir\` in PowerShell: funziona. E anche \`cd\`, \`type\`, \`copy\`. Sembrano i comandi del prompt classico, ma non lo sono: sono **alias**, cioè soprannomi di cmdlet.

@ilse: \`dir\` è un alias di **Get-ChildItem**, il cmdlet che elenca il contenuto di una cartella. Esistono anche alias che arrivano da Linux: \`ls\` fa la stessa cosa, \`cat\` legge un file. PowerShell li ha messi apposta, per chi arriva dagli altri sistemi.

@ilse: Per sapere cosa c'è dietro un alias si usa **Get-Alias**:

\`\`\`
Get-Alias dir
\`\`\`

@ilse: Una regola di mestiere. Alla console, scrivi pure gli alias: sono veloci. Negli **script** e nei **ticket**, scrivi il nome completo: chi legge dopo di te capisce subito cosa fa il comando, anche se non conosce gli alias.

!! Gli alias accettano i parametri di PowerShell, non quelli del prompt classico. \`dir /a\` qui non funziona: serve \`dir -Force\`.`,
        },
        {
          kind: 'task',
          title: 'Chi c\'è dietro dir',
          body: `Scopri quale cmdlet si nasconde dietro l'alias \`dir\`, e invia il suo nome con \`flag\`.`,
          objective: 'Invia il cmdlet dietro dir.',
          hints: ['Get-Alias seguito dal nome corto.', 'Get-Alias dir poi flag Get-ChildItem'],
          answer: ['get-childitem'],
          success: `**Get-ChildItem**: "prendi gli elementi figli", cioè quello che c'è dentro una cartella. Nome lungo, ma si capisce. E con Tab lo scrivi in tre tasti: \`Get-Chi\` più Tab.`,
        },
        {
          kind: 'task',
          title: 'Con il nome intero',
          body: `Elenca il contenuto della cartella **Documents** usando il nome completo del cmdlet, non l'alias.`,
          objective: 'Elenca Documents con Get-ChildItem.',
          hints: ['Get-ChildItem seguito dal nome della cartella.', 'Get-ChildItem Documents'],
          check: ps('get-childitem', (a) => a.some((x) => /documents/i.test(x))),
          success: `Le colonne sono diverse da quelle di \`dir\` nel prompt classico: **Mode** (d per le cartelle, a per i file normali), **LastWriteTime**, **Length** (la dimensione in byte) e **Name**. Sono le proprietà degli oggetti "file": nella prossima missione vediamo cosa vuol dire.`,
        },
        {
          kind: 'quiz',
          title: 'Indovina il cmdlet',
          question: 'Devi creare una cartella nuova da PowerShell e non ricordi il comando. Seguendo la regola Verbo-Nome, quale verbo cerchi con Get-Command?',
          options: ['New', 'Get', 'Set', 'Start'],
          correct: 0,
          explain: `Il verbo per creare è **New**: il cmdlet è New-Item. Get legge, Set cambia qualcosa che esiste già, Start avvia un servizio o un processo. Con \`Get-Command -Verb New\` vedi tutto quello che si può creare.`,
        },
        {
          kind: 'quiz',
          title: 'Il verbo che non rompe',
          question: 'Un collega ti manda un comando da eseguire sul server di un cliente. Quale di questi è sicuro da lanciare anche senza capirlo del tutto?',
          options: ['Get-Service', 'Stop-Service', 'Remove-Item', 'Set-Service'],
          correct: 0,
          explain: `I cmdlet con il verbo **Get** leggono e basta, non cambiano niente. Stop, Remove e Set modificano il sistema. Detto questo, la regola vera è un'altra: sul PC di un cliente non si lancia niente che non si è capito.`,
        },
      ],
      recap: [
        ['PowerShell', 'La console moderna di Windows: Win+X, Terminale'],
        ['cmdlet Verbo-Nome', 'Get legge, Set cambia, New crea, Remove cancella, Start/Stop/Restart'],
        ['Get-Command -Noun X / -Verb Y', 'Trova i cmdlet per nome o per verbo; * vuol dire "qualunque cosa"'],
        ['Get-Help NOME', 'Sintesi, sintassi e alias di un cmdlet'],
        ['Get-Help NOME -Examples', 'Gli esempi pronti da adattare'],
        ['Get-Alias nome', 'Il cmdlet dietro un alias (dir = Get-ChildItem)'],
        ['alias negli script', 'Alla console sì, negli script e nei ticket il nome completo'],
      ],
    },
    // ================================================================== W2.2
    {
      id: 'chW2-m2',
      title: 'Oggetti, non testo',
      tagline: 'Lo studio Sarti è lento. Tra i processi c\'è un ospite che nessuno ha invitato.',
      xp: 80,
      pc: 'PC-SARTI',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Che cos\'è un oggetto',
          body: `@ilse: Ticket nuovo: **Studio Sarti**, commercialista. "Il computer è lentissimo da una settimana." Primo passo: vedere i processi. In PowerShell si usa \`Get-Process\`.

@ilse: Qui c'è la differenza vera tra PowerShell e il prompt classico. \`tasklist\` ti dà **testo**: righe di caratteri, da leggere con gli occhi. \`Get-Process\` ti dà **oggetti**.

@ilse: Un oggetto è come la **scheda di un archivio**: per ogni processo c'è una scheda, e ogni scheda ha dei campi sempre uguali. I campi si chiamano **proprietà**. Un processo ha per esempio:
- **Name**: il nome del programma
- **Id**: il PID, il suo numero
- **CPU**: i secondi di processore usati da quando è partito
- \`WS\` (*working set*): la memoria che occupa adesso, in byte. Nella tabella vedi la colonna \`WS(M)\`, la stessa in megabyte
- **Path**: il file del programma sul disco
- **Company**: chi l'ha prodotto, come è scritto dentro il file

@ilse: La tabella che vedi è solo una vista con alcune colonne. Le schede hanno più campi di quelli mostrati. Per vedere quali, si usa **Get-Member**, messo in fondo a una pipeline:

\`\`\`
Get-Process | Get-Member
\`\`\`

@ilse: La barra verticale **|** è la **pipeline**: passa il risultato del primo comando al secondo. Su Linux passava testo, qui passa le schede intere.`,
        },
        {
          kind: 'task',
          title: 'I campi della scheda',
          body: `Guarda proprietà e metodi di un processo. Quale **proprietà** contiene il percorso del file del programma sul disco? Inviala con \`flag\`.`,
          objective: 'Invia il nome della proprietà con il percorso.',
          hints: ['Get-Process in pipeline con Get-Member; guarda le righe con MemberType Property.', 'Get-Process | Get-Member poi flag Path'],
          answer: ['path'],
          success: `**Path**. Get-Member mostra due tipi di cose: le **Property**, cioè i campi della scheda, e i **Method**, cioè le azioni che l'oggetto sa fare. Kill(), per esempio, chiude il processo. Gli oggetti non solo descrivono: sanno anche fare.`,
        },
        {
          kind: 'lesson',
          title: 'Ordinare e scegliere',
          body: `@ilse: Con gli oggetti si lavora per **proprietà**. Due cmdlet che userai ogni giorno:
- **Sort-Object** ordina per una proprietà: \`Sort-Object WS\` dal più piccolo, con \`-Descending\` dal più grande
- **Select-Object** sceglie: \`-First 5\` prende i primi cinque, \`Select-Object Name,Path\` tiene solo quelle colonne

@ilse: Messi in fila, si leggono come una frase:

\`\`\`
Get-Process | Sort-Object WS -Descending | Select-Object -First 5
\`\`\`

"Prendi i processi, ordinali per memoria dal più grande, tieni i primi cinque." Nessuna colonna da contare, nessun taglio di testo: si chiama la proprietà per nome.

@ilse: Per **contare** c'è **Measure-Object**: dice quanti oggetti gli arrivano. E \`Get-Process -Name chrome\` prende solo i processi con quel nome. Un browser ha un processo per ogni scheda aperta, più qualcuno per sé.`,
        },
        {
          kind: 'task',
          title: 'Chi si mangia la memoria',
          body: `Il PC ha 16 GB e ne restano liberi meno di due. Trova il processo che occupa **più memoria** e invia il suo nome con \`flag\`.`,
          objective: 'Invia il processo che usa più memoria.',
          hints: ['Ordina per WS dal più grande e tieni i primi.', 'Get-Process | Sort-Object WS -Descending | Select-Object -First 5 poi flag ArchiviaPro'],
          answer: ['archiviapro', 'archiviapro.exe'],
          success: `**ArchiviaPro**, più di 2 GB. È il gestionale dello studio, quindi è normale che lavori. Ma 2,3 GB per un archivio di documenti sono tanti: nel ticket si annota, e si controlla se esiste un aggiornamento.`,
        },
        {
          kind: 'task',
          title: 'Quante schede',
          body: `Anche il browser pesa. Quanti processi **chrome** sono aperti? Contali e invia il numero con \`flag\`.`,
          objective: 'Invia il numero di processi chrome.',
          hints: ['Get-Process -Name chrome, poi in pipeline il cmdlet che conta.', 'Get-Process -Name chrome | Measure-Object poi flag 6'],
          answer: ['6'],
          success: `**6** processi, più di un gigabyte in tutto. Nessun mistero: sono le schede aperte della dottoressa Sarti. Le consiglierai di chiudere quelle che non usa. Ma il problema vero è un altro, e lo trovi adesso.`,
        },
        {
          kind: 'lesson',
          title: 'Filtrare: Where-Object',
          body: `@ilse: Per tenere solo gli oggetti che rispettano una condizione si usa **Where-Object**. La condizione va tra **graffe**:

\`\`\`
Get-Process | Where-Object { $_.WS -gt 500MB }
\`\`\`

@ilse: Si legge così:
- **$_** è "l'oggetto che sta passando adesso", una scheda alla volta
- \`.WS\` è la sua proprietà della memoria
- **-gt** vuol dire "maggiore di" (*greater than*). Gli altri: **-lt** minore, **-eq** uguale, **-ne** diverso
- **500MB**: PowerShell capisce KB, MB e GB e fa la conversione in byte da solo

@ilse: Per i testi c'è **-like**, che accetta l'asterisco: \`{ $_.Path -like '*AppData*' }\` tiene i processi che partono da una cartella AppData.

@ilse: E qui ti spiego perché lo cerco. **AppData** è la cartella nascosta dove i programmi salvano le impostazioni di ogni utente. Qualche programma legittimo parte da lì: OneDrive, per esempio, sta in AppData\\Local\\Microsoft. Ma è anche il nascondiglio preferito dei programmi indesiderati, perché per scriverci non servono permessi da amministratore.

@ilse: Come distinguere? Tre domande:
- **chi l'ha prodotto**: la proprietà Company è vuota, o è un nome sconosciuto?
- **dove sta**: in una cartella con un nome che imita il sistema, come "SysCache" o "WindowsUpdate", dentro **Roaming**?
- **come si chiama**: un nome generico come "updater" o "service", senza dire di cosa?`,
        },
        {
          kind: 'task',
          title: 'Chi parte da AppData',
          body: `Filtra i processi che partono da una cartella **AppData**. Uno è legittimo, l'altro no. Invia con \`flag\` il nome di quello sospetto.`,
          objective: 'Invia il processo sospetto in AppData.',
          hints: ['Where-Object con -like sulla proprietà Path; poi guarda chi l\'ha prodotto.', 'Get-Process | Where-Object { $_.Path -like \'*AppData*\' } | Select-Object Name,Path,Company poi flag updater'],
          answer: ['updater', 'updater.exe'],
          success: `**updater**: nessun produttore, una cartella "SysCache" dentro Roaming che non appartiene a nessun programma noto, un nome che non dice niente. OneDrive invece è di Microsoft e sta nella sua cartella. Non è una prova che updater sia malevolo, ma basta per segnalarlo.`,
        },
        {
          kind: 'task',
          title: 'La scheda completa',
          body: `Per la segnalazione servono tutti i dettagli di updater. Mostra **tutte** le sue proprietà e invia con \`flag\` il suo **Id**.`,
          objective: 'Invia l\'Id del processo updater.',
          hints: ['Get-Process -Name updater, poi Format-List con l\'asterisco per vedere tutto.', 'Get-Process -Name updater | Format-List * poi flag 6120'],
          answer: ['6120'],
          success: `Id **6120**. E guarda **CommandLine**: è partito con \`-silent -sync\`, cioè senza finestre, e "sincronizza" qualcosa. Un programma che lavora di nascosto e manda dati chissà dove è proprio quello che un commercialista non vuole sul PC dei bilanci dei clienti.`,
        },
        {
          kind: 'lesson',
          title: 'Le prove nel ticket',
          body: `@ilse: Ora, cosa fai? Non lo chiudi tu. Sembra strano, ma ha senso:
- chiuderlo non lo toglie: ripartirà al prossimo avvio
- se è davvero un programma malevolo, serve capire **cosa ha fatto** e **da quanto** c'è. Chi analizza ha bisogno di trovarlo com'è
- è un caso di **sicurezza**: si passa al secondo livello, cioè a me, con le prove

@ilse: Le prove si raccolgono **prima** di passare il caso. Un elenco dei processi con nome, Id, percorso e produttore, salvato in un file da allegare al ticket. Per questo c'è **Export-Csv**:

\`\`\`
Get-Process | Select-Object Name,Id,Path,Company | Export-Csv C:\\Users\\csarti\\Desktop\\processi.csv
\`\`\`

@ilse: Un file **CSV** è una tabella scritta come testo: una riga per oggetto, i campi separati da virgole. Si apre con Excel, si allega al ticket, e chi lo legge vede esattamente quello che hai visto tu, all'ora in cui l'hai visto.

@ilse: Prima di Export-Csv metti sempre un **Select-Object** con i campi che servono. Senza, nel file finisce tutto, e diventa illeggibile.`,
        },
        {
          kind: 'task',
          title: 'Le prove',
          body: `Salva sul Desktop di csarti un file **processi.csv** con nome, Id, percorso e produttore di tutti i processi.`,
          objective: 'Esporta i processi in Desktop\\processi.csv.',
          hints: ['Select-Object con i quattro campi, poi Export-Csv con il percorso del file.', 'Get-Process | Select-Object Name,Id,Path,Company | Export-Csv C:\\Users\\csarti\\Desktop\\processi.csv'],
          state: (sh) => {
            const f = pcOf(sh)?.fs.get('/Users/csarti/Desktop/processi.csv');
            return f?.type === 'file' && /updater/.test(f.content) && /"Path"/i.test(f.content.split('\n')[0]);
          },
          success: `Il file c'è. Puoi controllarlo con \`Get-Content C:\\Users\\csarti\\Desktop\\processi.csv\`. Nel ticket: "Processo sconosciuto updater.exe (Id 6120) in AppData\\Roaming\\SysCache, senza produttore, avviato con -silent. Elenco processi allegato. Passato al secondo livello."`,
        },
        {
          kind: 'quiz',
          title: 'Leggere la condizione',
          question: 'Cosa mostra `Get-Service | Where-Object { $_.Status -eq \'Stopped\' }`?',
          options: ['Solo i servizi fermi', 'Tutti i servizi tranne quelli fermi', 'I servizi che sono stati fermati oggi', 'Il numero di servizi fermi'],
          correct: 0,
          explain: `Where-Object lascia passare solo gli oggetti per cui la condizione è vera: qui quelli con la proprietà Status uguale (-eq) a Stopped. Per contarli si aggiunge \`| Measure-Object\`.`,
        },
        {
          kind: 'quiz',
          title: 'AppData',
          question: 'Trovi un processo che parte da C:\\Users\\mario\\AppData\\Local\\Microsoft\\OneDrive\\OneDrive.exe, prodotto da Microsoft Corporation. Cosa ne pensi?',
          options: ['È normale: OneDrive si installa nella cartella dell\'utente', 'È sicuramente un virus: niente di buono parte da AppData', 'È un errore di Windows: i programmi stanno solo in Program Files', 'Va cancellato subito con Remove-Item'],
          correct: 0,
          explain: `Alcuni programmi legittimi si installano nella cartella dell'utente, dentro AppData. A rendere sospetto un processo è l'insieme degli indizi: produttore vuoto, cartella dal nome finto, nome generico, avvio nascosto.`,
        },
      ],
      recap: [
        ['oggetto', 'Una scheda con dei campi (proprietà): Name, Id, CPU, WS, Path, Company'],
        ['| Get-Member', 'Elenca proprietà (Property) e azioni (Method) degli oggetti'],
        ['Sort-Object X -Descending', 'Ordina per una proprietà, dal più grande'],
        ['Select-Object -First N / A,B', 'Tiene i primi N, o solo alcune proprietà'],
        ['Measure-Object', 'Conta gli oggetti che arrivano'],
        ['Where-Object { $_.X -gt 500MB }', 'Filtra: -eq -ne -gt -lt, -like con *'],
        ['Format-List *', 'Mostra tutte le proprietà di un oggetto'],
        ['Export-Csv file.csv', 'Salva gli oggetti in una tabella da allegare al ticket'],
        ['AppData\\Roaming', 'Nascondiglio tipico: produttore vuoto, nome generico, cartella finta'],
      ],
    },
    // ================================================================== W2.3
    {
      id: 'chW2-m3',
      title: 'File e cartelle',
      tagline: 'L\'agenzia Viaggi Orsi ha il disco quasi pieno e i biglietti dei clienti mescolati ai file temporanei.',
      xp: 80,
      pc: 'PC-ORSI',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Cercare e contare i file',
          body: `@teo: Ticket dell'**agenzia Viaggi Orsi**. Il PC avvisa che il disco è quasi pieno, e la signora Orsi non trova più niente: i biglietti dei clienti, i file delle installazioni e le foto per la vetrina sono tutti nei **Download**.

@teo: Prima si guarda, poi si mette in ordine. \`Get-ChildItem\` elenca una cartella, e ha due parametri che userai sempre:
- **-Filter**: solo i nomi che corrispondono, con l'asterisco. \`-Filter *.pdf\` vuol dire "tutto quello che finisce con .pdf"
- **-Recurse**: cerca anche dentro le sottocartelle, fino in fondo

@teo: L'asterisco si chiama **carattere jolly**: sta per "qualunque sequenza di caratteri". \`*Rossi*\` trova ogni file con Rossi nel nome, ovunque sia la parola.

@teo: Per contare quello che hai trovato, lo passi a \`Measure-Object\`, come con i processi. Un file è un oggetto anche lui, con le sue proprietà: Name, Length (la dimensione), Extension, FullName (il percorso completo).`,
        },
        {
          kind: 'task',
          title: 'Quanti PDF',
          body: `Quanti file **PDF** ci sono nei Download della signora Orsi? Inviane il numero con \`flag\`.`,
          objective: 'Invia il numero di PDF nei Download.',
          hints: ['Get-ChildItem sulla cartella Downloads con -Filter *.pdf, poi Measure-Object.', 'Get-ChildItem Downloads -Filter *.pdf | Measure-Object poi flag 4'],
          answer: ['4'],
          success: `**4** PDF: biglietti, una carta d'imbarco, un voucher. Sono documenti dei clienti, con nomi e viaggi. Non dovrebbero stare mescolati a tutto il resto in Download.`,
        },
        {
          kind: 'lesson',
          title: 'Creare e spostare',
          body: `@teo: Per mettere ordine servono due cmdlet:
- **New-Item** crea. Per una cartella: \`New-Item -ItemType Directory -Path Documents\\Biglietti\`. Il parametro -ItemType dice cosa creare: Directory (cartella) o File
- **Move-Item** sposta: \`Move-Item ORIGINE -Destination CARTELLA\`

@teo: Move-Item accetta l'asterisco nell'origine. \`Move-Item Downloads\\*.pdf -Destination Documents\\Biglietti\` sposta **tutti** i PDF in un colpo solo. È comodo, ed è anche pericoloso: se sbagli il filtro, sposti file che non volevi. Per questo, prima di spostare con l'asterisco, si guarda cosa prende il filtro con Get-ChildItem. Lo hai appena fatto.

@teo: Copiare invece si fa con **Copy-Item**, stessa forma. Per le cartelle piene serve \`-Recurse\`, altrimenti copia la cartella vuota.

!! Anche \`md\` e \`mkdir\` funzionano: sono scorciatoie di New-Item -ItemType Directory.`,
        },
        {
          kind: 'task',
          title: 'Una cartella per i biglietti',
          body: `Crea la cartella **Biglietti** dentro i Documenti della signora Orsi.`,
          objective: 'Crea Documents\\Biglietti.',
          hints: ['New-Item con -ItemType Directory e il percorso.', 'New-Item -ItemType Directory -Path Documents\\Biglietti'],
          state: (sh) => pcOf(sh)?.fs.get('/Users/porsi/Documents/Biglietti')?.type === 'dir',
          success: `PowerShell ti mostra l'oggetto appena creato: Mode **d----**, cioè una cartella. New-Item restituisce sempre quello che ha creato, così vedi subito se è andato a buon fine.`,
        },
        {
          kind: 'task',
          title: 'Sposta i biglietti',
          body: `Sposta **tutti i PDF** dai Download alla cartella Biglietti, con un solo comando.`,
          objective: 'Sposta i PDF in Documents\\Biglietti.',
          hints: ['Move-Item con l\'asterisco nell\'origine e -Destination.', 'Move-Item Downloads\\*.pdf -Destination Documents\\Biglietti'],
          state: (sh) => filesIn(sh, '/Users/porsi/Documents/Biglietti', /\.pdf$/i).length === 4 && filesIn(sh, '/Users/porsi/Downloads', /\.pdf$/i).length === 0,
          success: `Quattro file spostati, nessun messaggio. PowerShell, quando tutto va bene, non dice niente: è normale. Per controllare, \`Get-ChildItem Documents\\Biglietti\`.`,
        },
        {
          kind: 'lesson',
          title: 'Cancellare senza Cestino',
          body: `@teo: Ora i file temporanei: quelli con estensione **.tmp**, lasciati dalle installazioni. Si cancellano con **Remove-Item**. Ma prima, la cosa più importante di tutto il capitolo:

!! **Remove-Item non passa dal Cestino.** Il file sparisce subito. Niente "Annulla", niente "Ripristina". Se cancelli il file sbagliato del cliente, è perso, a meno che non ci sia un backup.

@teo: Per questo PowerShell ha un parametro salvavita: **-WhatIf**, "e se...?". Mostra cosa farebbe il comando, **senza farlo**:

\`\`\`
Remove-Item Downloads\\*.tmp -WhatIf
\`\`\`

@teo: Leggi l'elenco. Se ci sono solo i file che vuoi cancellare, togli -WhatIf e premi Invio. Se compare qualcosa di strano, hai appena evitato un disastro.

@teo: -WhatIf funziona su quasi tutti i cmdlet che cambiano qualcosa: Move-Item, Copy-Item, Stop-Service, Set-Service. Prendi l'abitudine adesso. Sul PC di un cliente, ogni comando con l'asterisco passa prima da -WhatIf.`,
        },
        {
          kind: 'task',
          title: 'Prima di cancellare, guarda',
          body: `Mostra quali file **.tmp** dei Download verrebbero cancellati, **senza cancellarli**.`,
          objective: 'Prova la cancellazione dei .tmp con -WhatIf.',
          hints: ['Remove-Item con l\'asterisco e il parametro "e se...?".', 'Remove-Item Downloads\\*.tmp -WhatIf'],
          check: ps('remove-item', (a) => a.some((x) => /^-whatif$/i.test(x))),
          success: `Tre righe "What if": i due file dell'installazione della stampante e la cache del browser. Niente listino, niente foto. Il filtro è giusto: puoi procedere.`,
        },
        {
          kind: 'task',
          title: 'Ora sì',
          body: `Cancella davvero i file **.tmp** dai Download. Solo quelli.`,
          objective: 'Cancella i .tmp dai Download.',
          hints: ['Lo stesso comando di prima, senza -WhatIf.', 'Remove-Item Downloads\\*.tmp'],
          state: (sh) => filesIn(sh, '/Users/porsi/Downloads', /\.tmp$/i).length === 0 && filesIn(sh, '/Users/porsi/Downloads', /\.(xlsx|jpg)$/i).length === 2,
          success: `Via i temporanei, intatti il listino e la foto. Nel ticket: "Creata Documenti\\Biglietti, spostati 4 PDF dei clienti. Cancellati 3 file .tmp (verificati prima con -WhatIf)." Quella parentesi dice a chi legge che hai lavorato con attenzione.`,
        },
        {
          kind: 'task',
          title: 'Il preventivo perso',
          body: `La signora Orsi cerca il preventivo per la famiglia **Rossi**, un viaggio a **Lisbona**. È da qualche parte nella sua cartella personale. Trovalo, leggilo e invia con \`flag\` il **totale** (per esempio \`flag 1.000\`).`,
          objective: 'Invia il totale del preventivo Lisbona.',
          hints: ['Get-ChildItem -Recurse con -Filter *Lisbona*, poi Get-Content sul file .txt trovato.', 'Get-ChildItem -Recurse -Filter *Lisbona* poi Get-Content "Documents\\Clienti\\Rossi\\preventivo Lisbona.txt" e flag 1.480'],
          answer: ['1.480', '1480', '1.480 eddies'],
          success: `**1.480 eddies**, valido fino al 20 dicembre. La ricerca ha trovato anche il biglietto PDF appena spostato: -Recurse guarda ovunque, e il carattere jolly prende ogni nome che contiene Lisbona.`,
        },
        {
          kind: 'quiz',
          title: '-WhatIf',
          question: 'Stai per lanciare `Remove-Item C:\\Users\\anna\\Documents\\*.docx` sul PC di una cliente. Cosa fai prima?',
          options: ['Lo lancio con -WhatIf e leggo l\'elenco dei file', 'Niente: i file finiscono nel Cestino', 'Lo lancio due volte per sicurezza', 'Riavvio il PC per liberare i file'],
          correct: 0,
          explain: `Remove-Item cancella senza passare dal Cestino. -WhatIf mostra l'elenco esatto dei file che verrebbero cancellati, senza toccarli: si controlla, e solo dopo si lancia il comando vero.`,
        },
        {
          kind: 'quiz',
          title: 'Copiare una cartella',
          question: '`Copy-Item Documents -Destination D:\\Backup` crea D:\\Backup\\Documents ma è vuota. Cosa manca?',
          options: ['Il parametro -Recurse', 'Il parametro -WhatIf', 'Le virgolette intorno al percorso', 'Il permesso di amministratore'],
          correct: 0,
          explain: `Senza -Recurse, Copy-Item copia la cartella ma non il contenuto. Con -Recurse copia tutto quello che c'è dentro, sottocartelle comprese.`,
        },
      ],
      recap: [
        ['Get-ChildItem -Filter *.pdf', 'Solo i file che corrispondono al carattere jolly'],
        ['Get-ChildItem -Recurse', 'Cerca anche nelle sottocartelle'],
        ['New-Item -ItemType Directory', 'Crea una cartella (anche md o mkdir)'],
        ['Move-Item / Copy-Item ... -Destination', 'Sposta o copia; -Recurse per copiare cartelle piene'],
        ['Remove-Item', 'Cancella SENZA Cestino'],
        ['-WhatIf', 'Mostra cosa farebbe un comando senza farlo: prima di ogni asterisco'],
        ['Get-Content file', 'Legge un file di testo (alias type, cat)'],
      ],
    },
    // ================================================================== W2.4
    {
      id: 'chW2-m4',
      title: 'Servizi e report',
      tagline: 'La Farmacia Delta non stampa più le ricette. Qualcuno, mesi fa, ha avuto un\'idea "per sicurezza".',
      xp: 90,
      pc: 'PC-DELTA',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'La scheda in PowerShell',
          body: `@teo: **Farmacia Delta**, banco principale. Da stamattina la stampante non stampa: le ricette restano in coda e la fila cresce.

@teo: Prima, la scheda del PC. In PowerShell c'è **Get-ComputerInfo**: edizione, build, modello, memoria, ultimo avvio, tutto in un oggetto. Le proprietà sono tante: con \`-Property\` scegli quelle che servono, anche con l'asterisco. Alcune utili:
- **WindowsProductName**: l'edizione
- **OsBuildNumber**: la build
- **CsModel**: il modello del PC
- **CsTotalPhysicalMemory**: la memoria totale, in byte

\`\`\`
Get-ComputerInfo -Property WindowsProductName,OsBuildNumber
\`\`\`

!! Sul PC vero Get-ComputerInfo senza parametri ci mette qualche secondo: raccoglie centinaia di informazioni.`,
        },
        {
          kind: 'task',
          title: 'La build',
          body: `Il fornitore della stampante chiede su quale **build** di Windows gira il PC. Trovala con Get-ComputerInfo e inviala con \`flag\`.`,
          objective: 'Invia la build di Windows.',
          hints: ['Get-ComputerInfo con -Property OsBuildNumber.', 'Get-ComputerInfo -Property OsBuildNumber poi flag 26100'],
          answer: ['26100', '26100.2605'],
          success: `Build **26100**: Windows 11 24H2. Il fornitore conferma che il driver è compatibile. Quindi il problema non è il driver: cerchiamo altrove.`,
        },
        {
          kind: 'lesson',
          title: 'I servizi',
          body: `@teo: Un **servizio** è un programma che lavora in sottofondo, senza finestra, spesso dall'accensione. Windows ne ha decine: l'antivirus, gli aggiornamenti, il client DHCP che chiede l'indirizzo di rete. E la **coda di stampa**: il servizio **Spooler** (*Print Spooler*). Senza di lui, nessun programma riesce a stampare.

@teo: Ogni servizio ha due informazioni che contano:
- **Status**: com'è adesso. **Running** gira, **Stopped** è fermo
- **StartType**: come parte all'accensione. **Automatic** da solo, **Manual** quando qualcuno o qualcosa lo chiede, **Disabled** mai, nemmeno se lo chiedi

@teo: Un servizio fermo non è per forza un problema: molti stanno fermi in Manual finché non servono. Il segnale d'allarme è un servizio **che serve al lavoro** e non gira. Si vedono con \`Get-Service\`, e si filtrano come i processi:

\`\`\`
Get-Service | Where-Object Status -eq Stopped
\`\`\`

@teo: Questa è la forma corta di Where-Object, senza graffe: va bene per una condizione sola. La tabella di Get-Service mostra Status, Name e DisplayName. Lo **StartType** non c'è: per vederlo lo chiedi con Select-Object.`,
        },
        {
          kind: 'task',
          title: 'Chi è fermo',
          body: `Elenca i servizi **fermi** del PC della farmacia. Uno di loro spiega perché non si stampa: invia il suo **Name** con \`flag\`.`,
          objective: 'Invia il servizio fermo che blocca la stampa.',
          hints: ['Get-Service filtrato con Where-Object su Status uguale a Stopped.', 'Get-Service | Where-Object Status -eq Stopped poi flag Spooler'],
          answer: ['spooler', 'print spooler'],
          success: `**Spooler**, la coda di stampa. Gli altri due fermi sono normali: Fax non serve, e Remote Registry è bene che resti fermo. Ora la domanda è: perché lo Spooler è fermo?`,
        },
        {
          kind: 'task',
          title: 'Come parte',
          body: `Guarda nome, stato e **tipo di avvio** dello Spooler. Che StartType ha? Invialo con \`flag\`.`,
          objective: 'Invia lo StartType dello Spooler.',
          hints: ['Get-Service Spooler, poi Select-Object con Name,Status,StartType.', 'Get-Service Spooler | Select-Object Name,Status,StartType poi flag Disabled'],
          answer: ['disabled'],
          success: `**Disabled**. Non si è fermato da solo: qualcuno l'ha disattivato. Se provi \`Start-Service Spooler\`, Windows rifiuta: un servizio disabilitato non parte, nemmeno a mano.`,
        },
        {
          kind: 'lesson',
          title: 'Perché qualcuno lo aveva spento',
          body: `@teo: Nel registro dei lavori della farmacia c'è una nota di qualche mese fa, scritta da un tecnico di passaggio: "Disattivato Spooler per sicurezza". Aveva letto una notizia vera e l'ha applicata male.

?? Nel mondo reale, nel 2021, una falla chiamata **PrintNightmare** permetteva di prendere il controllo dei PC attraverso il servizio di stampa. Per un periodo il consiglio fu di spegnere lo Spooler **dove non serviva**, soprattutto sui server più delicati. Poi sono arrivati gli aggiornamenti che correggevano la falla.

@teo: Spegnerlo sul PC del banco di una farmacia, che stampa tutto il giorno, voleva dire rompere il lavoro. La lezione è doppia:
- una misura di sicurezza va applicata **dove ha senso**, non ovunque
- ogni modifica va **annotata**, con il motivo. È grazie a quella nota che oggi sappiamo cosa è successo in due minuti

@teo: La cura è in due passi. Prima si cambia il tipo di avvio con **Set-Service**, poi si avvia con **Start-Service**:

\`\`\`
Set-Service -Name Spooler -StartupType Automatic
Start-Service -Name Spooler
\`\`\`

@teo: Il PC è aggiornato, quindi la falla di allora è chiusa: riattivarlo è la scelta giusta. Nel ticket va scritto anche questo.`,
        },
        {
          kind: 'task',
          title: 'Riattiva il tipo di avvio',
          body: `Imposta lo Spooler perché parta **da solo** all'accensione.`,
          objective: 'Imposta lo Spooler in Automatic.',
          hints: ['Set-Service con -Name e -StartupType.', 'Set-Service -Name Spooler -StartupType Automatic'],
          state: (sh) => pcOf(sh)?.win.services.find((s) => s.Name === 'Spooler')?.StartType === 'Automatic',
          success: `Fatto. Ma il servizio è ancora fermo: il tipo di avvio vale dalla prossima accensione. Per adesso, va avviato a mano.`,
        },
        {
          kind: 'task',
          title: 'Avvia la coda di stampa',
          body: `Avvia lo Spooler adesso, e controlla che sia **Running**.`,
          objective: 'Avvia lo Spooler.',
          hints: ['Start-Service; con -PassThru ti mostra subito lo stato.', 'Start-Service -Name Spooler -PassThru'],
          state: (sh) => pcOf(sh)?.win.services.find((s) => s.Name === 'Spooler')?.Status === 'Running',
          success: `**Running**. Le ricette in coda escono una dopo l'altra. Nel ticket: "Spooler disabilitato da un intervento precedente (nota: PrintNightmare). PC aggiornato, riportato in Automatic e avviato. Stampa verificata."`,
        },
        {
          kind: 'lesson',
          title: 'Dalla console allo script',
          body: `@ilse: Ultima cosa, per oggi. Tutto quello che hai scritto si può salvare in un file con estensione **.ps1**: uno **script** di PowerShell. Lo si lancia e ripete i comandi, uguali, su un PC o su cento.

@ilse: Windows però, di serie, è prudente: il **criterio di esecuzione** (*execution policy*) può impedire di lanciare script, soprattutto quelli scaricati da Internet. Il messaggio "l'esecuzione di script è disabilitata nel sistema" vuol dire questo.

@ilse: Non si risolve spegnendo il controllo con il primo comando trovato in rete. Gli script si lanciano solo se sai **da dove vengono** e **cosa fanno**. Nel capitolo sui server scriverai il tuo primo script, uno che crea dieci account in un colpo.

@teo: E tu oggi hai fatto il tuo primo giro completo in PowerShell: cercare un cmdlet, leggere l'aiuto, filtrare oggetti, mettere in ordine file, riparare un servizio. Domani: utenti, gruppi e permessi.`,
        },
        {
          kind: 'quiz',
          title: 'Disabled',
          question: '`Start-Service Spooler` risponde con un errore: il servizio non può essere avviato. Get-Service dice StartType Disabled. Cosa fai?',
          options: ['Prima Set-Service -StartupType Automatic (o Manual), poi Start-Service', 'Riavvio il PC: si avvia da solo', 'Uso Restart-Service al posto di Start-Service', 'Reinstallo il driver della stampante'],
          correct: 0,
          explain: `Un servizio Disabled non parte in nessun modo, nemmeno con un riavvio o con Restart-Service. Si cambia prima il tipo di avvio con Set-Service, poi lo si avvia.`,
        },
        {
          kind: 'quiz',
          title: 'Manual non è un guasto',
          question: 'Get-Service mostra il servizio Fax fermo, con StartType Manual. Il cliente non usa il fax. È un problema?',
          options: ['No: Manual vuol dire che parte solo quando serve', 'Sì: tutti i servizi devono essere Running', 'Sì: va impostato su Automatic', 'Sì: va cancellato'],
          correct: 0,
          explain: `Molti servizi restano fermi in Manual finché un programma non li chiede. Il segnale d'allarme è un servizio che serve al lavoro e non gira, o uno che dovrebbe partire da solo (Automatic) ed è fermo.`,
        },
      ],
      recap: [
        ['Get-ComputerInfo -Property A,B', 'La scheda del PC: WindowsProductName, OsBuildNumber, CsModel'],
        ['servizio', 'Programma in sottofondo, senza finestra (Spooler = coda di stampa)'],
        ['Status', 'Running o Stopped: com\'è adesso'],
        ['StartType', 'Automatic, Manual, Disabled: come parte all\'accensione'],
        ['Set-Service -StartupType', 'Cambia il tipo di avvio'],
        ['Start-Service / Restart-Service', 'Avvia o riavvia; -PassThru mostra lo stato dopo'],
        ['.ps1', 'Uno script di PowerShell; la execution policy decide se si può lanciare'],
      ],
    },
  ],
};
