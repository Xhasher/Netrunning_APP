// Manuale, parte Windows: i comandi del prompt dei comandi (cmd.exe) e i programmi di sistema
// che il tecnico lancia da qualsiasi console. Le schede hanno "win": esistono su Windows, non nel
// deck Linux (gli esempi si provano sul PC del banco, BANCO-01).

import { ALIASES, MANPAGES, doc } from './manpages';

const WIN = 'Windows · prompt e sistema';
const GUI = 'Windows · finestre e console';

doc('dir', {
  win: true,
  cat: WIN,
  short: 'elenca file e cartelle (Windows)',
  synopsis: 'dir [cartella] [/a]',
  description: [
    'L\'equivalente di "ls" nel prompt dei comandi di Windows: mostra il contenuto di una cartella, con data, ora, dimensione e la scritta <DIR> accanto alle cartelle.',
    'In fondo dice quanti file e quante cartelle ha contato, e quanto spazio resta sul disco: un modo veloce per accorgersi di un disco quasi pieno.',
  ],
  options: [['/a', 'mostra anche i file nascosti e di sistema']],
  examples: [
    ['dir', 'il contenuto della cartella in cui sei'],
    ['dir Documents', 'il contenuto di una sottocartella'],
    ['dir /a', 'anche i file nascosti'],
  ],
  notes: ['Windows non distingue maiuscole e minuscole: DIR, dir e Dir sono lo stesso comando, e "documents" trova "Documents".', 'Esplora file mostra "Documenti", ma sul disco la cartella si chiama Documents: il nome italiano è solo un\'etichetta.'],
  see: ['type', 'tree', 'cd'],
});

doc('type', {
  win: true,
  cat: WIN,
  short: 'mostra il contenuto di un file di testo (Windows)',
  synopsis: 'type file',
  description: ['L\'equivalente di "cat" nel prompt dei comandi: stampa a schermo il contenuto di un file di testo. Su un file che non è testo (un documento Word, una foto) mostra simboli senza senso: non è rotto, non è testo.'],
  examples: [['type Documents\\checklist.txt', 'legge un file di testo'], ['type "C:\\Users\\tecnico\\Documents\\note banco.txt"', 'un percorso con gli spazi va tra virgolette']],
  notes: ['Se il nome contiene spazi servono le virgolette, altrimenti il prompt lo spezza in due parole e cerca file che non esistono.'],
  see: ['dir', 'copy'],
});

doc('copy', {
  win: true,
  cat: WIN,
  short: 'copia file (Windows)',
  synopsis: 'copy origine destinazione',
  description: ['Copia uno o più file. La destinazione può essere una cartella (il file mantiene il nome) o un nome nuovo. Il file originale resta dov\'era: per spostarlo si usa move.'],
  examples: [['copy Documents\\checklist.txt Desktop', 'copia un file sul Desktop'], ['copy "Documents\\note banco.txt" "Documents\\note banco - copia.txt"', 'una copia con un altro nome']],
  notes: ['Prima di toccare i file di un utente, chiedi. Copiare è quasi sempre più prudente che spostare: se sbagli, l\'originale è ancora lì.'],
  see: ['dir', 'type'],
});

doc('ver', {
  win: true,
  cat: WIN,
  short: 'mostra la versione di Windows',
  synopsis: 'ver',
  description: ['Stampa una riga con il numero di versione e di build di Windows, per esempio "Versione 10.0.22631.4460". Anche Windows 11 si dichiara 10.0: a distinguerli è il numero di build (19045 è Windows 10, da 22000 in su è Windows 11).'],
  examples: [['ver', 'la versione, in una riga']],
  see: ['winver', 'systeminfo'],
});

doc('systeminfo', {
  win: true,
  cat: WIN,
  short: 'la scheda completa del PC (Windows)',
  synopsis: 'systeminfo',
  description: [
    'Mostra in un colpo solo tutto quello che serve per aprire un ticket: nome del PC, edizione e build di Windows, produttore e modello, processore, memoria totale e libera, dominio o gruppo di lavoro, aggiornamenti installati, schede di rete.',
    'La riga "Tempo di avvio sistema" dice quando il PC è stato acceso l\'ultima volta davvero: se sono settimane, un riavvio è la prima cosa da provare.',
  ],
  examples: [['systeminfo', 'tutte le informazioni'], ['systeminfo | findstr Memoria', 'solo le righe sulla memoria']],
  notes: ['Con l\'avvio rapido di Windows, "Arresta il sistema" non azzera il tempo di avvio: solo "Riavvia" lo fa.'],
  see: ['winver', 'msinfo32', 'hostname'],
});

