// Campagna CYBER SECURITY · capitolo IA · Agenti fuori controllo.
// Un agente IA guidato da un gruppo criminale svuota il portale dei residenti di Heywood:
// riconoscerlo dai log (ritmo, quantità, firma), farlo cadere nelle esche, fermarlo davvero
// (non basta bloccare un indirizzo), conservare le prove e capire fin dove si può risalire
// a chi c'è dietro. Tutto dal lato di chi difende.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { Chapter } from '../game/types';

const AGENT = '198.51.100.23';
const UA_AGENT = '"python-httpx/0.27 agent-runner/1.4"';
const UA_PHONE = '"Mozilla/5.0 (Linux; Android 14) NightOS-Browser/45"';
const UA_DESK = '"Mozilla/5.0 (Windows NT 10.0) Firefox/131.0"';
const UA_SCAN = '"Mozilla/5.0 (compatible; scanbot/2.1)"';
const DAY = '2045-11-14';
/** utenti provati dall'agente prima di indovinare (credenziali rubate altrove) */
const TRIED = ['a.rossi', 'm.conti', 'l.ferraro', 'g.marino', 's.vidal', 'p.greco', 'e.bruno', 'r.costa', 'c.ricci', 'f.gallo', 'd.leone'];

const hms = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const at = (h: number, m: number, s: number) => h * 3600 + m * 60 + s;
type Row = [number, string];
const line = (t: number, ip: string, method: string, path: string, status: number, user: string, ua: string): Row => [
  t,
  `${DAY}T${hms(t)} ${ip} ${method} ${path} ${status} user=${user} ${ua}`,
];

/** Il registro del portale dei residenti, la notte dell'attacco. */
export function buildAgentLog(): string {
  const rows: Row[] = [];
  // persone vere: orari irregolari, poche pagine
  const people: [string, string, string, [number, number, number, string, string, number][]][] = [
    ['203.0.113.14', 'c.vidal', UA_PHONE, [[2, 51, 7, 'GET', '/', 200], [2, 51, 40, 'POST', '/login', 200], [2, 52, 31, 'GET', '/api/residenti/me', 200], [2, 55, 2, 'GET', '/servizi/certificati', 200], [2, 58, 49, 'GET', '/logout', 200]]],
    ['192.0.2.41', '-', UA_DESK, [[3, 2, 12, 'GET', '/', 200], [3, 4, 55, 'GET', '/servizi/rifiuti', 200], [3, 9, 18, 'GET', '/contatti', 200]]],
    ['192.0.2.88', 'n.esposito', UA_PHONE, [[3, 14, 3, 'GET', '/', 200], [3, 14, 41, 'POST', '/login', 401], [3, 15, 20, 'POST', '/login', 200], [3, 17, 9, 'GET', '/api/residenti/me', 200], [3, 22, 47, 'GET', '/servizi/certificati', 200], [3, 26, 30, 'GET', '/logout', 200]]],
    ['203.0.113.140', '-', UA_DESK, [[3, 33, 16, 'GET', '/', 200], [3, 36, 2, 'GET', '/orari', 200]]],
  ];
  for (const [ip, user, ua, list] of people)
    for (const [h, m, s, method, path, status] of list) rows.push(line(at(h, m, s), ip, method, path, status, method === 'POST' || path.startsWith('/api') || path.startsWith('/servizi/cert') || path === '/logout' ? user : '-', ua));
  // un vecchio scanner automatico: anche lui inciampa nella trappola
  rows.push(line(at(2, 41, 9), '192.0.2.200', 'GET', '/robots.txt', 200, '-', UA_SCAN));
  rows.push(line(at(2, 41, 10), '192.0.2.200', 'GET', '/archivio-riservato/', 403, '-', UA_SCAN));
  // l'agente: un secondo per richiesta, sempre
  let t = at(3, 12, 0);
  rows.push(line(t++, AGENT, 'GET', '/robots.txt', 200, '-', UA_AGENT));
  rows.push(line(t++, AGENT, 'GET', '/archivio-riservato/', 403, '-', UA_AGENT));
  for (const u of TRIED) rows.push(line(t++, AGENT, 'POST', '/login', 401, u, UA_AGENT));
  rows.push(line(t++, AGENT, 'POST', '/login', 200, 'op.ferri', UA_AGENT));
  for (let id = 1001; id <= 1060; id++) rows.push(line(t++, AGENT, 'GET', `/api/residenti/${id}`, 200, 'op.ferri', UA_AGENT));
  rows.push(line(t++, AGENT, 'GET', '/docs/credenziali_backup.txt', 200, 'op.ferri', UA_AGENT));
  return rows
    .sort((a, b) => a[0] - b[0])
    .map((r) => r[1])
    .join('\n') + '\n';
}

