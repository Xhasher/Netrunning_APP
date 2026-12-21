// Campagna SUPPORTO IT WINDOWS · capitolo W6 · Manutenzione.
// Windows Update e il servizio spento, i requisiti di Windows 11 (TPM, UEFI, Secure Boot, disco GPT)
// e la conversione con mbr2gpt, le app con winget e lo spazio su disco, il backup con robocopy,
// BitLocker e la chiave di ripristino, l'ambiente e lo smaltimento.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { WinSystem } from '../engine/pwsh';
import { baseServices, registerPc, type WinAdapter, type WinOs } from '../engine/winos';
import { bdeKeysFor, type WinMaint } from '../engine/winmaint';
import type { Chapter } from '../game/types';

// ---------------------------------------------------------------- i PC dei clienti

const eth = (net: string): WinAdapter => ({
  name: 'Ethernet',
  kind: 'Ethernet',
  desc: 'Intel(R) Ethernet Connection (17) I219-V',
  mac: '3C-52-82-7A-10-C4',
  connected: true,
  dhcp: true,
  ipv4: `${net}.40`,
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
  manufacturer: 'Dell Inc.',
  model: 'OptiPlex 7010',
  cpu: 'Intel(R) Core(TM) i5-13500T @ 1,60GHz',
  ramMb: 16384,
  ramFreeMb: 9100,
  bios: 'Dell Inc. 1.14.0',
  installed: '12/05/2044, 09:30:11',
  boot: '15/12/2045, 08:10:02',
  uptimeDays: 0,
  domain: 'WORKGROUP',
  owner,
  hotfixes: ['KB5048667'],
  adapters: [eth(net)],
  disk: { totalGb: 476, freeGb: 210, label: 'Windows', serial: '7E21-04BC' },
  startup: [{ Name: 'Windows Security notification', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Basso', Key: 'HKLM', Value: 'SecurityHealth', Command: '%windir%\\system32\\SecurityHealthSystray.exe' }],
  ...over,
});

const sys = (TimeCreated: string, Id: number, LevelDisplayName: string, ProviderName: string, Message: string) => ({ TimeCreated, Id, LevelDisplayName, LogName: 'System', ProviderName, Message });

// PC-MARCHI: lo studio legale Marchi. Windows Update è fermo da marzo: qualcuno ha seguito una "guida per velocizzare il PC".
export const KB_NEW = 'KB5052093';
registerPc(() => ({
  hostname: 'PC-MARCHI',
  user: 'lmarchi',
  os: os('Studio Legale Marchi', '192.168.90', {
    hotfixes: ['KB5043080', 'KB5044284', 'KB5048667'],
    maint: {
      installed: { KB5043080: '10/12/2044', KB5044284: '14/01/2045', KB5048667: '11/03/2045' },
      pending: [
        { kb: KB_NEW, title: `2045-12 Aggiornamento cumulativo per Windows 11 Version 24H2 (${KB_NEW})`, kind: 'Security Update' },
        { kb: 'KB2267602', title: 'Aggiornamento dell\'intelligence di sicurezza per Microsoft Defender Antivirus - KB2267602 (versione 1.421.88.0)', kind: 'Definition' },
      ],
    },
  }),
  services: baseServices().map((s) => (s.Name === 'wuauserv' ? { ...s, Status: 'Stopped', StartType: 'Disabled' } : s)),
  files: {
    'Users\\lmarchi\\Desktop\\PC piu veloce - 10 trucchi.txt': '10 TRUCCHI PER UN PC PIU VELOCE (dal blog TurboTech)\n\n1. Disattiva gli effetti grafici\n2. Togli i programmi dall\'avvio\n3. Disattiva Windows Update: scarica roba di continuo e rallenta tutto!\n   Servizi > Windows Update > Tipo di avvio: Disabilitato\n4. Disattiva l\'antivirus quando giochi\n...\n',
  },
  events: [
    sys('11/03/2045 03:20:12', 19, 'Informazioni', 'Microsoft-Windows-WindowsUpdateClient', 'Installazione completata: è stato installato correttamente il seguente aggiornamento: 2045-03 Aggiornamento cumulativo per Windows 11 Version 24H2 (KB5048667).'),
    sys('12/03/2045 18:44:05', 7040, 'Informazioni', 'Service Control Manager', 'Il tipo di avvio del servizio Windows Update è stato modificato da Avvio manuale a Disabilitato.'),
    sys('15/12/2045 08:10:40', 7036, 'Informazioni', 'Service Control Manager', 'Il servizio Spooler di stampa è stato avviato.'),
  ],
}));

// PC-CORTI: l'autofficina Corti. Windows 10, firmware in modalità BIOS legacy, disco MBR.
registerPc(() => ({
  hostname: 'PC-CORTI',
  user: 'mcorti',
  os: os('Autofficina Corti', '192.168.91', {
    edition: 'Windows 10 Pro',
    version: '22H2',
    build: '19045.5247',
    manufacturer: 'HP',
    model: 'EliteDesk 800 G5',
    cpu: 'Intel(R) Core(TM) i5-9500 @ 3,00GHz',
    ramMb: 8192,
    ramFreeMb: 3900,
    bios: 'HP R01 Ver. 02.18.00',
    installed: '21/02/2040, 11:02:44',
    hotfixes: ['KB5046613'],
    disk: { totalGb: 238, freeGb: 96, label: 'Windows', serial: '1C4A-88D0' },
    maint: {
      installed: { KB5046613: '12/11/2045' },
      firmware: 'BIOS',
      secureBoot: false,
      tpm: { present: true, ready: true, spec: '2.0', maker: 'INTC' },
      disks: [{ n: 0, name: 'SAMSUNG MZVLB256HBHQ', media: 'SSD', bus: 'NVMe', sizeGb: 238, style: 'MBR' }],
    },
  }),
}));

// PC-BRUNI: l'agenzia viaggi Bruni. Disco pieno, programmi vecchi, una "barra degli sconti" nel browser.
registerPc(() => ({
  hostname: 'PC-BRUNI',
  user: 'cbruni',
  os: os('Agenzia Viaggi Bruni', '192.168.92', {
    disk: { totalGb: 238, freeGb: 6.3, label: 'Windows', serial: '3B07-1E95' },
    apps: [
      { Name: '7-Zip 23.01 (x64)', Publisher: 'Igor Pavlov', Version: '23.01', SizeMb: 6 },
      { Name: 'Mozilla Firefox (x64 it)', Publisher: 'Mozilla', Version: '128.0.2', SizeMb: 240 },
      { Name: 'Adobe Acrobat Reader (64-bit)', Publisher: 'Adobe', Version: '24.002.20933', SizeMb: 820 },
      { Name: 'VLC media player', Publisher: 'VideoLAN', Version: '3.0.21', SizeMb: 160 },
      { Name: 'Gestionale Viaggi Pro', Publisher: 'Tour Data Srl', Version: '11.4', SizeMb: 1400 },
      { Name: 'ShopSaver Toolbar', Publisher: 'ShopSaver Media Ltd', Version: '2.4.1', SizeMb: 38 },
    ],
    startup: [
      { Name: 'Windows Security notification', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Basso', Key: 'HKLM', Value: 'SecurityHealth', Command: '%windir%\\system32\\SecurityHealthSystray.exe' },
      { Name: 'ShopSaver Toolbar', Publisher: 'ShopSaver Media Ltd', Status: 'Abilitato', Impact: 'Medio', Key: 'HKCU', Value: 'ShopSaver', Command: '"C:\\Users\\cbruni\\AppData\\Roaming\\ShopSaver\\shopsaver.exe" /silent' },
    ],
    maint: {
      apps: [
        { name: '7-Zip 23.01 (x64)', id: '7zip.7zip', ver: '23.01', avail: '24.09', source: 'winget' },
        { name: 'Mozilla Firefox (x64 it)', id: 'Mozilla.Firefox.it', ver: '128.0.2', avail: '133.0.3', source: 'winget' },
        { name: 'Adobe Acrobat Reader (64-bit)', id: 'Adobe.Acrobat.Reader.64-bit', ver: '24.002.20933', avail: '24.005.20320', source: 'winget' },
        { name: 'VLC media player', id: 'VideoLAN.VLC', ver: '3.0.21', source: 'winget' },
        { name: 'Gestionale Viaggi Pro', id: 'ARP\\Machine\\X64\\GestViaggi', ver: '11.4', source: '' },
        { name: 'ShopSaver Toolbar', id: 'ARP\\User\\X86\\ShopSaver', ver: '2.4.1', source: '' },
      ],
      junkGb: 31.4,
      volumes: [{ letter: 'D', label: 'Archivio', fs: 'NTFS', type: 'Fixed', sizeGb: 931, freeGb: 402, disk: 1 }],
      disks: [
        { n: 0, name: 'KINGSTON SNV2S250G', media: 'SSD', bus: 'NVMe', sizeGb: 238, style: 'GPT' },
        { n: 1, name: 'ST1000DM010-2EP102', media: 'HDD', bus: 'SATA', sizeGb: 931, style: 'GPT' },
      ],
      frag: { C: 3, D: 27 },
    },
  }),
}));

// PC-GRECO: lo studio del commercialista Greco. Un portatile che gira tra clienti, senza backup né cifratura.
const DOCS = 'Users\\agreco\\Documents\\';
const doc = (name: string, text: string): [string, string] => [DOCS + name, text];
registerPc(() => ({
  hostname: 'PC-GRECO',
  user: 'agreco',
  os: os('Studio Greco Commercialisti', '192.168.93', {
    manufacturer: 'LENOVO',
    model: 'ThinkPad T14 Gen 4',
    cpu: 'Intel(R) Core(TM) i7-1355U @ 1,70GHz',
    maint: {
      tpm: { present: true, ready: true, spec: '2.0', maker: 'INTC' },
      volumes: [{ letter: 'E', label: 'BACKUP-USB', fs: 'NTFS', type: 'Removable', sizeGb: 931, freeGb: 928, disk: 1 }],
      disks: [
        { n: 0, name: 'SAMSUNG MZVL4512HBLU', media: 'SSD', bus: 'NVMe', sizeGb: 476, style: 'GPT' },
        { n: 1, name: 'WD Elements 25A3', media: 'HDD', bus: 'USB', sizeGb: 931, style: 'GPT' },
      ],
    },
  }),
  files: Object.fromEntries([
    doc('Clienti\\Bar Sport\\bilancio 2044.xlsx', 'Bilancio 2044 - Bar Sport snc\n'),
    doc('Clienti\\Bar Sport\\F24 novembre.pdf', 'Modello F24 - novembre 2045\n'),
    doc('Clienti\\Bar Sport\\visura camerale.pdf', 'Visura camerale\n'),
    doc('Clienti\\Fioreria Neri\\dichiarazione 2045.pdf', 'Dichiarazione dei redditi 2045\n'),
    doc('Clienti\\Fioreria Neri\\fatture ottobre.zip', 'archivio fatture\n'),
    doc('Clienti\\Ottica Sala\\bilancio 2044.xlsx', 'Bilancio 2044 - Ottica Sala\n'),
    doc('Clienti\\Ottica Sala\\contratto locazione.pdf', 'Contratto di locazione\n'),
    doc('Clienti\\Ottica Sala\\buste paga novembre.pdf', 'Buste paga - novembre\n'),
    doc('Clienti\\Ottica Sala\\IBAN dipendenti.xlsx', 'IBAN dei dipendenti\n'),
    doc('Clienti\\Panificio Riva\\F24 novembre.pdf', 'Modello F24\n'),
    doc('Clienti\\Panificio Riva\\registro IVA.xlsx', 'Registro IVA\n'),
    doc('Studio\\scadenzario 2046.xlsx', 'Scadenzario 2046\n'),
    doc('Studio\\tariffe.docx', 'Tariffe dello studio\n'),
    doc('Studio\\password home banking.txt', 'NON QUI. (Teo: da spostare nel gestore di password)\n'),
  ]),
}));

export const GRECO_KEY_ID = bdeKeysFor('PC-GRECO').keyId;

// ---------------------------------------------------------------- controlli

const winEv = (name: string, test?: (args: string[], ok: boolean) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `win:${name}` && (!test || test(ev.args, ev.ok));
const psEv = (name: string, test?: (args: string[], ok: boolean) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `ps:${name}` && (!test || test(ev.args, ev.ok));
const osOf = (sh: Shell) => (sh.system as WinSystem | null)?.os as WinOs | undefined;
const maint = (sh: Shell): WinMaint => osOf(sh)?.maint ?? {};
const wu = (sh: Shell) => (sh.system as WinSystem | null)?.win.services.find((s) => s.Name === 'wuauserv');
const GRECO_SRC = 'C:\\Users\\agreco\\Documents';

export const CHW6: Chapter = {
  id: 'chW6',
  code: 'W6',
  title: 'Manutenzione',
  subtitle: 'Aggiornamenti, Windows 11, app e dischi, backup e BitLocker: il PC che non si rompe',
  missions: [
    // ================================================================== W6.1
    {
      id: 'chW6-m1',
      title: 'Gli aggiornamenti',
      tagline: 'Lo studio Marchi non riceve aggiornamenti da nove mesi. Nessuno se n\'era accorto.',
      xp: 80,
      pc: 'PC-MARCHI',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Perché si aggiorna',
          body: `@teo: Fino a oggi abbiamo riparato PC rotti. Questo capitolo è l'altra metà del mestiere: la **manutenzione**, cioè fare in modo che non si rompano. Si comincia dalla cosa più importante e più trascurata: gli **aggiornamenti**.

@teo: Ogni programma ha errori. Alcuni sono innocui, altri sono **vulnerabilità**: buchi da cui un attaccante può entrare. Quando il produttore ne trova uno, pubblica una **patch**, cioè una correzione. Il punto delicato è che la patch dice a tutti, attaccanti compresi, dove stava il buco. Da quel giorno chi non aggiorna è un bersaglio facile, perché l'attacco è documentato.

@teo: È come il richiamo di un'auto: la casa scrive a tutti "il freno di questo modello può cedere, passate in officina". Chi ci va è a posto. Chi butta la lettera guida un'auto con un difetto che adesso conoscono tutti.

@teo: Come aggiorna Windows:
- gli aggiornamenti di sicurezza escono di regola il **secondo martedì del mese** (il Patch Tuesday), più quelli urgenti quando serve
- ogni mese arriva un **aggiornamento cumulativo**: contiene tutte le correzioni dei mesi prima, quindi basta l'ultimo per essere in pari
- ogni aggiornamento ha un numero che comincia con **KB** (Knowledge Base), per esempio \`KB5048667\`: è il nome con cui lo cerchi nei bollettini Microsoft
- una volta l'anno arriva l'**aggiornamento delle funzionalità**, la nuova versione di Windows (come 24H2): ogni versione riceve correzioni solo per un periodo limitato

@teo: Per sapere cosa è installato, in PowerShell c'è \`Get-HotFix\`: elenca gli aggiornamenti con il numero KB e la data di installazione. Le righe sono in ordine di installazione: **l'ultima riga è la più recente**.`,
        },
        {
          kind: 'task',
          title: 'L\'ultimo aggiornamento',
          body: `L'avvocato Marchi dice che "il PC si aggiorna da solo". Controlla: in che **data** è stato installato l'ultimo aggiornamento? Inviala con \`flag\` (gg/mm/aaaa).`,
          objective: 'Invia la data dell\'ultimo aggiornamento installato.',
          hints: ['Il cmdlet che elenca gli aggiornamenti installati: guarda la colonna InstalledOn dell\'ultima riga.', 'Get-HotFix'],
          answer: ['11/03/2045', '11/3/2045', '2045-03-11'],
          success: `**11 marzo 2045**. Oggi è il 15 dicembre: nove mesi senza un aggiornamento di sicurezza. Nove Patch Tuesday saltati, con decine di buchi pubblicati e mai chiusi su un PC che contiene le pratiche dei clienti di uno studio legale.`,
        },
        {
          kind: 'lesson',
          title: 'Il servizio Windows Update',
          body: `@teo: Windows Update non è una finestra: è un **servizio**, un programma che lavora in sottofondo. Hai già visto i servizi nel capitolo W2. Questo si chiama \`wuauserv\`. Ogni servizio ha due cose da guardare:
- lo **stato** (\`Status\`): adesso gira (Running) o è fermo (Stopped)?
- il **tipo di avvio** (\`StartType\`): **Automatic** parte all'accensione, **Manual** parte quando qualcuno lo chiama, **Disabled** non parte mai, nemmeno se Windows lo chiede

@teo: Per Windows Update il tipo normale è **Manual**: Windows lo sveglia da solo quando deve controllare. Se è **Disabled**, Windows prova a chiamarlo, non riesce e rinuncia. Il segno tipico è l'errore **0x80070422** nella pagina di Windows Update.

@teo: Perché qualcuno lo spegne? Quasi sempre per una "guida per velocizzare il PC" trovata in rete. Sul desktop di questo PC ce n'è una. Al punto 3 dice proprio di disattivare Windows Update. Nel Registro eventi, il 12 marzo, c'è la riga che lo conferma: "Il tipo di avvio del servizio Windows Update è stato modificato da Avvio manuale a Disabilitato".

@teo: \`Get-Service\` mostra lo stato ma non il tipo di avvio. Per vederli insieme si sceglie quali colonne mostrare con \`Select-Object\`, come hai fatto in W2: \`Get-Service wuauserv | Select-Object Name, Status, StartType\`.`,
        },
        {
          kind: 'task',
          title: 'Il servizio',
          body: `Guarda il servizio **wuauserv** con le colonne Name, Status e StartType. Che **tipo di avvio** ha? Invialo con \`flag\`.`,
          objective: 'Invia il tipo di avvio di wuauserv.',
          hints: ['Get-Service con il nome del servizio, poi | Select-Object con le tre colonne.', 'Get-Service wuauserv | Select-Object Name, Status, StartType'],
          answer: ['disabled', 'disabilitato'],
          success: `**Disabled**, e fermo. Finché resta così, Windows Update non può nemmeno controllare se ci sono aggiornamenti. Va rimesso com'era.`,
        },
        {
          kind: 'task',
          title: 'Rimettilo com\'era',
          body: `Riporta il tipo di avvio di **wuauserv** a **Manual**, quello normale per Windows Update.`,
          objective: 'Imposta wuauserv su avvio Manual.',
          hints: ['Set-Service con -Name e -StartupType.', 'Set-Service -Name wuauserv -StartupType Manual'],
          state: (sh) => ['Manual', 'Automatic'].includes(wu(sh)?.StartType ?? ''),
          success: `Fatto: adesso Windows può svegliare il servizio quando gli serve. Il tipo di avvio però non lo accende: dice solo **quando** può partire. Ora lo avviamo.`,
        },
        {
          kind: 'task',
          title: 'Avvialo',
          body: `Avvia il servizio **wuauserv**.`,
          objective: 'Avvia Windows Update.',
          hints: ['Il cmdlet che avvia un servizio.', 'Start-Service wuauserv'],
          state: (sh) => wu(sh)?.Status === 'Running',
          success: `Il servizio gira. Adesso Windows Update può fare il suo lavoro.`,
        },
        {
          kind: 'lesson',
          title: 'Scaricare, installare, riavviare',
          body: `@teo: Gli aggiornamenti si cercano e si installano da **Impostazioni › Windows Update**. Da riga di comando si apre con \`start ms-settings:windowsupdate\`: \`start\` apre un indirizzo come se l'avessi cliccato, e \`ms-settings:\` sono gli indirizzi delle pagine di Impostazioni.

@teo: Nella pagina ci sono "Verifica disponibilità aggiornamenti" e "Scarica e installa". Nel gioco li premiamo per te. Poi viene il punto che tutti sbagliano: molti aggiornamenti cambiano file che Windows sta usando, e quei file si possono sostituire solo da spento. Per questo, dopo l'installazione, la pagina dice **"Riavvio necessario"**: finché non riavvii, l'aggiornamento è installato solo a metà e il buco è ancora aperto.

@teo: Tre cose da insegnare al cliente:
- **Orario di attività**: Windows non riavvia da solo nelle ore in cui il PC si usa. Si impostano gli orari dello studio, e il riavvio avviene la sera
- **Sospendere** si può, per una settimana o poco più, per esempio durante una scadenza. Rimandare per mesi no
- gli **aggiornamenti facoltativi**, soprattutto i driver, non si installano tutti a occhi chiusi. Ricordi il driver Wi-Fi della ferramenta, nel capitolo W5?

@teo: In PowerShell il riavvio si fa con \`Restart-Computer\`, lo stesso di \`shutdown /r /t 0\`.`,
        },
        {
          kind: 'task',
          title: 'Cerca gli aggiornamenti',
          body: `Apri la pagina **Windows Update** delle Impostazioni e installa quello che trova.`,
          objective: 'Apri Windows Update e installa gli aggiornamenti.',
          hints: ['start e l\'indirizzo ms-settings della pagina di Windows Update.', 'start ms-settings:windowsupdate'],
          check: winEv('wu', (a) => a[0] === 'installed'),
          success: `Due aggiornamenti: l'**aggiornamento cumulativo** di dicembre, che contiene tutte le correzioni dei nove mesi saltati, e le definizioni dell'antivirus. Il cumulativo però aspetta il riavvio.`,
        },
        {
          kind: 'task',
          title: 'Il riavvio',
          body: `Riavvia il PC, così l'aggiornamento finisce di installarsi. (Lo studio è chiuso per pranzo: l'avvocato Marchi ha detto che si può.)`,
          objective: 'Riavvia il PC.',
          hints: ['Il cmdlet di PowerShell che riavvia il computer.', 'Restart-Computer'],
          check: psEv('restart-computer'),
          success: `"Configurazione degli aggiornamenti di Windows... 100%". Adesso controlliamo che risulti davvero installato.`,
        },
        {
          kind: 'task',
          title: 'La verifica',
          body: `Controlla di nuovo gli aggiornamenti installati. Qual è il numero **KB** di quello installato oggi? Invialo con \`flag\`.`,
          objective: 'Invia il KB dell\'aggiornamento installato oggi.',
          hints: ['Lo stesso cmdlet dell\'inizio: guarda l\'ultima riga.', 'Get-HotFix'],
          answer: [KB_NEW.toLowerCase(), KB_NEW.slice(2)],
          success: `**${KB_NEW}**, installato oggi. Le definizioni dell'antivirus non compaiono: non sono aggiornamenti di Windows, Defender le gestisce da solo. Nel ticket scrivi cosa hai trovato (servizio disabilitato da una guida trovata online, nove mesi senza patch), cosa hai fatto e cosa hai consigliato: cancellare la guida e non disattivare mai più gli aggiornamenti.`,
        },
        {
          kind: 'quiz',
          title: 'L\'errore 0x80070422',
          question: 'Windows Update mostra l\'errore 0x80070422. Qual è la prima cosa da controllare?',
          options: [
            'Che il servizio wuauserv non sia disabilitato',
            'Che il disco abbia ancora spazio libero sufficiente',
            'Che la data e l\'ora del PC siano corrette',
            'Che il firewall non blocchi Microsoft Update',
          ],
          correct: 0,
          explain: `0x80070422 vuol dire "il servizio non può partire perché è disabilitato". Lo spazio su disco e l'ora sbagliata danno altri errori.`,
        },
        {
          kind: 'quiz',
          title: 'Il riavvio rimandato',
          question: 'Un cliente rimanda il "Riavvio necessario" da tre settimane perché "tanto l\'aggiornamento è già scaricato". Cosa gli dici?',
          options: [
            'Che l\'aggiornamento si completa solo al riavvio: fino ad allora il buco resta aperto',
            'Che va bene così: l\'aggiornamento è attivo da quando è stato scaricato',
            'Che deve reinstallare Windows, perché un aggiornamento in sospeso lo danneggia',
            'Che il riavvio serve solo agli aggiornamenti delle funzionalità, non a quelli di sicurezza',
          ],
          correct: 0,
          explain: `Molti aggiornamenti sostituiscono file in uso, e si possono completare solo al riavvio. Si imposta l'orario di attività, così il riavvio avviene quando lo studio è chiuso.`,
        },
      ],
      recap: [
        ['Get-HotFix', 'Gli aggiornamenti installati, con il KB e la data'],
        ['Get-Service wuauserv | Select-Object Name, Status, StartType', 'Il servizio Windows Update: stato e tipo di avvio'],
        ['Set-Service -Name wuauserv -StartupType Manual', 'Il tipo di avvio normale per Windows Update'],
        ['Start-Service wuauserv', 'Avvia il servizio'],
        ['start ms-settings:windowsupdate', 'La pagina di Windows Update'],
        ['Restart-Computer', 'Riavvia: gli aggiornamenti in sospeso si completano'],
        ['0x80070422', 'Windows Update non parte: servizio disabilitato'],
      ],
    },

    // ================================================================== W6.2
    {
      id: 'chW6-m2',
      title: 'Verso Windows 11',
      tagline: 'L\'autofficina Corti ha ancora Windows 10. Si può aggiornare, o va cambiato il PC?',
      xp: 100,
      pc: 'PC-CORTI',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'La fine del supporto',
          body: `@ilse: Ogni versione di Windows ha una data di **fine del supporto**. Dopo quella data Microsoft non pubblica più aggiornamenti di sicurezza: il sistema funziona come prima, ma ogni buco scoperto da lì in poi resta aperto per sempre. Windows 10 ha passato quella data da tempo.

@ilse: È come un palazzo il cui amministratore se ne va: le luci si accendono ancora, ma se si rompe la serratura del portone nessuno la ripara più.

@ilse: Davanti a un PC fuori supporto ci sono tre strade:
- **aggiornarlo** a Windows 11, se l'hardware ha i requisiti. Per chi ha una licenza di Windows 10 è gratuito
- **sostituirlo**, se l'hardware non ce la fa
- pagare gli aggiornamenti di sicurezza estesi (\`ESU\`), solo per un periodo limitato: serve a prendere tempo, non è una soluzione

@ilse: Windows 11 chiede un hardware preciso:
- un processore a 64 bit, abbastanza recente da essere nell'elenco dei compatibili
- almeno 4 GB di RAM e 64 GB di disco
- un firmware **UEFI** con **Secure Boot**
- un chip **TPM 2.0**

@ilse: Si controlla uno per uno. Lo strumento "Controllo integrità PC" lo fa in un clic, ma dice solo sì o no. Noi vogliamo sapere **cosa** manca, perché alcune cose si sistemano e altre no. Il primo passo è sapere che Windows c'è adesso. L'hai già fatto nel capitolo W1 con \`Get-ComputerInfo\`. Con \`-Property\` scegli solo le voci che ti servono.`,
        },
        {
          kind: 'task',
          title: 'Che Windows è',
          body: `Guarda edizione, versione e memoria del PC. Che **versione** di Windows 10 è installata? Inviala con \`flag\`.`,
          objective: 'Invia la versione di Windows installata.',
          hints: ['Get-ComputerInfo con -Property WindowsProductName, WindowsVersion e CsTotalPhysicalMemory.', 'Get-ComputerInfo -Property WindowsProductName,WindowsVersion,CsTotalPhysicalMemory'],
          answer: ['22h2'],
          success: `**Windows 10 Pro 22H2**, l'ultima versione di Windows 10. La memoria è 8 GB, il doppio del minimo, e il disco è un SSD da 238 GB. Fin qui tutto a posto. Adesso i due requisiti che fanno cadere più PC: TPM e Secure Boot.`,
        },
        {
          kind: 'lesson',
          title: 'Il TPM',
          body: `@ilse: Il **TPM** è un piccolo chip di sicurezza sulla scheda madre, oppure una funzione dentro il processore. Custodisce le chiavi di cifratura in modo che non si possano copiare: anche chi smonta il disco non le trova. BitLocker e Windows Hello ci tengono dentro i loro segreti.

@ilse: È la cassetta di sicurezza della banca: la chiave della cassaforte di casa la tieni lì, non sotto lo zerbino.

@ilse: Esistono due versioni: la vecchia **1.2** e la **2.0**. Windows 11 vuole la 2.0. Sui PC degli ultimi anni c'è quasi sempre, ma a volte è **spenta nel firmware**: su Intel si chiama \`PTT\`, su \`AMD\` fTPM. In quel caso basta accenderla.

@ilse: Per vederlo:
- \`Get-Tpm\` dice se il TPM c'è (\`TpmPresent\`) ed è pronto (\`TpmReady\`)
- la console \`tpm.msc\` mostra anche la **versione specifica**, cioè 1.2 o 2.0`,
        },
        {
          kind: 'task',
          title: 'Il chip delle chiavi',
          body: `Apri la console di gestione del TPM. Che **versione specifica** ha il TPM di questo PC? Inviala con \`flag\`.`,
          objective: 'Invia la versione del TPM.',
          hints: ['La console del TPM ha un nome di tre lettere con .msc.', 'tpm.msc'],
          answer: ['2.0', '2'],
          success: `**TPM 2.0**, pronto per l'uso. Anche questo requisito c'è. Resta il firmware.`,
        },
        {
          kind: 'lesson',
          title: 'BIOS, UEFI e Secure Boot',
          body: `@ilse: Quando accendi il PC, prima di Windows parte il **firmware**: il programma sulla scheda madre che controlla l'hardware e decide da quale disco avviare. Ne esistono due generazioni:
- il **BIOS** "legacy": quello vecchio, nato negli anni '80, con molti limiti
- l'**UEFI**: quello moderno. Avvia più in fretta, gestisce dischi enormi e soprattutto ha il **Secure Boot**

@ilse: Il **Secure Boot** controlla che ogni programma caricato all'avvio sia firmato da qualcuno di fidato. Così blocca i bootkit, i malware che si installano prima di Windows e che l'antivirus non vede, perché partono prima di lui.

@ilse: Pensa al controllo dei documenti all'ingresso di un cantiere: chi non ha il cartellino non entra, anche se dice di essere un operaio.

@ilse: Molti PC UEFI hanno una modalità di compatibilità che finge di essere un BIOS, chiamata \`CSM\` o "Legacy". Spesso è accesa perché, quando il PC è stato installato, il disco era preparato alla vecchia maniera. In PowerShell:
- \`Confirm-SecureBootUEFI\` risponde **True** se Secure Boot è attivo e **False** se è spento
- se il PC si avvia in modalità BIOS dà invece un **errore**: "Cmdlet non supportato su questa piattaforma". Non è un guasto, è la risposta: Secure Boot non può esistere`,
        },
        {
          kind: 'task',
          title: 'Secure Boot',
          body: `Controlla Secure Boot su questo PC. Da quello che risponde, in che **modalità** si avvia il firmware? Invia \`bios\` o \`uefi\` con \`flag\`.`,
          objective: 'Invia la modalità del firmware.',
          hints: ['Il cmdlet che conferma Secure Boot: leggi bene l\'errore.', 'Confirm-SecureBootUEFI'],
          answer: ['bios', 'legacy', 'bios legacy', 'csm'],
          success: `**BIOS legacy**: il cmdlet non può nemmeno rispondere, perché in quella modalità Secure Boot non esiste. L'hardware è un EliteDesk del 2019, quindi UEFI ce l'ha. Il firmware però è impostato in modalità compatibilità. Perché? La risposta è nel disco.`,
        },
        {
          kind: 'lesson',
          title: 'MBR e GPT',
          body: `@ilse: Un disco, prima di contenere file, ha una **tabella delle partizioni**: l'indice che dice dove comincia e dove finisce ogni pezzo. Ce ne sono due tipi:
- **MBR**: il vecchio. Al massimo 4 partizioni principali e dischi fino a 2 TB, con un indice solo: se si rovina, il disco sembra vuoto
- **GPT**: il nuovo. Fino a 128 partizioni, dischi enormi e una copia di riserva dell'indice in fondo al disco

@ilse: La regola che conta oggi: **il BIOS avvia da MBR, l'UEFI avvia da GPT**. Un PC installato anni fa in modalità BIOS ha il disco MBR. Se accendi l'UEFI senza toccare il disco, Windows non parte più.

@ilse: È come cambiare la serratura della porta senza cambiare la chiave: la porta è più sicura, ma resti fuori.

@ilse: Lo stile del disco si legge con \`Get-Disk\`, nella colonna **PartitionStyle**.`,
        },
        {
          kind: 'task',
          title: 'Lo stile del disco',
          body: `Guarda i dischi del PC. Che **stile di partizione** ha il disco 0? Invialo con \`flag\`.`,
          objective: 'Invia lo stile di partizione del disco.',
          hints: ['Il cmdlet che elenca i dischi: colonna PartitionStyle.', 'Get-Disk'],
          answer: ['mbr'],
          success: `**MBR**. Ecco perché il firmware è in modalità BIOS: il disco è stato preparato così, e il firmware lo segue. Per arrivare a Windows 11 serve GPT, poi UEFI, poi Secure Boot. In quest'ordine.`,
        },
        {
          kind: 'lesson',
          title: 'Convertire senza cancellare',
          body: `@ilse: Una volta, per passare da MBR a GPT bisognava cancellare tutto e reinstallare. Windows ha uno strumento che lo fa **senza perdere i dati**: \`mbr2gpt\`. Lavora in due tempi:
1. \`mbr2gpt /validate /allowFullOS\` **controlla** che il disco si possa convertire, senza cambiare niente
2. \`mbr2gpt /convert /allowFullOS\` **converte**: crea la partizione di avvio per l'UEFI e riscrive l'indice

@ilse: \`/allowFullOS\` serve perché lo strumento è fatto per l'ambiente di ripristino, con Windows spento. Da Windows acceso va chiesto esplicitamente.

@ilse: Senza i dati non si fa niente. Lo strumento è affidabile, ma stai riscrivendo l'indice del disco: se va via la corrente a metà, il disco non si avvia più. Ieri Teo ha fatto un'**immagine completa** del disco su un disco esterno. Prima di ogni operazione sul disco: backup.

@ilse: Dopo la conversione, il firmware va passato a UEFI e il Secure Boot va acceso. Si fa nelle impostazioni del firmware, il "BIOS", quelle che si aprono premendo F2, F10 o Canc all'accensione: ogni marca ha il suo tasto. Da Windows c'è un modo più comodo: \`shutdown /r /fw /t 0\` riavvia ed entra direttamente nel firmware.`,
        },
        {
          kind: 'task',
          title: 'La prova',
          body: `Controlla che il disco si possa convertire in GPT, senza cambiare niente.`,
          objective: 'Valida la conversione del disco.',
          hints: ['mbr2gpt con /validate, e il permesso di lavorare da Windows acceso.', 'mbr2gpt /validate /allowFullOS'],
          check: winEv('mbr2gpt', (a, ok) => ok && a[0] === 'validate'),
          success: `"Validation completed successfully": la struttura del disco va bene per la conversione. Il backup c'è. Si converte.`,
        },
        {
          kind: 'task',
          title: 'La conversione',
          body: `Converti il disco da MBR a GPT.`,
          objective: 'Converti il disco in GPT.',
          hints: ['Lo stesso comando, con /convert al posto di /validate.', 'mbr2gpt /convert /allowFullOS'],
          check: winEv('mbr2gpt', (a, ok) => ok && a[0] === 'convert'),
          success: `"Conversion completed successfully". E subito dopo l'avviso più importante: "Before the new system can boot properly you need to switch the firmware to boot to UEFI mode!". Adesso il disco è GPT, ma il firmware è ancora in modalità BIOS.`,
        },
        {
          kind: 'task',
          title: 'Il firmware',
          body: `Riavvia direttamente nelle impostazioni del firmware, per passarlo a UEFI e accendere Secure Boot.`,
          objective: 'Riavvia nel firmware.',
          hints: ['shutdown con /r, /fw e /t 0.', 'shutdown /r /fw /t 0'],
          state: (sh) => maint(sh).firmware === 'UEFI' && maint(sh).secureBoot === true,
          success: `Boot Mode da Legacy a UEFI, il CSM spento, il Secure Boot acceso, poi F10 per salvare. Windows riparte dal disco GPT. Ultimo controllo.`,
        },
        {
          kind: 'task',
          title: 'Il controllo',
          body: `Verifica che adesso Secure Boot risulti attivo.`,
          objective: 'Conferma Secure Boot.',
          hints: ['Lo stesso cmdlet di prima: adesso deve rispondere senza errori.', 'Confirm-SecureBootUEFI'],
          check: psEv('secureboot', (a) => a[0] === 'true'),
          success: `**True**. Il PC ha tutti i requisiti: processore, memoria, disco, TPM 2.0, UEFI e Secure Boot. Domani mattina si aggiorna a Windows 11.`,
        },
        {
          kind: 'lesson',
          title: 'Aggiornare: sul posto o da zero',
          body: `@ilse: Ci sono due modi di passare a una nuova versione di Windows:
- **aggiornamento sul posto** (in-place): Windows si aggiorna sopra quello vecchio. Programmi, impostazioni e file restano. Si fa da Windows Update o con l'installazione lanciata da Windows. È la strada normale
- **installazione pulita**: si cancella la partizione e si installa da zero, avviando il PC da una chiavetta \`USB\` preparata con lo strumento di Microsoft. Il sistema è più pulito, ma vanno reinstallati tutti i programmi e rimessi i dati dal backup

@ilse: L'installazione pulita si sceglie quando il vecchio Windows è pieno di problemi, quando c'è stato un malware serio, o quando il PC passa a un'altra persona. Se Windows è sano, conviene l'aggiornamento sul posto.

@ilse: Altre cose da sapere per l'installazione:
- con tanti PC uguali non si installa a mano uno per uno: si prepara un'**immagine** e la si distribuisce, anche dalla rete. L'avvio da rete si chiama \`PXE\`
- molti PC hanno una **partizione di ripristino** del produttore, per tornare a Windows "come uscito dalla fabbrica"
- il **file system** delle partizioni di Windows è NTFS. Le chiavette usano spesso \`FAT32\`, che non accetta file più grandi di 4 GB, oppure \`exFAT\`, che non ha quel limite

@ilse: In entrambi i casi, prima di cominciare: **backup**, controllo che i programmi del cliente funzionino sulla nuova versione, e la chiave di BitLocker a portata di mano, se il disco è cifrato. Dopo: driver, attivazione di Windows e una prova con l'utente.`,
        },
        {
          kind: 'quiz',
          title: 'Prima l\'uno o l\'altro',
          question: 'Un PC ha il firmware in modalità BIOS e il disco MBR. In che ordine si arriva a Secure Boot?',
          options: [
            'Backup, conversione del disco in GPT, poi firmware in UEFI e Secure Boot',
            'Firmware in UEFI e Secure Boot, poi conversione del disco in GPT e backup',
            'Secure Boot acceso subito, il disco MBR si converte da solo al primo avvio',
            'Reinstallazione completa di Windows: non esiste un modo per convertire il disco',
          ],
          correct: 0,
          explain: `Il firmware UEFI avvia solo da dischi GPT: se cambi prima il firmware, Windows non parte. E il backup viene prima di tutto, perché si riscrive l'indice del disco.`,
        },
        {
          kind: 'quiz',
          title: 'Sul posto o da zero',
          question: 'Il PC di un cliente funziona bene, ha i requisiti e tanti programmi configurati. Come lo porti a Windows 11?',
          options: [
            'Con un aggiornamento sul posto: programmi e file restano, dopo un backup',
            'Con un\'installazione pulita, perché un aggiornamento lascia sempre problemi',
            'Clonando il disco di un altro PC già aggiornato a Windows 11',
            'Aspettando che Windows 10 si aggiorni da solo alla fine del supporto',
          ],
          correct: 0,
          explain: `Se Windows è sano, l'aggiornamento sul posto tiene programmi e impostazioni e fa risparmiare ore. L'installazione pulita serve quando il sistema è da rifare.`,
        },
      ],
      recap: [
        ['Get-ComputerInfo -Property WindowsProductName,WindowsVersion', 'Edizione e versione di Windows'],
        ['tpm.msc · Get-Tpm', 'Il TPM: c\'è, è pronto, versione 1.2 o 2.0'],
        ['Confirm-SecureBootUEFI', 'True, False, o errore se il firmware è in modalità BIOS'],
        ['Get-Disk', 'Lo stile del disco: MBR o GPT'],
        ['mbr2gpt /validate /allowFullOS', 'Controlla se il disco si può convertire'],
        ['mbr2gpt /convert /allowFullOS', 'Converte in GPT senza cancellare i dati'],
        ['shutdown /r /fw /t 0', 'Riavvia nelle impostazioni del firmware'],
      ],
    },

    // ================================================================== W6.3
    {
      id: 'chW6-m3',
      title: 'Le app e lo spazio',
      tagline: 'All\'agenzia Bruni il disco è pieno, i programmi sono vecchi e nel browser è comparsa una barra di "sconti".',
      xp: 100,
      pc: 'PC-BRUNI',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Anche i programmi si aggiornano',
          body: `@teo: Windows Update aggiorna Windows, e Office se c'è. Gli altri programmi no: il browser, il lettore di PDF, il programma per gli archivi compressi. Proprio quelli sono tra le porte d'ingresso preferite dagli attaccanti, perché aprono file che arrivano da fuori: un PDF in un'email, un archivio scaricato.

@teo: Aggiornarli a mano uno per uno richiede un'ora. Windows ha un **gestore di pacchetti**, \`winget\`: un programma che conosce un catalogo di applicazioni e sa installarle e aggiornarle da riga di comando. È l'equivalente di quello che hai usato su Linux.

@teo: I comandi che servono:
- \`winget list\` elenca le app installate, con la colonna **Disponibile** quando c'è una versione nuova
- \`winget upgrade\` mostra solo quelle da aggiornare
- \`winget upgrade --id ID\` ne aggiorna una, \`winget upgrade --all\` tutte
- \`winget uninstall\` seguito dall'ID, o da una parte del nome, la disinstalla

@teo: La colonna **Origine** dice da dove viene il pacchetto. "winget" vuol dire che sta nel catalogo e winget sa aggiornarlo. Vuota vuol dire che il programma è stato installato a mano: winget lo vede ma non sa aggiornarlo. I gestionali di solito sono così: si aggiornano con il loro fornitore, e mai a ridosso di una scadenza.`,
        },
        {
          kind: 'task',
          title: 'L\'inventario',
          body: `Elenca le app installate. Una non ha niente a che fare con il lavoro di un'agenzia viaggi, e non viene dal catalogo. Invia la prima parola del suo nome con \`flag\`.`,
          objective: 'Invia il nome dell\'app sospetta.',
          hints: ['winget con il verbo che elenca le app.', 'winget list'],
          answer: ['shopsaver', 'shopsaver toolbar'],
          success: `**ShopSaver Toolbar**: la "barra degli sconti". Torniamo su di lei tra poco. Intanto, nella colonna Disponibile ci sono diversi numeri.`,
        },
        {
          kind: 'task',
          title: 'Cosa c\'è da aggiornare',
          body: `Mostra solo le app per cui c'è una versione nuova. **Quante** sono? Invia il numero con \`flag\`.`,
          objective: 'Invia quanti aggiornamenti sono disponibili.',
          hints: ['winget con il verbo che aggiorna, senza altro.', 'winget upgrade'],
          answer: ['3'],
          success: `**3**: 7-Zip, Firefox e Acrobat Reader. Tutti e tre aprono file che arrivano dall'esterno: sono i primi da aggiornare.`,
        },
        {
          kind: 'task',
          title: 'Uno alla volta',
          body: `Aggiorna solo **7-Zip**, indicandolo con il suo ID.`,
          objective: 'Aggiorna 7-Zip con winget.',
          hints: ['winget upgrade --id e l\'ID che vedi nella colonna ID.', 'winget upgrade --id 7zip.7zip'],
          check: winEv('winget', (a, ok) => ok && a[0] === 'upgrade' && a[1] === '7zip.7zip'),
          success: `Scaricato, **hash verificato**, installato. winget controlla l'impronta del file scaricato prima di eseguirlo: se qualcuno l'avesse manomesso lungo la strada, si fermerebbe.`,
        },
        {
          kind: 'task',
          title: 'Tutti gli altri',
          body: `Aggiorna in un colpo tutte le app che hanno una versione nuova nel catalogo.`,
          objective: 'Aggiorna tutte le app del catalogo.',
          hints: ['winget upgrade con l\'opzione per tutte.', 'winget upgrade --all'],
          state: (sh) => !(maint(sh).apps ?? []).some((a) => a.avail && a.source),
          success: `Firefox e Acrobat aggiornati. Il gestionale non è stato toccato: non viene dal catalogo, e va bene così. Lo aggiorna il suo fornitore.`,
        },
        {
          kind: 'lesson',
          title: 'I programmi indesiderati',
          body: `@teo: La barra degli sconti non è un virus nel senso classico. È un **programma potenzialmente indesiderato**: arriva "in regalo" dentro l'installazione di un altro programma gratuito, con una casella già spuntata che nessuno legge. Poi si piazza nel browser, mostra pubblicità, a volte cambia il motore di ricerca e raccoglie quello che cerchi. In inglese si chiama \`PUP\`, o adware quando vive di pubblicità.

@teo: È il volantino infilato nella cassetta della posta insieme alla bolletta: non l'hai chiesto, è arrivato insieme a una cosa che volevi.

@teo: Come si riconosce:
- un produttore che nessuno conosce e un nome come "Saver", "Coupon", "Optimizer", "Search"
- **nessuno ricorda di averlo installato**
- parte all'avvio, anche se non serve a niente per il lavoro

@teo: Si toglie con la disinstallazione normale, che qui facciamo con \`winget uninstall\`. Poi si controlla che sia sparito anche dall'avvio, e si spiega all'utente di installare i programmi solo dai siti ufficiali, leggendo le caselle.`,
        },
        {
          kind: 'task',
          title: 'Via la barra',
          body: `Disinstalla **ShopSaver Toolbar** con winget.`,
          objective: 'Disinstalla ShopSaver.',
          hints: ['winget uninstall seguito da una parte del nome basta, se indica un\'app sola.', 'winget uninstall ShopSaver'],
          check: winEv('winget', (a, ok) => ok && a[0] === 'uninstall' && /shopsaver/i.test(a[1])),
          success: `Disinstallata. Con lei è sparita anche la sua voce di avvio. Adesso il problema più visibile: il disco pieno.`,
        },
        {
          kind: 'lesson',
          title: 'Lo spazio su disco',
          body: `@teo: Un disco di sistema quasi pieno rallenta tutto. Windows ha bisogno di spazio libero per la memoria virtuale, per i file temporanei e soprattutto per gli **aggiornamenti**, che falliscono se non hanno dove scaricarsi. Una regola pratica: sotto il **10-15%** di spazio libero cominciano i problemi.

@teo: \`Get-Volume\` mostra le unità con la lettera, lo spazio libero (**SizeRemaining**) e il totale (**Size**). \`Get-Volume -DriveLetter C\` mostra solo quella.

@teo: Per liberare spazio senza rischi c'è **Pulizia disco**, \`cleanmgr\`. Toglie solo file che Windows sa ricostruire o che non usa più: file temporanei, il Cestino, i vecchi file degli aggiornamenti già installati. \`cleanmgr\` da solo mostra cosa può liberare, \`cleanmgr /d C: /verylowdisk\` pulisce con le scelte predefinite.

@teo: Cosa **non** si fa mai: cancellare a mano file dentro \`C:\\Windows\` perché "sono tanti GB". La cartella WinSxS sembra enorme, ma è l'archivio dei componenti che hai visto nel capitolo W5. Se la svuoti a mano, Windows non si ripara più.`,
        },
        {
          kind: 'task',
          title: 'Quanto spazio resta',
          body: `Guarda il volume **C:**. Quanti GB liberi restano? Invia il numero con \`flag\`.`,
          objective: 'Invia lo spazio libero su C: in GB.',
          hints: ['Get-Volume con -DriveLetter: colonna SizeRemaining.', 'Get-Volume -DriveLetter C'],
          answer: ['6.3', '6,3', '6.3 gb', '6,3 gb'],
          success: `**6,3 GB** su 238: meno del 3%. Con così poco spazio l'aggiornamento di Windows del mese prossimo fallirà, e già adesso il PC rallenta.`,
        },
        {
          kind: 'task',
          title: 'Pulizia',
          body: `Pulisci il disco C: con le scelte predefinite di Pulizia disco.`,
          objective: 'Esegui Pulizia disco su C:.',
          hints: ['cleanmgr con /d per l\'unità e /verylowdisk.', 'cleanmgr /d C: /verylowdisk'],
          check: winEv('cleanmgr'),
          success: `Liberati oltre **31 GB** di file temporanei, Cestino e residui di vecchi aggiornamenti, senza toccare un solo documento. Adesso c'è respiro.`,
        },
        {
          kind: 'lesson',
          title: 'SSD e HDD',
          body: `@teo: Non tutti i dischi sono uguali, e non si curano allo stesso modo:
- l'**HDD** è il disco meccanico: piatti che girano e una testina che si sposta. Quando un file è sparso in tanti pezzi lontani, la **frammentazione**, la testina fa avanti e indietro e tutto rallenta. La cura è **deframmentare**: rimettere i pezzi in fila
- l'**SSD** è fatto di memoria, senza parti in movimento: ogni blocco si legge alla stessa velocità, quindi la frammentazione non rallenta niente. Però ogni cella sopporta un numero limitato di scritture. Ha bisogno invece del **TRIM**: Windows gli dice quali blocchi sono stati liberati, così l'SSD li ripulisce in anticipo e resta veloce

@teo: L'HDD è una biblioteca con un solo bibliotecario a piedi: se i volumi di una collana sono su scaffali diversi, cammina tanto. L'SSD è una biblioteca dove ogni libro arriva con la posta pneumatica, da qualunque scaffale: l'ordine non conta.

@teo: **Deframmentare un SSD è inutile e lo consuma**. Windows lo sa: lo strumento "Deframmenta e ottimizza unità" fa da solo la cosa giusta, ogni settimana. A noi tocca sapere quale disco è quale:
- \`Get-PhysicalDisk\` mostra il tipo nella colonna **MediaType**
- \`Optimize-Volume -DriveLetter C -ReTrim\` per un SSD
- \`Optimize-Volume -DriveLetter D -Analyze\` misura la frammentazione di un HDD, e \`-Defrag\` la toglie

@teo: Aggiungi \`-Verbose\` per vedere il resoconto.`,
        },
        {
          kind: 'task',
          title: 'Che dischi sono',
          body: `Guarda i dischi fisici del PC. Di che **tipo** è il disco 1, quello dell'archivio? Invialo con \`flag\`.`,
          objective: 'Invia il tipo del disco 1.',
          hints: ['Get-PhysicalDisk: colonna MediaType.', 'Get-PhysicalDisk'],
          answer: ['hdd'],
          success: `Il disco 0, con Windows, è un **SSD** NVMe. Il disco 1, l'archivio D:, è un **HDD** meccanico da 1 TB, collegato via \`SATA\`. Due dischi, due cure diverse.`,
        },
        {
          kind: 'task',
          title: 'L\'SSD',
          body: `Ottimizza l'unità **C:** nel modo giusto per un SSD, con il resoconto.`,
          objective: 'Esegui il retrim di C:.',
          hints: ['Optimize-Volume con -DriveLetter, l\'opzione per gli SSD e -Verbose.', 'Optimize-Volume -DriveLetter C -ReTrim -Verbose'],
          check: psEv('optimize', (a) => a[0] === 'C' && a[1] === 'retrim'),
          success: `Retrim completato: l'SSD sa quali blocchi può ripulire, compresi i 31 GB appena liberati.`,
        },
        {
          kind: 'task',
          title: 'L\'archivio',
          body: `Misura la frammentazione dell'unità **D:**. Che percentuale risulta? Invia il numero con \`flag\`.`,
          objective: 'Invia la frammentazione di D:.',
          hints: ['Optimize-Volume con -DriveLetter D, -Analyze e -Verbose.', 'Optimize-Volume -DriveLetter D -Analyze -Verbose'],
          answer: ['27', '27%'],
          success: `**27%**, e lo strumento stesso consiglia di deframmentare. Su un HDD che contiene anni di pratiche, si sente.`,
        },
        {
          kind: 'task',
          title: 'In fila',
          body: `Deframmenta l'unità **D:**.`,
          objective: 'Deframmenta D:.',
          hints: ['Optimize-Volume con -DriveLetter D e -Defrag.', 'Optimize-Volume -DriveLetter D -Defrag -Verbose'],
          check: psEv('optimize', (a) => a[0] === 'D' && a[1] === 'defrag'),
          success: `Frammentazione 0%. In un'ora l'agenzia ha programmi aggiornati, niente barra degli sconti, 37 GB liberi e due dischi curati ognuno a modo suo. Nel ticket scrivi anche cosa controllare ogni mese: aggiornamenti delle app e spazio libero.`,
        },
        {
          kind: 'quiz',
          title: 'Deframmentare l\'SSD',
          question: 'Un collega propone di deframmentare ogni settimana l\'SSD di un portatile "per tenerlo veloce". Cosa gli rispondi?',
          options: [
            'Che su un SSD non serve e consuma le celle: per gli SSD si usa il TRIM',
            'Che va bene, ma solo se l\'SSD ha più del 50% di frammentazione',
            'Che va fatto ogni giorno, perché gli SSD si frammentano più degli HDD',
            'Che bisogna prima convertire l\'SSD in HDD con Gestione disco',
          ],
          correct: 0,
          explain: `Su un SSD ogni blocco si legge alla stessa velocità: l'ordine dei pezzi non conta. Le scritture in più accorciano la vita del disco. Il TRIM, invece, lo mantiene veloce.`,
        },
        {
          kind: 'quiz',
          title: 'La casella già spuntata',
          question: 'Come arriva di solito un programma potenzialmente indesiderato come una barra degli sconti?',
          options: [
            'Dentro l\'installazione di un altro programma gratuito, con una casella già spuntata',
            'Da Windows Update, insieme all\'aggiornamento cumulativo di sicurezza del mese',
            'Da solo, attraverso una vulnerabilità del firewall di Windows lasciato acceso',
            'Dal catalogo ufficiale di winget, quando qualcuno lancia winget upgrade --all',
          ],
          correct: 0,
          explain: `I programmi indesiderati viaggiano "in regalo" negli installatori di programmi gratuiti. Si evitano scaricando solo dai siti ufficiali e leggendo ogni casella prima di premere Avanti.`,
        },
      ],
      recap: [
        ['winget list', 'Le app installate, con le versioni disponibili'],
        ['winget upgrade', 'Solo le app da aggiornare'],
        ['winget upgrade --id ID · --all', 'Aggiorna un\'app, o tutte quelle del catalogo'],
        ['winget uninstall NOME', 'Disinstalla un\'app'],
        ['Get-Volume -DriveLetter C', 'Lo spazio libero dell\'unità'],
        ['cleanmgr /d C: /verylowdisk', 'Pulizia disco con le scelte predefinite'],
        ['Get-PhysicalDisk', 'SSD o HDD (MediaType)'],
        ['Optimize-Volume -DriveLetter C -ReTrim', 'TRIM per gli SSD; -Defrag per gli HDD'],
      ],
    },

    // ================================================================== W6.4
    {
      id: 'chW6-m4',
      title: 'Backup e BitLocker',
      tagline: 'Il portatile del commercialista Greco gira tra i clienti con i dati di tutti. Senza una copia, e senza cifratura.',
      xp: 110,
      pc: 'PC-GRECO',
      console: 'cmd',
      steps: [
        {
          kind: 'lesson',
          title: 'Il backup',
          body: `@ilse: Ogni disco prima o poi si rompe. Un portatile si perde, si fa cadere, si bagna. Un ransomware cifra tutto. Contro queste cose c'è una sola difesa: il **backup**, una copia dei dati in un altro posto.

@ilse: La regola che usano tutti i professionisti è la **3-2-1**:
- **3** copie dei dati: l'originale più due copie
- su **2** supporti diversi, per esempio il disco del PC e un disco esterno
- **1** copia fuori sede, in un altro edificio o nel cloud. Se brucia l'ufficio, la copia fuori sede si salva

@ilse: Tre tipi di backup, da riconoscere all'esame:
- **completo**: copia tutto, ogni volta. Semplice da ripristinare, lento e pesante
- **incrementale**: copia solo quello che è cambiato dall'**ultimo backup**, di qualunque tipo. Velocissimo, ma per ripristinare servono il completo più tutti gli incrementali in fila
- **differenziale**: copia quello che è cambiato dall'**ultimo completo**. Cresce ogni giorno, ma per ripristinare bastano il completo e l'ultimo differenziale

@ilse: Due trappole. Un backup **mai provato** non è un backup: ogni tanto si ripristina un file per davvero. E una cartella **sincronizzata** nel cloud non è un backup: se cancelli un file, o se un ransomware lo cifra, la modifica si copia ovunque in pochi secondi.

@ilse: Prima di copiare, guardiamo cosa c'è da copiare. \`tree /f\` disegna le cartelle con i file dentro: l'hai visto nel capitolo W1.`,
        },
        {
          kind: 'task',
          title: 'Cosa c\'è da salvare',
          body: `Disegna l'albero della cartella **Documenti** del commercialista, con i file. Quante **cartelle di clienti** ci sono dentro \`Clienti\`? Invia il numero con \`flag\`.`,
          objective: 'Invia quante cartelle di clienti ci sono.',
          hints: ['tree con /f e il percorso della cartella Documents.', `tree /f ${GRECO_SRC}`],
          answer: ['4'],
          success: `**4 clienti**, con bilanci, F24, buste paga, IBAN dei dipendenti. E in \`Studio\` un file che si chiama "password home banking.txt": Teo ci ha già scritto dentro di spostarlo in un gestore di password. Tutto questo esiste in una sola copia, su un portatile che viaggia in macchina.`,
        },
        {
          kind: 'lesson',
          title: 'robocopy',
          body: `@ilse: Per copiare cartelle intere, il comando di Windows fatto apposta è \`robocopy\` ("robust copy"): se un file è bloccato riprova, mantiene date e attributi e, soprattutto, **salta i file già copiati e uguali**. Così la seconda volta copia solo le novità: è un backup incrementale fatto con un comando.

@ilse: La forma base è \`robocopy ORIGINE DESTINAZIONE /E\`:
- **/E** copia anche le sottocartelle, comprese quelle vuote. Senza, copia solo i file della prima cartella
- **/L** è la **prova generale**: mostra cosa farebbe, senza copiare niente. Si usa sempre la prima volta
- **/MIR** rende la destinazione **identica** all'origine: copia le novità e **cancella** dalla destinazione quello che nell'origine non c'è più

@ilse: Il disco esterno del commercialista è collegato come unità **E:**, con l'etichetta BACKUP-USB. La destinazione sarà \`E:\\Backup\\Documenti\`.`,
        },
        {
          kind: 'task',
          title: 'La prova generale',
          body: `Prova la copia della cartella Documenti verso \`E:\\Backup\\Documenti\`, con le sottocartelle, **senza copiare niente**. Quanti file verrebbero copiati? Invia il numero con \`flag\`.`,
          objective: 'Invia quanti file verrebbero copiati.',
          hints: ['robocopy origine destinazione, con /E per le sottocartelle e /L per la prova.', `robocopy ${GRECO_SRC} E:\\Backup\\Documenti /E /L`],
          answer: ['14'],
          success: `**14 file**: tutti quelli che hai visto nell'albero. Sorgente e destinazione sono giuste. Adesso si copia davvero.`,
        },
        {
          kind: 'task',
          title: 'La copia',
          body: `Ora copia davvero la cartella Documenti, con le sottocartelle, su \`E:\\Backup\\Documenti\`.`,
          objective: 'Copia i documenti sul disco esterno.',
          hints: ['Lo stesso comando, senza /L.', `robocopy ${GRECO_SRC} E:\\Backup\\Documenti /E`],
          check: winEv('robocopy', (a, ok) => ok && a[3] !== 'L' && Number(a[2]) > 0),
          success: `14 file copiati. Prima copia fatta: adesso esistono due copie, su due supporti diversi. Per la regola 3-2-1 manca quella fuori sede: lo studio la aggiungerà con un servizio di backup nel cloud.`,
        },
        {
          kind: 'task',
          title: 'Il secondo giro',
          body: `Lancia di nuovo la stessa copia, come se fosse il backup di domani. Guarda la colonna **Copiati**.`,
          objective: 'Rilancia la copia.',
          hints: ['Lo stesso comando di prima, identico.', `robocopy ${GRECO_SRC} E:\\Backup\\Documenti /E`],
          check: winEv('robocopy', (a, ok) => ok && a[3] !== 'L' && a[2] === '0'),
          success: `**0 copiati, 14 ignorati**: i file in destinazione sono già uguali, e robocopy non li ricopia. Domani copierà solo quello che il commercialista ha cambiato. Ultimo passo: il disco esterno si **scollega** e si mette via. Un disco sempre collegato, il giorno del ransomware, viene cifrato insieme a tutto il resto.`,
        },
        {
          kind: 'quiz',
          title: 'Lo specchio',
          question: 'Un cliente fa il backup ogni sera con robocopy /MIR. Una mattina un ransomware cifra i suoi documenti, e lui se ne accorge solo dopo il backup della sera. Cosa è successo alla copia?',
          options: [
            'Lo specchio ha copiato i file cifrati sopra quelli buoni: anche la copia è persa',
            'Niente: /MIR non copia mai i file che sono stati modificati da un ransomware',
            'La copia è salva, perché robocopy salta sempre i file già presenti in destinazione',
            'robocopy si è fermato da solo, perché i file cifrati non si possono leggere',
          ],
          correct: 0,
          explain: `/MIR rende la destinazione identica all'origine, errori compresi. Per questo servono più versioni dei file, e una copia scollegata o fuori sede che il ransomware non può raggiungere.`,
        },
        {
          kind: 'lesson',
          title: 'BitLocker',
          body: `@ilse: Il backup protegge dalla perdita dei dati. Resta l'altro rischio del portatile: il **furto**. La password di Windows non protegge il disco. Chi ruba il PC smonta il disco, lo collega a un altro computer e legge tutto: bilanci, IBAN, dichiarazioni dei redditi.

@ilse: **BitLocker** cifra l'intero disco: senza la chiave, il contenuto è rumore. La chiave sta nel **TPM**, che la consegna solo se all'avvio non è cambiato niente: stesso disco, stesso PC, firmware intatto. Per l'utente non cambia nulla, si accende e lavora come prima. Il ladro che smonta il disco trova solo dati illeggibili.

@ilse: È come scrivere un diario con un cifrario che conosce solo il tuo cassetto: il cassetto lo apre per te, ma se qualcuno porta via il diario non capisce una parola.

@ilse: Qualche volta il TPM non consegna la chiave: un aggiornamento del firmware, una scheda madre cambiata, il disco spostato in un altro PC. Allora all'avvio compare la schermata blu di BitLocker, che chiede la **chiave di ripristino**: 48 cifre, in 8 gruppi da 6. Senza quella chiave, i dati sono **persi per sempre**. Nemmeno Microsoft li può recuperare.

@ilse: Con \`manage-bde\` si fa tutto da riga di comando:
- \`manage-bde -status\` mostra lo stato di ogni unità
- \`manage-bde -on C: -RecoveryPassword\` accende BitLocker su C: e crea la chiave di ripristino
- dopo, un **riavvio** fa il test hardware: Windows controlla che il TPM sblocchi davvero il disco, poi cifra in sottofondo

@ilse: BitLocker c'è nelle edizioni **Pro**, Enterprise ed Education. Le Home hanno al massimo la "Crittografia dispositivo", più semplice. I dischi esterni e le chiavette si cifrano con **BitLocker To Go**.`,
        },
        {
          kind: 'task',
          title: 'Lo stato',
          body: `Guarda lo stato di BitLocker sulle unità del portatile. Che **stato protezione** ha l'unità C:? Invialo con \`flag\`.`,
          objective: 'Invia lo stato della protezione di C:.',
          hints: ['manage-bde con -status.', 'manage-bde -status'],
          answer: ['protezione disattivata', 'disattivata', 'off', 'spenta'],
          success: `**Protezione disattivata**, percentuale crittografata 0%. Se il portatile sparisce stasera dalla macchina, i dati di quattro clienti sono leggibili da chiunque. Si accende BitLocker.`,
        },
        {
          kind: 'task',
          title: 'Accendi BitLocker',
          body: `Accendi BitLocker sull'unità **C:**, con una chiave di ripristino numerica.`,
          objective: 'Attiva BitLocker su C: con la chiave di ripristino.',
          hints: ['manage-bde con -on, l\'unità e -RecoveryPassword.', 'manage-bde -on C: -RecoveryPassword'],
          check: winEv('bde-on', (a, ok) => ok && a[0] === 'C:'),
          success: `Due protezioni aggiunte: il **TPM** e la **password numerica**. Leggi bene le "azioni necessarie": salvare la chiave lontano dal computer, e riavviare per il test hardware.`,
        },
        {
          kind: 'task',
          title: 'Il test hardware',
          body: `Riavvia il PC per il test hardware di BitLocker.`,
          objective: 'Riavvia il PC.',
          hints: ['shutdown con /r e /t 0.', 'shutdown /r /t 0'],
          state: (sh) => maint(sh).bitlocker?.state === 'on',
          success: `Il TPM ha sbloccato il disco da solo e la cifratura è completata. Il commercialista non ha dovuto scrivere niente all'accensione. Adesso la chiave di ripristino.`,
        },
        {
          kind: 'lesson',
          title: 'La chiave di ripristino',
          body: `@ilse: La chiave di ripristino è il paracadute: va conservata **fuori dal portatile**. Dove:
- nell'**account Microsoft** del cliente, o nella directory aziendale se il PC è in un dominio (ne parliamo nel capitolo W7)
- **stampata**, in cassaforte o nel fascicolo del cliente in ufficio
- mai in un file sullo stesso portatile, e mai in un biglietto nella borsa del portatile

@ilse: Quando un utente chiama dicendo "il PC mi chiede una chiave di 48 cifre", la schermata blu di BitLocker mostra anche un **ID della chiave**: un codice tra graffe. Serve a capire quale chiave dare, perché un cliente con tre PC ha tre chiavi. L'ID si confronta con quello che hai salvato, e basta guardare i **primi 8 caratteri**.

@ilse: \`manage-bde -protectors -get C:\` mostra le protezioni con il loro ID e, per la password numerica, la chiave.`,
        },
        {
          kind: 'task',
          title: 'La chiave',
          body: `Mostra le protezioni di C:. Invia con \`flag\` i **primi 8 caratteri** dell'ID della **password numerica** (quelli dopo la graffa), da annotare nella scheda del cliente insieme alla chiave stampata.`,
          objective: 'Invia i primi 8 caratteri dell\'ID della chiave di ripristino.',
          hints: ['manage-bde con -protectors -get e l\'unità.', 'manage-bde -protectors -get C:'],
          answer: [GRECO_KEY_ID.slice(1, 9).toLowerCase()],
          success: `ID annotato, chiave stampata e messa nella cassaforte dello studio, una copia salvata nell'account Microsoft del commercialista. Adesso il portatile può anche sparire: i dati non li legge nessuno, e una copia aggiornata è sul disco esterno.`,
        },
        {
          kind: 'lesson',
          title: 'L\'ambiente e la fine del PC',
          body: `@teo: Ultima parte della manutenzione, quella che non si fa con i comandi: dove vive il PC, e come se ne va.

@teo: **L'ambiente:**
- un **UPS** tiene acceso il PC per qualche minuto quando manca la corrente, il tempo di salvare e spegnere bene. Ricordi i file di sistema rovinati dal blackout del capitolo W5? E una **ciabatta con protezione dalle sovratensioni** ferma i picchi dei temporali
- **calore** e **polvere** sono i nemici dell'hardware: le prese d'aria libere, niente PC chiusi in un mobile, una pulizia con aria compressa ogni tanto
- l'**umidità** va tenuta nella media: troppa porta condensa, troppo poca fa le scariche elettrostatiche
- quando apri un PC, prima ti scarichi a terra: con un braccialetto antistatico collegato al telaio. Una scintilla che non senti nemmeno basta a rovinare un modulo di RAM

@teo: **La fine del PC:**
- i **dati prima di tutto**: un disco buttato si legge. Se era cifrato con BitLocker basta il ripristino di Windows con "Rimuovi tutto" e pulizia dell'unità. Se era pieno di dati delicati e non cifrato, si distrugge fisicamente, e chi lo distrugge rilascia un **certificato di distruzione**
- i PC, i monitor e le stampanti sono **RAEE**, rifiuti elettronici: vanno all'isola ecologica o li ritira il negozio, mai nell'indifferenziata
- le **batterie** al litio, soprattutto quelle gonfie, non si forano e non si buttano: hanno raccolte apposite, perché possono prendere fuoco
- il toner e le sostanze chimiche hanno una **scheda di sicurezza** del produttore (in inglese \`SDS\`) che dice come maneggiarli e smaltirli`,
        },
        {
          kind: 'quiz',
          title: 'Dove va la chiave',
          question: 'Dove conservi la chiave di ripristino di BitLocker del portatile di un cliente?',
          options: [
            'Fuori dal portatile: nell\'account Microsoft o in directory, e una copia stampata in ufficio',
            'In un file di testo sul desktop dello stesso portatile, così è sempre a portata di mano',
            'In un biglietto dentro la borsa del portatile, insieme al caricabatterie',
            'Da nessuna parte: con il TPM la chiave di ripristino non serve mai',
          ],
          correct: 0,
          explain: `La chiave serve proprio quando il portatile non si sblocca: se sta dentro il portatile, o viaggia con lui, non serve a niente. E il TPM ogni tanto la chiede davvero, per esempio dopo un aggiornamento del firmware.`,
        },
        {
          kind: 'quiz',
          title: 'La batteria gonfia',
          question: 'Ritiri un portatile vecchio con la batteria gonfia. Cosa fai?',
          options: [
            'La togli senza forarla e la porti alla raccolta delle batterie',
            'La schiacci per farla rientrare nel portatile, poi la ricarichi',
            'La butti nell\'indifferenziata, ben chiusa in un sacchetto',
            'La lasci nel portatile e lo porti all\'isola ecologica così com\'è',
          ],
          correct: 0,
          explain: `Una batteria al litio gonfia può prendere fuoco se si fora o si schiaccia. Si maneggia con cura e va alla raccolta apposita, separata dal resto del rifiuto elettronico.`,
        },
      ],
      recap: [
        ['regola 3-2-1', '3 copie, 2 supporti diversi, 1 fuori sede'],
        ['robocopy ORIGINE DEST /E /L', 'La prova generale: cosa verrebbe copiato'],
        ['robocopy ORIGINE DEST /E', 'Copia, e la volta dopo solo le novità'],
        ['/MIR', 'Destinazione identica all\'origine: cancella anche'],
        ['manage-bde -status', 'Lo stato di BitLocker sulle unità'],
        ['manage-bde -on C: -RecoveryPassword', 'Accende BitLocker con la chiave di ripristino'],
        ['manage-bde -protectors -get C:', 'Le protezioni, con l\'ID e la chiave'],
        ['RAEE', 'I rifiuti elettronici: mai nell\'indifferenziata'],
      ],
    },
  ],
};
