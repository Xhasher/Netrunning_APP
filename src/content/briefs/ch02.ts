// Briefing del capitolo 02 · Rete di quartiere (indirizzi, ping, scoperta, porte, diagnosi).
import type { Brief } from '../../game/types';

export const BRIEFS_02: Record<string, Brief> = {
  // ------------------------------------------------------------------ 02.1
  'ch02-m1|Il tuo indirizzo': {
    why: `Il problema di Mama è un dispositivo che si accende da solo di notte: qualcuno ci arriva **attraverso la rete**. Per capire chi può raggiungere cosa, il primo passo è sapere **dove sei tu**: il tuo indirizzo ti dice in quale rete ti trovi e quali dispositivi hai "nella stessa via".`,
    look: `\`ip a\` elenca le **schede di rete**. Per ora non serve capire tutto: individua i blocchi che cominciano con un numero e un nome (\`lo\`, \`eth0\`) e, dentro ogni blocco, la riga \`inet\`. Nella prossima lezione la leggerai pezzo per pezzo.`,
  },
  'ch02-m1|Rispondi': {
    why: `Il tuo indirizzo ti servirà in tutto il capitolo: per riconoscerti nelle scansioni, per sapere quale rete puoi esplorare e per non confondere il tuo traffico con quello di un intruso.`,
    look: `Nel blocco della scheda \`eth0\` cerca la riga \`inet\`: subito dopo ci sono quattro numeri separati da punti, poi \`/\` e un altro numero. Ti servono solo i quattro numeri. Ignora il blocco \`lo\`, che è la scheda interna del deck.`,
  },
  'ch02-m1|Privato o pubblico?': {
    why: `Gli indirizzi **privati** valgono solo dentro una rete locale; quelli **pubblici** sono raggiungibili da Internet. Capire la differenza ti dice da dove può arrivare un attacco: chi accende il jukebox è entrato da Internet attraverso il router, oppure si trova **dentro** la rete del bar?`,
    look: `Ricorda i tre blocchi di indirizzi privati: quelli che cominciano con \`10.\`, con \`172.16\`-\`172.31\` e con \`192.168.\`. Confronta l'inizio del tuo indirizzo con questi.`,
  },

  // ------------------------------------------------------------------ 02.2
  'ch02-m2|Ping al router': {
    why: `Il **router** è la porta d'uscita della rete: se non risponde, nessuno nel bar arriva a Internet e nessuno da fuori arriva dentro. Provarlo per primo ti dice se la rete locale funziona. In più, la sua risposta contiene un indizio su che tipo di dispositivo è.`,
    look: `Ogni riga di risposta ha l'indirizzo, il **tempo** in millisecondi e il valore \`ttl\`. Tempi bassi vogliono dire che il router è vicino. Annota il \`ttl\`: il valore di partenza cambia tra sistemi operativi diversi.`,
  },
  'ch02-m2|Ping per nome': {
    why: `Il jukebox è il dispositivo sospetto: devi sapere se è acceso e raggiungibile dalla rete del bar. Usando il **nome** invece del numero, verifichi insieme due cose: che il DNS sappia tradurre quel nome e che il dispositivo risponda.`,
    look: `Nella prima riga, tra parentesi, c'è l'indirizzo in cui il DNS ha tradotto il nome. Poi guarda se arrivano risposte: se sì, il jukebox è acceso e nella stessa rete.`,
  },
  'ch02-m2|Il civico del jukebox': {
    why: `L'indirizzo del jukebox ti serve per le prossime prove: scansioni e controlli delle porte si fanno su un indirizzo preciso. E confrontarlo con il tuo ti dice se il jukebox è nella **stessa rete**, quindi raggiungibile da chiunque sia collegato al wifi del bar.`,
    look: `Guarda la prima riga dell'output di \`ping\`, tra parentesi. Confronta i primi tre numeri con quelli del tuo indirizzo: se sono uguali, siete nella stessa "via".`,
  },
  'ch02-m2|Silenzio': {
    why: `Mama dice che la cassa è spenta. Ma una cassa che non risponde al ping potrebbe essere accesa e semplicemente **filtrare** i ping. Distinguere "spento" da "silenzioso" è fondamentale: chi si ferma al primo silenzio non vede dispositivi interi, e chi attacca lo sa.`,
    look: `Guarda due cose separate: se il DNS ha trovato un indirizzo (prima riga) e se sono arrivate risposte (riepilogo finale). Un indirizzo trovato ma zero risposte vuol dire: il dispositivo esiste, ma al ping non risponde.`,
  },
  'ch02-m2|Correggi l\'errore': {
    why: `Un indirizzo scritto male fa fallire il comando, o peggio lo fa partire verso il dispositivo sbagliato. Riconoscere un indirizzo impossibile ti protegge dagli errori di battitura nelle scansioni, dove sbagliare un numero può voler dire toccare un sistema **fuori perimetro**.`,
    look: `Guarda i quattro numeri dell'indirizzo nel comando: ognuno deve stare tra 0 e 255. Quale non rispetta la regola? Il router della rete, di solito, ha l'ultimo numero più basso possibile.`,
  },

  // ------------------------------------------------------------------ 02.3
  'ch02-m3|Leggi il contratto': {
    why: `Stai per usare **nmap**, che bussa ai dispositivi per scoprire cosa offrono. Su un sistema che non sei autorizzato a toccare è un reato. Il contratto firmato da Mama dice esattamente dove puoi lavorare: si legge **prima** di qualunque scansione.`,
    look: `Cerca la rete autorizzata (un indirizzo seguito da \`/\` e un numero) e la parte sulle **esclusioni**: cosa è esplicitamente fuori dal lavoro.`,
    red: ['Qualunque bersaglio non scritto nel contratto: non si tocca, anche se sembra collegato al caso.'],
  },
  'ch02-m3|Chi c\'è nel bar?': {
    why: `Prima di cercare porte aperte devi sapere **quali dispositivi esistono**. La scoperta (\`-sn\`) è veloce e leggera: non tocca le porte, chiede solo "chi c'è?". Il risultato è la **mappa** della rete, e serve a notare subito un dispositivo che non dovrebbe esserci.`,
    look: `Ogni dispositivo trovato ha una riga \`Nmap scan report for\` con nome e indirizzo. Confronta l'elenco con quello che Mama dice di avere: c'è qualcosa in più? Qualcosa che al ping non rispondeva?`,
    red: ['Un dispositivo acceso che nessuno riconosce: potrebbe essere un apparecchio messo lì da un intruso.'],
  },
  'ch02-m3|Conta': {
    why: `Il numero di dispositivi accesi, confrontato con l'inventario del cliente, risponde a una domanda chiave del caso: **c'è un intruso fisso dentro la rete?** Se il conto torna, chi accende il jukebox arriva e se ne va.`,
    look: `L'ultima riga dell'output di nmap riporta quanti indirizzi ha controllato e quanti **hosts up** ha trovato. Il tuo deck è incluso nel conto.`,
  },
  'ch02-m3|Bussare alle porte': {
    why: `Una **porta aperta** è un servizio che accetta connessioni: una possibile porta d'ingresso. Il jukebox è il sospettato: devi sapere da quali porte qualcuno può entrarci. Ogni porta aperta su un dispositivo come questo deve avere una spiegazione.`,
    look: `Nella tabella leggi le righe con \`open\`: numero di porta, protocollo e nome del servizio. Chiediti per ognuna: a un jukebox serve davvero?`,
    red: [
      'Servizi di accesso remoto su un apparecchio che dovrebbe solo suonare musica.',
      'Porte di servizi vecchi e senza cifratura.',
    ],
  },
  'ch02-m3|Il servizio pericoloso': {
    why: `Non tutte le porte aperte sono ugualmente gravi. Un servizio che manda le **password in chiaro** permette a chiunque sia sulla stessa rete (anche dal parcheggio, con il wifi) di leggerle mentre passano. Riconoscerlo è il primo passo per spiegare a Mama come entra il "musicista notturno".`,
    look: `Rileggi le tre porte aperte. Due servizi permettono l'accesso a distanza: uno cifra tutto, l'altro no. Pensa a quale dei due è stato inventato negli anni Settanta.`,
    red: ['Un servizio di accesso remoto senza cifratura acceso, con una password di fabbrica scritta in un manuale pubblico.'],
  },
  'ch02-m3|Che versione sei?': {
    why: `Sapere che un servizio esiste non basta: serve sapere **quale programma e quale versione**. Le vulnerabilità sono legate alle versioni: una versione vecchia si porta dietro tutte le falle scoperte dopo, ed elencate pubblicamente con un codice **CVE**.`,
    look: `Nella nuova colonna **VERSION** leggi nome del programma e numero di versione per ogni porta. Annota i numeri: sono quelli da cercare negli elenchi delle vulnerabilità.`,
    red: ['Versioni di programmi vecchie di anni su dispositivi raggiungibili dalla rete.'],
  },
  'ch02-m3|La tentazione': {
    why: `Non è un esercizio tecnico, è un esercizio di **giudizio**. Arriverà sempre il momento in cui un bersaglio fuori perimetro sembra la scorciatoia verso la verità. Cosa decidi lì determina se il tuo lavoro è legale o se diventa un reato.`,
    look: `Rileggi il contratto: quel bersaglio è dentro o fuori? E chi te lo sta chiedendo ha l'autorità per autorizzarlo?`,
    red: ['"Nessuno lo saprà" non è vero: i registri del bersaglio conservano il tuo indirizzo.'],
  },
  'ch02-m3|Il primo rigo': {
    why: `Mama non legge lo schermo: il risultato del lavoro è un **report** che può stampare, leggere e girare al tecnico. Un problema scritto con chiarezza (gravità, cosa, cosa fare) è ciò che fa cambiare le cose; un problema solo detto a voce si dimentica.`,
    look: `Rileggi il file con \`cat\`: la riga deve dire quanto è grave, quale dispositivo, quale servizio e cosa fare. Se il file è vuoto, controlla il \`>\`.`,
  },
  'ch02-m3|Correggi l\'errore': {
    why: `Una scansione sbagliata dà risultati falsi senza avvisarti: "0 host" non vuol dire che la rete è vuota. Capire **cosa** hai chiesto a nmap è importante quanto leggere la risposta.`,
    look: `Confronta il comando con quello che il collega voleva fare: indicare **tutta** la rete richiede la notazione con \`/\`; fare solo la scoperta richiede un'opzione precisa che conosci.`,
  },

  // ------------------------------------------------------------------ 02.4
  'ch02-m4|Gradino 1: la strada': {
    why: `Quando "Internet non va" si procede per **gradini**, dal più vicino al più lontano: così si trova il punto esatto del guasto invece di tirare a indovinare. Il primo gradino è sapere **da dove escono** i pacchetti: il gateway predefinito.`,
    look: `Cerca la riga che comincia con \`default via\`: l'indirizzo subito dopo è il gateway. L'altra riga dice quale rete è raggiungibile direttamente.`,
    red: ['Un gateway predefinito diverso da quello atteso: qualcuno potrebbe aver deviato il traffico per intercettarlo.'],
  },
  'ch02-m4|Gradino 2: il gateway': {
    why: `Sai dove escono i pacchetti; ora verifichi che quella porta d'uscita **risponda**. Se il gateway non risponde, il problema è nella rete locale e non serve guardare più lontano.`,
    look: `Nel riepilogo finale guarda la percentuale di pacchetti persi: 0% vuol dire che la rete locale funziona.`,
  },
  'ch02-m4|Gradino 3: il nome': {
    why: `Molti "guasti" sono in realtà problemi di **DNS**: la rete funziona, ma il nome non viene tradotto nell'indirizzo giusto. Verificarlo separa i problemi di nome da quelli di connessione.`,
    look: `Nella risposta ci sono due parti: \`Server\` (chi ha risposto) e, sotto, \`Name\` e \`Address\`: l'indirizzo corrispondente al nome. Ti serve quello.`,
    red: ['Un nome interno tradotto in un indirizzo sconosciuto o esterno: il DNS potrebbe essere stato manomesso.'],
  },
  'ch02-m4|La prova che inganna': {
    why: `Mama ha concluso "la cassa è rotta" da un ping. Rifai la sua prova per vedere perché inganna: il ping risponde a una domanda diversa da quella che ti interessa. La domanda vera è se il **servizio** della cassa funziona.`,
    look: `Guarda la percentuale di pacchetti persi e chiediti: questo dimostra che la cassa è spenta, o solo che non risponde al ping?`,
  },
  'ch02-m4|Gradino 4: la porta': {
    why: `La cassa riceve i pagamenti su una **porta** precisa. Provare ad aprire una connessione proprio lì risponde alla domanda vera: il servizio accetta connessioni? È lo stesso controllo che fa nmap, ma su una porta sola e in un secondo.`,
    look: `\`nc -zv\` scrive una riga sola: *succeeded* (o *open*) se la porta accetta la connessione, *refused* se è chiusa, nessuna risposta se qualcosa la filtra.`,
    red: ['Il contrario vale per la sicurezza: una porta che dovrebbe essere chiusa e invece risponde.'],
  },
  'ch02-m4|Gradino 5: il servizio': {
    why: `L'ultimo gradino: il servizio non solo accetta la connessione, ma **risponde correttamente**. Per un sito web basta chiedere le intestazioni: la prima riga dice se la richiesta è andata bene.`,
    look: `Nella prima riga della risposta, dopo \`HTTP/1.1\`, c'è un numero di tre cifre: il **codice di stato**. Quelli che cominciano con 2 vogliono dire "tutto bene".`,
  },
  'ch02-m4|Fuori dalla rete': {
    why: `Quando il problema è fuori dalla tua rete, \`traceroute\` mostra la **strada** dei pacchetti, router per router. Se la strada si interrompe, sai dove: nella tua rete, presso il fornitore di Internet o dall'altra parte.`,
    look: `Ogni riga numerata è un salto (un router attraversato). Conta le righe fino a quella con l'indirizzo di destinazione. Una riga con \`* * *\` non è per forza un guasto: quel router può semplicemente non rispondere alle sonde.`,
  },
  'ch02-m4|E io, cosa espongo?': {
    why: `Dopo aver guardato le porte degli altri, si guardano le proprie. Ogni porta in ascolto sul tuo deck è un modo per entrarci: se ne trovi una che non hai aperto tu, qualcuno è passato di lì.`,
    look: `Nella colonna dell'indirizzo locale leggi il numero dopo i due punti; nell'ultima colonna il programma che tiene aperta la porta. \`0.0.0.0\` vuol dire "in ascolto su tutte le schede di rete".`,
    red: [
      'Una porta in ascolto che non sai spiegare.',
      'Un programma sconosciuto, o lanciato da `/tmp`, che tiene aperta una porta.',
    ],
  },
};