/** Dieci minuti dopo il blocco dell'indirizzo: l'agente torna da altri tre. */
function buildAfterLog(): string {
  const rows: Row[] = [];
  const ips = ['198.51.100.77', '100.64.7.19', '192.0.2.150'];
  let t = at(3, 31, 0);
  for (let id = 1061; id <= 1084; id++) rows.push(line(t++, ips[Math.floor((id - 1061) / 8)], 'GET', `/api/residenti/${id}`, 200, 'op.ferri', UA_AGENT));
  rows.push(line(at(3, 31, 12), '203.0.113.140', 'GET', '/servizi/rifiuti', 200, '-', UA_DESK));
  rows.push(line(at(3, 31, 20), '192.0.2.41', 'GET', '/', 200, '-', UA_DESK));
  return rows
    .sort((a, b) => a[0] - b[0])
    .map((r) => r[1])
    .join('\n') + '\n';
}

export function addAgentFiles(sh: Shell): void {
  const mine = { owner: sh.user, group: sh.user };
  const w = (rel: string, text: string | string[]) => sh.localFs.writeFile(`${sh.home}/agente/${rel}`, Array.isArray(text) ? text.join('\n') + '\n' : text, mine);
  w('LEGGIMI.txt', [
    'CONTRATTO · Anagrafe di Heywood · portale residenti.heywood.nc',
    '',
    'Stanotte il portale dei residenti ha rallentato per mezz\'ora, poi è tornato normale.',
    'Il responsabile tecnico teme un furto di dati personali: indirizzi, date di nascita, documenti.',
    '',
    'Nella cartella:',
    '- access_log       il registro delle richieste al portale (dalle 02:40 alle 03:40; sui server Apache si chiama così, senza punto)',
    '- robots.txt       il file con le "regole per i robot" del sito',
    '- canary.log       gli allarmi delle esche',
    '- access_log_dopo il registro dopo le 03:30',
    '- uscita.log       le connessioni del server verso l\'esterno',
    '- intel.txt        gli indicatori condivisi da NetWatch e dai CERT delle città libere',
    '- fornitore.txt    la risposta del fornitore di IA a cui abbiamo segnalato l\'abuso',
    '',
    'Formato di access_log, un campo per colonna:',
    'ORARIO  INDIRIZZO  METODO  PAGINA  ESITO  user=UTENTE  "PROGRAMMA"',
  ]);
  w('access_log', buildAgentLog());
  w('access_log_dopo', buildAfterLog());
  w('robots.txt', ['User-agent: *', 'Disallow: /admin/', 'Disallow: /archivio-riservato/']);
  w('canary.log', [
    'CANARY · allarmi delle esche (honeytoken)',
    '',
    `${DAY}T03:13:41  ESCA=chiave-storage-backup  file=docs/credenziali_backup.txt`,
    `    usata da: ${AGENT}   contro: storage.heywood.nc   esito: rifiutata (la chiave è finta)`,
    '',
    'Nessun altro allarme negli ultimi 90 giorni.',
  ]);
  w('uscita.log', [
    '# ORARIO  SORGENTE  DESTINAZIONE  PORTA  BYTE',
    `${DAY}T02:50:00 10.30.0.5 10.30.0.9 5432 182044`,
    `${DAY}T03:00:00 10.30.0.5 192.0.2.10 443 2210450`,
    `${DAY}T03:05:00 10.30.0.5 10.30.0.9 5432 175902`,
    `${DAY}T03:10:00 10.30.0.5 10.30.0.9 5432 190311`,
    `${DAY}T03:13:30 10.30.0.5 203.0.113.50 443 48211940`,
    `${DAY}T03:15:00 10.30.0.5 10.30.0.9 5432 1830377`,
    `${DAY}T03:20:00 10.30.0.5 10.30.0.9 5432 181220`,
    `${DAY}T03:30:00 10.30.0.5 192.0.2.10 443 1032115`,
  ]);
  w('intel.txt', [
    'FEED CONDIVISO · NetWatch e CERT delle città libere · indicatori della settimana',
    '',
    '198.51.100.0/24  proxy in affitto a ore. Li usano migliaia di clienti diversi: da soli non indicano nessuno.',
    'agent-runner     programma open source per far lavorare gli agenti IA. Lo usano ricercatori, aziende e criminali.',
    '203.0.113.50     sync-cdn.nc: server di raccolta del gruppo SCAV-9. Visto in tre furti di dati da settembre.',
    'sync-cdn.nc      registrato con documenti falsi, pagato con lo stesso conto del dominio cloud-mirror.nc (SCAV-9).',
  ]);
  w('fornitore.txt', [
    'Da: team abusi, Lumen AI',
    'Oggetto: la vostra segnalazione su residenti.heywood.nc',
    '',
    'Grazie della segnalazione. Abbiamo trovato l\'account che, la notte del 14 novembre, ha guidato un agente',
    'con il programma agent-runner contro il vostro portale.',
    '',
    '- L\'account è stato chiuso e la sua chiave di accesso revocata.',
    '- Era stato pagato con una carta rubata: il nome registrato non è quello di chi lo usava.',
    '- Nelle istruzioni date all\'agente compare l\'indirizzo di raccolta 203.0.113.50.',
    '',
    'Conserviamo i registri dell\'account. Li consegneremo alle autorità su loro richiesta formale:',
    'non possiamo inviarli direttamente a voi.',
  ]);
}

