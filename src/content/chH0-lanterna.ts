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
    'Noi siamo la Lanterna. Troviamo le falle nei sistemi di Night City prima di chi le userebbe per fare del male, e le facciamo chiudere. Con il permesso di chi ci chiama. Sempre.',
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
    '1. Prima il permesso. Senza un permesso scritto di chi ne ha l\'autorità, non si tocca niente.',
    '2. Il perimetro è sacro. Ciò che non è scritto è vietato.',
    '3. La prova minima. Si dimostra un problema, non si fanno danni.',
    '4. Ciò che vediamo resta qui. I dati degli altri non sono nostri.',
    '5. Tutto nel report. Anche ciò che ci fa fare brutta figura.',
    '6. Insegnare. Chi ha imparato da noi, insegna a qualcun altro.',
  ]);
  w('richieste.txt', [
    'Messaggi arrivati alla Lanterna questa settimana.',
    '',
    'A. "Siete hacker, no? Mio fratello mi ha bloccato su tutto. Entrate nel suo profilo e ditemi con chi parla."',
    '',
    'B. "Sono il responsabile IT della Biblioteca Civica di Watson. In allegato la lettera firmata dalla direttrice, il perimetro (il sito catalogo.biblio.nc e la sua area utenti), le date e il mio numero per le emergenze."',
    '',
    'C. "Un mio ex collega ha lasciato aperto il server dell\'azienda dove lavoravo. Vi do io le credenziali, tanto ormai non è più affar mio."',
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
  subtitle: 'Un enigma, un collettivo di hacker etici e la tua prima corsa: chi sono gli eroi della rete',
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
      tagline: 'Vex e il Collettivo Lanterna: cos\'è un hacker etico, da dove viene la parola, i cappelli e due storie vere.',
      xp: 150,
      steps: [
        {
          kind: 'lesson',
          title: 'La Lanterna',
          body: `Mezzanotte e mezza. Il Molo 7 è un vecchio magazzino sull'acqua, illuminato da una sola lanterna di carta appesa alla porta. Dentro, tre persone davanti a una parete di schermi.

@vex: Hai trovato la strada fin qui leggendo un file nascosto. Bene. Sono Vex. Questa è la **Lanterna**.

@vex: Facciamo una cosa precisa: entriamo nei sistemi di Night City **prima** dei criminali, troviamo le porte lasciate aperte e le facciamo chiudere. Banche, cliniche, scuole, il bar sotto casa tua. Ma solo quando chi ne è responsabile ce lo chiede, **per iscritto**.

@vex: Il nostro mestiere ha un nome: **ethical hacking**, *hacking etico*. Usare le stesse conoscenze, gli stessi strumenti e lo stesso modo di pensare di chi attacca, ma con il **permesso** del proprietario e con uno **scopo**: far correggere le falle.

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

@vex: Io un tempo ero grigia. Ho trovato una falla nel sistema delle borse di studio dell'università, ci sono entrata per "dimostrarlo" e ho scritto al rettore. Mi hanno ringraziata con una denuncia. Avevano ragione loro: senza permesso, per la legge, ero entrata in casa d'altri. Da allora la prima regola della Lanterna è una sola: **prima il permesso**.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il manifesto',
          body: `@vex: Ogni persona della Lanterna ha firmato un manifesto. È in \`lanterna/manifesto.txt\`. Leggilo.

Quale regola viene **prima** di tutte le altre? Invia con \`flag\` la parola chiave della regola numero 1.`,
          objective: 'Leggi il manifesto e trova la parola chiave della prima regola.',
          hints: ['cat lanterna/manifesto.txt', 'La prima regola è "Prima il permesso": flag permesso'],
          answer: ['permesso', 'il permesso', 'prima il permesso'],
          solve: ['cat lanterna/manifesto.txt', 'flag permesso'],
          success: `**Il permesso.** Tutto il resto viene dopo: senza permesso, anche la persona più brava e più onesta del mondo sta commettendo un reato.

Nota l'ultima regola: **insegnare**. È per questo che sei qui.`,
        },
        {
          kind: 'lesson',
          title: 'Due storie vere',
          body: `@juno: Vex fa i discorsi, io racconto le storie. Due vere, fuori da Night City.

**2014, Heartbleed.** Un ricercatore di Google, **Neel Mehta**, e una squadra dell'azienda finlandese Codenomicon scoprono, quasi negli stessi giorni, una falla in OpenSSL: il programma che protegge con il lucchetto di HTTPS una gran parte dei siti del mondo. Con una richiesta furba, un server poteva "lasciarsi scappare" pezzi della sua memoria, password comprese. La falla viene segnalata agli sviluppatori, che preparano la correzione prima dell'annuncio pubblico. Per giorni gli amministratori di tutto il mondo aggiornano i server: senza quelle segnalazioni, la falla sarebbe rimasta nelle mani di chi l'avesse trovata per primo.

**2018, Meltdown e Spectre.** Diversi gruppi di ricerca, tra cui Jann Horn di Google Project Zero e alcune università, scoprono che quasi tutti i processori moderni, il "cervello" dei computer, potevano essere ingannati per leggere dati che non avrebbero dovuto. Per **mesi** lavorano in segreto con i produttori di processori e di sistemi operativi. Quando la scoperta diventa pubblica, all'inizio del 2018, le prime correzioni sono già pronte.

@juno: Hai visto? Nessuno di loro ha "bucato" qualcosa per farsi notare. Hanno trovato, avvisato chi poteva correggere, aspettato che la correzione fosse pronta. Si chiama **divulgazione coordinata**, e la imparerai bene.`,
        },
        {
          kind: 'lesson',
          title: 'Chi sono, oggi',
          body: `@vex: "Hacker etico" non è un lavoro solo. È una famiglia di mestieri, e nella Lanterna li vedrai tutti:

- **penetration tester**: prova la sicurezza di reti, server e applicazioni su incarico, e scrive un report con cosa correggere
- **bug bounty hunter**: cerca falle nei programmi con cui le aziende invitano chiunque a farlo, e viene pagato per ogni problema valido
- **red teamer**: per settimane simula un attaccante vero, di nascosto, per mettere alla prova anche chi difende
- **ricercatore di vulnerabilità**: studia un software o un dispositivo per trovarne le falle e farle correggere al produttore

E quasi tutti hanno cominciato dalle **CTF**. Juno ne vince una al mese.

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
          question: 'Vex era entrata nel sistema dell\'università "per dimostrare la falla". Che cappello era?',
          options: ['Grey hat: senza permesso, a fin di bene', 'White hat: lo faceva per aiutare', 'Black hat: voleva i soldi', 'Nessuno: non era un attacco'],
          correct: 0,
          explain: `Senza autorizzazione, anche con buone intenzioni, è **grey hat**. E per la legge resta un accesso abusivo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché i ricercatori di Meltdown e Spectre lavorarono mesi in segreto con i produttori?',
          options: ['Per avere le correzioni pronte all\'annuncio', 'Per vendere la scoperta al miglior prezzo', 'Perché non erano sicuri della scoperta', 'Perché la legge vietava di parlarne'],
          correct: 0,
          explain: `Pubblicarla subito avrebbe dato un'arma a tutti, senza difese pronte. È la **divulgazione coordinata**.`,
        },
      ],
      recap: [
        ['ethical hacking', 'tecniche da attaccante, con permesso, per far correggere'],
        ['falla / vulnerabilità', 'debolezza che qualcuno potrebbe sfruttare'],
        ['hacker', 'in origine: chi capisce a fondo un sistema, per curiosità'],
        ['white / grey / black hat', 'autorizzato / senza permesso "a fin di bene" / criminale'],
        ['Heartbleed, Meltdown e Spectre', 'trovare, avvisare, aspettare la correzione'],
      ],
    },

    // ------------------------------------------------------------------ H0.3
    {
      id: 'chH0-m3',
      title: 'Il codice',
      tagline: 'L\'avvocata Sato: le leggi sui reati informatici, chi può dare un permesso e come si sceglie un incarico.',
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
          title: 'Chi può dire sì',
          body: `@sato: Il permesso vale solo se lo dà chi ha **l'autorità** sul sistema: il proprietario, la direzione, chi ne è responsabile per contratto. Non un amico che ci lavora, non un ex dipendente, non "il cugino del titolare".

Un incarico serio ha sempre, **per iscritto**:
- l'**autorizzazione** firmata da chi ha l'autorità
- il **perimetro** (*scope*): l'elenco esatto di cosa si può toccare. Tutto il resto è vietato
- le **regole d'ingaggio**: orari, tecniche escluse, cosa fare se si trovano dati personali o se qualcosa si rompe, chi chiamare

@sato: E poi c'è il GDPR, il regolamento europeo sui dati personali. I dati che vedi durante un lavoro non sono tuoi: li guardi solo quanto basta, li proteggi, e alla fine li cancelli.

?? Prima di accettare un incarico, la Lanterna verifica sempre che la richiesta sia vera: chiama l'organizzazione a un numero preso dal suo sito ufficiale, non a quello scritto nell'email. Un falso "incarico" è uno dei trucchi preferiti dei criminali per farsi fare il lavoro sporco.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Quale accettiamo?',
          body: `@sato: Questa settimana alla Lanterna sono arrivati quattro messaggi. Uno solo si può accettare. Quale?

\`\`\`
cat lanterna/richieste.txt
\`\`\`

Invia la lettera con \`flag\`.`,
          objective: 'Trova l\'unica richiesta che la Lanterna può accettare.',
          hints: ['Serve chi ha l\'autorità sul sistema, per iscritto, con un perimetro.', 'È la biblioteca, con la lettera firmata dalla direttrice: flag B'],
          answer: ['B', 'b'],
          solve: ['cat lanterna/richieste.txt', 'flag B'],
          success: `La **B**: la biblioteca ha mandato la lettera firmata dalla direttrice, un perimetro preciso, le date e un contatto per le emergenze. Prima di cominciare, Sato chiamerà il centralino della biblioteca per verificare che la richiesta sia vera.

Le altre:
- **A**: entrare nel profilo di un'altra persona è un reato e una forma di controllo. Si rifiuta, sempre
- **C**: un ex collega non ha nessuna autorità, e usare credenziali avute così è accesso abusivo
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

@vex: Ghiaccio Nero sa fare quasi tutto quello che sappiamo fare noi. La differenza tra noi e loro è tutta in queste righe.`,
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

@vex: Sappiamo come sono entrati. Una falla nel portale delle prenotazioni, che qualcuno aveva trovato mesi fa. Invece di avvisare la clinica, l'ha venduta. A Ghiaccio Nero.

@vex: Ghiaccio Nero è una banda di Night City. Sanno fare quasi tutto quello che sappiamo fare noi: cercano le stesse falle, usano gli stessi strumenti. La differenza è cosa ne fanno.

@vex: Da domani sei della Lanterna. Ti insegneremo tutto: come pensa chi attacca, come si cerca una falla, come la si dimostra senza fare danni e come la si fa correggere. Imparerai a correre più veloce di loro.

@sato: E con un contratto firmato. Sempre.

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
  { code: 'H1', title: 'Il terminale di chi entra', subtitle: 'Linux visto da chi attacca', topics: ['muoversi, leggere e cercare file', 'utenti, gruppi e permessi', 'trovare ciò che è stato dimenticato'] },
  { code: 'H2', title: 'Bussare alle porte', subtitle: 'Reti, porte e servizi', topics: ['indirizzi IP, DNS e porte', 'scansioni con nmap, solo nel perimetro', 'banner e versioni'] },
  { code: 'H3', title: 'Il web dall\'altra parte', subtitle: 'Come parla un sito, visto da chi lo mette alla prova', topics: ['HTTP, curl e header', 'cookie e sessioni', 'l\'idea del proxy (Burp)'] },
  { code: 'H4', title: 'Attrezzi propri', subtitle: 'Bash e Python per automatizzare', topics: ['variabili, cicli e condizioni', 'piccoli strumenti fatti da te', 'leggere i risultati'] },
  { code: 'H5', title: 'Metodo e regole', subtitle: 'Come si lavora in un test autorizzato', topics: ['fasi di un test', 'regole d\'ingaggio', 'appunti, prove e report'] },
  { code: 'H6', title: 'Ricognizione', subtitle: 'Cosa sa Internet di un bersaglio', topics: ['OSINT', 'sottodomini e certificati', 'superficie d\'attacco'] },
  { code: 'H7', title: 'Enumerazione', subtitle: 'Contare porte, servizi e cartelle', topics: ['FTP, SMB, HTTP', 'cartelle nascoste con le wordlist', 'versioni e CVE'] },
  { code: 'H8', title: 'Web I: injection', subtitle: 'Quando i dati diventano comandi', topics: ['SQL injection', 'command injection', 'come si curano'] },
  { code: 'H9', title: 'Web II: accessi e sessioni', subtitle: 'Chi può vedere cosa', topics: ['IDOR', 'XSS e CSRF', 'login e upload di file'] },
  { code: 'H10', title: 'Credenziali', subtitle: 'Password, impronte e riuso', topics: ['audit delle password in laboratorio', 'riuso delle credenziali', 'MFA'] },
  { code: 'H11', title: 'Dentro la macchina', subtitle: 'Dall\'accesso alla shell', topics: ['l\'accesso iniziale', 'cosa si guarda appena entrati', 'tracce da non lasciare'] },
  { code: 'H12', title: 'Salire di livello', subtitle: 'Privilege escalation su Linux', topics: ['sudo', 'SUID', 'lavori pianificati e permessi'] },
  { code: 'H13', title: 'Il dominio', subtitle: 'Windows e Active Directory', topics: ['come è fatto un dominio', 'gli attacchi più noti, a livello di concetti', 'le difese'] },
  { code: 'H14', title: 'Muoversi nella rete', subtitle: 'Pivoting e movimento laterale', topics: ['tunnel', 'riuso delle credenziali', 'segmentazione'] },
  { code: 'H15', title: 'CTF: crypto, forensics, reversing', subtitle: 'Le categorie delle gare', topics: ['codifiche e cifrari', 'file e catture di rete', 'leggere un programma'] },
  { code: 'H16', title: 'Caccia ai bug', subtitle: 'Bug bounty', topics: ['programmi e perimetro', 'duplicati e triage', 'report che vengono pagati'] },
  { code: 'H17', title: 'Red team', subtitle: 'Simulare un avversario', topics: ['campagne autorizzate', 'ingegneria sociale', 'purple team'] },
  { code: 'H18', title: 'La falla della città', subtitle: 'Il finale della campagna', topics: ['ricerca e divulgazione coordinata', 'CTF attack-defense', 'il lavoro'] },
];