doc('ipconfig', {
  win: true,
  cat: WIN,
  short: 'la configurazione di rete (Windows)',
  synopsis: 'ipconfig [/all] [/flushdns]',
  description: [
    'Mostra, per ogni scheda di rete, l\'indirizzo IPv4, la subnet mask e il gateway predefinito. Con /all aggiunge l\'indirizzo fisico (MAC), il server DHCP che ha dato l\'indirizzo e i server DNS.',
    'Un indirizzo che comincia con 169.254 vuol dire che il PC non ha ricevuto un indirizzo dalla rete: il problema è il collegamento o il server DHCP, non Internet.',
  ],
  options: [['/all', 'tutti i dettagli: MAC, DHCP, DNS'], ['/flushdns', 'svuota la memoria dei nomi già risolti']],
  examples: [['ipconfig', 'indirizzo, maschera e gateway'], ['ipconfig /all', 'tutti i dettagli'], ['ipconfig /flushdns', 'svuota la cache DNS']],
  notes: ['Su Linux il comando simile è "ip a" (o il vecchio ifconfig). Attenzione a non confonderli: "ifconfig" su Windows non esiste.'],
  see: ['ping', 'systeminfo'],
});

doc('tasklist', {
  win: true,
  cat: WIN,
  short: 'elenca i processi con il loro PID (Windows)',
  synopsis: 'tasklist',
  description: ['Elenca i programmi in esecuzione con il nome dell\'eseguibile, il PID (il numero che identifica il processo) e la memoria che occupa. È la versione da riga di comando della scheda Processi di Gestione attività, e funziona anche in assistenza remota, dove le finestre non arrivano.'],
  examples: [['tasklist', 'tutti i processi'], ['tasklist | findstr notepad', 'solo i processi che si chiamano notepad']],
  notes: ['Più processi possono avere lo stesso nome (svchost.exe ne ha decine): per chiuderne uno solo serve il PID.'],
  see: ['taskkill', 'taskmgr'],
});

doc('taskkill', {
  win: true,
  cat: WIN,
  short: 'termina un processo (Windows)',
  synopsis: 'taskkill /PID numero [/F]  ·  taskkill /IM nome.exe [/F]',
  description: [
    'Chiude un processo indicato per numero (/PID) o per nome (/IM, che chiude tutti i processi con quel nome). Senza /F chiede al programma di chiudersi da solo, come la X della finestra; un programma bloccato non risponde e va chiuso con /F.',
    'Chiudere a forza un programma fa perdere quello che non era salvato: prima si chiede all\'utente.',
  ],
  options: [['/PID', 'il numero del processo'], ['/IM', 'il nome dell\'eseguibile'], ['/F', 'chiusura forzata']],
  examples: [['taskkill /IM notepad.exe', 'chiede a tutti i Blocco note di chiudersi'], ['taskkill /PID 5120 /F', 'chiude a forza il processo 5120']],
  notes: ['I processi di sistema (csrss, lsass, wininit...) non si chiudono: Windows nega l\'accesso, e se ci riuscissi il PC si fermerebbe.'],
  see: ['tasklist', 'taskmgr'],
});

doc('shutdown', {
  win: true,
  cat: WIN,
  short: 'riavvia o spegne Windows',
  synopsis: 'shutdown /r | /s [/t secondi]',
  description: ['Riavvia (/r) o spegne (/s) il computer. /t 0 lo fa subito, senza il minuto di attesa. Il riavvio svuota davvero la memoria e ricarica i driver: è il primo rimedio per un PC acceso da settimane.'],
  options: [['/r', 'riavvia'], ['/s', 'arresta'], ['/t', 'attesa in secondi prima di farlo']],
  examples: [['shutdown /r /t 0', 'riavvia subito']],
  notes: ['Con l\'avvio rapido, "Arresta" salva lo stato del sistema e lo ricarica all\'accensione: non è un vero riavvio. Su un PC lontano, avvisa l\'utente prima: perde quello che non ha salvato.'],
  see: ['systeminfo'],
});

doc('winver', {
  win: true,
  cat: GUI,
  short: 'finestra con edizione e versione di Windows',
  synopsis: 'winver',
  description: ['Apre la finestra "Informazioni su Windows": edizione (Home, Pro...), versione (per esempio 24H2) e build. Si lancia da Win+R. È la prima domanda di quasi ogni ticket: molte soluzioni valgono solo per certe edizioni.'],
  examples: [['winver', 'edizione, versione e build']],
  see: ['ver', 'systeminfo'],
});

doc('taskmgr', {
  win: true,
  cat: GUI,
  short: 'Gestione attività (Windows)',
  synopsis: 'taskmgr  ·  Ctrl+Maiusc+Esc',
  description: [
    'Gestione attività: quali programmi girano, quanta CPU e memoria usano, quali partono all\'accensione (scheda Avvio, con l\'impatto di ognuno). Si apre con Ctrl+Maiusc+Esc, anche quando il PC sembra bloccato.',
    'Nella scheda Processi un clic su CPU ordina dal più affamato: un programma fermo al 90% da minuti è quasi sempre il colpevole della lentezza.',
  ],
  examples: [['taskmgr', 'apre Gestione attività']],
  see: ['tasklist', 'taskkill', 'msinfo32'],
});

