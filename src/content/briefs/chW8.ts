// Briefing del capitolo W8 · Windows Server e automazione (i ruoli del server, DHCP e DNS, gli
// account da un CSV, lo script del forum e Defender, le tracce e il backup, attività pianificate,
// minimo privilegio, LAPS e comandi da remoto).
import type { Brief } from '../../game/types';

export const BRIEFS_W8: Record<string, Brief> = {
  // ------------------------------------------------------------------ W8.1
  'chW8-m1|Cosa fa questo server': {
    why: `Su un server che non conosci, la prima cosa è capire quali servizi offre alla rete. Ogni ruolo è un pezzo dell'azienda che dipende da lui: toccare il server senza saperlo vuol dire rischiare di fermare cose che non c'entrano con il ticket.`,
    look: `Leggi le righe con [X]: sono i ruoli e le funzionalità installati. Le righe rientrate sono parti di quella sopra. Chiediti quale ruolo c'entra con il sintomo del ticket.`,
    red: ['Un ruolo che nessuno ricorda di aver installato, come un server web su un controller di dominio.', 'Tutti i ruoli su un solo server: se si ferma, si ferma tutto.'],
  },
  'chW8-m1|L\'ambito': {
    why: `I PC "senza rete" con un indirizzo 169.254 dicono che il DHCP non ha risposto. Dal lato del server si parte dall'ambito: quanti indirizzi può prestare e per quanto tempo li tiene occupati.`,
    look: `StartRange ed EndRange sono il primo e l'ultimo indirizzo che il server può prestare: contali. LeaseDuration è la durata del prestito, nel formato giorni.ore:minuti:secondi.`,
    red: ['Un ambito piccolo rispetto ai dispositivi dell\'azienda.', 'Un prestito di molti giorni su una rete dove passano dispositivi di gente che va e viene.'],
  },
  'chW8-m1|Quanto è pieno': {
    why: `L'ambito può essere grande abbastanza sulla carta e pieno nella realtà. Le statistiche dicono in un colpo se ci sono indirizzi liberi e se qualcuno sta aspettando senza riceverne.`,
    look: `Free sono gli indirizzi liberi, InUse quelli prestati, PercentageInUse la percentuale. Pending sono i dispositivi che hanno chiesto un indirizzo e non l'hanno avuto.`,
    red: ['Free a zero e PercentageInUse a 100.', 'Pending maggiore di zero: qualcuno è senza rete proprio adesso.'],
  },
  'chW8-m1|Chi ha preso gli indirizzi': {
    why: `Se l'ambito è pieno ma l'azienda ha meno dispositivi degli indirizzi, qualcuno sta usando indirizzi che non dovrebbe. Sapere chi sono dice qual è la correzione giusta, oltre ad allargare.`,
    look: `Il filtro tiene i prestiti il cui nome non è quello dei PC aziendali; Measure-Object li conta nella riga Count. Guarda anche i nomi: che tipo di dispositivi sono?`,
    red: ['Dispositivi personali nella stessa rete del server e delle cartelle condivise.', 'Nomi che non sai spiegare: un dispositivo sconosciuto in rete va sempre identificato.'],
  },
  'chW8-m1|Più posto': {
    why: `Allargare l'ambito restituisce subito la rete a chi aspetta. Va fatto senza invadere gli indirizzi fissi di router, server e stampanti, altrimenti due dispositivi finiscono con lo stesso numero.`,
    look: `Se il comando riesce non scrive niente, o ti dice quanti dispositivi in attesa hanno ricevuto un indirizzo. Se l'intervallo tocca indirizzi già usati, il gioco ti ferma con un errore.`,
    red: ['Un intervallo che comprende gli indirizzi fissi dei server o delle stampanti: conflitto di indirizzi.'],
  },
  'chW8-m1|Prestiti di un giorno': {
    why: `Allargare compra tempo, ma se ogni telefono di passaggio tiene un indirizzo per una settimana l'ambito si riempirà di nuovo. Un prestito corto libera gli indirizzi di chi se ne va, e i PC fissi non se ne accorgono.`,
    look: `Il valore va scritto come giorni.ore:minuti:secondi. Se è scritto male PowerShell non lo converte e lo dice. Ricontrolla con il comando che mostra l'ambito.`,
  },
  'chW8-m1|Di nuovo le statistiche': {
    why: `Ogni correzione si verifica con lo stesso strumento che ha mostrato il problema. Così nel ticket scrivi un numero prima e un numero dopo, non un "dovrebbe andare".`,
    look: `Confronta con la prima volta: quanti liberi adesso, che percentuale, quanti in attesa.`,
    red: ['Qualcuno ancora in attesa dopo la correzione.'],
  },
  // ------------------------------------------------------------------ W8.2
  'chW8-m2|Le zone': {
    why: `Prima di cambiare un record bisogna sapere in quale zona sta e come è salvata. Una zona integrata in Active Directory si copia da sola sugli altri controller; una zona normale no.`,
    look: `Per ogni zona guarda il nome, se è salvata in Active Directory (IsDsIntegrated) e se è una zona inversa, quella che va dagli indirizzi ai nomi.`,
  },
  'chW8-m2|I record A': {
    why: `Il sintomo dice "il nome porta da un'altra parte". Si legge cosa c'è scritto davvero nella rubrica per quel nome, prima di dare la colpa alla stampante o ai PC.`,
    look: `Per ogni record leggi il nome, l'indirizzo in RecordData e il Timestamp: 0 vuol dire scritto a mano, una data vuol dire registrato da solo dal dispositivo.`,
    red: ['Un record scritto a mano per un dispositivo appena sostituito: nessuno l\'ha aggiornato.'],
  },
  'chW8-m2|Chi risponde': {
    why: `Prima di far puntare un nome a un indirizzo nuovo si verifica che a quell'indirizzo ci sia davvero il dispositivo. Correggere il DNS verso un indirizzo sbagliato sposta solo il problema.`,
    look: `Se arriva una risposta, guarda il tempo in millisecondi: in una rete locale è di pochi ms. Se il ping non torna, non toccare ancora il DNS.`,
  },
  'chW8-m2|Via il record vecchio': {
    why: `Un record A non si modifica: si toglie quello vecchio e si aggiunge quello nuovo. Toglierlo per primo evita di lasciare in giro due risposte diverse per lo stesso nome.`,
    look: `Se il comando riesce non scrive niente. Senza l'opzione che salta la conferma, il gioco mostra la domanda e non toglie niente.`,
    red: ['Togliere un record SRV o NS: rompe il dominio.'],
  },
  'chW8-m2|Il record nuovo': {
    why: `Senza il record nuovo il nome non esiste più e nessuno stampa: va aggiunto subito dopo aver tolto il vecchio, con l'indirizzo che hai appena verificato.`,
    look: `Se il comando riesce non scrive niente. Se il gioco ti avvisa che ci sono due record per lo stesso nome, hai saltato il passo precedente.`,
    red: ['Due record A per lo stesso nome con indirizzi diversi: il DNS li alterna.'],
  },
  'chW8-m2|La prova del PC': {
    why: `La verifica si fa con la stessa domanda che fanno i PC, non rileggendo la rubrica. Se la risposta è giusta qui, i PC la riceveranno appena scade la loro cache.`,
    look: `Leggi IPAddress: deve essere il nuovo indirizzo. Leggi anche il TTL: è il tempo per cui i PC si tengono in memoria la risposta.`,
    red: ['La risposta vecchia: il record non è cambiato, o stai interrogando un altro DNS.'],
  },
  'chW8-m2|L\'alias del gestionale': {
    why: `Un alias che punta al nome del server, invece che al suo indirizzo, si aggiorna da solo quando il server cambia indirizzo. È un record in meno da ricordare il giorno del trasloco.`,
    look: `Se il comando riesce non scrive niente. Se esiste già un record con quel nome, il gioco ti ferma: un CNAME non può convivere con altri record dello stesso nome.`,
  },
  'chW8-m2|Come si trova il dominio': {
    why: `I record SRV sono il motivo per cui i PC del dominio devono usare il DNS del server. Sapere cosa contengono spiega errori come "dominio non trovato" e quali porte il firewall deve lasciare aperte.`,
    look: `In RecordData i numeri tra parentesi quadre sono, nell'ordine, priorità, peso, porta e nome del server. Leggi la porta di ogni servizio.`,
    red: ['Record SRV che puntano a un server che non esiste più: i PC cercano un controller spento.'],
  },
  // ------------------------------------------------------------------ W8.3
  'chW8-m3|Il file grezzo': {
    why: `Prima di dare un file a un comando si guarda com'è fatto davvero. Il separatore, le righe vuote, i caratteri strani decidono se il comando leggerà i dati giusti o un'unica colonna di testo.`,
    look: `Guarda la prima riga, con i nomi delle colonne, e il carattere che separa i campi. Guarda se ci sono campi vuoti: due separatori di fila.`,
    red: ['Due separatori uno dopo l\'altro: un campo vuoto.', 'Spazi o accenti nella colonna dei nomi utente.'],
  },
  'chW8-m3|Da righe a oggetti': {
    why: `Trasformare le righe in oggetti permette di filtrarle, controllarle e usarle una per una in un ciclo. Con il separatore sbagliato PowerShell vede una sola colonna e tutto il resto non funziona.`,
    look: `Devi vedere una tabella con una colonna per ogni campo. Se vedi una sola colonna con dentro i punti e virgola, il separatore è sbagliato.`,
  },
  'chW8-m3|Il reparto mancante': {
    why: `Un campo vuoto oggi diventa un account senza reparto domani: niente gruppi giusti, niente cartelle, una telefonata lunedì mattina. Si trova adesso, con un filtro, non leggendo a occhio dieci righe.`,
    look: `Il filtro tiene solo le righe dove il campo è uguale a niente. Leggi la colonna Utente della riga che resta.`,
  },
  'chW8-m3|Il doppione': {
    why: `Un nome utente già usato fa fallire la creazione di quella riga, o peggio, in uno script scritto male, modifica l'account di un'altra persona. Si controlla prima, riga per riga.`,
    look: `Per le righe con un nome libero non esce niente. Se esce un account, leggi il nome completo: è la persona nuova o qualcuno che c'è già?`,
    red: ['Un account che esce con un nome diverso da quello del CSV: lo stesso nome utente è di un\'altra persona.'],
  },
  'chW8-m3|La prova generale': {
    why: `Uno script sbagliato crea dieci account sbagliati in un secondo, e poi vanno corretti uno per uno. La prova generale mostra cosa succederebbe senza toccare niente.`,
    look: `Leggi ogni riga: il nome completo dopo CN= e la OU dopo. Il nome è scritto bene? La OU è quella dove arrivano le regole della Sede?`,
    red: ['CN=Users nel percorso: gli account finirebbero nel contenitore predefinito.', 'Nomi con pezzi vuoti o strani: una colonna letta male.'],
  },
  'chW8-m3|Adesso davvero': {
    why: `Dopo la prova si lancia lo stesso comando senza l'opzione di prova. Gli errori di una riga non fermano le altre: vanno letti tutti, perché ognuno dice quale persona è rimasta senza account.`,
    look: `Le righe andate bene non scrivono niente. Ogni riga rossa è una persona: leggi il motivo tra parentesi.`,
    red: ['Più errori di quelli che ti aspettavi: un problema nei dati che il controllo non aveva visto.'],
  },
  'chW8-m3|Marco Rossi': {
    why: `La riga fallita si sistema a mano, con un nome utente libero e la stessa convenzione dell'azienda. Rilanciare tutto lo script creerebbe solo nove errori in più.`,
    look: `Se il comando riesce non scrive niente. Ricontrolla con Get-ADUser che reparto e OU siano giusti.`,
  },
  'chW8-m3|Il reparto di Giulia': {
    why: `Il reparto mancante va riempito appena si sa quello giusto. È il dato che le regole e i gruppi usano per decidere cosa vede quella persona.`,
    look: `Se il comando riesce non scrive niente. Puoi verificare con Get-ADUser e -Properties Department.`,
  },
  'chW8-m3|La conta del magazzino': {
    why: `Un numero finale è il controllo più rapido su uno script: se ti aspetti un certo totale e ne esce un altro, qualcuno è stato saltato o creato due volte.`,
    look: `Leggi Count. Prima di guardarlo, contali tu: quelli che c'erano già più quelli nuovi di quel reparto. Poi confronta i due numeri.`,
  },
  // ------------------------------------------------------------------ W8.4
  'chW8-m4|Lo script': {
    why: `Uno script fa tutto quello che può fare chi lo lancia. Leggerlo riga per riga dice cosa è stato cambiato sul server, e quindi cosa va rimesso a posto e cosa cercare.`,
    look: `Leggi ogni riga e chiediti cosa fa: cambia un'impostazione di sicurezza? Scarica qualcosa? Lo fa ripartire a ogni avvio? Annota i percorsi che compaiono.`,
    red: ['Righe che spengono o limitano l\'antivirus.', 'Un download da un indirizzo sconosciuto.', 'Un\'attività pianificata all\'avvio come SYSTEM.'],
  },
  'chW8-m4|Lo stato di Defender': {
    why: `Dopo uno script sospetto si controlla subito se l'antivirus fa ancora il suo lavoro. Un antivirus spento o con firme vecchie è la prima cosa che un malware sistema a suo favore.`,
    look: `Leggi se la protezione in tempo reale è attiva, quanti giorni hanno le firme e quando è finita l'ultima scansione.`,
    red: ['RealTimeProtectionEnabled False su un server.', 'Firme vecchie di più di qualche giorno.'],
  },
  'chW8-m4|Protezione accesa': {
    why: `Finché la protezione in tempo reale è spenta, qualsiasi file nuovo entra senza controlli. Si riaccende per prima, prima ancora di cercare cosa è entrato.`,
    look: `Se il comando riesce non scrive niente. Il valore da dare è il contrario di quello che ti aspetteresti: disattivare il monitoraggio, falso.`,
  },
  'chW8-m4|L\'esclusione': {
    why: `Un'esclusione dice all'antivirus di non guardare in una cartella. Se lì dentro c'è il malware, la scansione passa sopra senza vederlo: va tolta prima di scansionare.`,
    look: `Nelle impostazioni leggi la riga delle cartelle escluse. Togli solo quella che non sai giustificare.`,
    red: ['Esclusioni su cartelle di sistema o di programmi sconosciuti.', 'Esclusioni che nessuno nel team ricorda di aver messo.'],
  },
  'chW8-m4|Firme nuove': {
    why: `Le firme sono le foto segnaletiche dei malware conosciuti. Con quelle di nove giorni fa, l'antivirus non riconosce niente di quello che è uscito dopo.`,
    look: `Se il comando riesce non scrive niente. Puoi ricontrollare l'età delle firme nello stato di Defender.`,
  },
  'chW8-m4|La scansione': {
    why: `Solo adesso, con la protezione accesa, nessuna esclusione e firme nuove, una scansione dice qualcosa di affidabile. Quella rapida guarda i posti dove i malware si nascondono di solito.`,
    look: `Leggi il risultato: quante minacce trovate. Se il gioco ti avvisa che le firme sono vecchie o ci sono cartelle escluse, hai saltato un passo.`,
  },
  'chW8-m4|Cosa c\'era': {
    why: `Il nome della minaccia dice di che tipo di malware si tratta, e quindi cosa può aver fatto: rubare dati, cifrare file, usare il computer per altri scopi. Cambia cosa scrivi al cliente.`,
    look: `Leggi ThreatName: la parte prima dei due punti è la categoria, quella dopo la barra la famiglia. Guarda anche il percorso del file in Resources.`,
    red: ['Un file infetto in una cartella che lo script aveva escluso dai controlli.'],
  },
  'chW8-m4|In quarantena': {
    why: `La minaccia va tolta, ma non è la fine del lavoro: chi l'ha installata aveva i poteri di amministratore, e potrebbe aver lasciato altro. Da qui si cercano le tracce.`,
    look: `Se il comando riesce non scrive niente. Get-MpThreat non deve mostrare più niente di attivo.`,
  },
  // ------------------------------------------------------------------ W8.5
  'chW8-m5|La sveglia del malware': {
    why: `Un malware che vuole sopravvivere al riavvio si crea un'attività pianificata. Togliere il file non basta se resta qualcosa che prova a rilanciarlo a ogni avvio.`,
    look: `Guarda le attività nella radice: sono quelle aggiunte da qualcuno. Per ognuna chiediti chi l'ha creata e cosa lancia, non come si chiama.`,
    red: ['Un nome che imita Windows o un programma noto.', 'Un programma lanciato da ProgramData o da una cartella utente, all\'avvio, come SYSTEM.'],
  },
  'chW8-m5|Via la sveglia': {
    why: `L'attività è la persistenza dello script del forum: tolta lei, anche se un pezzo del malware fosse rimasto, al prossimo avvio nessuno lo rilancia.`,
    look: `Leggi la riga di conferma. Se il nome è scritto male, schtasks risponde che non trova il file.`,
  },
  'chW8-m5|I criteri, ambito per ambito': {
    why: `I criteri degli script si possono impostare in più posti, e vince il primo definito dall'alto. Guardarli tutti insieme dice qual è quello che conta e chi l'ha cambiato.`,
    look: `Leggi ogni ambito, dall'alto: Process, CurrentUser, LocalMachine. Undefined vuol dire che quell'ambito non decide.`,
    red: ['Bypass o Unrestricted su LocalMachine: qualsiasi script parte, anche scaricato.'],
  },
  'chW8-m5|Di nuovo RemoteSigned': {
    why: `RemoteSigned lascia partire gli script scritti sul server e blocca quelli scaricati non firmati. È il valore giusto per un server, e quello che lo script del forum aveva tolto.`,
    look: `Se il comando riesce non scrive niente. Ricontrolla con la lista degli ambiti: LocalMachine deve mostrare il valore nuovo.`,
  },
  'chW8-m5|Il blocco': {
    why: `Provare a lanciare lo script mostra il criterio al lavoro: un file arrivato per email viene trattato come scaricato. È la prova che la cintura di sicurezza è di nuovo allacciata.`,
    look: `Leggi l'errore: dice il file e il motivo. Non è un guasto dello script, è il criterio che fa il suo lavoro.`,
  },
  'chW8-m5|Leggere e sbloccare': {
    why: `Prima di togliere il segno del web si legge il file e si decide se ci si fida, anche se viene da un collega. Solo dopo si sblocca, quel file e nessun altro.`,
    look: `Leggi ogni riga dello script: cosa copia, da dove, dove. Se il comando di sblocco riesce non scrive niente.`,
    red: ['Una riga che non capisci: si chiede a chi l\'ha scritto prima di sbloccare.'],
  },
  'chW8-m5|Il primo backup': {
    why: `Lo script si prova a mano una volta, guardando l'output, prima di affidarlo a un'attività notturna dove nessuno vedrà gli errori.`,
    look: `Leggi il riepilogo di robocopy: quante cartelle e quanti file copiati, e la colonna degli errori. Poi la riga finale dello script.`,
    red: ['File non riusciti nel riepilogo di robocopy.', 'L\'unità di destinazione che non c\'è: il disco di backup è scollegato.'],
  },
  // ------------------------------------------------------------------ W8.6
  'chW8-m6|Ogni notte alle due': {
    why: `Un backup che dipende da qualcuno che si ricorda di lanciarlo prima o poi non viene fatto. L'attività pianificata lo fa partire da sola, di notte, con un account che non scade e non ha bisogno di nessuno collegato.`,
    look: `Leggi la riga di conferma. Se manca l'utente, il gioco ti avvisa che l'attività girerebbe solo quando sei collegato.`,
    red: ['Un\'attività di backup che gira con l\'account di una persona: quando cambia password o se ne va, il backup si ferma.'],
  },
  'chW8-m6|La prova': {
    why: `Un'attività mai partita non è provata. Lanciarla subito mostra adesso un errore che altrimenti scopriresti il giorno in cui serve il backup.`,
    look: `Un'attività pianificata non apre finestre: se il comando riesce non scrive niente. Il risultato si legge con il comando successivo.`,
  },
  'chW8-m6|Com\'è andata': {
    why: `LastTaskResult è il voto dell'ultima esecuzione. Controllarlo è la differenza tra "il backup c'è" e "il backup dovrebbe esserci".`,
    look: `Leggi LastRunTime, LastTaskResult e NextRunTime. Il valore che vuol dire tutto bene è il più piccolo possibile; quello che vuol dire "mai eseguita" è lungo sei cifre.`,
    red: ['Un valore diverso da quello di successo dopo un\'esecuzione.', 'NumberOfMissedRuns maggiore di zero: il server era spento all\'ora giusta.'],
  },
  'chW8-m6|Chi ha le chiavi': {
    why: `Chi è negli amministratori del dominio può fare tutto, ovunque. Sapere chi c'è dice quanti account, se rubati o usati male, possono rompere l'azienda.`,
    look: `Per ogni membro chiediti: è un account usato solo per amministrare? Questa persona amministra davvero? Lavora ancora qui?`,
    red: ['Account di tutti i giorni, con posta e Internet, tra gli amministratori.', 'Tecnici o fornitori con il contratto chiuso.'],
  },
  'chW8-m6|Meno chiavi in giro': {
    why: `Ogni account in meno tra gli amministratori è una porta in meno per chi attacca. Chi non amministra non perde niente del suo lavoro quotidiano.`,
    look: `Se il comando riesce non scrive niente. Ricontrolla i membri del gruppo: devono restare solo gli account che amministrano davvero.`,
  },
  'chW8-m6|Il vecchio tecnico': {
    why: `Un account di chi non lavora più qui è un account che nessuno controlla: se la sua password gira, nessuno se ne accorge. Togliergli il gruppo non basta, va spento.`,
    look: `Se il comando riesce non scrive niente. Puoi verificare con Get-ADUser che Enabled sia False.`,
  },
  'chW8-m6|La password di quel PC': {
    why: `Con LAPS ogni PC ha la sua password di amministratore locale, diversa e temporanea. Per entrare su un PC con l'account locale si legge la sua, invece di usare una password uguale per tutti.`,
    look: `Leggi la password, quando è stata cambiata e quando scade. Senza l'opzione per il testo in chiaro vedi solo il tipo dell'oggetto.`,
    red: ['Un PC senza password LAPS: i criteri non gli sono arrivati, forse è nella OU sbagliata.'],
  },
  'chW8-m6|Da lontano': {
    why: `Verificare da remoto evita di attraversare l'edificio per un servizio fermo. Si guarda prima, poi si agisce: magari il problema è un altro.`,
    look: `Leggi lo stato del servizio e la colonna che dice da quale PC arriva la risposta. Se il PC non risponde, il problema è prima della stampante.`,
  },
  'chW8-m6|Riparti': {
    why: `Lo stesso canale che serve a guardare serve ad agire. Riavviare il servizio da remoto chiude il ticket in un minuto, senza mandare nessuno al magazzino.`,
    look: `Se il comando riesce non scrive niente. Ricontrolla lo stato con il comando di prima: deve essere cambiato rispetto a prima.`,
    red: ['Un servizio che si ferma di nuovo poco dopo: va guardato il registro eventi di quel PC.'],
  },
};