const readOf = (rel: string) => (ev: ShellEvent, sh: Shell) => ev.type === 'read' && ev.path === `${sh.home}/agente/${rel}`;

export const CHIA: Chapter = {
  id: 'chIA',
  code: 'IA',
  title: 'Agenti fuori controllo',
  subtitle: 'Quando ad attaccare è un\'IA: riconoscerla, fermarla, risalire a chi la manda',
  missions: [
    // ------------------------------------------------------------------ IA.1
    {
      id: 'chIA-m1',
      title: 'Troppo veloce per essere umano',
      tagline: 'Cos\'è un agente IA e come lo tradiscono i log: quantità, ritmo, firma.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Un attaccante che non dorme',
          body: `@rook: Lavoro nuovo. L'Anagrafe di Heywood pensa di aver perso i dati dei residenti stanotte. E il responsabile dice una cosa che sento sempre più spesso: "secondo me non era una persona".

@nyx: Probabilmente ha ragione. Un **agente IA** è un programma che usa un modello linguistico (un **LLM**, come quelli delle chat) non solo per rispondere, ma per **agire**: gli dai un obiettivo, lui decide il passo successivo, usa degli strumenti (un browser, il terminale, delle richieste web), guarda il risultato e ripete. Pianifica, agisce, osserva. Per ore, senza stancarsi.

@nyx: Chi attacca lo usa perché moltiplica il lavoro: un agente prova password, esplora un sito, scarica schede una dopo l'altra, e intanto chi lo guida dorme. Le tecniche però sono le stesse di sempre. E lasciano le stesse tracce, solo **più fitte e più regolari**.

?? Non è fantascienza nemmeno fuori da Night City: nel 2025 i fornitori di IA hanno iniziato a pubblicare casi reali di criminali che usavano agenti per rubare dati e chiedere riscatti, e di campagne di spionaggio in cui l'agente faceva da solo la maggior parte del lavoro.

@rook: Il materiale è in \`agente/\`. Comincia dal LEGGIMI.`,
        },
        {
          kind: 'task',
          title: 'Il fascicolo',
          body: `Leggi le istruzioni del contratto: c'è anche il formato del registro, campo per campo.`,
          objective: 'Leggi agente/LEGGIMI.txt.',
          hints: ['Il comando per leggere un file è cat.', 'cat agente/LEGGIMI.txt'],
          check: readOf('LEGGIMI.txt'),
          success: `Sette file, un registro con sette campi. Il secondo campo è l'**indirizzo** di chi ha fatto la richiesta: da lì si parte quasi sempre.`,
        },
        {
          kind: 'task',
          title: 'Chi ha bussato di più',
          body: `Un agente fa **molte** più richieste di una persona. Conta le richieste per indirizzo, come hai fatto con i tentativi di accesso al SOC:

\`\`\`
cut -d " " -f 2 agente/access_log | sort | uniq -c | sort -rn | head -3
\`\`\`

\`cut\` tiene solo il secondo campo, \`sort | uniq -c\` conta, \`sort -rn\` mette in cima i più numerosi. Invia l'indirizzo più attivo.`,
          objective: 'Trova l\'indirizzo con più richieste in agente/access_log.',
          hints: ['Taglia il campo 2, ordina, conta con uniq -c, riordina con sort -rn.', 'cut -d " " -f 2 agente/access_log | sort | uniq -c | sort -rn | head -3, poi flag con l\'indirizzo in cima'],
          answer: [AGENT],
          success: `**75 richieste** in pochi minuti, contro le due-sei di ogni persona. Da solo non prova niente (potrebbe essere un ufficio intero dietro lo stesso indirizzo), ma è il primo sospetto.`,
        },
        {
          kind: 'task',
          title: 'La firma',
          body: `Ogni programma che fa richieste web si presenta con un nome, lo **user agent**: l'ultimo campo del registro, tra virgolette. Guarda le prime righe di quell'indirizzo:

\`\`\`
grep ${AGENT} agente/access_log | head -5
\`\`\`

Quale programma, dopo \`python-httpx\`, guida le richieste? Invia il nome (senza versione).`,
          objective: 'Leggi lo user agent delle richieste di quell\'indirizzo.',
          hints: [`grep ${AGENT} agente/access_log | head -5`, 'Il nome tra virgolette dopo python-httpx/0.27: flag agent-runner'],
          answer: ['agent-runner', 'agent-runner/1.4'],
          success: `**agent-runner**: un programma per far lavorare gli agenti IA. Un browser vero si presenta come "Mozilla/5.0 ...".

!! Lo user agent lo sceglie chi fa la richiesta: un attaccante attento lo cambia e si finge un telefono. Qui è stato pigro. Le prove più solide sono quelle che non si possono falsificare così facilmente, come il **ritmo**.`,
        },
        {
          kind: 'task',
          title: 'Il ritmo',
          body: `Una persona legge, pensa, sbaglia, torna indietro: le sue richieste arrivano a intervalli irregolari. Guarda gli orari delle ultime richieste dell'agente:

\`\`\`
grep ${AGENT} agente/access_log | cut -d " " -f 1 | tail -5
\`\`\`

E confrontali con quelli di una persona vera:

\`\`\`
grep 192.0.2.88 agente/access_log | cut -d " " -f 1
\`\`\`

Quanti secondi passano tra una richiesta e l'altra dell'agente? Invia il numero.`,
          objective: 'Misura l\'intervallo tra le richieste dell\'agente.',
          hints: [`grep ${AGENT} agente/access_log | cut -d " " -f 1 | tail -5`, 'Gli orari salgono di un secondo alla volta: flag 1'],
          answer: ['1', 'uno', '1 secondo'],
          success: `**Un secondo**, sempre, per settantacinque richieste. La persona di 192.0.2.88 ci mette da 38 secondi a quasi sei minuti tra un clic e l'altro.

Il ritmo perfetto è la firma tipica dell'automazione. Gli agenti più furbi aggiungono pause a caso, ma restano comunque più veloci e più **sistematici** di una persona: guarda cosa ha chiesto.`,
        },
        {
          kind: 'task',
          title: 'Cosa si è portato via',
          body: `Le schede dei residenti sono alle pagine \`/api/residenti/NUMERO\`. Una persona vede solo la propria (\`/api/residenti/me\`). Conta quante schede ha chiesto l'agente:

\`\`\`
grep ${AGENT} agente/access_log | grep -c /api/residenti/
\`\`\`

\`grep -c\` conta le righe invece di stamparle. Invia il numero.`,
          objective: 'Conta le schede dei residenti scaricate dall\'agente.',
          hints: [`grep ${AGENT} agente/access_log | grep -c /api/residenti/`, 'flag 60'],
          answer: ['60', 'sessanta'],
          success: `**Sessanta schede**, dalla 1001 alla 1060, una dopo l'altra: una persona che sfoglia non va in ordine perfetto, un programma che enumera sì.

Ricapitolando, tre segnali insieme: **quantità** (75 richieste), **ritmo** (un secondo esatto), **sistematicità** (numeri in fila). Più la firma, che però si può falsificare.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Quale di questi segnali è il più difficile da falsificare per chi guida un agente?',
          options: ['Il nome del programma nello user agent', 'La lingua del browser dichiarata', 'Il volume e la regolarità delle richieste', 'Il sistema operativo dichiarato'],
          correct: 2,
          explain: `Tutto ciò che un programma **dichiara** di sé (nome, lingua, sistema) lo sceglie l'attaccante. Quanto e come lavora, invece, dipende da ciò che deve fare: per scaricare migliaia di schede deve fare migliaia di richieste.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa distingue un agente IA da uno script che ripete sempre gli stessi comandi?',
          options: ['L\'agente non lascia nessuna traccia nei log', 'Decide da sé il passo successivo guardando i risultati', 'Funziona solo su server con Linux', 'Usa sempre indirizzi di altri paesi'],
          correct: 1,
          explain: `Lo script segue una lista fissa. L'agente ha un obiettivo e un modello linguistico che sceglie cosa fare dopo: se una password non funziona ne prova un'altra, se trova un file interessante lo apre. Ma ogni azione resta una richiesta, e finisce nei log.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un indirizzo ha fatto 75 richieste in tre minuti. Basta per dire che è un attaccante?',
          options: ['Sì: nessuna persona arriva a tanto', 'Sì, se l\'indirizzo è di un altro paese', 'No: va guardato anche cosa ha chiesto e con che ritmo', 'No: servono almeno mille richieste'],
          correct: 2,
          explain: `Dietro un solo indirizzo possono esserci un ufficio intero o un servizio legittimo (un motore di ricerca, un monitoraggio). Il numero apre il sospetto; ritmo, pagine chieste ed errori lo confermano o lo smontano.`,
        },
      ],
      recap: [
        ['agente IA', 'un modello linguistico che usa strumenti e sceglie da sé il passo successivo'],
        ['cut | sort | uniq -c | sort -rn', 'chi ha fatto più richieste'],
        ['user agent', 'il nome con cui un programma si presenta: si può falsificare'],
        ['ritmo, quantità, sistematicità', 'i segnali che tradiscono l\'automazione'],
        ['grep -c', 'contare le righe che contengono un testo'],
      ],
    },

    // ------------------------------------------------------------------ IA.2
    {
      id: 'chIA-m2',
      title: 'Esche e trappole',
      tagline: 'Honeypot e honeytoken: allarmi che scattano solo per chi non dovrebbe essere lì.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Cosa legge un agente',
          body: `@nyx: Un agente ha una debolezza enorme: **legge tutto e prova tutto**. È il suo lavoro. Una persona che visita un sito non apre il file \`robots.txt\`, non prova pagine che non vede nei menu, non usa una password trovata in un documento. Un agente che cerca dati sì.

@nyx: Per questo funzionano bene le **esche**:
- **honeypot** ("vaso di miele"): una pagina o un servizio finto, che nessun utente legittimo ha motivo di aprire. Chi ci arriva è automaticamente sospetto
- **honeytoken**: un dato finto (una chiave, una password, un nome utente) piazzato dove un ladro lo cercherebbe. Non funziona da nessuna parte: serve solo a far scattare un allarme quando qualcuno prova a usarlo

@rook: Il bello è che un'esca non dà quasi mai falsi allarmi. Nessuno la tocca per sbaglio.

?? Il file \`robots.txt\` dice ai motori di ricerca quali pagine **non** indicizzare. Non è una protezione: è pubblico, e chi cerca cose nascoste lo legge per primo. Per questo è un ottimo posto per una trappola.`,
        },
        {
          kind: 'task',
          title: 'La pagina che non esiste',
          body: `L'Anagrafe aveva messo una trappola. Guarda le regole per i robot del portale:

\`\`\`
cat agente/robots.txt
\`\`\``,
          objective: 'Leggi agente/robots.txt.',
          hints: ['cat agente/robots.txt'],
          check: readOf('robots.txt'),
          success: `\`/archivio-riservato/\` **non esiste**: nessun menu ci porta, nessun impiegato la usa. È lì solo per vedere chi va a curiosare.`,
        },
        {
          kind: 'task',
          title: 'Chi è caduto nella trappola',
          body: `Cerca nel registro chi ha visitato la pagina trappola, e tieni solo gli indirizzi diversi:

\`\`\`
grep /archivio-riservato agente/access_log | cut -d " " -f 2 | sort -u
\`\`\`

\`sort -u\` ordina e toglie i doppioni. Quanti indirizzi diversi? Invia il numero.`,
          objective: 'Conta gli indirizzi diversi che hanno aperto /archivio-riservato/.',
          hints: ['grep /archivio-riservato agente/access_log | cut -d " " -f 2 | sort -u', 'Due indirizzi: flag 2'],
          answer: ['2', 'due'],
          success: `**Due**: l'agente, alle 03:12, e un vecchio scanner automatico (\`scanbot\`) alle 02:41. La trappola cattura **tutti** i programmi curiosi, non solo quelli pericolosi: anche questo è un'informazione utile. Nessuna persona vera ci è arrivata.`,
        },
        {
          kind: 'task',
          title: 'L\'esca morsa',
          body: `Nel portale c'era anche un honeytoken: un file con una "chiave di backup" finta. Guarda gli allarmi delle esche:

\`\`\`
cat agente/canary.log
\`\`\`

In quale file era nascosta l'esca? Invia il percorso.`,
          objective: 'Trova in canary.log il file che conteneva l\'esca.',
          hints: ['cat agente/canary.log', 'flag docs/credenziali_backup.txt'],
          answer: ['docs/credenziali_backup.txt', 'credenziali_backup.txt', '/docs/credenziali_backup.txt'],
          success: `L'agente ha scaricato \`docs/credenziali_backup.txt\` alle 03:13:14 e **27 secondi dopo** ha provato la chiave sul server di archivio. Rifiutata, perché è finta, ma l'allarme è scattato.

Ora sappiamo una cosa importante: l'agente non si limitava a copiare schede. **Cercava altre porte** per andare più a fondo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché un honeytoken non deve mai funzionare davvero?',
          options: ['Perché costerebbe troppo tenerlo aggiornato', 'Perché i motori di ricerca lo indicizzerebbero', 'Perché la legge vieta le chiavi di accesso finte', 'Perché darebbe un accesso vero proprio a chi lo ruba'],
          correct: 3,
          explain: `L'esca serve a far scattare un allarme, non ad aprire porte. Se la chiave funzionasse, avresti regalato all'attaccante proprio ciò che cercava.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché le esche funzionano bene contro gli agenti IA?',
          options: ['Perché l\'IA non sa leggere i file di testo', 'Perché un agente esplora e prova tutto ciò che trova', 'Perché gli agenti non usano mai robots.txt', 'Perché le esche bloccano il modello linguistico'],
          correct: 1,
          explain: `Il punto di forza dell'agente, la curiosità instancabile, è anche il suo punto debole: apre la pagina nascosta, usa la chiave trovata. Una persona che fa il suo lavoro non tocca nessuna delle due cose.`,
        },
      ],
      recap: [
        ['honeypot', 'una pagina o un servizio finto: chi ci arriva è sospetto'],
        ['honeytoken', 'un dato finto che fa scattare un allarme quando qualcuno lo usa'],
        ['robots.txt', 'pubblico: non protegge niente, ma è un buon posto per una trappola'],
        ['sort -u', 'ordinare togliendo i doppioni'],
      ],
    },

    // ------------------------------------------------------------------ IA.3
    {
      id: 'chIA-m3',
      title: 'Chiudere la porta',
      tagline: 'Bloccare un indirizzo non basta: account rubati, proxy che cambiano, dati che escono.',
      xp: 280,
      steps: [
        {
          kind: 'lesson',
          title: 'Prima fermare, poi capire',
          body: `@mama: Sono stata chiamata anch'io, ho gestito più incidenti di quanti ne ricordi. Regola uno: **prima fermi l'emorragia**, poi fai le domande. Regola due: fermare non vuol dire bloccare la prima cosa che vedi.

@mama: Un agente entra con tre cose: un **indirizzo** da cui si collega, delle **credenziali** con cui si presenta, e il **tempo** che gli lasci. Se togli solo l'indirizzo, ne prende un altro in un secondo: affitta proxy a centinaia. Le credenziali, invece, le hai solo tu il potere di spegnerle.`,
        },
        {
          kind: 'task',
          title: 'Con chi è entrato',
          body: `L'agente ha scaricato schede che richiedono un accesso. Guarda i suoi tentativi di login:

\`\`\`
grep ${AGENT} agente/access_log | grep "POST /login"
\`\`\`

L'esito 401 vuol dire "rifiutato", 200 "accettato". Con quale utente è riuscito a entrare?`,
          objective: 'Trova l\'utente con cui l\'agente è entrato.',
          hints: [`grep ${AGENT} agente/access_log | grep "POST /login"`, 'L\'ultima riga ha esito 200: flag op.ferri'],
          answer: ['op.ferri', 'user=op.ferri'],
          success: `Undici utenti provati in undici secondi, poi **op.ferri**, un operatore dell'Anagrafe. Non ha indovinato a caso: provava coppie di nome e password rubate in altri furti (**credential stuffing**). La password di op.ferri era la stessa di un vecchio account altrove.`,
        },
        {
          kind: 'task',
          title: 'Il primo blocco',
          body: `Blocca l'indirizzo sul firewall, come al SOC dello Scantinato:

\`\`\`
sudo ufw deny from ${AGENT}
\`\`\``,
          objective: `Blocca ${AGENT} con ufw.`,
          hints: [`sudo ufw deny from ${AGENT}`],
          check: (ev) => ev.type === 'firewall' && ev.action === 'deny' && ev.ip === AGENT,
          success: `Regola aggiunta. Il registro si è calmato... per dieci minuti.`,
        },
        {
          kind: 'task',
          title: 'Ritorna',
          body: `Guarda il registro dopo il blocco. Cerca la stessa firma e tieni solo gli indirizzi:

\`\`\`
grep agent-runner agente/access_log_dopo | cut -d " " -f 2 | sort -u
\`\`\`

Da quanti indirizzi nuovi è tornato l'agente?`,
          objective: 'Conta da quanti indirizzi nuovi è tornato l\'agente.',
          hints: ['grep agent-runner agente/access_log_dopo | cut -d " " -f 2 | sort -u', 'flag 3'],
          answer: ['3', 'tre'],
          success: `**Tre** indirizzi, otto schede ciascuno, e sempre con l'utente **op.ferri**. Uno è perfino un indirizzo da rete di casa (100.64...): un **proxy residenziale**, cioè la connessione di qualcuno che ha installato un'app "che paga per condividere la banda" e non sa di prestare la casa a un ladro.

Bloccare indirizzi contro un agente è come chiudere una finestra mentre lui ha le chiavi di casa.`,
        },
        {
          kind: 'lesson',
          title: 'Fermarlo davvero',
          body: `@mama: Quello che si fa davvero, in ordine:
- **disattivare l'account** op.ferri e chiudere tutte le sue sessioni aperte. Senza credenziali, l'agente non vede più niente
- **cambiare la password** e attivare l'**autenticazione a più fattori** (MFA): con un codice sul telefono, le password rubate non bastano più. Per tutti, non solo per op.ferri
- **limitare le richieste** (*rate limiting*): nessun utente vero chiede sessanta schede in un minuto. Oltre una soglia, il portale rallenta o blocca, **qualunque** indirizzo usi
- **dare a ciascuno solo ciò che serve**: perché un operatore può aprire le schede di tutti, in fila? (privilegio minimo)

@nyx: E poi c'è la domanda peggiore: i dati sono **usciti**? Le schede lette sono un conto, quelle portate fuori un altro.`,
        },
        {
          kind: 'task',
          title: 'Dove sono andati i dati',
          body: `\`uscita.log\` registra le connessioni del server verso l'esterno, con i byte inviati nell'ultimo campo (il quinto). Ordina per byte e guarda la più grande:

\`\`\`
sort -k5 -n agente/uscita.log | tail -3
\`\`\`

\`sort -k5 -n\` ordina per il quinto campo, come numero. Qual è la destinazione che ha ricevuto più dati? Invia l'indirizzo.`,
          objective: 'Trova la destinazione con più byte in uscita.',
          hints: ['sort -k5 -n agente/uscita.log | tail -3', 'L\'ultima riga: flag 203.0.113.50'],
          answer: ['203.0.113.50'],
          success: `**48 milioni di byte** verso 203.0.113.50 alle 03:13:30, mentre il resto del traffico va al database interno (10.30.0.9) o agli aggiornamenti. Il server del portale ha spedito fuori un pacco enorme: l'agente non si è limitato a leggere.

Ecco il pezzo che mancava: il controllo del **traffico in uscita** (DLP, *data loss prevention*) spesso vede un furto che il resto dei controlli non vede.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'L\'agente torna da indirizzi sempre nuovi. Quale misura lo ferma davvero?',
          options: ['Bloccare un indirizzo alla volta, appena compare', 'Disattivare l\'account usato e chiedere un secondo fattore', 'Spegnere il portale per sempre', 'Cambiare il nome del sito'],
          correct: 1,
          explain: `Gli indirizzi si affittano a centinaia; le credenziali valide no. Senza l'account op.ferri e con un secondo fattore obbligatorio, l'agente rimane fuori da qualunque indirizzo arrivi.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché il rate limiting funziona bene contro gli agenti?',
          options: ['Perché riconosce i modelli linguistici', 'Perché blocca tutti gli indirizzi stranieri', 'Perché li costringe a lavorare a velocità umana', 'Perché cancella i dati prima che escano'],
          correct: 2,
          explain: `Il vantaggio dell'agente è la velocità. Se il portale serve al massimo, per esempio, dieci schede al minuto per utente, un furto di migliaia di schede diventa lentissimo e rumoroso: c'è tutto il tempo per accorgersene.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cos\'è il credential stuffing?',
          options: ['Provare in massa coppie di utente e password rubate altrove', 'Riempire un modulo con dati casuali per farlo bloccare', 'Inviare troppe email allo stesso utente', 'Copiare i cookie di un browser'],
          correct: 0,
          explain: `Chi riusa la stessa password su più siti la regala: basta un furto altrove. Gli agenti rendono il credential stuffing velocissimo, ed è per questo che l'MFA conta più che mai.`,
        },
      ],
      recap: [
        ['sudo ufw deny from IP', 'bloccare un indirizzo: utile, mai sufficiente'],
        ['proxy residenziale', 'la connessione di casa di qualcun altro, affittata (spesso a sua insaputa)'],
        ['disattivare l\'account + MFA', 'ciò che ferma davvero chi usa credenziali rubate'],
        ['rate limiting', 'una soglia alle richieste per utente: costringe a velocità umana'],
        ['sort -k5 -n', 'ordinare per il quinto campo, come numero'],
      ],
    },

    // ------------------------------------------------------------------ IA.4
    {
      id: 'chIA-m4',
      title: 'Prove e colpevoli',
      tagline: 'Conservare le prove, collegare gli indizi, segnalare a chi può arrivare fino in fondo.',
      xp: 300,
      steps: [
        {
          kind: 'lesson',
          title: 'Chi c\'è dietro?',
          body: `@rook: Il responsabile vuole un nome. Tutti vogliono un nome.

@nyx: Ed è la parte più difficile. Gli indizi che hai in mano sono deboli, presi uno per uno:
- l'**indirizzo** porta a un proxy affittato, cioè a migliaia di clienti
- lo **user agent** dice quale programma, non chi lo usa
- l'**account IA** che guidava l'agente era pagato con una carta rubata

@nyx: Si risale **collegando** tracce che compaiono in più attacchi: lo stesso server di raccolta, lo stesso conto che paga i domini, gli stessi errori. Si chiama **attribuzione**, e la fanno bene i gruppi di analisi (CERT, fornitori di sicurezza, i team abusi dei fornitori di IA) e la polizia, che può chiedere i registri per legge. Il tuo lavoro è dargli **prove che reggono**.

@mama: E prove che reggono vuol dire: copie intatte, con l'impronta digitale calcolata subito, e un registro di chi le ha toccate. La **catena di custodia** che hai visto nell'analisi forense.`,
        },
        {
          kind: 'task',
          title: 'Mettere al sicuro',
          body: `Copia i due registri chiave in una cartella di prove e calcola subito le impronte, tutto in una riga che si ferma al primo errore:

\`\`\`
mkdir -p prove_heywood && cp agente/access_log agente/canary.log prove_heywood/ && sha256sum prove_heywood/* > prove_heywood/impronte.txt
\`\`\`

(\`mkdir -p\` non protesta se la cartella esiste già.) Poi controlla con \`cat prove_heywood/impronte.txt\`.`,
          objective: 'Copia access_log e canary.log in prove_heywood/ e salva le impronte in impronte.txt.',
          hints: ['Tre comandi uniti da &&: mkdir -p, cp, sha256sum con > verso il file.', 'mkdir -p prove_heywood && cp agente/access_log agente/canary.log prove_heywood/ && sha256sum prove_heywood/* > prove_heywood/impronte.txt'],
          state: (sh) => {
            const f = sh.fs.get(`${sh.home}/prove_heywood/impronte.txt`);
            return !!f && f.type === 'file' && f.content.includes('access_log') && f.content.includes('canary.log');
          },
          success: `Due file, due impronte. Se domani qualcuno dice "quel registro l'avete modificato voi", ricalcoli l'impronta: se è uguale, il file è lo stesso bit per bit.`,
        },
        {
          kind: 'task',
          title: 'Collegare gli indizi',
          body: `I CERT condividono gli **indicatori** visti in altri attacchi. Cerca nel feed la destinazione dei dati rubati:

\`\`\`
grep 203.0.113.50 agente/intel.txt
\`\`\`

A quale gruppo è collegata? Leggi anche le altre righe del feed: cosa dicono dell'indirizzo dell'agente e di agent-runner?`,
          objective: 'Trova nel feed il gruppo collegato a 203.0.113.50.',
          hints: ['grep 203.0.113.50 agente/intel.txt', 'flag SCAV-9'],
          answer: ['SCAV-9', 'scav9', 'scav 9'],
          success: `**SCAV-9**: lo stesso server di raccolta compare in tre furti precedenti, e il suo dominio è pagato con lo stesso conto di un altro dominio del gruppo. Questo è un collegamento forte, perché non è condiviso con migliaia di sconosciuti come un proxy o un programma open source.

Forte, ma non ancora una condanna: è una **pista**, che la polizia può confermare con i registri dei fornitori.`,
        },
        {
          kind: 'task',
          title: 'La segnalazione',
          body: `Leggi la risposta del fornitore di IA:

\`\`\`
cat agente/fornitore.txt
\`\`\`

Poi scrivi la segnalazione per le autorità con \`nano prove_heywood/segnalazione.txt\`. Deve contenere almeno: l'indirizzo dell'agente (${AGENT}), l'account usato (op.ferri) e la destinazione dei dati (203.0.113.50). Aggiungi orari, numero di schede e dove sono le prove.`,
          objective: 'Scrivi prove_heywood/segnalazione.txt con indirizzo, account e destinazione.',
          hints: ['nano prove_heywood/segnalazione.txt', `Tre righe minime: "Indirizzo agente: ${AGENT}", "Account usato: op.ferri", "Dati inviati a: 203.0.113.50". Poi salva.`],
          check: (ev, sh) => {
            if (ev.type !== 'saved' || !ev.path.endsWith('segnalazione.txt')) return false;
            const n = sh.fs.get(ev.path);
            return !!n && n.type === 'file' && n.content.includes(AGENT) && n.content.includes('op.ferri') && n.content.includes('203.0.113.50');
          },
          success: `Una segnalazione chiara, con le prove pronte e le loro impronte. Il fornitore di IA ha chiuso l'account e conserva i registri: la polizia può chiederli, noi no. È così che funziona: **ognuno fa la sua parte**, e il nome alla fine arriva da chi ha il potere di chiederlo.

?? Nel mondo reale, in Italia: un incidente informatico si segnala a **CSIRT Italia** (dell'Agenzia per la Cybersicurezza Nazionale) e si denuncia alla **Polizia Postale**. Se sono stati rubati dati personali, il titolare deve notificare la violazione al **Garante della privacy entro 72 ore** (art. 33 del GDPR) e, se il rischio per le persone è alto, avvisare anche loro.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Quale indizio collega meglio l\'attacco a un gruppo preciso?',
          options: ['L\'indirizzo del proxy da cui arrivavano le richieste', 'Il nome del programma per agenti usato', 'Il server di raccolta già visto in altri furti dello stesso gruppo', 'La lingua dei messaggi di errore del portale'],
          correct: 2,
          explain: `Proxy e programmi open source li usano in tanti. Un server di raccolta pagato e gestito da un gruppo, che ricompare in più attacchi, è un'infrastruttura **sua**: per questo pesa molto di più.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché il fornitore di IA non manda i registri dell\'account direttamente all\'Anagrafe?',
          options: ['Perché i registri vengono cancellati subito', 'Perché sono dati personali: li consegna alle autorità su richiesta formale', 'Perché l\'Anagrafe non ha un indirizzo email', 'Perché i fornitori di IA non tengono registri'],
          correct: 1,
          explain: `Anche i registri di un criminale contengono dati personali (e magari di persone innocenti, come il titolare della carta rubata). Si consegnano a chi ha il potere legale di chiederli, con le garanzie previste.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'In Europa, entro quanto tempo va notificata al Garante una violazione di dati personali?',
          options: ['Entro 24 ore', 'Entro 72 ore', 'Entro 30 giorni', 'Solo se lo chiede la polizia'],
          correct: 1,
          explain: `Il GDPR chiede di notificare entro **72 ore** da quando ci si accorge della violazione, anche con informazioni incomplete, da integrare dopo. Per questo raccogliere bene le prove fin dal primo minuto è così importante.`,
        },
      ],
      recap: [
        ['mkdir -p … && cp … && sha256sum … > impronte.txt', 'mettere al sicuro le prove con le impronte, in una riga'],
        ['attribuzione', 'risalire a chi c\'è dietro collegando tracce di più attacchi'],
        ['indicatori condivisi', 'i feed dei CERT: ciò che hai visto tu, altri l\'hanno già visto'],
        ['segnalazione', 'prove, impronte e fatti chiari a chi può chiedere i registri per legge'],
        ['GDPR, 72 ore', 'il tempo per notificare al Garante una violazione di dati personali'],
      ],
    },
  ],
};
