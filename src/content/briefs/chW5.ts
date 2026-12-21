// Briefing del capitolo W5 · Quando il PC non va (schermata blu e Registro eventi, driver e punti
// di ripristino, file di sistema e disco, modalità provvisoria e chiavi Run del Registro).
import type { Brief } from '../../game/types';

export const BRIEFS_W5: Record<string, Brief> = {
  // ------------------------------------------------------------------ W5.1
  'chW5-m1|La storia del PC': {
    why: `Prima di cercare la causa bisogna sapere da quando va male e cosa è successo intorno. Monitoraggio affidabilità mette in fila arresti anomali e installazioni giorno per giorno: in pochi secondi vedi se il guasto ha una data di inizio.`,
    look: `Cerca il primo giorno con una croce rossa e guarda cosa c'è nei giorni subito prima. Un PC stabile per settimane che comincia a cadere da un giorno preciso ha quasi sempre ricevuto qualcosa di nuovo.`,
    red: ['Croci rosse che cominciano tutte dallo stesso giorno.', 'Un\'installazione di driver o di aggiornamenti il giorno prima.'],
  },
  'chW5-m1|Gli ultimi eventi': {
    why: `Il Registro eventi è il diario tecnico di Windows: ogni spegnimento sporco, errore di driver o servizio che si ferma lascia una riga. Leggere gli ultimi eventi del registro System è il passo 1 del metodo: identificare il problema con i fatti, non con le impressioni.`,
    look: `Guarda la colonna del livello e cerca le righe Critico ed Errore. Poi guarda il numero nella colonna Id: lo stesso tipo di evento ha sempre lo stesso numero, quindi un numero che torna è un problema che si ripete.`,
    red: ['Lo stesso evento critico a giorni diversi.', 'Un errore che compare sempre pochi secondi dopo un evento critico.'],
  },
  'chW5-m1|Quante volte': {
    why: `Un guasto capitato una volta può essere un caso, per esempio un blackout. Un guasto che si ripete ha una causa che va trovata. Contare gli eventi ti dice anche, dopo la riparazione, se il problema è davvero sparito.`,
    look: `Il filtro deve restituire solo le righe di quel numero, e Measure-Object le conta nel campo Count. Annota anche le date: ti servono per capire da quando è cominciato.`,
  },
  'chW5-m1|Il codice di arresto': {
    why: `L'evento di spegnimento sporco dice solo che il PC si è spento male. Il codice di arresto, nell'evento accanto, dice perché: distingue un problema di driver da uno di memoria, di disco o di file di sistema, e decide dove guardare dopo.`,
    look: `Leggi il messaggio: dopo "Il controllo bug era" c'è un numero esadecimale e, tra parentesi, il nome del codice. Controlla se tutti gli eventi riportano lo stesso codice o codici diversi.`,
    red: ['Sempre lo stesso codice: una causa precisa, spesso un driver.', 'Codici diversi ogni volta: più probabile memoria RAM o alimentazione.'],
  },
  'chW5-m1|Il giorno prima': {
    why: `"Cosa è cambiato?" è la domanda che fa risparmiare ore. Windows Update scrive nel registro System ogni aggiornamento e ogni driver che installa: se un'installazione cade il giorno prima del primo guasto, hai un'ipotesi concreta da verificare.`,
    look: `Confronta le date delle installazioni con quella del primo spegnimento sporco. Leggi la descrizione dell'aggiornamento: produttore, tipo di dispositivo (Net, Display...) e versione.`,
    red: ['Un driver di rete o video installato da Windows Update poco prima del primo guasto.'],
  },
  // ------------------------------------------------------------------ W5.2
  'chW5-m2|Il triangolo giallo': {
    why: `Gestione dispositivi è il primo posto dove si guarda quando si sospetta un driver. Dice quale dispositivo ha un problema, con quale codice, e da lì si apre la scheda del driver con versione e data.`,
    look: `Cerca il triangolo giallo e leggi il codice accanto: dice se il dispositivo non si avvia, se manca il driver o se Windows l'ha fermato. Guarda anche la data del driver.`,
    red: ['Un driver con una data recente su un dispositivo che prima funzionava.'],
  },
  'chW5-m2|Solo quelli rotti': {
    why: `Su un PC vero ci sono centinaia di dispositivi, e scorrerli tutti a occhio è lento e facile da sbagliare. Il filtro sullo stato mostra solo quelli con un problema, e lo stesso comando si usa da remoto o in uno script.`,
    look: `Leggi Status, Class e FriendlyName. La classe ti dice di che tipo di dispositivo si tratta: scheda video, disco, rete e così via. Se non esce niente, nessun dispositivo ha problemi.`,
  },
  'chW5-m2|Il punto giusto': {
    why: `Ripristinare il punto sbagliato può togliere programmi che il cliente usa, o non togliere il colpevole. Bisogna scegliere l'ultimo punto creato prima del cambiamento che ha causato il guasto, e sapere cosa tornerà indietro.`,
    look: `Leggi data, descrizione e tipo di ogni punto. Cerca quello creato subito prima dell'installazione sospetta, e guarda se tra quel punto e oggi ci sono altre installazioni che il ripristino toglierebbe.`,
    red: ['Nessun punto di ripristino: la Protezione del sistema era spenta.'],
  },
  'chW5-m2|La rete di sicurezza': {
    why: `Ogni modifica può andare storta, anche un ripristino. Un punto creato adesso ti permette di tornare esattamente allo stato di partenza se il cliente scopre domani che manca qualcosa.`,
    look: `Il comando risponde con la creazione completata. Se dice che la Protezione del sistema è disattivata, va prima attivata sul disco di Windows.`,
  },
  'chW5-m2|Indietro nel tempo': {
    why: `È il passo 4 del metodo: applicare il piano. Il ripristino riporta indietro driver, programmi e impostazioni installati dopo quel momento, senza toccare documenti ed email.`,
    look: `Windows si riavvia e alla fine dice se il ripristino è riuscito. Dopo, controlla la versione del driver: deve essere quella di prima dell'aggiornamento.`,
  },
  'chW5-m2|La verifica': {
    why: `Il passo 5 del metodo: verificare che tutto funzioni, non solo supporre. Lo stesso controllo dell'inizio, rifatto dopo la riparazione, è la prova che si scrive nel ticket.`,
    look: `Se il filtro non restituisce righe, nessun dispositivo ha più problemi. Se il dispositivo è ancora in errore, il driver non era l'unica causa.`,
    red: ['Il dispositivo è ancora in errore anche con il driver vecchio: possibile guasto hardware.'],
  },
  // ------------------------------------------------------------------ W5.3
  'chW5-m3|Il controllo dei file': {
    why: `Menu Start che non si apre e Impostazioni che si chiudono sono sintomi di file di Windows danneggiati. Il controllo dei file di sistema dice se è così, e prova a ripararli da solo.`,
    look: `Leggi la frase finale: le possibili risposte sono tre e portano a strade diverse. Nessuna violazione, file ripristinati, oppure file che non è riuscito a correggere.`,
    red: ['File danneggiati che non riesce a correggere: anche le copie di riserva sono rovinate.'],
  },
  'chW5-m3|Il magazzino è sano?': {
    why: `Se le copie buone da cui ripararsi sono rovinate, ripetere lo stesso controllo non serve. Il controllo veloce dell'archivio dei componenti dice in pochi secondi se il problema è lì.`,
    look: `Leggi l'ultima riga prima di "Operazione completata": dice se l'archivio è sano, oppure danneggiato e riparabile.`,
  },
  'chW5-m3|Ricambi nuovi': {
    why: `Prima si ripara il magazzino, poi i file di Windows. La riparazione scarica i pezzi buoni da Windows Update, quindi serve un PC in rete.`,
    look: `Guarda la barra di avanzamento e la frase finale. Se la riparazione fallisce, di solito manca Internet o Windows Update è bloccato.`,
  },
  'chW5-m3|Di nuovo sfc': {
    why: `Adesso che le copie di riserva sono buone, il controllo dei file può davvero sostituire quelli rovinati. È il secondo giro dell'ordine "prima DISM, poi sfc".`,
    look: `Questa volta la frase finale deve dire che i file danneggiati sono stati ripristinati correttamente. Le riparazioni fanno effetto al riavvio.`,
  },
  'chW5-m3|Solo guardare': {
    why: `I file di sistema si rovinano anche per colpa del disco, e allora si rovinerebbero di nuovo. Il controllo in sola lettura dice se l'indice del file system ha errori senza toccare niente, quindi si può fare in qualsiasi momento.`,
    look: `Leggi la frase dopo le tre fasi: nessun problema, oppure problemi nel file system da correggere con un'opzione apposita.`,
    red: ['Errori del file system dopo un blackout o uno spegnimento forzato.'],
  },
  'chW5-m3|Riparare al riavvio': {
    why: `Gli errori del file system si correggono con il disco fermo. Il disco di Windows non si ferma mentre Windows gira, quindi la correzione si programma per il prossimo avvio.`,
    look: `Il comando dice che non può bloccare l'unità e propone di controllarla al riavvio. Alla fine deve confermare che il volume verrà controllato.`,
  },
  'chW5-m3|Il riavvio': {
    why: `Il riavvio fa partire la correzione del disco prima di Windows, e rende effettive le riparazioni dei file. Senza riavvio, il lavoro fatto finora resta a metà.`,
    look: `Prima di Windows compare l'analisi dell'unità C:. Dopo, il risultato finisce nel registro Applicazione, fonte Wininit.`,
    red: ['Settori danneggiati trovati dal controllo: il disco va sostituito.'],
  },
  // ------------------------------------------------------------------ W5.4
  'chW5-m4|Chi sta girando': {
    why: `Prima di togliere qualcosa bisogna sapere come si chiama il suo processo. L'elenco dei processi mostra nome dell'eseguibile, numero (PID) e memoria usata: un programma indesiderato di solito si fa notare.`,
    look: `Scorri i nomi e cerca quelli che non sono di Windows. Guarda la memoria: un ottimizzatore che occupa centinaia di MB è già sospetto.`,
    red: ['Un programma che promette di velocizzare il PC e usa più memoria di tutti gli altri.'],
  },
  'chW5-m4|Chiuderlo non basta': {
    why: `Chiudere il processo è il tentativo più semplice. Se non basta, impari una cosa importante: qualcosa lo rilancia, e bisogna toglierlo da dove parte.`,
    look: `Guarda cosa succede dopo la chiusura: il processo sparisce o torna con un numero diverso?`,
    red: ['Un processo che torna da solo dopo essere stato chiuso.'],
  },
  "chW5-m4|L'opzione di avvio": {
    why: `In modalità provvisoria i programmi all'avvio non partono, compreso quello che ti impedisce di lavorare. Impostare l'opzione di avvio è il modo per arrivarci dal prompt.`,
    look: `Il comando risponde "Operazione completata". Puoi verificarlo con bcdedit senza opzioni: nella voce di Windows deve comparire la riga safeboot.`,
  },
  'chW5-m4|Riavvio in provvisoria': {
    why: `L'opzione di avvio ha effetto solo al riavvio. Da quel momento ogni avvio sarà in modalità provvisoria, finché non togli l'opzione.`,
    look: `Il messaggio di riavvio deve dire che Windows è ripartito in modalità provvisoria.`,
  },
  'chW5-m4|Silenzio': {
    why: `Prima di togliere qualcosa si verifica che la modalità provvisoria abbia funzionato: il programma indesiderato non deve essere in esecuzione. Così si lavora senza che lui ripristini quello che togli.`,
    look: `Cerca nell'elenco il nome che avevi trovato all'inizio. Se non c'è, puoi lavorare.`,
  },
  'chW5-m4|La chiave Run': {
    why: `Un programma che parte per tutti gli utenti si scrive di solito nella chiave Run del computer. Leggerla ti dice il nome esatto del valore da togliere, e ti mostra cosa c'è accanto da lasciare.`,
    look: `Ogni riga ha un nome, il tipo e il comando che parte. Riconosci quelli di Windows e del produttore del PC, e cerca quello che lancia il programma indesiderato.`,
    red: ['Un valore che lancia un programma con opzioni come /tray o /scanonboot da una cartella sconosciuta.'],
  },
  "chW5-m4|Via dall'avvio": {
    why: `Togliendo il valore dalla chiave Run, il programma non partirà più con Windows. Si cancella solo quel valore: la chiave contiene anche programmi utili.`,
    look: `Il comando deve rispondere "Operazione completata". Rileggi la chiave per controllare che siano rimasti gli altri valori.`,
  },
  'chW5-m4|Avvio normale': {
    why: `Se non togli l'opzione, il PC del cliente ripartirà in modalità provvisoria per sempre. È il passo che si dimentica più spesso.`,
    look: `"Operazione completata". Se il comando dice "Elemento non trovato", l'opzione era già stata tolta.`,
  },
  'chW5-m4|La prova del nove': {
    why: `Il passo 5 del metodo: verificare con un avvio normale che il programma non parta più. Se ricompare, si è scritto anche in un altro punto, per esempio un'attività pianificata o un servizio.`,
    look: `Il messaggio di riavvio non deve parlare di modalità provvisoria, e nell'elenco dei processi il programma non deve esserci.`,
    red: ['Il programma è tornato: cercalo tra servizi e attività pianificate.'],
  },
};
