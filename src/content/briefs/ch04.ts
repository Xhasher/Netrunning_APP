// Briefing del capitolo 04 · Primo turno al SOC (log, filtri, intrusione, contenimento).
import type { Brief } from '../../game/types';

export const BRIEFS_04: Record<string, Brief> = {
  // ------------------------------------------------------------------ 04.1
  'ch04-m1|Il messaggio di Mama': {
    why: `Un'indagine parte dai **sintomi** che ha notato chi usa il sistema: "è lento", "la ventola urla", "non si apre". Sono indizi preziosi, perché ti dicono cosa cercare e da quando. Prima di aprire i file tecnici, si leggono.`,
    look: `Annota i sintomi e **quando** sono cominciati, e guarda quali file ti ha lasciato Mama: ognuno è una fonte di prove diversa (accessi, processi).`,
  },
  'ch04-m1|Quanto è lungo?': {
    why: `Prima di analizzare un registro se ne misura la dimensione. Ti dice se puoi leggerlo tutto o se devi filtrarlo, e ti dà un numero di riferimento per controllare i filtri. In più, un registro **troppo corto** per il periodo che copre è sospetto: qualcuno potrebbe averlo ripulito.`,
    look: `\`wc -l\` stampa un numero e il nome del file: il numero è quante righe, cioè quanti eventi di accesso sono stati registrati. Per un piccolo server in una notte, sembrano tanti o pochi?`,
    red: [
      'Un registro con un buco di ore senza nessuna riga: possibile cancellazione.',
      'Un registro molto più lungo del solito: spesso è un attacco che ripete migliaia di tentativi.',
    ],
  },
  'ch04-m1|Inizio e fine': {
    why: `I registri si scrivono in ordine di tempo: le ultime righe sono gli eventi **più recenti**, cioè quelli più vicini a quando Mama ha notato il problema. Guardare la coda del registro è il modo più rapido per vedere cosa è successo per ultimo.`,
    look: `Per ogni riga leggi l'**ora**, la parola chiave (\`Failed\` = tentativo fallito, \`Accepted\` = accesso riuscito), l'**utente** dopo \`for\` e l'**indirizzo** dopo \`from\`. Cerca un accesso riuscito da un indirizzo che non comincia con \`192.168.\`.`,
    red: [
      'Un accesso riuscito da un indirizzo esterno, di notte.',
      'Un accesso riuscito subito dopo una serie di tentativi falliti dallo stesso indirizzo.',
    ],
  },
  'ch04-m1|A che ora?': {
    why: `L'ora è il filo che cuce insieme le prove. L'accesso riuscito è il **primo punto della timeline**: tutto quello che troverai dopo (processi strani, file modificati) andrà confrontato con quest'ora per capire se è collegato all'intrusione.`,
    look: `Nella riga con \`Accepted password\` dall'indirizzo esterno, l'ora è il terzo pezzo, nel formato ore:minuti:secondi. Ti servono solo ore e minuti.`,
  },
  'ch04-m1|Correggi l\'errore': {
    why: `Alcune opzioni vogliono un **valore** subito dopo. Se lo dimentichi, il comando prende la parola seguente come valore e dà un errore che sembra strano. Saperlo riconoscere ti fa risparmiare tempo quando lavori sui registri.`,
    look: `Leggi il messaggio: \`head\` dice di aver ricevuto un numero di righe non valido, e ti mostra cosa ha preso come numero. Cosa manca tra \`-n\` e il nome del file?`,
  },

  // ------------------------------------------------------------------ 04.2
  'ch04-m2|Filtrare': {
    why: `Un piccolo bar ha pochissimi accessi al giorno, quasi sempre riusciti. Tanti **tentativi falliti** in una notte vogliono dire che qualcuno sta provando password a ripetizione: un attacco a forza bruta. Contarli dà la misura del fenomeno e la prima prova da mettere nel report.`,
    look: `Il risultato è un numero solo: quante righe contengono "Failed password". Confrontalo con il totale delle righe del registro che hai misurato prima: che parte del registro è fatta di tentativi falliti?`,
    red: [
      'Decine di tentativi falliti in poco tempo: forza bruta.',
      'Tentativi su nomi utente che non esistono: un attacco automatico con una lista di nomi comuni.',
    ],
  },
  'ch04-m2|Chi è stato?': {
    why: `Sapere quanti tentativi ci sono stati non basta: devi sapere **da dove** arrivano. Se vengono tutti da un solo indirizzo, è un attacco mirato; se da tanti indirizzi con pochi tentativi ciascuno, è il "rumore di fondo" di Internet. La catena \`cut | sort | uniq -c\` conta i tentativi per indirizzo.`,
    look: `Il risultato ha due colonne: a sinistra **quante volte**, a destra **quale indirizzo**. Confronta i numeri: c'è un indirizzo che ha fatto molti più tentativi degli altri? Annota anche gli altri indirizzi e quando hanno agito.`,
    red: [
      'Un indirizzo con decine di tentativi in pochi minuti.',
      'Lo stesso indirizzo che compare poi in un accesso riuscito.',
    ],
  },
  'ch04-m2|Porta per porta': {
    why: `I **nomi utente** tentati raccontano chi c'è dietro. Se l'attaccante prova nomi che sul server non esistono, non conosce il server e usa una lista generica: attacco automatico. Se prova un nome che solo chi conosce il bar può sapere, ha raccolto informazioni prima.`,
    look: `Il numero ti dice quante volte l'attaccante ha provato un utente che non esiste. Poi guarda il registro: quali altri nomi ha provato? Ce n'è uno che non sta in nessuna lista generica?`,
    red: [
      'Tentativi su `root`, `admin`, `test`, `user`: lista automatica.',
      'Tentativi sul nome di una persona reale dell\'azienda: l\'attaccante ha fatto ricerche, per esempio sul sito o sui social.',
    ],
  },
  'ch04-m2|Sono entrati?': {
    why: `È la domanda che cambia tutto: un attacco **fallito** si annota, un attacco **riuscito** è un incidente da gestire subito. Filtrare gli accessi riusciti ti dice se l'attaccante è entrato e con quale account.`,
    look: `Per ogni riga con \`Accepted\` confronta tre cose: l'**utente**, l'**indirizzo** di provenienza (interno \`192.168.\` o esterno?) e il **metodo** (\`publickey\` è una chiave SSH, \`password\` una password). Quale riga corrisponde all'indirizzo dei tentativi falliti?`,
    red: [
      'Un accesso con password da un indirizzo esterno, subito dopo una raffica di tentativi falliti.',
      'Lo stesso utente che di solito entra con una chiave e questa volta entra con la password.',
    ],
  },
  'ch04-m2|Correggi l\'errore': {
    why: `Un risultato **zero** è il più pericoloso: sembra dire "non è successo niente", e invece può voler dire "ho cercato male". In un'analisi, uno zero inatteso si verifica sempre prima di scriverlo nel report.`,
    look: `Confronta il testo cercato con quello del registro, lettera per lettera, maiuscole comprese. Cerca nel manuale di \`grep\` l'opzione che ignora la differenza tra maiuscole e minuscole.`,
  },

  // ------------------------------------------------------------------ 04.3
  'ch04-m3|Perché è lento?': {
    why: `Il registro dice **come** è entrato l'attaccante; i processi dicono **cosa sta facendo** adesso. Il sintomo di Mama (server lento, ventola al massimo) fa pensare a un programma che consuma tutto il processore. Trovarlo e collegarlo all'accesso delle 03:17 chiude il cerchio.`,
    look: `Guarda quattro colonne per ogni processo: \`%CPU\` (quanto processore usa), \`USER\` (con quale utente gira), \`START\` (quando è partito) e \`COMMAND\` (da quale cartella e con quale nome). Il sospetto è quello che spicca su più colonne insieme.`,
    red: [
      'Un processo che usa quasi tutto il processore.',
      'Un programma lanciato da `/tmp` o da una cartella nascosta.',
      'Un nome che imita un processo del sistema (per esempio quelli del kernel) ma gira come utente normale.',
      'Un orario di partenza di pochi minuti dopo l\'accesso sospetto.',
      'Parole come *pool*, *stratum*, *xmr* nel comando: tipiche dei programmi che producono criptovalute.',
    ],
  },
  'ch04-m3|Prima le prove': {
    why: `Appena cominci a correggere, il sistema cambia: processi chiusi, file cancellati, registri che continuano a scriversi. Quello che hai visto stamattina potrebbe sparire. Per questo, **prima** di intervenire, si mette al sicuro una copia delle prove: serve per il report, per un'eventuale denuncia e per capire in seguito cosa è successo.`,
    look: `Dopo i due comandi, controlla con \`ls caso/prove\` che la copia del registro ci sia. Se \`cp\` dà errore, controlla di aver creato prima la cartella.`,
  },
  'ch04-m3|Chiudi la porta': {
    why: `Con le prove al sicuro si passa al **contenimento**: impedire all'attaccante di continuare. Il primo gesto è bloccare il suo indirizzo sul firewall. Non basta da solo (può cambiare indirizzo), ma ferma subito il traffico in corso.`,
    look: `Il firewall risponde con una riga che conferma la regola aggiunta. Se ti chiede la password, è \`sudo\` che verifica che tu possa agire da amministratore.`,
  },
  'ch04-m3|Verifica': {
    why: `Una regola di firewall scritta male, o non attiva, dà una falsa sicurezza: credi di aver chiuso la porta e invece è aperta. Ogni modifica di sicurezza si **verifica** subito dopo averla fatta.`,
    look: `Nell'elenco delle regole cerca quella che contiene l'indirizzo dell'attaccante e l'azione \`DENY\`. Controlla anche che il firewall risulti attivo (\`Status: active\`).`,
  },
  'ch04-m3|Correggi l\'errore': {
    why: `Le modifiche al firewall richiedono i poteri di amministratore. Il messaggio d'errore lo dice chiaramente. Riconoscerlo ti evita tentativi a vuoto, ma devi anche chiederti ogni volta se **devi** davvero agire da amministratore.`,
    look: `Leggi l'errore: dice che serve essere root. Quale prefisso hai usato al passo prima per eseguire un singolo comando con i pieni poteri?`,
  },
};
