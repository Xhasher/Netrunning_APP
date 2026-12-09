// Manuale del Runner · parte seconda: dal web al cloud (capitoli 07-13 della campagna cyber).

import type { TheoryDoc } from './theory';

export const THEORY_B: Record<string, TheoryDoc> = {
  ch07: {
    epigraph: 'Ogni sito di Night City è una vetrina con un retro. Questo capitolo insegna a guardare il retro, e a chiuderlo.',
    sections: [
      {
        title: 'Come parla il web',
        text: `Il browser manda una **richiesta** HTTP (un metodo, un indirizzo, delle intestazioni) e il server risponde con un **codice** e un contenuto.

- \`GET\` chiede, \`POST\` invia dati.
- 200 tutto bene, 301/302 vai altrove, 401 chi sei?, 403 non puoi, 404 non c'è, 500 il server si è rotto.

HTTP non ricorda niente da una richiesta all'altra: per sapere chi sei il sito usa un **cookie di sessione**. Chi ruba quel cookie diventa te.`,
      },
      {
        title: 'Cosa rivela un sito',
        text: `Intestazioni come \`Server\` e \`X-Powered-By\` dicono quale software e versione gira. File come \`robots.txt\` elencano pagine che il sito non vuole indicizzate (e quindi interessanti). Commenti nel codice, file di backup dimenticati, cartelle con l'elenco attivo: tutto racconta.

\`curl -I\` mostra le intestazioni; \`curl -v\` tutto lo scambio.`,
        street: 'Il sito di una corporazione di Westbrook diceva, in un commento HTML, "TODO: togliere password di test". Non l\'avevano tolta.',
      },
      {
        title: 'Gli attacchi più comuni',
        text: `- **Controllo degli accessi rotto** (IDOR): cambi un numero nell'indirizzo e vedi i dati di un altro.
- **Injection** (SQL e simili): il dato dell'utente viene eseguito come comando. Si previene con le **query parametrizzate**.
- **XSS**: il sito ripete del testo dell'utente come codice nella pagina di un altro. Si previene **codificando l'uscita**.
- **Configurazioni sbagliate**: pannelli esposti, errori dettagliati, software vecchio.

Nel log di un server web gli attacchi si vedono: apici e \`OR 1=1\`, \`<script>\`, \`../\`, centinaia di 404 in fila.`,
        real: 'La OWASP Top 10 elenca i rischi principali delle applicazioni web e viene aggiornata ogni pochi anni. Il controllo degli accessi rotto è al primo posto dall\'edizione 2021.',
      },
    ],
    mistakes: [
      'Fidarsi dei controlli fatti nel browser: tutto ciò che sta nel client si modifica.',
      'Confondere 401 (non autenticato) e 403 (non autorizzato).',
      'Pensare che HTTPS protegga da SQL injection: cifra il trasporto, non sistema il codice.',
    ],
    remember: [
      'GET chiede, POST invia.',
      '403 = esiste ma non puoi; 404 = non esiste; 500 = errore del server.',
      'Query parametrizzate contro SQL injection.',
      'IDOR: il server deve controllare che la risorsa sia tua.',
    ],
  },

  ch08: {
    epigraph: 'Un singolo log racconta un evento. Mille log messi insieme raccontano una storia. Il Blue Team avanzato legge storie.',
    sections: [
      {
        title: 'SIEM e regole',
        text: `Un **SIEM** raccoglie i log di tutti i sistemi in un posto solo, li rende cercabili e applica **regole di rilevamento**. Una regola descrive uno schema: "più di 20 accessi falliti da un indirizzo in 5 minuti".

Una regola troppo larga genera **falsi positivi** e fa perdere tempo; troppo stretta, **falsi negativi**, cioè attacchi non visti. Scrivere regole è un lavoro di equilibrio, e si rifà ogni volta che cambia l'ambiente.`,
        real: 'Il formato Sigma permette di scrivere regole indipendenti dal SIEM e di condividerle. Molte regole pubbliche per attacchi noti sono già pronte.',
      },
      {
        title: 'MITRE ATT&CK',
        text: `ATT&CK è un catalogo di **tattiche** (lo scopo: accesso iniziale, persistenza, movimento laterale, esfiltrazione...) e **tecniche** (il come). Dà a tutti un linguaggio comune: "T1110, brute force" vuol dire la stessa cosa a Roma e a Tokyo.

Serve a due cose: classificare ciò che si vede, e chiedersi "quali tecniche **non** stiamo vedendo?".`,
      },
      {
        title: 'Schemi da riconoscere',
        text: `- **Password spraying**: una password provata su molti account, poche volte ciascuno.
- **Beaconing**: una macchina che contatta lo stesso indirizzo a intervalli regolari: malware che chiama casa.
- **Movimento laterale**: un account che all'improvviso si collega a molte macchine.
- **Esfiltrazione**: grandi volumi in uscita, spesso di notte, verso destinazioni insolite.

Nelle email, **SPF**, **DKIM** e **DMARC** dicono se il mittente è autentico.`,
        street: 'Il beacon di una gang di Pacifica chiamava ogni 300 secondi esatti. Nessun umano è così preciso: è stato il suo errore.',
      },
      {
        title: 'Threat hunting',
        text: `Il **threat hunting** non aspetta gli allarmi: parte da un'ipotesi ("se qualcuno usasse PowerShell per scaricare file, cosa vedrei?") e la cerca nei dati. Se trova qualcosa, nasce un incidente; se non trova niente, spesso nasce una regola nuova.`,
      },
    ],
    mistakes: [
      'Spegnere una regola rumorosa invece di migliorarla.',
      'Guardare solo gli eventi singoli e non la loro sequenza.',
      'Fidarsi del nome del mittente invece che dei controlli SPF/DKIM.',
    ],
    remember: [
      'Falso positivo: allarme senza attacco. Falso negativo: attacco senza allarme.',
      'ATT&CK: tattiche (perché) e tecniche (come).',
      'Spraying = molti account, pochi tentativi ciascuno.',
      'Contenimento → eradicazione → ripristino → lezioni.',
    ],
  },

  chSOC: {
    epigraph: 'Nessuno ti racconta che il primo anno al SOC è una coda. Ti racconto come si smaltisce senza perdersi l\'allarme vero.',
    sections: [
      {
        title: 'La coda e il triage',
        text: `Un analista **L1** riceve gli allarmi, li **classifica** e decide: chiudere, indagare, scalare. Il triage risponde a tre domande: è reale? è grave? cosa tocca?

Allarmi simili dallo stesso sistema si **raggruppano**: spesso sono un solo evento visto da più regole. Si parte dalla gravità e da ciò che è esposto.`,
      },
      {
        title: 'Classificare bene',
        text: `- **Vero positivo**: l'attività c'era ed è malevola.
- **Vero positivo benigno**: l'attività c'era, ma è legittima (lo script di backup dell'IT).
- **Falso positivo**: la regola ha visto qualcosa che non c'era.

Ogni chiusura va **motivata con una prova**: "chiuso, backup programmato, ticket IT #4411". Chi riapre il caso tra un mese deve capire perché.`,
        street: 'Al SOC di Corpo Plaza c\'è un cartello: "Chiuso senza prova = aperto per sempre".',
      },
      {
        title: 'Escalation e consegne',
        text: `Una **escalation** al L2 contiene: cosa hai visto, le prove, gli **IOC** (indirizzi, hash, domini), cosa hai già fatto e cosa suggerisci. Il L2 deve poter agire senza rifare il tuo lavoro.

A fine turno, il **passaggio di consegne** separa casi chiusi, aperti (con il prossimo passo) e cose da tenere d'occhio.

Le metriche del SOC: **MTTD** (tempo per accorgersi) e **MTTR** (tempo per rispondere).`,
        real: 'Il burnout degli analisti L1 è un problema reale del settore. Le regole ben tarate e l\'automazione dei casi ripetitivi servono a far restare le persone, oltre che a far prima.',
      },
    ],
    mistakes: [
      'Chiudere allarmi in blocco senza guardarli.',
      'Scalare con "urgente, guardate voi" senza prove.',
      'Lasciare casi aperti senza scritto il prossimo passo.',
    ],
    remember: [
      'Triage: reale? grave? cosa tocca?',
      'Vero positivo benigno: attività reale ma legittima.',
      'Escalation = fatti + prove + IOC + azioni fatte.',
      'MTTD rilevare, MTTR rispondere.',
    ],
  },

  ch09: {
    epigraph: 'Sotto ogni connessione ci sono strati. Chi li conosce sa dove guardare quando qualcosa si rompe, o quando qualcuno si mette in mezzo.',
    sections: [
      {
        title: 'Il modello a strati',
        text: `Il modello **OSI** divide la rete in sette livelli; nella pratica se ne usano quattro (TCP/IP): collegamento (MAC, Ethernet, Wi-Fi), rete (IP), trasporto (TCP, UDP), applicazione (HTTP, DNS, SSH).

**TCP** apre una connessione con la stretta di mano \`SYN\`, \`SYN-ACK\`, \`ACK\` e garantisce l'ordine. **UDP** manda e basta: più veloce, nessuna garanzia.`,
      },
      {
        title: 'MAC, ARP e chi si mette in mezzo',
        text: `Dentro una rete locale i dispositivi si trovano con l'indirizzo **MAC** della scheda. **ARP** traduce IP in MAC chiedendo a tutti "chi ha questo IP?".

ARP non verifica le risposte. Chi risponde per primo "sono io il router" (**ARP spoofing**) riceve il traffico degli altri: è un **man-in-the-middle**. Si vede quando il MAC del gateway cambia, o due IP hanno lo stesso MAC.`,
        street: 'Nel Wi-Fi gratuito di un capsule hotel il router aveva, per un\'ora, il MAC del portatile del vicino di stanza.',
      },
      {
        title: 'Sottoreti e segmentazione',
        text: `/24 = 256 indirizzi, /25 = 128, /26 = 64, /27 = 32. Tolti rete e broadcast, restano quelli utilizzabili.

Dividere la rete in **segmenti** (ufficio, server, ospiti, telecamere) limita i danni: un dispositivo compromesso vede solo il suo pezzo. I server pubblici stanno in una **DMZ**, separata dalla rete interna.`,
      },
      {
        title: 'Analisi del traffico e SSH',
        text: `\`tcpdump\` cattura i pacchetti; ogni riga dice orario, origine, destinazione, flag. Molti \`[S]\` verso porte diverse con risposte \`[R.]\` sono una scansione.

**SSH** cifra le sessioni remote. Al primo collegamento salva l'**impronta** del server; se cambia, avvisa: può essere un server reinstallato o qualcuno nel mezzo. Le **chiavi** SSH sono più sicure delle password.`,
        real: 'Strumenti come Wireshark mostrano lo stesso traffico con una grafica. Ma nei server, a distanza, si usa tcpdump: saperlo leggere è una competenza da colloquio.',
      },
    ],
    mistakes: [
      'Ignorare l\'avviso di SSH sull\'impronta cambiata.',
      'Rete piatta: tutto può parlare con tutto.',
      'Dimenticare di togliere rete e broadcast nel conto degli indirizzi.',
    ],
    remember: [
      'TCP: SYN, SYN-ACK, ACK.',
      'ARP: IP → MAC, senza verifica.',
      '/26 = 62 dispositivi.',
      'DMZ: server pubblici separati dalla rete interna.',
    ],
  },

  ch10: {
    epigraph: 'Prima di attaccarti, ti studiano. Gratis, in silenzio, con fonti che chiunque può leggere. Leggile prima tu.',
    sections: [
      {
        title: 'Passiva e attiva',
        text: `La ricognizione **passiva** usa fonti pubbliche senza toccare il bersaglio: registri dei domini, motori di ricerca, social, certificati, archivi del web. La **attiva** manda pacchetti al bersaglio (scansioni, richieste) e va sempre autorizzata.

L'obiettivo per chi difende è lo stesso di chi attacca: sapere qual è la **superficie d'attacco**, cioè tutto ciò che è esposto.`,
      },
      {
        title: 'Le fonti',
        text: `- **DNS e whois**: domini, server di posta, record SPF.
- **Certificate transparency** (crt.sh): ogni certificato emesso, quindi i sottodomini, anche quelli dimenticati.
- **Metadati** dei documenti pubblicati: nomi utente, software, percorsi interni.
- **Social e annunci di lavoro**: tecnologie usate, organigramma, formati delle email.
- **Motori come Shodan**: dispositivi esposti e i loro servizi.`,
        street: 'L\'annuncio di lavoro di una corporazione di Arasaka Waterfront chiedeva "esperienza con la nostra VPN Fortigate 6.0". Era una versione con falle note.',
      },
      {
        title: 'Dalla scoperta alla priorità',
        text: `Una vulnerabilità ha un punteggio **CVSS**, ma il punteggio non basta. Conta se è **sfruttata davvero** (il catalogo KEV della CISA, il punteggio EPSS) e se è **raggiungibile**. Una falla media su un server esposto e attaccata ogni giorno viene prima di una critica su un sistema isolato.

Il rimedio della ricognizione è ridurre ciò che si regala: ripulire i metadati, spegnere ciò che non serve, chiedere al personale prudenza sui social.`,
        real: 'Molte aziende scoprono i propri server dimenticati solo quando qualcuno li trova su crt.sh o Shodan. Gli inventari degli asset esposti sono oggi un servizio a sé (EASM).',
      },
    ],
    mistakes: [
      'Considerare "passiva" una scansione: tocca il bersaglio.',
      'Ordinare le correzioni solo per punteggio CVSS.',
      'Pubblicare documenti senza ripulire i metadati.',
    ],
    remember: [
      'Passiva = fonti pubbliche; attiva = contatto, serve permesso.',
      'crt.sh rivela sottodomini.',
      'KEV: vulnerabilità sfruttate attivamente.',
      'SPF `-all` rifiuta, `~all` segnala.',
    ],
  },

  ch11: {
    epigraph: 'Un sistema non nasce sicuro. Lo diventa, una configurazione alla volta, e torna insicuro appena smetti di curarlo.',
    sections: [
      {
        title: 'Privilegi',
        text: `**Minimo privilegio**: ogni utente e ogni servizio solo con i permessi necessari. Si lavora come utente normale e si usa \`sudo\` per le singole azioni.

\`sudo -l\` mostra cosa puoi fare come root. Attenzione ai programmi che permettono di lanciare comandi (editor, interpreti, \`find\`): con sudo diventano una shell di root. I file con **SUID** vanno controllati per lo stesso motivo.`,
      },
      {
        title: 'Superficie esposta',
        text: `\`ss -tlnp\` elenca i servizi in ascolto. Un servizio su \`0.0.0.0\` accetta connessioni da ogni rete; su \`127.0.0.1\` solo dalla macchina stessa. Ciò che non serve si **spegne**, ciò che serve solo in locale si lega a 127.0.0.1, il resto si protegge con il **firewall**.

Per SSH: niente accesso diretto di root (\`PermitRootLogin no\`), chiavi al posto delle password, fail2ban contro i tentativi ripetuti.`,
        street: 'Il database dei Valentinos ascoltava su 0.0.0.0 senza password. Non l\'hanno bucato i rivali: l\'ha trovato un motore di ricerca.',
      },
      {
        title: 'Aggiornamenti, backup, password uniche',
        text: `Gli **aggiornamenti** chiudono le falle note: rimandarli è lasciare la porta aperta dopo che tutti ne conoscono la chiave.

I **backup** seguono la regola **3-2-1**: tre copie, due supporti, una fuori sede (e almeno una non modificabile, contro i ransomware). Un backup mai provato non è un backup.

Password di amministratore **uniche per macchina**: con la stessa ovunque, un PC violato apre tutti gli altri.`,
        real: 'I benchmark CIS descrivono, sistema per sistema, le impostazioni consigliate. Sono il punto di partenza di quasi ogni progetto di hardening aziendale.',
      },
    ],
    mistakes: [
      'Dare sudo completo "per non avere problemi".',
      'Lasciare servizi in ascolto su tutte le interfacce senza motivo.',
      'Fare backup senza mai provare a ripristinarli.',
    ],
    remember: [
      'Minimo privilegio, sempre.',
      '0.0.0.0 = tutte le reti; 127.0.0.1 = solo locale.',
      '`PermitRootLogin no`.',
      'Backup 3-2-1, provati.',
    ],
  },

  chEH: {
    epigraph: 'Gli hacker etici fanno le stesse cose dei criminali, con due differenze: hanno il permesso, e consegnano tutto a chi deve ripararlo.',
    sections: [
      {
        title: 'Cappelli e regole',
        text: `**White hat**: lavora con autorizzazione. **Black hat**: senza, per danno o guadagno. **Grey hat**: entra senza permesso "a fin di bene", ed è comunque fuori legge.

Il lavoro etico ha tre pilastri: **autorizzazione scritta** di chi può darla, **perimetro** chiaro (cosa sì, cosa no), **regole d'ingaggio** (orari, tecniche escluse, contatti di emergenza).`,
      },
      {
        title: 'Divulgazione responsabile e bug bounty',
        text: `Chi trova una falla la segnala al proprietario e gli dà il tempo di correggerla prima di parlarne (di solito 90 giorni). Molti siti pubblicano \`/.well-known/security.txt\` con il contatto giusto.

I **bug bounty** pagano chi trova falle, entro regole pubblicate. Ciò che è fuori dal perimetro non si tocca, anche se interessante.`,
        street: 'La Ghostline paga gli informatori in caffè e rispetto. I bug bounty delle corporazioni pagano in eddies. Le regole sono le stesse.',
      },
      {
        title: 'Come si comincia',
        text: `Le **CTF** sono gare di sicurezza: in quelle *jeopardy* si risolvono sfide per categoria (web, crypto, forense); in quelle *attack-defense* le squadre attaccano e difendono. I **laboratori** (macchine vulnerabili su reti isolate) permettono di provare tutto senza rischi.

Dopo ogni sfida si scrive un **writeup**: come hai ragionato, cosa hai sbagliato. Fissa il metodo ed è il portfolio che mostrerai a chi assume.`,
        real: 'Piattaforme di allenamento, CTF universitarie e community locali sono la strada più comune verso i primi lavori in sicurezza offensiva. Le certificazioni pratiche contano più di quelle a crocette.',
      },
    ],
    mistakes: [
      'Accettare un "puoi testare" da chi non ha l\'autorità per concederlo.',
      'Uscire dal perimetro perché "tanto era lì".',
      'Pubblicare una falla prima che il proprietario possa correggerla.',
    ],
    remember: [
      'Autorizzazione, perimetro, regole d\'ingaggio.',
      'Grey hat resta illegale.',
      'security.txt: chi contattare.',
      'Writeup = metodo + portfolio.',
    ],
  },

  chPT: {
    epigraph: 'Un pentest non è una caccia al tesoro. È un incarico, con un contratto, un metodo e un documento che qualcuno dovrà usare.',
    sections: [
      {
        title: 'Le fasi',
        text: `- **Accordi**: perimetro, finestre temporali, contatti, cosa è vietato.
- **Ricognizione**: passiva, poi attiva (\`nmap -sV -sC\`).
- **Analisi**: confronto delle versioni con le vulnerabilità note, verifica delle configurazioni.
- **Verifica**: dimostrare la falla con la **prova minima**.
- **Report** e **riverifica** dopo le correzioni.

**Black box** (nessuna informazione), **grey box** (un account, un po' di documentazione), **white box** (tutto, codice compreso).`,
      },
      {
        title: 'La prova minima',
        text: `Dimostrare una falla non vuol dire sfruttarla fino in fondo. Una riga del database, oscurata, prova l'accesso; scaricare tutto il database crea un incidente. Non si modificano dati, non si lasciano file, si annota ogni azione con l'orario.`,
        street: 'Rook al primo incarico ti dirà: "Il cliente ti paga per sapere che la porta è aperta, non per svuotargli la casa".',
      },
      {
        title: 'Il report',
        text: `Ha due lettori. La **direzione** legge l'executive summary: rischi, priorità, costi, in una pagina, senza gergo. I **tecnici** leggono le schede: titolo, gravità, prova, impatto, **rimedio** concreto e riferimenti.

La **riverifica** chiude il cerchio: controlla che ogni correzione funzioni davvero.`,
        real: 'Molti clienti valutano un pentest dalla qualità del report più che dal numero di falle trovate. Scrivere bene è una competenza tecnica.',
      },
    ],
    mistakes: [
      'Scaricare dati veri per "dimostrare la gravità".',
      'Report pieni di output di strumenti e senza rimedi.',
      'Dimenticare la riverifica.',
    ],
    remember: [
      'Accordi → ricognizione → analisi → verifica → report → riverifica.',
      'Grey box: alcune informazioni, spesso un account.',
      'Prova minima.',
      'Executive summary per chi decide.',
    ],
  },

  ch12: {
    epigraph: 'Le corporazioni girano su Windows. Chi sa leggere un dominio Active Directory sa chi comanda davvero in un palazzo.',
    sections: [
      {
        title: 'PowerShell: oggetti, non testo',
        text: `In PowerShell i comandi (cmdlet) hanno la forma **Verbo-Nome**: \`Get-Process\`, \`Get-Service\`, \`Get-LocalUser\`. La pipeline passa **oggetti** con proprietà, non righe di testo: \`Get-Service | Where-Object { $_.Status -eq "Running" }\` filtra sulla proprietà Status.

\`Select-Object\` sceglie le proprietà, \`Sort-Object\` ordina, \`Get-Help\` spiega.`,
      },
      {
        title: 'Active Directory',
        text: `Un **dominio** raccoglie utenti, computer e gruppi in un database centrale gestito dai **domain controller**. L'autenticazione usa **Kerberos**, con ticket che provano chi sei.

I gruppi privilegiati (Domain Admins, Enterprise Admins) sono le chiavi del regno: chi ci entra comanda tutto. Gli amministratori dovrebbero avere **due account**, uno normale per la posta e uno privilegiato solo per amministrare.`,
        street: 'Un dipendente di una banca di Downtown aveva Domain Admins "perché una volta gli serviva". Una sua email aperta male è costata il dominio intero.',
      },
      {
        title: 'Il Registro eventi',
        text: `Gli Event ID da sapere:

- **4624** accesso riuscito, **4625** accesso fallito.
- **4720** utente creato, **4728/4732** utente aggiunto a un gruppo.
- **7045** servizio installato (spesso persistenza).
- **1102** registro di sicurezza cancellato: qualcuno copre le tracce.`,
        real: 'Strumenti come Sysmon aggiungono eventi molto più dettagliati (processi, connessioni, file). Quasi tutti i SOC aziendali li raccolgono nel SIEM.',
      },
    ],
    mistakes: [
      'Usare in PowerShell la logica a testo di Bash (`grep`).',
      'Lavorare tutti i giorni con un account Domain Admin.',
      'Ignorare un 1102 "perché era solo pulizia".',
    ],
    remember: [
      'Verbo-Nome; la pipeline passa oggetti.',
      '4624 riuscito, 4625 fallito, 4728 gruppo, 7045 servizio, 1102 log cancellato.',
      'Kerberos: ticket.',
      'Due account per gli amministratori.',
    ],
  },

  chDF: {
    epigraph: 'Un\'indagine si vince in tribunale, non nel terminale. Se la prova non regge, non hai trovato niente.',
    sections: [
      {
        title: 'Ordine di volatilità e catena di custodia',
        text: `Le prove spariscono a velocità diverse. Si raccoglie prima ciò che svanisce prima: **memoria RAM**, connessioni attive, processi; poi il disco; poi i backup e i log remoti.

La **catena di custodia** documenta chi ha preso la prova, quando, come, dove è stata conservata, chi l'ha toccata. Si lavora su una **copia forense**, creata con un write blocker e verificata con l'impronta (SHA-256): l'originale non si tocca.`,
      },
      {
        title: 'File che mentono',
        text: `L'estensione si cambia in un secondo; i primi byte del contenuto (**magic bytes**) no. \`file\` li legge: un \`foto.jpg\` che è "PE32 executable" è un programma travestito.

Le date di un file (modifica, accesso, creazione) si possono falsificare (**timestomping**). Le incongruenze, come un file "del 2019" in una cartella creata ieri, sono indizi.`,
        street: 'Il fixer di Kabuki aveva rinominato i registri in `vacanze_2042.jpg`. Il comando `file` non è andato in vacanza.',
      },
      {
        title: 'Tracce e linea del tempo',
        text: `Le tracce stanno ovunque: \`.bash_history\`, log di sistema, file temporanei, file cancellati ma non sovrascritti, cronologie dei browser, metadati.

L'obiettivo finale è una **linea del tempo**: ogni evento con il suo orario, la fonte e il collegamento con gli altri. Prima di tutto si allineano i **fusi orari**: un log in UTC e uno in ora locale mentono, insieme.`,
        real: 'Strumenti come Autopsy e Volatility sono standard nei laboratori forensi. In Italia le prove digitali in un processo seguono anche le regole della Convenzione di Budapest, recepita nel 2008.',
      },
    ],
    mistakes: [
      'Spegnere subito la macchina e perdere la RAM.',
      'Lavorare sull\'originale.',
      'Non annotare chi ha toccato la prova e quando.',
      'Mescolare orari in UTC e in ora locale.',
    ],
    remember: [
      'Prima il volatile: RAM, rete, processi.',
      'Copia forense + impronta.',
      '`file` legge i magic bytes.',
      'Linea del tempo con fusi allineati.',
    ],
  },

  chIA: {
    epigraph: 'Le gang hanno smesso di assumere script kiddie. Affittano agenti IA che lavorano tutta la notte senza stancarsi. Anche loro, però, lasciano impronte.',
    sections: [
      {
        title: 'Cos\'è un agente IA, e perché attacca',
        text: `Un **agente IA** è un modello linguistico (LLM) collegato a strumenti: un browser, un terminale, delle API. Riceve un obiettivo e decide da solo i passi. Usato male, prova password, cerca pagine, scarica dati, ricomincia da capo quando viene bloccato.

Non inventa attacchi nuovi: rende **più veloci ed economici** quelli vecchi. Il lavoro di chi difende resta lo stesso, con meno tempo.`,
      },
      {
        title: 'Riconoscerlo dai log',
        text: `Un agente si tradisce per **ritmo** e **sistematicità**: richieste a intervalli troppo regolari, pagine chieste in ordine (scheda 1, 2, 3...), nessun file di stile o immagine, user agent generici, tanti 404 su percorsi indovinati.

Si può rallentare e cambiare indirizzo, ma per rubare tutto deve comunque **chiedere tutto**. Un **honeytoken** (una credenziale o un record esca che nessun utente vero usa) scatta appena lo tocca.`,
        street: 'L\'agente che ha svuotato la clinica di Arroyo si era preso anche la scheda "paziente zero", che non esisteva. Era l\'esca. Da lì si è visto l\'account usato.',
      },
      {
        title: 'Fermarlo',
        text: `- **Disattivare le credenziali** usate e chiudere le sessioni: gli indirizzi cambiano, le chiavi rubate no.
- **Limitare** le richieste (rate limiting) e chiedere verifiche aggiuntive su comportamenti anomali.
- **Bloccare** gli indirizzi aiuta poco e per poco, ma rallenta.
- Capire **cosa è uscito**: volumi, destinazioni, file toccati.`,
      },
      {
        title: 'Trovare chi lo manda',
        text: `L'IP visto nei log è spesso un **proxy residenziale**: la connessione di qualcuno che non sa niente. L'attribuzione si fa incrociando tracce che appartengono al gruppo: server di comando, domini, portafogli di pagamento, errori ripetuti, orari.

Il difensore non deve fare l'investigatore: deve **conservare le prove** (log integri, orari, catena di custodia) e **segnalare**. In Italia: CSIRT Italia (ACN), Polizia Postale e, se ci sono dati personali, notifica al Garante entro 72 ore.`,
        real: 'I fornitori di modelli IA pubblicano rapporti sugli abusi che individuano e chiudono gli account coinvolti. Le segnalazioni delle vittime sono una delle fonti che usano.',
      },
    ],
    mistakes: [
      'Credere che bloccare l\'IP basti.',
      'Accusare il proprietario dell\'IP di un proxy residenziale.',
      'Riavviare tutto e perdere i log che servivano alla denuncia.',
    ],
    remember: [
      'Agente = LLM + strumenti + obiettivo.',
      'Ritmo regolare e richieste in fila lo tradiscono.',
      'Prima le credenziali, poi gli indirizzi.',
      'Dati personali coinvolti: 72 ore per il Garante.',
    ],
  },

  chSJ: {
    epigraph: 'Una settimana vera vale dieci corsi. Nessun attacco da film: account, vulnerabilità, report. È così che si impara il mestiere.',
    sections: [
      {
        title: 'Revisione degli accessi',
        text: `Ogni tanto si confrontano gli **account attivi** con le **persone reali**: chi è andato via, chi ha cambiato ruolo, chi ha permessi che non usa da mesi. Gli **account orfani** si disattivano, i permessi in eccesso si tolgono.

È noioso, ed è uno dei controlli che più spesso fermano gli attacchi veri.`,
      },
      {
        title: 'Vulnerabilità e priorità',
        text: `Uno scanner trova decine di problemi. La priorità si decide con: **gravità**, **esposizione** (raggiungibile da Internet?), **sfruttamento** reale (KEV), **valore** del sistema. Si correggono prima i problemi gravi su sistemi esposti.

Le chiavi private con permessi larghi, le password di default, il software senza supporto sono classici di ogni settimana.`,
        street: 'Il primo lunedì da junior a Night City si passa sempre a chiudere account di gente che ha lasciato l\'azienda tre anni fa.',
      },
      {
        title: 'Il report in inglese',
        text: `Gran parte della documentazione e dei report è in inglese. Le parole che tornano: **finding** (problema trovato), **evidence** (prova), **impact** (impatto), **remediation** (correzione), **root cause** (causa), **severity** (gravità).

Frasi brevi, una idea per frase, fatti verificabili. Niente aggettivi drammatici: numeri, orari, sistemi.`,
        real: 'Negli annunci per ruoli junior in sicurezza l\'inglese tecnico scritto è quasi sempre richiesto, anche in aziende italiane.',
      },
    ],
    mistakes: [
      'Ordinare le vulnerabilità solo per gravità ignorando l\'esposizione.',
      'Tenere account "che magari servono".',
      'Scrivere report pieni di opinioni e poveri di prove.',
    ],
    remember: [
      'Revisione accessi: account = persona reale attuale.',
      'Priorità: gravità + esposizione + sfruttamento.',
      'finding, evidence, impact, remediation.',
      'Chiavi private: permessi 600.',
    ],
  },

  ch13: {
    epigraph: 'Il cloud non è il computer di nessuno. È il computer di qualcun altro, con regole che devi conoscere meglio di lui.',
    sections: [
      {
        title: 'Responsabilità condivisa',
        text: `Nel cloud la sicurezza si divide. Il fornitore protegge l'infrastruttura fisica e la virtualizzazione; il cliente protegge ciò che ci mette sopra.

- **IaaS**: macchine virtuali; il cliente pensa a sistema operativo, aggiornamenti, configurazioni.
- **PaaS**: piattaforme; il cliente pensa all'applicazione e ai dati.
- **SaaS**: programmi pronti; il cliente pensa agli account e ai dati che ci mette.

In tutti i casi **identità e dati** restano responsabilità del cliente.`,
      },
      {
        title: 'Gli errori più comuni',
        text: `- **Bucket pubblici**: una policy con \`"Principal": "*"\` apre i file a tutto Internet.
- **Chiavi esposte**: chiavi di accesso (per esempio quelle che iniziano con \`AKIA\`) nei repository pubblici, trovate da bot in pochi minuti. Si **revocano** subito.
- **Permessi eccessivi**: ruoli con \`*\` su tutto.
- **Log disattivati**: senza registrazioni, un incidente non si ricostruisce.`,
        street: 'Una start-up di Japantown aveva messo i backup dei clienti in un bucket "temporaneo" e pubblico. Temporaneo da due anni.',
      },
      {
        title: 'Laboratorio e carriera',
        text: `Un **laboratorio di casa** (macchine virtuali vulnerabili su una rete "solo host", separata da Internet e dalla LAN) è il posto dove provare tutto.

Per il lavoro: portfolio (writeup, script, report di prova), certificazioni con prove pratiche, community. Ai colloqui si racconta con il metodo **STAR**: situazione, compito, azione, risultato.`,
        real: 'I ruoli d\'ingresso più comuni sono analista SOC, help desk con compiti di sicurezza, sistemista junior. Da lì si specializza: difesa, offesa, cloud, forense, governance.',
      },
    ],
    mistakes: [
      'Credere che "nel cloud la sicurezza la fa il fornitore".',
      'Cancellare una chiave esposta dal repository senza revocarla.',
      'Mettere il laboratorio vulnerabile sulla rete di casa.',
    ],
    remember: [
      'IaaS: il sistema operativo è del cliente.',
      '`Principal: *` = chiunque.',
      'Chiave esposta: revoca, controlla, rimuovi.',
      'STAR: situazione, compito, azione, risultato.',
    ],
  },
};
