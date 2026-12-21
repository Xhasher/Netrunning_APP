// Briefing del capitolo W7 · Active Directory per l'help desk (il dominio e l'ora, gli account
// bloccati, il reset della password verificando chi chiama, chi se ne va, i criteri di gruppo).
import type { Brief } from '../../game/types';

export const BRIEFS_W7: Record<string, Brief> = {
  // ------------------------------------------------------------------ W7.1
  'chW7-m1|Chi sei': {
    why: `In un dominio la stessa persona può avere un account locale sul PC e uno del dominio, e le cartelle condivise si aprono solo con il secondo. Prima di cercare guasti si controlla con quale account si sta lavorando.`,
    look: `Leggi la parte prima della barra rovesciata: se c'è il nome del dominio l'account è quello aziendale, se c'è il nome del PC è un account locale che il dominio non conosce.`,
    red: ['Il nome del PC davanti all\'utente su un PC aziendale: qualcuno è entrato con un account locale.'],
  },
  'chW7-m1|Il controller di dominio': {
    why: `Quasi tutto in un dominio passa dal controller: password, cartelle, regole. Se il PC non lo trova, i sintomi sembrano mille problemi diversi. Verificare che risponda esclude subito il DNS e la rete dalle cause possibili.`,
    look: `Leggi il nome del controller, il suo indirizzo e le capacità nella riga Flags: KDC rilascia i biglietti d'accesso, TIMESERV è l'orologio ufficiale. Un errore al posto della risposta porta al DNS.`,
    red: ['ERROR_NO_SUCH_DOMAIN: il PC non trova il dominio, spesso per un DNS pubblico scritto a mano.'],
  },
  'chW7-m1|La cartella Sinistri': {
    why: `Riprodurre il problema con un comando dà un numero d'errore preciso, molto più utile del racconto dell'utente. Ogni numero porta a una causa diversa: permessi, rete, nome sbagliato o ora.`,
    look: `Leggi il numero dopo "Errore di sistema" e la frase sotto. 5 vuol dire permessi, 53 e 67 rete o nome, 85 lettera già usata. Questo è diverso da tutti questi.`,
    red: ['Un errore che parla di orario o data: il problema è l\'orologio, non la cartella.'],
  },
  'chW7-m1|Da dove prende l\'ora': {
    why: `In un dominio l'ora la decide il controller e i PC la copiano da lui. Se un PC usa un'altra fonte, il suo orologio va per conto suo e prima o poi esce dalla tolleranza di Kerberos.`,
    look: `Guarda la riga Origine: in un PC del dominio deve esserci il nome del controller. Guarda anche la data dell'ultima sincronizzazione riuscita: quanto è vecchia?`,
    red: ['Origine: Local CMOS Clock su un PC del dominio.', 'Ultima sincronizzazione di giorni o settimane fa.'],
  },
  'chW7-m1|Quanto è indietro': {
    why: `Sapere che l'ora è sbagliata non basta: serve sapere di quanto, per capire se spiega il problema. Kerberos tollera cinque minuti; una differenza più grande basta da sola a bloccare cartelle e posta.`,
    look: `Ogni riga è un campione: l'ora e la differenza in secondi rispetto al controller. Il segno più vuol dire che il controller è avanti, cioè il PC è indietro. Dividi per sessanta per avere i minuti.`,
    red: ['Una differenza oltre i trecento secondi: Kerberos rifiuta i biglietti.', 'Una differenza che cresce di campione in campione: l\'orologio interno sbanda.'],
  },
  'chW7-m1|L\'ora dal dominio': {
    why: `Correggere l'ora a mano cura il sintomo per un giorno. La correzione vera è dire al PC da chi prendere l'ora, così si riallinea da solo ogni volta. Senza rileggere la configurazione, il servizio continua con quella vecchia.`,
    look: `Se il comando va a buon fine risponde con una sola riga di conferma. Se manca l'opzione per rileggere la configurazione, il gioco te lo segnala.`,
  },
  'chW7-m1|Sincronizza': {
    why: `Il servizio Ora di Windows controlla la sorgente a intervalli: per non aspettare si chiede una sincronizzazione subito. È anche la prova che la configurazione è cambiata davvero.`,
    look: `Leggi l'ultima riga: una conferma vuol dire che il PC ha preso l'ora dal controller. Un messaggio sui dati dell'ora non disponibili vuol dire che la sorgente è ancora l'orologio locale.`,
    red: ['"Non erano disponibili dati sull\'ora": la configurazione non è stata applicata.'],
  },
  'chW7-m1|Di nuovo la cartella': {
    why: `Una correzione non è finita finché non si verifica che il problema dell'utente è sparito. Si ripete la stessa prova che falliva, nelle stesse condizioni.`,
    look: `Leggi la risposta: una conferma vuol dire che il file server ha accettato i biglietti. Un errore diverso da prima porta a una seconda causa, per esempio i permessi.`,
  },
  'chW7-m1|I biglietti': {
    why: `I biglietti Kerberos sono la prova concreta che l'autenticazione del dominio funziona. Vederli dopo la correzione chiude il cerchio: prima la cache era vuota, adesso deve contenere quelli giusti.`,
    look: `Guarda il numero nella riga dei ticket in cache, poi la riga Server di ogni biglietto: uno viene dal controller per chiederne altri, l'altro serve per le cartelle del file server.`,
    red: ['Cache vuota dopo un accesso riuscito a una cartella del dominio: qualcosa non usa Kerberos.'],
  },

  // ------------------------------------------------------------------ W7.2
  'chW7-m2|L\'account di Marta': {
    why: `Un account che si blocca ogni giorno non si sistema sbloccandolo ogni giorno. Le proprietà del blocco dicono quando sono arrivati i tentativi sbagliati e quando è cambiata la password: spesso bastano per capire chi sbaglia.`,
    look: `Confronta l'ora dell'ultimo tentativo sbagliato con l'orario in cui la persona è al PC, e con la data dell'ultimo cambio password. Un cambio recente e tentativi a orari strani indicano un dispositivo dimenticato.`,
    red: ['Tentativi sbagliati quando la persona non è in ufficio.', 'Blocchi iniziati subito dopo un cambio di password.'],
  },
  'chW7-m2|Le regole del blocco': {
    why: `Le regole del blocco dicono quanto è facile arrivarci e quanto dura. Servono per capire i numeri che vedi negli account, e per spiegare agli utenti perché dopo pochi errori restano fuori.`,
    look: `Leggi LockoutThreshold (quanti tentativi), LockoutDuration (per quanto) e LockoutObservationWindow (in quanto tempo si contano). Guarda anche lunghezza minima e scadenza delle password.`,
    red: ['Una soglia a zero: il blocco è spento e chiunque può provare password all\'infinito.'],
  },
  'chW7-m2|Chi altro è bloccato': {
    why: `Un account bloccato è un problema di una persona; tanti account bloccati insieme sono un segnale. Prima di occuparti del ticket singolo guardi il quadro intero, per non perderti un attacco in corso.`,
    look: `Conta gli account e guarda chi sono: stesso ufficio o uffici diversi? Persone che erano al lavoro, o no? Annota i nomi: ti serviranno nel registro del controller.`,
    red: ['Più account di uffici diversi bloccati nello stesso momento.', 'Account bloccati a ufficio chiuso.'],
  },
  'chW7-m2|Da dove arrivano': {
    why: `Il controller annota ogni blocco con il nome del dispositivo da cui sono arrivati i tentativi. È l'unico modo per trovare la vera causa: un telefono, un PC dimenticato, o un attacco.`,
    look: `Nel messaggio completo cerca "Nome account" sotto Account bloccato e "Nome computer chiamante". Metti in fila gli orari: lo stesso dispositivo torna ogni giorno, oppure tanti account cadono in pochi secondi?`,
    red: ['Lo stesso chiamante che blocca un account ogni giorno: credenziali vecchie salvate.', 'Più account bloccati dallo stesso PC in pochi secondi: tentativi automatici.'],
  },
  'chW7-m2|Sblocca Marta': {
    why: `Lo sblocco serve solo dopo aver tolto la causa: altrimenti il dispositivo con la password vecchia blocca di nuovo l'account entro poco. Qui la causa è stata tolta, quindi si può riaprire.`,
    look: `Il comando non stampa niente se va a buon fine. Per controllare rileggi l'account con la proprietà del blocco: deve risultare False, e il contatore dei tentativi a zero.`,
  },
  'chW7-m2|Il PC delle 7:58': {
    why: `Chi si occupa di sicurezza deve ricevere fatti precisi, non impressioni. Sistema operativo e ultimo accesso al dominio dicono quanto è vulnerabile quel PC e se era acceso proprio nel momento dei blocchi.`,
    look: `Leggi la versione di Windows e confronta l'ora dell'ultimo accesso con l'ora dei blocchi. Guarda anche in quale OU sta il computer: dice a quale reparto appartiene.`,
    red: ['Un sistema operativo fuori supporto.', 'Un accesso al dominio pochi istanti prima di una raffica di tentativi falliti.'],
  },

  // ------------------------------------------------------------------ W7.3
  'chW7-m3|Il numero in directory': {
    why: `La richiesta arriva da un canale che non controlli: un numero sconosciuto e una mail personale. Prima di fare qualsiasi cosa recuperi dalla directory i contatti veri della persona, per poterla richiamare tu.`,
    look: `Leggi il ruolo, il numero interno e il cellulare registrati, e confrontali con quelli dati al telefono. Se non coincidono, il contatto valido è quello della directory, non quello di chi chiama.`,
    red: ['Un numero diverso da quello registrato, insieme a fretta e a una richiesta di mandare la password altrove.', 'Una richiesta "per conto del direttore" che salta le procedure.'],
  },
  'chW7-m3|Verifica Fabio': {
    why: `Anche una richiesta credibile si verifica con i dati della directory: il responsabile da chiamare e lo stato della password. Se il racconto della persona non torna con l'account, ci si ferma.`,
    look: `Il responsabile è nella proprietà Manager, scritto come indirizzo completo: leggi il nome dopo CN=. Controlla che la password risulti davvero scaduta, come ha detto Fabio.`,
    red: ['Un responsabile diverso da chi ha confermato la richiesta.', 'Una password non scaduta per chi dice di essere stato bloccato dalla scadenza.'],
  },
  'chW7-m3|Reimposta': {
    why: `Il reset dà all'utente una password temporanea scelta dal tecnico. Si fa senza conoscere quella vecchia e senza scrivere la nuova nel comando, perché resterebbe nella cronologia di PowerShell.`,
    look: `La console chiede la password due volte e la nasconde con gli asterischi. Nessun errore vuol dire che il reset è riuscito. Un errore di permessi vuol dire che l'account è fuori dalla tua delega.`,
    red: ['Un utente che ti detta la sua password vecchia "per aiutarti": non serve mai.'],
  },
  'chW7-m3|Da cambiare al primo accesso': {
    why: `La password temporanea la conosci tu, quindi non deve sopravvivere al primo accesso. Obbligare il cambio fa sì che la password vera la conosca solo l'utente.`,
    look: `Il comando è silenzioso. Per verificarlo rileggi l'account: la password risulta da cambiare. Al primo accesso Windows chiederà una password nuova prima di aprire il desktop.`,
  },
  'chW7-m3|L\'account di servizio': {
    why: `Prima di dire sì o no a una richiesta su un account, si guarda dove sta e cosa dice la sua descrizione. Gli account usati dai programmi li fanno funzionare: toccarli senza il referente ferma l'azienda.`,
    look: `Nel DistinguishedName leggi le parti che iniziano con OU=: dicono in quale unità organizzativa è l'account. Poi leggi la descrizione: spesso dice chi ne è responsabile.`,
    red: ['Una richiesta di password per l\'account di un programma che arriva per email.', 'Una descrizione che dice di non modificare l\'account.'],
  },
  'chW7-m3|Disattiva': {
    why: `Chi ha lasciato l'azienda non deve più poter entrare, da subito. Disattivare chiude l'accesso ma conserva l'account, con i suoi permessi e i riferimenti ai suoi file, per il tempo deciso dall'azienda.`,
    look: `Il comando non stampa niente. Rileggi l'account: Enabled deve essere False. Da quel momento le credenziali non aprono né i PC né la posta.`,
  },
  'chW7-m3|La descrizione': {
    why: `Un account disattivato senza spiegazione diventa un mistero per chi lo trova tra sei mesi. Motivo, data e numero del ticket nella descrizione evitano domande e riattivazioni sbagliate.`,
    look: `Il testo con gli spazi va tra virgolette, altrimenti PowerShell lo spezza. Rileggi l'account con la proprietà Description per vedere il testo salvato.`,
  },
  'chW7-m3|Nella OU Disabilitati': {
    why: `Separare gli account disattivati da quelli attivi rende la directory leggibile e permette regole diverse, come la cancellazione dopo un periodo. Lo spostamento si fa passando l'account con la pipeline.`,
    look: `Il comando è silenzioso. Rileggi l'account: nel DistinguishedName adesso deve comparire la OU dei disattivati al posto di quella dell'ufficio.`,
    red: ['"Directory object not found": il percorso della OU di destinazione è scritto male.'],
  },
  'chW7-m3|Gli account dimenticati': {
    why: `Gli account attivi che nessuno usa sono porte aperte che nessuno sorveglia: chi li ruba può entrare senza che il proprietario se ne accorga. Ma prima di chiuderli si verifica se la persona è solo assente.`,
    look: `Per ogni account trovato leggi la data dell'ultimo accesso e la descrizione. Una persona in congedo tornerà; uno stage finito no. Decide il responsabile, tu segnali.`,
    red: ['Account di stagisti, consulenti o ex dipendenti ancora attivi dopo mesi.'],
  },

  // ------------------------------------------------------------------ W7.4
  'chW7-m4|Cosa arriva a Davide': {
    why: `Prima di modificare qualcosa si guarda quali regole arrivano davvero al PC e all'utente. Il riepilogo dei criteri dice cosa è applicato, cosa è filtrato e perché, e dove si trovano computer e utente nel dominio.`,
    look: `Leggi le due parti separate, computer e utente. In ognuna guarda la prima riga (dove sta l'oggetto), l'elenco delle GPO applicate e quello delle filtrate con il motivo, e in fondo i gruppi.`,
    red: ['Un computer che riceve solo le regole del dominio intero.', 'Un indirizzo che contiene CN=Computers.'],
  },
  'chW7-m4|I gruppi di Davide': {
    why: `Un filtro di sicurezza nega una GPO a chi non è nel gruppo giusto. Per sapere se è questo il caso si guardano i gruppi dell'utente nella directory.`,
    look: `Elenca i gruppi diretti dell'account. Tutti sono in Domain Users; cerca il gruppo dell'ufficio in cui lavora la persona.`,
    red: ['Un dipendente con solo Domain Users dopo l\'assunzione: la procedura è rimasta a metà.'],
  },
  'chW7-m4|Nel gruppo Sinistri': {
    why: `L'appartenenza al gruppo dà sia l'accesso alla cartella sia la GPO che la collega. Si aggiunge solo con l'autorizzazione del responsabile, che qui è scritta nel ticket.`,
    look: `Il comando non stampa niente. Per verificare elenca di nuovo i gruppi dell'utente, o i membri del gruppo: il nuovo nome deve esserci.`,
  },
  'chW7-m4|Dov\'è il PC': {
    why: `Le GPO della Sede arrivano solo agli oggetti dentro le OU a cui sono collegate. Se un PC non riceve le sue regole, si controlla prima di tutto dove si trova nella directory.`,
    look: `Leggi il DistinguishedName da destra a sinistra. Le parti OU= sono unità organizzative, a cui si collegano le GPO. Una parte CN= prima del dominio indica un contenitore predefinito.`,
    red: ['Un PC aziendale nel contenitore predefinito dei computer: niente regole di sicurezza della Sede.'],
  },
  'chW7-m4|Nella OU dei PC': {
    why: `Spostare il PC nella OU giusta gli porta le regole di sicurezza pensate per lui: blocco dello schermo, firewall, cifratura del disco. È la correzione della causa, non del sintomo.`,
    look: `Il comando è silenzioso. Rileggi l'account del computer: il DistinguishedName adesso deve contenere OU=PC. Il PC però applicherà le regole nuove solo al prossimo aggiornamento dei criteri.`,
  },
  'chW7-m4|Riapplica i criteri': {
    why: `Windows rilegge i criteri da solo ogni novanta minuti circa. Per verificare subito il risultato si forza l'aggiornamento, così le regole nuove arrivano adesso.`,
    look: `Leggi le due righe finali: computer e utente completati. Un errore qui fa pensare al collegamento con il controller o all'ora del PC.`,
  },
  'chW7-m4|Di nuovo il riepilogo': {
    why: `Dopo una correzione si rifà la stessa verifica dell'inizio, per vedere cosa è cambiato e cosa no. Qui ci si aspetta un cambiamento nella parte computer, e uno no nella parte utente.`,
    look: `Confronta con il primo riepilogo: la prima riga della parte computer e l'elenco delle GPO applicate. Poi guarda la parte utente: la GPO filtrata e l'elenco dei gruppi sono cambiati?`,
    red: ['Un gruppo appena assegnato che non compare tra quelli dell\'utente: il token è vecchio.'],
  },
  'chW7-m4|Esci e rientra': {
    why: `I gruppi dell'utente entrano nel suo token all'accesso, e Windows non lo rilegge durante la sessione. Solo un nuovo accesso porta i gruppi aggiornati e le GPO filtrate da quei gruppi.`,
    look: `La console segnala la disconnessione e il nuovo accesso. Dopo, il riepilogo dei criteri dovrebbe mostrare il gruppo nuovo e la GPO non più filtrata.`,
  },
  'chW7-m4|L\'unità S:': {
    why: `La verifica finale si fa dal punto di vista dell'utente: l'unità che mancava deve esserci, collegata dalla GPO e non a mano, così funzionerà su qualunque PC la persona usi.`,
    look: `Leggi l'elenco delle unità: lettera, percorso remoto e stato. Lo stato OK vuol dire che il file server risponde e l'utente ha il permesso.`,
    red: ['Un\'unità collegata a mano su un PC del dominio: sparisce su un altro PC, e nasconde il problema vero.'],
  },
};
