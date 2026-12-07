// Campagna ETHICAL HACKING · capitolo H0 · La Lanterna.
// Il prologo della campagna: chi gioca risolve l'enigma con cui il Collettivo Lanterna
// recluta nuove persone, conosce Vex, Juno e l'avvocata Sato, impara cos'è un hacker etico,
// il codice del mestiere e corre la sua prima piccola CTF. Si parte da zero: i primi comandi
// del terminale (whoami, ls, cat, cd, pwd) si imparano qui, dal lato di chi esplora.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { Chapter, PlannedChapter } from '../game/types';

const V = 26;
const isCmd = (name: string) => (ev: ShellEvent) => ev.type === 'command' && ev.name === name && ev.ok;

/** I file del prologo, nella cartella lanterna/ della home. */
export function addLanternaFiles(sh: Shell): void {
  const mine = { owner: sh.user, group: sh.user };
  const w = (rel: string, lines: string[]) => sh.localFs.writeFile(`${sh.home}/lanterna/${rel}`, lines.join('\n') + '\n', mine);
  w('invito.txt', [
    'Se stai leggendo, hai già fatto più di quasi tutti.',
    '',
    'Noi siamo la Lanterna. Portiamo alla luce quello che le corporazioni e chi le protegge vogliono tenere al buio: le falle che non correggono per risparmiare, i dati che vendono, la sorveglianza sui cittadini. Lavoriamo per le persone. Mai per loro.',
    '',
    'La prova vera non è questo file. In questa cartella c\'è qualcosa che "ls" da solo non ti mostra.',
    '',
    '- V.',
  ]);
  w('.prova', [
    'Hai guardato dove gli altri non guardano.',
    '',
    'Flag: NC{l4_luc3_n3l_bu10}',
    '',
    'Mandala con il comando flag. Poi vieni al Molo 7, dopo mezzanotte.',
  ]);
  w('manifesto.txt', [
    'IL MANIFESTO DELLA LANTERNA',
    '',
    '1. Per le persone, mai per le corporazioni. Lavoriamo per chi non ha i mezzi per difendersi.',
    '2. Prove che reggono. Niente intrusioni, niente scorciatoie: una prova rubata la vince l\'avvocato della corporazione.',
    '3. Le nostre armi: fonti aperte, i nostri laboratori, i dispositivi che le vittime ci affidano, la luce del giorno.',
    '4. Proteggi le fonti e le vittime prima di tutto. Anche prima della notizia.',
    '5. Tutto alla luce. Ciò che troviamo si pubblica, quando farlo non mette in pericolo nessuno.',
    '6. Insegnare. Chi ha imparato da noi, insegna a qualcun altro.',
  ]);
  w('richieste.txt', [
    'Messaggi arrivati alla Lanterna questa settimana.',
    '',
    'A. "Siete hacker, no? Mio fratello mi ha bloccato su tutto. Entrate nel suo profilo e ditemi con chi parla."',
    '',
    'B. "Sono il responsabile IT della Biblioteca Civica di Watson. In allegato la lettera firmata dalla direttrice, il perimetro (il sito catalogo.biblio.nc e la sua area utenti), le date e il mio numero per le emergenze."',
    '',
    'C. "Siamo Arasaka. Vi paghiamo il triplo della vostra tariffa per un anno di test sui nostri server. Contratto in allegato, tutto regolare."',
    '',
    'D. "Ghiaccio Nero paga bene chi gli trova porte aperte negli ospedali. Interessati? Nessuna domanda."',
  ]);
  w('corsa/LEGGIMI.txt', [
    'LA PRIMA CORSA DI JUNO',
    '',
    'La flag è nascosta in fondo a questa cartella. Usa solo: pwd, ls, ls -a, cd, cat.',
    'Regola: niente fretta. Guarda sempre dove sei prima di muoverti.',
  ]);
  w('corsa/molo/nota.txt', ['Non qui. Ma vicino. Qualcuno ha nascosto una cartella.']);
  w('corsa/molo/.cassa/flag.txt', ['Juno ti fa l\'occhiolino.', 'Flag: NC{pr1m4_c0rs4_f4tt4}']);
  w('corsa/magazzino/vuoto.txt', ['Vicolo cieco. Torna indietro con cd ..']);
}

