// Campagna SUPPORTO IT WINDOWS · capitolo W3 · Utenti, gruppi e permessi.
// Chi può entrare in un PC e cosa può fare: gli account locali con net user, gli
// amministratori e l'UAC, i permessi NTFS con icacls, le cartelle condivise in rete.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { WinSystem } from '../engine/pwsh';
import { aclOf } from '../engine/winacl';
import { registerPc, type WinAdapter, type WinOs, type WinStartup } from '../engine/winos';
import type { Chapter } from '../game/types';

// ---------------------------------------------------------------- i PC dei clienti

const lan = (net: string, host: number): WinAdapter => ({
  name: 'Ethernet',
  kind: 'Ethernet',
  desc: 'Realtek PCIe GbE Family Controller',
  mac: `D8-BB-C1-0A-${String(host).padStart(2, '0')}-7E`,
  connected: true,
  dhcp: true,
  ipv4: `${net}.${host}`,
  mask: '255.255.255.0',
  gw: `${net}.1`,
  dns: [`${net}.1`],
  dhcpServer: `${net}.1`,
});

const STARTUP: WinStartup[] = [{ Name: 'Windows Security notification', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Basso' }];

const os = (owner: string, net: string, host: number, model: string): WinOs => ({
  edition: 'Windows 11 Pro',
  version: '24H2',
  build: '26100.2605',
  arch: '64 bit',
  manufacturer: 'Lenovo',
  model,
  cpu: 'Intel(R) Core(TM) i5-13400 @ 2,50GHz',
  ramMb: 16384,
  ramFreeMb: 8120,
  bios: 'Lenovo M4AKT2BA',
  installed: '11/02/2044, 09:40:12',
  boot: '03/12/2045, 08:02:44',
  uptimeDays: 0,
  domain: 'WORKGROUP',
  owner,
  hotfixes: ['KB5048667'],
  adapters: [lan(net, host)],
  disk: { totalGb: 476, freeGb: 301, label: 'Windows', serial: '5A1E-77C0' },
  startup: STARTUP,
});

const user = (Name: string, Enabled: boolean, LastLogon: string, Description = '', FullName = '') => ({ Name, Enabled, LastLogon, Description, FullName });
const member = (host: string, name: string, ObjectClass = 'User') => ({ ObjectClass, Name: `${host}\\${name}`, PrincipalSource: 'Local' });

// PC-MORO: il negozio di Ottica Moro. Un ospite aperto e una stagista andata via a giugno.
registerPc(() => ({
  hostname: 'PC-MORO',
  user: 'moro',
  os: os('Ottica Moro', '192.168.60', 10, 'ThinkCentre M70q'),
  users: [
    user('Administrator', false, '', "Account predefinito per l'amministrazione del computer"),
    user('DefaultAccount', false, '', 'Account gestito dal sistema'),
    user('Guest', true, '28/11/2045 19:44:03', "Account predefinito per l'accesso guest al computer"),
    user('moro', true, '03/12/2045 08:03:10', '', 'Franco Moro'),
    user('commessa', true, '02/12/2045 15:20:41', 'Banco vendita', 'Giulia Re'),
    user('stagista', true, '14/06/2045 17:02:11', 'Tirocinio estivo', 'Luca Ferri'),
  ],
  groups: {
    Administrators: [member('PC-MORO', 'Administrator'), member('PC-MORO', 'moro')],
    Users: [member('PC-MORO', 'commessa'), member('PC-MORO', 'stagista'), { ObjectClass: 'Group', Name: 'NT AUTHORITY\\Authenticated Users', PrincipalSource: 'Unknown' }],
    Guests: [member('PC-MORO', 'Guest')],
  },
}));

// PC-VELA: l'autoscuola Vela. Tutti amministratori, perché "così non chiede niente".
registerPc(() => ({
  hostname: 'PC-VELA',
  user: 'gvela',
  os: os('Autoscuola Vela', '192.168.70', 21, 'ThinkCentre M75s'),
  users: [
    user('Administrator', false, '', "Account predefinito per l'amministrazione del computer"),
    user('Guest', false, '', "Account predefinito per l'accesso guest al computer"),
    user('gvela', true, '03/12/2045 08:12:30', 'Titolare', 'Giorgio Vela'),
    user('segreteria', true, '03/12/2045 08:40:02', 'Banco iscrizioni, account condiviso'),
    user('istruttore', true, '02/12/2045 18:01:55', 'Lezioni di teoria'),
  ],
  groups: {
    Administrators: [member('PC-VELA', 'Administrator'), member('PC-VELA', 'gvela'), member('PC-VELA', 'segreteria')],
    Users: [member('PC-VELA', 'istruttore'), { ObjectClass: 'Group', Name: 'NT AUTHORITY\\Authenticated Users', PrincipalSource: 'Unknown' }],
    Guests: [member('PC-VELA', 'Guest')],
  },
}));

// PC-BASSI: lo studio dentistico Bassi. Cartelle dei pazienti aperte a tutti, e in rete.
registerPc(() => ({
  hostname: 'PC-BASSI',
  user: 'dbassi',
  os: os('Studio dentistico Bassi', '192.168.80', 5, 'ThinkCentre M90t'),
  users: [
    user('Administrator', false, '', "Account predefinito per l'amministrazione del computer"),
    user('Guest', false, '', "Account predefinito per l'accesso guest al computer"),
    user('dbassi', true, '03/12/2045 07:55:02', 'Titolare', 'Dora Bassi'),
    user('reception', true, '03/12/2045 08:30:44', 'Accettazione'),
    user('igienista', true, '02/12/2045 17:12:09', 'Igiene dentale'),
    user('tirocinante', true, '01/12/2045 12:40:31', 'Tirocinio, fino a gennaio'),
  ],
  groups: {
    Administrators: [member('PC-BASSI', 'Administrator'), member('PC-BASSI', 'dbassi')],
    Users: [member('PC-BASSI', 'reception'), member('PC-BASSI', 'igienista'), member('PC-BASSI', 'tirocinante'), { ObjectClass: 'Group', Name: 'NT AUTHORITY\\Authenticated Users', PrincipalSource: 'Unknown' }],
    Guests: [member('PC-BASSI', 'Guest')],
    Segreteria: [member('PC-BASSI', 'reception'), member('PC-BASSI', 'igienista')],
  },
  files: {
    'Dati\\Pazienti\\elenco.csv': 'Cognome;Nome;Telefono;Ultima visita\nGalli;Marta;333 120 4411;12/11/2045\nRuggeri;Paolo;347 908 1120;28/11/2045\nSpina;Elena;320 554 0091;01/12/2045\n',
    'Dati\\Pazienti\\Galli Marta\\anamnesi.txt': 'Allergie: penicillina.\nTerapie in corso: nessuna.\n',
    'Dati\\Pazienti\\Ruggeri Paolo\\anamnesi.txt': 'Allergie: nessuna nota.\nTerapie in corso: anticoagulante (avvisare prima delle estrazioni).\n',
    'Dati\\Scansioni\\rx-galli-1211.txt': '[radiografia panoramica, 12/11/2045]\n',
    'Dati\\Scansioni\\rx-spina-0112.txt': '[radiografia endorale, 01/12/2045]\n',
    'Dati\\Contabilita\\fatture-2045.csv': 'Numero;Data;Paziente;Importo\n2045/311;12/11/2045;Galli;180\n2045/322;28/11/2045;Ruggeri;95\n',
  },
  acls: {
    '/Dati/Pazienti': { aces: [{ who: 'Everyone', rights: 'F', inherit: true }] },
  },
  shares: [
    { Name: 'Scansioni', Path: 'C:\\Dati\\Scansioni', Description: 'Radiografie per i PC degli studi', access: [{ who: 'Everyone', right: 'Full' }] },
    { Name: 'Contabilita$', Path: 'C:\\Dati\\Contabilita', Description: 'Per la commercialista', access: [{ who: 'Everyone', right: 'Read' }] },
  ],
}));

// ---------------------------------------------------------------- controlli

const cmd = (name: string, test?: (args: string[]) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `win:${name}` && ev.ok && (!test || test(ev.args));
const ps = (name: string, test?: (args: string[]) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `ps:${name}` && ev.ok && (!test || test(ev.args));
const pcOf = (sh: Shell) => sh.system as WinSystem | null;
const userOf = (sh: Shell, name: string) => pcOf(sh)?.win.users.find((u) => u.Name.toLowerCase() === name.toLowerCase());
const inGroup = (sh: Shell, group: string, name: string) => !!pcOf(sh)?.win.groups[group]?.some((m) => m.Name.toLowerCase().endsWith('\\' + name.toLowerCase()));
const acesOf = (sh: Shell, abs: string) => {
  const s = pcOf(sh);
  return s ? aclOf(s, abs) : [];
};
const shareOf = (sh: Shell, name: string) => pcOf(sh)?.win.shares?.find((x) => x.Name === name);

export const CHW3: Chapter = {
  id: 'chW3',
  code: 'W3',
  title: 'Utenti, gruppi e permessi',
  subtitle: 'Chi può entrare in un PC, e cosa può fare una volta dentro',
  missions: [
    // ================================================================== W3.1
    {
      id: 'chW3-m1',
      title: 'Chi entra in questo PC',
      tagline: "Un negozio, un PC, sei account. Uno è aperto a chiunque, uno è di una persona che non lavora più lì.",
      xp: 75,
      pc: 'PC-MORO',
      console: 'cmd',
      steps: [
        {
          kind: 'lesson',
          title: 'Account: le chiavi del PC',
          body: `@teo: Oggi si va all'**Ottica Moro**. Il titolare, Franco, ha letto che un negozio vicino ha subito un furto di dati. Vuole sapere chi può entrare nel suo PC. È una domanda ottima, e la risposta comincia dagli **account**.

@teo: Un **account** è un'identità sul PC: un nome, una password e una cartella personale in \`C:\\Users\`. Ogni persona che usa il computer dovrebbe avere il suo. Così Windows sa chi ha fatto cosa, e ognuno ha i suoi file e le sue impostazioni.

@teo: Su un PC che non fa parte di un'azienda grande gli account sono **locali**: esistono solo su quel computer. Nei capitoli più avanti vedrai gli account di **dominio**, che valgono su tutti i PC dell'azienda. Oggi restiamo sul singolo PC.

@teo: Su ogni Windows ci sono anche account che nessuno ha creato a mano:
- **Administrator**: l'amministratore di serie. Di solito è **disattivato**, ed è giusto così
- **Guest**: l'ospite, entra senza password. Deve essere **disattivato**
- **DefaultAccount** e **WDAGUtilityAccount**: li usa Windows per sé. Si lasciano stare

@teo: Il comando per vederli tutti, dal prompt classico, è \`net user\`. Senza altro, elenca gli account. Con un nome, \`net user moro\`, mostra la scheda di quell'account.`,
        },
        {
          kind: 'task',
          title: "L'elenco",
          body: `Sei sul PC del negozio, nel prompt dei comandi. Elenca tutti gli account locali.`,
          objective: 'Elenca gli account del PC con net user.',
          hints: ['Il comando net, con la parola che indica gli utenti.', 'net user'],
          check: cmd('net-user', (a) => a.length === 0),
          success: `Sei account. Tre li conosci già: Administrator, DefaultAccount e Guest sono quelli di serie. Poi moro, il titolare, la commessa e una **stagista**. Franco dice che la stagista ha finito il tirocinio a giugno. Teniamolo a mente.`,
        },
        {
          kind: 'lesson',
          title: 'La scheda di un account',
          body: `@teo: L'elenco dice solo i nomi. Per sapere com'è messo un account serve la scheda: \`net user NOME\`. Le righe che contano per noi sono quattro.
- **Account attivo**: Sì o No. Un account disattivato esiste ancora, con i suoi file, ma nessuno può entrare
- **Ultima impostazione password**: quando è stata cambiata. Una password di cinque anni fa la conoscono in troppi
- **Ultimo accesso**: l'ultima volta che qualcuno è entrato con quell'account
- **Appartenenza a gruppi locali**: in quali gruppi è. Se c'è *Administrators, quell'account comanda sul PC

@teo: Le stesse informazioni le dà anche la finestra **Gestione computer**, alla voce "Utenti e gruppi locali". Dal prompt però si fa prima, e il risultato si può copiare nel ticket.

!! Sulle edizioni **Home** di Windows la voce "Utenti e gruppi locali" non c'è. \`net user\` invece funziona su tutte le edizioni.`,
        },
        {
          kind: 'task',
          title: "L'ospite",
          body: `Guarda la scheda dell'account **Guest**. È attivo? Invia la risposta con \`flag\` (sì o no).`,
          objective: 'Invia se Guest è attivo.',
          hints: ['net user seguito dal nome dell\'account. Guarda la riga "Account attivo".', 'net user Guest poi flag sì'],
          answer: ['sì', 'si', 'yes'],
          success: `**Attivo.** E ha un ultimo accesso: il 28 novembre, alle 19:44, a negozio chiuso. Qualcuno è entrato nel PC senza password. Forse un parente di Franco, forse no. In ogni caso è una porta aperta, e la chiuderemo tra poco.`,
        },
        {
          kind: 'task',
          title: 'La stagista',
          body: `Ora la scheda dell'account **stagista**. Quando è stato l'ultimo accesso? Invia la data con \`flag\`.`,
          objective: "Invia la data dell'ultimo accesso di stagista.",
          hints: ['net user stagista, riga "Ultimo accesso".', 'flag seguito dalla data nel formato gg/mm/aaaa'],
          answer: ['14/06/2045', '14/06/2045 17:02:11', '14 giugno 2045'],
          success: `A metà giugno: l'ultimo giorno di tirocinio. Da allora nessuno ha usato l'account, ma l'account è **attivo**. Chi conosce la sua password, la stagista o chiunque l'abbia vista scritta su un foglietto, può ancora entrare.`,
        },
        {
          kind: 'lesson',
          title: 'Disattivare prima di cancellare',
          body: `@teo: Ora si chiudono le due porte. Il comando è lo stesso, con un'opzione in più:

\`\`\`
net user NOME /active:no
\`\`\`

@teo: \`/active:no\` **disattiva** l'account. Non lo cancella: i file restano nella sua cartella, le impostazioni pure. Solo che nessuno ci può più entrare. Se serve, lo riattivi con \`/active:yes\`.

@teo: Perché non cancellarlo subito con \`/delete\`? Perché la cancellazione non si annulla. E spesso dopo una settimana qualcuno chiede: "Dov'è finito il listino che aveva preparato la stagista?". La regola di mestiere è:
- persona che se ne va: si **disattiva** l'account il giorno stesso
- dopo un periodo concordato con il cliente, salvati i file che servono, si **cancella**

!! Disattiva il Guest anche se il cliente dice che "non lo usa nessuno". L'ultimo accesso di fine novembre dice il contrario.`,
        },
        {
          kind: 'task',
          title: 'Chiudi la porta all\'ospite',
          body: `Disattiva l'account **Guest**.`,
          objective: "Disattiva l'account Guest.",
          hints: ['net user Guest con l\'opzione che rende l\'account non attivo.', 'net user Guest /active:no'],
          state: (sh) => userOf(sh, 'Guest')?.Enabled === false,
          success: `"Esecuzione comando riuscita." Ora dalla schermata di accesso l'ospite non compare più. Se vuoi, rilancia \`net user Guest\`: la riga Account attivo dice No.`,
        },
        {
          kind: 'task',
          title: 'Il tirocinio è finito',
          body: `Disattiva l'account **stagista**, senza cancellarlo: Franco vuole prima recuperare un listino che aveva preparato.`,
          objective: "Disattiva l'account stagista, senza cancellarlo.",
          hints: ['Stessa opzione di prima, su un altro account.', 'net user stagista /active:no'],
          state: (sh) => userOf(sh, 'stagista')?.Enabled === false,
          success: `Fatto. La cartella \`C:\\Users\\stagista\` con il listino è ancora lì. Fra un mese, quando Franco avrà recuperato quello che serve, si potrà cancellare. Lo scrivi nel ticket, così chi viene dopo di te sa perché l'account esiste ancora.`,
        },
        {
          kind: 'quiz',
          title: 'Il commercialista se ne va',
          question: "Il cliente ti dice che oggi è l'ultimo giorno di un dipendente. Cosa fai con il suo account?",
          options: [
            'Lo disattivo oggi, e lo cancello più avanti, dopo aver salvato i suoi file',
            'Lo cancello subito con /delete, insieme ai file: meno account restano, meno rischi',
            'Lo lascio attivo finché il cliente non chiama di nuovo per chiedere di chiuderlo',
            'Cambio la password e lo lascio attivo, così il collega che lo sostituisce lo può usare',
          ],
          correct: 0,
          explain: `Disattivare chiude subito l'accesso e non perde niente. Cancellare subito rischia di perdere file che servono, e non si torna indietro. Lasciarlo attivo, anche con una password nuova, lascia aperto un account che nessuno controlla.`,
        },
        {
          kind: 'quiz',
          title: 'Un account per due',
          question: 'In negozio la commessa del mattino e quella del pomeriggio usano lo stesso account, "commessa". Perché è un problema?',
          options: [
            "Non si può sapere chi ha fatto cosa, e la password la conoscono in due",
            'Windows blocca gli account usati da due persone in turni diversi',
            'Due persone sullo stesso account rallentano il PC e il gestionale',
            'Non è un problema, se la password è lunga e cambiata ogni mese',
          ],
          correct: 0,
          explain: `Un account condiviso cancella la responsabilità: nei registri c'è solo "commessa". E quando una delle due se ne va, la password la conosce ancora. La soluzione è un account per persona.`,
        },
      ],
      recap: [
        ['account locale', 'Un\'identità che esiste solo su quel PC: nome, password, cartella in C:\\Users'],
        ['net user', 'Elenca gli account del PC'],
        ['net user NOME', 'La scheda: attivo, ultima password, ultimo accesso, gruppi'],
        ['Guest', "L'ospite senza password: va tenuto disattivato"],
        ['net user NOME /active:no', 'Disattiva un account senza cancellarlo; /active:yes lo riattiva'],
        ['chi se ne va', 'Si disattiva subito, si cancella dopo aver salvato i file'],
      ],
    },
    // ================================================================== W3.2
    {
      id: 'chW3-m2',
      title: 'Gli amministratori',
      tagline: "All'autoscuola sono tutti amministratori, \"così il PC non chiede niente\". Proprio questo è il problema.",
      xp: 85,
      pc: 'PC-VELA',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'I gruppi',
          body: `@ilse: Oggi vengo io con te, all'**Autoscuola Vela**. Il titolare, Giorgio, ha preso un virus la settimana scorsa. Sono partita da una domanda: chi è amministratore su quel PC?

@ilse: I permessi su Windows non si danno quasi mai a una persona sola. Si danno ai **gruppi**, e le persone si mettono nei gruppi. È come in un albergo: la chiave della dispensa non la dai a Mario, la dai "al personale di cucina". Se Mario cambia reparto, lo togli dal gruppo e basta.

@ilse: I gruppi locali che contano di più sono tre:
- **Administrators**: gli amministratori. Possono fare tutto: installare programmi, cambiare impostazioni, leggere i file di tutti, spegnere l'antivirus
- **Users**: gli utenti normali, o **standard**. Usano i programmi e i loro file, ma non cambiano il sistema
- **Guests**: gli ospiti, con il minimo indispensabile

@ilse: In PowerShell gli account si leggono con **Get-LocalUser**. I gruppi con **Get-LocalGroup**, e chi c'è dentro un gruppo con **Get-LocalGroupMember**. Sono tutti verbi Get: leggono e basta.`,
        },
        {
          kind: 'task',
          title: 'Gli account',
          body: `Sei sul PC dell'autoscuola, in PowerShell. Elenca gli account locali con il cmdlet apposta.`,
          objective: 'Elenca gli account con Get-LocalUser.',
          hints: ['Verbo Get, nome LocalUser.', 'Get-LocalUser'],
          check: ps('get-localuser'),
          success: `Tre account in uso: **gvela** (il titolare), **segreteria** (il banco iscrizioni, lo usano in tre) e **istruttore**. Administrator e Guest sono disattivati: bene. Ora vediamo chi comanda.`,
        },
        {
          kind: 'task',
          title: 'Chi comanda',
          body: `Guarda chi c'è nel gruppo **Administrators**. Uno dei membri non dovrebbe esserci: è un account usato da più persone, che serve solo per iscrivere gli allievi. Invia il suo nome con \`flag\`.`,
          objective: "Invia l'account che non dovrebbe essere amministratore.",
          hints: ['Get-LocalGroupMember con il parametro -Group.', 'Get-LocalGroupMember -Group Administrators'],
          answer: ['segreteria', 'pc-vela\\segreteria'],
          success: `**segreteria**. Un account condiviso da tre persone, che apre email e allegati tutto il giorno, con i pieni poteri sul PC. Se uno di quegli allegati è un virus, gira da amministratore: può spegnere l'antivirus e installarsi dove vuole.`,
        },
        {
          kind: 'lesson',
          title: "L'UAC e il minimo privilegio",
          body: `@ilse: Giorgio mi ha detto: "Li ho fatti tutti amministratori perché sennò il PC chiede sempre la password". Parla dell'**UAC**, il Controllo dell'account utente.

@ilse: L'**UAC** è la finestra che compare quando un programma vuole cambiare il sistema. Per esempio quando installi qualcosa. Funziona così:
- se sei **amministratore**, ti chiede solo "Vuoi consentire?": Sì o No
- se sei un **utente standard**, ti chiede nome e password di un amministratore

@ilse: Quella finestra è una porta con il campanello. Da standard, un virus che vuole installarsi si ferma lì: non ha la password. Da amministratore, gli basta che tu clicchi Sì, magari senza leggere.

@ilse: La regola si chiama **minimo privilegio**: ognuno ha solo i permessi che gli servono per lavorare. Per iscrivere allievi non serve essere amministratori.

!! Mai spegnere l'UAC per "togliere il fastidio". È uno dei controlli più semplici e più utili di Windows.

@ilse: Per togliere qualcuno da un gruppo: \`Remove-LocalGroupMember -Group Administrators -Member NOME\`. L'account resta, con i suoi file. Diventa solo un utente standard.`,
        },
        {
          kind: 'task',
          title: 'Meno poteri alla segreteria',
          body: `Togli l'account **segreteria** dal gruppo Administrators.`,
          objective: 'Togli segreteria dagli amministratori.',
          hints: ['Il verbo opposto di Add, sul nome LocalGroupMember.', 'Remove-LocalGroupMember -Group Administrators -Member segreteria'],
          state: (sh) => !inGroup(sh, 'Administrators', 'segreteria') && !!userOf(sh, 'segreteria'),
          success: `Nessun messaggio: in PowerShell, quando va tutto bene, spesso non si dice niente. Rilancia Get-LocalGroupMember per vederlo: la segreteria non c'è più. Dal prossimo accesso è un utente standard.`,
        },
        {
          kind: 'lesson',
          title: 'Due account per chi amministra',
          body: `@ilse: Resta Giorgio. Lui deve poter installare programmi, è il titolare. Ma anche lui legge email tutto il giorno. La soluzione che usano i professionisti è avere **due account**:
- uno **standard**, per il lavoro di tutti i giorni: email, gestionale, Internet
- uno **amministratore**, che usa solo quando l'UAC gli chiede la password

@ilse: Per creare un account: \`New-LocalUser -Name NOME\`. La console chiede la password senza mostrarla mentre la scrivi. Puoi aggiungere \`-Description\` per spiegare a cosa serve.

@ilse: Poi lo metti tra gli amministratori: \`Add-LocalGroupMember -Group Administrators -Member NOME\`.

!! L'**ordine** conta. Prima crei il nuovo amministratore e lo aggiungi al gruppo, poi togli i poteri al vecchio account. Al contrario rischi di restare senza nessun amministratore, chiuso fuori dal tuo PC.`,
        },
        {
          kind: 'task',
          title: "L'account per amministrare",
          body: `Crea un account locale chiamato **admin-vela**. Se vuoi, aggiungi una descrizione con \`-Description\`.`,
          objective: "Crea l'account admin-vela.",
          hints: ['Verbo New, nome LocalUser, con -Name.', "New-LocalUser -Name admin-vela -Description 'Solo per installare'"],
          state: (sh) => !!userOf(sh, 'admin-vela'),
          success: `Creato. La password l'hai scritta senza che comparisse a schermo: resta solo nella testa di Giorgio, non nella cronologia della console. Ora è un account standard, come tutti quelli nuovi.`,
        },
        {
          kind: 'task',
          title: 'I poteri al posto giusto',
          body: `Aggiungi **admin-vela** al gruppo Administrators.`,
          objective: 'Metti admin-vela tra gli amministratori.',
          hints: ['Verbo Add, stesso nome di prima.', 'Add-LocalGroupMember -Group Administrators -Member admin-vela'],
          state: (sh) => inGroup(sh, 'Administrators', 'admin-vela'),
          success: `Ora c'è un amministratore che non legge email e non naviga: si usa solo per rispondere all'UAC.`,
        },
        {
          kind: 'task',
          title: 'Giorgio torna standard',
          body: `Adesso che admin-vela è amministratore, togli **gvela** dagli Administrators. Giorgio userà gvela per lavorare e admin-vela solo quando serve.`,
          objective: 'Togli gvela dagli amministratori, lasciando admin-vela.',
          hints: ['Lo stesso cmdlet che hai usato per la segreteria.', 'Remove-LocalGroupMember -Group Administrators -Member gvela'],
          state: (sh) => !inGroup(sh, 'Administrators', 'gvela') && inGroup(sh, 'Administrators', 'admin-vela'),
          success: `Fatto, nell'ordine giusto. Da domani, quando Giorgio installa un programma, l'UAC gli chiederà la password di admin-vela. Un secondo in più, e un virus in un allegato si ferma lì.`,
        },
        {
          kind: 'quiz',
          title: 'La finestra gialla',
          question: "Un utente standard prova a installare un programma e compare l'UAC che chiede una password di amministratore. Cosa vuol dire?",
          options: [
            'Windows funziona come deve: serve un amministratore per cambiare il sistema',
            "C'è un virus nel PC che prova a installarsi al posto dell'utente",
            "L'account dell'utente è bloccato e va riattivato con net user",
            "L'UAC è configurato male: va spento dal Pannello di controllo",
          ],
          correct: 0,
          explain: `È esattamente il compito dell'UAC: fermare le modifiche al sistema finché un amministratore non le approva. Se il programma serve davvero, un tecnico o un amministratore inserisce la sua password.`,
        },
        {
          kind: 'quiz',
          title: "L'ordine giusto",
          question: "Vuoi togliere i poteri di amministratore all'unico account amministratore del PC, e usarne uno nuovo. In che ordine lo fai?",
          options: [
            'Creo il nuovo account, lo aggiungo agli Administrators, poi tolgo il vecchio',
            'Tolgo il vecchio, poi creo il nuovo e lo metto negli Administrators',
            'Tolgo il vecchio e riattivo Guest, per avere comunque un accesso',
            "L'ordine non conta: Windows non lascia mai un PC senza amministratori",
          ],
          correct: 0,
          explain: `Se togli prima l'unico amministratore, nessuno può più creare account o cambiare gruppi: sei chiuso fuori. Prima si prepara il nuovo, poi si toglie il vecchio.`,
        },
      ],
      recap: [
        ['gruppo', 'I permessi si danno ai gruppi; le persone si mettono nei gruppi'],
        ['Administrators / Users / Guests', 'Pieni poteri / utente standard / ospite'],
        ['Get-LocalUser, Get-LocalGroupMember -Group X', 'Gli account, e chi c\'è in un gruppo'],
        ['UAC', 'La conferma prima di cambiare il sistema; da standard chiede la password di un amministratore'],
        ['minimo privilegio', 'Ognuno ha solo i permessi che gli servono'],
        ['New-LocalUser / Add- e Remove-LocalGroupMember', 'Crea un account; lo mette o lo toglie da un gruppo'],
        ['due account', 'Uno standard per lavorare, uno amministratore solo per l\'UAC'],
      ],
    },
    // ================================================================== W3.3
    {
      id: 'chW3-m3',
      title: 'Permessi NTFS',
      tagline: 'Le cartelle dei pazienti di uno studio dentistico. Chi le può aprire? Tutti.',
      xp: 90,
      pc: 'PC-BASSI',
      console: 'cmd',
      steps: [
        {
          kind: 'lesson',
          title: 'Chi può fare cosa su una cartella',
          body: `@teo: Lo **Studio dentistico Bassi** tiene le schede dei pazienti in \`C:\\Dati\\Pazienti\`. Sono dati sanitari: per legge li può vedere solo chi ci lavora. La dottoressa Bassi vuole sapere chi li può aprire.

@teo: Su Windows ogni file e ogni cartella ha una lista di permessi. Il disco usa il formato **NTFS**, e NTFS tiene questa lista per ogni elemento. Si chiama **ACL**, lista di controllo degli accessi. Ogni riga della lista dice: *questo utente o gruppo può fare questa cosa*.

@teo: I permessi principali, con la lettera che usa il prompt:
- **F**, controllo completo: tutto, compreso cambiare i permessi
- **M**, modifica: leggere, scrivere, creare e cancellare
- \`RX\`, lettura ed esecuzione: aprire i file e lanciare i programmi
- **R**, sola lettura
- **W**, scrittura

@teo: Il comando per leggere la lista è **icacls**, seguito dal percorso. Ogni riga che risponde ha la forma \`CHI:(segni)(PERMESSO)\`. Li vediamo tra un attimo.

@teo: C'è un gruppo speciale da conoscere: **Everyone**, cioè *tutti*. Vuol dire ogni account del PC, e a volte anche chi arriva dalla rete.`,
        },
        {
          kind: 'task',
          title: 'La lista dei permessi',
          body: `Leggi i permessi della cartella \`C:\\Dati\\Pazienti\`. C'è un gruppo che ha il **controllo completo** e non dovrebbe averlo: invia il suo nome con \`flag\`.`,
          objective: 'Invia il gruppo con troppi permessi sulla cartella dei pazienti.',
          hints: ['icacls seguito dal percorso della cartella.', 'icacls C:\\Dati\\Pazienti poi flag Everyone'],
          answer: ['everyone'],
          success: `\`Everyone:(OI)(CI)(F)\`. Tutti, con il controllo completo: il tirocinante, la reception, chiunque entri nel PC può leggere, cambiare o cancellare le schede dei pazienti. E anche cambiare i permessi stessi.`,
        },
        {
          kind: 'lesson',
          title: 'I segni tra parentesi',
          body: `@teo: Guarda bene le righe di icacls. Oltre al permesso ci sono altri segni:
- \`(I)\`: *Inherited*, ereditato. Il permesso non è scritto su questa cartella: arriva dalla cartella sopra
- \`(OI)\`: passa ai **file** dentro la cartella
- \`(CI)\`: passa alle **sottocartelle**

@teo: L'**ereditarietà** è il motivo per cui non devi impostare i permessi file per file. Li imposti sulla cartella, e scendono da soli. Come le regole di un condominio: valgono per tutti gli appartamenti, senza riscriverle su ogni porta.

@teo: Nella lista di Pazienti, Everyone non ha (I): è scritto **esplicitamente** su questa cartella. Qualcuno l'ha messo apposta, forse per "far funzionare" qualcosa in fretta. Le righe con (I) invece arrivano da \`C:\\\`.

@teo: Per dare un permesso si usa \`/grant\`:

\`\`\`
icacls C:\\Dati\\Pazienti /grant Segreteria:(OI)(CI)M
\`\`\`

@teo: Vuol dire: il gruppo Segreteria ha **modifica**, e il permesso scende a file e sottocartelle. Prima si aggiunge chi deve entrare, poi si toglie chi non deve. Al contrario, per qualche minuto chi lavora resta chiuso fuori.`,
        },
        {
          kind: 'task',
          title: 'Chi ci lavora',
          body: `Sul PC c'è un gruppo **Segreteria**, con dentro la reception e l'igienista. Dai al gruppo il permesso di **modifica** sulla cartella dei pazienti, in modo che passi a file e sottocartelle.`,
          objective: 'Dai a Segreteria la modifica (M) su C:\\Dati\\Pazienti, ereditabile.',
          hints: ['icacls percorso /grant GRUPPO:(OI)(CI)PERMESSO', 'icacls C:\\Dati\\Pazienti /grant Segreteria:(OI)(CI)M'],
          state: (sh) => acesOf(sh, '/Dati/Pazienti').some((a) => /\\segreteria$/i.test(a.who) && a.rights === 'M' && !a.deny && !a.inherited),
          success: `"File elaborato." Rileggi con icacls: c'è una riga nuova, \`PC-BASSI\\Segreteria:(OI)(CI)(M)\`. Il gruppo può lavorare sulle schede, ma non può cambiare i permessi: quello resta agli amministratori.`,
        },
        {
          kind: 'task',
          title: 'Fuori tutti',
          body: `Ora togli il permesso di **Everyone** dalla cartella.`,
          objective: 'Togli Everyone dalla cartella dei pazienti.',
          hints: ["L'opzione di icacls per togliere qualcuno dalla lista.", 'icacls C:\\Dati\\Pazienti /remove Everyone'],
          state: (sh) => !acesOf(sh, '/Dati/Pazienti').some((a) => a.who === 'Everyone'),
          success: `Everyone non c'è più. Ma rileggi la lista: c'è ancora \`BUILTIN\\Users:(I)(RX)\`. Users sono tutti gli utenti standard del PC, compreso il **tirocinante**. Può ancora aprire le schede in lettura.`,
        },
        {
          kind: 'lesson',
          title: 'Fermare l\'ereditarietà',
          body: `@teo: La riga di Users ha (I): arriva da \`C:\\\`, dove è giusto che ci sia. Se provi a toglierla con /remove, icacls non la trova: non è scritta qui. Hai due strade:
- toglierla sulla cartella da cui arriva, cioè \`C:\\\`. Ma così la togli a tutto il disco: sbagliato
- **fermare l'ereditarietà** su Pazienti, e decidere a mano chi entra

@teo: Il comando è \`icacls PERCORSO /inheritance:d\`. La **d** sta per *disable*: la cartella smette di ricevere permessi dall'alto. Prima però **copia** quelli ereditati come espliciti. Così nessuno perde l'accesso all'improvviso, e tu togli solo quelli che non servono.

!! Esiste anche \`/inheritance:r\`, *remove*: ferma l'ereditarietà e cancella tutto quello che arrivava dall'alto, compresi gli amministratori e il SYSTEM. Su una cartella di dati è quasi sempre un errore.

@teo: Dopo, la riga di Users non avrà più (I), e la potrai togliere con /remove come hai fatto con Everyone.`,
        },
        {
          kind: 'task',
          title: 'La cartella fa da sé',
          body: `Ferma l'ereditarietà su \`C:\\Dati\\Pazienti\`, **copiando** i permessi che arrivavano dall'alto.`,
          objective: "Disattiva l'ereditarietà su Pazienti, con la copia.",
          hints: ["icacls con l'opzione /inheritance e la lettera che disattiva copiando.", 'icacls C:\\Dati\\Pazienti /inheritance:d'],
          state: (sh) => {
            const s = pcOf(sh);
            const e = s?.win.acls?.['/Dati/Pazienti'];
            return !!e?.noInherit && e.aces.some((a) => a.who === 'BUILTIN\\Administrators');
          },
          success: `Rileggi con icacls: nessuna riga ha più (I). SYSTEM, Administrators e Users sono stati copiati qui come permessi propri della cartella. Adesso decidi tu.`,
        },
        {
          kind: 'task',
          title: 'Solo chi ci lavora',
          body: `Togli il gruppo **Users** dalla cartella dei pazienti. Restano SYSTEM, gli amministratori e la Segreteria.`,
          objective: 'Togli Users dalla cartella dei pazienti.',
          hints: ['Lo stesso /remove di prima, con il nome del gruppo.', 'icacls C:\\Dati\\Pazienti /remove Users'],
          state: (sh) => {
            const a = acesOf(sh, '/Dati/Pazienti');
            return !a.some((x) => x.who === 'BUILTIN\\Users' || x.who === 'Everyone') && a.some((x) => /\\segreteria$/i.test(x.who)) && a.some((x) => x.who === 'BUILTIN\\Administrators');
          },
          success: `Ora la lista dice esattamente quello che deve: il sistema, gli amministratori, la segreteria. Il tirocinante non è in nessuno di questi gruppi, quindi la cartella per lui è chiusa. Nel ticket scrivi cosa hai cambiato e perché: tra un anno qualcuno lo vorrà sapere.`,
        },
        {
          kind: 'quiz',
          title: 'Il nega',
          question: "Ti chiedono di impedire al tirocinante di aprire una cartella. Lui è in Users, e Users ha la lettura. Qual è la strada più pulita?",
          options: [
            "Togliere a Users l'accesso a quella cartella e darlo solo ai gruppi che ci lavorano",
            'Aggiungere un permesso Nega (deny) per il tirocinante, e lasciare tutto il resto com\'è',
            "Cancellare l'account del tirocinante e ricrearlo con un nome nuovo",
            'Nascondere la cartella, così il tirocinante non la trova',
          ],
          correct: 0,
          explain: `Il **Nega** vince sempre su un Consenti, ed è per questo che si usa poco: è facile dimenticarlo e difficile da capire dopo. La pulizia vera è dare accesso solo a chi serve, per gruppo. Nascondere una cartella non toglie nessun permesso.`,
        },
        {
          kind: 'quiz',
          title: 'Il segno (I)',
          question: 'icacls mostra `BUILTIN\\Users:(I)(OI)(CI)(RX)`. Cosa vuol dire (I)?',
          options: [
            'Il permesso è ereditato dalla cartella sopra, non scritto su questa',
            'Il permesso vale solo per i file, non per le cartelle',
            'Il permesso è disattivato finché non lo riattiva un amministratore',
            "Il gruppo è inattivo: nessuno dei suoi membri ha fatto accesso",
          ],
          correct: 0,
          explain: `(I) è *Inherited*, ereditato. Per toglierlo bisogna agire sulla cartella da cui arriva, oppure fermare l'ereditarietà con /inheritance:d. \`(OI)\` e \`(CI)\` invece dicono che il permesso scende a file e sottocartelle.`,
        },
      ],
      recap: [
        ['NTFS e ACL', 'Ogni file e cartella ha una lista: chi può fare cosa'],
        ['F, M, RX, R, W', 'Controllo completo, modifica, lettura ed esecuzione, lettura, scrittura'],
        ['icacls PERCORSO', 'Legge la lista dei permessi'],
        ['(I) (OI) (CI)', 'Ereditato; passa ai file; passa alle sottocartelle'],
        ['icacls P /grant GRUPPO:(OI)(CI)M', 'Dà la modifica al gruppo, anche a file e sottocartelle'],
        ['icacls P /remove NOME', 'Toglie i permessi espliciti di qualcuno'],
        ['/inheritance:d', "Ferma l'ereditarietà copiando i permessi; :r li cancella (pericoloso)"],
        ['Everyone', 'Tutti: non va mai lasciato su cartelle di dati'],
      ],
    },
    // ================================================================== W3.4
    {
      id: 'chW3-m4',
      title: 'Cartelle condivise',
      tagline: 'Le radiografie sono in rete, per tutti, con il controllo completo. E c\'è una cartella che non si vede.',
      xp: 90,
      pc: 'PC-BASSI',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Una cartella in rete',
          body: `@ilse: Siamo ancora allo studio Bassi. Le radiografie le fa un apparecchio, che le salva in \`C:\\Dati\\Scansioni\`. Gli altri PC dello studio le aprono dalla rete: quella cartella è **condivisa**.

@ilse: Una **condivisione** è una cartella che il PC mette a disposizione degli altri computer della rete. Si raggiunge con un indirizzo che comincia con due barre: \`\\\\PC-BASSI\\Scansioni\`. Il protocollo che lo permette si chiama **SMB**.

@ilse: Il punto da capire bene: una cartella condivisa ha **due** serrature.
- i permessi di **condivisione**: chi entra dalla rete, e con che diritto. Sono solo tre: **Read** (lettura), **Change** (modifica), **Full** (controllo completo)
- i permessi **NTFS** che hai visto ieri, che valgono sempre, da vicino e da lontano

@ilse: Chi arriva dalla rete deve passare tutte e due le porte, e ottiene **il più restrittivo** dei due. Condivisione Full e NTFS lettura? Lettura. Condivisione Read e NTFS modifica? Lettura.

@ilse: Per vedere le condivisioni: dal prompt \`net share\`, in PowerShell **Get-SmbShare**.`,
        },
        {
          kind: 'task',
          title: 'Cosa c\'è in rete',
          body: `Elenca le condivisioni del PC. Oltre a quelle di Windows, ce n'è una con le radiografie: invia il suo nome con \`flag\`.`,
          objective: 'Invia il nome della condivisione delle radiografie.',
          hints: ['In PowerShell: Get-SmbShare. Funziona anche net share.', 'Get-SmbShare poi flag Scansioni'],
          answer: ['scansioni'],
          success: `**Scansioni**, che punta a \`C:\\Dati\\Scansioni\`. Ma guarda bene la lista: ci sono nomi che finiscono con **$**. Ne parliamo tra poco.`,
        },
        {
          kind: 'task',
          title: 'Chi entra dalla rete',
          body: `Guarda chi può entrare nella condivisione **Scansioni**, e con che diritto. Invia il diritto con \`flag\`.`,
          objective: 'Invia il diritto di condivisione su Scansioni.',
          hints: ['Get-SmbShareAccess con -Name.', 'Get-SmbShareAccess -Name Scansioni'],
          answer: ['full', 'fullcontrol'],
          success: `**Everyone, Full**. Chiunque raggiunga il PC dalla rete può cancellare le radiografie. Un ransomware su un altro PC dello studio, per esempio, le cifrerebbe tutte. Era l'impostazione comoda di chi l'ha creata.`,
        },
        {
          kind: 'lesson',
          title: 'Sistemare la condivisione',
          body: `@ilse: I permessi di condivisione si cambiano con due cmdlet:
- \`Grant-SmbShareAccess -Name NOME -AccountName CHI -AccessRight Change -Force\`: dà un diritto
- \`Revoke-SmbShareAccess -Name NOME -AccountName CHI -Force\`: lo toglie

@ilse: **-Force** salta la domanda di conferma. Usalo quando sai già cosa stai facendo, come adesso.

@ilse: L'ordine è quello di ieri: prima si dà l'accesso a chi ci lavora, poi lo si toglie a tutti. Chi ci lavora qui è il gruppo **Segreteria**, e deve poter salvare e cancellare le radiografie: il diritto giusto è **Change**.

!! Una condivisione senza nessuno nella lista non si apre più dalla rete. Se togli Everyone per primo, per un minuto lo studio non vede le radiografie. Con un paziente sulla poltrona, quel minuto pesa.`,
        },
        {
          kind: 'task',
          title: "L'accesso giusto",
          body: `Dai al gruppo **Segreteria** il diritto **Change** sulla condivisione Scansioni.`,
          objective: 'Dai Change a Segreteria su Scansioni.',
          hints: ['Grant-SmbShareAccess con -Name, -AccountName, -AccessRight e -Force.', 'Grant-SmbShareAccess -Name Scansioni -AccountName Segreteria -AccessRight Change -Force'],
          state: (sh) => !!shareOf(sh, 'Scansioni')?.access.some((a) => /\\segreteria$/i.test(a.who) && a.right === 'Change'),
          success: `Ora nella lista ci sono due righe: Everyone Full e Segreteria Change. Tocca a Everyone.`,
        },
        {
          kind: 'task',
          title: 'Fuori Everyone',
          body: `Togli **Everyone** dalla condivisione Scansioni.`,
          objective: 'Togli Everyone da Scansioni.',
          hints: ['Il cmdlet opposto di Grant.', 'Revoke-SmbShareAccess -Name Scansioni -AccountName Everyone -Force'],
          state: (sh) => {
            const x = shareOf(sh, 'Scansioni');
            return !!x && !x.access.some((a) => a.who === 'Everyone') && x.access.some((a) => /\\segreteria$/i.test(a.who));
          },
          success: `Dalla rete entra solo la Segreteria. E dentro la cartella valgono comunque i permessi NTFS: due serrature, tutte e due giuste.`,
        },
        {
          kind: 'lesson',
          title: 'Le condivisioni con il dollaro',
          body: `@ilse: Torniamo ai nomi con il **$**. Una condivisione che finisce con il dollaro è **nascosta**: non compare quando sfogli la rete da un altro PC. Però chi conosce il nome la apre lo stesso.

@ilse: Windows ne crea alcune da solo:
- \`C$\`: tutto il disco C. Solo per gli amministratori
- \`ADMIN$\`: la cartella di Windows. Per gli amministratori
- \`IPC$\`: serve ai programmi per parlarsi. Non contiene file

@ilse: Queste si lasciano stare: servono alla gestione remota e sono protette. Una condivisione nascosta creata **a mano** invece va guardata bene. "Nascosta" non vuol dire "protetta": a decidere chi entra sono i permessi, non il nome.`,
        },
        {
          kind: 'task',
          title: 'Quella che non si vede',
          body: `Tra le condivisioni c'è una cartella nascosta creata a mano, non da Windows. Invia il suo nome, dollaro compreso, con \`flag\`.`,
          objective: 'Invia il nome della condivisione nascosta creata a mano.',
          hints: ['Rileggi la lista con Get-SmbShare: escludi C$, ADMIN$ e IPC$.', 'flag seguito dal nome che finisce con $'],
          answer: ['contabilita$'],
          success: `**Contabilita$**, con le fatture dei pazienti, in lettura per **Everyone**. L'ha creata qualcuno per la commercialista. Non la cambiamo senza chiedere: scrivi nel ticket cosa hai trovato e proponi alla dottoressa di darla solo all'account della commercialista.`,
        },
        {
          kind: 'quiz',
          title: 'Due serrature',
          question: 'Su una condivisione il gruppo Segreteria ha Read. Sulla cartella, in NTFS, ha Modify. Cosa può fare un membro della segreteria che la apre dalla rete?',
          options: ['Solo leggere', 'Leggere e modificare', 'Niente, perché i due permessi sono in conflitto', 'Tutto, compreso cambiare i permessi'],
          correct: 0,
          explain: `Dalla rete vale il più restrittivo dei due: tra Read e Modify vince Read. Seduto davanti al PC, invece, varrebbe solo NTFS, e potrebbe modificare.`,
        },
        {
          kind: 'quiz',
          title: 'Nascosta non vuol dire protetta',
          question: 'Un cliente dice: "La cartella delle buste paga è condivisa con il $ in fondo, quindi nessuno la vede". Cosa gli rispondi?',
          options: [
            'Non compare in rete, ma chi conosce il nome la apre: contano i permessi',
            'Ha ragione: le condivisioni con il $ sono cifrate e non si leggono in rete',
            'Ha ragione: solo gli amministratori aprono le condivisioni con il $',
            'Va bene così, purché la password di ogni account del PC sia lunga',
          ],
          correct: 0,
          explain: `Il $ toglie la cartella solo dall'elenco. Chi ne conosce il nome, o lo indovina, la apre. Le buste paga vanno protette con i permessi di condivisione e NTFS, dati solo a chi le gestisce.`,
        },
        {
          kind: 'lesson',
          title: 'Chiudere il giro',
          body: `@teo: Bel lavoro, oggi. Ricapitolo come lo scriverei nel ticket per la dottoressa:
- **account**: un account per persona, chi se ne va si disattiva subito
- **gruppi**: i permessi si danno ai gruppi, non alle persone
- **amministratori**: pochi, e con un account separato per amministrare
- **cartelle**: si dà accesso solo a chi ci lavora; Everyone mai sui dati
- **condivisioni**: due serrature, vince la più stretta; il $ non protegge niente

@teo: Questa è la base del **minimo privilegio**, e vale anche fuori da Windows. La rivedrai con l'Active Directory, quando gli account non saranno più di un PC, ma di tutta l'azienda.

@ilse: E una cosa ancora: tutto quello che hai cambiato oggi, l'hai cambiato con il permesso del cliente e l'hai scritto. Sui permessi non si improvvisa.`,
        },
      ],
      recap: [
        ['condivisione', 'Una cartella aperta agli altri PC: \\\\PC\\Nome, protocollo SMB'],
        ['Read / Change / Full', 'I tre diritti di condivisione'],
        ['due serrature', 'Dalla rete vale il più restrittivo tra condivisione e NTFS'],
        ['Get-SmbShare, Get-SmbShareAccess -Name X', 'Le condivisioni, e chi ci entra'],
        ['Grant- e Revoke-SmbShareAccess', 'Danno e tolgono diritti; -Force salta la conferma'],
        ['nome con $', 'Condivisione nascosta: non compare in rete, ma non è protetta'],
        ['C$, ADMIN$, IPC$', 'Le condivisioni amministrative di Windows: si lasciano stare'],
      ],
    },
  ],
};
