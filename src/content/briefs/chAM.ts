// Briefing del capitolo AM · Amministrare Linux (stato della macchina, servizi, diario, disco pieno).
import type { Brief } from '../../game/types';

export const BRIEFS_AM: Record<string, Brief> = {
  // ------------------------------------------------------------------ AM.1
  'chAM-m1|Che sistema è?': {
    why: `Il primo dato di ogni **inventario** è la versione del kernel, il cuore di Linux. Molte delle vulnerabilità più gravi lo riguardano: quando ne esce una nuova, chi sa quale versione gira su ogni server sa subito quali macchine aggiornare, invece di controllarle tutte di corsa.`,
    look: `\`uname -r\` stampa una sola riga: numeri separati da punti, a volte seguiti da un trattino e un nome. È la versione da annotare e da confrontare con gli avvisi di sicurezza.`,
    red: ['Un kernel molto vecchio su una macchina esposta: mancano aggiornamenti di sicurezza.'],
  },
  'chAM-m1|Da quanto è acceso?': {
    why: `Da quanto tempo una macchina è accesa racconta molto: un server riavviato da pochi minuti senza che nessuno l'abbia deciso è un indizio (guasto, aggiornamento automatico o intervento non autorizzato). Il **carico** ti dice se la macchina sta soffrendo.`,
    look: `Nella riga cerca \`up\` seguito dal tempo di accensione. Poi guarda i tre numeri del *load average* (ultimo minuto, 5, 15): se crescono e superano il numero di processori, i programmi fanno la fila.`,
    red: [
      'Un riavvio recente che nessuno ha fatto.',
      'Un carico altissimo e costante senza motivo: un programma che consuma tutto, per esempio un miner.',
    ],
  },
  'chAM-m1|La memoria': {
    why: `Una macchina lenta può avere poca memoria disponibile. Prima di cercare colpevoli si controlla se la memoria basta. Bisogna però leggere la colonna giusta: Linux usa la RAM libera come cache, e chi guarda la colonna sbagliata crede che la memoria sia finita.`,
    look: `Nella riga \`Mem:\` leggi la colonna **available**, non \`free\`. Nella riga \`Swap:\` guarda quanto è usato: tanto swap occupato vuol dire che la RAM non basta.`,
    red: ['Memoria quasi esaurita e swap pieno: un processo potrebbe divorare la RAM (perdita di memoria o programma malevolo).'],
  },
  'chAM-m1|I dischi': {
    why: `Un disco pieno è uno dei guasti più comuni e più subdoli: i programmi smettono di scrivere senza avvisare. I log si fermano (e un attacco passa senza lasciare traccia), i database si bloccano, i backup falliscono. Controllare lo spazio è parte della visita di ogni server.`,
    look: `Scorri la colonna **Use%** riga per riga: la percentuale di spazio usato. L'ultima colonna (\`Mounted on\`) dice quale cartella corrisponde a quella partizione. Sopra il 90% è un allarme.`,
    red: [
      'Una partizione dei log (`/var`) vicina al 100%: presto i registri smetteranno di scrivere.',
      'Un disco che si riempie all\'improvviso: a volte è un attaccante che accumula dati da portare via.',
    ],
  },
  'chAM-m1|Dove sta un programma?': {
    why: `Prima di usare uno strumento si controlla che ci sia e **dove sta**. La cartella racconta da dove viene: i programmi installati dal sistema stanno in posti precisi, quelli aggiunti a mano in altri. Sapere dove si trova un programma è la base per il controllo del passo successivo.`,
    look: `\`which\` stampa il percorso completo del programma che verrebbe eseguito scrivendo quel nome. Guarda la cartella: \`/usr/bin\`, \`/usr/local/bin\` o altro?`,
  },
  'chAM-m1|Il vero ls': {
    why: `Chi entra in una macchina a volte sostituisce comandi di base come \`ls\` o \`ps\` con versioni **false**, messe in una cartella che il sistema controlla prima di quella vera. La copia falsa funziona, ma **nasconde** i file e i processi dell'attaccante. Controllare dove sta il comando che usi è un controllo di integrità rapidissimo.`,
    look: `Guarda il percorso stampato: deve essere una cartella di sistema. Un comando di base in \`/tmp\`, in una home o in una cartella nascosta sarebbe un indicatore di compromissione.`,
    red: [
      'Comandi di sistema (`ls`, `ps`, `netstat`, `ss`) che si trovano in cartelle insolite.',
      'Una variabile PATH che mette cartelle scrivibili da tutti prima di quelle di sistema.',
    ],
  },

  // ------------------------------------------------------------------ AM.2
  'chAM-m2|Cosa è guasto?': {
    why: `Su un server girano decine di servizi. Quando "il sito non va", invece di controllarli uno per uno si chiede a systemd quali sono **in errore**. È il punto di partenza più veloce di ogni diagnosi.`,
    look: `Nell'elenco ogni riga è un servizio fallito: il nome finisce con \`.service\`. Il nome ti dice quale programma è (per esempio il server web).`,
  },
  'chAM-m2|Lo stato completo': {
    why: `Sai quale servizio è guasto: ora devi sapere **da quando** e **perché**. La scheda del servizio riassume tutto e mostra le ultime righe del suo diario, dove molto spesso il motivo è già scritto.`,
    look: `Leggi tre parti: \`Loaded\` (è installato e attivato all'avvio?), \`Active\` (lo stato e l'ora in cui è cambiato) e le righe di registro in fondo. Cerca le parole tra parentesi quadre, come \`[emerg]\` o \`[error]\`.`,
  },
  'chAM-m2|La parola sbagliata': {
    why: `Il diario completo del servizio dice esattamente cosa non va: quale riga di quale file il programma non ha capito. Sapere leggere questi messaggi ti fa correggere il problema in un minuto invece che in un'ora di tentativi.`,
    look: `Cerca la riga con \`[emerg]\`: contiene la parola che nginx non conosce, il percorso del file e il numero di riga. Confronta la parola con quella che ti aspetteresti in una configurazione di nginx.`,
  },
  'chAM-m2|Chi ha toccato il file?': {
    why: `Prima di correggere un file che ha rotto un servizio, ci si chiede **perché è cambiato**: un errore di un collega o un attacco? La risposta cambia tutto: un errore si corregge, un attacco si indaga. Il diario di sistema registra ogni uso di \`sudo\`.`,
    look: `Cerca le righe con \`sudo\`: dicono quale utente ha eseguito quale comando, e a che ora. Confronta l'ora con quella in cui il servizio è fallito.`,
    red: [
      'Modifiche ai file di configurazione fatte da utenti che non dovrebbero toccarli.',
      'Modifiche in orari strani, o fatte con utenti di servizio.',
    ],
  },
  'chAM-m2|La copia di sicurezza': {
    why: `Prima di modificare un file importante se ne fa una copia: se la correzione va storta, si torna indietro in un secondo. Va messa nel posto giusto, perché alcuni programmi leggono **tutti** i file di una cartella e caricherebbero anche la copia.`,
    look: `Dopo \`cp\`, controlla con \`ls\` che \`negozio.bak\` sia nella tua home. Se ricevi un errore di permessi, rileggi i permessi del file originale nel testo.`,
  },
  'chAM-m2|Correggi l\'errore': {
    why: `Hai trovato la causa e messo al sicuro una copia: ora si corregge, toccando **solo** la riga sbagliata. Ogni modifica in più è un rischio in più e rende più difficile capire, dopo, cosa è stato cambiato.`,
    look: `Nell'editor vai alla riga indicata dall'errore, correggi la parola e salva. Non cambiare nient'altro.`,
  },
  'chAM-m2|Il controllo': {
    why: `Riavviare un servizio con una configurazione sbagliata lo spegne di nuovo, e a volte peggio. Quasi tutti i server hanno un comando che **controlla** la configurazione senza toccare il servizio in funzione: si usa sempre prima di riavviare.`,
    look: `Cerca due frasi nell'output: una sulla sintassi (*syntax is ok*) e una sul test (*test is successful*). Se ce n'è una sola, o vedi un errore, non riavviare.`,
  },
  'chAM-m2|Riavvio': {
    why: `Solo dopo il controllo si riavvia il servizio, così carica la configurazione corretta. È il momento in cui il sito torna disponibile per i clienti.`,
    look: `Se tutto va bene, \`restart\` non stampa niente. Un messaggio d'errore vuol dire che qualcosa è ancora sbagliato: leggilo prima di riprovare.`,
  },
  'chAM-m2|È vivo?': {
    why: `"Nessun errore" non vuol dire "funziona". Dopo ogni intervento si **verifica** che il servizio sia davvero attivo. La risposta di una parola sola è comoda anche per gli script di monitoraggio, che possono chiederla ogni minuto.`,
    look: `La risposta è una parola: lo stato del servizio. Confrontala con quella che avresti avuto un'ora fa.`,
  },

  // ------------------------------------------------------------------ AM.3
  'chAM-m3|Gli errori della notte': {
    why: `Il diario di sistema raccoglie i messaggi di tutti i servizi. Filtrare solo gli **errori** ti mostra cosa si è rotto, anche cose che nessuno ha ancora notato. Un guasto silenzioso oggi è un disastro domani.`,
    look: `Escludi i messaggi di nginx che conosci già e cerca un altro programma. Leggi il motivo dell'errore e annota le ore: si ripete?`,
    red: [
      'Backup falliti: il giorno in cui serviranno, non ci saranno.',
      'Errori di spazio su disco: i log potrebbero smettere di registrare.',
    ],
  },
  'chAM-m3|Gli avvisi': {
    why: `Gli **avvisi** sono problemi che non hanno ancora rotto niente, ma lo faranno. Molti incidenti veri hanno questa storia: un avviso ignorato per giorni, poi il guasto. Leggerli è il modo per arrivare prima.`,
    look: `Cerca un avviso ripetuto che parla di un filesystem e della sua percentuale di riempimento. Guarda anche quando è comparso per la prima volta rispetto agli errori del backup.`,
  },
  'chAM-m3|Una fascia oraria': {
    why: `Restringere il diario a un intervallo di tempo è il modo più rapido per vedere cosa è successo in un momento preciso. Di notte, quando nessuno lavora, ogni attività va spiegata: è lì che si nascondono i tentativi di intrusione.`,
    look: `Cerca righe di \`sshd\` con *invalid user* o *Failed password*: dicono quale utente è stato tentato e **da quale indirizzo**. Guarda anche quanto sono ravvicinati i tentativi.`,
    red: [
      'Tentativi su nomi utente comuni (oracle, test, admin, postgres): attacco automatico con una lista.',
      'Molti tentativi in pochi secondi dallo stesso indirizzo.',
    ],
  },
  'chAM-m3|Chi è entrato davvero': {
    why: `I tentativi falliti dicono che qualcuno ha bussato; la domanda vera è se qualcuno è **entrato**. \`last\` elenca gli accessi riusciti: confrontandoli con i tentativi, capisci se un attacco è andato a segno.`,
    look: `Per ogni riga guarda l'utente, l'indirizzo di provenienza e l'ora. Gli indirizzi interni sono normali; un accesso da un indirizzo esterno sconosciuto, magari dopo una serie di fallimenti, sarebbe un allarme.`,
    red: [
      'Un accesso riuscito dallo stesso indirizzo dei tentativi falliti.',
      'Accessi in orari in cui l\'utente non lavora mai.',
    ],
  },
  'chAM-m3|I tentativi falliti': {
    why: `\`lastb\` legge un registro diverso, dedicato agli accessi falliti. Usarlo dà una **conferma incrociata**: se due fonti indipendenti raccontano la stessa storia, la prova è più solida. Il file è leggibile solo da root, perché contiene anche password scritte per sbaglio al posto del nome utente.`,
    look: `Conta le righe con un nome utente (escludi le righe vuote e il riepilogo finale). Confronta utenti, indirizzo e orari con quelli che hai visto nel diario.`,
  },

  // ------------------------------------------------------------------ AM.4
  'chAM-m4|Quanto è pieno?': {
    why: `Gli avvisi parlavano di \`/var\`: si parte misurando con precisione la partizione che contiene log e backup. Ti dice quanto tempo hai prima che si fermi tutto.`,
    look: `Leggi la colonna **Use%** e quella dello spazio disponibile (\`Avail\`). Pensa a quanto velocemente cresce un log che scrive ogni pochi minuti.`,
  },
  'chAM-m4|Quale cartella?': {
    why: `Sapere che il disco è pieno non basta: devi trovare **cosa** lo riempie. Si scende per livelli, dalla cartella più grande alla più piccola. Misurare ogni sottocartella e ordinarle mostra subito il colpevole.`,
    look: `L'output è ordinato dalla più leggera alla più pesante: la colpevole è in fondo. Confronta la sua dimensione con quella delle altre messe insieme.`,
  },
  'chAM-m4|Quale file?': {
    why: `Trovata la cartella, scendi di un livello per trovare il **file**. Il nome del file di solito ti dice chi lo scrive e perché, e quindi come fermarlo.`,
    look: `Con \`-S\` il file più grande è in cima. Guarda il nome e la data di modifica: un file che cresce ancora ha una data di pochi minuti fa.`,
    red: ['Log di debug lasciati accesi in produzione: riempiono i dischi e a volte contengono dati sensibili (password, token).'],
  },
  'chAM-m4|Chi scrive nel log?': {
    why: `Se cancelli il file senza fermare chi lo scrive, domani sei da capo. Un file che cresce di continuo è quasi sempre scritto da un lavoro **programmato**, e i lavori programmati di sistema stanno in \`/etc/crontab\`.`,
    look: `Nella riga trovata leggi le cinque parti iniziali (quando gira: minuti, ore, giorno, mese, giorno della settimana), poi il comando. Il percorso dello script è quello prima delle opzioni.`,
    red: ['Righe di crontab che non sai spiegare: chi entra in un sistema le usa per far ripartire i propri programmi.'],
  },
  'chAM-m4|L\'archivio': {
    why: `Prima di svuotare un file che potrebbe servire (per capire un errore o per un'indagine), lo si **conserva** in un archivio compresso. Occupa molto meno spazio e si può spostare altrove.`,
    look: `\`tar\` non stampa niente se riesce. Controlla con \`ls -lh ~\` che l'archivio esista e guarda quanto pesa rispetto al log originale.`,
  },
  'chAM-m4|Controlla l\'archivio': {
    why: `Un archivio mai controllato è come un backup mai provato: potrebbe essere vuoto o rovinato, e lo scopriresti solo quando serve. Elencarne il contenuto senza estrarlo è una verifica di un secondo.`,
    look: `L'elenco deve contenere il percorso del log che volevi conservare. Se è vuoto o c'è altro, l'archivio non è quello giusto.`,
  },
  'chAM-m4|Togli la causa': {
    why: `Il lavoro di esportazione serve al negozio: non va tolto, va solo spento il **debug**, che scrive dettagli inutili in produzione. Si corregge la causa, non il sintomo, e si modifica solo quello che serve.`,
    look: `Nell'editor trova la riga di \`esporta.sh\`, togli solo l'opzione \`--debug\` e lascia intatto il resto (orario, percorso, \`>>\` e file di destinazione). Salva e rileggi la riga.`,
  },
};