export const CHH0: Chapter = {
  id: 'chH0',
  code: 'H0',
  title: 'La Lanterna',
  subtitle: 'Un enigma, un collettivo di hacker contro chi abusa del potere e la tua prima corsa',
  missions: [
    // ------------------------------------------------------------------ H0.1
    {
      id: 'chH0-m1',
      title: 'L\'invito',
      tagline: 'Un messaggio misterioso, un computer che si comanda scrivendo e i primi comandi: whoami, ls, cat.',
      xp: 150,
      steps: [
        {
          kind: 'lesson',
          title: 'Un messaggio nel buio',
          body: `Night City, le due di notte. Sul tuo telefono compare un messaggio da un numero che non conosci. Niente nome, solo una piccola lanterna disegnata con i caratteri della tastiera, e una frase:

*"Sai leggere quello che gli altri non guardano? Ti abbiamo lasciato un deck. Accendilo."*

Sul tavolo, davanti a te, c'è davvero un computer che prima non c'era: nero, grande quanto un libro. Nel gergo di Night City si chiama **deck**. Non ha icone e non ha mouse. Gli si parla **scrivendo**.

La parte nera in basso si chiama **terminale**: lì scrivi un **comando**, premi Invio, e il deck ti risponde.

!! Tutto quello che succede in questo gioco è simulato: il deck, i file, le reti, i bersagli. Nessun comando esce dal tuo telefono. Puoi sbagliare quanto vuoi.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Chi sono?',
          lessonAfter: true,
          body: `La prima domanda che chiunque entri in un computer fa alla macchina è: *per te, io chi sono?* Da questo dipende tutto ciò che ti sarà permesso fare.

Tocca il terminale, scrivi questa parola (tutta minuscola, tutta attaccata) e premi **Invio**:

\`\`\`
whoami
\`\`\`

È inglese: *who am I*, "chi sono io".`,
          objective: 'Chiedi al deck con quale utente stai lavorando.',
          hints: ['Scrivi: whoami'],
          check: isCmd('whoami'),
          solve: ['whoami'],
          success: `Il deck ha risposto con il tuo nome: è il tuo **utente**. Hai dato il tuo primo comando.

Gli hacker etici lo fanno ogni volta che entrano in un sistema: sapere *chi sei* dice cosa puoi leggere, cosa puoi toccare, e cosa no.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Cosa c\'è qui?',
          lessonAfter: true,
          body: `Ora guardati intorno. Tutto ciò che un computer conserva sta in **file** (un testo, una foto, un programma), raccolti in **cartelle**.

Il comando \`ls\` (da *list*, "elenca") mostra cosa c'è nella cartella in cui ti trovi:

\`\`\`
ls
\`\`\``,
          objective: 'Elenca il contenuto della cartella in cui ti trovi.',
          hints: ['Scrivi: ls (una L e una S minuscole)'],
          check: (ev, sh) => ev.type === 'ls' && ev.path === sh.home,
          solve: ['ls'],
          success: `Le voci che finiscono con \`/\` sono **cartelle**, le altre sono file. Sono tante: molte serviranno più avanti. Stanotte ti interessa una sola cartella, \`lanterna\`. È quella che ti hanno lasciato.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Leggere l\'invito',
          lessonAfter: true,
          body: `Dentro \`lanterna\` c'è un file che si chiama \`invito.txt\`. Per leggere un file si usa \`cat\`, seguito dal nome. Il nome qui è un **percorso**: "nella cartella \`lanterna\`, il file \`invito.txt\`". La barra \`/\` separa le cartelle dai file.

\`\`\`
cat lanterna/invito.txt
\`\`\`

Nota lo **spazio** tra \`cat\` e il percorso: separa il comando da ciò su cui deve lavorare (si chiama **argomento**).`,
          objective: 'Leggi il file invito.txt nella cartella lanterna.',
          hints: ['Scrivi: cat lanterna/invito.txt'],
          check: (ev, sh) => ev.type === 'read' && ev.path === `${sh.home}/lanterna/invito.txt`,
          solve: ['cat lanterna/invito.txt'],
          success: `Un messaggio firmato "V." e un indizio: c'è qualcosa che \`ls\` da solo non mostra.

Su Linux, il sistema che fa funzionare il deck, un file il cui nome **comincia con un punto** è **nascosto**: \`ls\` fa finta di non vederlo. Ma nascosto non vuol dire protetto.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La prova nascosta',
          body: `Per far mostrare a \`ls\` anche i file nascosti gli si aggiunge un'**opzione**: una parola con un trattino davanti, che cambia il modo in cui lavora il comando. \`-a\` sta per *all*, "tutti":

\`\`\`
ls -a lanterna
\`\`\`

Trova il file nascosto, leggilo con \`cat\` e consegna la **flag** che contiene con il comando del gioco \`flag\`, così:

\`\`\`
flag NC{...}
\`\`\``,
          objective: 'Trova il file nascosto nella cartella lanterna e consegna la sua flag.',
          hints: ['ls -a lanterna mostra anche .prova', 'cat lanterna/.prova e poi flag NC{l4_luc3_n3l_bu10}'],
          answer: ['NC{l4_luc3_n3l_bu10}'],
          solve: ['ls -a lanterna', 'cat lanterna/.prova', 'flag NC{l4_luc3_n3l_bu10}'],
          success: `Flag consegnata! 🏮

Una **flag** è un codice nascosto in un sistema: chi lo trova dimostra di essere arrivato fin lì. Nelle gare di hacking, che si chiamano **CTF** (*Capture The Flag*), si cercano proprio codici come questo.

Il messaggio dice: Molo 7, dopo mezzanotte.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa fa il comando `whoami`?',
          options: ['Dice con quale utente stai lavorando', 'Elenca i file della cartella', 'Mostra il nome del computer in rete', 'Apre il manuale dei comandi'],
          correct: 0,
          explain: `*who am I*, "chi sono io": stampa il tuo nome utente. È la prima cosa da sapere in qualsiasi sistema.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un file si chiama `.password`. È protetto da chi vuole leggerlo?',
          options: ['No: è solo nascosto a un ls normale', 'Sì: il punto lo rende segreto', 'Sì, ma solo per gli altri utenti', 'Dipende dal sistema operativo'],
          correct: 0,
          explain: `Il punto iniziale nasconde il file all'elenco, ma \`ls -a\` lo mostra e \`cat\` lo legge. Nascondere non è proteggere.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'In `ls -a lanterna`, cosa sono `-a` e `lanterna`?',
          options: ['Un\'opzione e un argomento', 'Due comandi diversi', 'Un argomento e un\'opzione', 'Due opzioni dello stesso comando'],
          correct: 0,
          explain: `Lo schema di quasi tutti i comandi: **comando**, poi le **opzioni** (con il trattino), poi gli **argomenti** (su cosa lavorare). Separati da spazi.`,
        },
      ],
      recap: [
        ['deck / terminale', 'il computer e la finestra in cui si scrivono i comandi'],
        ['whoami', 'con quale utente stai lavorando'],
        ['ls / ls -a', 'elenca i file / anche quelli nascosti'],
        ['cat FILE', 'mostra il contenuto di un file'],
        ['file nascosto', 'il nome inizia con un punto: nascosto, non protetto'],
        ['flag / CTF', 'il codice da trovare / le gare in cui si cercano'],
      ],
    },

    // ------------------------------------------------------------------ H0.2
    {
      id: 'chH0-m2',
      title: 'Molo 7',
      tagline: 'Vex e il Collettivo Lanterna: cos\'è un hacker etico, da dove viene la parola, i cappelli e tre storie vere.',
      xp: 150,
      steps: [
        {
          kind: 'lesson',
          title: 'La Lanterna',
          body: `Mezzanotte e mezza. Il Molo 7 è un vecchio magazzino sull'acqua, illuminato da una sola lanterna di carta appesa alla porta. Dentro, tre persone davanti a una parete di schermi.

@vex: Hai trovato la strada fin qui leggendo un file nascosto. Bene. Sono Vex. Questa è la **Lanterna**.

@vex: A Night City quasi tutti quelli che sanno fare quello che facciamo noi lavorano per una corporazione: proteggono i suoi server, i suoi segreti, i suoi profitti. Noi stiamo dall'altra parte. Portiamo alla luce le falle che le corporazioni non correggono per risparmiare, i dati dei cittadini che vendono, la sorveglianza che qualcuno in Comune finge di non vedere. E difendiamo chi non ha i mezzi per difendersi: la clinica di quartiere, il giornalista, il bar sotto casa tua.

@vex: Il nostro mestiere ha un nome: **ethical hacking**, *hacking etico*. Usare le stesse conoscenze e lo stesso modo di pensare di chi attacca, per uno **scopo**: rendere i sistemi più giusti e più sicuri per tutti, non solo per chi paga. E con metodi che reggono: le fonti aperte, i nostri laboratori, i dispositivi che le vittime ci affidano. Non entriamo di nascosto nei server di nessuno, e tra poco capirai perché.

?? Una **falla** (o *vulnerabilità*) è una debolezza di un sistema che qualcuno potrebbe usare per fare ciò che non dovrebbe: leggere dati altrui, entrare senza password, bloccare un servizio.`,
        },
        {
          kind: 'lesson',
          title: 'Hacker non vuol dire criminale',
          body: `@vex: Sai da dove viene la parola **hacker**? Dagli anni Sessanta, dal MIT, a Boston. Un *hack* era una soluzione ingegnosa: far fare a una macchina qualcosa che nessuno aveva previsto. Un hacker era una persona **curiosa**, che smonta le cose per capire come funzionano.

Poi i giornali hanno cominciato a chiamare "hacker" chiunque entrasse nei computer degli altri. Nel mestiere si distingue ancora:
- **hacker**: chi capisce a fondo un sistema e ne trova i limiti. Di per sé, né buono né cattivo
- **criminale informatico**: chi usa quelle capacità senza permesso, per soldi, per vendetta o per fare danni

Si parla anche di **cappelli**, come nei vecchi film western:
- **white hat** (cappello bianco): lavora con l'autorizzazione, per migliorare la sicurezza
- **black hat** (nero): criminale
- **grey hat** (grigio): entra senza permesso ma "a fin di bene"

@vex: Io un tempo ero grigia. Avevo scoperto che l'università truccava le borse di studio a favore dei figli dei dirigenti di Arasaka. Sono entrata di notte nei loro server per prendere le prove, e le ho mandate ai giornali. Sai com'è finita? Le prove non valevano niente in tribunale, perché rubate. I dirigenti sono stati assolti. Io sono stata denunciata, e la notizia è diventata "hacker attacca l'università", non "l'università ruba ai poveri".

@vex: Avevo ragione sul torto, e ho perso lo stesso. Ho regalato la vittoria a loro. Da allora la Lanterna combatte con prove che **reggono**: chi abusa del potere ha avvocati, giornali e polizia dalla sua parte, e aspetta solo un nostro passo falso.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il manifesto',
          body: `@vex: Ogni persona della Lanterna ha firmato un manifesto. È in \`lanterna/manifesto.txt\`. Leggilo.

La regola numero 1 dice **per chi** lavoriamo. Invia con \`flag\` la parola chiave: chi?`,
          objective: 'Leggi il manifesto e trova per chi lavora la Lanterna.',
          hints: ['cat lanterna/manifesto.txt', 'La prima regola: "Per le persone, mai per le corporazioni": flag persone'],
          answer: ['persone', 'le persone', 'per le persone'],
          solve: ['cat lanterna/manifesto.txt', 'flag persone'],
          success: `**Per le persone.** Mai per le corporazioni.

Guarda anche la regola 2: **prove che reggono**. È la lezione che Vex ha pagato cara. E l'ultima, **insegnare**: è per questo che sei qui.`,
        },
        {
          kind: 'lesson',
          title: 'Due storie vere',
          body: `@juno: Vex fa i discorsi, io racconto le storie. Due vere, fuori da Night City.

**2014, Heartbleed.** Un ricercatore di Google, **Neel Mehta**, e una squadra dell'azienda finlandese Codenomicon scoprono, quasi negli stessi giorni, una falla in OpenSSL: il programma che protegge con il lucchetto di HTTPS una gran parte dei siti del mondo. Con una richiesta furba, un server poteva "lasciarsi scappare" pezzi della sua memoria, password comprese. La falla viene segnalata agli sviluppatori, che preparano la correzione prima dell'annuncio pubblico. Per giorni gli amministratori di tutto il mondo aggiornano i server: senza quelle segnalazioni, la falla sarebbe rimasta nelle mani di chi l'avesse trovata per primo.

**2018, Meltdown e Spectre.** Diversi gruppi di ricerca, tra cui Jann Horn di Google Project Zero e alcune università, scoprono che quasi tutti i processori moderni, il "cervello" dei computer, potevano essere ingannati per leggere dati che non avrebbero dovuto. Per **mesi** lavorano in segreto con i produttori di processori e di sistemi operativi. Quando la scoperta diventa pubblica, all'inizio del 2018, le prime correzioni sono già pronte.

@juno: E ce n'è una terza, quella che a Vex piace di più. **2021, Pegasus.** Uno spyware venduto dall'azienda israeliana NSO ai governi, ufficialmente "contro terroristi e criminali". I ricercatori del **Citizen Lab** dell'Università di Toronto, insieme ad Amnesty International, analizzano con il loro consenso i telefoni di giornalisti, avvocati e attivisti, e lo trovano lì: usato per spiare chi dava fastidio al potere. Nessuna intrusione: solo i telefoni delle vittime, l'analisi forense e la pubblicazione. Il risultato è un'inchiesta mondiale e sanzioni contro l'azienda. In cambio, quei ricercatori sono stati presi di mira a loro volta da spie e da cause legali.

@juno: Hai visto? Nessuno di loro ha rubato niente. Hanno trovato, dimostrato e portato tutto alla luce, e così hanno vinto contro chi era molto più forte di loro.`,
        },
        {
          kind: 'lesson',
          title: 'Chi sono, oggi',
          body: `@vex: "Hacker etico" non è un lavoro solo. È una famiglia di mestieri, e nella Lanterna li vedrai tutti:

- **penetration tester**: prova la sicurezza di reti, server e applicazioni su incarico, e scrive un report con cosa correggere
- **bug bounty hunter**: cerca falle nei programmi con cui le aziende invitano chiunque a farlo, e viene pagato per ogni problema valido
- **red teamer**: per settimane simula un attaccante vero, di nascosto, per mettere alla prova anche chi difende
- **ricercatore di vulnerabilità**: smonta nel proprio laboratorio un software o un dispositivo comprato, per trovarne le falle e costringere il produttore a correggerle
- **investigatore OSINT**: ricostruisce con le fonti aperte ciò che il potere vuole nascondere, come fa Bellingcat
- **ricercatore di sorveglianza**: trova gli spyware nei telefoni di chi viene spiato, come fa il Citizen Lab

La Lanterna li fa tutti, ma sempre dalla stessa parte. E quasi tutti hanno cominciato dalle **CTF**. Juno ne vince una al mese.

@juno: Una ogni due. Non esageriamo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa rende "etico" il lavoro della Lanterna, rispetto a quello di Ghiaccio Nero?',
          options: ['Permesso scritto, limiti e scopo', 'Gli strumenti che sa usare', 'La sua bravura tecnica', 'Il computer che usa per lavorare'],
          correct: 0,
          explain: `Tecniche e strumenti sono gli stessi. Cambiano il **permesso** di chi ne ha l'autorità, il rispetto del **perimetro** e lo **scopo**: far correggere.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Vex aveva ragione sull\'università, eppure ha perso. Perché?',
          options: ['Le prove rubate non valgono in tribunale', 'Non aveva trovato abbastanza prove', 'I giornali non le credettero', 'L\'università aveva cancellato tutto'],
          correct: 0,
          explain: `Prove ottenute con un accesso abusivo si possono contestare, e il reato di chi le ha prese diventa la notizia. Per questo la Lanterna usa solo metodi che reggono.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Come ha trovato Pegasus il Citizen Lab?',
          options: ['Analizzando i telefoni delle vittime', 'Entrando nei server di NSO', 'Comprando lo spyware sul mercato nero', 'Grazie a una talpa nel governo'],
          correct: 0,
          explain: `Con il consenso delle persone spiate, ne hanno analizzato i telefoni. Le prove reggevano, e il caso è diventato mondiale.`,
        },
      ],
      recap: [
        ['ethical hacking', 'tecniche da attaccante, con permesso, per far correggere'],
        ['falla / vulnerabilità', 'debolezza che qualcuno potrebbe sfruttare'],
        ['hacker', 'in origine: chi capisce a fondo un sistema, per curiosità'],
        ['white / grey / black hat', 'autorizzato / senza permesso "a fin di bene" / criminale'],
        ['Heartbleed, Meltdown, Pegasus', 'trovare, dimostrare, portare alla luce'],
        ['prove che reggono', 'fonti aperte, laboratori propri, dispositivi affidati dalle vittime'],
      ],
    },

    // ------------------------------------------------------------------ H0.3
    {
      id: 'chH0-m3',
      title: 'Il codice',
      tagline: 'L\'avvocata Sato: le leggi sui reati informatici, le strade che reggono in tribunale e come si sceglie un lavoro.',
      xp: 150,
      steps: [
        {
          kind: 'lesson',
          title: 'L\'avvocata',
          body: `Il giorno dopo, nello studio della Lanterna, una donna in giacca grigia sfoglia un fascicolo spesso due dita.

@sato: Sono Ilaria Sato, l'avvocata del collettivo. Vex trova le falle, io faccio in modo che nessuno di voi finisca in tribunale per averle trovate.

@sato: In Italia i reati informatici sono nel codice penale. Te li dico semplici; non è una consulenza legale, ma ti basta per sapere dove passa il confine:
- **art. 615-ter, accesso abusivo**: entrare, o restare, in un sistema protetto senza il permesso di chi ne è responsabile. Anche se la password era banale, anche se non hai toccato niente
- **art. 615-quater**: procurarsi o diffondere senza diritto password e altri mezzi per entrare nei sistemi degli altri
- **art. 615-quinquies**: procurarsi o diffondere programmi fatti per danneggiare o bloccare un sistema
- **art. 617-quater**: intercettare le comunicazioni informatiche degli altri
- **art. 635-bis e seguenti**: danneggiare dati, programmi o sistemi

!! Nessuno di questi reati guarda alle tue intenzioni. "Volevo solo aiutare" non è una difesa. L'unica cosa che trasforma le stesse azioni in un lavoro è l'**autorizzazione** di chi ha il diritto di darla.`,
        },
        {
          kind: 'lesson',
          title: 'Le strade che reggono',
          body: `@sato: Allora, come si combatte una corporazione senza darle in mano la vittoria? Con le strade che reggono in tribunale e davanti all'opinione pubblica. Sono quattro, e la Lanterna le usa tutte:

- **le fonti aperte** (*OSINT*): tutto ciò che è pubblico. Registri delle imprese, bilanci, siti, documenti pubblicati, foto, metadati, dati dei satelliti. Bellingcat ha smascherato agenti segreti e crimini di Stato senza entrare in un solo server
- **i tuoi sistemi**: un dispositivo che hai **comprato** lo puoi smontare e studiare nel tuo laboratorio. È così che si trovano le falle dei prodotti delle corporazioni: l'impianto oculare, la serratura smart, il jukebox
- **il consenso di chi è colpito**: una vittima, un giornalista, una clinica ti affidano il loro telefono o i loro server, per iscritto. Lì puoi cercare lo spyware, ricostruire l'attacco, dimostrare chi è stato
- **gli inviti**: programmi di bug bounty e incarichi firmati da chi ha l'autorità sul sistema. Anche una piccola organizzazione può chiederti di provare le sue difese

E una regola su chi può dire "sì": solo chi ha **l'autorità** sul sistema, **per iscritto**. Non un dipendente qualsiasi, non un ex collega, non "il cugino del titolare".

@sato: E poi il GDPR: i dati delle persone che incontri non sono tuoi. Li guardi solo quanto serve, li proteggi, e alla fine li cancelli. Anche quando indaghi su una corporazione: le vittime sono le persone dentro quei database.

?? Prima di accettare un lavoro, la Lanterna verifica sempre che la richiesta sia vera: chiama al numero del sito ufficiale, non a quello scritto nel messaggio. Un falso "incarico" è uno dei trucchi preferiti per farsi fare il lavoro sporco.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Quale accettiamo?',
          body: `@sato: Questa settimana alla Lanterna sono arrivati quattro messaggi. Uno solo fa per noi. Quale?

\`\`\`
cat lanterna/richieste.txt
\`\`\`

Invia la lettera con \`flag\`.`,
          objective: 'Trova l\'unica richiesta che la Lanterna accetta.',
          hints: ['Serve chi ha l\'autorità sul sistema, per iscritto, con un perimetro.', 'È la biblioteca, con la lettera firmata dalla direttrice: flag B'],
          answer: ['B', 'b'],
          solve: ['cat lanterna/richieste.txt', 'flag B'],
          success: `La **B**: la biblioteca ha mandato la lettera firmata dalla direttrice, un perimetro preciso, le date e un contatto per le emergenze. Prima di cominciare, Sato chiamerà il centralino della biblioteca per verificare che la richiesta sia vera.

Le altre:
- **A**: entrare nel profilo di un'altra persona è un reato e una forma di controllo. Si rifiuta, sempre
- **C**: è tutto legale e pagato benissimo. Ma è Arasaka: la regola 1 del manifesto dice **mai per le corporazioni**. Vex risponde con una riga: "No, grazie". Juno la incornicia
- **D**: è Ghiaccio Nero. Si rifiuta, si conserva il messaggio, e Sato valuta se segnalarlo alla Polizia Postale`,
        },
        {
          kind: 'lesson',
          title: 'Il codice del mestiere',
          body: `@vex: La legge dice cosa non si può fare. Il manifesto aggiunge le regole che rispettiamo anche quando nessuno guarda:

- **prova minima**: si dimostra un problema con il gesto più piccolo possibile. Niente servizi fermati, niente dati copiati "per sicurezza"
- **riservatezza**: ciò che vedi da un cliente non esce da lì
- **tutto nel report**: ogni cosa trovata, anche se scoperta tardi o per caso
- **niente lasciato indietro**: account di prova, file e strumenti usati durante il lavoro si tolgono, e si scrive che sono stati tolti
- **onestà sui limiti**: se non hai provato qualcosa, lo scrivi. Un report che sembra completo e non lo è fa più danni di uno che ammette i suoi buchi

@vex: Ghiaccio Nero sa fare quasi tutto quello che sappiamo fare noi. Le corporazioni hanno più soldi, più avvocati e più amici in Comune. Noi abbiamo una cosa sola che loro non hanno: siamo credibili. Queste regole servono a restarlo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un dipendente di un\'azienda ti dice: "testa pure il nostro sito, ti autorizzo io". Basta?',
          options: ['No: serve chi ha l\'autorità, per iscritto', 'Sì, se è un dipendente da tanti anni', 'Sì, se te lo scrive in un messaggio sul telefono', 'Sì, se il test dura poco tempo'],
          correct: 0,
          explain: `L'autorizzazione la dà chi è responsabile del sistema, per iscritto, con un perimetro. Un dipendente qualsiasi non può autorizzare niente.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'La password di un sistema era "admin", e sei entrato senza toccare niente. È reato?',
          options: ['Sì: è accesso abusivo comunque', 'No, perché non hai fatto danni', 'No, perché la password era banale', 'Solo se lo scopre il proprietario'],
          correct: 0,
          explain: `Il 615-ter punisce l'accesso a un sistema protetto senza permesso, anche se la protezione era debole e anche senza danni.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Arriva un incarico per email da "una banca", con tutto in regola. Cosa fa la Lanterna prima di cominciare?',
          options: ['Chiama la banca al numero del sito ufficiale', 'Risponde all\'email chiedendo conferma', 'Comincia subito: è tutto firmato', 'Chiede un anticipo sul compenso'],
          correct: 0,
          explain: `Un falso incarico è un trucco dei criminali. Si verifica con un canale indipendente, già conosciuto: il numero ufficiale, non quello dell'email.`,
        },
      ],
      recap: [
        ['615-ter', 'accesso abusivo, anche senza danni'],
        ['615-quater / quinquies', 'mezzi d\'accesso / programmi per danneggiare'],
        ['617-quater, 635-bis', 'intercettazione / danneggiamento'],
        ['autorizzazione', 'chi ha l\'autorità sul sistema, per iscritto'],
        ['perimetro e regole d\'ingaggio', 'cosa si tocca, quando, come, chi chiamare'],
        ['codice', 'prova minima, riservatezza, tutto nel report, niente lasciato indietro'],
      ],
    },

    // ------------------------------------------------------------------ H0.4
    {
      id: 'chH0-m4',
      title: 'La prima corsa',
      tagline: 'Juno ti mette alla prova: muoversi tra le cartelle con pwd e cd, trovare una flag nascosta, e il primo incontro con Ghiaccio Nero.',
      xp: 200,
      steps: [
        {
          kind: 'lesson',
          title: 'Muoversi al buio',
          body: `@juno: Bene, la teoria l'hai sentita. Adesso corri.

@juno: Nelle CTF, e nel lavoro, non sei mai dove vuoi essere: devi **muoverti** tra le cartelle. Due comandi nuovi:
- \`pwd\` (*print working directory*): dice **in quale cartella sei** adesso. Il terminale è sempre "dentro" una cartella, anche se non la vedi
- \`cd NOME\` (*change directory*): **entra** in una cartella. \`cd ..\` (due punti) sale di un livello, nella cartella che contiene quella in cui sei. \`cd\` da solo ti riporta a casa, nella tua cartella personale

La risposta di \`pwd\` è un **percorso**: le cartelle da attraversare per arrivare dove sei, partendo dalla radice \`/\`, separate da \`/\`.

?? Il tasto **TAB** completa i nomi al posto tuo: scrivi l'inizio e premilo. Se non completa, quel nome non esiste. Sul telefono lo trovi nella barra sopra la tastiera, insieme alla freccia ↑ che richiama i comandi già scritti.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Dove sei?',
          lessonAfter: true,
          body: `@juno: Prima regola al buio: sapere in che stanza sei.

\`\`\`
pwd
\`\`\``,
          objective: 'Chiedi al deck in quale cartella ti trovi.',
          hints: ['Scrivi: pwd'],
          check: isCmd('pwd'),
          solve: ['pwd'],
          success: `È la tua **home**, la cartella personale. Il prompt la abbrevia con il simbolo \`~\` (tilde).`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Entra nella corsa',
          lessonAfter: true,
          body: `@juno: La corsa comincia nella cartella \`lanterna/corsa\`. Entraci:

\`\`\`
cd lanterna/corsa
\`\`\`

Poi leggi le regole con \`cat LEGGIMI.txt\` e guardati intorno con \`ls\`.`,
          objective: 'Entra nella cartella lanterna/corsa.',
          hints: ['Scrivi: cd lanterna/corsa'],
          check: (ev, sh) => ev.type === 'cd' && ev.path === `${sh.home}/lanterna/corsa`,
          solve: ['cd lanterna/corsa', 'cat LEGGIMI.txt', 'ls'],
          success: `Il prompt è cambiato: ora mostra dove sei. Due cartelle, \`molo\` e \`magazzino\`. Da qui prosegui senza aiuti: trova la flag.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La flag di Juno',
          body: `@juno: La flag è da qualche parte qui sotto. Usa solo \`pwd\`, \`ls\`, \`ls -a\`, \`cd\` e \`cat\`. Se finisci in un vicolo cieco, \`cd ..\` ti riporta indietro.

Quando la trovi, consegnala con \`flag\`.`,
          objective: 'Trova la flag nascosta nella corsa di Juno.',
          hints: ['Il molo ha una nota interessante, e una cartella che ls da solo non mostra: ls -a', 'cd molo, ls -a, cd .cassa, cat flag.txt: flag NC{pr1m4_c0rs4_f4tt4}'],
          answer: ['NC{pr1m4_c0rs4_f4tt4}'],
          solve: ['cd molo', 'cat nota.txt', 'ls -a', 'cd .cassa', 'cat flag.txt', 'flag NC{pr1m4_c0rs4_f4tt4}'],
          success: `Flag! Juno controlla l'orologio e annuisce.

@juno: Non male. Hai seguito l'indizio, hai guardato anche i nascosti, e il vicolo cieco non ti ha fermato. Il metodo è tutto.

Torna a casa con \`cd\`: la prossima missione parte da lì.`,
        },
        {
          kind: 'lesson',
          title: 'Ghiaccio Nero',
          body: `Quella notte, sugli schermi della Lanterna, scorre una notizia: *"Clinica di Kabuki bloccata da un ransomware. Rubati i dati di 4000 pazienti."*

Un **ransomware** è un programma malevolo che rende i file illeggibili e chiede un riscatto per restituirli.

@vex: Sappiamo come sono entrati. Una falla nel portale delle prenotazioni, che la clinica aveva comprato da **MedNet**, la corporazione che vende lo stesso portale a mezza Night City. Un ricercatore gliel'aveva segnalata un anno fa. MedNet ha risposto con una lettera dei suoi avvocati, e non ha corretto niente: costava troppo.

@vex: Poi qualcuno ha venduto quella falla a **Ghiaccio Nero**, una banda di Night City. Sanno fare quasi tutto quello che sappiamo fare noi. La differenza è cosa ne fanno, e per chi.

@juno: E MedNet? Domani dirà che è stato un attacco imprevedibile.

@vex: Non se arriviamo prima noi. Abbiamo uno di quei portali in laboratorio, comprato in regola. Lo smonteremo, troveremo la falla, la documenteremo. E quando MedNet proverà a negare, la porteremo alla luce davanti a tutta la città.

@vex: Da domani sei della Lanterna. Ti insegneremo tutto: come pensa chi attacca, come si cerca una falla, come la si dimostra con prove che reggono e come la si porta alla luce. Imparerai a correre più veloce di loro.

@sato: E a non dare mai a MedNet un motivo per trascinarti in tribunale.

@juno: E vincerai almeno una CTF. Questo lo prometto io.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Sei in `/home/edge/lanterna/corsa`. Dove ti porta `cd ..`?',
          options: ['/home/edge/lanterna', '/home/edge', '/home/edge/lanterna/corsa/..', 'Nella radice /'],
          correct: 0,
          explain: `\`..\` è la cartella che contiene quella in cui sei: si sale di **un** livello.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'A cosa serve `pwd`?',
          options: ['A sapere in quale cartella sei', 'A cambiare la password', 'A elencare i file nascosti', 'A tornare nella cartella di casa'],
          correct: 0,
          explain: `*print working directory*: stampa il percorso della cartella in cui ti trovi. Per tornare a casa si usa \`cd\` da solo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Qualcuno trova una falla in una clinica e la vende a una banda. Cosa avrebbe dovuto fare?',
          options: ['Avvisare la clinica in privato', 'Pubblicarla per mettere pressione', 'Provarla a fondo prima di decidere', 'Tenerla per sé e dimenticarla'],
          correct: 0,
          explain: `Si avvisa in privato chi può correggere, e gli si dà il tempo di farlo. Vendere una falla a criminali è complicità.`,
        },
      ],
      recap: [
        ['pwd', 'in quale cartella sei'],
        ['cd NOME / cd .. / cd', 'entra / sali di un livello / torna a casa'],
        ['percorso', 'la strada tra le cartelle, separata da /'],
        ['TAB e freccia ↑', 'completa i nomi / richiama i comandi già scritti'],
        ['ransomware', 'rende i file illeggibili e chiede un riscatto'],
        ['Ghiaccio Nero', 'la banda che usa le falle invece di farle chiudere'],
      ],
    },
  ],
};

/** I capitoli della campagna di ethical hacking non ancora pubblicati, mostrati come "in arrivo". */
export const PLANNED_EH: PlannedChapter[] = [
  { code: 'H2', title: 'Bussare alle porte', subtitle: 'Reti, porte e servizi, nel laboratorio della Lanterna', topics: ['indirizzi IP, DNS e porte', 'nmap sul portale MedNet comprato per il laboratorio', 'banner, versioni e cosa rivelano'] },
  { code: 'H3', title: 'Il web dall\'altra parte', subtitle: 'Come parla un sito, visto da chi lo mette alla prova', topics: ['HTTP, curl e header', 'cookie e sessioni', 'l\'idea del proxy (Burp)'] },
  { code: 'H4', title: 'Attrezzi propri', subtitle: 'Bash e Python per chi lavora senza i soldi delle corporazioni', topics: ['variabili, cicli e condizioni', 'piccoli strumenti fatti da te', 'leggere migliaia di righe in un secondo'] },
  { code: 'H5', title: 'Prove che reggono', subtitle: 'Metodo, appunti, catena di custodia e report', topics: ['come si lavora senza dare appigli agli avvocati', 'impronte e catena di custodia', 'il report che un giornalista può pubblicare'] },
  { code: 'H6', title: 'Fonti aperte', subtitle: 'OSINT d\'inchiesta, alla maniera di Bellingcat', topics: ['registri delle imprese e società di comodo', 'sottodomini, certificati e documenti dimenticati', 'verificare foto e metadati'] },
  { code: 'H7', title: 'Smontare i loro prodotti', subtitle: 'Ricerca di vulnerabilità sui dispositivi comprati', topics: ['firmware, file e stringhe', 'il portale MedNet in laboratorio', 'servizi nascosti e password di fabbrica'] },
  { code: 'H8', title: 'Web I: injection', subtitle: 'Quando i dati diventano comandi', topics: ['SQL injection nel portale di laboratorio', 'command injection', 'come si curano'] },
  { code: 'H9', title: 'Web II: accessi e sessioni', subtitle: 'Chi può vedere i dati di chi', topics: ['IDOR: i dati dei pazienti degli altri', 'XSS e CSRF', 'login e upload di file'] },
  { code: 'H10', title: 'Credenziali', subtitle: 'Password, impronte e riuso', topics: ['audit delle password in laboratorio', 'le fughe di dati delle corporazioni e cosa ci insegnano', 'MFA'] },
  { code: 'H11', title: 'Dentro la macchina', subtitle: 'Nel poligono: dall\'accesso alla shell', topics: ['l\'accesso iniziale', 'cosa si guarda appena entrati', 'dimostrare senza fare danni'] },
  { code: 'H12', title: 'Salire di livello', subtitle: 'Privilege escalation su Linux, nel poligono', topics: ['sudo', 'SUID', 'lavori pianificati e permessi'] },
  { code: 'H13', title: 'Il dominio', subtitle: 'Windows e Active Directory', topics: ['come è fatto un dominio', 'gli attacchi più noti, a livello di concetti', 'le difese'] },
  { code: 'H14', title: 'Chi ci spia', subtitle: 'Sorveglianza e spyware, alla maniera del Citizen Lab', topics: ['l\'analisi forense del telefono di una vittima', 'indicatori di compromissione', 'dalla traccia a chi c\'è dietro'] },
  { code: 'H15', title: 'CTF: crypto, forensics, reversing', subtitle: 'Le categorie delle gare', topics: ['codifiche e cifrari', 'file e catture di rete', 'leggere un programma'] },
  { code: 'H16', title: 'Portare alla luce', subtitle: 'La divulgazione come arma', topics: ['divulgazione coordinata e full disclosure', 'scadenze e corporazioni che negano', 'lavorare con i giornalisti, bug bounty'] },
  { code: 'H17', title: 'Proteggere le persone', subtitle: 'Fonti, informatori e sicurezza operativa', topics: ['comunicazioni sicure', 'proteggere un informatore', 'non diventare il bersaglio'] },
  { code: 'H18', title: 'La notte della Lanterna', subtitle: 'Il finale della campagna', topics: ['MedNet, Ghiaccio Nero e chi li copre', 'la CTF attack-defense', 'il lavoro, dalla parte giusta'] },
];
