// Campagna SUPPORTO IT WINDOWS · capitolo W9 · Una settimana al supporto (il finale).
// Cinque giorni alla coda dell'help desk dell'Officina Lumen: priorità e tempi di risposta,
// le persone dall'altra parte, la documentazione e la base di conoscenza, l'escalation (con un
// cliente che usa un Mac) e il venerdì un turno da soli sul server di Logistica Dama.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import { WIN_PCS, type WinSystem } from '../engine/pwsh';
import { baseProcesses, makePc, type WinOs } from '../engine/winos';
import { deskOf, priorityOf, type DeskState, type DeskTicket, type KbArticle, type Lvl } from '../engine/windesk';
import { srv01 } from './chW8-server';
import type { Chapter } from '../game/types';

// ---------------------------------------------------------------- i ticket

const T = (id: number, caller: string, company: string, title: string, text: string, age: number, extra: Partial<DeskTicket> = {}): DeskTicket => {
  const at = new Date(Date.UTC(2045, 11, 18, 9, 0) - age * 60000);
  const hh = String(at.getUTCHours()).padStart(2, '0');
  const mm = String(at.getUTCMinutes()).padStart(2, '0');
  return { id, caller, company, title, text, age, opened: `${String(at.getUTCDate()).padStart(2, '0')}/12/2045 ${hh}:${mm}`, kind: 'Incident', category: 'Generale', state: 'New', group: 'Help desk', notes: [], responded: false, ...extra };
};

const GROUPS = ['Help desk', 'Sistemisti', 'Sicurezza', 'Rete', 'Fornitore'];

const KB: KbArticle[] = [
  { id: 'KB0042', title: 'Errore 1398 sulle cartelle condivise del dominio', tags: ['1398', 'kerberos', 'ora', 'dominio', 'cartelle'], text: 'Sintomo: le cartelle condivise e la posta danno "Errore di sistema 1398" o chiedono la password, Internet funziona. Causa: l\'orologio del PC è lontano più di 5 minuti da quello del controller di dominio, e Kerberos rifiuta i biglietti. Soluzione: w32tm /query /status (Origine), w32tm /config /syncfromflags:domhier /update, w32tm /resync. Verifica: w32tm /stripchart /computer:DC01 /samples:3 /dataonly sotto il secondo, poi riaprire la cartella. Non correggere l\'ora a mano: torna sbagliata.' },
  { id: 'KB0017', title: 'La stampa resta in coda e non esce', tags: ['stampante', 'coda', 'spooler', 'stampa'], text: 'Sintomo: i documenti restano "in coda" e la stampante non stampa, da un solo PC. Causa frequente: il servizio Spooler fermo o bloccato su quel PC. Soluzione: Get-Service Spooler; se è fermo Start-Service Spooler (anche da remoto con Invoke-Command). Verifica: stampa di prova con l\'utente.' },
  { id: 'KB0031', title: 'Outlook chiede la password ogni dieci minuti', tags: ['outlook', 'password', 'posta'], text: 'Sintomo: Outlook chiede di continuo la password. Cause: password cambiata e vecchia rimasta in Gestione credenziali, oppure orologio sbagliato (vedi KB0042). Soluzione: rimuovere le credenziali vecchie, riavviare Outlook. Verifica: un\'ora senza richieste.' },
  { id: 'KB0008', title: 'PC con indirizzo 169.254 dopo un blackout', tags: ['169.254', 'apipa', 'rete', 'dhcp'], text: 'Sintomo: il PC non va in rete, ipconfig mostra 169.254.x.x. Causa: il PC si è acceso prima del router e non ha ricevuto un indirizzo. Soluzione: ipconfig /release e ipconfig /renew. Verifica: indirizzo della rete giusta e ping del gateway.' },
];

/** Lo storico del mese: per trovare i problemi che si ripetono. */
const STORICO: DeskTicket[] = [
  [3980, 'Gilda Ferri', 'Ferramenta Ferri', 'La stampante del bancone non stampa', 'Stampanti'],
  [3984, 'Luca Bianchi', 'Assicurazioni Orsa', 'Account bloccato', 'Account'],
  [3991, 'Laura Ferri', 'Logistica Dama', 'Le etichette non escono dalla stampante', 'Stampanti'],
  [3996, 'Marta Greco', 'Studio Greco', 'Stampe in coda da stamattina', 'Stampanti'],
  [4002, 'Pino Neri', 'Tabaccheria Neri', 'Il PC non va in rete dopo il temporale', 'Rete'],
  [4010, 'Aldo Marchi', 'Studio Marchi', 'Password scaduta', 'Account'],
  [4015, 'Nico Sala', 'Bar Ritorno', 'Gli scontrini restano in coda', 'Stampanti'],
  [4021, 'Aldo Marchi', 'Studio Marchi', 'Il PC si spegne da solo', 'Hardware'],
  [4033, 'Ada Corti', 'Officina Corti', 'Installare il programma dei preventivi', 'Software'],
  [4040, 'Mario Rossi', 'Logistica Dama', 'Non stampa niente dal mio PC', 'Stampanti'],
  [4051, 'Carla Villa', 'Logistica Dama', 'Account bloccato dopo le ferie', 'Account'],
  [4063, 'Aldo Marchi', 'Studio Marchi', 'Il PC si spegne ancora', 'Hardware'],
  [4070, 'Rita Bruni', 'Negozio Bruni', 'Il Wi-Fi del negozio cade', 'Rete'],
].map(([id, caller, company, title, cat]) =>
  T(id as number, caller as string, company as string, title as string, 'Vedi storico.', 7 * 24 * 60, {
    category: cat as string,
    state: 'Resolved',
    responded: true,
    impact: 'Medium',
    urgency: 'Medium',
    cause: id === 4021 || id === 4063 ? 'boh' : 'Vedi note.',
    solution: id === 4021 || id === 4063 ? 'sistemato' : 'Risolto e verificato con l\'utente.',
    notes: id === 4021 || id === 4063 ? [{ at: '12/12/2045 16:02', by: 'tecnico.sera', text: 'fatto', public: false }] : [],
  }),
);

function desk(tickets: DeskTicket[], over: Partial<DeskState> = {}): DeskState {
  const d: DeskState = { me: 'tecnico', now: '18/12/2045 09:00', tickets: tickets.map((t) => ({ ...t, notes: [...t.notes] })), kb: KB.map((k) => ({ ...k })), groups: GROUPS, log: [], ...over };
  // i ticket del giorno: la data di apertura segue il giorno della missione
  const day = Number(d.now.slice(0, 2));
  for (const t of d.tickets)
    if (t.state !== 'Resolved') {
      const at = new Date(Date.UTC(2045, 11, day, 9, 0) - t.age * 60000);
      t.opened = `${String(at.getUTCDate()).padStart(2, '0')}/12/2045 ${String(at.getUTCHours()).padStart(2, '0')}:${String(at.getUTCMinutes()).padStart(2, '0')}`;
    }
  return d;
}

// ---------------------------------------------------------------- il PC dell'help desk

function helpdesk(make: () => DeskState): () => WinSystem {
  return () =>
    makePc({
      hostname: 'HELPDESK-01',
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
        ramFreeMb: 9200,
        bios: 'LENOVO M4BKT3AA',
        installed: '12/03/2045, 09:14:22',
        boot: '18/12/2045, 08:02:51',
        uptimeDays: 0,
        domain: 'WORKGROUP',
        owner: 'Officina Lumen',
        hotfixes: ['KB5048667'],
        adapters: [{ name: 'Ethernet', kind: 'Ethernet', desc: 'Intel(R) Ethernet Connection (17) I219-LM', mac: '3C-52-82-40-01-22', connected: true, dhcp: true, ipv4: '192.168.40.22', mask: '255.255.255.0', gw: '192.168.40.1', dns: ['192.168.40.1'], dhcpServer: '192.168.40.1' }],
        disk: { totalGb: 476, freeGb: 288, label: 'Windows', serial: 'B7E1-02C4' },
        startup: [],
        desk: make(),
      } as WinOs,
      processes: baseProcesses(),
      files: {
        'Users\\tecnico\\Documents\\contratto-assistenza.txt': [
          'OFFICINA LUMEN · CONTRATTO DI ASSISTENZA · TEMPI DI SERVIZIO',
          '',
          'Priorità  Prima risposta   Risoluzione',
          'P1        15 minuti        4 ore',
          'P2        30 minuti        8 ore',
          'P3        4 ore            1 giorno',
          'P4        8 ore            5 giorni',
          '',
          'Impatto: quante persone o quanto lavoro sono fermi. Urgenza: quanto in fretta peggiora.',
          'Alto+alta = P1. Basso+bassa = P4.',
        ].join('\n') + '\n',
      },
    });
}

const reg = (key: string, make: () => WinSystem) => {
  if (WIN_PCS[key]) throw new Error(`PC già registrato: ${key}`);
  WIN_PCS[key] = make;
};

// Lunedì: la coda del fine settimana, tutta da valutare
reg('HELPDESK-LUN', helpdesk(() => desk([
  T(4101, 'Marta Greco', 'Studio Greco', 'Il server delle pratiche non risponde', 'Buongiorno, da stamattina nessuno dei dieci dello studio riesce ad aprire le pratiche: il disco P: ha la X rossa. Alle 11 abbiamo due udienze e i fascicoli sono lì dentro.', 12, { category: 'Rete e server' }),
  T(4102, 'Luca Bianchi', 'Assicurazioni Orsa', 'Il secondo monitor sfarfalla', 'Ciao, il secondo monitor ogni tanto sfarfalla per qualche secondo. Riesco a lavorare lo stesso, quando potete.', 95, { category: 'Hardware' }),
  T(4103, 'Laura Ferri', 'Logistica Dama', 'Il programma delle consegne è lentissimo', 'Da stamattina il programma delle consegne è lentissimo per tutti: ogni schermata ci mette un minuto. Si lavora, ma gli autisti aspettano i fogli di viaggio e la coda cresce.', 40, { category: 'Software' }),
  T(4104, 'Nico Sala', 'Bar Ritorno', 'La stampante degli scontrini non stampa', 'La stampante degli scontrini non stampa più. Alle 12 apriamo per il pranzo e senza scontrini non possiamo battere niente.', 20, { category: 'Stampanti' }),
  T(4105, 'Gilda Ferri', 'Ferramenta Ferri', 'Installare un programma per la musica', 'Vorrei installare un programma per la musica sul PC del negozio, per avere un po\' di sottofondo. Quando avete tempo.', 200, { kind: 'Request', category: 'Software' }),
])));

