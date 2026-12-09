// Manuale del Runner, terza parte: i capitoli aggiunti nella fase 12
// (wireless, mobile e IoT; sviluppo sicuro; governance e conformità).

import type { TheoryDoc } from './theory';

export const THEORY_C: Record<string, TheoryDoc> = {
  chWL: {
    epigraph: 'A Porto Vetro dicono che l\'aria è piena di segreti. Hanno ragione: basta un\'antenna da dieci eddies per sentirli. La domanda è chi li sta ascoltando.',
    sections: [
      {
        title: 'Reti senza fili: nomi, antenne, lucchetti',
        text: `Una rete Wi-Fi ha un **SSID** (il nome che vedi) e uno o più **BSSID** (gli indirizzi MAC delle antenne, gli *access point*). Ogni access point annuncia il suo nome con i **beacon**, più volte al secondo: chiunque nel raggio li sente.

Le protezioni, dalla peggiore: **rete aperta** (niente cifratura), **WEP** (rotto da decenni: va spento), **WPA2** (buono, ma con password condivisa PSK chi cattura una connessione prova password offline), **WPA3** (SAE: niente prove offline, messaggi di gestione protetti). Per il personale si usa l'autenticazione **Enterprise** (802.1X): ognuno con le sue credenziali o un certificato, verificati da un server RADIUS.

Nascondere l'SSID o filtrare i MAC **non** sono protezioni: il nome lo rivelano i telefoni che lo cercano, e un MAC si copia in un secondo.`,
        street: 'Il magazzino del Kessler aveva ancora una rete WEP "perché la stampante vecchia non conosce altro". La stampante costava trenta eddies. La rete apriva la porta a tutto il resto.',
      },
      {
        title: 'Attacchi wireless e difese',
        text: `- **evil twin / rogue AP**: un access point falso con il nome di quello vero, spesso con il segnale più forte. Chi si collega passa dall'attaccante
- **deautenticazione**: in WPA2 i messaggi "sei disconnesso" non sono firmati: si falsificano per buttare fuori i client e spingerli verso il gemello. Difesa: **PMF** (802.11w), obbligatoria in WPA3
- **cattura dell'handshake**: con WPA2-PSK si prova la password offline. Difesa: password lunghe e casuali, o WPA3
- **WPS**: il PIN a otto cifre per collegarsi "premendo un tasto" si indovina in poche ore. Va spento
- **jamming**: disturbo radio che blocca tutto. Non si previene via software: si rileva e si localizza

Un **WIDS/WIPS** confronta ciò che sente con l'elenco degli access point autorizzati e segnala gemelli, raffiche di disconnessioni, reti nuove. La rete ospiti va **isolata**: VLAN separata verso Internet e *client isolation*.`,
        real: 'Le verifiche wireless professionali partono sempre da una scansione passiva e da un elenco autorizzato degli access point. Disturbare o attaccare reti che non sono nel perimetro (anche quelle dei vicini) è un reato, contratto o no.',
      },
      {
        title: 'IoT: computer travestiti da oggetti',
        text: `Telecamere, serrature, termostati, TV, sensori industriali: piccoli computer con un **firmware**, servizi di rete e una pagina di configurazione. Difetti tipici: **password di fabbrica** uguali per tutti, firmware **mai aggiornato** o fuori supporto, servizi inutili accesi (Telnet, Wi-Fi di installazione), protocolli senza cifratura.

Le difese: **inventario** (non si protegge ciò che non si sa di avere), password cambiate all'installazione, aggiornamenti, **rete separata** che parla solo con ciò che serve, niente accesso diretto da Internet. Quando il produttore smette di correggere (*end of life*), si isola con **controlli compensativi** e si pianifica la sostituzione.

Nei sistemi industriali (**OT**, **SCADA**, **ICS**) vale tutto questo due volte: protocolli come Modbus non hanno autenticazione, e un comando sbagliato apre una valvola vera.`,
        street: 'Il frigorifero del bar del Kessler stava nella rete della reception, con la password del manuale. Nessuno l\'aveva messo nell\'inventario: "è un frigo".',
        real: 'Il Cyber Resilience Act europeo chiede ai produttori di dispositivi connessi di non usare password predefinite uguali per tutti, di gestire le vulnerabilità e di fornire aggiornamenti per la durata prevista del prodotto.',
      },
      {
        title: 'Telefoni e tablet',
        text: `Un telefono aziendale ha posta, codici di verifica, contatti, documenti, e si perde in metropolitana. I rischi: app con **permessi eccessivi**, **sideloading** (app installate fuori dallo store), **root/jailbreak**, sistema non aggiornato, niente blocco schermo, memoria non cifrata, reti Wi-Fi ostili.

Si gestiscono con un **MDM** (o UEM): criteri obbligatori (cifratura, blocco schermo, patch recenti, niente root), app approvate, accesso ai dati aziendali solo per i dispositivi conformi, **cancellazione da remoto**. Con il **BYOD** si separano i dati in un profilo di lavoro; con il **COPE** il telefono è dell'azienda ma si può usare anche per sé.

I codici di verifica via **SMS** sono il fattore più debole: si rubano con app spia o con lo scambio della SIM. Meglio un'app di autenticazione o una chiave FIDO2.`,
      },
    ],
    mistakes: [
      'Credere che nascondere l\'SSID o filtrare i MAC protegga la rete.',
      'Lasciare la rete ospiti nella stessa VLAN dei computer aziendali.',
      'Dimenticare i dispositivi IoT nell\'inventario "perché sono oggetti".',
      'Fidarsi dei codici via SMS come secondo fattore per gli account importanti.',
    ],
    remember: [
      'WEP si spegne; WPA3-SAE e PMF fermano prove offline e disconnessioni falsificate.',
      'Evil twin: stesso SSID, BSSID non autorizzato.',
      'IoT: inventario, password cambiate, firmware aggiornato, rete separata.',
      'MDM: criteri, app approvate, cancellazione da remoto.',
    ],
  },

  chDS: {
    epigraph: 'Le corporazioni comprano firewall a peso d\'oro e poi lasciano la chiave nel codice, con scritto "TODO". Il punto più debole di un sistema è sempre il giorno in cui è stato scritto.',
    sections: [
      {
        title: 'Segreti fuori dal codice',
        text: `Un **segreto** è tutto ciò che apre una porta: password, chiavi API, token, chiavi private. Nel codice non ci deve stare mai, perché il codice si copia, si condivide, finisce nei backup e, a volte, online.

- i segreti stanno in un **gestore dei segreti** (*vault*) o nella cassaforte della piattaforma, e il programma li riceve quando parte
- nel repository c'è solo un file d'esempio con valori finti; i file con quelli veri (come \`.env\`) sono in \`.gitignore\`
- un controllo automatico (**secret scanning**) blocca i salvataggi che contengono qualcosa che sembra una chiave
- un segreto finito in un repository è **compromesso**: si **revoca** e se ne crea uno nuovo. Toglierlo con un nuovo commit non basta, perché resta nella storia`,
        street: 'Lo sviluppatore della Riva Nera aveva "tolto" la chiave dello storage a novembre. Era nella storia da agosto. Tre mesi in cui chiunque avesse una copia del codice poteva leggere i referti.',
        real: 'Le piattaforme di hosting del codice scansionano i repository pubblici e avvisano i fornitori quando trovano chiavi esposte. Chi attacca fa lo stesso, più in fretta.',
      },
      {
        title: 'La pipeline CI/CD',
        text: `La pipeline prova e pubblica il codice in automatico: ha le chiavi della produzione e lancia comandi da sola. Chi la controlla, controlla tutto ciò che viene pubblicato.

- segreti dalla cassaforte della piattaforma, **mascherati** nei registri, mai stampati con \`echo\`
- niente \`curl ... | bash\`: gli strumenti si installano da fonti ufficiali, via HTTPS, verificati con **impronta** o **firma**
- **versioni bloccate** di immagini e dipendenze (niente \`latest\`), per build ripetibili
- **minimo privilegio**: un utente di pubblicazione che può solo aggiornare l'applicazione
- modifiche alla pipeline con revisione, come il codice; artefatti **firmati**

Un attacco alla **supply chain** colpisce proprio qui: un componente o uno strumento di build alterato, e un aggiornamento firmato porta il malware a tutti i clienti.`,
      },
      {
        title: 'Componenti e SBOM',
        text: `Gran parte di un software moderno è codice di altri. Le dipendenze **dirette** le sceglie chi sviluppa; le **indirette** (transitive) arrivano con loro. Quando esce una vulnerabilità critica in una libreria diffusa, la domanda "ce l'abbiamo?" ha risposta in minuti solo se esiste un **SBOM**.

L'SBOM elenca ogni componente con versione, licenza, fornitore e relazione con gli altri (formati CycloneDX e SPDX). Gli strumenti di **SCA** lo confrontano con le vulnerabilità note e segnalano anche **licenze** problematiche.

Le correzioni: aggiornare la dipendenza diretta che porta quella vulnerabile, o forzare la versione corretta e riprovare tutto. Meno dipendenze, meno superficie.`,
        street: 'logforge era entrata nella Riva Nera dalla porta di servizio, portata da una libreria per fare i PDF. Nessuno l\'aveva scelta. Tutti la stavano eseguendo.',
        real: 'L\'Unione Europea, con il Cyber Resilience Act, e diverse amministrazioni pubbliche chiedono ai produttori di software di documentare i componenti dei loro prodotti. L\'SBOM è il formato con cui lo si fa.',
      },
      {
        title: 'Revisione, test e threat modeling',
        text: `Lo **sviluppo sicuro** (secure SDLC) mette la sicurezza in ogni fase:
- **requisiti** e **threat modeling**: cosa può andare storto? Lo schema **STRIDE** guida le domande (falsificazione d'identità, manomissione, ripudio, fuga di informazioni, negazione del servizio, elevazione di privilegi)
- **revisione del codice** prima del merge: cosa non va, perché, come correggere. Si guarda anche cosa viene tolto
- **SAST** (analisi del codice fermo), **DAST** (attacchi all'applicazione in esecuzione), **SCA** (componenti), **secret scanning**
- **validazione dell'input** e **codifica dell'output**, query parametrizzate, niente \`eval\` su dati esterni, gestione degli errori senza dettagli interni

Le funzioni di debug, gli account di prova e le pagine nascoste non arrivano in produzione: sono le porte sul retro più comuni.`,
      },
    ],
    mistakes: [
      'Togliere un segreto dal codice senza revocarlo.',
      'Stampare token nel registro della pipeline per "controllare che ci siano".',
      'Usare immagini e dipendenze senza versione fissa.',
      'Pensare che i test funzionali trovino anche i problemi di sicurezza.',
    ],
    remember: [
      'Segreto esposto = segreto da revocare.',
      'Pipeline: segreti mascherati, niente curl | bash, versioni bloccate, minimo privilegio.',
      'SBOM: componenti diretti e indiretti, versioni, licenze.',
      'SAST legge il codice, DAST attacca l\'applicazione, SCA guarda i componenti.',
    ],
  },

  chGV: {
    epigraph: 'Le gang hanno capi, le corporazioni hanno consigli di amministrazione. In tutti e due i casi le decisioni sulla sicurezza si prendono in una stanza dove nessuno ha un terminale aperto. Impara a parlare in quella stanza.',
    sections: [
      {
        title: 'Governance e rischio',
        text: `La **governance** stabilisce chi decide, chi risponde e con quali regole. I documenti: **politica** (cosa e perché, approvata dalla direzione), **standard** (requisiti obbligatori e misurabili), **procedura** (i passi), **linea guida** (consigli). I modelli di riferimento più usati: **ISO/IEC 27001** (certificabile) e il **NIST CSF 2.0**, con la funzione *Govern* accanto a identificare, proteggere, rilevare, rispondere, ripristinare.

Il **registro dei rischi** elenca ciò che può andare storto, con **probabilità** e **impatto**, un **trattamento** (**mitigare**, **trasferire**, **evitare**, **accettare**) e un **responsabile**. Ciò che resta dopo il trattamento è il **rischio residuo**; quanto se ne può tollerare lo dice la **propensione al rischio** decisa dalla direzione.

Analisi **qualitativa** (alto/medio/basso, punteggi) o **quantitativa** (perdita attesa in denaro: valore × probabilità annua). Si aggiorna, non si scrive una volta sola.`,
        street: 'Il rischio più alto dell\'Acquedotto del Delta non aveva un responsabile. Non era un caso: era il rischio che nessuno voleva firmare.',
      },
      {
        title: 'Gestione delle modifiche',
        text: `Ogni modifica a sistemi importanti segue un percorso: **richiesta** (cosa, perché, quando, dove), **valutazione dell'impatto** (anche sulla sicurezza: regole del firewall, servizi riavviati, dipendenze), **approvazione** del responsabile o del **CAB**, **prova**, esecuzione in una **finestra di manutenzione**, **piano di rientro** (rollback), **documentazione** aggiornata.

Le **modifiche d'urgenza** si fanno subito, con approvazione rapida e documentazione dopo. Una modifica **senza richiesta** è un problema di processo, o il segno di un attacco: si confrontano sempre le modifiche approvate con quelle registrate sui sistemi.`,
        real: 'Molti dei grandi disservizi pubblici degli ultimi anni non sono stati attacchi: sono stati aggiornamenti o modifiche di configurazione distribuiti senza prove sufficienti e senza la possibilità di tornare indietro in fretta.',
      },
      {
        title: 'Fornitori e terze parti',
        text: `Chi ha i tuoi dati o accede ai tuoi sistemi fa parte della tua sicurezza.
- **prima**: *due diligence*, questionari, certificazioni (ISO 27001, SOC 2), referenze
- **nel contratto**: misure richieste, **tempi di notifica** degli incidenti compatibili con i tuoi obblighi, **diritto di audit**, sub-fornitori, restituzione o cancellazione dei dati. Per i dati personali, nomina a **responsabile del trattamento** (GDPR art. 28). Altri documenti: **NDA** (riservatezza), **SLA** (livelli di servizio), **MSA** (accordo quadro)
- **durante**: verifiche periodiche, accessi remoti solo quando servono, con MFA e registrazione
- **alla fine**: accessi chiusi, dati restituiti o distrutti`,
        street: 'Contatori Lumo aveva una settimana di tempo per dire all\'acquedotto di essere stato violato. L\'acquedotto ne aveva ventiquattro ore per dirlo all\'autorità.',
      },
      {
        title: 'Continuità, ripristino e NIS2',
        text: `L'**analisi d'impatto** (BIA) fissa per ogni servizio l'**RTO** (entro quanto deve ripartire) e l'**RPO** (quanti dati si possono perdere, in tempo). Da lì: frequenza dei backup o repliche, siti di ripristino **caldi**, **tiepidi** o **freddi**, priorità di ripartenza. Il piano si **prova**: ripristini reali e simulazioni a tavolino.

La **NIS2** si applica ai soggetti **essenziali** e **importanti** di settori critici. Chiede misure di gestione del rischio (tra cui continuità, supply chain, gestione degli incidenti, crittografia, MFA, formazione), con **responsabilità degli organi di amministrazione**. Gli incidenti significativi si notificano al CSIRT a tappe: **preallarme entro 24 ore**, **notifica entro 72 ore**, **relazione finale entro un mese**.`,
        real: 'In Italia la NIS2 è stata recepita con il decreto legislativo 138 del 2024; l\'autorità nazionale è l\'Agenzia per la Cybersicurezza Nazionale, con il suo CSIRT. Se ci sono dati personali violati, resta anche la notifica al Garante entro 72 ore per il GDPR.',
      },
    ],
    mistakes: [
      'Confondere RTO (tempo per ripartire) con RPO (dati che si possono perdere).',
      'Approvare modifiche senza piano di rientro.',
      'Trattare l\'assicurazione come se togliesse la responsabilità.',
      'Firmare con un fornitore senza clausole su notifica degli incidenti e audit.',
    ],
    remember: [
      'Politica, standard, procedura, linea guida.',
      'Mitigare, trasferire, evitare, accettare: ogni rischio ha un responsabile.',
      'Change management: richiesta, approvazione, prova, rollback, documentazione.',
      'NIS2: 24 ore, 72 ore, un mese.',
    ],
  },
};
