// Briefing del capitolo W9 · Una settimana al supporto (la coda e le priorità, le persone, la
// documentazione e la base di conoscenza, l'escalation e il Mac, il turno del venerdì).
import type { Brief } from '../../game/types';

export const BRIEFS_W9: Record<string, Brief> = {
  // ------------------------------------------------------------------ W9.1
  'chW9-m1|La coda di lunedì': {
    why: `Prima di lavorare su un ticket si guarda tutta la coda: quanti sono, in che stato, chi li ha mandati. Solo così si decide da dove cominciare, invece di prendere il primo che capita o quello di chi chiama più forte.`,
    look: `Conta le righe. Poi guarda le colonne State e Priority: ticket nuovi e senza priorità vuol dire che nessuno li ha ancora letti e valutati.`,
    red: ['Ticket "da valutare" da molto tempo: l\'orologio del cliente gira anche se non si vede.', 'Ticket senza nessuno assegnato.'],
  },
  'chW9-m1|Leggere prima di valutare': {
    why: `La priorità dipende da dettagli che stanno nel messaggio dell'utente: quante persone sono ferme, se c'è una scadenza, se si lavora piano o non si lavora per niente. Il titolo da solo non basta mai.`,
    look: `Leggi la Description fino in fondo. Cerca due cose: quanto lavoro è fermo (l'impatto) e se c'è un'ora o un evento che rende tutto più grave (l'urgenza).`,
    red: ['Un orario nel messaggio: "alle 11", "prima del pranzo", "oggi c\'è la consegna".', 'Parole come "nessuno", "tutti", "tutto lo studio": l\'impatto è alto.'],
  },
  'chW9-m1|Il primo: 4101': {
    why: `Impatto e urgenza trasformano un'impressione in una priorità che tutti capiscono allo stesso modo. Dalla priorità dipendono i tempi promessi al cliente: sbagliarla vuol dire arrivare tardi dove serviva arrivare subito.`,
    look: `Dopo il comando LumenDesk scrive la priorità calcolata e quanto manca alla prima risposta. Controlla che il risultato abbia senso rispetto a quello che hai letto.`,
    red: ['Un ticket con tutto l\'ufficio fermo che finisce in fondo alla coda.', 'Una prima risposta che scade fra pochi minuti.'],
  },
  'chW9-m1|Gli altri quattro': {
    why: `Una coda valutata tutta insieme si confronta: si vede chi passa davanti e perché. Lasciare qualche ticket "da valutare" vuol dire non vedere le sue scadenze, e scoprirle quando sono già passate.`,
    look: `Leggi ogni ticket prima di decidere. Impatto: quante persone, quanto lavoro fermo. Urgenza: quanto in fretta peggiora. Dopo ogni comando, guarda la priorità e la scadenza che LumenDesk scrive.`,
    red: ['Una sola persona ferma ma con una scadenza vicina: impatto medio, urgenza alta.', 'Una richiesta di una cosa nuova trattata come un guasto urgente.'],
  },
  'chW9-m1|Chi scade per primo': {
    why: `L'ordine giusto della coda non è quello di arrivo: è quello delle scadenze. Ordinare per tempo rimasto mostra subito chi rischia di aspettare più di quanto il contratto promette.`,
    look: `DueMin è il tempo che manca in minuti: i numeri negativi sono scadenze già passate e finiscono in cima. Leggi anche la colonna Due, che lo dice a parole.`,
    red: ['Una prima risposta già scaduta: il cliente aspetta senza sapere niente.', 'Un P2 sopra un P1 perché è più vecchio: succede, e va gestito subito.'],
  },
  'chW9-m1|Il P1 è tuo': {
    why: `Un ticket senza un nome è di tutti, cioè di nessuno. Prenderlo in carico dice al resto della squadra chi ci sta lavorando, così nessuno lo fa due volte e nessuno lo dimentica.`,
    look: `Se il comando riesce, LumenDesk ricorda la priorità e la scadenza. Ricontrolla con Get-Ticket: State deve dire InProgress e AssignedTo il tuo nome.`,
    red: ['Due tecnici sullo stesso ticket senza saperlo.', 'Un P1 ancora in stato New dopo diversi minuti.'],
  },
  // ------------------------------------------------------------------ W9.2
  'chW9-m2|La storia di Marchi': {
    why: `Prima di rispondere a una persona arrabbiata si legge la sua storia. Un guasto che torna è un fatto diverso da un guasto nuovo: cambia il tono della risposta e cambia la priorità.`,
    look: `Il filtro per Caller mostra anche i ticket già risolti. Conta le righe e leggi i titoli: quali parlano dello stesso problema?`,
    red: ['Lo stesso titolo, o quasi, ripetuto a distanza di pochi giorni.', 'Un cliente che ha già scritto più volte e ha ricevuto ogni volta la stessa non-soluzione.'],
  },
  'chW9-m2|Cosa è stato fatto': {
    why: `Se il guasto è tornato, la soluzione di prima non ha funzionato. Leggerla dice cosa non rifare, e cosa è già stato provato. Se non c'è scritto niente di utile, lo scopri adesso e non davanti al cliente.`,
    look: `Guarda Cause, Solution e le note: c'è scritto cosa è successo e cosa è stato fatto, con i passi e una verifica? Oppure solo una parola?`,
    red: ['Causa "boh", note di una parola, nessuna verifica.', 'Un ticket chiuso senza nessuna risposta all\'utente.'],
  },
  'chW9-m2|Rispondere a Marchi': {
    why: `La prima risposta calma la persona e ferma l'orologio dello SLA. Una risposta con gergo, senza un tempo o con un tono da rimprovero fa arrabbiare di più chi è già arrabbiato.`,
    look: `Dopo l'invio LumenDesk segnala tre cose: parole tecniche, tempo mancante, tono da rimprovero. Se ti avvisa, scrivi una risposta migliore: conta l'ultima.`,
    red: ['"Appena possibile" invece di un orario.', 'Parole come driver, firmware, servizio: per l\'utente sono rumore.', 'Promettere una soluzione prima di conoscere la causa.'],
  },
  'chW9-m2|La nota per chi passa alle 15': {
    why: `Chi interviene dopo di te parte dalla tua nota. Se ci sono i fatti giusti, arriva con l'attrezzo giusto; se non ci sono, rifà le stesse domande al cliente, che si arrabbia di nuovo.`,
    look: `Se il comando riesce non scrive niente. Ricontrolla con Get-Ticket e l'Id: la nota compare in Notes come nota di lavoro, visibile solo ai tecnici.`,
    red: ['Note con opinioni ("utente confuso") invece che fatti.', 'Note senza ipotesi: chi legge non sa da dove partire.'],
  },
  'chW9-m2|Quanto è urgente': {
    why: `Un guasto che si ripete pesa più della prima volta: la persona perde lavoro ogni giorno e la fiducia nel supporto cala. La priorità deve rispecchiare anche questo, non solo il singolo spegnimento.`,
    look: `Dopo il comando LumenDesk scrive priorità e scadenza. Siccome hai già risposto, la scadenza ora è quella della risoluzione: entro quando il PC deve smettere di spegnersi.`,
    red: ['Un guasto ricorrente lasciato in fondo alla coda.', 'Una scadenza di risoluzione che arriva dopo la fine della giornata lavorativa.'],
  },
  'chW9-m2|Le domande a Luca': {
    why: `Con un ticket senza dettagli non si può lavorare. Poche domande precise fanno risparmiare ore di tentativi, e "in attesa" ferma l'orologio solo quando il tempo dipende davvero dall'utente.`,
    look: `Dopo la risposta, il cambio di stato deve riuscire: LumenDesk lo rifiuta se non hai scritto perché aspetti. Ricontrolla che State sia OnHold e che la Due dica in attesa.`,
    red: ['Un ticket in attesa senza nessuna domanda all\'utente.', 'Troppe domande insieme: l\'utente risponde solo alla prima.'],
  },
  // ------------------------------------------------------------------ W9.3
  'chW9-m3|Qualcuno l\'ha già risolto': {
    why: `Prima di indagare da zero si cerca se il problema è già stato risolto. Un articolo della base di conoscenza trasforma un'ora di prove in cinque minuti, e la soluzione è quella che ha già funzionato.`,
    look: `Search-KB elenca gli articoli che contengono tutte le parole cercate: Id, titolo e parole chiave. I codici d'errore sono le ricerche migliori perché non hanno sinonimi.`,
    red: ['Nessun risultato con il codice esatto: forse il problema è nuovo, e merita un articolo quando lo risolvi.', 'Tanti articoli diversi per lo stesso sintomo: la base di conoscenza va riordinata.'],
  },
  'chW9-m3|Leggere l\'articolo': {
    why: `Un articolo si legge tutto prima di applicarlo: il sintomo deve essere proprio il tuo, e la verifica alla fine dice come capire se ha funzionato. Applicare mezzo articolo è come seguire mezza ricetta.`,
    look: `Leggi Text nell'ordine: sintomo, causa, soluzione, verifica. Confronta il sintomo con quello del ticket: corrisponde davvero?`,
    red: ['Un articolo senza verifica: non sai quando hai finito.', 'Un sintomo simile ma non uguale: la soluzione potrebbe non c\'entrare.'],
  },
  'chW9-m3|Dillo a Luca': {
    why: `L'utente deve sapere che il problema è risolto e perché, con parole sue, e cosa fare se torna. Senza questa risposta il ticket è chiuso per te ma ancora aperto per lui.`,
    look: `Dopo l'invio guarda gli avvisi di LumenDesk: se segnala parole tecniche, riscrivi la risposta in modo che la capisca chi non sa cosa sia un controller di dominio.`,
    red: ['Spiegare la causa con il nome del protocollo invece che con quello che l\'utente ha visto.', 'Nessuna indicazione su cosa fare se il problema torna.'],
  },
  'chW9-m3|La chiusura che serve': {
    why: `Una chiusura con causa, passi e verifica serve a chi incontrerà di nuovo lo stesso guasto, magari tu fra sei mesi. Una chiusura vaga è il motivo per cui lo stesso problema torna e nessuno sa cosa era stato fatto.`,
    look: `Se LumenDesk rifiuta, leggi il motivo: troppo vago, manca la verifica, l'utente non ha ancora la risposta. Correggi quello e riprova.`,
    red: ['Soluzioni di una parola.', 'Nessun riferimento ai comandi usati o all\'articolo seguito.'],
  },
  'chW9-m3|Cosa si ripete': {
    why: `Gli incidenti singoli si risolvono; quelli che si ripetono nascondono un problema con una causa comune. Raggruppare i ticket risolti per categoria fa vedere dove conviene cercare la causa vera.`,
    look: `Group-Object mette in Count quanti ticket ci sono per ogni Category. Confronta i numeri: una categoria molto più alta delle altre è un problema da segnalare.`,
    red: ['La stessa categoria da clienti diversi con lo stesso sintomo.', 'Una categoria che cresce di settimana in settimana.'],
  },
  'chW9-m3|L\'articolo sulle stampe': {
    why: `Un problema che si ripete va scritto una volta per tutte, in modo che il prossimo tecnico lo risolva subito. L'articolo vale tanto quanto è facile da trovare e da seguire.`,
    look: `Se l'articolo viene accettato LumenDesk ti dice il suo Id. Prova a ritrovarlo con Search-KB usando le parole che userebbe un utente.`,
    red: ['Un titolo con il nome tecnico invece del sintomo: nessuno lo troverà.', 'Un testo senza la verifica finale.'],
  },
  // ------------------------------------------------------------------ W9.4
  'chW9-m4|L\'allarme delle tre': {
    why: `Un allarme automatico va letto prima di essere chiuso o sbloccato: orari, account e computer dicono se è un utente distratto o qualcuno che prova le password. La differenza decide chi deve occuparsene.`,
    look: `Nella Description cerca il Nome computer chiamante: è il PC da cui arrivano i tentativi. Guarda anche gli orari e quanti account diversi sono coinvolti.`,
    red: ['Più account di persone diverse bloccati in pochi secondi.', 'Tentativi a ufficio chiuso, di notte.', 'Lo stesso computer chiamante per tutti gli account.'],
  },
  'chW9-m4|Alla sicurezza, con i fatti': {
    why: `Un sospetto attacco non è un lavoro da primo livello: la sicurezza deve saperlo subito e con tutti i fatti. Sbloccare gli account o toccare il PC può aiutare l'attaccante e cancellare le prove.`,
    look: `Se la nota è troppo corta il passaggio viene rifiutato. Dopo il passaggio, Group deve essere Sicurezza e la nota deve comparire tra le Notes del ticket.`,
    red: ['Un passaggio senza orari, account e computer.', 'La tentazione di sbloccare tutti "per far lavorare la gente".'],
  },
  'chW9-m4|Al fornitore': {
    why: `Un pezzo in garanzia lo ripara il fornitore: aprirlo da soli fa perdere la garanzia. Il fornitore ha bisogno di dati precisi, e l'utente deve sapere subito quanto starà senza il suo portatile.`,
    look: `Dopo il passaggio Group deve essere Fornitore. Dopo la risposta, LumenDesk non deve segnalare tempi mancanti: Marta deve sapere quando.`,
    red: ['Un PC spedito con il disco pieno di dati del cliente e senza backup.', 'Un utente lasciato giorni senza portatile e senza notizie.'],
  },
  'chW9-m4|Il programma con l\'orologio': {
    why: `Gli utenti descrivono le icone e quello che vedono, non i nomi dei programmi. Riconoscere il programma dalla descrizione è il primo passo per capire il guasto, anche su un sistema che non è Windows.`,
    look: `Leggi la descrizione di Ada: cerca la frase sull'icona e su cosa fa il programma. Poi confronta con le app del Mac che hai appena visto nella lezione.`,
    red: ['Un backup fermo da giorni: se il disco del Mac si rompe oggi, si perdono dieci giorni di lavoro.', 'Un disco di backup usato anche come archivio.'],
  },
  'chW9-m4|Rispondere ad Ada': {
    why: `Prima di proporre una soluzione serve un'informazione che solo Ada ha. Una domanda semplice e un appuntamento preciso le danno un motivo per rispondere e la certezza che il problema sarà seguito.`,
    look: `Dopo l'invio guarda gli avvisi: niente parole tecniche e un orario. Se LumenDesk segnala qualcosa, riscrivi la risposta.`,
    red: ['Istruzioni lunghe e tecniche via email a chi non è del mestiere.', 'Nessun appuntamento: il backup resta fermo un altro giorno.'],
  },
  // ------------------------------------------------------------------ W9.5
  'chW9-m5|Da dove si comincia': {
    why: `Anche in un turno da soli si parte dalla coda ordinata per scadenza. Il primo ticket da prendere è quello con meno tempo, non il più facile né quello del cliente più simpatico.`,
    look: `Guarda la prima riga dopo l'ordinamento e la colonna Due: quanto manca alla prima risposta?`,
    red: ['Una prima risposta che scade fra pochi minuti.', 'Un ticket facile preso per primo solo perché è facile.'],
  },
  'chW9-m5|Sergio torna al lavoro': {
    why: `Un account si sblocca solo quando la causa del blocco è tolta, altrimenti si riblocca dopo pochi minuti. Poi la risposta e la chiusura documentata, come in ogni ticket.`,
    look: `Prima dello sblocco guarda LockedOut, BadLogonCount e PasswordLastSet: la storia di Sergio torna? Dopo, LockedOut deve essere False e il ticket risolto.`,
    red: ['Tentativi sbagliati arrivati dopo che l\'utente dice di aver aggiornato tutto: c\'è un altro dispositivo.', 'Tanti account bloccati insieme: non è un caso da sbloccare.'],
  },
  'chW9-m5|La stampante del magazzino': {
    why: `Se gli altri stampano e uno solo no, la stampante funziona: il guasto è su quel PC. Il comando remoto evita di andare in magazzino e risolve in un minuto, ma la verifica resta obbligatoria.`,
    look: `Il primo comando mostra lo stato del servizio sul PC remoto, con PSComputerName. Dopo l'avvio deve essere Running. Poi risposta e chiusura con la verifica.`,
    red: ['Il servizio che si ferma di nuovo poco dopo: va guardato il registro eventi di quel PC.', 'Lo stesso guasto su tanti PC diversi: c\'è un problema da segnalare.'],
  },
  'chW9-m5|Un no gentile': {
    why: `I permessi non li decide chi li chiede né il tecnico, ma il responsabile. Eseguire subito la richiesta darebbe a una persona accesso a dati riservati che forse non le servono.`,
    look: `Dopo la risposta il cambio di stato deve riuscire. Ricontrolla che State sia OnHold e che nel gruppo Amministrazione non sia cambiato niente.`,
    red: ['Richieste di accesso a dati riservati motivate in modo vago.', 'Richieste che arrivano dalla persona stessa, senza nessun responsabile in copia.'],
  },
  'chW9-m5|consegne.dama.local': {
    why: `Un alias rende la vita più facile agli utenti e segue il server se un giorno cambia. Si crea, si prova da un client e solo dopo si risponde e si chiude: la verifica entra nella soluzione.`,
    look: `Resolve-DnsName deve rispondere con l'indirizzo del server delle consegne. Se risponde un altro indirizzo, o niente, l'alias punta al nome sbagliato.`,
    red: ['Un alias che punta a un nome che non esiste.', 'Un nome già usato da un altro record.'],
  },
  'chW9-m5|Il conto del venerdì': {
    why: `A fine turno si fa il conto: quanto lavoro è arrivato, quanto è chiuso, quanto aspetta. I numeri della settimana fanno vedere i problemi ricorrenti e servono a parlarne con il cliente.`,
    look: `Measure-Object conta i ticket risolti nella riga Count. Confrontalo con quelli arrivati stamattina: quanti mancano, e perché?`,
    red: ['Ticket in attesa senza un motivo scritto.', 'Ticket chiusi senza risposta all\'utente.'],
  },
};