// Martedì: un cliente arrabbiato e un ticket che non dice niente
reg('HELPDESK-MAR', helpdesk(() => desk([
  T(4107, 'Aldo Marchi', 'Studio Marchi', 'IL PC SI SPEGNE DI NUOVO', 'È LA TERZA VOLTA CHE VI SCRIVO. Il PC si spegne da solo mentre faccio le fatture e ho perso il lavoro di stamattina. Se non lo sistemate questa volta cambio tecnico.', 8, { category: 'Hardware' }),
  T(4108, 'Luca Bianchi', 'Assicurazioni Orsa', 'Non riesco a entrare', 'Non riesco a entrare. Grazie.', 30, { category: 'Account', impact: 'Low', urgency: 'Medium' }),
  ...STORICO.filter((t) => t.caller === 'Aldo Marchi'),
], { now: '19/12/2045 09:00' })));

// Mercoledì: l'errore 1398 di nuovo, e lo storico del mese
reg('HELPDESK-MER', helpdesk(() => desk([
  T(4109, 'Luca Bianchi', 'Assicurazioni Orsa', 'Errore 1398 sulle cartelle', 'Da stamattina la cartella Sinistri dà "Errore di sistema 1398". Internet va.', 25, { category: 'Account', impact: 'Low', urgency: 'High' }),
  ...STORICO,
], { now: '20/12/2045 09:00' })));

// Giovedì: cose da passare ad altri, e un Mac
reg('HELPDESK-GIO', helpdesk(() => desk([
  T(4111, 'Allarme automatico', 'Assicurazioni Orsa', 'Tre account bloccati in 20 secondi', 'Avviso dal controller di dominio DC01: bloccati gli account fbassi, gmarini e osartori tra le 03:10:02 e le 03:10:21. Nome computer chiamante: PC-ORSA-07 per tutti e tre. Ufficio chiuso dalle 19.', 50, { category: 'Sicurezza' }),
  T(4112, 'Marta Greco', 'Studio Greco', 'Cerniera del portatile rotta', 'La cerniera del portatile si è rotta, lo schermo non sta più su. È un Dell Latitude comprato a marzo, numero di serie 7XK2Q93. Lo uso per le udienze.', 70, { category: 'Hardware', impact: 'Low', urgency: 'Medium' }),
  T(4114, 'Ada Corti', 'Officina Corti', 'Il Mac non fa più il backup', 'Ciao, il mio Mac dice che il disco "Backup Ada" è pieno e che l\'ultimo backup è di dieci giorni fa. Uso il programma con l\'orologio che gira all\'indietro, quello che fa le copie da solo. Cosa devo fare?', 35, { category: 'Backup', impact: 'Low', urgency: 'Medium' }),
], { now: '21/12/2045 09:00' })));

// Venerdì: il turno da soli, sul server di Logistica Dama
const VENERDI = (): DeskState =>
  desk([
    T(4121, 'Sergio Bruno', 'Logistica Dama', 'Account bloccato', 'Il mio account è bloccato. Ho cambiato la password ieri e stamattina ho aggiornato anche quella sul telefono. Non riesco a entrare nel PC del magazzino.', 26, { category: 'Account', impact: 'Medium', urgency: 'High' }),
    T(4122, 'Mario Rossi', 'Logistica Dama', 'Non stampa niente dal mio PC', 'Dal mio PC (PC-DAMA-04) non esce niente dalla stampante del magazzino. Gli altri stampano.', 50, { category: 'Stampanti', impact: 'Medium', urgency: 'Medium' }),
    T(4123, 'Piero Neri', 'Logistica Dama', 'Accesso alle fatture', 'Aggiungetemi al gruppo Amministrazione, devo vedere le fatture dei clienti per i miei giri. Grazie.', 90, { kind: 'Request', category: 'Account', impact: 'Low', urgency: 'Medium' }),
    T(4124, 'Laura Ferri', 'Logistica Dama', 'Un nome facile per il programma delle consegne', 'Possiamo avere un nome facile per il programma delle consegne, tipo "consegne", invece di srv02? I nuovi non se lo ricordano mai.', 120, { kind: 'Request', category: 'Rete e server', impact: 'Low', urgency: 'Low' }),
  ], { me: 'adm.lumen', now: '22/12/2045 09:00' });
WIN_PCS['SRV01-VENERDI'] = () =>
  srv01((os) => {
    os.desk = VENERDI();
    const u = os.ad!.users.find((x) => x.sam === 'sbruno')!;
    Object.assign(u, { locked: true, bad: 5, lastBad: '22/12/2045 08:31:12', pwdSet: '21/12/2045 17:40:02' });
  });

// ---------------------------------------------------------------- controlli

const psEv = (name: string, test?: (args: string[]) => boolean) => (ev: ShellEvent) => ev.type === 'command' && ev.name === `ps:${name}` && (!test || test(ev.args));
const tk = (sh: Shell, id: number) => deskOf(sh)?.tickets.find((t) => t.id === id);
const prio = (sh: Shell, id: number) => {
  const t = tk(sh, id);
  return t ? priorityOf(t.impact, t.urgency) : undefined;
};
const dlog = (sh: Shell, re: RegExp) => !!deskOf(sh)?.log.some((l) => re.test(l));
const osOf = (sh: Shell) => (sh.system as WinSystem | null)?.os as WinOs | undefined;
const lv = (sh: Shell, id: number, impact: Lvl, urgency: Lvl) => tk(sh, id)?.impact === impact && tk(sh, id)?.urgency === urgency;

