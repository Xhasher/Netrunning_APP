// Briefing del capitolo W4 · La rete vista dal supporto (APIPA e DHCP, DNS, profilo di rete e
// firewall, porte, unità di rete e stampanti).
import type { Brief } from '../../game/types';

export const BRIEFS_W4: Record<string, Brief> = {
  // ------------------------------------------------------------------ W4.1
  "chW4-m1|L'indirizzo": {
    why: `Il primo passo di ogni guasto di rete è guardare se il PC ha un indirizzo, e quale. Senza un indirizzo valido non serve controllare altro: il PC non parla con nessuno. Il tipo di indirizzo ti dice anche da dove viene il problema.`,
    look: `Leggi la riga dell'indirizzo IPv4 e l'etichetta che la precede. Poi guarda il gateway: c'è o è vuoto? Un indirizzo assegnato dalla rete ha sempre anche un gateway.`,
    red: ['Un indirizzo che il PC si è dato da solo, senza gateway.', 'Una scheda che risulta disconnessa mentre il cavo sembra collegato.'],
  },
  'chW4-m1|Il router risponde?': {
    why: `Anche quando sai già cosa aspettarti, si verifica. Il ping al router è il secondo passo del metodo: dice se il PC è davvero dentro la rete dell'ufficio. Nel ticket va scritto il risultato, non l'ipotesi.`,
    look: `Guarda come risponde ogni riga: una risposta con i millisecondi, una richiesta scaduta, o un errore di trasmissione. Sono tre situazioni diverse, e l'ultima vuol dire che il PC non sa nemmeno dove mandare i pacchetti.`,
  },
  'chW4-m1|Un indirizzo vero': {
    why: `Il PC ha chiesto un indirizzo quando il router non poteva rispondere, e non lo chiederà più finché non riparte. Rinnovare l'indirizzo è il modo più veloce e meno invasivo per rimetterlo in rete, senza riavviare e senza toccare il router.`,
    look: `Dopo il rinnovo devono comparire un indirizzo nella rete dell'ufficio, la subnet mask e il gateway. Se compare un errore e l'indirizzo resta quello di prima, il problema è ancora tra il PC e il router.`,
    red: ['Il rinnovo fallisce anche con il router acceso: cavo, presa o porta dello switch da controllare.'],
  },
  'chW4-m1|Dal vicino al lontano': {
    why: `Dopo una correzione si rifà il percorso dall'inizio. Il router che risponde conferma che il PC è di nuovo nella rete locale. Solo dopo ha senso guardare più lontano, verso Internet.`,
    look: `Conta le risposte e guarda i millisecondi: in una rete locale sono sotto il millisecondo, o pochissimi. Zero pacchetti persi.`,
  },
  'chW4-m1|Il portale': {
    why: `L'ultimo passo prova insieme tre cose: che il PC esce su Internet, che il nome del sito diventa un indirizzo, e che il sito risponde. È la prova che il problema del cliente è risolto davvero, non solo sulla carta.`,
    look: `La prima riga mostra il nome e, tra parentesi quadre, l'indirizzo trovato. Poi le risposte: su Internet i millisecondi sono di più che nella rete locale, ed è normale.`,
  },
  // ------------------------------------------------------------------ W4.2
  'chW4-m2|La strada': {
    why: `Prima di accusare il DNS bisogna sapere se la strada verso Internet è aperta. Un indirizzo numerico che risponde sempre è la prova più pulita. Il percorso mostra anche ogni router attraversato, quindi dove si fermerebbe un guasto.`,
    look: `Il primo salto deve essere il router dell'ufficio, poi quelli del provider. Guarda l'ultima riga: dice se la rilevazione è arrivata alla destinazione o si è interrotta.`,
    red: ['Asterischi già dal primo salto: il PC non raggiunge nemmeno il router.', 'Il percorso si ferma sempre allo stesso router del provider.'],
  },
  'chW4-m2|Il nome': {
    why: `Il browser dice solo "sito irraggiungibile", e non spiega perché. Chiedere il nome direttamente al DNS separa le due possibilità: il sito non risponde, oppure il PC non riesce a sapere dove si trova.`,
    look: `Le prime righe dicono quale server ha ricevuto la domanda. Poi o arriva un indirizzo, o un errore. Un timeout vuol dire che il server non ha risposto per niente.`,
  },
  'chW4-m2|Chi risponde ai nomi': {
    why: `Se il server DNS non risponde, bisogna sapere quale server il PC sta interrogando e perché. Spesso il problema non è il servizio DNS, ma un indirizzo sbagliato scritto nelle impostazioni del PC.`,
    look: `Confronta l'indirizzo del DNS con quello del router dell'ufficio. Sono nella stessa rete? Corrisponde a un apparecchio che esiste ancora?`,
    red: ['Un server DNS diverso da quello che assegna il DHCP: qualcuno l\'ha scritto a mano.', 'Un DNS esterno su un PC che deve trovare anche i nomi interni dell\'ufficio.'],
  },
  'chW4-m2|Torna automatico': {
    why: `Un DNS scritto a mano non segue i cambiamenti della rete: è la causa del guasto di oggi, e lo sarebbe di nuovo domani. Rimettere l'impostazione automatica corregge la causa, non solo il sintomo.`,
    look: `Rileggi i server DNS della scheda: ora devono essere quelli che dà il DHCP, cioè il router dell'agenzia.`,
  },
  'chW4-m2|La prova del nome': {
    why: `Il cambio va verificato con la stessa prova che prima falliva. La cache conserva le risposte vecchie per un po': svuotarla evita di vedere ancora l'errore di prima anche se il problema è risolto.`,
    look: `Ora la risposta deve contenere un indirizzo. La frase sul server non autorevole è normale per i siti su Internet.`,
  },
  // ------------------------------------------------------------------ W4.3
  'chW4-m3|Che rete è': {
    why: `Quando un PC smette all'improvviso di condividere cartelle o di farsi vedere in rete, la prima cosa da controllare è il tipo di rete. Dopo un aggiornamento o un cambio di router, Windows può considerarla una rete nuova e trattarla con la massima prudenza.`,
    look: `Leggi la categoria della rete e il suo nome. Un nome nuovo, con un numero aggiunto, è il segno che Windows l'ha vista come una rete diversa da quella di prima.`,
    red: ['Una rete di casa o dell\'ufficio trattata come quella di un bar.', 'Una rete esterna trattata come privata.'],
  },
  'chW4-m3|Il firewall': {
    why: `Prima di toccare la rete si guarda lo stato del firewall: deve essere acceso su tutti i profili. Se qualcuno l'ha già spento per fare una prova, va scritto nel ticket e riacceso.`,
    look: `Per ogni profilo guarda se è attivo e cosa fa con le connessioni in entrata. Di serie le blocca, a meno che una regola non le permetta.`,
    red: ['Un profilo del firewall spento, magari "solo per una prova" di mesi fa.'],
  },
  'chW4-m3|Rete di fiducia': {
    why: `Il problema è che Windows tratta lo studio come un luogo pubblico. Cambiare il profilo corregge proprio quello, e lascia il firewall al suo posto. È la differenza tra risolvere la causa e togliere una protezione.`,
    look: `Dopo il cambio rileggi il profilo, e anche i profili del firewall: la rete deve essere privata e il firewall ancora acceso su tutti e tre.`,
  },
  'chW4-m3|La porta delle licenze': {
    why: `Il ping dice solo che un computer è acceso. Un programma che non si collega a un server ha bisogno di una porta precisa aperta. Il test della porta separa i due casi: server spento o in un'altra rete, oppure servizio fermo.`,
    look: `Guarda insieme le due righe dei risultati: quella del ping e quella del test TCP. Le combinazioni dicono cose diverse: tutte e due vere, solo il ping, nessuna delle due.`,
    red: ['Il computer risponde ma la porta no: il servizio è fermo, o un firewall sul server la blocca.'],
  },
  // ------------------------------------------------------------------ W4.4
  "chW4-m4|Dove punta Z:": {
    why: `Un'unità di rete con la X rossa punta a qualcosa che il PC non raggiunge. Prima di correggerla bisogna sapere a cosa punta. Dopo un cambio di server, le unità vecchie restano su ogni PC finché qualcuno non le sistema.`,
    look: `Nella riga dell'unità guarda lo stato e il percorso remoto: il nome tra le due barre iniziali è il computer, quello dopo è la cartella condivisa.`,
  },
  'chW4-m4|Il NAS nuovo': {
    why: `Prima di collegare un'unità a un server nuovo si verifica che risponda. Se non risponde, il collegamento fallirebbe con un errore poco chiaro, e si perderebbe tempo a cercare il problema nel posto sbagliato.`,
    look: `Il nome deve diventare un indirizzo della rete dell'ufficio, e le risposte devono arrivare in pochi millisecondi.`,
  },
  'chW4-m4|Via la vecchia': {
    why: `Una lettera già usata non si può collegare a un altro percorso. L'unità vecchia va scollegata prima: non serve più, e confonde l'utente ogni volta che apre Esplora file.`,
    look: `Il comando risponde con una riga che conferma l'eliminazione. L'elenco delle unità, riletto, non deve più contenere quella lettera.`,
  },
  'chW4-m4|Z: sul NAS nuovo': {
    why: `L'utente è abituato a trovare le pratiche nella stessa lettera. Collegare il nuovo NAS alla stessa lettera non cambia niente nel suo lavoro, e l'opzione persistente evita di rifarlo a ogni accesso.`,
    look: `Rileggi l'elenco delle unità: lo stato deve essere OK e il percorso remoto quello del server nuovo.`,
  },
  'chW4-m4|Lo stato': {
    why: `"La stampante non va" può voler dire tante cose: carta, toner, driver, rete. Lo stato e la porta della stampante dicono subito se il PC riesce a parlarle. È il punto di partenza prima di toccare qualunque cosa.`,
    look: `Leggi la colonna dello stato e quella della porta. Il nome della porta contiene un indirizzo: è lo stesso che mostra il display della stampante?`,
    red: ['La porta punta a un indirizzo diverso da quello che ha adesso la stampante.'],
  },
  'chW4-m4|Una porta nuova': {
    why: `La stampante ha cambiato indirizzo, e il PC la cerca ancora al vecchio. Una porta nuova verso l'indirizzo giusto è il modo pulito per correggere, senza reinstallare driver e stampante.`,
    look: `Rileggi le porte: deve esserci quella nuova, con l'indirizzo corretto, accanto a quella vecchia.`,
  },
  'chW4-m4|La stampante al suo posto': {
    why: `La porta esiste, ma la stampante usa ancora la vecchia. L'ultimo passo collega le due cose. Poi si prova con una pagina vera, perché il ticket si chiude solo quando la stampa esce.`,
    look: `Rileggi le stampanti: la porta deve essere quella nuova, e lo stato deve essere tornato normale.`,
  },
};