doc('msinfo32', {
  win: true,
  cat: GUI,
  short: 'Informazioni di sistema (Windows)',
  synopsis: 'msinfo32',
  description: ['La carta d\'identità del PC in una finestra: sistema operativo, modello, processore, BIOS, memoria. Le stesse cose di systeminfo, più ordinate e con molti dettagli sull\'hardware.'],
  examples: [['msinfo32', 'apre Informazioni di sistema']],
  see: ['systeminfo', 'winver'],
});

doc('mmc', {
  win: true,
  cat: GUI,
  short: 'le console di amministrazione .msc (Windows)',
  synopsis: 'compmgmt.msc · eventvwr.msc · devmgmt.msc · services.msc · diskmgmt.msc · lusrmgr.msc',
  description: [
    'Gli strumenti di amministrazione di Windows sono "console" (file .msc) che si aprono da Win+R scrivendone il nome. Le più usate: compmgmt.msc Gestione computer (le contiene quasi tutte), eventvwr.msc Visualizzatore eventi, devmgmt.msc Gestione dispositivi, services.msc Servizi, diskmgmt.msc Gestione disco, lusrmgr.msc Utenti e gruppi locali.',
    'Alcune non ci sono nelle edizioni Home: lusrmgr.msc e gpedit.msc, per esempio.',
  ],
  examples: [['compmgmt.msc', 'Gestione computer'], ['devmgmt.msc', 'Gestione dispositivi'], ['eventvwr.msc', 'Visualizzatore eventi']],
  notes: ['tpm.msc apre la Gestione TPM: lo stato del chip di sicurezza e la sua versione (1.2 o 2.0).', 'Il menu che si apre con Win+X (o con il tasto destro su Start) porta alle stesse console senza ricordarne i nomi.'],
  see: ['control', 'taskmgr'],
});

doc('control', {
  win: true,
  cat: GUI,
  short: 'il Pannello di controllo (Windows)',
  synopsis: 'control  ·  ms-settings:',
  description: ['Apre il Pannello di controllo classico. Molte impostazioni sono passate nell\'app Impostazioni (ms-settings:), ma alcune vivono ancora solo qui: certe opzioni di rete, di energia, degli account. Il tecnico conosce tutte e due le strade.'],
  examples: [['control', 'Pannello di controllo']],
  see: ['mmc'],
});

doc('net', {
  win: true,
  cat: WIN,
  short: 'account, gruppi e condivisioni del PC (Windows)',
  synopsis: 'net user [NOME [/active:no|yes] [/add] [/delete]]  ·  net localgroup [GRUPPO [NOME /add|/delete]]  ·  net share [NOME]  ·  net use [Z: [\\\\SERVER\\Cartella] [/delete] [/persistent:yes]]',
  description: [
    'Un comando antico, che funziona su tutte le edizioni di Windows, anche le Home. "net user" elenca gli account locali; con un nome mostra la scheda: se è attivo, quando è cambiata la password, l\'ultimo accesso e i gruppi.',
    '"net localgroup" elenca i gruppi, o i membri di un gruppo, e con /add o /delete aggiunge e toglie qualcuno. "net share" elenca le cartelle condivise in rete, comprese quelle nascoste che finiscono con $.',
    '"net use" elenca le unità di rete con il loro stato; "net use Z: \\\\SERVER\\Cartella" collega una lettera a una cartella condivisa, "net use Z: /delete" la scollega.',
  ],
  options: [
    ['/active:no', 'disattiva l\'account senza cancellarlo (/active:yes lo riattiva)'],
    ['/add', 'crea un account, o aggiunge un membro a un gruppo'],
    ['/delete', 'cancella un account, o toglie un membro da un gruppo'],
    ['*', 'dopo il nome: chiede una password nuova senza mostrarla'],
  ],
  examples: [
    ['net user', 'gli account del PC'],
    ['net user Guest', 'la scheda dell\'ospite: è attivo?'],
    ['net user Guest /active:no', 'disattiva l\'account ospite'],
    ['net localgroup Administrators', 'chi è amministratore'],
    ['net share', 'le cartelle condivise in rete'],
    ['net use', 'le unità di rete collegate, con lo stato'],
  ],
  notes: [
    'Mai scrivere la password nel comando (net user mario Segreta1 /add): resta nella cronologia. Con * la chiede senza mostrarla.',
    'Chi se ne va si disattiva subito; si cancella dopo, quando i suoi file sono stati salvati.',
  ],
  see: ['icacls', 'pwsh'],
});

