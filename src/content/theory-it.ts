// Manuale del Runner, campagna di supporto IT Windows: la teoria dei capitoli W.
import type { TheoryDoc } from './theory';

export const THEORY_IT: Record<string, TheoryDoc> = {
  chW1: {
    epigraph: 'Metà di Night City gira su PC che nessuno capisce. Chi li sa aggiustare non resta mai senza lavoro, e sa sempre dove sono le porte.',
    sections: [
      {
        title: 'L\'help desk e le edizioni di Windows',
        text: `Il **supporto tecnico** lavora a livelli. Il **primo livello** risponde a tutte le richieste e risolve quelle comuni: password, stampanti, programmi bloccati. Il **secondo livello** prende i casi che chiedono più tempo o più permessi. Il **terzo** sono gli specialisti, o il produttore. Ogni richiesta diventa un **ticket**, che si scrive mentre si lavora.

La prima domanda di ogni ticket è: che Windows è? Windows si distingue per **edizione** (Home, Pro, Enterprise, Education), **versione** (23H2, 24H2: anno e semestre) e **build** (26100.2605). Si legge con \`winver\`, da Win+R.

Le edizioni Home non entrano in un dominio aziendale, non hanno BitLocker completo e mancano di alcune console come lusrmgr.msc e gpedit.msc. Pro ha tutto questo. Per passare da Home a Pro si cambia licenza, non si reinstalla.`,
        street: 'All\'Officina Lumen un apprendista ha passato un pomeriggio a cercare l\'Editor criteri di gruppo sul portatile di una farmacista. Aveva Home. Teo da allora appende un cartello sul banco: "Prima winver, poi tutto il resto".',
        real: 'Microsoft pubblica per ogni versione di Windows una data di fine supporto. Le aziende tengono un inventario con edizione e build di ogni PC proprio per pianificare gli aggiornamenti prima di quelle date.',
      },
      {
        title: 'Il prompt dei comandi e i percorsi di Windows',
        text: `Il **prompt dei comandi** (cmd) è la console classica di Windows. Si apre con Win+R e \`cmd\`. Il prompt mostra dove sei, per esempio \`C:\\Users\\gilda>\`: **C:** è l'unità (il disco), le cartelle sono separate dalla barra rovesciata, e maiuscole e minuscole non contano.

I comandi di base: \`dir\` elenca, \`cd\` entra in una cartella (\`cd ..\` sale, \`cd \\\` torna alla radice), \`tree /f\` disegna l'albero con i file, \`type\` legge un file di testo, \`copy\` copia, \`move\` sposta. Le opzioni cominciano con la barra: /f, /a.

I nomi con gli spazi vanno tra **virgolette**: senza, il prompt li legge come parole separate. Le cartelle personali sul disco hanno nomi inglesi (Documents, Pictures, Downloads), anche se Esplora file le mostra in italiano.`,
        street: 'Gilda Ferri era sicura di aver cancellato il contratto d\'affitto. Era in Documenti\\Negozio, dove l\'aveva salvato lei stessa due anni prima. Un tree /f, dieci secondi, e una cliente che da allora porta i biscotti all\'Officina.',
        real: 'Il prompt dei comandi esiste da decenni e molti script aziendali (file .bat) lo usano ancora. PowerShell lo sta sostituendo, ma accetta quasi tutti i suoi comandi: impararli serve comunque.',
      },
      {
        title: 'La scheda del PC e il riavvio',
        text: `Prima di aggiustare si compila la **scheda del PC**: nome (\`hostname\`), utente (\`whoami\`, nella forma PC\\utente o DOMINIO\\utente), versione (\`ver\`), e tutto il resto con \`systeminfo\`: modello, processore, memoria totale e libera, ultimo avvio, aggiornamenti installati. L'indirizzo di rete si legge con \`ipconfig\`.

Anche Windows 11 si presenta come "10.0": a distinguere le due famiglie è la build. 19045 è Windows 10, da 22000 in su è Windows 11.

Un PC acceso da settimane accumula **perdite di memoria**: programmi che prendono memoria e non la restituiscono. Il rimedio è \`shutdown /r /t 0\`. Con l'**avvio rapido**, "Arresta il sistema" non azzera niente: solo "Riavvia" riparte da capo.`,
        street: 'Lo studio Riva aveva chiamato tre tecnici per un PC "lento". Nessuno aveva guardato il tempo di avvio: ventitré giorni. Un riavvio vero, e una riga nel ticket che consiglia di farlo ogni lunedì.',
        real: 'Windows 10 ha smesso di ricevere aggiornamenti di sicurezza gratuiti il 14 ottobre 2025. Chi non può passare a Windows 11 compra gli aggiornamenti estesi (ESU), anno per anno, per un periodo limitato.',
      },
      {
        title: 'Processi, Gestione attività e programmi all\'avvio',
        text: `Un **processo** è un programma in esecuzione, con un numero che lo identifica: il **PID**. **Gestione attività** (Ctrl+Maiusc+Esc, o \`taskmgr\`) mostra i processi con la CPU e la memoria che usano, e nella scheda **Avvio** i programmi che partono all'accensione, con il loro impatto.

Un processo fermo sopra il 90% di CPU per minuti di solito è **bloccato**. Dal prompt, \`tasklist\` dà il PID e \`taskkill /PID numero\` chiede al processo di chiudersi. Un processo bloccato non risponde e va chiuso con **/F**, perdendo ciò che non era salvato. \`/IM nome.exe\` chiude tutti i processi con quel nome. I processi di sistema non si chiudono.

Dalla scheda Avvio si **disabilita** ciò che non serve al lavoro, soprattutto se ha impatto alto. Disabilitare non è disinstallare.`,
        street: 'Al Bar Ritorno la cassa si piantava ogni mattina alle otto. Il driver della stampante degli scontrini, bloccato al 96%, e un launcher di videogiochi installato dal nipote del titolare. Due minuti di lavoro, un ticket chiaro, e la coda è sparita.',
        real: 'Nel lavoro vero un ticket chiuso riporta il problema, la causa, le azioni, la verifica e i consigli. È quello che il cliente legge, e quello che il collega troverà la prossima volta.',
      },
    ],
    mistakes: [
      'Cercare una soluzione senza sapere edizione e versione di Windows.',
      'Scrivere un percorso con gli spazi senza virgolette.',
      'Usare i nomi italiani delle cartelle (Documenti, Immagini) nel prompt.',
      'Chiudere a forza un programma senza avvisare l\'utente, o provare a chiudere un processo di sistema.',
      'Pensare che "Arresta il sistema" valga come un riavvio.',
    ],
    remember: [
      'winver: edizione, versione, build. Home non entra in un dominio.',
      'compmgmt.msc raccoglie quasi tutte le console; devmgmt.msc, eventvwr.msc, services.msc, diskmgmt.msc, lusrmgr.msc.',
      'dir, cd, tree /f, type, copy; virgolette per gli spazi.',
      'systeminfo: memoria, ultimo avvio, aggiornamenti. Build 19045 = Windows 10.',
      'tasklist dà il PID; taskkill /PID n, /F per forzare, /IM per nome.',
      'Ticket chiuso: problema, causa, azioni, verifica, consigli.',
    ],
  },
  chW2: {
    epigraph: 'Il prompt ti dice cosa vede. PowerShell ti dà le schede di tutto quello che vede, e ti lascia fare domande. Chi impara a fare le domande giuste lavora in un decimo del tempo.',
    sections: [
      {
        title: 'Cmdlet Verbo-Nome, aiuto e alias',
        text: `**PowerShell** è la console moderna di Windows: si apre con Win+X e "Terminale", o cercando PowerShell nel menu Start. Su ogni Windows c'è Windows PowerShell 5.1; PowerShell 7 si installa a parte e gira anche su Linux e macOS.

I comandi si chiamano **cmdlet** e hanno sempre la forma **Verbo-Nome**. Il verbo dice l'azione: Get legge, Set cambia, New crea, Remove cancella, Start, Stop e Restart avviano e fermano. Il nome dice su cosa: Process, Service, ChildItem, Content. I cmdlet Get non modificano mai niente.

Per trovare un cmdlet c'è \`Get-Command\`, con \`-Verb\`, \`-Noun\` o un nome con l'asterisco. Per capirlo c'è \`Get-Help NOME\`, con \`-Examples\` per gli esempi. Gli **alias** sono soprannomi: \`dir\` e \`ls\` sono Get-ChildItem, \`cat\` e \`type\` sono Get-Content. \`Get-Alias\` li traduce. Negli script e nei ticket si scrive il nome completo.`,
        street: 'Ilse ha un quaderno con una sola pagina scritta: "Non sai il comando? Indovina il verbo, indovina il nome, chiedi a Get-Command". Dice che il resto del quaderno non le è mai servito.',
        real: 'Microsoft pubblica l\'elenco dei verbi approvati per i cmdlet: chi scrive moduli per PowerShell deve usarli. È per questo che i comandi di prodotti diversi (Exchange, Azure, Active Directory) si somigliano tutti.',
      },
      {
        title: 'Oggetti, proprietà e pipeline',
        text: `I cmdlet non restituiscono testo ma **oggetti**: schede con dei campi sempre uguali, le **proprietà**. Un processo ha Name, Id, CPU, \`WS\` (la memoria in uso, in byte), Path, Company. La tabella mostra solo alcune colonne; \`Get-Member\` elenca tutte le proprietà e i metodi, cioè le azioni che l'oggetto sa fare.

La **pipeline** (la barra |) passa gli oggetti interi al cmdlet successivo. Si lavora per proprietà, chiamandole per nome: \`Sort-Object WS -Descending\` ordina, \`Select-Object -First 5\` o \`Select-Object Name,Path\` sceglie, \`Measure-Object\` conta, \`Format-List *\` mostra tutto.

\`Where-Object\` filtra con una condizione tra graffe: \`{ $_.WS -gt 500MB }\`. **$_** è l'oggetto che sta passando. Gli operatori sono -eq, -ne, -gt, -lt e -like con l'asterisco. Per una condizione sola c'è la forma corta: \`Where-Object Status -eq Stopped\`.`,
        street: 'Allo studio Sarti il processo sospetto era lì da una settimana, in mezzo a novanta righe. Una pipeline con -like *AppData* l\'ha messo in fila con OneDrive, e la differenza si vedeva a occhio: uno aveva un produttore, l\'altro no.',
        real: 'I processi che partono da AppData\\Roaming, senza produttore e con nomi generici, sono tra i primi indicatori che controllano i programmi antivirus aziendali. Il tecnico non li chiude da solo: raccoglie le prove e passa il caso alla sicurezza.',
      },
      {
        title: 'File e cartelle, e la prova a vuoto',
        text: `\`Get-ChildItem\` elenca una cartella: \`-Filter *.pdf\` tiene solo i nomi che corrispondono, \`-Recurse\` cerca anche nelle sottocartelle. L'asterisco è il **carattere jolly**: \`*Rossi*\` trova ogni nome che contiene Rossi. Ogni file è un oggetto con Name, Length, Extension e FullName.

\`New-Item -ItemType Directory\` crea una cartella, \`Copy-Item\` e \`Move-Item\` copiano e spostano con \`-Destination\`. Per copiare una cartella piena serve \`-Recurse\`. \`Get-Content\` legge un file di testo.

\`Remove-Item\` cancella **senza passare dal Cestino**. Per questo esiste **-WhatIf**: mostra cosa farebbe il comando senza farlo. Prima di ogni comando con l'asterisco sul PC di un cliente si lancia la versione con -WhatIf, si legge l'elenco, e solo dopo il comando vero, identico.`,
        street: 'Un apprendista di un\'altra officina ha lanciato Remove-Item con *.* nella cartella sbagliata: sei anni di fatture di un idraulico. Il backup c\'era, per fortuna. Da quel giorno all\'Officina Lumen il -WhatIf si chiama "la regola dell\'idraulico".',
        real: 'Il parametro -WhatIf (e il suo compagno -Confirm, che chiede conferma) è previsto per tutti i cmdlet che cambiano lo stato del sistema. Le procedure di modifica delle aziende spesso chiedono di allegare l\'output di -WhatIf prima di approvare un intervento.',
      },
      {
        title: 'Servizi, scheda del PC e report',
        text: `Un **servizio** è un programma che lavora in sottofondo, senza finestra: antivirus, aggiornamenti, rete, la coda di stampa (**Spooler**). Ha uno **Status** (Running o Stopped) e uno **StartType**: Automatic parte da solo, Manual quando serve, Disabled mai. Un servizio fermo in Manual è normale; uno che serve al lavoro e non gira è un guasto.

\`Get-Service\` li elenca; lo StartType si vede con Select-Object. \`Set-Service -StartupType\` cambia il tipo di avvio, \`Start-Service\`, \`Stop-Service\` e \`Restart-Service\` agiscono subito. Un servizio Disabled non parte nemmeno a mano: prima si cambia il tipo di avvio.

\`Get-ComputerInfo\` dà la scheda del PC (WindowsProductName, OsBuildNumber, CsModel...). \`Export-Csv\` salva gli oggetti in un file CSV da allegare al ticket, dopo un Select-Object con i campi utili. I comandi si possono salvare in uno **script .ps1**; il **criterio di esecuzione** decide se Windows permette di lanciarlo.`,
        street: 'Alla Farmacia Delta lo Spooler era stato disattivato mesi prima "per sicurezza", da un tecnico che aveva letto una notizia. Una nota nel registro dei lavori ha permesso di capire tutto in due minuti. Senza quella nota, sarebbe stata una mattinata.',
        real: 'Nel 2021 la falla PrintNightmare nel servizio di stampa ha spinto molte aziende a disattivare lo Spooler dove non serviva, soprattutto sui server. Gli aggiornamenti successivi l\'hanno corretta. Le misure d\'emergenza vanno documentate e riviste quando arriva la correzione.',
      },
    ],
    mistakes: [
      'Cercare di ricordare i comandi a memoria invece di usare Get-Command e Get-Help.',
      'Usare alias e abbreviazioni negli script e nei ticket.',
      'Lanciare Remove-Item con l\'asterisco senza aver provato prima con -WhatIf.',
      'Pensare che un servizio fermo sia sempre un guasto, o che un processo in AppData sia sempre un virus.',
      'Chiudere da soli un processo sospetto invece di raccogliere le prove e passare il caso.',
    ],
    remember: [
      'Verbo-Nome: Get legge e basta; Set, New, Remove, Stop cambiano il sistema.',
      'Get-Command -Noun / -Verb, Get-Help NOME -Examples, Get-Alias.',
      '| Get-Member mostra proprietà e metodi; Sort-Object, Select-Object, Where-Object, Measure-Object.',
      'Where-Object { $_.WS -gt 500MB }: $_ è l\'oggetto che passa; -eq -ne -gt -lt -like.',
      'Remove-Item non passa dal Cestino: prima -WhatIf.',
      'Servizi: Status Running/Stopped; StartType Automatic/Manual/Disabled; Set-Service poi Start-Service.',
    ],
  },
  chW3: {
    epigraph: 'Un PC non si protegge con una password sola. Si protegge sapendo chi ha una chiave, di quale porta, e perché. Il resto è fortuna.',
    sections: [
      {
        title: 'Account locali: chi entra nel PC',
        text: `Un **account** è un'identità sul PC: un nome, una password e una cartella personale in C:\\Users. Su un PC che non è in un dominio aziendale gli account sono **locali**: esistono solo lì. Ogni persona dovrebbe avere il suo, così Windows sa chi ha fatto cosa.

Su ogni Windows ci sono account di serie. **Administrator** e **Guest** devono restare disattivati: l'ospite entra senza password. DefaultAccount e WDAGUtilityAccount li usa Windows per sé.

\`net user\` elenca gli account; \`net user NOME\` mostra la scheda: account attivo, ultima password, **ultimo accesso** e gruppi. Chi se ne va si **disattiva** subito con \`net user NOME /active:no\`, che lascia intatti i file. Si cancella con \`/delete\` solo più tardi, dopo aver salvato quello che serve.`,
        street: "All'Ottica Moro l'account ospite aveva un accesso alle 19:44 di un sabato, a negozio chiuso. Nessuno ha mai saputo chi fosse. Da quel giorno Franco chiede a Teo di controllare gli account a ogni visita.",
        real: "La revisione periodica degli accessi è uno dei controlli richiesti dagli standard di sicurezza come la ISO 27001. Nelle aziende si fa ogni pochi mesi: per ogni account, qualcuno conferma che serve ancora.",
      },
      {
        title: "Gruppi, amministratori e UAC",
        text: `I permessi non si danno alle persone ma ai **gruppi**, e le persone si mettono nei gruppi. **Administrators** può tutto: installare, cambiare il sistema, spegnere l'antivirus. **Users** sono gli utenti **standard**, che lavorano ma non cambiano il sistema. **Guests** ha il minimo.

L'**UAC** (Controllo dell'account utente) è la finestra che compare prima di una modifica al sistema. A un amministratore chiede solo una conferma; a un utente standard chiede la password di un amministratore. Per questo un virus aperto da un account standard si ferma lì. L'UAC non si spegne mai.

Il **minimo privilegio** vuol dire dare a ognuno solo i poteri che gli servono. Chi amministra usa **due account**: uno standard per lavorare, uno amministratore solo per l'UAC. In PowerShell: \`Get-LocalUser\`, \`Get-LocalGroupMember -Group Administrators\`, \`New-LocalUser\`, \`Add-LocalGroupMember\` e \`Remove-LocalGroupMember\`. Prima si crea il nuovo amministratore, poi si tolgono i poteri al vecchio.`,
        street: "All'Autoscuola Vela erano tutti amministratori \"così il PC non chiede niente\". Il virus della settimana prima era arrivato da un allegato aperto dall'account della segreteria. Con un account standard si sarebbe fermato alla finestra dell'UAC.",
        real: "Togliere i diritti di amministratore agli utenti è una delle misure più efficaci contro il malware: molte analisi annuali sulle vulnerabilità di Windows trovano che la maggior parte delle falle critiche perde forza senza quei diritti.",
      },
      {
        title: 'Permessi NTFS con icacls',
        text: `Il disco di Windows usa il file system **NTFS**, che per ogni file e cartella tiene una **ACL**: una lista di righe "chi può fare cosa". I permessi principali sono **F** (controllo completo, compreso cambiare i permessi), **M** (modifica), \`RX\` (lettura ed esecuzione), **R** (lettura) e **W** (scrittura). **Everyone** vuol dire tutti.

\`icacls PERCORSO\` legge la lista. \`(I)\` indica un permesso **ereditato** dalla cartella sopra; \`(OI)\` e \`(CI)\` dicono che il permesso scende a file e sottocartelle. Con \`/grant Gruppo:(OI)(CI)M\` si dà un permesso, con \`/remove NOME\` si toglie un permesso esplicito.

Un permesso ereditato si toglie dalla cartella da cui arriva, oppure si ferma l'**ereditarietà** con \`/inheritance:d\`, che prima copia i permessi come espliciti. \`/inheritance:r\` invece li cancella tutti, compresi sistema e amministratori. Un **Nega** vince sempre su un Consenti, e per questo si usa poco: meglio dare accesso solo a chi serve.`,
        street: 'Allo studio Bassi qualcuno aveva dato a Everyone il controllo completo sulle schede dei pazienti, anni prima, per far funzionare un programma di prenotazioni. Il programma non esisteva più. Il permesso sì.',
        real: 'Il GDPR chiede di limitare l\'accesso ai dati personali a chi ne ha bisogno per il proprio lavoro, e per i dati sanitari le regole sono ancora più strette. In un controllo, una cartella di pazienti aperta a Everyone è una violazione da sola.',
      },
      {
        title: 'Cartelle condivise: due serrature',
        text: `Una **condivisione** è una cartella messa a disposizione degli altri PC della rete, con il protocollo **SMB**. Si apre con un indirizzo come \\\\PC-BASSI\\Scansioni. Chi arriva dalla rete passa **due serrature**: i permessi di condivisione (Read, Change, Full) e i permessi NTFS. Ottiene il **più restrittivo** dei due.

\`net share\` o \`Get-SmbShare\` elencano le condivisioni; \`Get-SmbShareAccess -Name X\` mostra chi entra. \`Grant-SmbShareAccess\` e \`Revoke-SmbShareAccess\` danno e tolgono diritti; \`-Force\` salta la conferma. Prima si dà l'accesso a chi lavora, poi si toglie Everyone.

Un nome che finisce con **$** indica una condivisione **nascosta**: non compare sfogliando la rete, ma chi conosce il nome la apre. \`C$\`, \`ADMIN$\` e \`IPC$\` le crea Windows per la gestione remota. Quelle create a mano vanno controllate: il dollaro non protegge niente, i permessi sì.`,
        street: "Ilse dice che la prima cosa che cifra un ransomware in un piccolo ufficio non è il PC infetto, ma la cartella condivisa con Everyone Full sul PC del titolare. Per questo, a ogni visita, lancia Get-SmbShare prima ancora di togliersi la giacca.",
        real: "I ransomware cercano attivamente le condivisioni di rete scrivibili e le cifrano insieme al PC infetto. Le linee guida delle agenzie nazionali di sicurezza informatica raccomandano condivisioni con il minimo dei diritti, e backup che dalla rete non si possono scrivere.",
      },
    ],
    mistakes: [
      'Cancellare subito l\'account di chi se ne va, invece di disattivarlo e cancellarlo dopo.',
      'Fare tutti amministratori "così il PC non chiede niente", o spegnere l\'UAC.',
      'Togliere i poteri al vecchio amministratore prima di aver creato il nuovo.',
      'Lasciare Everyone su cartelle o condivisioni di dati.',
      'Usare /inheritance:r invece di /inheritance:d, e chiudere fuori anche gli amministratori.',
      'Credere che una condivisione con il $ sia protetta.',
    ],
    remember: [
      'net user, net user NOME, net user NOME /active:no.',
      'Administrators può tutto, Users è standard, Guests il minimo; UAC: lo standard chiede la password di un amministratore.',
      'Get-LocalGroupMember -Group Administrators; Add- e Remove-LocalGroupMember; New-LocalUser.',
      'icacls: F, M, RX, R, W; (I) ereditato, (OI) file, (CI) sottocartelle; /grant, /remove, /inheritance:d.',
      'Condivisione + NTFS: dalla rete vale il più restrittivo.',
      'Il $ nasconde la condivisione dall\'elenco, non la protegge.',
    ],
  },
  chW9: {
    epigraph: 'Un computer non si arrabbia, non ha fretta e non ha un\'udienza alle undici. Le persone sì. Il supporto è il mestiere di aggiustare i computer per le persone, e la seconda metà della frase è la più difficile.',
    sections: [
      {
        title: 'Il ticket, le priorità e lo SLA',
        text: `Ogni richiesta di aiuto diventa un **ticket**: chi chiede, cosa non va, cosa è stato fatto, come è finita. Serve a non perdere niente, a ricordare, a misurare. Gli strumenti più diffusi sono siti web (ServiceNow, Jira Service Management e altri); all'Officina è il modulo LumenDesk, con \`Get-Ticket\` e \`Set-Ticket\`.

Un **incidente** è qualcosa che funzionava e adesso no; una **richiesta di servizio** è una cosa nuova (un programma, un accesso, un PC per chi arriva), di solito con un'approvazione.

La **priorità** si calcola da due domande. **Impatto**: quanto lavoro è fermo, quante persone. **Urgenza**: quanto in fretta peggiora, c'è una scadenza. Alto con alta fa **P1**, basso con bassa **P4**: è il **triage**, come al pronto soccorso. Il tono del messaggio non conta: conta quello che c'è scritto dentro.

Ogni priorità ha i suoi tempi nello **SLA**, il contratto con il cliente: **prima risposta** (l'utente sa che qualcuno sta lavorando) e **risoluzione**. \`Get-Ticket | Sort-Object DueMin\` mette in cima chi scade prima. Un ticket si **prende in carico** con lo stato InProgress e il proprio nome: un ticket di tutti è un ticket di nessuno. Gli stati fanno sempre lo stesso giro: New, InProgress, OnHold, Resolved.`,
        street: "Lunedì alla Officina Lumen il P2 della Logistica Dama ha superato la sua prima risposta mentre era ancora \"da valutare\": nessuno l'aveva letto. Da quel giorno la prima cosa che fa chi apre l'help desk è Get-Ticket | Sort-Object DueMin, prima ancora del caffè.",
        real: "Il modo di lavorare per incidenti, richieste e problemi viene da ITIL, la raccolta di buone pratiche per i servizi IT più usata al mondo. La matrice impatto per urgenza e i tempi di risposta per priorità sono nei contratti di quasi tutti i servizi di assistenza.",
      },
      {
        title: 'Le persone dall\'altra parte',
        text: `Dall'altra parte c'è una persona che non riesce a lavorare. Vuole sapere che è stata ascoltata, cosa succede adesso e quando. Con chi è arrabbiato: **non discutere**, non prenderla sul personale, **niente colpe** e niente promesse impossibili. Prima di rispondere si legge la storia: \`Get-Ticket -Caller Nome\`.

Una buona **prima risposta**: il nome e un saluto; riconoscere il problema e quanto pesa; cosa hai capito, con le sue parole; cosa succede adesso; **quando** lo risenti (un orario, non "appena possibile"); cosa può fare intanto. E **niente gergo**: "il computer si scalda troppo e si spegne per proteggersi" lo capisce chiunque.

Le **domande aperte** fanno raccontare ("cosa stava facendo quando...?"), quelle **chiuse** confermano un'ipotesi (sì o no). Prima di collegarsi a un PC si chiede il **permesso**, e si guarda solo quello che serve: è la **riservatezza**. Durante un intervento l'attenzione è del cliente: puntualità, niente telefonate personali, un linguaggio adatto.

Quello che scopri va in una **nota di lavoro** (\`Add-TicketNote\`): fatti, non opinioni, e un'ipotesi. Se manca un'informazione che solo l'utente ha, si chiede e si mette il ticket **OnHold**: l'orologio dello SLA si ferma, ma solo quando aspetti davvero qualcosa che non dipende da te.`,
        street: "Aldo Marchi aveva scritto in maiuscolo, per la terza volta. La risposta di due righe con un orario, \"alle 15 passa un tecnico\", ha fatto più di tre riavvii. Alle 15 il tecnico ha trovato il PC contro il termosifone, con la ventola piena di polvere.",
        real: "Le prove CompTIA A+ dedicano un obiettivo intero alla comunicazione e alla professionalità: linguaggio adatto, niente gergo, ascolto attivo, puntualità, riservatezza, gestione dei clienti difficili. Nelle aziende la soddisfazione degli utenti dopo ogni ticket è uno dei numeri che si misurano di più.",
      },
      {
        title: 'Documentare: chiusure, base di conoscenza e problemi',
        text: `Un ticket chiuso con "sistemato" è un ticket che tornerà. Una **chiusura** che serve ha la **causa** (perché è successo), la **soluzione** (cosa hai fatto, con i comandi) e la **verifica** (come sai che adesso funziona). E prima di chiudere, l'utente riceve una risposta in parole semplici, con cosa fare se il problema torna. \`Close-Ticket -Id N -Cause "..." -Solution "..."\`.

Nel ticket non vanno mai le **password**: lo leggono in tanti e resta per anni. Se un utente te la dice, la fai cambiare.

La **base di conoscenza** raccoglie gli articoli sui problemi già risolti: sintomo, causa, soluzione, verifica. \`Search-KB\` cerca (i codici d'errore sono le parole migliori), \`Get-KBArticle\` legge, \`New-KBArticle\` scrive. Il titolo di un articolo dice il **sintomo** con le parole dell'utente, non il nome tecnico.

Quando lo stesso guasto torna, dietro gli **incidenti** c'è un **problema**: una causa comune. \`Get-Ticket -State Resolved | Group-Object Category\` mostra dove si concentrano.

Ogni modifica importante passa dalla **gestione delle modifiche**: cosa si cambia, perché, chi approva, quando, e il **piano di rollback** se va male. Anche l'**inventario** (che PC, di chi, con che garanzia) fa parte della documentazione.`,
        street: "Cinque ticket in un mese, tutti \"non stampa da un solo PC\". Nessuno li aveva mai messi in fila. Dopo l'articolo scritto mercoledì, il venerdì la stampa di Mario Rossi è ripartita in due minuti, dal server, senza andare in magazzino.",
        real: "Molte aziende misurano la percentuale di ticket risolti al primo contatto, e una base di conoscenza ben scritta è il modo più semplice per alzarla. ITIL distingue la gestione degli incidenti (ripristinare il servizio) dalla gestione dei problemi (trovare la causa perché non succeda più).",
      },
      {
        title: 'Escalation, fornitori e il Mac',
        text: `L'help desk lavora a **livelli**: il primo (L1) risponde a tutti e risolve i casi comuni; il secondo (L2: sistemisti, rete, sicurezza) i casi più difficili o con permessi speciali; il terzo e i **fornitori** quello che riguarda il prodotto e la garanzia. Passare il caso sopra è l'**escalation**, e non è una sconfitta.

Si passa quando serve un permesso che non hai, quando c'è un sospetto di **attacco** (subito, senza toccare le prove), quando il pezzo è in **garanzia**, quando lo SLA sta per scadere e da solo non ce la fai. \`Move-Ticket -Id N -Group Sicurezza -Note "..."\`. La **nota** dice cosa succede, cosa hai già fatto e con quale risultato, chi è l'utente: chi la riceve riparte da lì. E l'utente va avvisato.

Per il fornitore servono modello, **numero di serie**, data di acquisto e sintomo. Prima di spedire un PC si salvano i dati, e se possibile si offre un portatile sostitutivo.

Sul **Mac** le idee sono le stesse, cambiano i nomi: **Finder** (Esplora file), **Impostazioni di Sistema** (con l'Aggiornamento Software), **Spotlight** (Cmd+Spazio), **Monitoraggio Attività** (Gestione attività), **Utility Disco**, **Time Machine** (il backup automatico), **FileVault** (la cifratura, come BitLocker), **Portachiavi** (le password), il **Terminale** con i comandi che conosci dai capitoli Linux.`,
        street: "L'allarme delle tre di notte su PC-ORSA-07 è arrivato alla sicurezza con una nota di quattro righe: account, orari, computer, \"non ho sbloccato niente\". Dieci minuti dopo il PC era isolato. Il tecnico di primo livello non ha risolto niente, ed è stato il lavoro più importante della giornata.",
        real: "Nei centri di assistenza si distingue l'escalation funzionale (a chi ha le competenze) da quella gerarchica (a chi ha l'autorità di decidere). Le prove CompTIA A+ chiedono di conoscere anche gli strumenti di base di macOS, perché in molti uffici i Mac convivono con i PC Windows.",
      },
      {
        title: 'Il turno: il metodo e i no',
        text: `Un turno da soli segue lo stesso metodo per ogni ticket: **ordina** la coda per scadenza; **leggi** tutto, anche la storia; **capisci la causa** prima di toccare; **risolvi**; **verifica**; **rispondi** all'utente; **chiudi** con causa, soluzione e verifica.

Non tutte le richieste si eseguono. I **permessi** li decide il responsabile, non chi li chiede e non il tecnico: è il minimo privilegio. Le richieste che toccano la **privacy** (controllare un dipendente, leggere la posta di un altro) hanno regole precise, e vanno passate a chi decide. La risposta giusta è un **no gentile** con il perché e la strada per arrivarci: "serve l'approvazione del tuo responsabile, le ho scritto io".

A fine turno si fa il conto: risolti, aperti, in attesa (\`Get-Ticket -State Resolved | Measure-Object\`). Il numero serve per il rapporto della settimana: se metà dei ticket parla della stessa cosa, il problema non sono i ticket.`,
        street: "Piero Neri, autista, voleva entrare nel gruppo Amministrazione \"per i suoi giri\". Il comando era una riga. La risposta di Laura Ferri, un'ora dopo: \"Gli servono solo gli indirizzi di consegna\". Con quella riga eseguita, un autista avrebbe visto i fatturati di tutti i clienti della Logistica Dama.",
        real: "In Italia il controllo a distanza dei lavoratori è regolato dallo Statuto dei lavoratori (articolo 4) e dal GDPR: non si può fare di nascosto. Nei servizi di assistenza i rapporti periodici al cliente, con i numeri dei ticket e i problemi ricorrenti, fanno parte del contratto.",
      },
    ],
    mistakes: [
      'Dare la priorità a chi grida di più invece che a impatto e urgenza.',
      'Lasciare i ticket "da valutare": le scadenze non si vedono, ma passano.',
      'Rispondere con il gergo: driver, servizio, DNS, firmware.',
      'Scrivere "appena possibile" invece di un orario.',
      'Cercare il colpevole nella risposta all\'utente.',
      'Chiudere con "sistemato", senza causa, passi e verifica.',
      'Chiudere un ticket senza dirlo all\'utente.',
      'Scrivere una password in una nota.',
      'Mettere un ticket OnHold solo per non farlo scadere.',
      'Sbloccare account bloccati in massa durante un sospetto attacco.',
      'Passare un caso con una nota di una riga.',
      'Aprire un portatile in garanzia.',
      'Dare un permesso perché "tanto è un comando".',
    ],
    remember: [
      'Ticket: chi, cosa, cosa è stato fatto, come è finita. Incidente = rotto; richiesta = cosa nuova.',
      'Priorità = impatto × urgenza. Alto+alta = P1, basso+bassa = P4.',
      'SLA: prima risposta e risoluzione. Get-Ticket | Sort-Object DueMin.',
      'Stati: New, InProgress, OnHold (orologio fermo, solo se aspetti l\'utente), Resolved.',
      'Prima risposta: nome, riconosci, cosa hai capito, cosa succede, quando, cosa fare intanto.',
      'Niente gergo, niente colpe, niente promesse impossibili.',
      'Domande aperte per capire, chiuse per confermare. Permesso prima di collegarti.',
      'Nota di lavoro: fatti, non opinioni. Mai password.',
      'Chiusura: causa, soluzione con i passi, verifica. Prima la risposta all\'utente.',
      'Base di conoscenza: Search-KB (codici d\'errore), titolo = sintomo.',
      'Incidenti che si ripetono = un problema: Group-Object Category.',
      'Modifiche: approvazione, piano di rollback, avvisi.',
      'Escalation: permessi, sicurezza, garanzia, SLA. Nota completa e utente avvisato.',
      'Mac: Finder, Impostazioni di Sistema, Spotlight, Monitoraggio Attività, Time Machine, FileVault, Portachiavi.',
      'I permessi li decide il responsabile. Un no gentile, con il perché e la strada.',
    ],
  },
  chW8: {
    epigraph: 'Un PC rotto ferma una persona. Un server rotto ferma un ufficio intero. E un server senza regole non si rompe: lavora per qualcun altro, in silenzio, finché qualcuno non guarda.',
    sections: [
      {
        title: 'Il server, i ruoli e il DHCP',
        text: `Un **server** è un computer che lavora per gli altri: non ha una persona davanti, ha dei **servizi** che rispondono. **Windows Server** è Windows con i **ruoli**: pacchetti che trasformano la macchina in controller di dominio (**AD DS**), in **DNS**, in **DHCP**, in **file server**. \`Get-WindowsFeature | Where-Object Installed\` mostra cosa fa davvero quel server, prima di toccarlo.

Il **DHCP** presta gli indirizzi ai dispositivi della rete. Un **ambito** (scope) è la fila di indirizzi da prestare, per esempio da \`.100\` a \`.149\`: cinquanta posti. Ogni **prestito** (lease) ha una scadenza; finché non scade, l'indirizzo resta occupato anche se il telefono che l'ha preso è uscito dall'ufficio da giorni.

\`Get-DhcpServerv4Scope\` mostra gli ambiti, \`Get-DhcpServerv4ScopeStatistics\` quanto sono pieni (**Free**, **InUse**, **PercentageInUse**), \`Get-DhcpServerv4Lease -ScopeId 10.50.0.0\` chi ha preso cosa. Un ambito pieno al 100% è la causa classica dei PC con indirizzo **169.254.x.x**: hanno chiesto e nessuno ha risposto.

Le cure, con \`Set-DhcpServerv4Scope\`: allargare l'ambito (\`-EndRange\`), mai sopra gli indirizzi fissi di server e stampanti e mai fuori dalla rete; accorciare il prestito (\`-LeaseDuration 1.00:00:00\`, un giorno) dove passano molti ospiti.`,
        street: "Alla Dama Logistica ogni lunedì tre PC si accendevano con un 169.254 e un post-it: \"internet non va\". Ilse ha aperto le statistiche: 50 indirizzi su 50, e 31 erano telefoni di corrieri passati il venerdì, con prestiti di otto giorni. Ambito allargato, prestiti di un giorno: il lunedì dopo, nessun post-it.",
        real: "Il DHCP è descritto dalla RFC 2131. Nelle reti aziendali si separano spesso i dispositivi degli ospiti in una rete a parte (una VLAN guest), con prestiti brevi: così i telefoni di passaggio non consumano gli indirizzi dei PC di lavoro.",
      },
      {
        title: 'Il DNS: zone, record e alias',
        text: `Il **DNS** traduce i nomi in indirizzi. Sul server i nomi stanno nelle **zone**: \`dama.local\` è la zona del dominio, \`_msdcs.dama.local\` quella che serve ai controller. \`Get-DnsServerZone\` le elenca, \`Get-DnsServerResourceRecord -ZoneName dama.local\` mostra i **record**.

I record da conoscere:
- **A**: un nome, un indirizzo IPv4. \`stampante → 10.50.0.31\`
- **CNAME**: un alias, un nome che punta a un altro nome. \`gestionale → srv01\`: se il gestionale cambia server, si cambia una riga sola
- **SRV**: dice dove si trova un servizio; i PC trovano i controller di dominio con \`_ldap._tcp\`. Non si toccano a mano
- **NS** e **SOA**: chi comanda sulla zona. Nemmeno questi

Il guasto più comune non è un record che manca, è un **record vecchio**: il nome giusto con l'indirizzo sbagliato, rimasto lì dopo un cambio di apparecchio. Prima si toglie il vecchio (\`Remove-DnsServerResourceRecord ... -Force\`), poi si mette il nuovo (\`Add-DnsServerResourceRecordA\`). Due record A con lo stesso nome fanno il **round robin**: il DNS risponde a turno, e metà delle volte manda al posto sbagliato.

Sul PC, \`ipconfig /flushdns\` dimentica le risposte vecchie, e \`Resolve-DnsName\` prova il nome. Il DNS dei PC del dominio deve essere il server del dominio, mai uno pubblico: altrimenti zone e record SRV interni non si trovano.`,
        street: "La stampante nuova del magazzino aveva un indirizzo nuovo, il record \"stampante\" no. Per una settimana i PC hanno mandato le stampe a un apparecchio spento in cantina. Mario del magazzino aveva già ordinato una stampante \"che funzioni\". L'ordine è stato annullato con un record DNS.",
        real: "Active Directory non funziona senza DNS: i PC trovano i controller di dominio proprio con i record SRV della zona _msdcs. Per questo, nei problemi di accesso al dominio, la prima domanda di ogni sistemista è sempre \"che DNS usa quel PC?\".",
      },
      {
        title: 'Automatizzare con giudizio: CSV, ForEach e -WhatIf',
        text: `Dieci account a mano sono dieci occasioni di errore. Uno **script** fa la stessa cosa dieci volte nello stesso modo. Ma uno script sbagliato sbaglia dieci volte, velocissimo: per questo si automatizza **con un controllo prima e un controllo dopo**.

I dati arrivano spesso in un file **CSV**: righe di testo con i campi separati da virgole (o punti e virgola), la prima riga con i nomi delle colonne. \`Get-Content\` lo mostra grezzo; \`Import-Csv\` lo trasforma in **oggetti**, uno per riga, con le colonne come proprietà. Da lì si filtra come sempre: \`Import-Csv nuovi.csv | Where-Object { -not $_.Reparto }\` trova le righe con il reparto vuoto.

**ForEach-Object** ripete un blocco per ogni oggetto: dentro, \`$_\` è la riga del momento. \`Import-Csv nuovi.csv | ForEach-Object { New-ADUser -Name $_.Nome -SamAccountName $_.Utente -Path "OU=$($_.Reparto),..." }\`.

Il controllo prima: i dati (campi vuoti, nomi che esistono già) e poi \`-WhatIf\`, la **prova generale**: il comando dice cosa farebbe, senza farlo. Il controllo dopo: contare i risultati (\`Measure-Object\`) e leggere ogni errore rosso. Un errore in mezzo a un ForEach non ferma gli altri giri: se non lo leggi, non sai quale riga è andata storta.`,
        street: "Il CSV delle assunzioni l'aveva compilato l'amministrazione della Dama: una riga senza reparto e un Marco Rossi scritto come il Mario Rossi del magazzino, con lo stesso nome utente. Senza il controllo, Marco avrebbe avuto la posta di Mario. Con -WhatIf, la prova è costata dieci righe gialle e nessun danno.",
        real: "-WhatIf e -Confirm sono parametri comuni di PowerShell: li offrono tutti i cmdlet che cambiano qualcosa. I sistemisti li considerano la cintura di sicurezza degli script; molte aziende chiedono che ogni script di massa venga lanciato prima con -WhatIf e che il risultato sia allegato al ticket.",
      },
      {
        title: 'Defender e gli script degli altri',
        text: `**Microsoft Defender** è l'antivirus integrato di Windows. \`Get-MpComputerStatus\` dice se lavora: **RealTimeProtectionEnabled** (la sorveglianza continua), **AntivirusSignatureAge** (quanti giorni hanno le **firme**, le descrizioni dei malware conosciuti). \`Get-MpPreference\` mostra le impostazioni, tra cui le **esclusioni**: cartelle che Defender non guarda.

Un'esclusione è un buco voluto nel muro. Ha senso per pochi casi documentati (la cartella di un database, su indicazione del produttore). Un'esclusione su una cartella sconosciuta in \`C:\\ProgramData\` è uno dei segni più chiari di un'infezione: il malware si crea una stanza dove l'antivirus non entra.

La cura, in ordine: riaccendere la protezione (\`Set-MpPreference -DisableRealtimeMonitoring $false\`), togliere l'esclusione (\`Remove-MpPreference -ExclusionPath\`), aggiornare le firme (\`Update-MpSignature\`), poi \`Start-MpScan\`. L'ordine conta: una scansione con firme vecchie, o su una cartella esclusa, non trova niente e ti dà una falsa tranquillità. \`Get-MpThreat\` mostra cosa ha trovato, \`Remove-MpThreat\` lo toglie.

Uno **script trovato su un forum** si legge **prima** di lanciarlo: \`Get-Content\`. Righe che spengono la protezione, aggiungono esclusioni, scaricano file da indirizzi strani o creano attività pianificate non "ottimizzano": installano qualcosa.`,
        street: "Il titolare della Dama voleva un server \"più veloce\" e ha incollato uno script trovato su un forum: \"ottimizza-server.ps1, 100% sicuro\". Il server è diventato più lento, non più veloce: un minatore di criptovalute girava a pieno ritmo nella cartella svcupd, quella che lo script aveva escluso da Defender.",
        real: "Spegnere l'antivirus e aggiungere esclusioni è una tecnica così comune che ha una voce sua nel catalogo MITRE ATT&CK (T1562.001, \"Impair Defenses\"). Molte aziende attivano la protezione dalle manomissioni (Tamper Protection) proprio perché uno script non possa spegnere Defender.",
      },
      {
        title: 'Attività pianificate e criteri di esecuzione',
        text: `Un'**attività pianificata** fa partire un programma da sola: a un'ora, all'avvio, all'accesso. È il modo giusto per il backup di notte, ed è anche il nascondiglio preferito del malware, che così riparte a ogni riavvio (**persistenza**). \`schtasks /query\` le elenca, \`schtasks /query /v /tn NOME\` mostra i dettagli: cosa lancia, quando, con quale utente. Sospetti: nomi "da sistema" credibili (Windows Update Helper) che lanciano script in cartelle strane, con la finestra nascosta. Si tolgono con \`schtasks /delete /tn NOME /f\`.

Per creare: \`schtasks /create /tn NOME /tr COMANDO /sc daily /st 02:00 /ru SYSTEM\`. \`/ru SYSTEM\` fa girare l'attività con l'account del computer, anche senza nessuno collegato. Un'attività nuova si prova subito con \`Start-ScheduledTask\`, e si controlla con \`Get-ScheduledTaskInfo\`: **LastTaskResult** \`0\` vuol dire riuscita, \`267011\` mai eseguita.

I **criteri di esecuzione** decidono quali script PowerShell possono partire: **Restricted** (nessuno), **AllSigned** (solo firmati), **RemoteSigned** (i locali sì, quelli scaricati solo se firmati), **Unrestricted**, **Bypass** (tutto, senza avvisi). Valgono per **ambito**: \`Get-ExecutionPolicy -List\` mostra Process, CurrentUser, LocalMachine; vince il primo definito. Sul server il giusto è RemoteSigned su LocalMachine.

Un file scaricato porta il **Mark of the Web**, il segno "viene da Internet". Con RemoteSigned è bloccato: si legge, e solo se è quello che deve essere si usa \`Unblock-File\`. Non è un controllo di sicurezza completo: è una porta con il campanello, non una cassaforte.`,
        street: "Il forum aveva lasciato al server della Dama due regali: un criterio Bypass su tutta la macchina e un'attività \"Windows Update Helper\" che ogni ora rimetteva al suo posto il minatore. Ilse le ha tolte tutte e due, poi ha creato la sua attività: \"Backup notte\". \"Stessa tecnica\", ha detto, \"ma questa la firmiamo noi, nel ticket.\"",
        real: "Microsoft dice chiaramente che i criteri di esecuzione non sono un confine di sicurezza: servono a evitare di lanciare script per sbaglio. Per un controllo vero le aziende usano strumenti come AppLocker o App Control for Business, che decidono quali programmi e script possono girare.",
      },
      {
        title: 'Il minimo privilegio e l\'accesso remoto',
        text: `**Minimo privilegio**: ognuno ha i permessi che servono al suo lavoro, non di più. Chi amministra ha **due account**: uno normale per posta e siti, uno amministrativo (\`adm.nome\`) solo per amministrare. Il gruppo **Domain Admins** ha pochissimi membri: \`Get-ADGroupMember 'Domain Admins'\` per vederli, \`Remove-ADGroupMember\` per togliere chi non ne ha bisogno, \`Disable-ADAccount\` per chi non lavora più lì.

Ogni PC ha anche un amministratore **locale**. Se ha la stessa password su tutti i PC, chi la ruba su un PC entra in tutti. **LAPS** dà a ogni PC una password diversa, cambiata da sola e custodita in Active Directory: \`Get-LapsADPassword -Identity PC -AsPlainText\` la legge, solo per chi è autorizzato.

L'**accesso remoto** evita di correre in magazzino. \`Invoke-Command -ComputerName PC -ScriptBlock { Get-Service Spooler }\` lancia comandi su un altro PC attraverso **WinRM** (PowerShell remoting); lo stesso canale serve per agire, per esempio \`Start-Service\`. Il **Desktop remoto** (RDP) apre lo schermo intero: comodo, ma è la porta che gli attaccanti cercano per prima. Mai esposto su Internet senza VPN e senza MFA.

Ogni accesso remoto si fa con l'account amministrativo giusto, e si scrive nel ticket: chi, su quale PC, cosa ha fatto.`,
        street: "Alla Dama gli amministratori del dominio erano cinque: tra loro il titolare, che leggeva la posta da Domain Admin, e un tecnico esterno che non lavorava più lì da otto mesi. Dopo la pulizia sono rimasti due: Administrator e adm.lumen. Il titolare si è lamentato per un giorno, poi ha capito che lo script del forum, con il suo account nuovo, non avrebbe spento niente.",
        real: "Il modello a livelli (tiering) di Microsoft separa gli account che amministrano i controller di dominio da quelli che amministrano server e PC. LAPS è integrato in Windows dal 2023. L'accesso remoto esposto su Internet resta una delle prime vie d'ingresso dei ransomware nei rapporti annuali degli enti di sicurezza.",
      },
    ],
    mistakes: [
      'Allargare un ambito DHCP fino a coprire gli indirizzi fissi di server e stampanti.',
      'Aggiungere il record DNS nuovo senza togliere quello vecchio.',
      'Toccare a mano i record SRV, NS o SOA del dominio.',
      'Mettere un DNS pubblico sui PC del dominio.',
      'Lanciare uno script su dieci account senza controllare il CSV e senza -WhatIf.',
      'Non leggere gli errori rossi di un ForEach: gli altri giri continuano e l\'errore si perde.',
      'Lanciare la scansione prima di togliere l\'esclusione e aggiornare le firme.',
      'Lanciare uno script del forum senza leggerlo.',
      'Mettere Bypass su LocalMachine "perché così funziona".',
      'Usare Unblock-File senza aver letto il file.',
      'Creare un\'attività pianificata e non provarla mai.',
      'Leggere la posta con un account Domain Admin.',
      'Lasciare in Domain Admins un tecnico esterno con il contratto chiuso.',
      'Esporre il Desktop remoto su Internet.',
    ],
    remember: [
      'Ruoli del server: Get-WindowsFeature. DHCP, DNS, AD DS, file server.',
      'Ambito pieno = PC con 169.254. Get-DhcpServerv4ScopeStatistics: Free, InUse, PercentageInUse.',
      'Set-DhcpServerv4Scope: -EndRange (mai sugli IP fissi), -LeaseDuration (prestiti brevi per gli ospiti).',
      'DNS: A = nome → IP, CNAME = alias, SRV = dove sta un servizio. SRV, NS, SOA non si toccano.',
      'Record vecchio: prima Remove-DnsServerResourceRecord -Force, poi Add-DnsServerResourceRecordA. ipconfig /flushdns.',
      'Import-Csv: righe → oggetti. ForEach-Object { $_.Colonna }. -WhatIf = prova generale.',
      'Prima i dati, poi -WhatIf, poi davvero, poi conta e leggi gli errori.',
      'Get-MpComputerStatus: RealTimeProtectionEnabled, AntivirusSignatureAge. Get-MpPreference: esclusioni.',
      'Ordine: protezione accesa, via l\'esclusione, firme nuove, scansione, Get-MpThreat, Remove-MpThreat.',
      'schtasks /query /v: cosa lancia, quando, con chi. Persistenza = attività con nome credibile.',
      'LastTaskResult 0 = riuscita, 267011 = mai eseguita.',
      'Criteri: Restricted, AllSigned, RemoteSigned, Unrestricted, Bypass. Get-ExecutionPolicy -List.',
      'Mark of the Web + RemoteSigned = bloccato. Leggi, poi Unblock-File.',
      'Minimo privilegio: due account, Domain Admins con pochissimi membri. LAPS: una password per PC.',
      'Invoke-Command -ComputerName PC -ScriptBlock { ... }. RDP mai su Internet senza VPN e MFA.',
    ],
  },
  chW7: {
    epigraph: 'In un dominio una password vale quaranta porte, e un pass dice chi sei a tutte. Per questo chi lavora all\'help desk non apre a chi bussa forte: apre a chi sa verificare.',
    sections: [
      {
        title: 'Il dominio, Kerberos e l\'ora',
        text: `In un **gruppo di lavoro** ogni PC ha i suoi account. In un **dominio** gli account, i gruppi e le regole stanno in un posto solo, **Active Directory**, che gira sui **controller di dominio**. Gli utenti si scrivono \`DOMINIO\\utente\`: \`whoami\` lo mostra. Il PC trova il controller attraverso il **DNS**, che quindi deve essere quello del dominio, mai uno pubblico. \`nltest /dsgetdc:DOMINIO\` dice quale controller risponde, e con quali capacità.

L'autenticazione usa **Kerberos**: all'accesso il controller (il servizio **KDC**) verifica la password e dà un biglietto, il **ticket**; per aprire una cartella il PC mostra un ticket al file server, e la password non gira mai in rete. \`klist\` mostra i biglietti: \`krbtgt\` è quello dell'accesso, \`cifs/SERVER\` quello per le cartelle condivise.

Ogni biglietto ha l'ora stampata sopra: la tolleranza è di **5 minuti**. Oltre, cartelle e posta smettono di funzionare, con l'errore **1398**. I PC prendono l'ora dal controller: \`w32tm /query /status\` mostra l'**Origine** (male se è \`Local CMOS Clock\`), \`w32tm /stripchart /computer:DC01 /samples:3 /dataonly\` misura la differenza, \`w32tm /config /syncfromflags:domhier /update\` e \`w32tm /resync\` rimettono la fonte giusta.`,
        street: "Il PC di Luca Bianchi era tornato da un'assistenza esterna con l'ora \"sistemata a mano\". Nove minuti dopo, nove minuti di troppo: niente cartella Sinistri, Outlook che chiedeva la password ogni dieci minuti. Ilse ha scritto sulla lavagna dell'officina: \"In un dominio l'ora non è un orologio, è una serratura\".",
        real: "Kerberos è nato al MIT negli anni Ottanta ed è lo standard di autenticazione di Active Directory. La tolleranza di 5 minuti è il valore predefinito del criterio \"Tolleranza massima per la sincronizzazione dell'orologio del computer\": esiste per impedire che un biglietto rubato venga riusato più tardi.",
      },
      {
        title: 'Account bloccati e da dove arrivano',
        text: `Il **blocco dell'account** chiude un account dopo un numero di password sbagliate di fila (**LockoutThreshold**), per un tempo stabilito (**LockoutDuration**), contando i tentativi in una finestra (**LockoutObservationWindow**). \`Get-ADDefaultDomainPasswordPolicy\` mostra le regole.

Gli strumenti \`RSAT\` danno all'help desk i comandi di Active Directory. \`Get-ADUser NOME -Properties LockedOut,BadLogonCount,LastBadPasswordAttempt,PasswordLastSet\` mostra lo stato; \`Search-ADAccount -LockedOut\` tutti i bloccati. Il controller scrive l'evento **4740** per ogni blocco, con il **Nome computer chiamante**, e il **4625** per ogni accesso fallito: \`Get-WinEvent -ComputerName DC01 -FilterHashtable @{LogName='Security'; Id=4740} | Format-List\`.

Due schemi da riconoscere. Un account che si blocca a orari regolari dopo un cambio di password: un **dispositivo** con la password vecchia (telefono, unità di rete, vecchio PC); si toglie la causa, poi \`Unlock-ADAccount\`. Tanti account di uffici diversi bloccati in pochi secondi dallo stesso PC: **password spraying**, un attacco; non si sblocca, si raccolgono i fatti e si passa il caso alla sicurezza.`,
        street: "Marta Ferri era stata sbloccata tre mattine di fila. La quarta, Ilse ha letto il 4740: TEL-MFERRI. Il telefono provava la password vecchia ogni quarto d'ora. Cinque minuti al telefono con Marta, e il ticket non si è più riaperto.",
        real: "Le linee guida del NIST sulle identità digitali (SP 800-63B) chiedono di limitare i tentativi falliti per ogni account. I sistemi di monitoraggio delle aziende hanno regole apposta per il password spraying: tanti account, pochi tentativi ciascuno, dalla stessa origine.",
      },
      {
        title: 'Chi chiama, il reset e chi se ne va',
        text: `L'help desk è una porta: chi vuole entrare in un'azienda può provare a farsi dare una password al telefono (**ingegneria sociale**). I segnali: fretta, autorità, un canale diverso dal solito, una mail personale. La difesa: richiamare al numero **in directory** (\`OfficePhone\`, \`MobilePhone\`), confermare con il responsabile (\`Manager\`), segnalare i tentativi.

Il reset: \`Set-ADAccountPassword NOME -Reset\` (la console chiede la password senza mostrarla), poi \`Set-ADUser NOME -ChangePasswordAtLogon $true\`. La password temporanea si consegna a voce o in busta, mai per email. Il tecnico non chiede mai la password di nessuno.

La **delega** dà al primo livello solo certe operazioni in certe OU. Account di servizio e amministratori sono fuori: \`Insufficient access rights to perform the operation\` è il sistema che funziona, e il caso si passa a chi ne è responsabile.

Chi lascia l'azienda: \`Disable-ADAccount\`, una descrizione con motivo, data e ticket, poi \`Get-ADUser NOME | Move-ADObject -TargetPath "OU=Disabilitati,..."\`. Si cancella dopo il periodo deciso dall'azienda. \`Search-ADAccount -AccountInactive -TimeSpan 90\` trova gli account fermi: si verificano con il responsabile prima di chiuderli.`,
        street: "La voce al telefono era quella del direttore Sala, o quasi. Il numero no. Richiamato al cellulare in directory, Sala era in sala riunioni, a dieci metri dall'help desk. Ilse ha mandato a tutta l'azienda una mail di due righe: \"Nessuno di noi vi chiederà mai la password. Nessuno di noi ve la manderà su una mail personale\".",
        real: "Nel 2023 una grande catena di hotel e casinò americana è stata fermata per giorni da un attacco cominciato con una telefonata all'help desk. Da allora molte aziende chiedono, per i reset delle password degli utenti con privilegi, una verifica in persona o con un secondo fattore.",
      },
      {
        title: 'I criteri di gruppo',
        text: `Un **oggetto Criteri di gruppo** (**GPO**) è un pacchetto di regole collegato al dominio o a una **OU**: vale per gli oggetti lì dentro e nelle OU sotto (**ereditarietà**). La parte computer si applica al PC (blocco dello schermo, firewall, BitLocker), la parte utente segue la persona (unità di rete, sfondo). Un **filtro di sicurezza** limita una GPO ai membri di certi gruppi.

\`gpresult /r\` mostra, per computer e utente, dove si trovano nel dominio, le GPO applicate, quelle filtrate e i gruppi. \`gpupdate /force\` riapplica subito i criteri; Windows lo fa da solo all'avvio, all'accesso e ogni 90 minuti circa.

Due trappole. I PC appena aggiunti finiscono in \`CN=Computers\`, un **contenitore predefinito** a cui non si collegano GPO: ricevono solo le regole del dominio. Si spostano con \`Get-ADComputer PC | Move-ADObject -TargetPath "OU=..."\`. E i gruppi entrano nel **token di accesso** solo all'accesso: dopo \`Add-ADGroupMember\` l'utente deve uscire e rientrare (\`logoff\`, o \`shutdown /l\`).`,
        street: "Il PC nuovo di Davide Russo era nel dominio da un giorno: niente blocco dello schermo, niente BitLocker. Nessuno se n'era accorto, perché \"funzionava\". Da quel giorno la procedura di Lumen per i PC nuovi ha una riga in più: \"Spostato nella OU PC? Verificato con gpresult?\".",
        real: "Nelle aziende si usano gli account di preparazione dei PC o gli strumenti di gestione (come Intune o Autopilot) per mettere i PC nuovi direttamente nella OU giusta, oppure si cambia il contenitore predefinito con il comando redircmp.",
      },
    ],
    mistakes: [
      'Correggere l\'ora a mano invece di rimettere la fonte del dominio.',
      'Sbloccare un account senza togliere il dispositivo che lo blocca.',
      'Sbloccare in fretta tanti account caduti insieme dallo stesso PC.',
      'Reimpostare una password richiamando il numero dato da chi chiama.',
      'Mandare una password temporanea per email o in chat.',
      'Chiedere all\'utente la sua password "per fare prima".',
      'Cancellare subito l\'account di chi se ne va invece di disattivarlo.',
      'Disattivare un account inattivo senza chiedere al responsabile.',
      'Lasciare i PC nuovi in CN=Computers.',
      'Aggiungere un utente a un gruppo e chiudere il ticket senza un nuovo accesso.',
    ],
    remember: [
      'Dominio: account in Active Directory, sui controller di dominio. Utente = DOMINIO\\nome.',
      'nltest /dsgetdc:DOMINIO trova il controller. Il DNS dei PC è quello del dominio.',
      'Kerberos: biglietti a tempo, tolleranza 5 minuti. Errore 1398 = ora diversa.',
      'w32tm /query /status (Origine), /stripchart, /config /syncfromflags:domhier /update, /resync.',
      'Blocco: LockedOut, BadLogonCount, LastBadPasswordAttempt. Search-ADAccount -LockedOut.',
      '4740 = account bloccato (Nome computer chiamante). 4625 = accesso fallito.',
      'Prima la causa, poi Unlock-ADAccount. Tanti account in pochi secondi = spraying: escalation.',
      'Si richiama al numero in directory. Reset con -Reset, poi -ChangePasswordAtLogon $true.',
      'Insufficient access rights = fuori delega: si passa il caso.',
      'Chi se ne va: disattiva, descrivi, sposta. Inattivo non vuol dire da disattivare.',
      'GPO: collegata a dominio o OU, ereditata, filtrabile. gpresult /r, gpupdate /force.',
      'CN=Computers non riceve le GPO della Sede. I gruppi nuovi valgono dal prossimo accesso.',
    ],
  },
  chW6: {
    epigraph: 'Il PC che non si rompe non fa notizia, e nessuno ringrazia chi l\'ha tenuto in piedi. Ma ogni guasto evitato è un ticket che non arriva, un dato che non si perde, un cliente che non chiama di notte.',
    sections: [
      {
        title: 'Gli aggiornamenti',
        text: `Ogni programma ha errori, e alcuni sono **vulnerabilità**. La **patch** che le corregge dice a tutti, attaccanti compresi, dove stava il buco: da quel giorno chi non aggiorna è il bersaglio più facile. Microsoft pubblica gli aggiornamenti di sicurezza di regola il **secondo martedì del mese** (Patch Tuesday); ogni mese l'**aggiornamento cumulativo** contiene tutte le correzioni precedenti. Ogni aggiornamento ha un numero **KB**. Una volta l'anno arriva l'aggiornamento delle funzionalità, la nuova versione (24H2): ogni versione è supportata per un tempo limitato.

\`Get-HotFix\` elenca gli aggiornamenti installati con la data: l'ultima riga è la più recente. Windows Update è il servizio \`wuauserv\`. Il tipo di avvio normale è **Manual**; se è **Disabled** Windows non può aggiornarsi e la pagina mostra l'errore **0x80070422**. \`Get-Service wuauserv | Select-Object Name, Status, StartType\` lo mostra, \`Set-Service -StartupType Manual\` e \`Start-Service\` lo rimettono in piedi.

Molti aggiornamenti si completano solo al **riavvio**: "Riavvio necessario" vuol dire che il buco è ancora aperto. Si impostano gli **orari di attività**, si sospende al massimo per qualche giorno, e i driver facoltativi non si installano a occhi chiusi. \`start ms-settings:windowsupdate\` apre la pagina, \`Restart-Computer\` riavvia.`,
        street: "Allo studio Marchi la \"guida per velocizzare il PC\" stava ancora sul desktop, con il punto 3 sottolineato: disattiva Windows Update. Nove mesi senza patch. Teo l'ha stampata e appesa in officina, sotto il titolo \"Come lavorare per gli attaccanti\".",
        real: "Nelle aziende gli aggiornamenti non si lasciano ai singoli PC: si gestiscono in modo centralizzato (Windows Update for Business, Intune, `WSUS`), con un gruppo di PC di prova che li riceve qualche giorno prima degli altri.",
      },
      {
        title: 'Windows 11: requisiti, firmware e disco',
        text: `Dopo la **fine del supporto** una versione di Windows non riceve più correzioni di sicurezza. Le strade sono tre: aggiornare (gratis, se l'hardware ha i requisiti), sostituire il PC, pagare gli aggiornamenti estesi per un tempo limitato. Windows 11 chiede un processore compatibile a 64 bit, 4 GB di RAM, 64 GB di disco, firmware **UEFI** con **Secure Boot** e **TPM 2.0**.

Il **TPM** custodisce le chiavi di cifratura (\`Get-Tpm\`, \`tpm.msc\` per la versione): a volte c'è ma è spento nel firmware. Il **Secure Boot** lascia partire solo programmi di avvio firmati, e blocca i malware che si installano prima di Windows. \`Confirm-SecureBootUEFI\` risponde True o False, oppure dà un errore se il PC si avvia in modalità **BIOS** legacy (o \`CSM\`).

Il BIOS avvia da dischi **MBR** (4 partizioni principali, 2 TB), l'UEFI da dischi **GPT** (128 partizioni, indice di riserva). \`Get-Disk\` mostra lo stile. \`mbr2gpt /validate /allowFullOS\` controlla e \`mbr2gpt /convert /allowFullOS\` converte senza perdere i dati; poi \`shutdown /r /fw /t 0\` porta nel firmware per scegliere UEFI e Secure Boot. Prima di tutto, sempre: **backup**.

Si aggiorna **sul posto** (programmi e file restano) quando Windows è sano; si fa un'**installazione pulita** da chiavetta quando è da rifare. Con tanti PC si distribuisce un'immagine, anche dalla rete (\`PXE\`). Partizioni di Windows in NTFS; le chiavette in \`FAT32\` (file massimo 4 GB) o \`exFAT\`.`,
        street: "All'autofficina Corti il PC sembrava \"non compatibile\" per lo strumento di Microsoft. Mancava solo una cosa: il firmware in modalità compatibilità, per colpa di un disco preparato alla vecchia maniera. Mezz'ora di lavoro al posto di un PC nuovo.",
        real: "Lo strumento Controllo integrità PC di Microsoft dice se un PC è pronto per Windows 11. Nelle aziende la stessa verifica si fa su centinaia di PC insieme, con gli strumenti di gestione o con script PowerShell come quelli di questo capitolo.",
      },
      {
        title: 'Le app e i dischi',
        text: `Windows Update non aggiorna browser, lettori di PDF e programmi per gli archivi compressi, che sono tra le porte d'ingresso preferite. \`winget\` è il **gestore di pacchetti** di Windows: \`winget list\` (con la colonna Disponibile), \`winget upgrade\`, \`winget upgrade --id ID\` o \`--all\`, \`winget uninstall\`. Prima di installare verifica l'**hash** del file. I programmi con origine vuota sono installati a mano: i gestionali si aggiornano con il fornitore.

I **programmi potenzialmente indesiderati** arrivano dentro l'installazione di programmi gratuiti, con una casella già spuntata: barre degli sconti, falsi ottimizzatori, motori di ricerca cambiati. Si disinstallano e si controlla l'avvio.

Sotto il **10-15%** di spazio libero il PC rallenta e gli aggiornamenti falliscono. \`Get-Volume\` mostra lo spazio, **Pulizia disco** (\`cleanmgr\`, o \`cleanmgr /d C: /verylowdisk\`) lo libera senza toccare i documenti. Mai cancellare a mano dentro \`C:\\Windows\`.

Un **HDD** ha piatti e testina e soffre la **frammentazione**: si deframmenta. Un **SSD** è memoria senza parti in movimento: deframmentarlo è inutile e lo consuma, ha bisogno del **TRIM**. \`Get-PhysicalDisk\` mostra il tipo (MediaType); \`Optimize-Volume -DriveLetter C -ReTrim\`, \`-Analyze\` e \`-Defrag\` fanno il resto. Windows lo fa da solo ogni settimana.`,
        street: "All'agenzia Bruni la barra degli sconti era arrivata con un convertitore di PDF gratuito. La titolare non ricordava di averla installata, ed era proprio questo il segno. Teo le ha lasciato un post-it sul monitor: \"Prima di Avanti, leggi le caselle\".",
        real: "Nelle aziende le app si distribuiscono e si aggiornano dal centro, con Intune o strumenti simili, e gli utenti non hanno i diritti di amministratore per installare da soli: la difesa più efficace contro i programmi indesiderati.",
      },
      {
        title: 'Backup, BitLocker e la fine del PC',
        text: `La **regola 3-2-1**: tre copie, su due supporti diversi, una fuori sede. Il backup **completo** copia tutto; l'**incrementale** solo quello cambiato dall'ultimo backup; il **differenziale** quello cambiato dall'ultimo completo. Un backup mai provato non è un backup, e una cartella sincronizzata nel cloud non è un backup: copia anche le cancellazioni e i file cifrati.

\`robocopy ORIGINE DEST /E\` copia cartelle intere e la volta dopo salta i file uguali; \`/L\` è la prova senza copiare; \`/MIR\` rende la destinazione identica e **cancella** quello che manca nell'origine. Il disco del backup, finita la copia, si scollega: quello sempre collegato il ransomware lo cifra.

**BitLocker** (edizioni Pro e superiori) cifra il disco intero: chi ruba il portatile non legge niente. La chiave sta nel **TPM**; quando il TPM non sblocca (firmware aggiornato, scheda madre cambiata) serve la **chiave di ripristino** di 48 cifre, da tenere fuori dal PC: account Microsoft, directory aziendale, copia stampata. \`manage-bde -status\`, \`manage-bde -on C: -RecoveryPassword\` e un riavvio per il test, \`manage-bde -protectors -get C:\` per l'ID e la chiave.

L'ambiente: un **UPS** contro i blackout e una protezione dalle sovratensioni, prese d'aria libere e niente polvere, umidità nella media, un braccialetto antistatico quando apri il PC. Alla fine della vita: prima i **dati** (ripristino con pulizia dell'unità se era cifrato, distruzione fisica con certificato se no), poi i **RAEE** all'isola ecologica, le batterie al litio alla raccolta apposita, senza forarle.`,
        street: "Il commercialista Greco ha chiesto se la chiave di 48 cifre poteva tenerla \"in un file sul desktop, così la trovo\". Teo ha risposto con una domanda: \"E il giorno che il desktop non si apre?\". La chiave è finita stampata nella cassaforte, e salvata nell'account Microsoft.",
        real: "Il GDPR chiede di proteggere i dati personali con misure adeguate, e la cifratura è citata esplicitamente. Se si perde un portatile cifrato, di solito non si deve comunicare la violazione alle persone coinvolte: i dati sono illeggibili.",
      },
    ],
    mistakes: [
      'Credere al cliente che dice "si aggiorna da solo" senza guardare la data dell\'ultimo aggiornamento.',
      'Rimandare per settimane il riavvio che completa gli aggiornamenti.',
      'Passare il firmware a UEFI prima di convertire il disco in GPT.',
      'Convertire o partizionare un disco senza un backup.',
      'Aggiornare il gestionale del cliente senza il fornitore, a ridosso di una scadenza.',
      'Cancellare a mano file dentro C:\\Windows per liberare spazio.',
      'Deframmentare un SSD.',
      'Usare /MIR senza sapere che cancella, e lasciare il disco del backup sempre collegato.',
      'Salvare la chiave di ripristino di BitLocker sullo stesso PC che protegge.',
    ],
    remember: [
      'Get-HotFix: l\'ultima riga è l\'ultimo aggiornamento. 0x80070422 = wuauserv disabilitato.',
      'Aggiornamenti: Patch Tuesday, cumulativo mensile, KB. "Riavvio necessario" = buco ancora aperto.',
      'Windows 11: TPM 2.0, UEFI con Secure Boot, 4 GB di RAM, 64 GB di disco.',
      'BIOS avvia da MBR, UEFI da GPT. mbr2gpt /validate, poi /convert, poi firmware in UEFI.',
      'Sul posto = programmi e file restano. Installazione pulita = da zero, dal backup.',
      'winget list, winget upgrade --id ID o --all, winget uninstall.',
      'Sotto il 10-15% libero il PC soffre: cleanmgr. SSD: -ReTrim. HDD: -Defrag.',
      '3-2-1. Completo, incrementale (dall\'ultimo backup), differenziale (dall\'ultimo completo).',
      'robocopy /E copia, /L prova, /MIR cancella. Il disco del backup si scollega.',
      'BitLocker: chiave nel TPM, chiave di ripristino di 48 cifre fuori dal PC.',
      'UPS, polvere, antistatico. RAEE e batterie alle raccolte apposite, i dati prima cancellati.',
    ],
  },
  chW5: {
    epigraph: 'Ogni PC che smette di funzionare ha una storia: qualcosa è cambiato, e Windows l\'ha scritto da qualche parte. Il tecnico non indovina: legge, fa un\'ipotesi, la verifica, e solo allora tocca.',
    sections: [
      {
        title: 'Il metodo e la schermata blu',
        text: `Il supporto segue sempre **sei passi**: identificare il problema (domande, registri, copia dei dati), formulare un'ipotesi sulla causa più probabile, verificarla, fare un piano e applicarlo, controllare che tutto funzioni e prevenire che ricapiti, documentare. Saltare il terzo passo è il modo più comune di "riparare" la cosa sbagliata.

La **schermata blu** è l'arresto di emergenza del kernel: Windows trova un errore troppo grave, salva un file di dump e riparte. Due cose da leggere: il **codice di arresto** (DRIVER_IRQL_NOT_LESS_OR_EQUAL, MEMORY_MANAGEMENT, CRITICAL_PROCESS_DIED, INACCESSIBLE_BOOT_DEVICE...) e, quando c'è, il file indicato da "Operazione non riuscita". I file \`.sys\` sono quasi sempre driver.

Il **Registro eventi**, registro System, conserva la storia: l'evento **41 di Kernel-Power** dice solo che il PC si è spento male, all'accensione successiva; l'evento **1001** accanto porta il codice di arresto; l'**Id 19 di WindowsUpdateClient** dice cosa ha installato Windows Update. \`Get-WinEvent -FilterHashtable @{LogName='System'; Id=41}\` filtra per numero, con \`Level=1\` solo i critici, con \`ProviderName\` per fonte. **Monitoraggio affidabilità** (\`perfmon /rel\`) mette tutto in fila giorno per giorno.`,
        street: "Alla Ferramenta Ferri il primo tecnico aveva cambiato l'alimentatore, perché \"Kernel-Power vuol dire corrente\". Le schermate blu sono continuate. Teo ha letto il 1001 accanto, il giorno prima ha trovato un driver Wi-Fi nuovo, e ha chiuso il ticket in mezz'ora.",
        real: "La metodologia in sei passi è un obiettivo d'esame di CompTIA A+. Per l'analisi dei file di dump i tecnici usano WinDbg di Microsoft: il comando !analyze -v indica il modulo più probabile.",
      },
      {
        title: 'Driver e punti di ripristino',
        text: `**Gestione dispositivi** (\`devmgmt.msc\`) mostra l'hardware per categoria: il **triangolo giallo** indica un problema, con un codice (10: non si avvia; 28: driver non installato; 43: fermato da Windows), la freccia in giù un dispositivo disattivato. \`Get-PnpDevice -Status Error\` mostra solo i dispositivi con un problema.

Per un driver nuovo che fa danni si va dal più leggero al più pesante: **Ripristina driver** (Proprietà, scheda Driver), poi il **punto di ripristino**, poi la disinstallazione del dispositivo, e solo alla fine la reinstallazione di Windows. Un punto di ripristino riporta indietro driver, programmi, Registro e impostazioni; **non tocca i documenti**, e per questo non è un backup.

\`Get-ComputerRestorePoint\` elenca i punti con il numero (SequenceNumber); \`Restore-Computer -RestorePoint N\` torna a quel momento. Prima di una modifica rischiosa si crea un punto con \`Checkpoint-Computer -Description "..."\`. Se la **Protezione del sistema** è spenta non esistono punti: si attiva con \`Enable-ComputerRestore -Drive "C:\\"\`.`,
        street: "Gino della ferramenta ha chiesto a Teo se il ripristino gli avrebbe cancellato le fatture di novembre. Teo gli ha mostrato che il punto 37 era del 26/11 e che i documenti non si toccano. Gino ha detto di sì, ma ha voluto lo stesso la chiavetta con la copia.",
        real: "Windows crea da solo un punto di ripristino prima di installare un driver o un aggiornamento importante, se la protezione è attiva. Su molti PC nuovi è spenta: attivarla è tra le prime cose che si fanno quando si prepara un PC per un cliente.",
      },
      {
        title: 'File di sistema e disco',
        text: `I **file di sistema** si rovinano per un aggiornamento interrotto, un disco con settori difettosi o un malware. I sintomi: menu Start che non si apre, Impostazioni che si chiudono, errori di file mancanti. \`sfc /scannow\`, da un prompt come amministratore, confronta i file protetti con le copie buone e li sostituisce.

Le copie buone stanno nell'**archivio dei componenti** (\`C:\\Windows\\WinSxS\`). Se è rovinato anche lui, sfc "non riesce a correggerne alcuni". Allora si usa \`DISM /Online /Cleanup-Image\` con \`/CheckHealth\` (veloce), \`/ScanHealth\` (completo) o \`/RestoreHealth\` (ripara scaricando da Windows Update). L'ordine è sempre **prima DISM, poi sfc**.

\`chkdsk C:\` controlla il file system **senza toccare niente**. \`chkdsk C: /f\` corregge gli errori, \`/r\` cerca anche i settori danneggiati. Il disco di Windows è in uso, quindi la correzione viene **programmata al riavvio**: il risultato finisce nel registro Applicazione, fonte Wininit, Id 1001. Settori danneggiati che aumentano vogliono dire un disco che muore: copia dei dati e disco nuovo.`,
        street: "Alla Tabaccheria Neri un blackout durante un aggiornamento aveva rovinato file, magazzino dei ricambi e indice del disco. DISM, sfc e chkdsk, in quest'ordine, e un riavvio. Poi Teo ha lasciato in negozio il preventivo per un gruppo di continuità.",
        real: "sfc scrive il dettaglio di ogni file controllato nel file `CBS.log`, nella cartella dei log di Windows. DISM /RestoreHealth può usare anche un'immagine di Windows locale, con l'opzione /Source, quando il PC non raggiunge Windows Update.",
      },
      {
        title: 'Avvio, modalità provvisoria e Registro',
        text: `La **modalità provvisoria** avvia Windows con il minimo: driver e servizi di Microsoft, niente programmi all'avvio, niente driver di altri produttori. Esiste minima, con rete e con prompt dei comandi. Ci si entra da **Maiusc + Riavvia** (l'ambiente di ripristino, WinRE: Risoluzione dei problemi, Opzioni avanzate, Impostazioni di avvio), da \`msconfig\` (scheda Avvio, Avvio sicuro) o con \`bcdedit /set {current} safeboot minimal\`. Con bcdedit e msconfig **ogni** riavvio resta in provvisoria finché non si toglie l'opzione: \`bcdedit /deletevalue {current} safeboot\`.

Molti programmi partono con Windows perché sono scritti nel **Registro di sistema**, nelle chiavi **Run**: \`HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\` per l'utente collegato, la stessa sotto **HKLM** per tutti gli utenti. \`reg query CHIAVE\` le legge; \`reg delete CHIAVE /v NOME /f\` cancella un solo valore. Il Registro non ha Cestino: non si cancella mai la chiave intera.

Un programma che si fa rilanciare da un altro processo non si ferma con \`taskkill\`: si toglie dall'avvio in modalità provvisoria, poi si disinstalla e si fa una scansione antimalware. Gli **scareware**, i falsi ottimizzatori che spaventano con centinaia di "problemi", sono il caso più comune.`,
        street: "Alla Pasticceria Orlando TurboPC Pro era rinato tre volte sotto gli occhi della titolare. In modalità provvisoria non è partito, e Teo l'ha tolto dalla chiave Run in un minuto. Al nipote ha lasciato un biglietto: \"Prima di installare, chiedi\".",
        real: "Oltre alle chiavi Run, i programmi possono partire da attività pianificate, servizi e cartella Esecuzione automatica. Lo strumento Autoruns di Microsoft Sysinternals le mostra tutte insieme ed è tra i più usati dal supporto.",
      },
    ],
    mistakes: [
      'Prendere l\'evento Kernel-Power 41 per la causa, invece che per il sintomo.',
      'Cambiare pezzi o reinstallare prima di aver verificato un\'ipotesi.',
      'Fare un ripristino senza un punto di ripristino nuovo e senza avvisare il cliente.',
      'Rilanciare sfc all\'infinito invece di riparare prima l\'archivio con DISM.',
      'Lanciare chkdsk /r su un disco che sta morendo prima di averne copiato i dati.',
      'Lasciare il PC in modalità provvisoria dimenticando di togliere safeboot.',
      'Cancellare tutta la chiave Run invece del solo valore del programma.',
    ],
    remember: [
      'Sei passi: identificare, ipotesi, verifica, piano, controllo e prevenzione, documentazione.',
      'Kernel-Power 41 = spento male. BugCheck 1001 = codice di arresto. WindowsUpdateClient 19 = cosa è stato installato.',
      'Get-PnpDevice -Status Error: solo i dispositivi con il triangolo giallo.',
      'Ripristina driver, poi punto di ripristino: i documenti restano. Checkpoint-Computer prima di toccare.',
      'Prima DISM /Online /Cleanup-Image /RestoreHealth, poi sfc /scannow.',
      'chkdsk C: guarda; /f corregge al riavvio; /r cerca i settori.',
      'Provvisoria: bcdedit /set {current} safeboot minimal, e alla fine /deletevalue.',
      'reg query e reg delete /v sulle chiavi Run di HKCU (utente) e HKLM (computer).',
    ],
  },
  chW4: {
    epigraph: 'Il cliente dice "Internet non va". Il tecnico non ci crede e non lo smentisce: chiede al PC, un passo alla volta, dal cavo fino al sito. La risposta è sempre in uno di quei passi.',
    sections: [
      {
        title: 'Il metodo e il DHCP',
        text: `Un guasto di rete si cerca **dal vicino al lontano**: il PC ha un indirizzo valido? Raggiunge il **gateway**, il router dell'ufficio? Raggiunge Internet con un indirizzo numerico? Riesce a trasformare i nomi in indirizzi? Si passa al controllo successivo solo se quello prima funziona.

L'indirizzo lo assegna il **DHCP**, di solito sul router, insieme a subnet mask, gateway e server DNS. Se nessun DHCP risponde, Windows si dà da solo un indirizzo **169.254** (APIPA), senza gateway: con quello il PC non raggiunge niente. Le cause tipiche sono il router spento o in riavvio, un cavo staccato, una presa non collegata.

\`ipconfig\` mostra la configurazione, \`ipconfig /all\` anche DHCP, DNS e indirizzo fisico. \`ipconfig /release\` restituisce l'indirizzo e \`ipconfig /renew\` ne chiede uno nuovo: da remoto si usa solo /renew, perché /release ti scollega. \`ping\` dice se un indirizzo risponde, in quanti millisecondi e con quanti pacchetti persi.`,
        street: "Al Panificio Gallo il PC della cassa si era acceso mentre il router ripartiva dopo un blackout. Si era dato un 169.254 e da allora non chiedeva più. Due comandi, trenta secondi: Teo dice che è il ticket più bello che esista.",
        real: "L'indirizzo APIPA è descritto nello standard RFC 3927. Nell'esame CompTIA A+ è tra le domande più frequenti: un indirizzo 169.254 indica sempre un problema di DHCP.",
      },
      {
        title: 'Nomi, DNS e tracert',
        text: `Il **DNS** è la rubrica della rete: trasforma un nome, come catasto.nc, nell'indirizzo IP del computer. Se \`ping 1.1.1.1\` risponde ma \`ping catasto.nc\` dice "impossibile trovare l'host", la strada funziona: è la rubrica che non va.

\`nslookup NOME\` chiede un nome al DNS e dice quale server ha interrogato. Un timeout vuol dire che il server non risponde. I server DNS si leggono con \`ipconfig /all\` o \`Get-DnsClientServerAddress\`. Di solito li assegna il DHCP; scritti a mano vincono su quelli automatici e non seguono i cambiamenti. \`Set-DnsClientServerAddress -InterfaceAlias Ethernet -ResetServerAddresses\` torna a quelli del DHCP.

Windows tiene una **cache DNS**: dopo una correzione si svuota con \`ipconfig /flushdns\` o \`Clear-DnsClientCache\`. \`tracert\` mostra i router attraversati fino alla destinazione, uno per riga: gli asterischi dicono dove il percorso si ferma.`,
        street: "All'Agenzia Riva un tecnico di passaggio aveva scritto a mano il DNS del vecchio server, anni prima. Il server è stato spento in estate, e da allora il titolare apriva i siti solo dal telefono. Nessuno aveva pensato di guardare la rubrica.",
        real: "Negli uffici il DNS del router o del server conosce anche i nomi interni (stampanti, NAS, server). Mettere un DNS pubblico su un PC aziendale fa funzionare Internet, ma rompe tutto il resto: è uno degli errori più comuni del primo livello.",
      },
      {
        title: 'Profilo di rete, firewall e porte',
        text: `Windows assegna a ogni rete un **profilo**: **Public** (bar, albergo, aeroporto), dove il PC si nasconde e non condivide niente; **Private** (casa, piccolo ufficio), dove si fa trovare e può condividere; **Domain**, che sceglie da solo nelle reti aziendali. \`Get-NetConnectionProfile\` lo mostra, \`Set-NetConnectionProfile -NetworkCategory Private\` lo cambia.

Il **firewall** di Windows filtra le connessioni in entrata, con regole diverse per ogni profilo. \`Get-NetFirewallProfile\` mostra se è attivo. Non si spegne mai per risolvere un problema: si corregge la causa, per esempio un profilo sbagliato.

Una **porta** indica il programma dentro un computer: 443 il web, 445 la condivisione di file, 3389 il desktop remoto. Il ping dice solo se il computer risponde. \`Test-NetConnection NOME -Port N\` prova anche la porta: **PingSucceeded** vero e **TcpTestSucceeded** falso vuol dire computer acceso ma servizio fermo, o bloccato sul server.`,
        street: "Allo Studio Luna un aggiornamento ha fatto vedere a Windows la rete dell'ufficio come \"Rete 2\", nuova e quindi pubblica. Il collega prima di Ilse aveva proposto di spegnere il firewall. Ilse ha cambiato una parola sola: Private.",
        real: "Le linee guida di sicurezza per Windows chiedono il firewall attivo su tutti i profili, e le reti non controllate sempre su Public. Disattivare il firewall per far funzionare una condivisione è tra le cause di diffusione dei ransomware nelle piccole reti.",
      },
      {
        title: 'Unità di rete e stampanti',
        text: `Un'**unità di rete** è una lettera, come Z:, che punta a una cartella condivisa con un percorso \`\\\\SERVER\\Cartella\`. Spesso il server è un **NAS**, un archivio di rete. \`net use\` mostra le unità e il loro stato; \`net use Z: /delete\` ne scollega una; \`net use Z: \\\\SERVER\\Cartella /persistent:yes\` la collega e la ricollega a ogni accesso.

Le stampanti di rete si raggiungono con una **porta TCP/IP** verso il loro indirizzo. Se la stampante cambia indirizzo, il PC la cerca ancora al vecchio e la mostra **Offline**. \`Get-Printer\` e \`Get-PrinterPort\` mostrano stampanti, porte e indirizzi; \`Add-PrinterPort\` crea una porta nuova e \`Set-Printer -PortName\` la assegna.

Per non ripetere il problema, alle stampanti si dà un indirizzo fisso con una **prenotazione DHCP**: il router riconosce la stampante dal suo indirizzo fisico (MAC) e le dà sempre lo stesso indirizzo.`,
        street: "Allo studio Costa la stampante della sala riunioni era stata spostata di due stanze. Nuova presa, nuovo indirizzo, e quattro PC che la cercavano ancora al vecchio. Teo ha sistemato i PC e poi il router, perché non succedesse più.",
        real: "Molte stampanti di rete mostrano il proprio indirizzo nel menu del display, o lo stampano in una pagina di configurazione. È il primo posto dove guardare quando una stampante risulta offline.",
      },
    ],
    mistakes: [
      'Cominciare dal sito o dal browser invece che dall\'indirizzo del PC.',
      'Usare ipconfig /release in assistenza remota, e perdere la connessione.',
      'Scrivere a mano un DNS pubblico su un PC che deve trovare i nomi interni.',
      'Spegnere il firewall per far funzionare una condivisione.',
      'Mettere su Private una rete che non si controlla.',
      'Pensare che un ping riuscito voglia dire che il programma funziona.',
    ],
    remember: [
      'Dal vicino al lontano: indirizzo, gateway, Internet con un numero, nomi.',
      '169.254 = APIPA: il DHCP non ha risposto. ipconfig /renew per chiedere di nuovo.',
      'Il numero risponde e il nome no: DNS. nslookup, ipconfig /all, ipconfig /flushdns.',
      'Profilo Public o Private; il firewall resta acceso.',
      'Test-NetConnection -Port: PingSucceeded è il computer, TcpTestSucceeded il programma.',
      'net use per le unità; Get-Printer, Add-PrinterPort, Set-Printer per le stampanti.',
    ],
  },
};
