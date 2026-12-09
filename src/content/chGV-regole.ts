// Campagna CYBER SECURITY · capitolo GV · Le regole del gioco.
// L'Acquedotto del Delta, un servizio essenziale soggetto a NIS2: registro dei rischi,
// gestione delle modifiche, fornitori, analisi d'impatto e continuità operativa, notifica
// degli incidenti. La governance vista con i dati in mano, non solo come teoria.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { Chapter } from '../game/types';

export function addGovFiles(sh: Shell): void {
  const mine = { owner: sh.user, group: sh.user };
  const w = (rel: string, text: string | string[]) => sh.localFs.writeFile(`${sh.home}/regole/${rel}`, Array.isArray(text) ? text.join('\n') + '\n' : text, mine);
  w('LEGGIMI.txt', [
    'CONTRATTO · Acquedotto del Delta · preparazione alla verifica NIS2',
    '',
    'L\'acquedotto porta l\'acqua a un milione di persone: per la direttiva NIS2 è un soggetto essenziale.',
    'Fra un mese arriva la verifica dell\'autorità. Il consiglio di amministrazione vuole sapere dove siamo.',
    '',
    'rischi.csv         il registro dei rischi (probabilità e impatto da 1 a 5)',
    'modifiche.csv      le richieste di modifica approvate dal comitato (CAB)',
    'firewall_audit.log le modifiche effettivamente fatte al firewall centrale',
    'fornitori.csv      i fornitori con accesso ai sistemi o ai dati',
    'bia.csv            l\'analisi d\'impatto: tempi massimi di fermo e di perdita dei dati',
    'test_dr.txt        il resoconto dell\'ultima prova di ripristino',
  ]);
  w('rischi.csv', [
    'id,rischio,probabilita,impatto,trattamento,responsabile',
    'R01,Ransomware sui server di produzione,3,5,mitigare,it.ops',
    'R02,Furto del portatile del direttore,2,3,mitigare,it.ops',
    'R03,Guasto del datacenter in affitto,1,5,trasferire,direzione',
    'R04,Phishing ai dipendenti,4,3,mitigare,sicurezza',
    'R05,Fornitore delle paghe compromesso,2,4,,',
    'R06,Sito vetrina modificato da vandali,3,1,accettare,comunicazione',
    'R07,Account di ex dipendenti ancora attivi,4,4,mitigare,',
    'R08,Allagamento dell\'archivio cartaceo,1,2,accettare,direzione',
  ]);
  w('modifiche.csv', [
    'id,data,sistema,descrizione,approvata,rollback',
    'CHG-1038,2045-11-12,fw-centrale,aprire 443 verso il nuovo portale clienti,si,si',
    'CHG-1040,2045-11-15,scada-gw,aggiornare il firmware del gateway SCADA,si,si',
    'CHG-1041,2045-11-18,posta,attivare DMARC in modalità quarantena,si,si',
    'CHG-1042,2045-11-19,db-clienti,migrare il database clienti al nuovo server,si,no',
    'CHG-1043,2045-11-22,fw-centrale,chiudere la vecchia VPN dei fornitori,si,si',
  ]);
  w('firewall_audit.log', [
    '2045-11-12 22:01 fw-centrale regola+ allow any -> portale:443 utente=a.marsh ticket=CHG-1038',
    '2045-11-20 03:47 fw-centrale regola+ allow any -> scada-gw:502 utente=t.berg ticket=-',
    '2045-11-22 21:30 fw-centrale regola- vpn-fornitori utente=a.marsh ticket=CHG-1043',
  ]);
  w('fornitori.csv', [
    'fornitore,servizio,dati,iso27001,ultimo_audit,notifica_ore,accesso_remoto',
    'Paghe Rapide,elaborazione stipendi,dati personali dei dipendenti,si,2045-03,24,no',
    'Contatori Lumo,lettura dei contatori,consumi e indirizzi dei clienti,no,mai,168,si',
    'NetGuard,firewall gestito,configurazioni di rete,si,2045-06,4,si',
    'Pulizie Delta,pulizie degli uffici,nessuno,no,mai,-,no',
    'StampaVeloce,stampa delle bollette,nomi e indirizzi dei clienti,si,2044-11,48,no',
  ]);
  w('bia.csv', [
    'servizio,rto_ore,rpo_ore,backup_ogni_ore',
    'telecontrollo impianti,2,1,24',
    'fatturazione,72,24,24',
    'portale clienti,24,24,12',
    'posta,8,4,4',
    'paghe,120,24,24',
  ]);
  w('test_dr.txt', [
    'PROVA DI RIPRISTINO · 2045-10-30 · sito secondario di Vetro Alto',
    '',
    'posta            ripristinata in 3 ore      dati fino alle 06:00 (4 ore prima)',
    'portale clienti  ripristinato in 11 ore     dati fino a mezzanotte',
    'telecontrollo    ripristinato in 9 ore      dati del giorno prima',
    'fatturazione     non provata (manca la licenza sul sito secondario)',
  ]);
}

