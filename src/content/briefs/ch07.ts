// Briefing del capitolo 07 · Web security e OWASP Top 10.
import type { Brief } from '../../game/types';

export const BRIEFS_07: Record<string, Brief> = {
  // ------------------------------------------------------------------ 07.1
  'ch07-m1|Scarica la pagina': {
    why: `Il browser mostra la pagina "finita" e nasconde il codice. Chi controlla la sicurezza di un sito guarda invece la risposta grezza, perché lì ci sono le cose che lo sviluppatore non voleva mostrare: commenti, campi nascosti, percorsi, nomi di file. È lo stesso modo in cui la guarda un attaccante.`,
    look: `Scorri l'HTML e non fermarti al testo visibile: cerca commenti \`<!-- ... -->\`, link a pagine che dal menu non si vedono, nomi di cartelle e di script.`,
    red: [
      'Commenti con note degli sviluppatori, nomi utente o percorsi interni.',
      'Link o script che puntano a cartelle come `/admin`, `/test`, `/old`.',
    ],
  },
  'ch07-m1|Gli header': {
    why: `Gli header sono le righe che il server manda prima della pagina. Spesso dicono quale software usa e in che versione: un dato che serve a un attaccante per cercare vulnerabilità note già pronte, senza fare nessun test rumoroso. Chi difende li controlla per capire cosa sta rivelando il proprio sito.`,
    look: `Cerca le righe \`Server:\` e \`X-Powered-By:\`. Ti serve solo il numero dopo la barra, nel formato con i punti. Poi chiediti: quanto è vecchia questa versione?`,
    red: [
      'Versioni di software vecchie di anni, dichiarate a chiunque.',
      'Header di sicurezza mancanti, come `Strict-Transport-Security` o `Content-Security-Policy`.',
    ],
  },
  // ------------------------------------------------------------------ 07.2
  'ch07-m2|Il commento dimenticato': {
    why: `I commenti nell'HTML arrivano a ogni visitatore, anche se il browser non li disegna. Gli sviluppatori ci lasciano promemoria per sé ("togliere prima del rilascio") e se ne dimenticano. Per chi fa un test di sicurezza sono una delle prime fonti di informazioni gratuite.`,
    look: `Il filtro lascia solo le righe con l'apertura di un commento. Leggi il testo dentro e cerca un percorso, cioè qualcosa che comincia con \`/\`.`,
    red: [
      'Percorsi di pannelli di amministrazione, credenziali di prova, indirizzi di server interni dentro commenti pubblici.',
    ],
  },
  'ch07-m2|robots.txt': {
    why: `robots.txt è un cartello per i motori di ricerca: "non indicizzare queste pagine". Non è una protezione, e chiunque lo può leggere. Per questo è la prima cosa che apre chi esplora un sito: spesso elenca proprio le cartelle che il proprietario considera delicate.`,
    look: `Le righe \`Disallow:\` elencano i percorsi da non indicizzare. Chiediti, per ognuno: questa pagina è protetta da una password, o è solo nascosta?`,
    red: [
      'Percorsi come `/backup/`, `/admin/`, `/private/` elencati in robots.txt.',
      'Richieste nel log a quei percorsi subito dopo una lettura di robots.txt: qualcuno lo sta usando come mappa.',
    ],
  },
  // ------------------------------------------------------------------ 07.3
  'ch07-m3|Chi cerca a tentoni?': {
    why: `Prima di attaccare, si esplora. Gli scanner provano decine di percorsi noti uno dopo l'altro e collezionano pagine non trovate. Riconoscere la ricognizione nel log ti permette di bloccare l'indirizzo **prima** che passi all'attacco vero.`,
    look: `Ogni riga dell'output ha un conteggio e un indirizzo. Cerca quello con il numero più alto, poi rileggi le sue righe complete: lo User-Agent e i percorsi richiesti confermano se è uno strumento automatico.`,
    red: [
      'Molte pagine non trovate dallo stesso indirizzo in pochi secondi.',
      'Uno User-Agent che dichiara il nome di uno scanner, o vuoto.',
      'Richieste a file come `/.env`, `/.git/`, `/backup.zip`.',
    ],
  },
  'ch07-m3|La caccia': {
    why: `Una SQL injection cerca di far eseguire al database comandi scritti dall'attaccante, per esempio per leggere la tabella degli utenti. Nel log si riconosce da pezzi di linguaggio SQL dentro l'indirizzo richiesto. Trovare chi l'ha tentata ti permette di collegare questo attacco agli altri incidenti.`,
    look: `Leggi le righe trovate: l'indirizzo è il primo campo, e nella richiesta vedrai parole SQL al posto di un normale numero. Poi chiediti se quell'indirizzo l'hai già incontrato in altri log.`,
    red: [
      'Parole come `UNION`, `SELECT`, `OR 1=1`, `--`, `sleep(` nei parametri.',
      'Caratteri codificati come `%27` (apice) e `%20` (spazio) in quantità.',
    ],
  },
  'ch07-m3|Ha funzionato?': {
    why: `Un tentativo d'attacco nel log non vuol dire che l'attacco sia riuscito. La domanda che conta è come ha risposto il server. Il codice di stato ti dice se l'applicazione ha rifiutato la richiesta, l'ha gestita normalmente o si è rotta: un crash davanti a un singolo carattere speciale vuol dire che l'input arriva al database senza controlli.`,
    look: `Il codice di stato è il nono campo. Trova la richiesta con il solo apice e guarda il suo codice: è della famiglia 2xx (tutto bene), 4xx (rifiutata) o 5xx (errore del server)?`,
    red: [
      'Un errore del server (5xx) provocato da un apice o da un carattere speciale.',
      'Una risposta molto più grande del solito a una richiesta con SQL dentro: potrebbe contenere dati estratti.',
    ],
  },
  // ------------------------------------------------------------------ 07.4
  'ch07-m4|Il tuo primo report OWASP': {
    why: `Classificare ogni problema in una categoria della OWASP Top 10 non è burocrazia: dice al cliente che tipo di correzione serve e a chi tocca. Un componente vecchio si aggiorna, una configurazione si cambia, un'iniezione si corregge nel codice. Parlare la stessa lingua dei report professionali rende il tuo lavoro utilizzabile.`,
    look: `Leggi le tre segnalazioni e chiediti, per ognuna: il problema è un dato dell'utente finito dentro un comando, un software vecchio o un'impostazione sbagliata? Solo una delle tre è del primo tipo.`,
  },
  // ------------------------------------------------------------------ 07.5
  'ch07-m5|Il tuo ordine': {
    why: `In un test autorizzato si parte da ciò che l'utente normale può fare, con il proprio account. Prima di cercare problemi devi sapere com'è fatta una richiesta legittima: quali parametri usa, come identifica i dati, cosa restituisce.`,
    look: `Guarda l'indirizzo, non solo la pagina: come viene indicato quale ordine vuoi vedere? Un numero che cresce di uno a ogni ordine è facile da indovinare.`,
  },
  'ch07-m5|Un numero in più': {
    why: `È il controllo più importante di un'applicazione con account: un utente deve vedere **solo i propri dati**. Cambiare il numero nell'indirizzo è il modo più semplice per verificarlo. Il contratto autorizza una sola richiesta, perché si tratta di dati di persone vere: si dimostra il problema e ci si ferma.`,
    look: `Confronta il nome nella risposta con quello del tuo account di prova. Se è diverso, il server ti ha dato i dati di un altro cliente.`,
    red: [
      'Dati di altre persone raggiungibili cambiando un numero nell\'indirizzo.',
      'Nel log: lo stesso utente che chiede in fila tanti numeri di ordine consecutivi.',
    ],
  },
  'ch07-m5|Dagli un nome': {
    why: `La categoria giusta indirizza la correzione: qui il problema non è nel database né nella password, ma nel fatto che il server non controlla **a chi appartiene** la risorsa richiesta. È il problema più diffuso nelle applicazioni web, ed è in cima alla classifica OWASP.`,
    look: `Ripensa a cosa è mancato: l'autenticazione ha funzionato (il server sapeva chi eri), è mancato il controllo su cosa potevi vedere. Cerca la categoria che parla di controllo degli accessi.`,
  },
  'ch07-m5|Le intestazioni': {
    why: `Un linguaggio fuori supporto non riceve più correzioni di sicurezza: ogni vulnerabilità scoperta dopo la fine del supporto resta aperta per sempre. Il numero di versione nelle intestazioni dice a te, e a chiunque altro, se il sito poggia su fondamenta che nessuno ripara più.`,
    look: `Cerca la riga \`X-Powered-By:\`. Ti serve il numero di versione con i punti, dopo la barra. Poi chiediti quando è finito il supporto per quella versione.`,
    red: [
      'Versioni di linguaggi o server con il supporto terminato da anni.',
    ],
  },
  'ch07-m5|Il file dimenticato': {
    why: `Il server web esegue i file \`.php\` e manda al visitatore solo il risultato. Una copia con un'altra estensione invece la consegna così com'è, codice e password comprese. Le copie di backup lasciate nella cartella pubblica sono una delle fughe di credenziali più comuni.`,
    look: `Se il file esiste, vedi codice PHP in chiaro. Cerca le righe che configurano la connessione al database: nome utente, password, nome del database. Ti serve il nome utente.`,
    red: [
      'File `.bak`, `.old`, `.swp`, `~` raggiungibili dal sito.',
      'Credenziali del database leggibili da Internet: vanno cambiate subito, non solo nascoste.',
    ],
  },
  'ch07-m5|Il log racconta il resto': {
    why: `Una funzione che scarica pagine al posto dell'utente si può ingannare: se le chiedi un indirizzo interno, il server lo scarica per te da **dentro** la rete, dove tu non potresti arrivare. È l'attacco SSRF, e il bersaglio preferito è il servizio dei metadati del cloud, che può consegnare credenziali.`,
    look: `Leggi il valore dopo \`url=\` in ogni riga. Distingui i siti Internet normali dagli indirizzi che non dovrebbero mai comparire lì: \`localhost\`, indirizzi privati, e un indirizzo speciale che comincia con \`169.254.\`.`,
    red: [
      'Parametri `url=`, `link=`, `img=` che contengono `localhost`, `127.0.0.1`, indirizzi privati o `169.254.`.',
      'Lo stesso indirizzo esterno che prova più destinazioni interne una dopo l\'altra.',
    ],
  },
  'ch07-m5|Password di passaggio': {
    why: `Una password non deve mai finire in un log: chi può leggere i log (amministratori, fornitori, chiunque rubi il server) avrebbe le credenziali degli utenti. Se un modulo manda i dati con GET, nome e password diventano parte dell'indirizzo e vengono scritti ovunque passino.`,
    look: `Nelle righe del login guarda i parametri dopo il \`?\`: \`user=\` e \`pass=\`. Ti serve il valore di \`user=\` della riga in cui la password è visibile.`,
    red: [
      'Parametri `pass=`, `password=`, `token=` dentro gli indirizzi nei log.',
      'Pagine di login servite in HTTP e non in HTTPS.',
    ],
  },
};
