// Briefing del capitolo 12 · Windows, Active Directory e PowerShell.
import type { Brief } from '../../game/types';

export const BRIEFS_12: Record<string, Brief> = {
  // ------------------------------------------------------------------ 12.1
  'ch12-m1|Prova PowerShell': {
    why: `La maggior parte delle aziende lavora su Windows e gestisce utenti e permessi con Active Directory. Un analista deve sapersi muovere anche lì, e PowerShell è lo strumento con cui si interrogano sistemi, registri e utenti. Si parte dal comando più semplice: leggere un file.`,
    look: `Il risultato è lo stesso di \`cat\`: il contenuto del file. Guarda com'è organizzato: un gruppo per blocco, con i membri elencati sotto.`,
  },
  // ------------------------------------------------------------------ 12.2
  'ch12-m2|Chi non dovrebbe esserci?': {
    why: `I Domain Admins controllano ogni computer e ogni account dell'azienda. Ogni membro in più è un bersaglio in più: se il suo account viene violato, l'attaccante ha tutto. Controllare periodicamente chi c'è, e soprattutto chi è stato aggiunto di recente, è uno dei controlli più importanti in un dominio.`,
    look: `Scorri l'elenco dei membri del gruppo e le modifiche recenti in fondo. Per ogni nome chiediti: questo ruolo ha bisogno di amministrare l'intero dominio?`,
    red: [
      'Account di persone con ruoli non tecnici nei gruppi privilegiati.',
      'Aggiunte ai gruppi privilegiati senza una richiesta approvata.',
      'Account amministrativi usati anche per la posta e la navigazione.',
    ],
  },
  // ------------------------------------------------------------------ 12.3
  'ch12-m3|I tentativi falliti': {
    why: `Windows registra ogni accesso con un Event ID: 4625 è un accesso non riuscito. Contarli è il primo segnale di un attacco alle password. Come su Linux, il numero da solo non basta: va letto insieme a quanti utenti diversi sono stati provati e da dove.`,
    look: `\`grep -c\` stampa un numero. Poi leggi le righe: guarda la colonna dell'utente e quella del dettaglio con l'indirizzo. Sono tanti tentativi sullo stesso utente o pochi su tanti utenti?`,
    red: [
      'Molti 4625 su utenti diversi dallo stesso indirizzo in pochi minuti: password spraying.',
    ],
  },
  'ch12-m3|Chi è caduto?': {
    why: `Dopo i tentativi falliti, la domanda è sempre la stessa: ne è riuscito uno? Un 4624 dallo stesso indirizzo dello spraying vuol dire che l'attaccante ha un account valido. Se subito dopo compare un 4672, quell'account ha anche privilegi speciali, e la gravità sale.`,
    look: `Tra gli accessi riusciti cerca quello con lo stesso indirizzo dei fallimenti. Leggi l'utente e guarda le righe subito dopo: c'è un 4672?`,
    red: [
      'Un 4624 di tipo 3 (accesso via rete) dall\'indirizzo dello spraying.',
      'Un 4672 (privilegi speciali) subito dopo un accesso sospetto.',
    ],
  },
  'ch12-m3|Cosa ha fatto': {
    why: `Con un account amministratore in mano, un attaccante si assicura di restare: crea un account nuovo e lo mette in un gruppo privilegiato. Così, anche se cambi la password dell'account violato, lui rientra con l'altro. Trovarlo è indispensabile per chiudere l'incidente.`,
    look: `Segui le righe dell'account violato in ordine di tempo. Cerca un 4720 (account creato) e un 4728 (aggiunto a un gruppo globale): il nome dell'account nuovo è nel dettaglio.`,
    red: [
      'Account con nomi credibili (helpdesk, support, svc, admin seguito da un numero) creati fuori orario.',
      'Un 4720 seguito subito da un 4728 o 4732 verso un gruppo di amministratori.',
    ],
  },
  // ------------------------------------------------------------------ 12.4
  'ch12-m4|Apri PowerShell': {
    why: `PowerShell è disponibile anche su Linux. Esercitarti qui ti prepara a quando ti troverai davanti a un server Windows durante un incidente, dove i comandi di Linux non ci sono.`,
    look: `Il prompt deve cambiare e cominciare con \`PS\`, seguito dalla cartella in cui ti trovi.`,
  },
  'ch12-m4|Gli oggetti': {
    why: `In Linux i comandi si passano testo, e per prendere una colonna devi contare gli spazi. In PowerShell si passano **oggetti** con proprietà che hanno un nome. Questo rende i comandi più robusti: chiedi "la dimensione", non "il quinto campo".`,
    look: `Confronta la tabella con l'output di \`Format-List\`: nella lista compaiono proprietà che la tabella non mostrava, come FullName.`,
  },
  'ch12-m4|Il più grande': {
    why: `I file più grandi sono spesso quelli che contano: un log che cresce in modo anomalo, un archivio con dati copiati, un dump di memoria. Ordinare per proprietà invece che per colonna di testo ti dà un comando che funziona sempre, qualunque sia il formato dell'output.`,
    look: `Il risultato è un solo oggetto: leggi la colonna Name. Se vuoi conferma, togli \`-First 1\` e guarda la classifica completa.`,
    red: [
      'File di log molto più grandi del solito: possono essere attacchi in corso o errori ripetuti.',
      'Archivi grandi e recenti in cartelle temporanee: possibili dati preparati per l\'esfiltrazione.',
    ],
  },
  'ch12-m4|Conta i fallimenti': {
    why: `Lo stesso conteggio della missione 12.3, fatto con gli strumenti di PowerShell. Su un server Windows non avrai grep: \`Select-String\` e \`Measure-Object\` sono il modo di filtrare e contare.`,
    look: `Measure-Object mostra più proprietà: ti serve Count. Confrontalo con il numero trovato con grep: devono coincidere.`,
  },
  'ch12-m4|Il processo più pesante': {
    why: `Quando un computer "va lento", la prima domanda è chi sta usando le risorse. Un programma che mina criptovalute o un processo malevolo impazzito salta subito in cima alla classifica della memoria o della CPU.`,
    look: `Leggi la colonna ProcessName della prima riga e la colonna WS accanto. Chiediti se è un processo che ti aspetti su questa macchina.`,
    red: [
      'Processi sconosciuti o con nomi simili a quelli di sistema in cima alla classifica.',
    ],
  },
  // ------------------------------------------------------------------ 12.5
  'ch12-m5|Collegati': {
    why: `In un incidente non puoi andare fisicamente da ogni PC. Una sessione remota ti fa indagare e contenere a distanza, con ogni comando registrato. Anche l'analista lascia tracce, ed è giusto: dimostrano cosa ha fatto e quando.`,
    look: `Il prompt deve mostrare il nome del PC remoto tra parentesi quadre e un percorso di Windows.`,
  },
  'ch12-m5|Chi consuma la CPU?': {
    why: `Un processo che consuma CPU per ore su un PC d'ufficio è sospetto, soprattutto se è uno strumento di amministrazione che un impiegato non usa. È il primo filo da tirare su una macchina segnalata dall'EDR.`,
    look: `Salta la riga di System, che è il sistema stesso. Leggi il nome della riga successiva e chiediti perché un utente dell'amministrazione dovrebbe farlo girare così a lungo.`,
    red: [
      'Interpreti di script che lavorano per ore su PC di utenti non tecnici.',
    ],
  },
  'ch12-m5|Da dove viene?': {
    why: `Chi ha avviato un processo dice come è arrivato lì. Un interprete di comandi avviato dall'utente in una finestra è normale; avviato da un programma di videoscrittura, con un comando codificato, è quasi sempre una macro malevola.`,
    look: `Nella lista completa delle proprietà cerca Parent e leggi il nome del processo padre. Guarda anche CommandLine e annota il PID.`,
    red: [
      'Programmi di Office come padri di interpreti di comandi.',
      'Linee di comando con `-enc`, `-w hidden`, `-nop`.',
    ],
  },
  'ch12-m5|Con chi parla?': {
    why: `Un malware attivo parla con il server del suo autore. Trovare la connessione del processo sospetto ti dà l'indirizzo del server di comando: un nuovo indicatore da bloccare sul firewall e da cercare su tutti gli altri PC.`,
    look: `Cerca la riga con OwningProcess uguale al PID che hai annotato. Leggi RemoteAddress e RemotePort.`,
    red: [
      'Connessioni dirette a un indirizzo IP, senza nome, verso porte insolite.',
      'Lo stesso indirizzo che compare su più PC dell\'azienda.',
    ],
  },
  'ch12-m5|La persistenza': {
    why: `Se fermi il processo ma non trovi cosa lo fa ripartire, torna da solo. Su Windows il posto più usato sono le attività pianificate. Quelle del sistema hanno Microsoft come autore; le altre vanno guardate una per una.`,
    look: `Il filtro esclude le attività di Microsoft. Tra quelle rimaste cerca un nome che imita un servizio noto e controlla l'autore.`,
    red: [
      'Attività pianificate con nomi di servizi noti ma autore diverso dal produttore.',
      'Attività che lanciano script da cartelle dell\'utente come AppData.',
    ],
  },
  'ch12-m5|Cosa esegue?': {
    why: `Leggere lo script che l'attività esegue ti dice cosa fa il malware: con chi parla, ogni quanto, quali comandi accetta. Sono informazioni che servono per il report e per riconoscere lo stesso attacco su altri PC.`,
    look: `Nella proprietà Action trovi il percorso dello script. Leggilo e cerca il ciclo: c'è un'attesa (\`Start-Sleep\`) con un numero di secondi.`,
    red: [
      '`iex` o `Invoke-Expression` su testo scaricato da Internet.',
      'Cicli infiniti con attese fisse e una richiesta web dentro.',
    ],
  },
  'ch12-m5|Un amministratore in più': {
    why: `Un account amministratore locale creato dall'attaccante è una porta di servizio: anche se pulisci il malware, lui rientra con quelle credenziali. Gli amministratori locali devono essere pochi e conosciuti, e ognuno deve avere un motivo per esserci.`,
    look: `Leggi l'elenco dei membri. Escludi l'amministratore predefinito e gli account che riconosci dal lavoro. Cerca un account locale con un nome rassicurante che nessuno ha chiesto.`,
    red: [
      'Account locali con nomi da assistenza tecnica creati di recente.',
      'Utenti normali amministratori del proprio PC: permettono alle macro di fare molto di più.',
    ],
  },
  'ch12-m5|Quando è stato creato?': {
    why: `L'ora di creazione dell'account mette un punto preciso nella linea del tempo. Confrontata con l'apertura del documento e l'avvio dello script, conferma che fanno parte dello stesso attacco e ti dice quanto in fretta ha agito.`,
    look: `L'evento 4720 ha un campo TimeCreated. Ti servono ore e minuti. Confrontali con l'ora di avvio del processo sospetto.`,
  },
  'ch12-m5|L\'impronta del file': {
    why: `Confermare che il file sul PC è lo stesso segnalato dall'EDR chiude il cerchio: è la prova che l'infezione è partita da lì. Con l'impronta il collega può cercare lo stesso file su tutti gli altri PC dell'azienda.`,
    look: `Get-FileHash mostra Algorithm, Hash e Path. Prendi i primi otto caratteri dell'hash e confrontali con quelli della nota di escalation.`,
  },
  'ch12-m5|Spegni la persistenza': {
    why: `Il contenimento comincia togliendo all'attaccante la possibilità di ripartire. Disattivare l'attività, invece di cancellarla, la conserva come prova per l'analisi successiva.`,
    look: `Nell'output controlla che la colonna State sia Disabled. L'attività resta nell'elenco: è giusto così, serve come prova.`,
  },
  'ch12-m5|Ferma il beacon': {
    why: `Con la persistenza disattivata, fermare il processo interrompe la connessione con il server dell'attaccante, e non ripartirà più da solo. L'ordine conta: se fermi prima il processo, l'attività lo può riavviare.`,
    look: `Dopo il comando, ricontrolla le connessioni: quella verso il server dell'attaccante non deve più esserci.`,
  },
  'ch12-m5|Chiudi la porta di servizio': {
    why: `L'ultimo passo del contenimento è togliere l'accesso di riserva dell'attaccante. Anche qui si disattiva invece di cancellare: l'account resta disponibile per l'analisi, ma non può più essere usato.`,
    look: `Con Get-LocalUser controlla che la colonna Enabled sia False per quell'account. Poi chiudi la sessione remota.`,
  },
};
