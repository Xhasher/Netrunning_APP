// Briefing del capitolo 01 · Jack-in (i primi comandi nel terminale).
import type { Brief } from '../../game/types';
import { chainBriefs } from './chain';

export const BRIEFS_01: Record<string, Brief> = {
  ...chainBriefs('ch01-m7', { deep: 'cassa', mid: 'scaffale', top: 'deposito', root: 'deposito', note: 'biglietto.txt', index: 'etichetta.txt' }),

  // ------------------------------------------------------------------ 01.1
  'ch01-m1|Chi sei?': {
    why: `Su un computer ogni azione è permessa o vietata in base a **chi sei** per la macchina. Prima di fare qualunque cosa si controlla con quale utente si sta lavorando. Chi lavora in sicurezza lo fa ogni volta che entra in un sistema, perché da quello dipende tutto ciò che potrà leggere e modificare.`,
    look: `Il deck risponde con una sola parola: il nome del tuo **utente**. Confrontalo con il prompt: è la parola prima della \`@\`.`,
  },
  'ch01-m1|Come si chiama il deck?': {
    why: `Chi lavora su molti computer (e in un'azienda possono essere centinaia) deve sapere **su quale** sta lavorando, prima di lanciare un comando. Un comando giusto sul computer sbagliato è un disastro. \`hostname\` lo chiede direttamente alla macchina, senza fidarsi di quello che si vede.`,
    look: `La risposta è il nome della macchina. Confrontalo con il prompt, dopo la \`@\`: se coincidono, prompt e macchina dicono la stessa cosa.`,
  },
  'ch01-m1|Sbagliare è normale': {
    why: `Sbagliare un comando succede a tutti, sempre. Conta sapere **leggere l'errore**. Qui sbagli apposta, in modo sicuro, per vedere il messaggio più comune di tutti e imparare a riconoscerlo: la prossima volta capirai subito cosa è successo.`,
    look: `Leggi il messaggio parola per parola: il deck ti ripete la parola che non ha capito e ti dice che non esiste un comando con quel nome. Nota la differenza di maiuscole rispetto a \`whoami\`.`,
  },
  'ch01-m1|Chiedere aiuto': {
    why: `Nessuno ricorda tutti i comandi. Chi lavora bene sa **dove guardare** quando non ricorda. \`help\` ti dà l'elenco dei comandi di questo deck, ognuno con una riga di spiegazione: è il punto di partenza quando non sai da dove cominciare.`,
    look: `Scorri l'elenco senza preoccuparti di capirlo tutto. Cerca i due comandi del gioco, \`hint\` e \`flag\`, e leggi a cosa servono: li userai molto.`,
  },

  // ------------------------------------------------------------------ 01.2
  'ch01-m2|Dove mi trovo?': {
    why: `Ogni comando lavora nella **cartella in cui ti trovi**. Se non sai qual è, rischi di leggere, modificare o cancellare il file sbagliato. \`pwd\` ti dice il percorso esatto: è il primo comando da dare quando non sei sicuro.`,
    look: `La risposta è un **percorso** che comincia con \`/\`. Leggilo da sinistra a destra: ogni \`/\` vuol dire "entra in". L'ultimo pezzo è la cartella in cui sei adesso.`,
  },
  'ch01-m2|Cosa c\'è qui?': {
    why: `Sapere dove sei non basta: devi sapere **cosa c'è intorno**. \`ls\` elenca file e cartelle del posto in cui ti trovi. È il comando che userai più di tutti, perché prima di toccare qualcosa si guarda sempre.`,
    look: `Distingui le **cartelle** (finiscono con \`/\`, di solito in blu) dai **file**. Cerca le due cartelle che ti servono stanotte: hanno nomi che parlano di missioni e di laboratorio.`,
  },
  'ch01-m2|Entrare in una cartella': {
    why: `Per lavorare sui file di una cartella è comodo **entrarci**: da lì i comandi usano nomi brevi invece di percorsi lunghi. \`cd\` ti sposta, come aprire una porta ed entrare nella stanza.`,
    look: `Guarda il **prompt**: dopo \`cd\` deve mostrare la nuova cartella. \`cd\` non stampa niente quando funziona: se vedi un messaggio, è un errore da leggere.`,
  },
  'ch01-m2|Tornare indietro': {
    why: `Entrare è facile; tornare indietro senza perdersi è altrettanto importante. \`..\` indica sempre la cartella che contiene quella in cui sei, in qualunque punto del sistema: è la tua via d'uscita.`,
    look: `Il prompt deve tornare a mostrare \`~\`, la tua home. Se mostra altro, controlla lo spazio tra \`cd\` e \`..\`.`,
  },
  'ch01-m2|Visita di sistema': {
    why: `Fuori dalla tua home ci sono le cartelle del sistema. In \`/etc\` stanno le **impostazioni** di tutto il computer: utenti, servizi, rete. Chi difende un sistema e chi lo attacca guardano qui per primi, quindi devi saperci arrivare. Il percorso comincia con \`/\`: è **assoluto**, funziona da qualunque punto.`,
    look: `Nel prompt non vedrai più \`~\` ma \`/etc\`. Nell'elenco cerca nomi che ti dicono qualcosa: \`passwd\` (gli utenti), \`hosts\`, \`ssh\`.`,
    red: ['Su un server vero: file in `/etc` modificati di recente senza che nessuno sappia perché. Le impostazioni non cambiano da sole.'],
  },
  'ch01-m2|Vietato l\'ingresso': {
    why: `I **permessi** sono la prima difesa di ogni sistema: decidono chi può entrare dove. Provi a entrare nella cartella dell'amministratore per vedere cosa succede quando un permesso ti blocca, e per imparare a riconoscere il messaggio.`,
    look: `Leggi l'errore: dice che la cartella esiste, ma che **tu** non hai il permesso. È diverso da "non esiste": sono due messaggi da non confondere.`,
    red: [
      'Su un server vero: se un utente normale riesce a entrare in `/root`, i permessi sono sbagliati. È una porta aperta.',
      'Molti "Permission denied" di fila nei registri: qualcuno sta provando a entrare dove non dovrebbe.',
    ],
  },
  'ch01-m2|Casa dolce casa': {
    why: `Quando ti perdi, o hai finito un lavoro altrove, devi saper tornare alla base con un comando solo. La home è il tuo punto di partenza: le missioni ripartono da lì.`,
    look: `Il prompt deve mostrare di nuovo \`~\`. Se vuoi conferma, \`pwd\` ti dà il percorso completo della home.`,
  },
  'ch01-m2|Correggi l\'errore': {
    why: `Saper correggere un comando è importante quanto saperlo scrivere. Qui l'errore è il più comune in assoluto all'inizio: devi capire dal messaggio che cosa il terminale ha "letto" al posto di quello che volevi.`,
    look: `Il messaggio ripete la parola che bash non ha capito: \`cd/etc\`, tutta attaccata. Quando un comando sembra "non esistere", controlla per prima cosa gli **spazi**.`,
  },

  // ------------------------------------------------------------------ 01.3
  'ch01-m3|Leggere un file': {
    why: `I file di testo sono ovunque: messaggi, note, istruzioni, registri di sistema. Leggerli senza modificarli è il gesto base di chi indaga. \`cat\` mostra tutto il contenuto, e con un percorso puoi leggere un file in un'altra cartella senza entrarci.`,
    look: `Leggi il messaggio fino in fondo: contiene un indizio su cosa cercare dopo. Negli indizi, come nei registri, le informazioni utili stanno spesso nelle ultime righe.`,
  },
  'ch01-m3|Opzioni': {
    why: `Un file il cui nome comincia con un punto è **nascosto**: \`ls\` normale non lo mostra. Non è una protezione, è solo una comodità. Chi entra in un sistema senza permesso però lo usa per nascondere i propri file, e chi indaga deve guardare sempre anche lì.`,
    look: `Confronta questo elenco con quello di prima: le voci in più cominciano con un punto. \`.\` e \`..\` ci sono sempre; cerca un nome vero.`,
    red: ['Su un server: file o cartelle nascoste in posti dove nessuno le ha create, come `/tmp/.x`. È un classico nascondiglio.'],
  },
  'ch01-m3|La prima flag': {
    why: `Hai trovato il file nascosto: adesso devi leggerlo per verificare cosa contiene. Nel gioco la prova è una **flag**; nel lavoro vero sarebbe un file lasciato da un intruso, una password dimenticata o un programma che non dovrebbe esserci.`,
    look: `Il nome del file comincia con un punto, e il punto fa parte del nome: scrivilo intero. Dentro, cerca il testo nella forma \`NC{...}\` e copialo esattamente, parentesi comprese.`,
  },
  'ch01-m3|Correggi l\'errore': {
    why: `Su Linux maiuscole e minuscole contano nei nomi dei file. Un nome sbagliato di una sola lettera dà "file non trovato" anche se il file c'è. Riconoscere questo errore ti fa risparmiare molto tempo.`,
    look: `Confronta lettera per lettera il nome nel comando con quello che hai visto in \`ls\`. Il messaggio dice *No such file*: per Linux quel nome esatto non esiste.`,
  },

  // ------------------------------------------------------------------ 01.4
  'ch01-m4|Apri il manuale': {
    why: `Ogni comando ha molte opzioni e nessuno le ricorda tutte. Il manuale (\`man\`) è dentro il computer ed è sempre disponibile, anche senza internet. Imparare a leggerlo ti rende autonomo: è la differenza tra chi chiede ogni volta e chi trova da sé.`,
    look: `Scorri con le frecce o con lo spazio fino alla parte delle opzioni: ogni voce comincia con un trattino e una lettera. Cerca la \`-l\` e leggi cosa fa. Esci con \`q\`.`,
  },
  'ch01-m4|Il formato lungo': {
    why: `\`ls\` da solo dà solo i nomi. \`ls -l\` aggiunge chi possiede ogni file, chi può leggerlo o modificarlo, quanto è grande e **quando è stato modificato**. In un'indagine sono le informazioni che fanno nascere i primi sospetti, prima ancora di aprire qualcosa.`,
    look: `Per ora riconosci le colonne di ogni riga: i dieci caratteri iniziali (tipo e permessi), il proprietario, il gruppo, la dimensione, la data e il nome. Le imparerai a leggere una per una.`,
    red: ['Su un server: un file di sistema modificato nella notte di un attacco, o che appartiene a un utente sconosciuto.'],
  },
  'ch01-m4|L\'eco': {
    why: `\`echo\` sembra inutile, ma è il mattone di molte cose: scrivere testo nei file, mostrare il valore di una variabile, stampare messaggi dagli script. Lo provi qui da solo per capire come funzionano le virgolette.`,
    look: `Il deck deve ripetere la frase esattamente, senza le virgolette. Le virgolette dicono al terminale "questo è un pezzo unico, spazi compresi".`,
  },
  'ch01-m4|Le tracce che lasci': {
    why: `Il terminale ricorda i comandi che scrivi. Per te è comodo (ritrovi un comando usato prima). In un'indagine è oro: la **cronologia** di chi è entrato in un sistema mostra cosa ha fatto, comando per comando. Per questo chi attacca prova a cancellarla.`,
    look: `Scorri l'elenco numerato: sono i comandi di stanotte, in ordine, errori compresi. Riconosci il primo che hai scritto?`,
    red: [
      'Su un server compromesso: una cronologia vuota o cancellata di recente. Qualcuno non voleva lasciare tracce.',
      'Password scritte dentro un comando: restano nella cronologia per chiunque la legga.',
    ],
  },
  'ch01-m4|Fare pulizia': {
    why: `Uno schermo pieno rende difficile leggere l'output del comando successivo. \`clear\` pulisce lo schermo; capire che cancella **solo lo schermo**, e non la cronologia né i file, evita di credere di aver "cancellato le tracce".`,
    look: `Lo schermo deve diventare vuoto, con il prompt in alto. Se scrivi di nuovo \`history\`, i comandi ci sono ancora tutti.`,
  },
  'ch01-m4|Correggi l\'errore': {
    why: `Molti comandi hanno bisogno di sapere **su cosa** lavorare: senza argomento non sanno cosa fare. Il messaggio d'errore di solito lo dice chiaramente. Imparare a leggerlo ti evita di bloccarti.`,
    look: `Leggi la domanda che fa il terminale: chiede quale pagina vuoi. Il nome della pagina è il nome del comando di cui vuoi il manuale.`,
  },

  // ------------------------------------------------------------------ 01.6
  'ch01-m6|Una cartella nuova': {
    why: `Ogni lavoro ha bisogno di un posto ordinato per i propri appunti e le proprie prove. Tenere tutto in una cartella dedicata evita di mescolare i file del caso con quelli del sistema, e rende facile ritrovarli o consegnarli.`,
    look: `\`mkdir\` non stampa niente se funziona. Controlla con \`ls\`: la nuova cartella deve comparire con la barra finale.`,
  },
  'ch01-m6|Il tuo primo file': {
    why: `Scrivere appunti mentre lavori è un'abitudine da professionisti: quello che non è scritto si dimentica, e non si può mostrare a nessuno. Con \`echo\` e la redirezione scrivi nel file senza aprire un editor. Devi capire bene la differenza tra \`>\` e \`>>\`, perché sbagliarla cancella il lavoro.`,
    look: `I due \`echo\` non stampano niente: il testo è andato nel file. Leggi il file con \`cat\`: devono esserci **due** righe. Se ce n'è una sola, hai usato \`>\` anche la seconda volta.`,
  },
  'ch01-m6|Copia di sicurezza': {
    why: `Prima di modificare un file importante se ne fa una **copia**: se qualcosa va storto, si torna indietro. È una regola che vale per una nota come per la configurazione di un server di produzione.`,
    look: `Con \`ls appunti\` devi vedere due file con nomi diversi. Con \`cat\` puoi controllare che il contenuto sia identico.`,
    red: ['Copie `.bak` dimenticate su un server, soprattutto in cartelle web: spesso contengono password e chiunque le può scaricare.'],
  },
  'ch01-m6|Rinominare': {
    why: `Un nome chiaro fa capire cosa c'è in un file senza aprirlo. In un'indagine i nomi dei file sono parte dell'ordine del lavoro. Su Linux rinominare vuol dire **spostare** con un nome nuovo.`,
    look: `Con \`ls\` controlla che il vecchio nome non ci sia più e che ci sia quello nuovo. Con \`mv\`, a differenza di \`cp\`, l'originale non resta.`,
  },
  'ch01-m6|Pulizia': {
    why: `Togliere i file che non servono tiene ordinato il lavoro. Ma \`rm\` non chiede conferma e non ha cestino: quello che cancelli è perso. Per questo si guarda **prima** con \`ls\` cosa si sta per cancellare, sempre.`,
    look: `Prima del comando, con \`ls\`, controlla che il file esista e che il nome sia quello giusto. Dopo, con un altro \`ls\`, verifica che sia sparito solo lui.`,
    red: ['Su un server: registri (log) cancellati o accorciati. Chi entra senza permesso li cancella per non lasciare tracce.'],
  },
  'ch01-m6|Il quadro d\'insieme': {
    why: `\`ls\` mostra un livello alla volta; \`tree\` disegna tutto l'albero delle cartelle in un colpo. È il modo più veloce per controllare che il lavoro sia ordinato, o per capire com'è fatta una cartella che non conosci.`,
    look: `Nel disegno ogni rientro è un livello più in profondità. Controlla che ci siano la cartella degli appunti con i suoi file e il file rinominato, e che il vecchio registro sia sparito.`,
  },
  'ch01-m6|Correggi l\'errore': {
    why: `\`mkdir\` crea una cartella alla volta: se una cartella intermedia del percorso non esiste, fallisce. Negli script e nella preparazione di un caso capita spesso di dover creare un percorso intero: serve l'opzione giusta.`,
    look: `Il messaggio dice *No such file or directory*: manca una cartella **prima** di quella che vuoi creare. Cerca nel manuale di \`mkdir\` l'opzione che crea anche le cartelle "genitori".`,
  },

  // ------------------------------------------------------------------ 01.5
  'ch01-m5|Il codice di Rook': {
    why: `È il primo lavoro senza istruzioni passo per passo: devi usare da solo tutto quello che hai imparato. Nel lavoro vero nessuno ti dice dove sta la prova: la trovi con un **metodo**, cartella per cartella, leggendo prima le istruzioni del cliente.`,
    look: `Comincia leggendo il brief nella cartella del contratto. Poi in ogni cartella fai sempre le stesse cose: \`ls -a\` per vedere tutto (anche i nascosti), \`cat\` sui file per leggere gli indizi, \`cd\` dove gli indizi ti mandano.`,
  },
};
