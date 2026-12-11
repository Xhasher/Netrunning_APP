// Briefing del capitolo 03 · Linux in profondità (utenti, permessi, ricerca, processi).
import type { Brief } from '../../game/types';

export const BRIEFS_03: Record<string, Brief> = {
  // ------------------------------------------------------------------ 03.1
  'ch03-m1|La tua carta d\'identità': {
    why: `\`whoami\` ti dice solo il nome. Ma su Linux i poteri dipendono dal **numero** dell'utente (UID) e dai **gruppi** a cui appartiene: è il gruppo \`sudo\`, per esempio, che permette di diventare amministratore. Prima di lavorare su un sistema devi sapere esattamente che poteri hai.`,
    look: `Leggi le tre parti: \`uid=\` (il tuo numero e il nome), \`gid=\` (il gruppo principale) e \`groups=\` (tutti i gruppi). Controlla se tra i gruppi c'è \`sudo\` o \`wheel\`: vorrebbe dire che puoi diventare amministratore.`,
    red: [
      'Un utente normale nel gruppo `sudo` senza che nessuno sappia perché.',
      'Un utente con `uid=0` che non si chiama root.',
    ],
  },
  'ch03-m1|Il registro degli abitanti': {
    why: `Dopo un'intrusione, la prima domanda è: **chi può entrare in questo sistema?** L'elenco degli utenti sta in \`/etc/passwd\`. Chi attacca spesso crea un utente per poter tornare: se conosci gli abitanti normali, un nome nuovo salta all'occhio.`,
    look: `Ogni riga è un utente, con i campi separati da \`:\`. Il primo campo è il nome, il **terzo** è l'**UID**. Trova la riga di \`mama\` e conta i \`:\` fino al terzo campo.`,
    red: [
      'Un utente con UID 0 che non è root: ha tutti i poteri dell\'amministratore.',
      'Un utente di servizio con una shell vera (`/bin/bash`) invece di `nologin`.',
      'Un nome che nessuno ricorda di aver creato.',
    ],
  },
  'ch03-m1|Dove abita Mama': {
    why: `La cartella home di un utente è dove stanno i suoi file personali, la cronologia dei comandi e le chiavi di accesso. In un'indagine è uno dei primi posti dove guardare; in un audit, si controlla che nessun altro possa entrarci.`,
    look: `Nella stessa riga di \`mama\`, conta i campi separati da \`:\` fino al **sesto**. È un percorso che comincia con \`/\`.`,
    red: ['Un utente di servizio con la home in una cartella insolita, come `/tmp` o `/dev/shm`.'],
  },
  'ch03-m1|Solo i nomi': {
    why: `Su un server vero \`/etc/passwd\` ha decine di righe piene di campi. Per fare l'**appello** degli utenti ti servono solo i nomi: \`cut\` taglia via il resto e ti dà una colonna che si legge in un'occhiata.`,
    look: `Leggi la colonna e dividi i nomi in due gruppi: **persone** e **servizi di sistema** (nomi come \`daemon\`, \`www-data\`, \`syslog\`). Se un nome non entra in nessuno dei due, è il prossimo filo da tirare.`,
    red: ['Un nome che non è né una persona nota né un servizio standard.'],
  },
  'ch03-m1|La cassaforte': {
    why: `Le impronte (hash) delle password stanno in \`/etc/shadow\`, non in \`/etc/passwd\`. Se un utente normale potesse leggerle, potrebbe provare a risalire alle password sul proprio computer, con calma. Provi a leggerlo per verificare che la protezione funzioni.`,
    look: `Deve comparire un errore di permesso. Se invece vedessi il contenuto, con righe lunghe piene di caratteri dopo il nome utente, sarebbe un problema grave.`,
    red: ['`/etc/shadow` leggibile da utenti normali: vulnerabilità grave, in cima al report.'],
  },
  'ch03-m1|Correggi l\'errore': {
    why: `\`cut\` fa esattamente quello che gli chiedi, anche se è sbagliato, senza avvisarti. Saper riconoscere un risultato strano (una colonna che non c'entra) e correggere il numero del campo è un'abilità che userai ogni volta che leggi un registro.`,
    look: `Guarda una riga intera di \`/etc/passwd\` e conta i campi da sinistra, partendo da 1. In quale posizione sta il nome? E in quale la shell, che il collega ha ottenuto per sbaglio?`,
  },

  // ------------------------------------------------------------------ 03.2
  'ch03-m2|Il lavoro': {
    why: `Ogni lavoro comincia dalle **istruzioni del cliente**: dicono cosa controllare e perché. Leggerle prima evita di fare un lavoro diverso da quello chiesto, o di toccare cose che non dovevi.`,
    look: `Cerca cosa chiede Mama di preciso, su quale cartella e con quale scopo. Annota la parola chiave del lavoro: ti dice cosa cercherai nei passi successivi.`,
  },
  'ch03-m2|Ispezione': {
    why: `Un audit dei permessi comincia con un **colpo d'occhio** su tutti i file, compresi i nascosti. Il formato lungo mostra per ogni file chi può leggerlo, modificarlo ed eseguirlo: è lì che si vedono gli errori.`,
    look: `Concentrati sulla prima colonna di ogni riga (i permessi) e sul nome. Cerca le righe dove gli ultimi tre caratteri contengono \`w\` (scrittura per tutti) o dove ci sono \`rw\` per tutti su file che, dal nome, sembrano delicati.`,
    red: [
      'File con `rw-rw-rw-` (666) o `rwxrwxrwx` (777): chiunque può modificarli.',
      'Copie di configurazione (`.bak`, `.old`) con permessi più larghi dell\'originale.',
    ],
  },
  'ch03-m2|Trova il problema': {
    why: `Un file con una **password** che chiunque può leggere vuol dire che basta un qualunque accesso al server, anche con l'utente più debole, per prendersi quella password. È tra le vulnerabilità più comuni in assoluto, e una delle più facili da sfruttare.`,
    look: `Tra i file con permessi \`rw-rw-rw-\`, aprine il contenuto con \`cat\`. Cerca parole come *password*, *pass*, *pwd*, *secret*, *key*. Il file giusto ha sia i permessi larghi sia una password dentro.`,
    red: ['Password in chiaro in un file leggibile da tutti: va considerata compromessa e cambiata, oltre a correggere i permessi.'],
  },
  'ch03-m2|Chiudi la serratura': {
    why: `Trovato il problema, lo si corregge: il file deve essere accessibile solo al proprietario. I permessi si scrivono con tre cifre, una per proprietario, gruppo e altri, ognuna somma di lettura (4), scrittura (2) ed esecuzione (1).`,
    look: `\`chmod\` non stampa niente se riesce. Il controllo lo farai al passo dopo, con \`ls -l\`.`,
  },
  'ch03-m2|Fidarsi è bene': {
    why: `Un professionista non dice "fatto" finché non l'ha **visto**. Un errore di battitura in \`chmod\` può lasciare il file aperto, o chiuderlo anche al proprietario. Verificare dopo ogni modifica è parte del lavoro, non un'aggiunta.`,
    look: `Nella riga di \`config.bak\`, leggi i nove caratteri dopo il primo. Devono esserci lettura e scrittura solo nel primo gruppo di tre, e trattini in tutti gli altri.`,
  },
  'ch03-m2|Lo script pericoloso': {
    why: `Uno script eseguito **in automatico** da un utente potente (qui l'amministratore, ogni notte) e modificabile da chiunque è una scala per salire di privilegi: chi ci aggiunge una riga fa eseguire i propri comandi all'amministratore. È un classico della **privilege escalation**.`,
    look: `Dopo il comando, controlla con \`ls -l\` che la \`w\` sia rimasta solo nel primo gruppo di tre. La \`x\` (esecuzione) per gli altri può restare: eseguirlo non è il problema, modificarlo sì.`,
    red: [
      'Script eseguiti da `cron` come root e scrivibili da altri utenti.',
      'Righe aggiunte in fondo a uno script di backup che scaricano o avviano programmi.',
    ],
  },
  'ch03-m2|Correggi l\'errore': {
    why: `Sbagliare l'ordine delle cifre di \`chmod\` produce l'effetto opposto a quello voluto: il proprietario resta fuori e tutti gli altri entrano. È un errore facile e pericoloso, che va riconosciuto al volo.`,
    look: `Ricorda l'ordine fisso: proprietario, gruppo, altri. Il collega voleva lettura e scrittura (4+2) solo per il primo.`,
  },

  // ------------------------------------------------------------------ 03.3
  'ch03-m3|Cercare un file': {
    why: `I file dimenticati sono una miniera per chi attacca: **copie di backup**, vecchie configurazioni, esportazioni di database. Spesso contengono password e dati personali, e nessuno ricorda che esistono. \`find\` li cerca in tutte le sottocartelle, anche in quelle nascoste che \`ls\` non mostra.`,
    look: `Ogni riga stampata è un file trovato, con il percorso completo. Guarda **dove** stanno: una copia in una cartella nascosta (che comincia con un punto) è il tipo di file che un controllo frettoloso non vede.`,
    red: [
      'File `.bak`, `.old`, `.sql`, `.conf` in cartelle web o in cartelle nascoste.',
      'Copie di configurazione con permessi più larghi dell\'originale.',
    ],
  },
  'ch03-m3|Conta': {
    why: `In un audit ogni file trovato va controllato uno per uno: contarli ti dice quanto lavoro ti aspetta e ti permette di dire nel report, con precisione, quanti file dimenticati hai trovato.`,
    look: `Conta le righe che \`find\` ha stampato al passo prima. Se l'output è sparito, rilancia il comando con la freccia ↑.`,
  },
  'ch03-m3|Chi può entrare?': {
    why: `Non tutti gli utenti possono aprire un terminale: gli utenti di servizio hanno \`nologin\` come shell, proprio per non poter entrare. Quelli con una shell vera (\`/bin/bash\`) sono gli account da cui una persona, o un attaccante, può lavorare sul server: sono quelli da proteggere meglio e da controllare per primi. Contarli a mano su cento righe è lento e si sbaglia; la pipe lo fa al posto tuo.`,
    look: `Il comando è una catena: \`cat\` legge il file, \`grep bash\` tiene solo le righe con *bash*, \`wc -l\` le conta. Il risultato è un numero solo. Se vuoi vedere **quali** sono, togli \`| wc -l\` e leggi le righe.`,
    red: [
      'Più utenti con shell vera di quanti ne servano: ogni account con accesso è un bersaglio.',
      'Un utente di servizio (`www-data`, `mysql`, `backup`) con `/bin/bash`: di solito è un segno di manomissione.',
    ],
  },
  'ch03-m3|Cosa gira qui?': {
    why: `I file dicono cosa **c'è** su un sistema; i **processi** dicono cosa sta **facendo** adesso. Devi imparare com'è fatto un sistema sano, così da riconoscere al volo quello malato: un programma sconosciuto, un processo che consuma tutto, qualcosa lanciato da una cartella strana.`,
    look: `Per ogni riga guarda l'utente (\`USER\`), il numero del processo (\`PID\`), quanto processore usa (\`%CPU\`) e il comando (\`COMMAND\`). Cerca di riconoscere ogni processo: \`init\`, \`cron\`, \`sshd\`, \`rsyslogd\`, la tua shell.`,
    red: [
      'Un processo che usa quasi tutto il processore senza motivo (per esempio un miner di criptovalute).',
      'Programmi eseguiti da `/tmp`, `/dev/shm` o cartelle nascoste.',
      'Processi di root con nomi che imitano quelli di sistema ma con piccole differenze.',
    ],
  },
  'ch03-m3|Un processo solo': {
    why: `Su un server vero i processi sono centinaia: non si leggono tutti, si **filtrano**. Mettere \`ps\` in una pipe con \`grep\` ti dà solo le righe che ti interessano. Il **PID** ti serve per controllare o fermare quel processo.`,
    look: `Vedrai una o due righe: quella del servizio e, a volte, quella dello stesso \`grep\` che stai lanciando (contiene la parola che cerchi). Il PID è il numero nella seconda colonna della riga del servizio.`,
  },
  'ch03-m3|Correggi l\'errore': {
    why: `\`find\` vuole le cose in un ordine preciso: prima **dove** cercare, poi **cosa**. Riconoscere questo errore dal messaggio ti fa risparmiare tempo ogni volta che cerchi file in un audit.`,
    look: `Il messaggio dice che i percorsi vanno prima delle condizioni. Sposta il percorso nella posizione giusta, subito dopo \`find\`.`,
  },
};
