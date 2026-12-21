// Briefing del capitolo W1 · Il banco del tecnico (edizioni di Windows, console, prompt dei
// comandi, la scheda del PC, processi bloccati e programmi all'avvio).
import type { Brief } from '../../game/types';

export const BRIEFS_W1: Record<string, Brief> = {
  // ------------------------------------------------------------------ W1.1
  'chW1-m1|La finestra delle informazioni': {
    why: `Ogni ticket comincia sapendo **su cosa** lavori. Le guide che trovi in rete, gli strumenti e perfino i menu cambiano da un'edizione all'altra e da una versione all'altra di Windows. Partire senza saperlo vuol dire seguire istruzioni che sul PC del cliente non esistono.`,
    look: `La finestra ha tre informazioni: l'edizione nella prima riga, la versione con la build tra parentesi, e a chi è concessa la licenza. Annotale tutte e tre: vanno nel ticket.`,
    red: [
      'Una licenza intestata a un nome che non c\'entra con il cliente: il PC potrebbe essere di qualcun altro, o avere una licenza non regolare.',
    ],
  },
  'chW1-m1|L\'edizione': {
    why: `L'edizione decide quali strumenti hai a disposizione. Le edizioni per la casa non entrano in un dominio aziendale e non hanno alcune console di amministrazione. Se lo sai prima, non perdi mezz'ora a cercare un menu che su quel PC non c'è.`,
    look: `Leggi la prima riga della finestra che hai aperto: dopo "Windows 11" c'è il nome dell'edizione. Una sola parola.`,
  },
  'chW1-m1|La cassetta degli attrezzi': {
    why: `Gestione computer raccoglie in una finestra sola gli strumenti che userai ogni giorno: eventi, utenti, dispositivi, dischi, servizi. Se ricordi un solo nome di console, ricorda questo: da lì arrivi a tutte le altre, anche quando non ti viene in mente il nome giusto.`,
    look: `Guarda l'elenco a sinistra: le voci sotto "Utilità di sistema" e sotto "Archiviazione". Prova a ricordare, per ognuna, a cosa serve secondo la lezione.`,
  },
  'chW1-m1|Gli account del PC': {
    why: `Sapere quali account esistono su un PC è il primo passo per capire chi ci lavora e chi potrebbe entrarci. Gli account predefiniti, se attivi, sono porte che nessuno controlla. In un ticket di sicurezza è una delle prime cose da guardare.`,
    look: `Per ogni account guarda il simbolo all'inizio della riga: la freccia in giù vuol dire disattivato. Quali sono attivi? Quale usi tu?`,
    red: [
      'L\'account Guest attivo su un PC di lavoro.',
      'Account con nomi che nessuno in ufficio riconosce.',
    ],
  },
  // ------------------------------------------------------------------ W1.2
  'chW1-m2|Cosa c\'è qui': {
    why: `Prima di cercare un file bisogna sapere dove si è e cosa c'è intorno. La cartella personale dell'utente è il punto di partenza: quasi tutto quello che una persona salva finisce lì, nei Documenti, sul Desktop o nei Download.`,
    look: `Le righe con <DIR> sono cartelle, le altre sono file con la loro dimensione. In fondo leggi quanti file e cartelle ci sono, e quanto spazio resta sul disco.`,
    red: [
      'Pochissimi byte disponibili: un disco quasi pieno rallenta tutto e fa fallire i salvataggi.',
    ],
  },
  'chW1-m2|Nei Documenti': {
    why: `Un contratto o una fattura si salvano quasi sempre nei Documenti: è la cartella che Word e gli altri programmi propongono di serie. Entrarci ti avvicina al file e ti permette di usare percorsi corti nei comandi successivi.`,
    look: `Dopo il comando guarda il prompt: deve finire con il nome della cartella in cui sei entrato. Se Windows risponde che non trova il percorso, controlla il nome: sul disco è in inglese.`,
  },
  'chW1-m2|L\'albero': {
    why: `Aprire una cartella alla volta funziona con tre cartelle, non con trenta. L'albero ti fa vedere tutto in una schermata: cartelle, sottocartelle e file. È il modo più rapido per ritrovare un file "salvato da qualche parte".`,
    look: `Segui i rami: ogni livello di rientro è una cartella dentro l'altra. Cerca un nome che parli di affitto o di contratto, e annota in quale cartella si trova.`,
  },
  'chW1-m2|Il contratto': {
    why: `La cliente non vuole solo il file: vuole sapere entro quando deve agire. Leggerlo ti conferma che è il file giusto, e ti permette di risponderle subito. Si legge solo il file che serve, non quelli intorno.`,
    look: `Cerca la riga della scadenza nel testo che compare. Se Windows dice che non trova il file, guarda bene il nome: contiene uno spazio.`,
  },
  'chW1-m2|Sul Desktop': {
    why: `La cliente vuole il file a portata di mano senza perdere l'ordine delle sue cartelle. Copiare invece di spostare è la scelta prudente: se sbagli qualcosa, l'originale è ancora dove era. Domani lo ritrova sia sul Desktop sia nella cartella di sempre.`,
    look: `Windows conferma con il numero di file copiati. Per esserne sicuro, elenca il contenuto del Desktop e controlla che il file ci sia con la stessa dimensione.`,
  },
  // ------------------------------------------------------------------ W1.3
  'chW1-m3|Chi sei': {
    why: `Il ticket deve dire con quale account hai lavorato. Se poi qualcosa si rompe, si sa chi ha fatto cosa. Inoltre la forma della risposta ti dice se l'account è locale o di un dominio aziendale: due mondi con regole diverse.`,
    look: `La risposta ha due parti separate dalla barra rovesciata: prima il computer o il dominio, poi il nome dell'utente.`,
  },
  'chW1-m3|Windows 10 o 11?': {
    why: `Le due famiglie si somigliano, ma hanno menu, requisiti e date di fine supporto diverse. Siccome anche Windows 11 si presenta come "10.0", serve saper leggere la build. Da questa risposta dipende un consiglio importante da dare al cliente.`,
    look: `Guarda il terzo numero della versione, quello dopo 10.0: la lezione ti ha detto quale valore corrisponde a quale famiglia.`,
  },
  'chW1-m3|La memoria': {
    why: `Lentezza e memoria vanno insieme: quando la memoria libera finisce, Windows usa il disco al suo posto e tutto rallenta. La scheda completa ti dice quanta ce n'è, quanta è libera e da quanto tempo il PC è acceso: tre indizi in un comando.`,
    look: `Trova le due righe sulla memoria fisica, totale e disponibile, e la riga "Tempo di avvio sistema". Confronta la memoria libera con quella totale.`,
    red: [
      'Memoria disponibile sotto il 10-15% del totale con pochi programmi aperti.',
      'Un ultimo avvio di settimane fa.',
    ],
  },
  'chW1-m3|L\'indirizzo': {
    why: `L'indirizzo serve a ritrovare il PC sulla rete, per esempio per ricollegarti dopo il riavvio. Va anche nel ticket: se domani il cliente chiama per la rete, il collega sa già com'era configurato il PC oggi.`,
    look: `Cerca la riga "Indirizzo IPv4" della scheda collegata. Le righe sotto, maschera e gateway, servono più avanti nel corso.`,
    red: [
      'Un indirizzo che comincia con 169.254: il PC non ha ricevuto un indirizzo dalla rete.',
    ],
  },
  'chW1-m3|Riavvio vero': {
    why: `Un PC acceso da settimane ha la memoria piena di avanzi di programmi che non la restituiscono. Il riavvio la svuota e ricarica tutto da capo. È il rimedio più semplice ed è anche una prova: se dopo il riavvio va bene, il problema era l'accumulo.`,
    look: `Dopo il riavvio rilancia la scheda del PC: il tempo di avvio deve essere cambiato e la memoria libera deve essere molto più alta di prima.`,
  },
  // ------------------------------------------------------------------ W1.4
  'chW1-m4|Chi si mangia la CPU': {
    why: `"Il computer è lento" quasi sempre vuol dire "un programma sta usando tutto il processore". Trovarlo è il primo passo: finché non sai chi è, ogni rimedio è un tentativo alla cieca. Gestione attività lo mette in cima alla lista.`,
    look: `Guarda la colonna CPU della scheda Processi: il primo processo è quello che ne usa di più in questo momento. Confronta il suo valore con quello di tutti gli altri.`,
    red: [
      'Un processo fermo sopra il 90% di CPU per minuti.',
      'Un processo con un nome che non conosci e un editore sconosciuto in cima alla lista.',
    ],
  },
  'chW1-m4|Il numero': {
    why: `Per chiudere solo il processo giusto serve il suo numero. Il nome non basta: più processi possono chiamarsi allo stesso modo, e chiuderli tutti può fermare anche quello che serve. In assistenza remota, inoltre, la riga di comando arriva quando le finestre non rispondono.`,
    look: `Nella tabella cerca la riga con il nome del processo bloccato: il numero nella seconda colonna è il suo PID.`,
  },
  'chW1-m4|Chiudilo': {
    why: `Un processo bloccato trascina con sé tutto il PC: finché non lo chiudi, la cassa resta lenta. Provare prima la chiusura gentile ti insegna a riconoscere un programma che non risponde. La chiusura forzata è l'ultima risorsa, e si usa sapendo cosa si perde.`,
    look: `Leggi la risposta di Windows al primo tentativo: dice perché non è riuscito? Poi controlla il messaggio di riuscita, con il nome e il numero del processo chiuso.`,
    red: [
      '"Accesso negato" su un processo: potrebbe essere un processo di sistema, che non va chiuso.',
    ],
  },
  'chW1-m4|L\'intruso all\'avvio': {
    why: `I programmi che partono da soli rallentano l'accensione e occupano memoria tutto il giorno. Su un PC di lavoro deve partire solo quello che serve al lavoro e alla sicurezza. È anche il posto dove a volte si nasconde un programma malevolo.`,
    look: `Nella scheda Avvio guarda le colonne Stato e Impatto. Tra i programmi abilitati, cerca quello con l'impatto più alto e chiediti: serve a una cassa di un bar?`,
    red: [
      'Programmi all\'avvio con un editore sconosciuto o un nome che imita quello di Windows.',
      'Giochi o programmi personali sul PC di lavoro.',
    ],
  },
};
