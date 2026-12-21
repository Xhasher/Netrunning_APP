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
};