const readOf = (rel: string) => (ev: ShellEvent, sh: Shell) => ev.type === 'read' && ev.path === `${sh.home}/regole/${rel}`;

export const CHGV: Chapter = {
  id: 'chGV',
  code: 'GV',
  title: 'Le regole del gioco',
  subtitle: 'Rischi, modifiche, fornitori e continuità: la sicurezza decisa in sala riunioni',
  missions: [
    // ------------------------------------------------------------------ GV.1
    {
      id: 'chGV-m1',
      title: 'Il registro dei rischi',
      tagline: 'Politiche, standard, procedure, e un elenco di rischi da mettere in ordine.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Chi decide',
          body: `@rook: Lavoro diverso dal solito. L'Acquedotto del Delta porta l'acqua a un milione di persone. Tra un mese arriva l'ispezione e il consiglio di amministrazione vuole sapere come sono messi. Niente terminale da hacker, stavolta: fogli di calcolo e responsabilità.

@nyx: Non sottovalutarlo. La **governance** è il punto in cui si decide quanto si spende per la sicurezza, chi risponde di cosa, cosa si accetta e cosa no. Se lì le cose sono storte, nessun firewall le raddrizza.

@nyx: I documenti hanno una gerarchia:
- **politica**: cosa vogliamo e perché, decisa dalla direzione ("i dati dei clienti sono accessibili solo a chi ne ha bisogno")
- **standard**: requisiti obbligatori e misurabili ("MFA per tutti gli accessi da remoto")
- **procedura**: i passi, uno per uno ("come si crea un account nuovo")
- **linea guida**: consigli, non obblighi

@nyx: E un modello di riferimento per non dimenticare niente: **ISO/IEC 27001** (certificabile) o il **NIST Cybersecurity Framework**, che nella versione 2.0 ha aggiunto proprio la funzione "Govern" alle cinque classiche: identificare, proteggere, rilevare, rispondere, ripristinare.`,
        },
        {
          kind: 'task',
          title: 'Il fascicolo',
          body: `Leggi il contratto e l'elenco dei documenti.`,
          objective: 'Leggi regole/LEGGIMI.txt.',
          hints: ['cat regole/LEGGIMI.txt'],
          check: readOf('LEGGIMI.txt'),
          success: `Un **soggetto essenziale** per la NIS2: la direttiva europea che impone misure di sicurezza e notifiche degli incidenti ai settori critici. Acqua, energia, sanità, trasporti, banche, infrastrutture digitali.`,
        },
        {
          kind: 'lesson',
          title: 'Rischio = probabilità × impatto',
          body: `@nyx: Il **registro dei rischi** è l'elenco ragionato di quello che può andare storto. Per ogni rischio:
- **probabilità** e **impatto**, qui da 1 a 5. Il loro prodotto è il **punteggio**: da 1 a 25
- il **trattamento** scelto. Sono quattro: **mitigare** (ridurlo con controlli), **trasferire** (assicurazione, contratto), **evitare** (smettere di fare la cosa rischiosa), **accettare** (consapevolmente, per iscritto)
- un **responsabile** (*risk owner*): la persona che risponde di quel rischio

@nyx: Quello che resta dopo il trattamento è il **rischio residuo**. La direzione decide quanto rischio è disposta a tollerare: è la **propensione al rischio** (*risk appetite*). Un rischio senza responsabile, invece, è un rischio che nessuno sta gestendo.`,
        },
        {
          kind: 'task',
          title: 'Il rischio più alto',
          body: `Apri il registro:

\`\`\`
cat regole/rischi.csv
\`\`\`

Calcola il punteggio (probabilità × impatto, terzo e quarto campo) per ogni rischio e metti in cima il più alto:

\`\`\`
awk -F, 'NR > 1 {print $3 * $4, $1}' regole/rischi.csv | sort -rn
\`\`\`

Invia l'id del rischio con il punteggio più alto.`,
          objective: 'Trova il rischio con il punteggio più alto.',
          hints: [`awk -F, 'NR > 1 {print $3 * $4, $1}' regole/rischi.csv | sort -rn`, 'In cima c\'è 16 R07: flag R07'],
          answer: ['R07'],
          success: `**R07**, gli account di ex dipendenti ancora attivi: probabilità 4, impatto 4, punteggio **16**. Più del ransomware (15), perché è già successo e succede di continuo.

È anche un rischio economico da trattare: una revisione periodica degli accessi e un processo di uscita che funziona. Costa poco.`,
        },
        {
          kind: 'task',
          title: 'Rischi orfani',
          body: `Un rischio senza responsabile non lo gestisce nessuno. Cerca le righe con il sesto campo vuoto:

\`\`\`
awk -F, '$6 == ""' regole/rischi.csv
\`\`\`

Quanti sono? Invia il numero.`,
          objective: 'Conta i rischi senza responsabile.',
          hints: [`awk -F, '$6 == ""' regole/rischi.csv`, 'R05 e R07: flag 2'],
          answer: ['2', 'due'],
          success: `**Due**: R05 (fornitore delle paghe) e proprio R07, il rischio più alto. R05 non ha nemmeno un trattamento.

Nel rapporto al consiglio va scritto chiaramente: il rischio più alto dell'azienda **non ha un responsabile**. È il tipo di frase che fa muovere una direzione, ed è esattamente ciò che la NIS2 chiede: gli organi di amministrazione **approvano** le misure di sicurezza e **rispondono** se mancano.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'L\'acquedotto stipula un\'assicurazione contro i danni da attacchi informatici. Che trattamento del rischio è?',
          options: ['Mitigare', 'Trasferire', 'Evitare', 'Accettare'],
          correct: 1,
          explain: `Le conseguenze economiche passano (in parte) all'assicurazione: è un **trasferimento**. Attenzione: si trasferisce il costo, non la responsabilità, né il danno alle persone senz'acqua.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: '"Tutti gli accessi da remoto usano l\'autenticazione a più fattori." Che tipo di documento è?',
          options: ['Una politica', 'Uno standard', 'Una procedura', 'Una linea guida'],
          correct: 1,
          explain: `È un requisito obbligatorio e verificabile: uno **standard**. La politica dice il perché ("proteggiamo gli accessi"), la procedura dice come si attiva l'MFA, la linea guida consiglia senza obbligare.`,
        },
      ],
      recap: [
        ['politica, standard, procedura, linea guida', 'dal perché, all\'obbligo, ai passi, al consiglio'],
        ['rischio = probabilità × impatto', 'il punteggio per mettere i rischi in ordine'],
        ['mitigare, trasferire, evitare, accettare', 'i quattro trattamenti del rischio'],
        ['risk owner', 'chi risponde di un rischio: senza, nessuno lo gestisce'],
        ['awk -F, \'NR > 1 {print $3 * $4, $1}\'', 'calcolare un punteggio per ogni riga'],
      ],
    },

    // ------------------------------------------------------------------ GV.2
    {
      id: 'chGV-m2',
      title: 'Chi tocca cosa',
      tagline: 'Gestione delle modifiche: approvazioni, piani di rientro e la regola fatta alle tre di notte.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Una modifica alla volta',
          body: `@nyx: La maggior parte dei disastri informatici non viene dagli attaccanti: viene da una **modifica**. Una regola del firewall, un aggiornamento, una migrazione fatta di venerdì sera.

@nyx: La **gestione delle modifiche** (*change management*) mette ordine:
- ogni modifica ha una **richiesta** (un ticket) con cosa, perché, quando e su quale sistema
- un **comitato** (il CAB, *Change Advisory Board*) o un responsabile la **approva**, dopo averne valutato l'impatto, anche sulla sicurezza
- si fa in una **finestra di manutenzione** concordata, dopo averla provata
- c'è sempre un **piano di rientro** (*rollback*): come si torna indietro se va male
- e alla fine si **documenta**: configurazioni, schemi, inventari

@nyx: Per la sicurezza conta due volte: una modifica non autorizzata è anche uno dei segnali di un attacco. Se nessuno ha chiesto quella regola, chi l'ha fatta?

?? Esistono le **modifiche d'urgenza**, per esempio una patch contro una vulnerabilità sfruttata adesso. Si fanno subito, ma con un'approvazione rapida e la documentazione dopo. "Urgente" non vuol dire "senza traccia".`,
        },
        {
          kind: 'task',
          title: 'Senza paracadute',
          body: `Apri le richieste approvate dal comitato:

\`\`\`
cat regole/modifiche.csv
\`\`\`

Una modifica è stata approvata **senza piano di rientro** (ultimo campo \`no\`). Trovala:

\`\`\`
awk -F, '$6 == "no"' regole/modifiche.csv
\`\`\`

Invia il suo id.`,
          objective: 'Trova la modifica approvata senza piano di rientro.',
          hints: [`awk -F, '$6 == "no"' regole/modifiche.csv`, 'flag CHG-1042'],
          answer: ['CHG-1042'],
          success: `**CHG-1042**: la migrazione del database clienti, approvata senza sapere come tornare indietro. Se la migrazione si blocca a metà, la fatturazione si ferma e nessuno sa cosa fare.

Il comitato non avrebbe dovuto approvarla così: una modifica senza rollback su un sistema importante si rimanda finché il piano non c'è.`,
        },
        {
          kind: 'task',
          title: 'La regola delle tre di notte',
          body: `Ora confronta le modifiche **approvate** con quelle **fatte davvero** sul firewall centrale:

\`\`\`
cat regole/firewall_audit.log
\`\`\`

Una regola è stata aggiunta senza nessuna richiesta (\`ticket=-\`). Chi l'ha fatta? Invia il nome utente.`,
          objective: 'Trova chi ha modificato il firewall senza una richiesta approvata.',
          hints: ['grep "ticket=-" regole/firewall_audit.log', 'utente=t.berg: flag t.berg'],
          answer: ['t.berg', 'utente=t.berg'],
          success: `**t.berg**, alle 3:47 di notte, ha aperto la porta 502 del gateway SCADA **a chiunque**. La 502 è Modbus: il protocollo che comanda pompe e valvole, senza autenticazione.

Due ipotesi, e vanno verificate entrambe: un tecnico che ha "aperto un attimo" per lavorare da casa, o un account usato da qualcun altro. In tutti e due i casi: la regola si toglie subito, si sente t.berg, si guarda chi si è collegato alla 502 da quella notte. Si apre un **incidente**, non solo un richiamo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Una vulnerabilità del VPN è sfruttata attivamente oggi. Il prossimo comitato è tra due settimane. Cosa fai?',
          options: ['Aspetti il comitato tra due settimane', 'La applichi come modifica d\'urgenza, con traccia', 'La applichi di nascosto, senza dirlo', 'Sospendi il comitato fino a nuovo ordine'],
          correct: 1,
          explain: `Le modifiche d'urgenza esistono per questo: si approvano in fretta (anche solo dal responsabile di turno), si fanno, e si documentano e rivedono dopo. Senza traccia, una modifica urgente è indistinguibile da un attacco.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché il piano di rientro (rollback) è richiesto prima dell\'approvazione?',
          options: ['Per avere più documenti in archivio', 'Per tornare indietro se la modifica fallisce', 'Perché lo chiede sempre il fornitore', 'Perché così la modifica si fa più in fretta'],
          correct: 1,
          explain: `Una modifica senza rollback è una scommessa: se fallisce, si improvvisa sotto pressione, spesso di notte, con il servizio fermo. La disponibilità è una delle tre proprietà della sicurezza.`,
        },
      ],
      recap: [
        ['change management', 'richiesta, valutazione, approvazione, finestra, rollback, documentazione'],
        ['CAB', 'il comitato che approva le modifiche'],
        ['rollback', 'il piano per tornare indietro: senza, la modifica non si approva'],
        ['modifica d\'urgenza', 'subito, ma con approvazione rapida e traccia'],
        ['modifica senza ticket', 'un errore di processo, o il segno di un attacco'],
      ],
    },

    // ------------------------------------------------------------------ GV.3
    {
      id: 'chGV-m3',
      title: 'Le chiavi degli altri',
      tagline: 'Fornitori e terze parti: chi ha accesso ai tuoi dati è parte della tua sicurezza.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Il fornitore è dentro casa',
          body: `@nyx: L'acquedotto non fa tutto da solo. Le paghe le calcola uno studio esterno, i contatori li legge un'altra azienda, il firewall lo gestisce un fornitore. Ognuno ha **dati** o **accessi**. Se uno di loro viene violato, la violazione è anche tua.

@nyx: La **gestione del rischio dei fornitori** (*third-party risk*) funziona così:
- **prima** di firmare: *due diligence*. Questionari di sicurezza, certificazioni (ISO 27001, rapporti SOC 2), referenze
- **nel contratto**: cosa deve proteggere, entro quanto ti avvisa se subisce un incidente, il **diritto di audit** (poterlo verificare), cosa succede ai dati alla fine del rapporto. Per i dati personali serve anche la nomina a **responsabile del trattamento** (GDPR art. 28)
- **durante**: verifiche periodiche, accessi solo quando servono, revisione dei permessi
- **alla fine**: accessi chiusi, dati restituiti o cancellati

?? La NIS2 lo chiede espressamente: tra le misure obbligatorie c'è la **sicurezza della catena di approvvigionamento**, cioè dei rapporti con i fornitori diretti.`,
        },
        {
          kind: 'task',
          title: 'Dati senza garanzie',
          body: `Apri l'elenco dei fornitori:

\`\`\`
cat regole/fornitori.csv
\`\`\`

Cerca chi ha **accesso remoto** ai sistemi (ultimo campo \`si\`) ma **nessuna certificazione** ISO 27001 (quarto campo \`no\`):

\`\`\`
awk -F, '$4 == "no" && $7 == "si"' regole/fornitori.csv
\`\`\`

Invia il nome del fornitore.`,
          objective: 'Trova il fornitore con accesso remoto e senza certificazione.',
          hints: [`awk -F, '$4 == "no" && $7 == "si"' regole/fornitori.csv`, 'flag Contatori Lumo'],
          answer: ['Contatori Lumo', 'Lumo'],
          success: `**Contatori Lumo**: legge consumi e indirizzi di un milione di clienti, si collega da remoto ai sistemi dell'acquedotto, non ha certificazioni e **non è mai stato verificato**.

Non vuol dire che lavori male: vuol dire che nessuno lo sa. Primo passo: un questionario di sicurezza e una verifica. Nel frattempo, accesso remoto solo su richiesta, con MFA e sessioni registrate.`,
        },
        {
          kind: 'task',
          title: 'Una settimana di silenzio',
          body: `Il contratto dice entro quante **ore** il fornitore deve avvisare l'acquedotto se subisce un incidente (sesto campo). Ordina dal più lento:

\`\`\`
awk -F, 'NR > 1 {print $6, $1}' regole/fornitori.csv | sort -rn
\`\`\`

L'acquedotto, per la NIS2, deve dare il **primo avviso all'autorità entro 24 ore**. Quante ore ha il fornitore più lento? Invia il numero.`,
          objective: 'Trova il tempo di notifica più lungo nei contratti dei fornitori.',
          hints: [`awk -F, 'NR > 1 {print $6, $1}' regole/fornitori.csv | sort -rn`, 'In cima: 168 Contatori Lumo. flag 168'],
          answer: ['168'],
          success: `**168 ore**: una settimana. Se Contatori Lumo viene violato, l'acquedotto lo scopre **dopo** la scadenza entro cui avrebbe dovuto avvisare l'autorità.

La clausola va rinegoziata: il fornitore deve avvisare in poche ore, abbastanza in fretta da permettere all'acquedotto di rispettare i suoi tempi. Anche StampaVeloce (48 ore, e un audit vecchio di un anno) va rivista.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Quale clausola ti permette di verificare di persona le misure di sicurezza di un fornitore?',
          options: ['La clausola di riservatezza', 'Il diritto di audit', 'Lo SLA sulla disponibilità', 'Il foro competente'],
          correct: 1,
          explain: `Il **diritto di audit** permette di controllare (o far controllare) come il fornitore protegge i tuoi dati. La riservatezza (NDA) obbliga a non divulgare; lo SLA misura il livello del servizio.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un fornitore che elabora dati personali per tuo conto, per il GDPR, è...',
          options: ['Il titolare del trattamento', 'Il responsabile del trattamento', 'L\'autorità di controllo nazionale', 'Un interessato del trattamento'],
          correct: 1,
          explain: `Tu decidi perché e come si trattano i dati: sei il **titolare**. Il fornitore li tratta per tuo conto: è il **responsabile del trattamento** (art. 28), con un contratto che stabilisce misure e limiti.`,
        },
      ],
      recap: [
        ['third-party risk', 'il rischio che arriva dai fornitori con dati o accessi'],
        ['due diligence', 'verificare un fornitore prima di firmare'],
        ['diritto di audit', 'poter controllare le sue misure'],
        ['clausola di notifica', 'entro quanto ti avvisa: compatibile con le tue scadenze'],
        ['responsabile del trattamento', 'chi tratta dati personali per tuo conto (GDPR art. 28)'],
      ],
    },

    // ------------------------------------------------------------------ GV.4
    {
      id: 'chGV-m4',
      title: 'Quando tutto si ferma',
      tagline: 'Analisi d\'impatto, RTO e RPO, prove di ripristino e le scadenze della NIS2.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Quanto puoi restare fermo',
          body: `@nyx: Prima o poi qualcosa si ferma: un ransomware, un incendio, un fornitore che sparisce. La **continuità operativa** (*business continuity*) è il piano per continuare a lavorare; il **disaster recovery** è la parte che rimette in piedi i sistemi informatici.

@nyx: Tutto parte dall'**analisi d'impatto** (BIA, *Business Impact Analysis*). Per ogni servizio si decidono due numeri:
- **RTO** (*Recovery Time Objective*): entro quanto **deve tornare a funzionare**
- **RPO** (*Recovery Point Objective*): quanti dati, al massimo, **si possono perdere**, misurati in tempo. RPO 1 ora vuol dire: al ripristino mi mancano al massimo i dati dell'ultima ora

@nyx: Da quei numeri discende tutto il resto. Un RPO di un'ora con un backup al giorno è impossibile: si perdono fino a 24 ore di dati. Un RTO di due ore con un ripristino che ne richiede nove è una promessa falsa.

?? I siti di ripristino si dividono in **caldi** (pronti in minuti, costosi), **tiepidi** (server pronti, dati da caricare) e **freddi** (solo i locali). E un piano che non viene **provato** è solo un documento: si fanno prove di ripristino reali e simulazioni a tavolino (*tabletop*).`,
        },
        {
          kind: 'task',
          title: 'Backup troppo radi',
          body: `Apri l'analisi d'impatto:

\`\`\`
cat regole/bia.csv
\`\`\`

Cerca i servizi in cui il backup è **più distante** dell'RPO (quarto campo maggiore del terzo):

\`\`\`
awk -F, 'NR > 1 && $4 > $3' regole/bia.csv
\`\`\`

Invia il nome del servizio.`,
          objective: 'Trova il servizio con backup troppo radi rispetto al suo RPO.',
          hints: [`awk -F, 'NR > 1 && $4 > $3' regole/bia.csv`, 'flag telecontrollo impianti'],
          answer: ['telecontrollo impianti', 'telecontrollo'],
          success: `**Telecontrollo impianti**: può perdere al massimo un'ora di dati, ma il backup si fa una volta al giorno. In un incidente si perderebbero fino a 24 ore di letture e comandi degli impianti.

Servono backup orari o, meglio, una replica continua verso il sito secondario.`,
        },
        {
          kind: 'task',
          title: 'La prova che non regge',
          body: `Leggi il resoconto dell'ultima prova di ripristino:

\`\`\`
cat regole/test_dr.txt
\`\`\`

Confrontalo con gli RTO della BIA. Il telecontrollo doveva tornare in **2 ore**. In quante ore è tornato davvero? Invia il numero.`,
          objective: 'Trova il tempo reale di ripristino del telecontrollo.',
          hints: ['grep telecontrollo regole/test_dr.txt', 'ripristinato in 9 ore: flag 9'],
          answer: ['9', 'nove', '9 ore'],
          success: `**Nove ore** contro un RTO di due. E con i dati del giorno prima. Anche il portale clienti è fuori (11 ore contro 24: questo va bene), mentre la fatturazione **non è stata provata** affatto.

Questa è la lezione più importante delle prove: rivelano la distanza tra il piano e la realtà. Meglio scoprirlo in una prova di ottobre che durante un attacco a febbraio.`,
        },
        {
          kind: 'lesson',
          title: 'Le scadenze della NIS2',
          body: `@nyx: Quando un incidente significativo colpisce un soggetto NIS2, le scadenze verso l'autorità (in Italia lo CSIRT dell'Agenzia per la Cybersicurezza Nazionale) sono a tappe:
- entro **24 ore**: un **preallarme**. Cosa sta succedendo, se sembra un attacco, se può avere effetti in altri paesi
- entro **72 ore**: la **notifica** vera, con una prima valutazione di gravità e impatto e gli indicatori di compromissione
- entro **un mese**: la **relazione finale**, con causa, misure prese ed effetti

@nyx: Se ci sono anche **dati personali** violati, c'è in parallelo la notifica al Garante entro 72 ore per il GDPR. Sono due obblighi diversi, verso due autorità diverse.

?? La NIS2 rende responsabili gli **organi di amministrazione**: devono approvare le misure di gestione del rischio, sorvegliarle e seguire una formazione. Le sanzioni per i soggetti essenziali arrivano fino a 10 milioni di euro o al 2% del fatturato mondiale. In Italia è stata recepita con il decreto legislativo 138 del 2024.`,
        },
        {
          kind: 'task',
          title: 'Il promemoria per la crisi',
          body: `Prepara il promemoria che starà nel piano di risposta agli incidenti: \`nano regole/notifica_nis2.txt\`. Deve contenere le tre scadenze, con le ore: almeno i numeri **24** e **72**, e la relazione finale. Per esempio:

\`\`\`
NIS2 - incidente significativo - CSIRT Italia (ACN)
entro 24 ore: preallarme
entro 72 ore: notifica con prima valutazione e IOC
entro un mese: relazione finale
Dati personali coinvolti: Garante entro 72 ore (GDPR)
\`\`\``,
          objective: 'Scrivi regole/notifica_nis2.txt con le scadenze 24 e 72 ore.',
          hints: ['nano regole/notifica_nis2.txt', 'Tre righe: "entro 24 ore: preallarme", "entro 72 ore: notifica", "entro un mese: relazione finale". Poi salva.'],
          check: (ev, sh) => {
            if (ev.type !== 'saved' || !ev.path.endsWith('regole/notifica_nis2.txt')) return false;
            const n = sh.fs.get(ev.path);
            return !!n && n.type === 'file' && n.content.includes('24') && n.content.includes('72');
          },
          success: `Un promemoria che, nel mezzo di una crisi, evita di sbagliare scadenza. Il rapporto al consiglio è pronto: il rischio più alto senza responsabile, una modifica non autorizzata sul gateway SCADA, un fornitore mai verificato con una settimana di silenzio contrattuale, un telecontrollo che non regge i suoi tempi di ripristino.

Niente di tutto questo si risolve con un prodotto. Si risolve con decisioni, responsabili e scadenze. È questo che vuol dire governance.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Il servizio paghe ha RPO di 24 ore. Cosa significa?',
          options: ['Deve ripartire entro 24 ore dal guasto', 'Può perdere al massimo 24 ore di dati', 'Il backup richiede 24 ore per finire', 'Il servizio funziona 24 ore su 24'],
          correct: 1,
          explain: `L'RPO misura la **perdita di dati** accettabile, in tempo. Il tempo per tornare a funzionare è l'RTO. Per rispettare un RPO di 24 ore serve almeno un backup al giorno.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un soggetto NIS2 subisce un incidente significativo alle 9 di lunedì. Entro quando deve inviare il preallarme?',
          options: ['Entro le 9 di martedì', 'Entro le 9 di giovedì', 'Entro un mese', 'Solo se ci sono dati personali'],
          correct: 0,
          explain: `Il preallarme va inviato entro **24 ore** da quando si viene a conoscenza dell'incidente significativo. La notifica completa entro 72 ore, la relazione finale entro un mese.`,
        },
      ],
      recap: [
        ['BIA', 'l\'analisi d\'impatto: quanto pesa il fermo di ogni servizio'],
        ['RTO / RPO', 'entro quanto si riparte / quanti dati si possono perdere'],
        ['sito caldo, tiepido, freddo', 'quanto è pronto il ripristino altrove'],
        ['prove di ripristino', 'la distanza tra piano e realtà'],
        ['NIS2: 24 ore, 72 ore, un mese', 'preallarme, notifica, relazione finale'],
      ],
    },
  ],
};