doc('icacls', {
  win: true,
  cat: WIN,
  short: 'legge e cambia i permessi NTFS (Windows)',
  synopsis: 'icacls PERCORSO [/grant[:r] NOME:(OI)(CI)PERM] [/remove NOME] [/deny NOME:PERM] [/inheritance:e|d|r]',
  description: [
    'Senza opzioni mostra la lista dei permessi (ACL) di un file o di una cartella: una riga per ogni utente o gruppo, nella forma NOME:(segni)(PERMESSO).',
    'I permessi sono F (controllo completo), M (modifica), RX (lettura ed esecuzione), R (lettura) e W (scrittura). (I) vuol dire ereditato dalla cartella sopra; (OI) e (CI) che il permesso scende a file e sottocartelle.',
  ],
  options: [
    ['/grant', 'aggiunge un permesso (/grant:r sostituisce quelli che la persona aveva)'],
    ['/remove', 'toglie i permessi espliciti di qualcuno'],
    ['/deny', 'aggiunge un divieto, che vince su ogni permesso'],
    ['/inheritance:d', 'ferma l\'ereditarietà copiando i permessi ereditati'],
    ['/inheritance:r', 'ferma l\'ereditarietà e cancella i permessi ereditati'],
    ['/inheritance:e', 'riattiva l\'ereditarietà'],
  ],
  examples: [
    ['icacls Documents', 'chi può fare cosa sulla cartella'],
    ['icacls Documents /grant Users:(OI)(CI)RX', 'gli utenti del PC possono leggere, anche file e sottocartelle'],
    ['icacls Documents /remove Users', 'toglie il permesso appena dato'],
    ['icacls Documents /inheritance:d', 'la cartella smette di ricevere permessi dall\'alto'],
  ],
  notes: [
    'Un permesso con (I) non si toglie con /remove: arriva dalla cartella sopra. Si toglie lì, o si ferma l\'ereditarietà con /inheritance:d.',
    'In PowerShell le parentesi hanno un significato loro: scrivi il permesso tra virgolette, "Segreteria:(OI)(CI)M". Nel prompt classico non serve.',
  ],
  see: ['net', 'pwsh'],
});

doc('tracert', {
  win: true,
  cat: WIN,
  short: 'i router attraversati fino a una destinazione (Windows)',
  synopsis: 'tracert destinazione',
  description: [
    'Mostra, una riga per volta, i router che i pacchetti attraversano per arrivare a un indirizzo, con i tempi di risposta. Il primo è il gateway dell\'ufficio, poi vengono quelli del provider.',
    'Se il percorso si ferma, le righe successive mostrano asterischi e "Richiesta scaduta": il guasto è dopo l\'ultimo router che ha risposto. È l\'equivalente di traceroute su Linux.',
  ],
  examples: [['tracert 192.168.40.1', 'il percorso fino al router del banco']],
  notes: ['Alcuni router non rispondono a tracert ma fanno passare il traffico: un asterisco isolato in mezzo al percorso non è per forza un guasto.'],
  see: ['ping', 'nslookup'],
});

doc('sfc', {
  win: true,
  cat: WIN,
  short: 'controlla e ripara i file di sistema di Windows',
  synopsis: 'sfc /scannow · sfc /verifyonly',
  description: [
    'Controllo file di sistema: confronta i file protetti di Windows con le copie buone dell\'archivio dei componenti e sostituisce quelli danneggiati. Va lanciato da un prompt come amministratore e ci mette da 5 a 20 minuti.',
    'Le tre risposte possibili: nessuna violazione di integrità (tutto a posto), file danneggiati ripristinati correttamente (riparato: riavvia), oppure file danneggiati che non è riuscito a correggere. Nell\'ultimo caso si ripara prima l\'archivio con DISM, poi si rilancia sfc.',
  ],
  options: [['/scannow', 'controlla e ripara'], ['/verifyonly', 'controlla senza riparare']],
  examples: [['sfc /scannow', 'il controllo completo']],
  notes: ['Il dettaglio di ogni file controllato è in C:\\Windows\\Logs\\CBS\\CBS.log.'],
  see: ['dism', 'chkdsk'],
});

doc('dism', {
  win: true,
  cat: WIN,
  short: 'controlla e ripara l\'immagine di Windows e l\'archivio dei componenti',
  synopsis: 'DISM /Online /Cleanup-Image /CheckHealth | /ScanHealth | /RestoreHealth',
  description: [
    'Deployment Image Servicing and Management. Con /Online lavora sul Windows acceso; con /Cleanup-Image controlla e ripara l\'archivio dei componenti (C:\\Windows\\WinSxS), il magazzino da cui sfc prende le copie buone dei file.',
    'L\'ordine quando sfc non ripara: prima DISM /RestoreHealth, poi di nuovo sfc /scannow.',
  ],
  options: [['/CheckHealth', 'occhiata veloce: l\'archivio è già segnato come danneggiato?'], ['/ScanHealth', 'controllo completo, qualche minuto'], ['/RestoreHealth', 'ripara scaricando i pezzi buoni da Windows Update']],
  examples: [['DISM /Online /Cleanup-Image /CheckHealth', 'il controllo veloce']],
  notes: ['Senza Internet, /RestoreHealth può prendere i pezzi da un\'immagine di Windows con /Source.'],
  see: ['sfc'],
});

