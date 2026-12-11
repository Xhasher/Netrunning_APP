// Briefing del capitolo 08 · Blue Team avanzato (SIEM, kill chain, caccia, phishing, incidente).
import type { Brief } from '../../game/types';

export const BRIEFS_08: Record<string, Brief> = {
  // ------------------------------------------------------------------ 08.1
  'ch08-m1|Guarda i dati': {
    why: `Un SIEM raccoglie eventi da VPN, server, posta e firewall e li riscrive tutti nello stesso formato. Prima di fare qualsiasi domanda ai dati devi sapere **quale campo è quale**: se sbagli colonna, i tuoi conteggi raccontano una storia falsa.`,
    look: `Associa ogni posizione al suo significato: ora, sistema, esito, utente, sorgente. Ti servirà subito per scegliere il numero giusto in \`cut -f\`.`,
  },
  'ch08-m1|Errori per sorgente': {
    why: `Gli accessi falliti da soli sono normali: la gente sbaglia password. Diventano interessanti quando molti arrivano dalla **stessa sorgente**. Raggruppare per indirizzo separa il rumore di fondo da chi sta insistendo.`,
    look: `L'output ha un conteggio e un indirizzo per riga. Gli indirizzi che cominciano con \`10.\` sono della rete interna; gli altri arrivano da fuori. Cerca quello esterno con il numero alto.`,
    red: [
      'Molti fallimenti da un indirizzo esterno verso la VPN o la posta.',
    ],
  },
  'ch08-m1|Quanti bersagli?': {
    why: `Il **password spraying** prova una password comune (tipo "Estate2045!") su tanti account diversi, una volta sola per account, per non far scattare i blocchi. Un utente distratto invece sbaglia tante volte sullo **stesso** account. Contare gli utenti distinti per sorgente distingue i due casi.`,
    look: `Il risultato è un numero. Poi ripeti con l'indirizzo interno e confronta: tanti utenti con un tentativo ciascuno, oppure tanti tentativi su un utente solo?`,
    red: [
      'Una sorgente che prova molti utenti diversi con uno o due tentativi ciascuno.',
      'Nomi utente in ordine alfabetico, o presi da un elenco pubblico dei dipendenti.',
    ],
  },
  'ch08-m1|Ha funzionato?': {
    why: `Uno spraying che fallisce è rumore; uno spraying che riesce anche una sola volta è un incidente. L'account che ha ceduto va bloccato subito, perché l'attaccante ora è dentro con un'identità valida e i controlli lo considerano un dipendente.`,
    look: `Il filtro lascia solo gli accessi riusciti di quella sorgente. Leggi l'utente nel quarto campo e annota l'ora: da quel momento devi controllare tutto ciò che quell'account ha fatto.`,
    red: [
      'Un accesso riuscito dalla stessa sorgente dello spraying.',
      'Un utente che di solito si collega dall\'ufficio e ora entra da un paese diverso.',
    ],
  },
  // ------------------------------------------------------------------ 08.2
  'ch08-m2|Le fasi di un caso vero': {
    why: `La Kill Chain divide un attacco in fasi. Sapere in quale fase si trova l'attaccante ti dice cosa ha già ottenuto e cosa farà dopo, e soprattutto **dove** potevi fermarlo. Interrompere una sola fase basta a far crollare tutta la catena.`,
    look: `Leggi gli eventi in ordine e, per ognuno, chiediti: sta esplorando, sta entrando, si sta assicurando di restare, sta parlando con il suo server, o sta facendo quello per cui è venuto? Cerca l'evento che sopravvive a un riavvio.`,
    red: [
      'Attività programmate (cron, servizi, chiavi di avvio) create subito dopo un accesso sospetto.',
    ],
  },
  // ------------------------------------------------------------------ 08.3
  'ch08-m3|Il bollettino': {
    why: `La threat intelligence ti dice cosa stanno usando gli attaccanti **altrove**: file, domini, indirizzi. Sono gli IOC, gli indicatori di compromissione. Con quelli in mano non aspetti un allarme: vai a cercare attivamente se sono già passati anche da te.`,
    look: `Annota i tre IOC e il loro tipo: un'impronta di file, un dominio, un indirizzo. Ognuno si cerca in un log diverso: le impronte tra gli allegati, i domini nei log DNS, gli indirizzi nei log del firewall.`,
  },
  'ch08-m3|Caccia nel DNS': {
    why: `Un malware che vuole ricevere ordini deve contattare il suo server, e prima di farlo chiede al DNS l'indirizzo del dominio. Per questo il log DNS è una delle fonti migliori: anche se il traffico è cifrato, la domanda "dov'è questo dominio?" resta visibile e dice quale computer l'ha fatta.`,
    look: `Ogni riga ha un'ora, il computer che ha chiesto e il dominio. Leggi il nome del computer e guarda anche gli orari: sono a caso o a intervalli regolari?`,
    red: [
      'Richieste allo stesso dominio a intervalli regolari: è il "battito" di un beacon.',
      'Domini con estensioni insolite o nomi che imitano servizi legittimi (update, checker, cdn).',
    ],
  },
  'ch08-m3|L\'allegato': {
    why: `Trovato il computer infetto, serve capire **da dove** è arrivata l'infezione, per bloccarla anche negli altri computer. Confrontare le impronte degli allegati con quella del bollettino trova il file colpevole con certezza, anche se l'attaccante gli ha dato un nome innocuo.`,
    look: `Ogni riga ha un'impronta lunga e un nome. Confronta solo i primi caratteri con l'impronta del bollettino: quando coincidono, guarda bene il nome del file, in particolare la fine.`,
    red: [
      'Doppie estensioni come `.pdf.js`, `.doc.exe`, `.jpg.vbs`.',
      'Allegati di script (.js, .vbs, .hta, .lnk) in un\'email che parla di fatture.',
    ],
  },
  // ------------------------------------------------------------------ 08.4
  'ch08-m4|Leggi tutto': {
    why: `Una segnalazione di phishing parte da una persona che ha avuto un dubbio. Il tuo lavoro è trasformare quel dubbio in prove: prima leggi tutto, intestazioni comprese, perché il testo dell'email lo controlla il truffatore, mentre molte intestazioni le aggiungono i server lungo la strada.`,
    look: `Nel corpo cerca i segnali psicologici: urgenza, minaccia, richiesta di cliccare o pagare. Nelle intestazioni guarda From, Reply-To, le righe Received e i risultati dei controlli.`,
    red: [
      'Scadenze strette ("entro 24 ore") e minacce ("sospensione del servizio").',
      'Un mittente che sembra un fornitore noto con piccole differenze nel dominio.',
    ],
  },
  'ch08-m4|Da dove viene?': {
    why: `Il campo From lo scrive il mittente e può essere falso. Le righe Received invece le aggiunge ogni server che inoltra l'email, una sopra l'altra: quella più in basso è il primo server, cioè il vero punto di partenza. Quell'indirizzo è un IOC da bloccare e da cercare negli altri log.`,
    look: `Leggi le righe Received dal basso verso l'alto. Nella più bassa trovi il nome del server e, tra parentesi quadre, il suo indirizzo. Confronta il nome con il dominio che l'email dice di rappresentare.`,
    red: [
      'Un primo server con un dominio che imita quello dell\'azienda ma non è suo.',
    ],
  },
  'ch08-m4|Il verdetto dei controlli': {
    why: `SPF, DKIM e DMARC sono i controlli che il server di posta fa per verificare se un'email viene davvero dal dominio che dichiara. SPF risponde alla domanda "questo server può spedire a nome di quel dominio?". Il suo esito è una prova oggettiva che puoi mettere nel report.`,
    look: `Nella riga Authentication-Results cerca \`spf=\` e leggi la parola subito dopo. Guarda anche \`dkim=\` e \`dmarc=\` per avere il quadro completo.`,
    red: [
      'Esiti negativi di SPF o DMARC su un\'email che dice di venire da un fornitore noto.',
      'DKIM assente su un dominio che di solito firma le sue email.',
    ],
  },
  'ch08-m4|A chi risponderesti?': {
    why: `Il truffatore non sempre vuole un clic: a volte vuole una **risposta**, per cominciare una conversazione e arrivare a un bonifico. Il Reply-To fa arrivare la risposta a una casella sua, anche se il From mostra il nome di un'azienda.`,
    look: `Cerca la riga \`Reply-To:\` e confrontala con il \`From:\`. Se il dominio è diverso, chiediti perché un'azienda vorrebbe ricevere le risposte altrove.`,
    red: [
      'Un Reply-To su una casella gratuita o su un dominio diverso dal mittente.',
    ],
  },
  'ch08-m4|Dove porta il link?': {
    why: `Il testo di un link può dire qualsiasi cosa; conta l'indirizzo vero dentro \`href\`. I truffatori mettono il nome dell'azienda all'inizio dell'indirizzo per ingannare l'occhio, ma il dominio che conta è quello che sta **subito prima** della prima barra.`,
    look: `Nell'indirizzo leggi da destra verso sinistra, partendo dalla fine del nome (prima della prima \`/\`): le ultime due parti separate da punti sono il dominio vero. Tutto quello che c'è prima è un sottodominio scelto da chi possiede quel dominio.`,
    red: [
      'Il nome di un\'azienda usato come sottodominio di un dominio sconosciuto.',
      'Pagine di login raggiunte da un link in un\'email invece che digitando l\'indirizzo.',
    ],
  },
  'ch08-m4|Quanti l\'hanno ricevuta?': {
    why: `Una persona ha segnalato, ma il truffatore ha scritto a molte. Contare le consegne ti dice quante caselle devi ripulire e quante persone devi avvisare. È il passaggio da "un'email sospetta" a "una campagna contro l'azienda".`,
    look: `\`grep -c\` stampa direttamente un numero: le righe del log che contengono l'oggetto. Ogni riga è una consegna a una casella.`,
  },
  'ch08-m4|Qualcuno ha cliccato?': {
    why: `Ricevere l'email non è un danno; inserire la password nella pagina falsa sì. Il log del proxy mostra chi ha visitato il dominio malevolo e, soprattutto, chi ha **inviato dati**. Quell'account va trattato come compromesso: password cambiata, sessioni chiuse, accessi controllati.`,
    look: `Ogni riga ha l'utente, il metodo e l'indirizzo. GET vuol dire che la pagina è stata solo aperta; POST vuol dire che è stato inviato un modulo. Cerca l'utente con il POST.`,
    red: [
      'Un invio di dati (POST) verso un dominio di phishing.',
      'Un accesso con quelle credenziali da un indirizzo sconosciuto, poco dopo il clic.',
    ],
  },
  // ------------------------------------------------------------------ 08.5
  'ch08-m5|L\'allarme': {
    why: `Ogni incidente comincia da un allarme, e la prima cosa da fare è capire se è credibile. Un server web risponde alle richieste: **non** apre connessioni verso Internet di sua iniziativa. Quando lo fa, di solito qualcuno lo sta comandando da fuori.`,
    look: `Leggi chi ha fatto cosa: quale utente possiede il processo, verso quale indirizzo e porta si collega, a che ora. Annota l'indirizzo esterno: è il filo da seguire negli altri log.`,
    red: [
      'Connessioni in uscita dall\'utente del server web (www-data).',
      'Porte di destinazione insolite (4444, 1337, 8443 verso un IP sconosciuto).',
    ],
  },
  'ch08-m5|Unisci le fonti': {
    why: `Un solo log racconta un pezzo. Mettendo insieme sito, accessi e processi in un'unica linea del tempo vedi l'attacco intero, e scopri che l'allarme è arrivato **dopo**, non all'inizio. Il primo contatto è il momento da cui partono tutte le domande: cosa ha fatto da lì in poi?`,
    look: `Cerca l'indirizzo dell'allarme in tutti e tre i file e ordina le righe per ora. Ti serve la più vecchia, scritta nel formato ore:minuti:secondi. Nota anche in quale log compare per primo.`,
  },
  'ch08-m5|La porta d\'ingresso': {
    why: `Per chiudere la falla devi sapere da dove è entrato. Un caricamento (POST) seguito da richieste ripetute allo stesso file è il segno di una **web shell**: l'attaccante ha caricato una pagina che esegue comandi, e ora la usa come telecomando.`,
    look: `Tra le richieste dell'attaccante trova il POST di caricamento, poi le richieste successive a un file con estensione eseguibile dal server. Guarda i parametri: \`?cmd=\` dice tutto.`,
    red: [
      'File `.php` dentro cartelle di caricamento (uploads, avatar, images).',
      'Parametri come `cmd=`, `exec=`, `c=` con comandi di sistema dentro.',
    ],
  },
  'ch08-m5|Ha lasciato qualcosa?': {
    why: `Se uccidi il processo dell'attaccante ma non trovi la sua **persistenza**, lui torna da solo. Le attività programmate sono il modo più comune per far ripartire un programma: trovare quel file è indispensabile per dire che l'incidente è davvero chiuso.`,
    look: `Leggi le righe che parlano di cron e cerca il percorso di un file creato o modificato. Guarda il nome: è stato scelto per sembrare un file di sistema?`,
    red: [
      'File nuovi in `/etc/cron.d/` o righe nuove in crontab con nomi dall\'aria innocua.',
      'Comandi che lanciano programmi da `/tmp` o da cartelle nascoste.',
    ],
  },
  'ch08-m5|Il report': {
    why: `Il cliente non ha visto la notte di lavoro: vede il report. Deve capire come è successo, cosa è stato colpito e cosa fare perché non si ripeta. La sezione Causa è quella che porta alla correzione vera: se non la scrivi con precisione, la falla resta aperta.`,
    look: `Nella Causa metti in fila i fatti che hai trovato: quale funzione del sito accettava cosa, quale file è stato caricato, come è stato usato. Frasi brevi, senza supposizioni non verificate.`,
  },
};
