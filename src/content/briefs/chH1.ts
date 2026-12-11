// Briefing del capitolo H1 · Il terminale di chi indaga (la copia del server della clinica).
import type { Brief } from '../../game/types';
import { chainBriefs } from './chain';

export const BRIEFS_H1: Record<string, Brief> = {
  ...chainBriefs('chH1-m6', { deep: 'referti', mid: 'clinica', top: 'archivio', root: 'ghostline', note: 'nota.txt', index: 'indice.txt' }),
  // ------------------------------------------------------------------ H1.1
  'chH1-m1|L\'autorizzazione': {
    why: `Ogni indagine parte da una domanda legale: **chi ti ha dato il permesso, e per fare cosa?** Senza autorizzazione scritta, aprire i file di un server è un reato (accesso abusivo a sistema informatico). Con l'autorizzazione, le stesse azioni diventano un lavoro, e le prove che trovi valgono anche davanti a un giudice.`,
    look: `Cerca tre cose nel testo: **chi firma** (deve essere chi ha davvero autorità su quel server, non un dipendente qualunque), il **perimetro** (cosa puoi toccare) e i **limiti** (cosa non puoi fare). Il nome da inviare è in fondo, dopo "Firmato".`,
    red: [
      'Un\'autorizzazione firmata da chi non è il proprietario del sistema: non vale.',
      'Un perimetro vago ("controllate un po\' tutto"): fatti mettere per iscritto cosa sì e cosa no, prima di cominciare.',
    ],
  },
  'chH1-m1|Il formato lungo': {
    why: `Prima di leggere un file si guarda **com'è fatto il posto**. \`ls\` da solo dice solo i nomi; \`ls -l\` dice chi possiede ogni file, chi lo può modificare e quando è stato toccato l'ultima volta. Sono le informazioni che fanno nascere i primi sospetti, prima ancora di aprire qualcosa.`,
    look: `Leggi ogni riga da sinistra: il primo carattere (\`d\` cartella, \`-\` file), i nove caratteri dei permessi, il proprietario, la dimensione, la **data di modifica**, il nome. Per ora basta riconoscere le colonne: nelle prossime missioni ognuna diventerà un indizio.`,
    red: [
      'Un file di sistema con una data di modifica che coincide con la notte dell\'attacco.',
      'Un file che appartiene a un utente che non dovrebbe esistere.',
      'Permessi che finiscono con `w` (scrivibile da tutti) su file importanti.',
    ],
  },
  'chH1-m1|Dove stanno i registri': {
    why: `I **log** (registri) sono la memoria del server: ogni accesso, ogni errore, ogni pagina richiesta lascia una riga con data e ora. Sono la prova principale per ricostruire un attacco, quindi la prima cosa è sapere **dove stanno**. Su Linux stanno quasi sempre in \`/var/log\`, qui in \`clinica/var/log\`.`,
    look: `Dopo \`cd\`, controlla con \`pwd\` di essere davvero dove volevi: se sbagli cartella, le ricerche successive danno risultati sbagliati senza avvisarti. Poi con \`ls\` guarda **quali registri ci sono**: ogni nome ti dice di quale servizio è la memoria.`,
    red: [
      'Una cartella dei log vuota, o con registri molto più corti del solito: chi attacca spesso li cancella per coprire le tracce.',
    ],
  },
  'chH1-m1|Il manuale': {
    why: `Nessuno ricorda tutte le opzioni di tutti i comandi, e in un'indagine non c'è sempre qualcuno a cui chiedere. Saper leggere \`man\` vuol dire essere autonomi. In questo caso cerchi l'opzione che ordina per **data**: ti servirà per mettere in cima i file modificati più di recente, cioè quelli che l'attaccante potrebbe aver toccato.`,
    look: `Nel manuale scorri con le frecce (o spazio) fino alle opzioni: ogni riga comincia con un trattino e una lettera. Cerca le parole *time* o *modification*. Esci con \`q\`.`,
  },

  // ------------------------------------------------------------------ H1.2
  'chH1-m2|Il registro degli abitanti': {
    why: `Dopo un'intrusione la prima domanda è: **chi può entrare in questo server?** La risposta sta in \`/etc/passwd\`, l'elenco di tutti gli utenti. Chi attacca spesso crea un utente nuovo per poter tornare: se conosci gli abitanti "normali", noti subito l'intruso.`,
    look: `Ogni riga è un utente, con i campi separati da \`:\`. Il **primo** campo è il nome, il **terzo** è l'**UID** (il numero che il sistema usa davvero per riconoscere l'utente), il **sesto** la cartella personale, il **settimo** la shell. Cerca la riga di \`ayumi\` e conta i campi fino al terzo.`,
    red: [
      'Un utente con UID 0 che non si chiama root: ha gli stessi poteri di root.',
      'Un utente "di servizio" (che dovrebbe avere `nologin`) con una shell vera come `/bin/bash`.',
      'Un nome che nessuno dell\'organizzazione riconosce.',
    ],
  },
  'chH1-m2|Solo i nomi': {
    why: `Su un server vero \`/etc/passwd\` ha decine di righe piene di campi. Per fare l'**appello** degli utenti ti servono solo i nomi: \`cut\` taglia via il resto, così l'elenco si legge in un'occhiata e l'intruso salta all'occhio.`,
    look: `Leggi la colonna di nomi e chiediti, per ognuno: è una persona della clinica? È un servizio di sistema (\`daemon\`, \`www-data\`, \`syslog\`)? Oppure non so cos'è? Quello che non sai spiegare è il prossimo filo da tirare.`,
    red: ['Un nome che non è né una persona nota né un servizio standard di Linux.'],
  },
  'chH1-m2|Un secondo re': {
    why: `Su Linux i poteri non dipendono dal nome, ma dall'**UID**: chi ha UID 0 è root, comunque si chiami. Un secondo utente con UID 0 è una **porta di servizio** con le chiavi di tutto. È uno dei primi controlli che fa chi risponde a un'intrusione.`,
    look: `Con i campi 1 e 3 vedi coppie \`nome:UID\`. Scorri la seconda colonna e conta quanti \`0\` ci sono. Per ognuno, chiediti se c'è una ragione legittima.`,
    red: [
      'Più di un utente con UID 0.',
      'Un account di un fornitore esterno con UID 0: chi conosce la sua password controlla il server.',
    ],
  },

  // ------------------------------------------------------------------ H1.3
  'chH1-m3|La configurazione del portale': {
    why: `I file di configurazione dei programmi contengono spesso **password e chiavi**. Se sono leggibili (o peggio modificabili) da tutti, chiunque entri nel server, anche con l'utente più debole, può prenderle. Per questo, prima di aprire il file, si guardano i suoi **permessi**.`,
    look: `Nella riga di \`config.ini\` leggi i nove caratteri dopo il primo: tre per il proprietario, tre per il gruppo, tre per **tutti gli altri**. Concentrati sull'ultimo gruppo: dice cosa può fare un utente qualsiasi del server.`,
    red: [
      'Un file con password leggibile da tutti (la `r` nell\'ultimo gruppo).',
      'Un file di configurazione scrivibile da tutti (la `w` nell\'ultimo gruppo): chiunque può cambiare il comportamento del programma.',
    ],
  },
  'chH1-m3|Uguale per tutti': {
    why: `Hai visto che \`config.ini\` lo può leggere chiunque. Ora devi sapere **cosa** ci può leggere chi entra. Collega quello che trovi con quello che sai già: c'è un account con UID 0 in \`/etc/passwd\`... la sua password è scritta qui?`,
    look: `Leggi le sezioni tra parentesi quadre e soprattutto i **commenti** (le righe con \`#\`): spesso chi installa un programma ci scrive cose che non direbbe mai in pubblico. Cerca la sezione \`[supporto]\`.`,
    red: [
      'Password scritte in chiaro in un file di configurazione.',
      'Una password "uguale su tutte le installazioni": se è nota in un posto, è nota ovunque.',
      'Password deboli come `mednet123` per l\'amministrazione.',
    ],
  },
  'chH1-m3|Le copie dimenticate': {
    why: `Correggere un file non basta se ne esiste una **copia vecchia** con gli stessi segreti. Chi attacca cerca proprio i file \`.bak\`, \`.old\`, \`~\`, perché spesso restano lì con permessi più larghi. \`find\` li trova in tutte le sottocartelle in un colpo.`,
    look: `Conta le righe che \`find\` stampa: ognuna è un file. Poi, per ognuno, chiediti: è innocuo (un vecchio turno) o contiene qualcosa di sensibile? Il percorso ti dà un indizio (\`backup\`, \`opt/mednet\`).`,
    red: [
      'Copie di file di configurazione con password, dimenticate in cartelle di backup.',
      'File `.old` o `.bak` leggibili da tutti nella cartella di un sito web: si scaricano dal browser.',
    ],
  },

  // ------------------------------------------------------------------ H1.4
  'chH1-m4|Quanto è lungo?': {
    why: `Prima di analizzare un registro ne misuri la **dimensione**, per tre motivi. Primo, sai se puoi leggerlo a occhio (20 righe) o se devi filtrarlo (200.000 righe). Secondo, hai un numero di riferimento: dopo ogni filtro sai quante righe hai tolto. Terzo, un registro **troppo corto** per il tempo che copre è sospetto: qualcuno potrebbe averlo ripulito.`,
    look: `\`wc -l\` stampa un numero e il nome del file: il numero è quante righe ci sono, cioè quanti eventi ha registrato il portale. Confrontalo con quanto ti aspetti: un portale di prenotazioni di una clinica, in un giorno, dovrebbe avere almeno qualche visita al mattino e al pomeriggio.`,
    red: [
      'Un registro con molte meno righe del solito, o con un buco di ore senza nessuna riga: possibile cancellazione.',
      'Un registro improvvisamente enorme: spesso è uno scanner o un attacco che ripete migliaia di richieste.',
    ],
  },
  'chH1-m4|Chi bussa più forte': {
    why: `In un registro web ogni riga è una richiesta, e il primo campo è l'**IP** di chi l'ha fatta. Contare le richieste per IP ti dice **chi è più attivo**. Un visitatore normale chiede poche pagine; uno **scanner** (un programma che prova decine di indirizzi nascosti per trovare punti deboli) ne chiede tantissime in pochi secondi. È il primo filtro di ogni analisi di log web.`,
    look: `Il risultato è una classifica: a sinistra il numero di richieste, a destra l'IP. Guarda il primo in classifica e poi torna nel registro a vedere **cosa** ha chiesto e **a che ora**. Gli IP che iniziano con \`10.\` sono interni alla clinica; gli altri vengono da fuori.`,
    red: [
      'Un solo IP esterno con molte più richieste di tutti gli altri.',
      'Tante richieste in pochi secondi, di notte, quando la clinica è chiusa.',
      'Richieste a pagine che non esistono (`/admin`, `/.env`, `/backup/`, `/phpmyadmin/`) con risposta 404: qualcuno sta tirando a indovinare.',
      'Fra tanti 404, qualche 200: la pagina che lo scanner ha trovato. È lì che guardare dopo.',
    ],
  },
  'chH1-m4|La porta di servizio': {
    why: `Il registro web ti ha detto **chi** ha cercato e **cosa** ha trovato. Ora devi scoprire se è **entrato** nel server. \`auth.log\` registra ogni tentativo di accesso: \`Failed\` per quelli falliti, \`Accepted\` per quelli riusciti. Filtrare \`Accepted\` ti dà l'elenco di chi è entrato davvero.`,
    look: `In ogni riga cerca tre cose: l'**utente** (dopo \`for\`), l'**IP** di provenienza (dopo \`from\`) e l'**ora**. Confronta l'IP con quello dello scanner che hai appena trovato: se coincide, chi cercava è anche entrato.`,
    red: [
      'Un accesso riuscito da un IP esterno che poco prima faceva scansioni.',
      'Un accesso riuscito di notte, con un account che nessuno usa di solito.',
      'Molti `Failed` seguiti da un `Accepted` dallo stesso IP: password indovinata.',
      'Pochi `Failed` a caso e poi un `Accepted` al primo colpo su un altro account: la password era già nota.',
    ],
  },
  'chH1-m4|L\'ultima riga': {
    why: `I registri si scrivono in ordine di tempo: le ultime righe sono gli eventi più recenti, cioè cosa è successo **dopo** l'ingresso. Qui cerchi il momento in cui è partito il ransomware: ti serve per chiudere la **timeline**, la sequenza dei fatti in ordine. Senza timeline non c'è un racconto che regga.`,
    look: `Nelle due righe cerca quella che non è un accesso: \`CRON\` è il servizio che avvia programmi in automatico. Guarda **quale programma** avvia e **da dove** (il percorso), poi prendi l'ora all'inizio della riga.`,
    red: [
      'Un programma avviato da `/tmp`, la cartella dove chiunque può scrivere: i programmi legittimi non stanno lì.',
      'Una cartella con il nome che comincia con un punto (`.k`): su Linux è nascosta a un `ls` normale.',
      'Un\'operazione automatica che parte pochi minuti dopo un accesso sospetto.',
    ],
  },

  // ------------------------------------------------------------------ H1.5
  'chH1-m5|Il colpevole': {
    why: `I log dicono cosa è successo; l'elenco dei **processi** dice cosa stava **girando** in quel momento. Il tecnico l'ha salvato prima di spegnere il server: è una fotografia. Trovare il **PID** (il numero del processo) del ransomware serve a chi interviene per fermarlo e ad analizzarlo, e conferma quello che hai trovato nei log.`,
    look: `Ogni riga è un processo: utente, PID, uso della CPU e della memoria, comando. Cerca il processo che **non ha l'aria di un servizio normale**: guarda il percorso del comando e la colonna \`%CPU\`.`,
    red: [
      'Un processo che usa quasi tutta la CPU: cifrare migliaia di file è un lavoro pesante.',
      'Un programma eseguito da `/tmp` o da una cartella nascosta.',
      'Un processo di root con un nome che non corrisponde a nessun servizio installato.',
    ],
  },
  'chH1-m5|La prima pagina': {
    why: `Quello che non scrivi lo dimentichi, e quello che non è scritto non si può raccontare a un giudice o a un giornalista. Il **quaderno d'indagine** si tiene mentre si lavora, non alla fine: ogni nota con l'ora, il dato e da dove viene.`,
    look: `Dopo aver scritto, rileggi il file con \`cat\`: la nota deve esserci, tutta. Attenzione alla differenza: \`>\` crea o **sovrascrive** il file, \`>>\` **aggiunge** in fondo. Per le note successive userai \`>>\`.`,
  },
  'chH1-m5|La prova accanto alla nota': {
    why: `Una nota dice "ho visto che...": la prova lo dimostra. Si lavora sempre su una **copia** della prova, mai sull'originale, così nessuno può dire che l'hai modificata. Tenere nota e prova nella stessa cartella rende il caso ordinato e verificabile.`,
    look: `Dopo \`cp\`, controlla con \`ls indagine\` che ci siano sia \`note.txt\` sia \`prova-config.ini\`. Se vuoi, confronta il contenuto della copia con l'originale: devono essere identici.`,
  },
  'chH1-m5|Le tracce che lasci': {
    why: `Anche chi indaga lascia tracce: il terminale ricorda i comandi. È utile (puoi ricostruire cosa hai fatto e allegarlo alla relazione) ed è un avvertimento: su un server compromesso, la **cronologia** dei comandi dell'attaccante è spesso una delle prove più preziose, e per questo lui cerca di cancellarla.`,
    look: `Scorri l'elenco numerato: è la storia della tua indagine, nell'ordine in cui l'hai fatta. Riconosci i passi del caso?`,
    red: [
      'Su un server compromesso: una cronologia vuota, o il file `.bash_history` collegato a `/dev/null`. Qualcuno non voleva lasciare tracce.',
    ],
  },
};