doc('chkdsk', {
  win: true,
  cat: WIN,
  short: 'controlla e corregge il file system di un disco',
  synopsis: 'chkdsk C: [/f] [/r]',
  description: [
    'Senza opzioni guarda e basta: controlla l\'indice del file system (NTFS) e dice se ci sono errori, senza toccare niente.',
    'Con /f corregge gli errori; con /r fa lo stesso e cerca anche i settori danneggiati, e può durare ore. Il disco di Windows è sempre in uso: la correzione viene programmata al prossimo riavvio, prima che Windows parta.',
  ],
  options: [['/f', 'corregge gli errori del file system'], ['/r', 'come /f, più la ricerca dei settori danneggiati']],
  examples: [['chkdsk C:', 'controllo in sola lettura']],
  notes: ['Il risultato del controllo al riavvio è nel Visualizzatore eventi, registro Applicazione, origine Wininit, ID 1001.', 'Su un disco che sta morendo, prima si copiano i dati, poi si lancia /r.'],
  see: ['sfc'],
});

doc('bcdedit', {
  win: true,
  cat: WIN,
  short: 'le opzioni di avvio di Windows (anche la modalità provvisoria)',
  synopsis: 'bcdedit · bcdedit /set {current} safeboot minimal · bcdedit /deletevalue {current} safeboot',
  description: [
    'Legge e modifica la configurazione di avvio. {current} è il Windows acceso adesso. Si usa dal prompt come amministratore.',
    'Con safeboot impostato, ogni riavvio è in modalità provvisoria: minimal senza rete, network con la rete. Alla fine del lavoro si toglie con /deletevalue, altrimenti il PC resta in provvisoria.',
  ],
  options: [['/enum', 'mostra le voci di avvio'], ['/set {current} safeboot minimal', 'prossimo avvio in provvisoria'], ['/deletevalue {current} safeboot', 'torna l\'avvio normale']],
  examples: [['bcdedit', 'le voci di avvio del PC']],
  notes: ['In PowerShell {current} va tra virgolette: \'{current}\'. Lo stesso si fa da msconfig, scheda Avvio, casella Avvio sicuro.'],
  see: ['msconfig', 'shutdown'],
});

doc('reg', {
  win: true,
  cat: WIN,
  short: 'legge e modifica il Registro di sistema dal prompt',
  synopsis: 'reg query CHIAVE · reg delete CHIAVE /v NOME /f',
  description: [
    'Il Registro è l\'archivio delle impostazioni di Windows, diviso in chiavi: HKCU (HKEY_CURRENT_USER) per l\'utente collegato, HKLM (HKEY_LOCAL_MACHINE) per tutto il computer.',
    'I programmi che partono con Windows sono spesso nelle chiavi Run: HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run e la stessa sotto HKLM. reg query le legge; reg delete con /v cancella un solo valore, /f senza chiedere conferma.',
  ],
  options: [['query CHIAVE', 'mostra i valori della chiave'], ['delete CHIAVE /v NOME', 'cancella un valore'], ['/f', 'non chiede conferma']],
  examples: [['reg query HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run', 'i programmi all\'avvio dell\'utente']],
  notes: ['Il Registro non ha Cestino: si cancella solo il valore che si conosce, mai la chiave intera. Nel gioco si leggono solo le chiavi Run.'],
  see: ['msconfig', 'taskmgr'],
});

doc('msconfig', {
  win: true,
  cat: GUI,
  short: 'Configurazione di sistema: avvio normale, diagnostico, provvisorio',
  synopsis: 'msconfig · perfmon /rel · rstrui',
  description: [
    'msconfig apre Configurazione di sistema: la scheda Avvio ha la casella Avvio sicuro, che fa ripartire Windows in modalità provvisoria finché non la togli.',
    'Due strumenti vicini: perfmon /rel apre Monitoraggio affidabilità, la storia del PC giorno per giorno (arresti anomali, installazioni); rstrui apre Ripristino configurazione di sistema, con i punti di ripristino.',
  ],
  examples: [['msconfig', 'Configurazione di sistema'], ['perfmon /rel', 'Monitoraggio affidabilità'], ['rstrui', 'i punti di ripristino']],
  see: ['bcdedit', 'mmc'],
});

doc('start', {
  win: true,
  cat: WIN,
  short: 'apre un programma, una console o una pagina di Impostazioni',
  synopsis: 'start NOME · start ms-settings:PAGINA',
  description: [
    'Apre quello che gli indichi come se ci avessi fatto doppio clic: un programma, una console (.msc) o un indirizzo. Gli indirizzi ms-settings: aprono una pagina precisa di Impostazioni.',
    'In PowerShell start è l\'abbreviazione di Start-Process e funziona allo stesso modo.',
  ],
  options: [['ms-settings:windowsupdate', 'la pagina di Windows Update'], ['ms-settings:', 'la pagina principale di Impostazioni']],
  examples: [['start ms-settings:windowsupdate', 'apre Windows Update']],
  notes: ['Altre pagine utili: ms-settings:appsfeatures (le app), ms-settings:storagesense (lo spazio su disco), ms-settings:recovery (ripristino).'],
  see: ['control'],
});

