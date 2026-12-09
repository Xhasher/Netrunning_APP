// Manuale del Runner · parte prima: dal terminale a Python (capitoli 01-PY della campagna cyber).

import type { TheoryDoc } from './theory';

export const THEORY_A: Record<string, TheoryDoc> = {
  ch01: {
    epigraph: 'Ogni runner di Night City ha cominciato da una riga nera e un cursore che lampeggia. Chi ti dice il contrario vende innesti.',
    sections: [
      {
        title: 'Il terminale: parlare al deck senza intermediari',
        text: `Il **terminale** è una finestra dove scrivi ordini e il computer risponde con del testo. Il programma che legge quegli ordini si chiama **shell**: su Linux, quasi sempre Bash.

Ogni comando ha la stessa forma: \`comando opzioni argomenti\`. Il comando dice *cosa* fare, le opzioni (con il trattino, come \`-l\`) dicono *come*, gli argomenti dicono *su cosa*. In \`ls -l /etc\`: elenca, in formato lungo, la cartella /etc.

Il **prompt** (per esempio \`edge@deck:~$\`) ti dice chi sei, su quale macchina e in quale cartella. Leggilo sempre prima di scrivere: metà degli errori nasce da un comando giusto lanciato nel posto sbagliato.`,
        street: 'Al mercato di Kabuki vendono deck con interfacce a icone e luci colorate. I fixer seri ridono: le icone mostrano solo ciò che il produttore ha deciso. Il terminale mostra tutto.',
        real: 'I server che reggono Internet sono quasi tutti Linux e si amministrano quasi sempre da terminale, spesso a distanza con SSH. Un colloquio per un ruolo tecnico in sicurezza dà per scontati i comandi di questo capitolo.',
      },
      {
        title: 'Cartelle e percorsi: la mappa del deck',
        text: `Su Linux tutto parte dalla **radice** \`/\`. Le cartelle stanno una dentro l'altra come stanze di un palazzo; la tua stanza personale è la **home**, abbreviata con \`~\`.

- \`pwd\` ti dice dove sei.
- \`ls\` mostra cosa c'è; \`ls -a\` anche i file nascosti, quelli che iniziano con il punto.
- \`cd cartella\` ti sposta; \`cd ..\` sale di un piano; \`cd\` da solo ti riporta a casa.

Un percorso **assoluto** parte dalla radice (\`/home/edge/missioni\`) e funziona ovunque tu sia. Uno **relativo** parte da dove sei (\`missioni/notte\`) ed è più corto, ma dipende dalla posizione.`,
        street: 'Nyx dice che perdersi nel filesystem è come perdersi a Watson senza mappa: ti salvi solo se sai sempre rispondere a "dove sono?". `pwd` è la domanda.',
      },
      {
        title: 'Leggere, creare, spostare, cancellare',
        text: `\`cat\` stampa un file. \`mkdir\` crea una cartella. \`cp\` copia, \`mv\` sposta o rinomina, \`rm\` cancella.

Il simbolo \`>\` manda l'uscita di un comando in un file **riscrivendolo da capo**; \`>>\` **aggiunge** in fondo. Sembra un dettaglio: è la differenza tra aggiornare un registro e distruggerlo.

\`rm\` non ha cestino. Quello che cancelli è perso. Prima di un \`rm\` con l'asterisco, lancia \`ls\` con lo stesso schema e guarda cosa verrebbe preso.`,
      },
      {
        title: 'Più comandi in una riga',
        text: `- \`A ; B\`: esegue A, poi B, **comunque vada** A.
- \`A && B\`: esegue B **solo se A è riuscito**.
- \`A || B\`: esegue B **solo se A è fallito**.
- \`A | B\`: è un'altra cosa, il **pipe**: l'uscita di A diventa l'entrata di B.

La regola di prudenza: quando il secondo comando è pericoloso, collegalo con \`&&\`. \`cd prove && rm *.tmp\` non cancella niente se la cartella non esiste.`,
        real: 'Gli script di installazione e le pipeline di CI usano `&&` proprio per questo: un passo fallito ferma la catena invece di lasciare un sistema a metà.',
      },
    ],
    mistakes: [
      'Scrivere `Ls` o `CD`: Linux distingue maiuscole e minuscole.',
      'Dimenticare lo spazio tra comando e opzione: `ls-l` non esiste, `ls -l` sì.',
      'Usare `>` al posto di `>>` su un file da conservare.',
      'Lanciare `rm` senza aver controllato con `pwd` dove ci si trova.',
    ],
    remember: [
      '`comando opzioni argomenti`: la grammatica di quasi tutto.',
      '`~` è la home, `/` la radice, `..` la cartella sopra.',
      '`man comando` spiega qualunque comando; `q` per uscire.',
      'TAB completa i nomi, ↑ richiama i comandi già scritti.',
    ],
  },

  chF: {
    epigraph: 'Prima degli strumenti, le idee. Gli strumenti cambiano ogni anno; le idee di questo capitolo reggono dal secolo scorso.',
    sections: [
      {
        title: 'Riservatezza, integrità, disponibilità',
        text: `La sicurezza protegge tre proprietà, la **triade CIA**:

- **Riservatezza**: solo chi deve può leggere.
- **Integrità**: nessuno può cambiare i dati senza che si sappia.
- **Disponibilità**: i dati e i servizi ci sono quando servono.

Ogni attacco colpisce almeno una delle tre. Un furto di dati colpisce la riservatezza, una modifica a un bonifico l'integrità, un ransomware o un DDoS la disponibilità. Accanto alla triade c'è il modello **AAA**: autenticazione (chi sei), autorizzazione (cosa puoi fare), tracciamento (cosa hai fatto).`,
        street: 'Quando la clinica di Heywood è rimasta senza agende per tre giorni, nessuno ha rubato un dato. Eppure era un incidente di sicurezza: la disponibilità era andata.',
      },
      {
        title: 'Rischio: decidere cosa proteggere prima',
        text: `Un **asset** è ciò che ha valore. Una **minaccia** è chi o cosa può fargli danno. Una **vulnerabilità** è il punto debole che la minaccia può sfruttare. Il **rischio** combina la probabilità che succeda e l'impatto se succede.

Un rischio si può **ridurre** (con un controllo), **trasferire** (un'assicurazione), **evitare** (spegnere il servizio) o **accettare**, per iscritto. Non esiste un rischio zero: esiste un rischio scelto.

Due principi guidano i controlli: **difesa in profondità** (più strati, così se uno cede ce n'è un altro) e **minimo privilegio** (ognuno ha solo i permessi che gli servono).`,
        real: 'Le aziende tengono un registro dei rischi e lo rivedono periodicamente. Standard come ISO/IEC 27001 chiedono proprio questo: sapere cosa si protegge, da cosa, e perché.',
      },
      {
        title: 'Chi attacca e come entra',
        text: `Gli attaccanti vanno dal ragazzino curioso al gruppo criminale organizzato, fino agli stati. Cambiano le risorse, non i metodi di base: **ingegneria sociale** (ingannare una persona), **password** deboli o riusate, **software non aggiornato**, **fornitori** compromessi.

Il **phishing** resta la porta principale. I segnali: urgenza, mittente quasi giusto, un link che non porta dove dice, una richiesta insolita (pagamenti, credenziali). Nel dubbio si verifica per un altro canale.`,
        street: 'Rook ripete: "Il firewall più costoso di Night City si apre con una telefonata gentile al centralino".',
      },
      {
        title: 'Identità, password e la legge',
        text: `I fattori di autenticazione sono tre: qualcosa che **sai** (password), che **hai** (telefono, chiave), che **sei** (impronta). L'**MFA** ne combina almeno due: rubare una password non basta più.

Gli account hanno un ciclo di vita: chi entra (joiner), chi cambia ruolo (mover), chi se ne va (leaver). Gli account dimenticati di chi è andato via sono porte aperte.

Infine, la regola che separa un professionista da un criminale: **l'autorizzazione scritta**. In Italia l'accesso abusivo a un sistema informatico è un reato (art. 615-ter c.p.), anche senza danni e anche "a fin di bene".`,
      },
    ],
    mistakes: [
      'Pensare che la sicurezza riguardi solo la riservatezza e dimenticare la disponibilità.',
      'Confondere minaccia e vulnerabilità: il ladro e la finestra aperta.',
      'Credere che "tanto non abbiamo niente di interessante" riduca il rischio.',
      'Testare un sistema "solo per vedere" senza permesso scritto.',
    ],
    remember: [
      'CIA: riservatezza, integrità, disponibilità.',
      'Rischio = probabilità × impatto; si riduce, trasferisce, evita o accetta.',
      'MFA: almeno due fattori di tipo diverso.',
      'Niente autorizzazione scritta, niente test.',
    ],
  },

  ch02: {
    epigraph: 'Una rete è un quartiere: indirizzi, strade, porte. Chi conosce il quartiere non si perde e non si fa fregare.',
    sections: [
      {
        title: 'Indirizzi e reti',
        text: `Ogni dispositivo in rete ha un **indirizzo IP**, come \`192.168.1.20\`. Il numero dopo la barra (\`/24\`) dice quanti bit indicano la rete: con /24 i primi tre numeri sono la rete, l'ultimo il dispositivo.

Gli indirizzi **privati** (\`10.x\`, \`172.16-31.x\`, \`192.168.x\`) valgono solo dentro casa o l'ufficio; il **router** li traduce in un indirizzo pubblico per uscire su Internet. \`127.0.0.1\` è sempre la macchina stessa.

Con \`ip a\` vedi i tuoi indirizzi; con \`ip route\` dove escono i pacchetti.`,
      },
      {
        title: 'Chi risponde: ping e DNS',
        text: `\`ping\` manda un piccolo messaggio e misura quanto ci mette la risposta. Se arriva, la macchina c'è. Se non arriva, **non** è detto che sia spenta: molti firewall bloccano il ping.

Il **DNS** traduce i nomi (\`bar.mama.lan\`) in indirizzi. Quando "Internet non va" ma i numeri funzionano, il problema è spesso il DNS. \`nslookup\` e \`dig\` interrogano il DNS a mano.`,
        street: 'Mama giurava che il registratore di cassa era rotto. Rispondeva al ping, ma il nome puntava al vecchio indirizzo. Un record DNS, non un guasto.',
      },
      {
        title: 'Porte e servizi',
        text: `Su un indirizzo possono girare tanti servizi; ognuno ascolta su una **porta** numerata. Alcune da sapere: 22 SSH, 23 Telnet, 25 posta, 53 DNS, 80 HTTP, 443 HTTPS, 3389 desktop remoto.

Una porta può essere **aperta** (c'è un servizio), **chiusa** (la macchina risponde "qui no") o **filtrata** (un firewall non risponde). \`nc -zv host porta\` prova una porta; \`nmap host\` le prova tutte le più comuni.`,
        real: 'Fare nmap su reti che non sono tue, o senza permesso, è già un\'attività che può avere conseguenze legali e far scattare allarmi. Nei laboratori e sulla propria rete è il primo strumento di ogni amministratore.',
      },
      {
        title: 'Il metodo: la scala del troubleshooting',
        text: `Quando qualcosa non va, si sale una scala, dal basso:

- Ho un indirizzo? (\`ip a\`)
- Raggiungo il router? (\`ping\` del gateway)
- Il DNS risponde? (\`nslookup\`)
- Il servizio è in ascolto sulla porta giusta? (\`nc\`, \`nmap\`)

Ogni gradino esclude una causa. Saltare gradini fa perdere ore.`,
      },
    ],
    mistakes: [
      'Concludere "è spento" da un ping che non risponde.',
      'Confondere indirizzo privato e pubblico.',
      'Lasciare Telnet o pannelli di gestione esposti su Internet.',
      'Partire dal servizio quando manca l\'indirizzo IP.',
    ],
    remember: [
      '/24 = 254 dispositivi utilizzabili; i primi tre numeri sono la rete.',
      'open, closed, filtered: tre risposte diverse di una porta.',
      'DNS: nomi → indirizzi. Se i numeri vanno e i nomi no, è il DNS.',
      '22 SSH, 80 HTTP, 443 HTTPS, 53 DNS.',
    ],
  },

  ch03: {
    epigraph: 'Il vecchio server del bar non mente mai. Basta sapere dove guarda chi lo ha usato.',
    sections: [
      {
        title: 'Utenti e gruppi',
        text: `Ogni utente ha un nome e un numero, l'**UID**. Il sistema ragiona sui numeri: \`UID 0\` è **root**, l'amministratore, qualunque nome abbia. Gli utenti stanno in \`/etc/passwd\`; le impronte delle password, leggibili solo da root, in \`/etc/shadow\`.

I **gruppi** raccolgono utenti che condividono permessi. \`id\` mostra chi sei e in quali gruppi stai.`,
        street: 'Il server del bar aveva un utente "backup" con UID 0. Nessuno l\'aveva creato apposta: era il regalo lasciato da qualcuno passato di lì.',
      },
      {
        title: 'I permessi: rwx per tre',
        text: `\`ls -l\` mostra qualcosa come \`-rwxr-x---\`. Dopo il primo carattere (tipo di file) ci sono tre terne: **proprietario**, **gruppo**, **altri**. Ogni terna dice se si può leggere (r), scrivere (w), eseguire (x).

In numeri: r=4, w=2, x=1. \`750\` vuol dire rwx per il proprietario, r-x per il gruppo, niente agli altri. \`chmod\` cambia i permessi, \`chown\` il proprietario.

Il pericolo classico: un file eseguito da root ma **scrivibile da tutti**. Chiunque può aggiungerci comandi, che root eseguirà.`,
        real: 'Le verifiche di hardening (e gli attaccanti) cercano proprio file con permessi troppo larghi e programmi con il bit SUID: è una delle vie più comuni per diventare amministratore.',
      },
      {
        title: 'Cercare e filtrare',
        text: `- \`find /percorso -name "*.conf"\` cerca file per nome, anche in tutte le sottocartelle.
- \`grep parola file\` tiene solo le righe con quella parola; \`-i\` ignora maiuscole, \`-r\` cerca in una cartella intera.
- \`|\` collega i comandi: \`cat log | grep errore | wc -l\` conta le righe con "errore".

Imparare a combinare questi tre strumenti vale più di cento comandi specializzati.`,
      },
      {
        title: 'Processi',
        text: `Un **processo** è un programma in esecuzione, con un numero (PID) e un utente. \`ps aux\` li elenca, \`top\` li mostra in diretta, \`kill PID\` ne chiede la chiusura.

Un processo che gira come root, con un nome strano, avviato da \`/tmp\`, è il genere di cosa che un analista guarda due volte.`,
      },
    ],
    mistakes: [
      'Fidarsi del nome utente invece che dell\'UID.',
      'Risolvere un "Permission denied" con `chmod 777`.',
      'Dimenticare che `grep` distingue maiuscole e minuscole.',
      'Uccidere un processo prima di aver annotato cosa faceva.',
    ],
    remember: [
      'UID 0 = root.',
      'r=4 w=2 x=1; tre terne: proprietario, gruppo, altri.',
      '`find` cerca file, `grep` cerca dentro i file.',
      '`ps aux` elenca tutti i processi con l\'utente.',
    ],
  },

  ch04: {
    epigraph: 'Il Blue Team non vince quando non succede niente. Vince quando si accorge in fretta di ciò che succede.',
    sections: [
      {
        title: 'I log: il diario di ogni sistema',
        text: `Ogni servizio scrive cosa fa in un **log**. Su Linux stanno in \`/var/log\`: \`auth.log\` per gli accessi, \`syslog\` per il sistema, i log del web server per le pagine richieste.

Ogni riga ha almeno **quando**, **chi**, **cosa**. Un analista non legge tutto: filtra. \`grep "Failed password" auth.log\` trova i tentativi falliti, \`tail -f\` segue il log in diretta, \`sort | uniq -c | sort -rn\` conta chi compare di più.`,
        street: 'Il primo turno al SOC di Night City è sempre uguale: diecimila righe, tre che contano. Il mestiere è trovarle prima che sia troppo tardi.',
      },
      {
        title: 'Riconoscere un\'intrusione',
        text: `Lo schema più comune è il **brute force**: centinaia di password provate su un account. Diventa un incidente quando, dopo i fallimenti, compare un **accesso riuscito** dallo stesso indirizzo.

Altri segnali: accessi a orari strani, utenti nuovi che nessuno ha creato, processi che consumano tutta la CPU (spesso un **cryptominer**), connessioni verso indirizzi sconosciuti.

Il **rumore di fondo** (tentativi casuali da bot su tutto Internet) c'è sempre. Contano le anomalie, non il rumore.`,
      },
      {
        title: 'Rispondere',
        text: `L'ordine conta:

- **Conservare** le prove (copie dei log, orari, percorsi) prima di toccare.
- **Contenere**: bloccare l'indirizzo, disattivare l'account, isolare la macchina.
- **Eliminare** la causa e cercare la **persistenza** (utenti, chiavi SSH, lavori di cron aggiunti).
- **Ripristinare** e **imparare**: cosa ha funzionato, cosa no.

Bloccare un indirizzo e fermarsi lì è l'errore più comune: chi è entrato ha probabilmente lasciato un modo per tornare.`,
        real: 'Il NIST descrive questo ciclo nella guida SP 800-61. In Italia, se l\'incidente coinvolge dati personali, scatta anche l\'obbligo di valutare la notifica al Garante entro 72 ore.',
      },
    ],
    mistakes: [
      'Cancellare il malware prima di averne fatto una copia.',
      'Considerare risolto un incidente dopo aver bloccato un IP.',
      'Allarmarsi per ogni tentativo fallito invece di cercare gli schemi.',
      'Non annotare gli orari di ciò che si fa durante la risposta.',
    ],
    remember: [
      '`/var/log/auth.log`: accessi riusciti e falliti.',
      'Tanti fallimenti poi un successo = account compromesso.',
      'Conserva, contieni, elimina, ripristina, impara.',
      'Cerca sempre la persistenza.',
    ],
  },

  chAM: {
    epigraph: 'Chi tiene in piedi i server non va sui giornali. Va sui giornali quando smette di farlo bene.',
    sections: [
      {
        title: 'Servizi e diario di sistema',
        text: `I programmi che girano in sottofondo (web server, database, SSH) sono **servizi**, gestiti da **systemd**. \`systemctl status nome\` mostra se gira e le ultime righe del suo diario; \`start\`, \`stop\`, \`restart\`, \`enable\` fanno ciò che dicono.

Il **journal** raccoglie i messaggi di tutto il sistema: \`journalctl -u nome\` per un servizio, \`-p err\` per i soli errori, \`--since "1 hour ago"\` per un periodo.`,
        street: 'Il server del mercato notturno si fermava ogni martedì. Nessun hacker: il journal diceva "disk full" alle 3:12, sempre alle 3:12.',
      },
      {
        title: 'Dischi e spazio',
        text: `\`df -h\` mostra quanto spazio resta su ogni disco; \`du -sh cartella\` quanto occupa una cartella. Un disco pieno ferma i servizi e, peggio, ferma i log: un attacco durante un disco pieno non lascia traccia.

I log vecchi si **ruotano** (logrotate) e si **comprimono** con \`tar -czf\`, non si cancellano alla cieca: possono servire in un'indagine.`,
      },
      {
        title: 'Lavori pianificati',
        text: `**cron** esegue comandi a orari fissi. Una riga di crontab ha cinque campi: minuto, ora, giorno del mese, mese, giorno della settimana. \`0 3 * * *\` vuol dire "ogni giorno alle 3:00".

cron è utile per i backup e la pulizia. È anche uno dei posti preferiti dagli attaccanti per la persistenza: un controllo delle crontab fa parte di ogni indagine.`,
        real: 'Molte distribuzioni moderne affiancano a cron i timer di systemd, ma la logica è la stessa. Saperli leggere è richiesto in quasi tutti gli annunci per sistemisti junior.',
      },
    ],
    mistakes: [
      'Riavviare un servizio senza leggere perché si è fermato.',
      'Liberare spazio cancellando log che potrebbero servire.',
      'Confondere il quinto campo di cron (giorno della settimana) con il terzo.',
    ],
    remember: [
      '`systemctl status` per lo stato, `journalctl -u` per la storia.',
      '`df -h` dischi, `du -sh` cartelle.',
      'cron: minuto ora giorno mese giorno-settimana.',
      'Le crontab sono un posto dove cercare persistenza.',
    ],
  },

  ch05: {
    epigraph: 'Uno script è un runner che lavora mentre dormi. Scrivilo bene: non ti chiederà conferma.',
    sections: [
      {
        title: 'Variabili e virgolette',
        text: `\`NOME=valore\` crea una variabile, **senza spazi** attorno all'uguale. \`$NOME\` la usa. Le virgolette doppie lasciano sostituire le variabili (\`"Ciao $USER"\`), le singole no (\`'Ciao $USER'\` resta com'è).

Metti sempre le variabili tra virgolette doppie: \`"$file"\`. Senza, un nome con uno spazio diventa due argomenti.`,
      },
      {
        title: 'Script, argomenti e codici di uscita',
        text: `Uno script è un file di testo che inizia con \`#!/bin/bash\` e contiene comandi. Si rende eseguibile con \`chmod +x\` e si lancia con \`./script.sh\`.

\`$1\`, \`$2\` sono gli argomenti; \`$#\` quanti sono. Ogni comando termina con un **codice di uscita**: 0 se è andato bene, altro se no. \`$?\` lo contiene; \`if\` e \`&&\` lo usano.`,
        street: 'Nyx tiene uno script per ogni lavoro ripetuto due volte. Alla terza, dice, l\'errore lo fai tu, non la macchina.',
      },
      {
        title: 'Decidere e ripetere',
        text: `- \`if [ condizione ]; then ...; fi\` decide. \`-f\` controlla che un file esista, \`-d\` una cartella, \`-eq\` confronta numeri.
- \`for x in lista; do ...; done\` ripete per ogni elemento.
- \`while\` ripete finché la condizione è vera.

Per lavorare sul testo: \`awk '{print $1}'\` prende un campo, \`sed 's/vecchio/nuovo/g'\` sostituisce, \`cut -d: -f1\` taglia per separatore.`,
        real: 'Anonimizzare un log prima di passarlo a un fornitore (con `sed`) o estrarre indirizzi da milioni di righe (con `awk`) sono compiti quotidiani in un SOC.',
      },
    ],
    mistakes: [
      'Spazi attorno all\'uguale: `NOME = x` non funziona.',
      'Variabili senza virgolette che si rompono con gli spazi.',
      'Dimenticare `chmod +x` e chiedersi perché "Permission denied".',
      'Script che continuano dopo un errore: controlla i codici di uscita.',
    ],
    remember: [
      '`NOME=valore`, poi `"$NOME"`.',
      'Codice di uscita 0 = successo.',
      '`$1` primo argomento, `$#` numero di argomenti.',
      'awk per i campi, sed per sostituire, cut per tagliare.',
    ],
  },

  ch06: {
    epigraph: 'Codificare non è nascondere. Cifrare non è firmare. Chi confonde le tre cose finisce nei rapporti degli altri.',
    sections: [
      {
        title: 'Codifica, cifratura, impronta',
        text: `- La **codifica** (base64, esadecimale) cambia la forma dei dati. Si inverte senza chiavi: non protegge niente.
- La **cifratura** nasconde i dati con una **chiave**: senza chiave non si leggono.
- L'**impronta** (hash, come SHA-256) riassume un file in una stringa fissa. Non si inverte: serve a verificare che niente sia cambiato.`,
        street: 'Un fixer di Japantown vendeva "password criptate". Erano in base64. Un comando, e l\'intero listino era in chiaro.',
      },
      {
        title: 'Simmetrica e asimmetrica',
        text: `Nella cifratura **simmetrica** (AES) una sola chiave cifra e decifra: velocissima, ma la chiave va condivisa in modo sicuro.

Nell'**asimmetrica** ogni persona ha una coppia: la chiave **pubblica**, che si dà a tutti, e la **privata**, che non esce mai. Ciò che si cifra con la pubblica si apre solo con la privata. Al contrario, ciò che si **firma** con la privata si verifica con la pubblica: è la firma digitale.

HTTPS usa entrambe: l'asimmetrica per accordarsi su una chiave, la simmetrica per il traffico.`,
      },
      {
        title: 'Password come si deve',
        text: `I sistemi seri non salvano le password, ma le loro impronte, calcolate con algoritmi lenti (bcrypt, Argon2) e un **sale** diverso per ogni utente. Così chi ruba il database non può usare tabelle precalcolate.

Per chi sceglie la password: conta la **lunghezza**. Quattro parole casuali battono "P@ssw0rd!". Mai riusarla: il **credential stuffing** prova le password rubate in un sito su tutti gli altri. Un password manager risolve entrambi i problemi.`,
        real: 'Le linee guida NIST SP 800-63B oggi sconsigliano i cambi obbligatori periodici e le regole sui simboli, e chiedono di controllare le nuove password contro elenchi di password già rubate.',
      },
    ],
    mistakes: [
      'Chiamare "cifrata" una password in base64.',
      'Usare MD5 o SHA-1 per le password.',
      'Mandare la propria chiave privata a qualcuno "per comodità".',
      'Credere che le sostituzioni tipo a→@ rendano forte una password.',
    ],
    remember: [
      'Codifica: si inverte. Cifratura: serve la chiave. Hash: non si inverte.',
      'Si cifra con la pubblica del destinatario, si firma con la propria privata.',
      'Password: impronta lenta + sale.',
      'Lunghezza e unicità contano più dei simboli.',
    ],
  },

  chPY: {
    epigraph: 'Bash per i lavori veloci, Python per quelli che devono durare. Gli analisti di Night City parlano tutti e due.',
    sections: [
      {
        title: 'Le basi del linguaggio',
        text: `Python si legge quasi come inglese. I **rientri** non sono estetica: dicono quali righe stanno dentro un \`if\` o un \`for\`.

- **Liste**: \`ips = ["10.0.0.1", "10.0.0.2"]\`, si scorrono con \`for ip in ips:\`.
- **Dizionari**: coppie chiave-valore, \`conteggi["10.0.0.1"] = 5\`.
- **Stringhe**: \`riga.split()\` divide sugli spazi, \`riga.startswith("Failed")\` controlla l'inizio.`,
      },
      {
        title: 'Leggere log e contare',
        text: `\`with open("auth.log") as f:\` apre un file e lo chiude da solo. Dentro, \`for riga in f:\` legge una riga alla volta, anche se il file pesa gigabyte.

\`collections.Counter\` conta senza fatica: \`Counter(ips).most_common(5)\` dà i cinque indirizzi più frequenti. Le **espressioni regolari** (\`re.findall\`) estraggono schemi come indirizzi IP o email.`,
        street: 'Uno script di venti righe ha trovato, in quaranta milioni di richieste, l\'unico indirizzo che chiedeva solo pagine di login. Nessun occhio umano ce l\'avrebbe fatta.',
      },
      {
        title: 'Errori, JSON e impronte',
        text: `\`try: ... except ...:\` intercetta un errore invece di fermare tutto: indispensabile quando i dati arrivano sporchi.

\`json.load\` legge i dati in formato JSON, quello di quasi tutte le API e dei SIEM moderni. \`hashlib.sha256(dati).hexdigest()\` calcola un'impronta, per verificare un file.`,
        real: 'Python è il linguaggio più usato negli strumenti di sicurezza open source e nell\'automazione dei SOC. Sapere leggere uno script altrui conta quanto saperne scrivere uno.',
      },
    ],
    mistakes: [
      'Mescolare spazi e tab nei rientri.',
      'Leggere tutto il file in memoria quando basta una riga alla volta.',
      'Script che si fermano al primo dato sporco: manca try/except.',
    ],
    remember: [
      'Rientri = blocchi.',
      '`with open(...) as f` per leggere i file.',
      '`Counter(...).most_common(n)` per le classifiche.',
      '`try/except` per i dati imprevisti.',
    ],
  },
};
