// Briefing del capitolo 05 · Scripting (variabili, script, cicli, attrezzi del testo).
import type { Brief } from '../../game/types';

export const BRIEFS_05: Record<string, Brief> = {
  // ------------------------------------------------------------------ 05.1
  'ch05-m1|Le variabili che esistono già': {
    why: `Gli script che userai per la sicurezza si appoggiano alle variabili d'ambiente: \`$HOME\` per sapere dove salvare i risultati, \`$USER\` per scrivere nel report chi ha fatto il controllo. In più, le variabili d'ambiente sono uno dei posti dove un attaccante nasconde le sue modifiche: saperle leggere è il primo passo per accorgersene.`,
    look: `Confronta il nome della variabile con il valore stampato al suo posto: il \`$NOME\` sparisce e compare il contenuto. Se un nome non esiste, echo stampa una riga vuota, senza errori: è una trappola tipica negli script.`,
    red: [
      'Variabili con nomi strani come `LD_PRELOAD`: possono far caricare una libreria dell\'attaccante a ogni programma.',
      'Una `HOME` o una `SHELL` diverse da quelle scritte in /etc/passwd per quell\'utente.',
    ],
  },
  'ch05-m1|Dove cerca i comandi': {
    why: `\`PATH\` decide **quale programma parte** quando scrivi un nome. Nel capitolo AM hai visto un falso \`ls\`: funziona solo se sta in una cartella che la shell guarda prima di quella vera. Leggere il PATH ti dice quali cartelle hanno la precedenza, e quindi dove un programma truccato verrebbe preso per buono.`,
    look: `Il valore è un'unica riga di cartelle separate da \`:\`. L'ordine conta: la shell le prova da sinistra a destra e si ferma alla prima che contiene il comando. Ti serve quella più a sinistra.`,
    red: [
      'Una cartella scrivibile da tutti nel PATH, come `/tmp` o `.` (la cartella attuale).',
      'Una cartella dentro la home di un utente messa prima delle cartelle di sistema.',
    ],
  },
  'ch05-m1|Crea una variabile': {
    why: `In un controllo di sicurezza lo stesso dato (un indirizzo, un file di log, una soglia) compare in tante righe. Se lo scrivi in una variabile lo cambi in un punto solo, e non rischi di controllare il dispositivo sbagliato perché hai dimenticato di correggere una riga su dieci.`,
    look: `Niente spazi attorno all'\`=\`: \`NOME = valore\` la shell lo legge come un comando chiamato NOME. Poi confronta l'output tra virgolette doppie e singole: in un caso vedi il valore, nell'altro il testo letterale con il dollaro.`,
  },
  'ch05-m1|Il risultato di un comando': {
    why: `Un numero stampato a schermo lo leggi tu; un numero **in una variabile** lo può usare lo script: confrontarlo con una soglia, scriverlo nel report, far scattare un allarme. È il mattone che trasforma il conteggio del capitolo 04 in un controllo automatico che gira anche quando non ci sei.`,
    look: `L'output deve essere una frase con il numero già dentro. Se vedi \`Tentativi falliti:\` senza niente dopo, il comando tra parentesi non ha trovato il file o la parola: controlla il percorso e le maiuscole.`,
    red: [
      'Lo stesso conteggio che cresce molto da un giorno all\'altro: è il motivo per cui conviene salvarlo e confrontarlo.',
    ],
  },
  'ch05-m1|Errori in silenzio': {
    why: `Quando cerchi file in tutto il sistema (un file sospetto, una copia di passwd, una chiave dimenticata) l'output vero affoga in centinaia di \`Permission denied\`. Separare gli errori dai risultati ti permette di vedere subito cosa hai trovato, e di passare a un altro comando solo i risultati.`,
    look: `Confronta le due esecuzioni: nella prima i risultati sono mescolati agli errori, nella seconda restano solo i percorsi trovati. Conta quante righe utili ci sono davvero.`,
    red: [
      'Un file con il nome di un file di sistema (passwd, shadow, sshd) in una cartella dove non dovrebbe stare, come /tmp o una home.',
    ],
  },
  // ------------------------------------------------------------------ 05.2
  'ch05-m2|Apri l\'editor': {
    why: `Uno script è una lista di comandi salvata in un file. La routine del mattino (contare i login falliti, controllare i processi, guardare lo spazio sul disco) la scrivi una volta e poi la esegui ogni giorno uguale, senza dimenticare pezzi e senza errori di battitura.`,
    look: `La prima riga \`#!/bin/bash\` dice al sistema con quale programma leggere il file. Le righe che cominciano con \`#\` sono commenti: non fanno niente, servono a chi legge lo script dopo di te.`,
  },
  'ch05-m2|Eseguilo': {
    why: `Prima di affidarti a uno script lo provi e guardi cosa fa. Uno strumento di controllo che sbaglia in silenzio è peggio di nessuno strumento: ti dà la falsa sicurezza che vada tutto bene.`,
    look: `Ogni riga dello script produce la sua parte di output, in ordine. Controlla che il nome utente e la data siano veri, e non il testo \`$USER\` scritto pari pari.`,
  },
  'ch05-m2|Rendilo eseguibile': {
    why: `Il permesso \`x\` decide quali file il sistema accetta di avviare come programmi. Per te serve a usare lo script come un comando; per chi difende è un controllo: un file eseguibile appena comparso in una cartella temporanea è uno dei segnali classici di un attaccante che ha scaricato i suoi attrezzi.`,
    look: `Il primo tentativo deve fallire con *Permission denied*. Dopo il chmod, \`ls -l\` mostra una \`x\` in più nei permessi e lo script parte.`,
    red: [
      'File eseguibili nuovi in /tmp, /dev/shm o nelle cartelle dei siti web.',
      'Script eseguibili con nomi che imitano programmi di sistema.',
    ],
  },
  'ch05-m2|Uno strumento vero': {
    why: `Con gli argomenti lo stesso script risponde a domande diverse: oggi i login riusciti, domani i falliti, la settimana dopo un altro log. È così che nasce la cassetta degli attrezzi di un analista: piccoli script che fanno una cosa sola e la fanno bene.`,
    look: `\`$1\` è il primo argomento (il file) e \`$2\` il secondo (la parola). Nella frase stampata devono comparire tutti e due, più il numero. Se il numero è zero, controlla di aver scritto la parola con la maiuscola giusta: grep distingue.`,
    red: [
      'Accessi riusciti da indirizzi che non conosci: è il primo conteggio da fare ogni mattina.',
    ],
  },
  'ch05-m2|Stesso strumento, altra domanda': {
    why: `I tentativi falliti sono il rumore di fondo di ogni server esposto, ma il loro **numero** dice molto: pochi sono normali errori di battitura, decine in poche ore sono qualcuno che prova password a raffica. Lo stesso strumento ti dà la risposta senza riscrivere niente.`,
    look: `Guarda il numero nella frase e confrontalo con quello dei login riusciti di prima. Tanti fallimenti e pochi successi raccontano un attacco a tentativi.`,
    red: [
      'Molti fallimenti seguiti da un successo: la password potrebbe essere stata indovinata.',
    ],
  },
  // ------------------------------------------------------------------ 05.3
  'ch05-m3|Il primo ciclo': {
    why: `In un'indagine i file da controllare sono tanti: un log per giorno, un log per servizio, una cartella per utente. Un ciclo fa lo stesso controllo su ognuno, senza saltarne nessuno. A mano, al trentesimo file, si sbaglia.`,
    look: `Per ogni file vedi un'intestazione \`==\` e il conteggio delle righe. Confronta le dimensioni tra loro: quale file ha più eventi?`,
    red: [
      'Un log molto più corto degli altri dello stesso tipo: potrebbe essere stato svuotato.',
    ],
  },
  'ch05-m3|Un utente alla volta': {
    why: `Sapere **quale account** è preso di mira dice cosa vuole l'attaccante. Account che esistono su ogni sistema indicano un attacco automatico che prova a caso; un account con il nome di una persona vera vuol dire che qualcuno ha raccolto informazioni su chi lavora lì.`,
    look: `Il ciclo stampa una riga per nome, con il conteggio accanto. Cerca il numero più alto. Ricorda che il conteggio prende tutte le righe con \`for NOME from\`, anche quelle degli accessi riusciti.`,
    red: [
      'Tentativi contro account amministrativi da indirizzi esterni.',
      'Tentativi contro un account il cui nome non è pubblico: segno di una ricognizione mirata.',
    ],
  },
  'ch05-m3|Una condizione': {
    why: `Uno script di controllo deve **decidere**: se il log esiste lo analizza, se manca lo segnala. Un log di sicurezza che sparisce è già di per sé un allarme, e uno script che non lo controlla darebbe "zero problemi" proprio quando qualcuno ha cancellato le prove.`,
    look: `Viene stampato un solo messaggio, quello del ramo scelto. Prova a cambiare il nome del file con uno che non esiste e guarda come cambia la risposta.`,
    red: [
      'Un file di log che non c\'è più, o che è stato sostituito da un file vuoto.',
    ],
  },
  'ch05-m3|Il guardiano': {
    why: `Questo è il controllo automatico che un SOC fa girare ogni pochi minuti: conta i login falliti, li confronta con una soglia e, se la superano, elenca gli indirizzi da cui arrivano. Chi è di turno non deve leggere tutto il log: lo script gli dice se c'è qualcosa da guardare e da dove cominciare.`,
    look: `Se il numero supera la soglia, sotto l'allarme compare un elenco di indirizzi, ognuno una volta sola. Sono i candidati da verificare: interni o esterni? Uno di loro compare anche tra gli accessi riusciti?`,
    red: [
      'Indirizzi esterni nell\'elenco, soprattutto se compaiono anche in una riga `Accepted`.',
      'Una soglia superata di molto in poco tempo.',
    ],
  },
  // ------------------------------------------------------------------ 05.4
  'ch05-m4|Solo gli IP': {
    why: `In un log web ogni riga è una richiesta, e il primo campo è chi l'ha fatta. Isolare quella colonna è il primo passo per rispondere alla domanda più importante di un'indagine: **chi** sta parlando con il server, e quanto.`,
    look: `Deve restare una colonna di indirizzi, uno per riga, senza il resto. Già scorrendola vedi se ci sono indirizzi della rete interna (\`192.168.\`) e indirizzi esterni.`,
  },
  'ch05-m4|La classifica': {
    why: `Un visitatore normale fa poche richieste; uno scanner o un bot ne fa a centinaia. Ordinare gli indirizzi per numero di richieste porta in cima chi fa **più rumore**, che è il primo da guardare quando si sospetta un attacco al sito.`,
    look: `Ogni riga ha un numero (le richieste) e un indirizzo, dal più attivo in giù. Confronta il primo con il totale delle righe del log: che parte del traffico occupa da solo?`,
    red: [
      'Un solo indirizzo esterno che fa più della metà delle richieste.',
      'Molte richieste in pochi secondi: nessuna persona clicca così in fretta.',
    ],
  },
  'ch05-m4|Pagine che non esistono': {
    why: `Il codice di risposta (nono campo) dice com'è andata la richiesta. Un visitatore normale trova le pagine che cerca; uno scanner **tira a indovinare** indirizzi di pannelli di amministrazione e copie dimenticate, e colleziona errori di pagina non trovata. Contarli misura quanto sta cercando a caso.`,
    look: `Il risultato è un numero. Confrontalo con il totale delle richieste: in un sito sano gli errori di questo tipo sono pochissimi.`,
    red: [
      'Molti errori di pagina non trovata dallo stesso indirizzo.',
      'Richieste a percorsi come `/admin`, `/backup.zip`, `/.env`, `/wp-login.php` su un sito che non li ha.',
      'Un errore seguito da un 200 sullo stesso tipo di percorso: lo scanner ha trovato qualcosa.',
    ],
  },
  'ch05-m4|Le persone vere': {
    why: `In /etc/passwd ci sono decine di account: quasi tutti sono di servizio, usati dai programmi. Le **persone** hanno di solito un UID da 1000 in su. Separarle è il cuore di un controllo degli accessi: ogni account umano deve corrispondere a qualcuno che lavora lì davvero.`,
    look: `Il terzo campo, separato da \`:\`, è l'UID. Conta quante righe passano il filtro e leggi i nomi: li riconosci tutti?`,
    red: [
      'Un account umano che nessuno sa spiegare.',
      'Un account con UID 0 oltre a root: ha tutti i poteri dell\'amministratore.',
      'Un account di servizio con una shell vera, come `/bin/bash`, invece di `nologin`.',
    ],
  },
  'ch05-m4|Anonimizza': {
    why: `I log contengono dati personali: gli indirizzi dei clienti lo sono, per il GDPR. Quando passi un log a chi non ne ha bisogno (uno sviluppatore, un fornitore) togli quello che non gli serve. Tieni invece intatto l'originale: è una prova, e potrebbe servirti per un'indagine.`,
    look: `Apri il file nuovo e controlla che al posto degli indirizzi interni ci sia la parola sostitutiva, mentre il resto della riga è uguale. Poi verifica che il file originale non sia cambiato.`,
  },
  'ch05-m4|Processi per utente': {
    why: `Ogni processo appartiene a un utente. Contarli per utente mostra chi sta facendo girare cosa: un account di servizio che di solito ha un processo e oggi ne ha venti, o un utente che non dovrebbe essere connesso, saltano subito all'occhio.`,
    look: `Ogni riga ha un numero e un nome. Leggi quello dell'amministratore e chiediti se quei processi sono tutti attesi su questo sistema.`,
    red: [
      'Processi di un utente che a quell\'ora non dovrebbe lavorare.',
      'Un account web (`www-data`) con processi come `bash` o `nc`: il sito potrebbe essere stato bucato.',
    ],
  },
  'ch05-m4|Salva e conta': {
    why: `In un'indagine non basta sapere quanti eventi ci sono: servono anche **le righe**, da allegare alla segnalazione come prova. Con \`tee\` ottieni tutte e due le cose in un colpo solo, senza rilanciare il filtro e rischiare di ottenere un risultato diverso.`,
    look: `A schermo deve comparire solo il numero; nel file le righe complete. Aprilo e controlla che contenga proprio le richieste con quel codice di errore.`,
  },
  'ch05-m4|Tanti file insieme': {
    why: `Un'indagine spesso riguarda log sparsi in più cartelle. Con \`xargs\` passi l'intero elenco trovato da \`find\` a un solo comando, e ottieni il quadro di tutto quello che hai a disposizione prima di cominciare ad analizzare.`,
    look: `wc stampa una riga per file e, in fondo, una riga con la parola \`total\`. È quella che ti serve.`,
  },
  'ch05-m4|La modifica di stanotte': {
    why: `Un attaccante che è entrato vuole poter tornare, e uno dei modi più comodi è cambiare la configurazione di un servizio. Confrontare la versione di oggi con una copia buona di ieri mostra **esattamente** cosa è cambiato, anche in un file di centinaia di righe.`,
    look: `diff segna con \`<\` le righe della prima versione e con \`>\` quelle della seconda. Ti serve la riga con \`>\`, scritta esattamente com'è, e chiediti cosa permette di fare.`,
    red: [
      'Accesso SSH diretto per l\'amministratore attivato all\'improvviso.',
      'Una porta SSH cambiata, o l\'accesso con password riattivato dove c\'erano solo le chiavi.',
      'Una chiave nuova in `authorized_keys` che nessuno ha aggiunto.',
    ],
  },
};