doc('mbr2gpt', {
  win: true,
  cat: WIN,
  short: 'converte il disco di Windows da MBR a GPT senza cancellare i dati',
  synopsis: 'mbr2gpt /validate /allowFullOS · mbr2gpt /convert /allowFullOS',
  description: [
    'Serve quando un PC installato in modalità BIOS deve passare a UEFI, per esempio per Windows 11 e Secure Boot: il firmware UEFI avvia solo da dischi GPT.',
    'Prima si valida (/validate), poi si converte (/convert). Lo strumento è pensato per l\'ambiente di ripristino; da Windows acceso serve /allowFullOS. Dopo la conversione il firmware va passato a UEFI, altrimenti Windows non parte.',
  ],
  options: [['/validate', 'controlla se il disco si può convertire'], ['/convert', 'converte'], ['/disk:N', 'il disco da convertire (di solito 0)'], ['/allowFullOS', 'permette di lavorare da Windows acceso']],
  examples: [['mbr2gpt', 'le opzioni del comando']],
  notes: ['Prima di convertire: backup, meglio un\'immagine completa del disco. Il disco deve avere al massimo tre partizioni principali.', 'Dopo: shutdown /r /fw /t 0 per entrare nel firmware e scegliere UEFI e Secure Boot.'],
  see: ['shutdown', 'bcdedit'],
});

doc('winget', {
  win: true,
  cat: WIN,
  short: 'installa, aggiorna e disinstalla le app da riga di comando',
  synopsis: 'winget list · winget upgrade [--id ID | --all] · winget uninstall ID',
  description: [
    'Il gestore di pacchetti di Windows: conosce un catalogo di applicazioni e sa installarle, aggiornarle e toglierle. Prima di installare verifica l\'impronta (hash) del file scaricato.',
    'La colonna Origine dice se l\'app viene dal catalogo (winget) o è stata installata a mano: in quel caso winget la vede ma non sa aggiornarla.',
  ],
  options: [['list', 'le app installate, con le versioni disponibili'], ['upgrade', 'solo le app da aggiornare'], ['upgrade --id ID', 'aggiorna un\'app'], ['upgrade --all', 'aggiorna tutte quelle del catalogo'], ['uninstall ID', 'disinstalla (anche con una parte del nome)']],
  examples: [['winget list', 'le app installate']],
  notes: ['I gestionali e i programmi di lavoro si aggiornano d\'accordo con il loro fornitore, mai a ridosso di una scadenza.'],
  see: ['control'],
});

doc('cleanmgr', {
  win: true,
  cat: WIN,
  short: 'Pulizia disco: libera spazio senza toccare i documenti',
  synopsis: 'cleanmgr · cleanmgr /d C: /verylowdisk',
  description: [
    'Toglie i file che Windows sa ricostruire o non usa più: file temporanei, Cestino, anteprime, vecchi file degli aggiornamenti già installati.',
    'Da solo mostra quanto può liberare per ogni categoria; con /verylowdisk pulisce subito con le scelte predefinite.',
  ],
  options: [['/d C:', 'l\'unità da pulire'], ['/verylowdisk', 'pulisce con le scelte predefinite, senza domande']],
  examples: [['cleanmgr', 'quanto spazio si può liberare']],
  notes: ['Non si cancellano mai file a mano dentro C:\\Windows: la cartella WinSxS sembra enorme ma è l\'archivio dei componenti.', 'Sotto il 10-15% di spazio libero il PC rallenta e gli aggiornamenti falliscono.'],
  see: ['dism'],
});

doc('robocopy', {
  win: true,
  cat: WIN,
  short: 'copia cartelle intere in modo affidabile (anche per i backup)',
  synopsis: 'robocopy ORIGINE DESTINAZIONE [/E] [/L] [/MIR]',
  description: [
    'Copia cartelle con tutto il contenuto, riprova se un file è occupato, mantiene date e attributi e salta i file già uguali in destinazione: la seconda volta copia solo le novità.',
    'In fondo stampa una tabella con il totale, i copiati, gli ignorati e quelli non riusciti, per cartelle e per file.',
  ],
  options: [['/E', 'copia anche le sottocartelle, comprese le vuote'], ['/L', 'prova: mostra cosa farebbe senza copiare'], ['/MIR', 'destinazione identica all\'origine: CANCELLA quello che in origine non c\'è più']],
  examples: [['robocopy C:\\Windows\\System32\\drivers\\etc C:\\Prova\\etc /E /L', 'la prova di una copia, senza copiare niente']],
  notes: ['La prima volta si usa sempre /L. Con /MIR un errore nell\'origine (file cancellati, o cifrati da un ransomware) si ricopia anche sul backup.', 'Un backup non è finito finché il disco esterno non è scollegato e messo via.'],
  see: ['copy'],
});