export const CHW9: Chapter = {
  id: 'chW9',
  code: 'W9',
  title: 'Una settimana al supporto',
  subtitle: 'Il finale: la coda dei ticket, le persone, la documentazione, l\'escalation e un turno da soli',
  missions: [
    // ================================================================== W9.1
    {
      id: 'chW9-m1',
      title: 'Lunedì: la coda',
      tagline: 'Cinque ticket arrivati nel fine settimana, un tecnico solo, e uno dei cinque scade fra tre minuti.',
      xp: 100,
      pc: 'HELPDESK-LUN',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Che cos\'è un ticket',
          body: `@teo: Lunedì 18 dicembre. Teo è dal cliente tutta la mattina, Ilse in riunione: **la coda dell'help desk è tua**, fino a venerdì. È l'ultima prova della campagna, e non c'è niente di nuovo da imparare sui comandi. C'è da imparare il mestiere.

@teo: Ogni richiesta di aiuto diventa un **ticket**: una scheda con chi chiede, cosa non va, cosa è stato fatto e come è finita. È come la **cartella clinica** di un paziente: chi arriva dopo legge e sa tutto, senza fare di nuovo le stesse domande. Il ticket serve a tre cose:
- **non perdere niente**: una telefonata si dimentica, un ticket resta in coda finché qualcuno non lo chiude
- **ricordare**: tra sei mesi, lo stesso guasto si risolve in cinque minuti leggendo cosa hai fatto oggi
- **misurare**: quanti problemi, di che tipo, risolti in quanto tempo. È quello che il cliente paga

@teo: All'Officina i ticket stanno in **LumenDesk**, un modulo di PowerShell. Nelle aziende si usa quasi sempre un sito web (ServiceNow, Jira Service Management e altri), ma i campi e le regole sono gli stessi. \`Get-Ticket\` mostra la coda: **Id**, **Priority** (la priorità), **State** (lo stato: New, InProgress, OnHold, Resolved), **Due** (la prossima scadenza), **Caller** (chi chiede) e **Title**.`,
        },
        {
          kind: 'task',
          title: 'La coda di lunedì',
          body: `Guarda la coda dei ticket. Quanti sono? Invia il numero con \`flag\`.`,
          objective: 'Invia quanti ticket ci sono in coda.',
          hints: ['Il cmdlet di LumenDesk che elenca i ticket.', 'Get-Ticket'],
          answer: ['5', 'cinque'],
          success: `**Cinque**, tutti **New** e tutti senza priorità: "da valutare". Nessuno li ha ancora letti. In che ordine li prendi? Non nell'ordine in cui sono arrivati, e nemmeno da quello che urla di più.`,
        },
        {
          kind: 'lesson',
          title: 'Impatto e urgenza',
          body: `@teo: La **priorità** non si sceglie a sensazione: si calcola da due domande.
- **Impatto**: quanto lavoro è fermo? Una persona o tutto l'ufficio? Si lavora piano o non si lavora per niente?
- **Urgenza**: quanto in fretta peggiora? C'è una scadenza (un'udienza alle 11, il pranzo alle 12) o può aspettare domani?

@teo: Ognuna vale **High**, **Medium** o **Low**. Messe insieme danno la priorità, da **P1** (tutto fermo, subito) a **P4** (si fa quando c'è tempo). È come il **triage del pronto soccorso**: il codice rosso passa davanti a chi è arrivato prima con una storta, anche se si lamenta di più.

\`\`\`
              Urgenza alta   media   bassa
Impatto alto      P1          P2      P3
Impatto medio     P2          P3      P4
Impatto basso     P3          P4      P4
\`\`\`

@teo: \`Get-Ticket -Id 4101\` mostra un ticket intero: la **Description** è il messaggio dell'utente, con le sue parole. Leggila sempre tutta: i dettagli che decidono la priorità sono lì dentro (quante persone, che scadenza). Poi \`Set-Ticket -Id 4101 -Impact High -Urgency High\`: la priorità la calcola LumenDesk.`,
        },
        {
          kind: 'task',
          title: 'Leggere prima di valutare',
          body: `Apri il ticket **4101** e leggi tutto il messaggio di Marta Greco.`,
          objective: 'Mostra il ticket 4101 intero.',
          hints: ['Get-Ticket con -Id.', 'Get-Ticket -Id 4101'],
          check: psEv('ticket-read', (a) => a[0] === '4101'),
          success: `Dieci persone su dieci ferme, due **udienze alle 11**, i fascicoli bloccati. Tutto lo studio non lavora, e fra due ore il danno diventa enorme.`,
        },
        {
          kind: 'task',
          title: 'Il primo: 4101',
          body: `Valuta il ticket **4101**: impatto e urgenza.`,
          objective: 'Imposta impatto e urgenza del ticket 4101.',
          hints: ['Tutto lo studio fermo = impatto alto. Udienze fra due ore = urgenza alta.', 'Set-Ticket -Id 4101 -Impact High -Urgency High'],
          state: (sh) => lv(sh, 4101, 'High', 'High'),
          success: `**P1**: prima risposta entro 15 minuti, risoluzione entro 4 ore. Il ticket è aperto da 12 minuti: ne restano **3** per dire a Marta che qualcuno ci sta lavorando.`,
        },
        {
          kind: 'task',
          title: 'Gli altri quattro',
          body: `Valuta gli altri quattro ticket: **4102**, **4103**, **4104** e **4105**. Leggili uno per uno prima di decidere.`,
          objective: 'Imposta impatto e urgenza dei ticket 4102, 4103, 4104 e 4105.',
          hints: [
            '4102: una persona, lavora lo stesso, "quando potete". 4103: tutti lenti ma si lavora, la coda cresce. 4104: una cassa, ma senza scontrini il bar non incassa, e alle 12 apre. 4105: una richiesta, nessuna fretta.',
            'Set-Ticket -Id 4102 -Impact Low -Urgency Low; Set-Ticket -Id 4103 -Impact High -Urgency Medium; Set-Ticket -Id 4104 -Impact Medium -Urgency High; Set-Ticket -Id 4105 -Impact Low -Urgency Low',
          ],
          state: (sh) => prio(sh, 4102) === 'P4' && prio(sh, 4103) === 'P2' && prio(sh, 4104) === 'P2' && prio(sh, 4105) === 'P4' && tk(sh, 4103)?.impact === 'High',
          success: `Un P1, due P2, due P4. Il **4103** è P2 perché tutta l'azienda rallenta (impatto alto) ma si lavora (urgenza media). Il **4104** è P2 al contrario: una sola cassa, ma il pranzo è fra tre ore. Il monitor che sfarfalla e la musica aspettano: nessuno dei due ferma il lavoro.`,
        },
        {
          kind: 'quiz',
          title: 'Chi grida di più',
          question: 'Un utente scrive in maiuscolo "URGENTISSIMO!!!": il suo sfondo del desktop è cambiato. Che priorità ha?',
          options: [
            'Bassa: impatto basso e urgenza bassa, comunque lo scriva',
            'Alta: l\'utente ha scritto che è urgentissimo',
            'P1: se un utente si arrabbia, il caso diventa critico',
            'Nessuna: i ticket scritti in maiuscolo si rifiutano',
          ],
          correct: 0,
          explain: `La priorità si calcola su impatto e urgenza veri, non sul tono. All'utente si risponde con gentilezza, ma il codice rosso resta a chi ha tutto l'ufficio fermo.`,
        },
        {
          kind: 'lesson',
          title: 'I tempi del contratto',
          body: `@teo: Ogni priorità ha due scadenze, scritte nel contratto con il cliente: è lo **SLA** (Service Level Agreement, l'accordo sul livello di servizio). Il nostro è in \`Documents\\contratto-assistenza.txt\`:
- **prima risposta**: entro quanto l'utente sa che qualcuno ha letto e ci sta lavorando. P1 15 minuti, P2 30, P3 4 ore, P4 8 ore
- **risoluzione**: entro quanto il problema è risolto. P1 4 ore, P2 8, P3 un giorno, P4 cinque giorni

@teo: La colonna **Due** dice quanto manca alla prossima scadenza: \`risposta tra 3 min\`, o \`risposta scaduta da 10 min\`. Per ordinarle c'è anche **DueMin**, lo stesso tempo in minuti (negativo = già scaduta): \`Get-Ticket | Sort-Object DueMin\` mette in cima quelli che scadono prima.

@teo: Uno SLA scaduto non è solo una multa: è un cliente che ha aspettato senza sapere niente. Spesso basta una risposta di due righe, "ho letto, ci sto lavorando, ti richiamo entro le 10", per fermare l'orologio della prima risposta.`,
        },
        {
          kind: 'task',
          title: 'Chi scade per primo',
          body: `Ordina la coda per scadenza. Quale ticket è il più in ritardo? Invia il suo Id con \`flag\`.`,
          objective: 'Invia l\'Id del ticket con la scadenza più vicina (o già passata).',
          hints: ['Get-Ticket, poi Sort-Object sulla proprietà DueMin.', 'Get-Ticket | Sort-Object DueMin'],
          answer: ['4103'],
          success: `Il **4103**: P2, prima risposta in 30 minuti, ma è aperto da 40. **Scaduta da 10 minuti** mentre il ticket era ancora "da valutare". Per questo la coda si guarda appena arrivati: un ticket non valutato non ha scadenza visibile, ma l'orologio del cliente gira lo stesso. Subito dopo viene il 4101, fra 3 minuti.`,
        },
        {
          kind: 'lesson',
          title: 'Prendere in carico',
          body: `@teo: Un ticket che nessuno ha in mano è un ticket di tutti, cioè di nessuno. **Prendere in carico** vuol dire scrivere il tuo nome e cambiare lo stato:
\`Set-Ticket -Id 4101 -State InProgress -AssignedTo tecnico\`
- **InProgress**: qualcuno ci sta lavorando
- **AssignedTo**: chi. Se il cliente richiama, chi risponde al telefono sa a chi passarlo

@teo: Gli stati di un ticket seguono sempre lo stesso giro: **New** (arrivato), **InProgress** (in lavorazione), **OnHold** (in attesa di qualcosa: l'utente, un pezzo, un'approvazione), **Resolved** (risolto). Domani vedrai come si risponde all'utente; oggi il P1 lo prendi tu, e il P2 scaduto lo segnali a Teo.`,
        },
        {
          kind: 'task',
          title: 'Il P1 è tuo',
          body: `Prendi in carico il ticket **4101**: stato in lavorazione, assegnato a **tecnico**.`,
          objective: 'Metti il ticket 4101 in lavorazione, assegnato a tecnico.',
          hints: ['Set-Ticket con -State e -AssignedTo.', 'Set-Ticket -Id 4101 -State InProgress -AssignedTo tecnico'],
          state: (sh) => tk(sh, 4101)?.state === 'InProgress' && tk(sh, 4101)?.assignedTo?.toLowerCase() === 'tecnico',
          success: `Il 4101 ha un nome. Teo ti scrive dal cliente: "Il disco P: dello Studio Greco è il NAS: è ripartito dopo un aggiornamento, chiamo io Marta. Tu pensa al bar." Il lavoro di squadra passa dal ticket.`,
        },
        {
          kind: 'quiz',
          title: 'Guasto o richiesta',
          question: 'Gilda Ferri chiede di installare un programma per la musica. Che tipo di ticket è?',
          options: [
            'Una richiesta di servizio: non c\'è niente di rotto, chiede una cosa nuova',
            'Un incidente: il PC non ha un programma che serve all\'utente',
            'Un problema: la stessa cosa è già successa altre volte',
            'Un cambiamento urgente, da fare entro la giornata',
          ],
          correct: 0,
          explain: `Un **incidente** è qualcosa che funzionava e adesso no. Una **richiesta** è una cosa nuova: un programma, un accesso, un PC per chi arriva. Le richieste hanno di solito un percorso con l'approvazione di chi decide.`,
        },
      ],
      recap: [
        ['Get-Ticket', 'La coda: Id, priorità, stato, scadenza'],
        ['Get-Ticket -Id N', 'Un ticket intero, con il messaggio e le note'],
        ['Set-Ticket -Id N -Impact X -Urgency Y', 'La priorità si calcola: P1-P4'],
        ['Get-Ticket | Sort-Object DueMin', 'Prima quelli che scadono prima'],
        ['Set-Ticket -Id N -State InProgress -AssignedTo nome', 'Prendi in carico'],
      ],
    },
    // ================================================================== W9.2
    {
      id: 'chW9-m2',
      title: 'Martedì: le persone',
      tagline: 'Aldo Marchi scrive in maiuscolo, ed è la terza volta. Luca Bianchi scrive cinque parole. Tutti e due hanno ragione.',
      xp: 110,
      pc: 'HELPDESK-MAR',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Chi c\'è dall\'altra parte',
          body: `@ilse: Martedì. Prima di aprire la coda, una cosa che nessun comando ti insegna: dall'altra parte del ticket c'è **una persona** che non riesce a fare il suo lavoro. Non sa cosa sia un servizio o un driver, e non le interessa. Vuole tre cose: sapere che qualcuno l'ha ascoltata, sapere cosa succede adesso, sapere quando.

@ilse: Quando qualcuno è arrabbiato, di solito non è con te: è con il problema, e con il tempo che ha perso. Le regole:
- **non discutere** e non prenderla sul personale. "Ha ragione, è la terza volta e non doveva succedere" non è una resa, è la verità
- **niente colpe**: né all'utente ("ha cliccato lei"), né al collega che ha chiuso male il ticket. Si risolve il problema, non si cerca il colpevole
- **niente promesse impossibili**: "lo sistemo in cinque minuti" quando non sai la causa è una scadenza che mancherai

@ilse: Prima di rispondere, leggi la **storia**. \`Get-Ticket -Caller Marchi\` mostra tutti i ticket di quella persona, anche quelli chiusi.`,
        },
        {
          kind: 'task',
          title: 'La storia di Marchi',
          body: `Guarda tutti i ticket di **Aldo Marchi**, anche quelli già chiusi. Quanti sono, compreso quello di oggi? Invia il numero con \`flag\`.`,
          objective: 'Invia quanti ticket ha aperto Aldo Marchi, compreso quello di oggi.',
          hints: ['Get-Ticket con -Caller.', 'Get-Ticket -Caller Marchi'],
          answer: ['4', 'quattro'],
          success: `**Quattro**: una password scaduta e tre volte "il PC si spegne" (4021, 4063 e il 4107 di oggi). Non è la terza volta che scrive: è la terza volta per **lo stesso guasto**. Ha ragione a essere arrabbiato.`,
        },
        {
          kind: 'task',
          title: 'Cosa è stato fatto',
          body: `Apri il ticket **4063**, l'ultima volta che il PC di Marchi si è spento. Cosa c'è scritto nella soluzione? Invia la parola con \`flag\`.`,
          objective: 'Invia la soluzione scritta nel ticket 4063.',
          hints: ['Get-Ticket con -Id 4063: guarda Solution.', 'Get-Ticket -Id 4063'],
          answer: ['sistemato'],
          success: `"**sistemato**". Causa: "boh". Nota: "fatto". Nessuno sa cosa è stato fatto, quindi nessuno sa perché non ha funzionato. Domani vedrai come si scrive un ticket che serve. Oggi c'è un cliente da calmare.`,
        },
        {
          kind: 'lesson',
          title: 'La prima risposta',
          body: `@ilse: Una buona prima risposta ha sempre gli stessi pezzi, come una **lettera di un buon medico**:
1. **Il nome** della persona, e un saluto
2. **Riconosci** il problema e quanto pesa: "è la terza volta, e ha perso il lavoro di stamattina"
3. **Cosa hai capito**, con parole sue: così se hai capito male te lo dice subito
4. **Cosa succede adesso**: "oggi pomeriggio passa un tecnico a controllare la ventilazione e la temperatura"
5. **Quando** lo risenti: un orario o una scadenza, non "appena possibile"
6. **Cosa può fare intanto**: "salvi spesso, ogni dieci minuti"

@ilse: E una regola sopra tutte: **niente gergo**. Driver, BIOS, firmware, servizi: per te sono parole normali, per Marchi no. "Il computer si scalda troppo e si spegne per proteggersi" lo capisce chiunque. \`Send-TicketReply -Id 4107 -Text "..."\` manda la risposta per email: LumenDesk ti avvisa se trova parole tecniche, se manca un tempo o se il tono sembra un rimprovero.`,
        },
        {
          kind: 'task',
          title: 'Rispondere a Marchi',
          body: `Rispondi ad **Aldo Marchi** sul ticket **4107**: riconosci il problema, di' cosa succede adesso e **quando** lo risenti. Niente parole tecniche, niente colpe.`,
          objective: 'Manda una risposta al 4107 senza gergo, con un tempo, senza rimproveri.',
          hints: [
            'Send-TicketReply -Id 4107 -Text "...". Nome, riconosci, cosa fai, quando. Se LumenDesk ti avvisa, rispondi di nuovo meglio: conta l\'ultima.',
            'Send-TicketReply -Id 4107 -Text "Buongiorno signor Marchi, ha ragione: è la terza volta e ha perso il lavoro di stamattina. Oggi alle 15 passa un tecnico a controllare perché il computer si spegne. Intanto salvi spesso. La richiamo entro le 17."',
          ],
          state: (sh) => [...(deskOf(sh)?.log ?? [])].reverse().find((l) => l.startsWith('reply:4107:')) === 'reply:4107:clean:time:kind',
          success: `Risposta inviata, e la prima scadenza è rispettata. Marchi risponde dopo cinque minuti: "Va bene, grazie. Alle 15 ci sono." Il problema c'è ancora, ma adesso c'è anche un piano.`,
        },
        {
          kind: 'lesson',
          title: 'Le domande giuste e le note',
          body: `@ilse: Per capire un guasto servono domande, e ce ne sono di due tipi:
- **aperte**: "Mi racconta cosa stava facendo quando si è spento?". Fanno parlare la persona, e spesso esce il dettaglio che serve
- **chiuse**: "Si spegne di colpo o compare una schermata blu?". Confermano un'ipotesi con un sì o un no

@ilse: Prima di collegarti al PC di qualcuno, **chiedi il permesso** e scrivilo nel ticket. Sul suo schermo ci sono documenti, posta, fatture: guardi solo quello che serve al lavoro, e quello che vedi resta lì. È la **riservatezza**: un tecnico entra in tutti gli uffici, ed è per questo che deve essere più discreto di tutti.

@ilse: Quello che scopri va nel ticket come **nota di lavoro**: \`Add-TicketNote -Id 4107 -Text "..."\`. La vedono solo i tecnici. Si scrivono **fatti**, non opinioni: cosa hai chiesto, cosa ti ha risposto, cosa hai visto, cosa pensi di fare. Il tecnico che passa alle 15 leggerà la tua nota prima di partire.`,
        },
        {
          kind: 'task',
          title: 'La nota per chi passa alle 15',
          body: `Al telefono Marchi ti ha detto: si spegne **di colpo, senza schermata blu**, dopo circa **venti minuti** di lavoro; la **ventola** fa molto rumore; il PC sta **sotto la scrivania, contro il termosifone**. Scrivi una nota di lavoro sul ticket **4107** con questi fatti.`,
          objective: 'Aggiungi al 4107 una nota di lavoro con i fatti raccolti.',
          hints: ['Add-TicketNote -Id 4107 -Text "...": i fatti, uno dopo l\'altro, e la tua ipotesi.', 'Add-TicketNote -Id 4107 -Text "Si spegne di colpo senza schermata blu dopo circa 20 minuti. Ventola rumorosa. PC sotto la scrivania contro il termosifone. Ipotesi: surriscaldamento. Portare aria compressa."'],
          state: (sh) => !!tk(sh, 4107)?.notes.some((n) => !n.public && /termosifon|ventol|20 minuti|venti minuti/i.test(n.text)),
          success: `Il tecnico delle 15 parte con l'aria compressa, non con un disco nuovo. Spegnimenti di colpo dopo un po' di lavoro, ventola che urla, un termosifone vicino: **surriscaldamento**. Le due volte prima qualcuno aveva "sistemato" senza scriverlo, probabilmente riavviando.`,
        },
        {
          kind: 'task',
          title: 'Quanto è urgente',
          body: `Valuta il ticket **4107**: una persona sola, ma il guasto si ripete per la terza volta e gli fa perdere lavoro.`,
          objective: 'Imposta impatto e urgenza del ticket 4107.',
          hints: ['Una persona: impatto medio (non si lavora). Perde lavoro ogni giorno: urgenza alta.', 'Set-Ticket -Id 4107 -Impact Medium -Urgency High'],
          state: (sh) => prio(sh, 4107) === 'P2',
          success: `**P2**: risoluzione entro 8 ore, cioè oggi. Un guasto che torna per la terza volta non è più "una cosa piccola".`,
        },
        {
          kind: 'lesson',
          title: 'Quando manca tutto',
          body: `@ilse: Il **4108** di Luca Bianchi dice "Non riesco a entrare". Entrare dove? Nel PC, nella posta, nella cartella Sinistri, nel gestionale? Da quando? Che messaggio vede? Con un ticket così non si può fare niente, se non **chiedere**.

@ilse: Si risponde con poche domande precise, quelle che servono davvero, e si mette il ticket **in attesa**: \`Set-Ticket -Id 4108 -State OnHold\`. **OnHold** ferma l'orologio dello SLA: non è colpa tua se aspetti una risposta. Per questo LumenDesk non te lo lascia fare se prima non hai scritto perché aspetti.

@ilse: Attenzione a non abusarne: "in attesa" vuol dire in attesa di qualcosa che non dipende da te. Un ticket parcheggiato in OnHold per non farlo scadere è il modo più veloce di perdere un cliente.`,
        },
        {
          kind: 'task',
          title: 'Le domande a Luca',
          body: `Rispondi a **Luca Bianchi** sul ticket **4108** chiedendo dove non riesce a entrare, che messaggio vede e da quando, e di' **quando** lo richiami. Poi metti il ticket **in attesa**.`,
          objective: 'Rispondi con le domande al 4108 e mettilo in attesa.',
          hints: ['Send-TicketReply con le domande e un orario, poi Set-Ticket -State OnHold.', 'Send-TicketReply -Id 4108 -Text "Ciao Luca, dove non riesci a entrare: nel PC, nella posta o in una cartella? Che messaggio vedi, e da quando? Se mi rispondi entro le 11 ti richiamo subito." ; Set-Ticket -Id 4108 -State OnHold'],
          state: (sh) => tk(sh, 4108)?.state === 'OnHold' && dlog(sh, /^reply:4108:/),
          success: `Il 4108 aspetta Luca, con l'orologio fermo. Alle 10:20 risponde: "La cartella Sinistri, errore 1398, da stamattina." Lo ritrovi domani.`,
        },
        {
          kind: 'quiz',
          title: 'Durante l\'intervento',
          question: 'Sei collegato al PC di un cliente e sul desktop c\'è un file "stipendi 2045.xlsx". Cosa fai?',
          options: [
            'Non lo apro: lavoro solo su quello che serve al ticket',
            'Lo apro per controllare che non sia un virus',
            'Lo copio sul mio PC per sicurezza, nel caso si rompa il disco',
            'Lo segnalo al titolare, perché i dati sensibili non stanno sul desktop',
          ],
          correct: 0,
          explain: `Il tecnico entra dappertutto proprio perché ci si fida che non guardi. Se pensi che un file vada protetto meglio, lo dici in generale ("i documenti riservati andrebbero in una cartella protetta"), senza aprirlo.`,
        },
        {
          kind: 'quiz',
          title: 'Il telefono durante la visita',
          question: 'Sei dal cliente e ti squilla il cellulare per una questione personale. Cosa fai?',
          options: [
            'Non rispondo, o chiedo scusa e richiamo più tardi fuori dall\'ufficio',
            'Rispondo: è una chiamata breve, il cliente capirà',
            'Rispondo in vivavoce, così continuo a lavorare',
            'Spengo il telefono per tutto il giorno, anche per Teo e Ilse',
          ],
          correct: 0,
          explain: `Durante un intervento l'attenzione è del cliente. Le chiamate di lavoro urgenti si gestiscono chiedendo un momento; quelle personali aspettano. Puntualità, attenzione e un linguaggio adatto sono parte del lavoro quanto i comandi.`,
        },
      ],
      recap: [
        ['Get-Ticket -Caller Nome', 'La storia di una persona, anche i ticket chiusi'],
        ['Send-TicketReply -Id N -Text "..."', 'Risposta all\'utente: nome, cosa hai capito, cosa succede, quando'],
        ['Add-TicketNote -Id N -Text "..."', 'Nota di lavoro per i tecnici: fatti, non opinioni'],
        ['Set-Ticket -Id N -State OnHold', 'In attesa di qualcosa che non dipende da te (orologio fermo)'],
      ],
    },
    // ================================================================== W9.3
    {
      id: 'chW9-m3',
      title: 'Mercoledì: scrivere perché resti',
      tagline: 'L\'errore 1398 è tornato. Qualcuno l\'ha già risolto: basta trovarlo. E le stampanti, nell\'ultimo mese, hanno un problema che nessuno ha visto.',
      xp: 110,
      pc: 'HELPDESK-MER',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'La base di conoscenza',
          body: `@ilse: Mercoledì. Il **4109** è il ticket di ieri di Luca Bianchi: "Errore 1398 sulle cartelle". L'hai già visto nel capitolo W7, ma il collega che domani sarà al tuo posto forse no.

@ilse: Per questo esiste la **base di conoscenza** (in inglese **knowledge base**): gli articoli scritti dai tecnici sui problemi già risolti, con sintomo, causa, soluzione e verifica. È il **ricettario di famiglia**: la nonna non c'è, ma la torta viene uguale.

@ilse: \`Search-KB 1398\` cerca negli articoli. Si cerca con le parole dell'utente o con il messaggio d'errore esatto: i codici come 1398 o 0x80070422 sono le parole migliori, perché non hanno sinonimi. \`Get-KBArticle -Id KB0042\` mostra un articolo intero.`,
        },
        {
          kind: 'task',
          title: 'Qualcuno l\'ha già risolto',
          body: `Cerca nella base di conoscenza l'errore **1398**. Qual è l'Id dell'articolo? Invialo con \`flag\`.`,
          objective: 'Invia l\'Id dell\'articolo sull\'errore 1398.',
          hints: ['Search-KB con il codice d\'errore.', 'Search-KB 1398'],
          answer: ['kb0042'],
          success: `**KB0042**: "Errore 1398 sulle cartelle condivise del dominio".`,
        },
        {
          kind: 'task',
          title: 'Leggere l\'articolo',
          body: `Apri l'articolo **KB0042** e leggilo tutto: sintomo, causa, soluzione e verifica.`,
          objective: 'Mostra l\'articolo KB0042.',
          hints: ['Get-KBArticle con -Id.', 'Get-KBArticle -Id KB0042'],
          check: psEv('get-kbarticle'),
          success: `Orologio del PC lontano più di 5 minuti, Kerberos rifiuta i biglietti, \`w32tm\` per rimettere la fonte del dominio. Teo ha seguito l'articolo al telefono con Luca: in tre minuti la cartella Sinistri si apre. Il ticket va chiuso. Bene.`,
        },
        {
          kind: 'lesson',
          title: 'Chiudere bene',
          body: `@ilse: Ricordi il 4063? "Causa: boh. Soluzione: sistemato." Un ticket chiuso così è un ticket che tornerà. Un ticket chiuso bene ha tre cose:
- **la causa**: perché è successo. "L'orologio del PC era indietro di 9 minuti: dopo la sostituzione della batteria il PC prendeva l'ora dall'orologio interno"
- **la soluzione**: cosa hai fatto, passo per passo, con i comandi. "w32tm /config /syncfromflags:domhier /update, poi w32tm /resync"
- **la verifica**: come sai che adesso funziona. "Differenza con DC01 sotto il secondo; provato con Luca: la cartella Sinistri si apre"

@ilse: E prima di chiudere, **l'utente lo deve sapere**: una risposta con cosa è successo, in parole semplici, e l'invito a riscrivere se il problema torna.

@ilse: \`Close-Ticket -Id 4109 -Cause "..." -Solution "..."\`. LumenDesk rifiuta le chiusure vaghe ("fatto", "risolto"), quelle senza verifica e quelle senza una risposta all'utente. Chi legge fra sei mesi, magari sei tu, ti ringrazierà.`,
        },
        {
          kind: 'task',
          title: 'Dillo a Luca',
          body: `Rispondi a **Luca Bianchi** sul ticket **4109**: cosa è successo, in parole semplici, e cosa fare se torna. Niente parole tecniche.`,
          objective: 'Manda la risposta di chiusura al 4109, senza gergo.',
          hints: ['Send-TicketReply. L\'orologio, in parole semplici. Un tempo: "se domani torna, scrivici".', 'Send-TicketReply -Id 4109 -Text "Ciao Luca, l\'orologio del tuo PC era indietro di qualche minuto e il server non ti riconosceva: ora prende l\'ora giusta da solo. Se domani la cartella non si apre, scrivici subito."'],
          state: (sh) => dlog(sh, /^reply:4109:clean:/),
          success: `Luca risponde con un pollice in su. Adesso il ticket si può chiudere.`,
        },
        {
          kind: 'task',
          title: 'La chiusura che serve',
          body: `Chiudi il ticket **4109** con la **causa** e una **soluzione** che contenga i passi e la **verifica**. (Teo ha usato \`w32tm /config /syncfromflags:domhier /update\` e \`w32tm /resync\`; la differenza con DC01 ora è sotto il secondo e la cartella si apre.)`,
          objective: 'Chiudi il 4109 con causa, soluzione e verifica.',
          hints: [
            'Close-Ticket -Id 4109 -Cause "..." -Solution "...". Nella soluzione: i comandi e come hai verificato. Se LumenDesk rifiuta, leggi perché.',
            'Close-Ticket -Id 4109 -Cause "Orologio del PC indietro di 9 minuti, sincronizzato con l\'orologio interno invece che con il dominio" -Solution "w32tm /config /syncfromflags:domhier /update e w32tm /resync (KB0042). Verificato: differenza con DC01 sotto il secondo, la cartella Sinistri si apre"',
          ],
          state: (sh) => dlog(sh, /^close:4109$/),
          success: `Un ticket che fra sei mesi spiegherà tutto in dieci secondi. E con il riferimento a KB0042, chi lo legge sa anche dove trovare il procedimento completo.`,
        },
        {
          kind: 'lesson',
          title: 'Il problema dietro i ticket',
          body: `@ilse: Un guasto risolto è un **incidente** chiuso. Ma se lo stesso guasto torna ogni settimana, c'è un **problema**: una causa comune che nessuno ha cercato. Gestire gli incidenti vuol dire spegnere i fuochi; gestire i problemi vuol dire capire perché prendono fuoco.

@ilse: I ticket chiusi servono proprio a questo. \`Get-Ticket -State Resolved | Group-Object Category\` raggruppa i ticket risolti per categoria e li conta: **Count** dice quanti per ognuna. È lo stesso \`Group-Object\` del capitolo W2, su dati diversi.

@ilse: Quando trovi qualcosa che si ripete, due cose: si scrive un **articolo** nella base di conoscenza, così il prossimo lo risolve in cinque minuti; e si segnala a chi può togliere la causa (un PC da sostituire, una configurazione da cambiare).`,
        },
        {
          kind: 'task',
          title: 'Cosa si ripete',
          body: `Raggruppa per categoria i ticket **risolti** dell'ultimo mese. Quale categoria ha più ticket? Inviala con \`flag\`.`,
          objective: 'Invia la categoria con più ticket risolti.',
          hints: ['Get-Ticket -State Resolved, poi Group-Object sulla proprietà Category.', 'Get-Ticket -State Resolved | Group-Object Category'],
          answer: ['stampanti', 'stampante'],
          success: `**Stampanti: 5** su 14. Ferramenta, Dama due volte, Studio Greco, Bar Ritorno: sempre "la stampa resta in coda", sempre da un solo PC. C'è già KB0017, ma è di due righe e nessuno lo usa.`,
        },
        {
          kind: 'lesson',
          title: 'Scrivere un articolo',
          body: `@ilse: Un buon articolo si trova e si usa:
- **il titolo** dice il **sintomo**, con le parole dell'utente: "La stampa resta in coda e non esce da un solo PC". Nessun utente scrive "spooler bloccato"
- **il testo**: causa, soluzione passo per passo con i comandi, e come si verifica. Se ci sono casi diversi, uno per riga
- **le parole chiave** (\`-Tags\`): quelle con cui lo cercheresti

@ilse: \`New-KBArticle -Title "..." -Text "..." -Tags "stampa, coda, spooler"\`. Si scrive per il collega più nuovo dell'officina, non per te.`,
        },
        {
          kind: 'task',
          title: 'L\'articolo sulle stampe',
          body: `Scrivi un articolo sulla stampa che resta in coda da un solo PC: titolo con il sintomo (deve contenere la parola **stampa**), testo con causa, soluzione e verifica.`,
          objective: 'Pubblica un articolo sulla stampa in coda.',
          hints: [
            'New-KBArticle con -Title, -Text e -Tags. Causa: il servizio Spooler fermo su quel PC; soluzione: Get-Service Spooler e Start-Service Spooler, anche da remoto con Invoke-Command; verifica: stampa di prova.',
            'New-KBArticle -Title "La stampa resta in coda e non esce da un solo PC" -Text "Causa: il servizio Spooler fermo su quel PC. Soluzione: Get-Service Spooler, poi Start-Service Spooler, anche da remoto con Invoke-Command. Verifica: stampa di prova con l\'utente." -Tags "stampa, coda, spooler"',
          ],
          state: (sh) => dlog(sh, /^kbnew:kb\d+:.*stamp/i),
          success: `Il prossimo "non stampa" si risolve in cinque minuti. E nel rapporto del mese a Teo scrivi: cinque ticket sulle stampe in un mese, da capire perché lo Spooler si ferma. Quella è la causa del problema, non dei singoli incidenti.`,
        },
        {
          kind: 'quiz',
          title: 'Prima di cambiare',
          question: 'Ilse vuole cambiare stasera il server DNS di tutta la Logistica Dama. Cosa deve esserci prima?',
          options: [
            'Una richiesta di modifica approvata, con un piano per tornare indietro',
            'Un ticket chiuso che dice che il DNS di prima funzionava',
            'Un messaggio a tutti i dipendenti, scritto dopo la modifica',
            'Niente: le modifiche fatte di sera non disturbano nessuno',
          ],
          correct: 0,
          explain: `È la **gestione delle modifiche**: cosa si cambia, perché, chi approva, quando, cosa si fa se va male (**piano di rollback**), e chi va avvisato prima. Le modifiche fatte "al volo" sono la prima causa dei guasti del giorno dopo.`,
        },
        {
          kind: 'quiz',
          title: 'Che cosa si documenta',
          question: 'Quale di queste NON va nella nota di un ticket?',
          options: [
            'La password che l\'utente ti ha detto al telefono',
            'I comandi che hai eseguito e cosa hanno risposto',
            'Il nome del PC e la versione di Windows',
            'Cosa ti ha detto l\'utente, con le sue parole',
          ],
          correct: 0,
          explain: `Un ticket lo leggono in tanti e resta per anni: le password non si scrivono mai. Se un utente te la dice, la fai cambiare. Il resto (comandi, risultati, PC, parole dell'utente) è proprio quello che serve.`,
        },
      ],
      recap: [
        ['Search-KB parole', 'Cerca nella base di conoscenza (meglio con il codice d\'errore)'],
        ['Get-KBArticle -Id KBnnnn', 'Un articolo intero'],
        ['Close-Ticket -Id N -Cause "..." -Solution "..."', 'Causa, soluzione con i passi, verifica'],
        ['Get-Ticket -State Resolved | Group-Object Category', 'Cosa si ripete: i problemi dietro gli incidenti'],
        ['New-KBArticle -Title "sintomo" -Text "..." -Tags "..."', 'Un articolo per il prossimo collega'],
      ],
    },
    // ================================================================== W9.4
    {
      id: 'chW9-m4',
      title: 'Giovedì: passare la palla',
      tagline: 'Un allarme alle tre di notte, una cerniera in garanzia e un Mac. Il buon tecnico sa anche cosa non deve fare da solo.',
      xp: 110,
      pc: 'HELPDESK-GIO',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'I livelli del supporto',
          body: `@teo: Giovedì. L'help desk lavora a **livelli**:
- **primo livello** (L1, tu): risponde a tutti, risolve i problemi comuni, raccoglie le informazioni
- **secondo livello** (L2): sistemisti, rete, sicurezza. Casi più difficili o che richiedono permessi che il primo livello non ha
- **terzo livello** (L3) e **fornitori**: chi ha costruito il prodotto, la garanzia, il produttore del gestionale

@teo: Passare un caso al livello sopra si chiama **escalation**, e non è una sconfitta: è il sistema che funziona. Si passa quando:
- serve un **permesso** che non hai (ricordi "Insufficient access rights" nel W7?)
- c'è un sospetto di **attacco**: la sicurezza deve saperlo subito, e tu non devi toccare le prove
- il pezzo è in **garanzia**, o il guasto è nel prodotto di qualcun altro
- lo **SLA** sta per scadere e da solo non ce la fai

@teo: Il passaggio si fa con \`Move-Ticket -Id N -Group Sicurezza -Note "..."\`. La **nota** è tutto: cosa succede, cosa hai già fatto, cosa hai visto, chi è l'utente. Chi la riceve deve poter partire senza richiamare nessuno. È come il **passaggio di consegne tra infermieri** a fine turno.`,
        },
        {
          kind: 'task',
          title: 'L\'allarme delle tre',
          body: `Apri il ticket **4111**. Da quale PC arrivano i tentativi? Invia il nome con \`flag\`.`,
          objective: 'Invia il nome del PC da cui arrivano i tentativi del 4111.',
          hints: ['Get-Ticket -Id 4111: leggi la descrizione.', 'Get-Ticket -Id 4111'],
          answer: ['pc-orsa-07'],
          success: `**PC-ORSA-07**, alle tre di notte, a ufficio chiuso. Tre account di uffici diversi in venti secondi: è lo schema del **password spraying** che hai visto nel W7. Non è un ticket da sbloccare: è un possibile attacco in corso.`,
        },
        {
          kind: 'task',
          title: 'Alla sicurezza, con i fatti',
          body: `Dai al **4111** la priorità giusta (un possibile attacco in corso), poi passalo al gruppo **Sicurezza** con una nota completa. Non sbloccare gli account.`,
          objective: 'Porta il 4111 a P1 e passalo alla Sicurezza con una nota.',
          hints: [
            'Set-Ticket con impatto e urgenza alti; poi Move-Ticket -Group Sicurezza -Note con i fatti: account, orari, PC, cosa non hai fatto.',
            'Set-Ticket -Id 4111 -Impact High -Urgency High; Move-Ticket -Id 4111 -Group Sicurezza -Note "Tre account bloccati tra 03:10:02 e 03:10:21, tutti da PC-ORSA-07, ufficio chiuso. Possibile password spraying. Non ho sbloccato niente e non ho toccato il PC."',
          ],
          state: (sh) => prio(sh, 4111) === 'P1' && dlog(sh, /^move:4111:sicurezza$/),
          success: `La sicurezza ha tutto: account, orari, PC, e la certezza che nessuno ha toccato niente. Dieci minuti dopo PC-ORSA-07 è isolato dalla rete. Se avessi sbloccato i tre account "per far lavorare la gente", chi sta provando le password avrebbe avuto altri cinque tentativi per ognuno.`,
        },
        {
          kind: 'lesson',
          title: 'Garanzia e fornitori',
          body: `@teo: Il **4112**: la cerniera del portatile di Marta Greco. Comprato a marzo, quindi in **garanzia**. Aprirlo da soli vuol dire perdere la garanzia, e una cerniera si ripara con il pezzo originale. Il caso va al **fornitore**.

@teo: Per il fornitore servono sempre le stesse cose, e vanno nella nota:
- **modello** e **numero di serie** (sull'etichetta sotto il portatile, o \`Get-CimInstance Win32_BIOS\` se il PC si accende)
- **data di acquisto** e **sintomo**
- **dati sul disco**: prima di spedire un PC, i dati vanno salvati. Se il disco parte con il PC, i dati di un cliente escono dall'ufficio

@teo: E all'utente si dice **subito** cosa succede e quanto ci vuole: un portatile in riparazione sono giorni, e Marta ha le udienze. Se l'officina ha un **portatile sostitutivo**, si offre.`,
        },
        {
          kind: 'task',
          title: 'Al fornitore',
          body: `Passa il ticket **4112** al gruppo **Fornitore** con una nota (modello, numero di serie, data di acquisto, sintomo, dati salvati prima della spedizione). Poi rispondi a **Marta Greco** con cosa succede e **quando**.`,
          objective: 'Passa il 4112 al Fornitore e rispondi a Marta.',
          hints: [
            'Move-Ticket -Group Fornitore -Note "..."; poi Send-TicketReply con i tempi e il portatile sostitutivo.',
            'Move-Ticket -Id 4112 -Group Fornitore -Note "Dell Latitude, serie 7XK2Q93, acquistato a marzo 2045, in garanzia. Cerniera sinistra rotta. Salvare i dati prima della spedizione." ; Send-TicketReply -Id 4112 -Text "Buongiorno Marta, il portatile è in garanzia: lo ritiriamo domani alle 9 e intanto le lasciamo un portatile sostitutivo con i suoi documenti. La riparazione richiede circa cinque giorni."',
          ],
          state: (sh) => dlog(sh, /^move:4112:fornitore$/) && dlog(sh, /^reply:4112:[a-z]+:time:/),
          success: `Il fornitore ha tutto per aprire la pratica, Marta sa quando ha di nuovo il suo portatile e domani alle udienze ne ha uno. Un ticket passato bene è un ticket che il cliente non vede nemmeno.`,
        },
        {
          kind: 'lesson',
          title: 'Un Mac sul banco',
          body: `@teo: Il **4114** è di Ada Corti, e Ada usa un **Mac**. Il tecnico Windows se ne trova uno davanti più spesso di quanto pensi, e le idee sono le stesse: cambiano i nomi. Il sistema si chiama **macOS**:
- **Finder**: è l'Esplora file del Mac
- **Impostazioni di Sistema** (nelle versioni vecchie Preferenze di Sistema): il Pannello di controllo e le Impostazioni di Windows insieme. Gli aggiornamenti sono in Generali → Aggiornamento Software
- **Spotlight** (Cmd+Spazio): la ricerca, per aprire qualsiasi app scrivendo il nome
- **Monitoraggio Attività**: la Gestione attività del Mac. **Utility Disco**: Gestione disco
- **Time Machine**: il backup automatico, ora per ora, su un disco esterno o di rete. L'icona è un orologio con la freccia che gira all'indietro
- **FileVault**: la cifratura del disco, come BitLocker. **Portachiavi** (Keychain): dove il Mac custodisce le password
- **Terminale**: la riga di comando. Dentro c'è una shell come quella dei capitoli Linux: \`ls\`, \`cd\`, \`pwd\` funzionano uguali

@teo: Quando un disco di Time Machine si riempie, di solito il Mac cancella da solo i backup più vecchi. Se non lo fa, spesso il disco è usato anche per altro (qualcuno ci ha copiato foto e video), oppure è troppo piccolo per il Mac. La soluzione si spiega all'utente, passo per passo, con parole sue.`,
        },
        {
          kind: 'task',
          title: 'Il programma con l\'orologio',
          body: `Leggi il ticket **4114**. Come si chiama il programma che Ada descrive, quello che fa le copie da solo? Invia il nome con \`flag\`.`,
          objective: 'Invia il nome del programma di backup del Mac.',
          hints: ['Get-Ticket -Id 4114; l\'orologio che gira all\'indietro è il backup del Mac.', 'Get-Ticket -Id 4114'],
          answer: ['time machine', 'timemachine'],
          success: `**Time Machine**. Gli utenti descrivono le icone, non i nomi: per questo conoscere l'aspetto delle cose aiuta quanto conoscere i comandi.`,
        },
        {
          kind: 'task',
          title: 'Rispondere ad Ada',
          body: `Rispondi ad **Ada Corti** sul **4114**: chiedile se sul disco "Backup Ada" ha copiato anche altro (foto, video), e di' **quando** la richiami per sistemare insieme. Parole semplici.`,
          objective: 'Rispondi al 4114 senza gergo e con un tempo.',
          hints: ['Send-TicketReply: una domanda chiara e un orario.', 'Send-TicketReply -Id 4114 -Text "Ciao Ada, il disco dei backup è pieno: per caso ci hai copiato anche foto o video? Ti chiamo oggi alle 15 e lo sistemiamo insieme, in dieci minuti."'],
          state: (sh) => dlog(sh, /^reply:4114:clean:time:/),
          success: `Ada risponde: "Sì, le foto del matrimonio di mia figlia, 400 GB." Il disco da 500 GB faceva da backup e da archivio. Alle 15 le spieghi come spostarle: un'altra copia, su un altro disco. Le foto di un matrimonio meritano almeno due copie.`,
        },
        {
          kind: 'quiz',
          title: 'La nota di passaggio',
          question: 'Quale nota di escalation è fatta meglio?',
          options: [
            '"PC-DAMA-11 non va in rete da stamattina; cavo e porta provati, ipconfig 169.254, rinnovo fallito. Utente Carla Villa, int. 214"',
            '"Non va la rete, vedete voi"',
            '"Urgente!!! Carla è arrabbiata, chiamatela subito"',
            '"PC-DAMA-11 rotto, sostituire"',
          ],
          correct: 0,
          explain: `Una buona nota dice cosa succede, cosa è già stato provato e con quale risultato, e chi è l'utente. Chi la riceve parte dal punto in cui ti sei fermato, non da zero.`,
        },
        {
          kind: 'quiz',
          title: 'BitLocker sul Mac',
          question: 'Un cliente chiede di cifrare il disco del suo MacBook, come hai fatto con BitLocker sui PC. Quale funzione usi?',
          options: [
            'FileVault, nelle Impostazioni di Sistema',
            'Time Machine, con il backup cifrato attivo',
            'Il Portachiavi, aggiungendo una password al disco',
            'Utility Disco, formattando il disco in exFAT',
          ],
          correct: 0,
          explain: `**FileVault** cifra il disco del Mac, come BitLocker. Anche lì c'è una **chiave di ripristino** da custodire fuori dal computer. Il Portachiavi conserva le password, Time Machine fa i backup.`,
        },
      ],
      recap: [
        ['Move-Ticket -Id N -Group G -Note "..."', 'Escalation: cosa succede, cosa hai fatto, cosa hai visto'],
        ['Sicurezza', 'Sospetto attacco: subito, senza toccare le prove'],
        ['Fornitore', 'Garanzia: modello, serie, data, sintomo; dati salvati prima'],
        ['macOS', 'Finder, Impostazioni di Sistema, Spotlight, Monitoraggio Attività, Time Machine, FileVault, Portachiavi'],
      ],
    },
    // ================================================================== W9.5
    {
      id: 'chW9-m5',
      title: 'Venerdì: il turno',
      tagline: 'Teo è in ferie da oggi, Ilse è dal dentista. Quattro ticket di Logistica Dama, il server e tu.',
      xp: 150,
      pc: 'SRV01-VENERDI',
      console: 'ps',
      steps: [
        {
          kind: 'lesson',
          title: 'Il metodo del turno',
          body: `@teo: Venerdì. Teo ti ha lasciato un biglietto: "Il turno di oggi è tuo. Lavori dal server di Logistica Dama con \`adm.lumen\`, e LumenDesk è installato anche lì. Le priorità le ho già messe io. Buon lavoro, e ricordati il metodo."

@teo: Il metodo è sempre lo stesso, per ogni ticket:
1. **Ordina** la coda per scadenza: \`Get-Ticket | Sort-Object DueMin\`
2. **Leggi** tutto il ticket, e la storia se serve
3. **Capisci la causa** prima di toccare: è quello che hai imparato dal capitolo W5 in poi
4. **Risolvi**, con i comandi che conosci
5. **Verifica** che funzioni davvero
6. **Rispondi** all'utente, in parole semplici
7. **Chiudi** con causa, soluzione e verifica

@teo: E un ticket non si risolve per forza facendo quello che chiede l'utente. A volte la risposta giusta è "no, ma ecco come si fa".`,
        },
        {
          kind: 'task',
          title: 'Da dove si comincia',
          body: `Ordina la coda per scadenza. Quale ticket prendi per primo? Invia il suo Id con \`flag\`.`,
          objective: 'Invia l\'Id del ticket che scade per primo.',
          hints: ['Get-Ticket, poi Sort-Object DueMin.', 'Get-Ticket | Sort-Object DueMin'],
          answer: ['4121'],
          success: `Il **4121**, P2: Sergio Bruno non riesce a entrare e la prima risposta scade fra 4 minuti.`,
        },
        {
          kind: 'lesson',
          title: '4121: l\'account di Sergio',
          body: `@teo: Il W7 te l'ha insegnato: un account bloccato **non si sblocca a occhi chiusi**. Prima si guarda perché si è bloccato: \`Get-ADUser sbruno -Properties LockedOut,BadLogonCount,LastBadPasswordAttempt,PasswordLastSet\`. Se la password è stata cambiata ieri e i tentativi sbagliati sono di stamattina presto, la causa più probabile è un dispositivo con la password vecchia. Sergio scrive di aver già aggiornato il telefono: la causa è tolta, e si può sbloccare con \`Unlock-ADAccount sbruno\`.

@teo: Prima però una risposta veloce a Sergio: la prima scadenza è fra pochi minuti, e "ci sto lavorando, entro dieci minuti puoi entrare" ferma l'orologio. Poi lo sblocco, poi la chiusura con causa, soluzione e verifica.`,
        },
        {
          kind: 'task',
          title: 'Sergio torna al lavoro',
          body: `Controlla l'account **sbruno**, sbloccalo, rispondi a Sergio e chiudi il ticket **4121** con causa, soluzione e verifica.`,
          objective: 'Sblocca sbruno, rispondi e chiudi il 4121.',
          hints: [
            'Get-ADUser sbruno -Properties LockedOut,BadLogonCount,PasswordLastSet; Unlock-ADAccount sbruno; Send-TicketReply; Close-Ticket.',
            'Unlock-ADAccount sbruno; Send-TicketReply -Id 4121 -Text "Ciao Sergio, il tuo account era bloccato perché il telefono provava ancora la password vecchia. Ora puoi entrare: se entro stasera si blocca di nuovo, scrivimi." ; Close-Ticket -Id 4121 -Cause "Telefono con la password vecchia dopo il cambio di ieri: cinque tentativi sbagliati, account bloccato" -Solution "Telefono già aggiornato dall\'utente, Unlock-ADAccount sbruno. Verificato: LockedOut False, Sergio è entrato"',
          ],
          state: (sh) => osOf(sh)?.ad?.users.find((u) => u.sam === 'sbruno')?.locked === false && dlog(sh, /^close:4121$/),
          success: `Sergio è dentro. E se lunedì l'account si blocca di nuovo, chi legge il 4121 sa già dove guardare: un altro dispositivo con la password vecchia.`,
        },
        {
          kind: 'lesson',
          title: '4122: la stampa di Mario',
          body: `@teo: "Dal mio PC non esce niente, gli altri stampano": è l'articolo che hai scritto mercoledì. Un solo PC, quindi la stampante funziona: il problema è su **PC-DAMA-04**. Il servizio che gestisce le stampe si chiama **Spooler**. Dal server lo guardi senza alzarti, con il comando remoto del capitolo W8:
\`Invoke-Command -ComputerName PC-DAMA-04 -ScriptBlock { Get-Service Spooler }\`
e se è fermo lo fai ripartire con \`Start-Service Spooler\` nello stesso modo.

@teo: Poi si verifica: lo stato deve essere **Running**, e Mario deve provare una stampa. Nella chiusura il riferimento all'articolo aiuta chi legge.`,
        },
        {
          kind: 'task',
          title: 'La stampante del magazzino',
          body: `Controlla da remoto il servizio di stampa su **PC-DAMA-04** e fallo ripartire. Poi rispondi a Mario e chiudi il **4122**.`,
          objective: 'Riavvia lo Spooler su PC-DAMA-04, rispondi e chiudi il 4122.',
          hints: [
            'Invoke-Command -ComputerName PC-DAMA-04 -ScriptBlock { Get-Service Spooler }, poi lo stesso con Start-Service Spooler; poi Send-TicketReply e Close-Ticket.',
            'Invoke-Command -ComputerName PC-DAMA-04 -ScriptBlock { Start-Service Spooler } ; Send-TicketReply -Id 4122 -Text "Ciao Mario, sul tuo PC si era fermato il programma che manda le stampe: l\'ho fatto ripartire. Prova adesso a stampare e dimmi entro le 11 se esce." ; Close-Ticket -Id 4122 -Cause "Servizio Spooler fermo su PC-DAMA-04" -Solution "Start-Service Spooler da remoto con Invoke-Command (KB sulla stampa in coda). Verificato: Spooler Running, Mario ha stampato una pagina di prova"',
          ],
          state: (sh) => osOf(sh)?.srv?.remotes?.['PC-DAMA-04']?.win.services.find((s) => s.Name === 'Spooler')?.Status === 'Running' && dlog(sh, /^close:4122$/),
          success: `Mario stampa, senza che nessuno sia andato in magazzino. Sei ticket sulle stampe in un mese, adesso: nel rapporto per Teo c'è una riga in più.`,
        },
        {
          kind: 'lesson',
          title: '4123: la richiesta di Piero',
          body: `@teo: Piero Neri fa l'autista e chiede di entrare nel gruppo **Amministrazione** "per vedere le fatture dei clienti". Tecnicamente è un comando: \`Add-ADGroupMember\`. Ma non è una decisione tua.

@teo: È il **minimo privilegio** del W8: ognuno ha i permessi che servono al suo lavoro, e a decidere quali sono è il **responsabile**, non il tecnico e non chi li chiede. Le fatture dei clienti sono dati riservati. Può darsi che a Piero servano davvero gli indirizzi dei clienti; magari basta un elenco, non tutte le fatture.

@teo: La risposta giusta:
- a Piero, gentilmente: la richiesta va **approvata dal responsabile** del suo reparto, e appena arriva l'approvazione la fai
- il ticket va **in attesa** dell'approvazione
- nessuna modifica ai gruppi, adesso`,
        },
        {
          kind: 'task',
          title: 'Un no gentile',
          body: `Rispondi a **Piero Neri** sul **4123**: serve l'approvazione del responsabile, e appena arriva lo fai. Poi metti il ticket **in attesa**. Non toccare il gruppo Amministrazione.`,
          objective: 'Rispondi al 4123 e mettilo in attesa, senza aggiungere Piero al gruppo.',
          hints: ['Send-TicketReply con il perché e un tempo; poi Set-Ticket -State OnHold.', 'Send-TicketReply -Id 4123 -Text "Ciao Piero, per vedere le fatture serve l\'approvazione di Laura Ferri, la tua responsabile: le ho scritto io. Appena risponde ti do l\'accesso, di solito entro domani." ; Set-Ticket -Id 4123 -State OnHold'],
          state: (sh) => tk(sh, 4123)?.state === 'OnHold' && dlog(sh, /^reply:4123:/) && !osOf(sh)?.ad?.groups.find((g) => g.name === 'Amministrazione')?.members.includes('pneri'),
          success: `Laura risponde dopo un'ora: "Gli servono solo gli indirizzi di consegna, glieli mando io. Niente fatture." Se avessi eseguito il comando, un autista avrebbe visto i fatturati di tutti i clienti dell'azienda.`,
        },
        {
          kind: 'lesson',
          title: '4124: un nome facile',
          body: `@teo: Laura Ferri vuole che il programma delle consegne si apra con il nome **consegne** invece di **srv02**. Questa si può fare subito: è un **alias** nel DNS, un record **CNAME** come quello del gestionale nel W8:
\`Add-DnsServerResourceRecordCName -ZoneName dama.local -Name consegne -HostNameAlias srv02.dama.local\`

@teo: Un alias segue il server: se un giorno il programma passa su un altro server, si cambia una riga e nessuno deve imparare un nome nuovo. Verifica con \`Resolve-DnsName consegne\`: deve rispondere con l'indirizzo di srv02, **10.50.0.11**. Poi risposta e chiusura.`,
        },
        {
          kind: 'task',
          title: 'consegne.dama.local',
          body: `Crea l'alias **consegne** che punta a **srv02.dama.local**, verificalo, rispondi a Laura e chiudi il **4124**.`,
          objective: 'Crea l\'alias consegne, rispondi e chiudi il 4124.',
          hints: [
            'Add-DnsServerResourceRecordCName; Resolve-DnsName consegne; Send-TicketReply; Close-Ticket.',
            'Add-DnsServerResourceRecordCName -ZoneName dama.local -Name consegne -HostNameAlias srv02.dama.local ; Send-TicketReply -Id 4124 -Text "Ciao Laura, da adesso il programma delle consegne si apre anche scrivendo consegne. Se qualcuno ha problemi scrivimi entro lunedì." ; Close-Ticket -Id 4124 -Cause "Richiesta di un nome facile per il server SRV02 del programma delle consegne" -Solution "Alias CNAME consegne verso srv02.dama.local. Verificato con Resolve-DnsName consegne: risponde 10.50.0.11, l\'indirizzo di srv02"',
          ],
          state: (sh) => !!osOf(sh)?.srv?.dns?.records.some((r) => r.name === 'consegne' && r.type === 'CNAME') && dlog(sh, /^close:4124$/),
          success: `I nuovi autisti scrivono "consegne" e il programma si apre. Le richieste piccole e utili sono quelle che fanno dire a un cliente "con l'Officina si lavora bene".`,
        },
        {
          kind: 'lesson',
          title: 'Fine settimana',
          body: `@teo: Sono le 12:30 e la coda è vuota, o quasi: il 4123 aspetta un'approvazione che non arriverà, e va bene così. A fine turno si fa sempre il conto: quanti ticket risolti, quanti aperti, quanti in attesa. \`Get-Ticket -State Resolved | Measure-Object\` conta i risolti.

@teo: Il numero serve per il rapporto della settimana: non per fare bella figura, ma per vedere quanto lavoro arriva e che tipo di lavoro. Se ogni settimana metà dei ticket sono stampe, il problema non sono i ticket: sono le stampanti.`,
        },
        {
          kind: 'task',
          title: 'Il conto del venerdì',
          body: `Quanti ticket hai risolto oggi? Invia il numero con \`flag\`.`,
          objective: 'Invia quanti ticket risolti ci sono oggi.',
          hints: ['Get-Ticket -State Resolved, poi Measure-Object.', 'Get-Ticket -State Resolved | Measure-Object'],
          answer: ['3', 'tre'],
          success: `**Tre** risolti, uno in attesa, nessuno scaduto. Un turno da soli, chiuso pulito.`,
        },
        {
          kind: 'quiz',
          title: 'La richiesta del titolare',
          question: 'Il titolare di un cliente chiede di installare sul PC della segretaria un programma per "vedere cosa fa durante il giorno". Cosa fai?',
          options: [
            'Non lo installo da solo: va verificato se è lecito e la dipendente va informata, quindi passo la richiesta a chi decide',
            'Lo installo: è il titolare, e il PC è dell\'azienda',
            'Lo installo, ma senza dirlo a nessuno, così non si crea tensione',
            'Rifiuto e chiudo il ticket senza rispondere',
          ],
          correct: 0,
          explain: `Il controllo dei dipendenti ha regole precise (in Italia lo Statuto dei lavoratori e il GDPR): di nascosto non si può. Il tecnico non decide da solo sulle richieste che toccano diritti e privacy: le passa, con una nota, a chi deve decidere.`,
        },
        {
          kind: 'quiz',
          title: 'Il ticket del venerdì sera',
          question: 'Venerdì alle 17:50 arriva un P3: "la stampante del piano terra fa righe". Cosa fai?',
          options: [
            'Rispondo che l\'ho letto e che lunedì mattina mando qualcuno, con un orario',
            'Lo chiudo: lunedì nessuno se ne ricorderà',
            'Lo lascio senza risposta fino a lunedì, tanto è un P3',
            'Lo metto in attesa, così lo SLA non scade nel fine settimana',
          ],
          correct: 0,
          explain: `Un P3 ha 4 ore per la prima risposta e un giorno per la risoluzione: una risposta oggi e l'intervento lunedì vanno bene. Chiuderlo o parcheggiarlo in OnHold senza motivo vuol dire nascondere il lavoro, e il cliente se ne accorge.`,
        },
        {
          kind: 'lesson',
          title: 'Il cacciavite e il quaderno',
          body: `@teo: Lunedì Teo torna e legge i ticket della settimana. Ti scrive una riga sola: "Si capisce tutto. Bravo."

@ilse: E una mia, più lunga. Hai cominciato dal \`winver\` e da un cacciavite. Adesso sai leggere un PC, usare PowerShell, sistemare utenti, permessi, rete, guasti, aggiornamenti, backup, un dominio e un server. Ma la cosa più difficile l'hai fatta questa settimana: hai lavorato **per le persone**, non per i computer. Hai detto no quando andava detto, hai passato la palla quando non era tua, e hai scritto tutto in modo che chi viene dopo non debba ricominciare da capo.

@ilse: È il mestiere del supporto. Il resto si impara una cosa alla volta, e adesso sai come si fa. Il prossimo passo, se vuoi, è la simulazione d'esame A+ nella sezione Esami: il corso copre tutti e due i suoi esami Core 2.`,
        },
      ],
      recap: [
        ['Get-Ticket | Sort-Object DueMin', 'Si comincia da chi scade prima'],
        ['Leggi, causa, risolvi, verifica, rispondi, chiudi', 'Il metodo, per ogni ticket'],
        ['Set-Ticket -State OnHold', 'In attesa di un\'approvazione: i permessi li decide il responsabile'],
        ['Get-Ticket -State Resolved | Measure-Object', 'Il conto di fine turno'],
      ],
    },
  ],
};