doc('manage-bde', {
  win: true,
  cat: WIN,
  short: 'BitLocker da riga di comando: stato, attivazione, chiave di ripristino',
  synopsis: 'manage-bde -status · manage-bde -on C: -RecoveryPassword · manage-bde -protectors -get C:',
  description: [
    'BitLocker cifra l\'intero disco. La chiave sta nel TPM, che la consegna solo se all\'avvio non è cambiato niente; altrimenti serve la chiave di ripristino di 48 cifre.',
    'Dopo -on, un riavvio fa il test hardware, poi la cifratura continua in sottofondo. C\'è nelle edizioni Pro, Enterprise ed Education.',
  ],
  options: [['-status', 'lo stato di ogni unità'], ['-on C: -RecoveryPassword', 'cifra C: e crea la chiave di ripristino'], ['-protectors -get C:', 'le protezioni, con l\'ID e la chiave']],
  examples: [['manage-bde -status', 'lo stato di BitLocker']],
  notes: ['La chiave di ripristino si conserva fuori dal PC: account Microsoft, directory aziendale, copia stampata in ufficio.', 'La schermata di ripristino mostra l\'ID della chiave: i primi 8 caratteri bastano a trovare quella giusta.'],
  see: ['shutdown'],
});

doc('gpresult', {
  win: true,
  cat: WIN,
  short: 'quali criteri di gruppo (GPO) valgono per il PC e per l\'utente',
  synopsis: 'gpresult /r [/scope user|computer]',
  description: [
    'Mostra il risultato dei criteri di gruppo su questo PC: per il computer e per l\'utente collegato, dove si trovano nel dominio (la prima riga di ogni parte), quali GPO sono applicate e quali sono filtrate, con il motivo.',
    'In fondo a ogni parte elenca i gruppi di sicurezza: per l\'utente sono quelli del suo token, cioè quelli che aveva al momento dell\'accesso.',
  ],
  options: [['/r', 'il riepilogo'], ['/scope user', 'solo la parte utente'], ['/scope computer', 'solo la parte computer']],
  examples: [['gpresult /?', 'la sintassi']],
  notes: ['Si lancia sul PC che ha il problema, non sul server: dice cosa arriva davvero lì.', 'Un computer con CN=Computers nella prima riga è nel contenitore predefinito: riceve solo le GPO collegate al dominio intero.', 'Fuori da un dominio non ci sono dati: i criteri arrivano solo dal controller.'],
  see: ['gpupdate'],
});

doc('gpupdate', {
  win: true,
  cat: WIN,
  short: 'riapplica subito i criteri di gruppo',
  synopsis: 'gpupdate [/force]',
  description: [
    'Windows rilegge i criteri di gruppo da solo all\'avvio, all\'accesso e poi ogni 90 minuti circa. gpupdate lo fa subito; /force riapplica tutte le regole, non solo quelle cambiate.',
  ],
  options: [['/force', 'riapplica tutto']],
  examples: [['gpupdate /force', 'riapplica tutti i criteri']],
  notes: ['Non cambia i gruppi dell\'utente: quelli entrano nel token solo con un nuovo accesso (logoff, o shutdown /l).'],
  see: ['gpresult', 'logoff'],
});

doc('nltest', {
  win: true,
  cat: WIN,
  short: 'prove sul collegamento con il dominio',
  synopsis: 'nltest /dsgetdc:DOMINIO · nltest /sc_query:DOMINIO',
  description: [
    '/dsgetdc: chiede quale controller di dominio risponde a questo PC, con il suo indirizzo e le sue capacità (KDC per i biglietti Kerberos, TIMESERV per l\'ora).',
    '/sc_query: controlla il canale sicuro, il rapporto di fiducia tra il PC e il dominio.',
  ],
  options: [['/dsgetdc:DOMINIO', 'trova un controller di dominio'], ['/sc_query:DOMINIO', 'controlla il canale sicuro']],
  examples: [['nltest /?', 'la sintassi']],
  notes: ['ERROR_NO_SUCH_DOMAIN vuol dire che il PC non trova il dominio: quasi sempre è il DNS, che nei PC di un dominio deve essere quello del controller.'],
  see: ['nslookup', 'w32tm'],
});

doc('w32tm', {
  win: true,
  cat: WIN,
  short: 'il servizio Ora di Windows: da dove prende l\'ora, differenze, sincronizzazione',
  synopsis: 'w32tm /query /status · w32tm /stripchart /computer:DC01 /samples:3 /dataonly · w32tm /config /syncfromflags:domhier /update · w32tm /resync',
  description: [
    'In un dominio i PC prendono l\'ora dal controller, e il controller da una fonte affidabile. Kerberos tollera al massimo 5 minuti di differenza: oltre, cartelle condivise e posta smettono di funzionare (errore 1398).',
    'Nella risposta di /query /status la riga da guardare è Origine: in un PC del dominio deve esserci il controller, non "Local CMOS Clock".',
  ],
  options: [
    ['/query /status', 'lo stato e la fonte dell\'ora'],
    ['/stripchart /computer:NOME /samples:N /dataonly', 'la differenza con un altro computer, in secondi'],
    ['/config /syncfromflags:domhier /update', 'prendi l\'ora dal dominio e rileggi la configurazione'],
    ['/resync', 'sincronizza adesso'],
  ],
  examples: [['w32tm /query /status', 'da dove prende l\'ora questo PC']],
  notes: ['Correggere l\'ora a mano cura il sintomo: se la fonte è sbagliata, l\'orologio torna a sbandare.', 'I comandi /config e /resync vogliono un prompt da amministratore.'],
  see: ['nltest', 'klist'],
});

doc('schtasks', {
  win: true,
  cat: WIN,
  short: 'le attività pianificate dal prompt: crea, elenca, lancia, elimina',
  synopsis: 'schtasks /create /tn NOME /tr "COMANDO" /sc FREQUENZA [/st HH:mm] [/ru UTENTE] · schtasks /query [/tn NOME] [/v] · schtasks /run /tn NOME · schtasks /delete /tn NOME /f',
  description: [
    'Gestisce l\'Utilità di pianificazione di Windows: i programmi e gli script che partono da soli a un\'ora, all\'avvio o all\'accesso.',
    'Per uno script .ps1 il comando da lanciare è powershell.exe -File percorso. Con /ru SYSTEM l\'attività gira con l\'account del computer, anche senza nessuno collegato.',
  ],
  options: [
    ['/create', 'crea un\'attività: /tn nome, /tr cosa lanciare, /sc daily|weekly|onstart|onlogon..., /st ora, /ru utente'],
    ['/query', 'elenca le attività; /tn per una sola, /v per i dettagli (utente, comando, ultimo risultato)'],
    ['/run', 'lancia subito l\'attività /tn'],
    ['/delete', 'elimina l\'attività /tn; /f senza chiedere conferma'],
  ],
  examples: [['schtasks /query', 'le attività pianificate del PC']],
  notes: ['Un\'attività con un nome credibile ("Windows Update Helper") che lancia un programma da C:\\ProgramData o da una cartella utente è un classico della persistenza dei malware: conta cosa lancia, non come si chiama.'],
  see: ['robocopy'],
});

doc('klist', {
  win: true,
  cat: WIN,
  short: 'i biglietti Kerberos dell\'utente',
  synopsis: 'klist · klist purge',
  description: [
    'Mostra i biglietti (ticket) Kerberos dell\'utente collegato: krbtgt è quello ricevuto all\'accesso, che serve a chiederne altri; gli altri sono per i singoli servizi, come cifs/SERVER per le cartelle condivise.',
    'klist purge li cancella: Windows ne chiede di nuovi al prossimo accesso a una risorsa.',
  ],
  options: [['purge', 'cancella i biglietti in cache']],
  examples: [['klist', 'i biglietti in cache']],
  notes: ['Una cache vuota dopo un accesso a una cartella del dominio fa pensare a un problema di Kerberos, spesso l\'ora.'],
  see: ['w32tm'],
});

doc('logoff', {
  win: true,
  cat: WIN,
  short: 'disconnette l\'utente (come shutdown /l)',
  synopsis: 'logoff · shutdown /l',
  description: ['Chiude la sessione dell\'utente senza spegnere il PC. Al nuovo accesso Windows prepara un token nuovo, con i gruppi aggiornati, e applica i criteri utente.'],
  examples: [['logoff', 'disconnette e fa rientrare']],
  notes: ['Prima si fa salvare il lavoro all\'utente: i programmi aperti vengono chiusi.'],
  see: ['gpupdate', 'shutdown'],
});

// i nomi delle console portano alla stessa scheda
export const WIN_ALIASES: Record<string, string> = {
  'compmgmt.msc': 'mmc',
  'eventvwr.msc': 'mmc',
  'devmgmt.msc': 'mmc',
  'services.msc': 'mmc',
  'diskmgmt.msc': 'mmc',
  'lusrmgr.msc': 'mmc',
  'gpedit.msc': 'mmc',
  'ncpa.cpl': 'control',
  'appwiz.cpl': 'control',
  'sysdm.cpl': 'control',
  perfmon: 'msconfig',
  rstrui: 'msconfig',
  'tpm.msc': 'mmc',
};

Object.assign(ALIASES, WIN_ALIASES);

// comandi con lo stesso nome su Linux e su Windows: la scheda resta quella di Linux, con la differenza
const ALSO: Record<string, string> = {
  cd: 'Su Windows (prompt dei comandi): "cd" da solo mostra la cartella in cui sei, "cd .." sale di un livello, "cd \\" torna alla radice del disco. Le barre sono rovesciate (\\) e le maiuscole non contano.',
  tree: 'Su Windows: "tree" mostra le cartelle, "tree /f" anche i file. È il modo più veloce per trovare un file "salvato da qualche parte" nei Documenti.',
  hostname: 'Su Windows funziona allo stesso modo: il nome del PC, quello che va scritto nel ticket.',
  whoami: 'Su Windows risponde nella forma PC\\utente (o DOMINIO\\utente in azienda); "whoami /groups" mostra anche i gruppi.',
  echo: 'Su Windows (prompt dei comandi) le variabili si scrivono tra due segni di percentuale: echo %USERNAME%, echo %COMPUTERNAME%.',
  ping: 'Su Windows "ping" manda 4 pacchetti e si ferma da solo (su Linux continua finché non premi Ctrl+C); "-n" sceglie quanti.',
};
for (const [name, note] of Object.entries(ALSO)) if (MANPAGES[name]) MANPAGES[name].notes = [...(MANPAGES[name].notes ?? []), note];
