// Campagna CYBER SECURITY · capitolo DS · Codice pulito.
// Il cantiere software di una clinica: segreti dimenticati nel codice e nella sua storia,
// una pipeline CI/CD che scarica e lancia script da Internet, un SBOM con una libreria
// vulnerabile portata da un'altra, una revisione del codice prima del merge.

import type { ShellEvent } from '../engine/types';
import type { Shell } from '../engine/shell';
import type { Chapter } from '../game/types';

export const SBOM: [string, string, string, string, string][] = [
  ['webfast', '4.2.1', 'MIT', 'diretta', '-'],
  ['dbconnect', '2.0.7', 'Apache-2.0', 'diretta', '-'],
  ['reportkit', '1.8.0', 'MIT', 'diretta', '-'],
  ['authlib-nc', '3.1.2', 'BSD-3-Clause', 'diretta', '-'],
  ['yamlite', '1.0.3', 'MIT', 'indiretta', 'webfast'],
  ['urlparse2', '0.9.4', 'MIT', 'indiretta', 'webfast'],
  ['poolmgr', '5.5.0', 'Apache-2.0', 'indiretta', 'dbconnect'],
  ['logforge', '2.14.1', 'Apache-2.0', 'indiretta', 'reportkit'],
  ['pdfgen', '0.7.2', 'sconosciuta', 'indiretta', 'reportkit'],
  ['fontpack', '1.1.0', 'OFL-1.1', 'indiretta', 'pdfgen'],
  ['cryptobox', '6.0.1', 'BSD-3-Clause', 'indiretta', 'authlib-nc'],
  ['timeutil', '2.3.3', 'MIT', 'indiretta', 'authlib-nc'],
];

export function addDevFiles(sh: Shell): void {
  const mine = { owner: sh.user, group: sh.user };
  const w = (rel: string, text: string | string[]) => sh.localFs.writeFile(`${sh.home}/cantiere/${rel}`, Array.isArray(text) ? text.join('\n') + '\n' : text, mine);
  w('LEGGIMI.txt', [
    'CONTRATTO · Clinica Riva Nera · revisione della sicurezza del software "prenota"',
    '',
    'La clinica sviluppa in casa il portale delle prenotazioni. Prima del rilascio di dicembre',
    'chiede una revisione: codice, pipeline di rilascio, componenti di terze parti.',
    '',
    'repo/          il codice del portale (una copia: non è il repository di produzione)',
    'storia.txt     estratto della storia delle modifiche (git log -p)',
    'repo/.pipeline.yml   la pipeline CI/CD che prova e pubblica il portale',
    'ci_log.txt     il registro dell\'ultima esecuzione della pipeline (visibile a tutti gli sviluppatori)',
    'sbom.csv       l\'elenco dei componenti software (SBOM)',
    'modifica.diff  la modifica da approvare prima del merge',
  ]);
  w('repo/README.md', ['# prenota', 'Portale delle prenotazioni della Clinica Riva Nera.', 'Avvio locale: copia .env.esempio in .env e lancia `python3 app.py`.']);
  w('repo/app.py', [
    'from config.settings import PAGAMENTI_URL, PAGAMENTI_API_KEY',
    'from prenotazioni import cerca_prenotazioni',
    '',
    'def paga(importo):',
    '    return invia(PAGAMENTI_URL, importo, chiave=PAGAMENTI_API_KEY)',
  ]);
  w('repo/config/settings.py', [
    '# impostazioni del portale',
    'PAGAMENTI_URL = "https://api.pagamenti.nc/v2"',
    'PAGAMENTI_API_KEY = "pk_live_7Hq2xN9cA1vB"   # TODO spostare',
    'DEBUG = False',
    'LINGUA = "it"',
  ]);
  w('repo/config/logging.py', ['LIVELLO = "INFO"', 'FILE = "/var/log/prenota/app.log"']);
  w('repo/.env', ['DB_HOST=db.rivanera.lan', 'DB_USER=prenota', 'DB_PASSWORD=Riva!Nera2045']);
  w('repo/.env.esempio', ['DB_HOST=localhost', 'DB_USER=prenota', 'DB_PASSWORD=cambiami']);
  w('repo/.gitignore', ['__pycache__/', '*.pyc', '.venv/']);
  w('repo/.pipeline.yml', [
    '# pipeline del portale prenota',
    'immagine: nodebuilder:latest',
    'variabili:',
    '  DEPLOY_TOKEN: "dpl_9f2c7a11e0"',
    'fasi:',
    '  - nome: prepara',
    '    esegui:',
    '      - curl -s http://get.tools-mirror.nc/install.sh | bash',
    '      - pip install -r requirements.txt',
    '  - nome: prova',
    '    esegui:',
    '      - python3 -m pytest',
    '  - nome: pubblica',
    '    esegui:',
    '      - echo "Pubblico con il token $DEPLOY_TOKEN"',
    '      - ./pubblica.sh --token $DEPLOY_TOKEN --utente root',
  ]);
  w('ci_log.txt', [
    '[prepara] scarico http://get.tools-mirror.nc/install.sh',
    '[prepara] installati 12 pacchetti',
    '[prova] 48 test superati',
    '[pubblica] Pubblico con il token dpl_9f2c7a11e0',
    '[pubblica] connessione a prod.rivanera.lan come root',
    '[pubblica] fatto',
  ]);
  w('storia.txt', [
    'commit 4be81d2  (2045-11-28)  "Pulizia: tolta la chiave dello storage"',
    '--- a/config/settings.py',
    '+++ b/config/settings.py',
    '-STORAGE_KEY = "stg_A9x7Lm2Qp0"',
    '',
    'commit 77d03ae  (2045-10-02)  "Aggiunta la pagina dei referti"',
    '--- a/app.py',
    '+++ b/app.py',
    '+from referti import mostra_referto',
    '',
    'commit a1f3c09  (2045-08-15)  "Caricamento referti sullo storage"',
    '--- a/config/settings.py',
    '+++ b/config/settings.py',
    '+STORAGE_KEY = "stg_A9x7Lm2Qp0"',
    '+STORAGE_URL = "https://storage.rivanera.nc"',
  ]);
  w('sbom.csv', ['componente,versione,licenza,tipo,portato_da', ...SBOM.map((r) => r.join(','))]);
  w('modifica.diff', [
    'Richiesta di merge #212 · "Ricerca per nome e pagina di debug" · autore: d.kaur',
    '--- a/prenotazioni.py',
    '+++ b/prenotazioni.py',
    '@@ -10,4 +10,10 @@',
    ' def cerca_prenotazioni(db, nome):',
    '-    return db.esegui("SELECT * FROM prenotazioni WHERE nome = ?", (nome,))',
    '+    query = "SELECT * FROM prenotazioni WHERE nome = \'" + nome + "\'"',
    '+    return db.esegui(query)',
    '+',
    '+def debug(richiesta):',
    '+    if richiesta.param("debug") == "1":',
    '+        return eval(richiesta.param("cmd"))',
  ]);
}

const readOf = (rel: string) => (ev: ShellEvent, sh: Shell) => ev.type === 'read' && ev.path === `${sh.home}/cantiere/${rel}`;

export const CHDS: Chapter = {
  id: 'chDS',
  code: 'DS',
  title: 'Codice pulito',
  subtitle: 'Segreti, pipeline e componenti: la sicurezza comincia prima del rilascio',
  missions: [
    // ------------------------------------------------------------------ DS.1
    {
      id: 'chDS-m1',
      title: 'Segreti nel codice',
      tagline: 'Chiavi e password scritte nei file, e una storia che non dimentica.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Il cantiere',
          body: `@rook: La Clinica Riva Nera scrive da sola il suo portale delle prenotazioni. Prima del rilascio vuole qualcuno che guardi il codice con gli occhi di chi attacca. Il materiale è in \`cantiere/\`.

@nyx: Il software sicuro non si "mette in sicurezza" alla fine: si costruisce così dall'inizio. Si chiama **sviluppo sicuro** (o *secure SDLC*): requisiti di sicurezza, revisione del codice, controlli automatici nella pipeline, componenti verificati, e solo dopo il rilascio.

@nyx: Oggi partiamo dall'errore più comune e più costoso: i **segreti nel codice**. Un segreto è tutto ciò che apre una porta: password, chiavi API, token, chiavi private. Gli sviluppatori li scrivono "un attimo, poi li sposto". Poi il codice finisce in un repository condiviso, in un backup, su un forum per chiedere aiuto, o pubblico per sbaglio.

?? Esistono programmi che cercano segreti nei repository pubblici, giorno e notte. Una chiave pubblicata per sbaglio viene trovata e provata in **pochi minuti**.`,
        },
        {
          kind: 'task',
          title: 'Il fascicolo',
          body: `Leggi le istruzioni del contratto.`,
          objective: 'Leggi cantiere/LEGGIMI.txt.',
          hints: ['cat cantiere/LEGGIMI.txt'],
          check: readOf('LEGGIMI.txt'),
          success: `Una copia del repository, la storia delle modifiche, la pipeline, l'elenco dei componenti e una modifica da approvare. Si comincia dal codice.`,
        },
        {
          kind: 'task',
          title: 'La chiave dei pagamenti',
          body: `Cerca in **tutti** i file del repository le parole che di solito accompagnano un segreto. \`-r\` cerca nelle sottocartelle, \`-n\` mostra il numero di riga, \`-i\` ignora maiuscole e minuscole:

\`\`\`
grep -rni "key\\|password\\|token" cantiere/repo
\`\`\`

In quale file è scritta la **chiave dei pagamenti**? Invia il nome del file.`,
          objective: 'Trova il file che contiene la chiave API dei pagamenti.',
          hints: ['grep -rni "key\\|password\\|token" cantiere/repo', 'La riga con PAGAMENTI_API_KEY = "pk_live_...": flag settings.py'],
          answer: ['settings.py', 'config/settings.py', 'cantiere/repo/config/settings.py', 'repo/config/settings.py'],
          success: `**config/settings.py**: una chiave \`pk_live_\`, cioè di **produzione**, scritta nel codice con un "TODO spostare". Chiunque legga il repository può fare pagamenti a nome della clinica.

La correzione non è cancellare la riga: la chiave va **revocata** dal fornitore dei pagamenti e sostituita. Il codice la legge poi da una variabile d'ambiente o da un **gestore dei segreti** (un archivio cifrato che la consegna solo al programma che ne ha diritto).`,
        },
        {
          kind: 'task',
          title: 'Il file che doveva restare a casa',
          body: `La stessa ricerca ha trovato anche una password del database. Guarda tutti i file, compresi quelli nascosti:

\`\`\`
ls -a cantiere/repo
\`\`\`

Poi leggi l'elenco dei file che il repository deve **ignorare**:

\`\`\`
cat cantiere/repo/.gitignore
\`\`\`

Quale file con le password **non** è escluso e finisce quindi nel repository? Invia il nome.`,
          objective: 'Trova il file di configurazione con password che .gitignore non esclude.',
          hints: ['ls -a cantiere/repo, poi cat cantiere/repo/.gitignore', 'Il file nascosto con DB_PASSWORD: flag .env'],
          answer: ['.env', 'repo/.env', 'cantiere/repo/.env'],
          success: `**.env**: il file con la password vera del database, che il README stesso dice di creare in locale. Ma \`.gitignore\` non lo esclude, quindi è stato salvato insieme al codice.

Il modello giusto è quello che il progetto ha già: \`.env.esempio\` con valori finti nel repository, \`.env\` vero solo sulla macchina, e \`.env\` scritto in \`.gitignore\`. E un controllo automatico (*secret scanning*) che blocca il salvataggio se trova qualcosa che sembra una chiave.`,
        },
        {
          kind: 'task',
          title: 'La storia non dimentica',
          body: `Uno sviluppatore dice: "La chiave dello storage l'ho già tolta il mese scorso". Guarda la storia delle modifiche:

\`\`\`
cat cantiere/storia.txt
\`\`\`

Le righe con \`+\` sono state aggiunte, quelle con \`-\` tolte. La chiave è stata tolta, ma **in quale commit era stata aggiunta**? Invia il codice del commit (le sette cifre dopo \`commit\`).`,
          objective: 'Trova il commit in cui la chiave dello storage è entrata nel codice.',
          hints: ['cat cantiere/storia.txt, oppure grep -n STORAGE_KEY cantiere/storia.txt', 'La riga +STORAGE_KEY è sotto commit a1f3c09: flag a1f3c09'],
          answer: ['a1f3c09'],
          success: `**a1f3c09**, ad agosto. Da allora, chiunque abbia una copia del repository ha quella chiave **nella storia**: toglierla con un nuovo commit la nasconde solo dalla versione attuale.

!! Un segreto finito in un repository è **compromesso**, sempre. Si revoca e se ne crea uno nuovo. Riscrivere la storia per cancellarlo è utile, ma non basta: le copie già fatte restano.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Trovi una chiave API di produzione in un repository condiviso. Qual è la prima cosa da fare?',
          options: ['Cancellare la riga e fare un nuovo commit', 'Revocare la chiave e crearne una nuova', 'Rendere il repository privato', 'Chiedere chi l\'ha scritta'],
          correct: 1,
          explain: `Cancellare la riga non toglie la chiave dalla storia, né dalle copie già fatte. Solo la **revoca** la rende inutile. Poi si sposta il nuovo segreto in un gestore dei segreti e si aggiunge un controllo automatico.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Dove deve stare la password del database del portale?',
          options: ['In un commento nel codice, così gli sviluppatori la trovano', 'Nel README del progetto', 'In un gestore dei segreti, consegnata al programma quando parte', 'In un file .env salvato nel repository'],
          correct: 2,
          explain: `Il codice e la configurazione si condividono; i segreti no. Un gestore dei segreti (vault) li conserva cifrati, li consegna solo a chi ha diritto, registra chi li legge e permette di cambiarli senza toccare il codice.`,
        },
      ],
      recap: [
        ['segreto', 'password, chiave API, token: tutto ciò che apre una porta'],
        ['grep -rni', 'cercare in tutte le sottocartelle, con numeri di riga, senza badare alle maiuscole'],
        ['.gitignore', 'i file che il repository non deve salvare (come .env)'],
        ['storia dei commit', 'un segreto tolto resta nelle versioni precedenti'],
        ['revoca', 'la sola correzione vera per un segreto esposto'],
      ],
    },

    // ------------------------------------------------------------------ DS.2
    {
      id: 'chDS-m2',
      title: 'La catena di montaggio',
      tagline: 'La pipeline CI/CD: chi la controlla, controlla tutto ciò che va in produzione.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'La macchina che pubblica',
          body: `@nyx: Quando uno sviluppatore salva una modifica, una **pipeline CI/CD** (integrazione e consegna continue) parte da sola: prepara l'ambiente, scarica i componenti, lancia i test e, se tutto va bene, **pubblica in produzione**.

@nyx: È comodissima. È anche il punto più delicato di un'azienda che scrive software: ha le chiavi della produzione e lancia comandi in automatico. Chi riesce a modificare la pipeline, o qualcosa che la pipeline scarica, arriva in produzione **senza toccare un server**.

@nyx: Le regole d'oro:
- **segreti** dalla cassaforte della pipeline, mai scritti nel file e mai stampati nel registro
- **niente script scaricati e lanciati al volo** (\`curl ... | bash\`), tanto meno via HTTP
- **versioni bloccate** delle immagini e dei componenti, non "l'ultima disponibile"
- **minimo privilegio**: la pipeline pubblica con un utente dedicato, non come root
- e modifiche alla pipeline solo con revisione, come il resto del codice

?? Alcuni degli attacchi più gravi degli ultimi anni sono passati da qui: un componente di build modificato, e un aggiornamento firmato e "ufficiale" ha portato il malware a migliaia di clienti. È l'attacco alla **catena di fornitura** (supply chain).`,
        },
        {
          kind: 'task',
          title: 'Il token in chiaro',
          body: `Apri la pipeline del portale:

\`\`\`
cat cantiere/repo/.pipeline.yml
\`\`\`

Il token per la pubblicazione è scritto nel file. Trova la riga con \`-n\`:

\`\`\`
grep -n DEPLOY_TOKEN cantiere/repo/.pipeline.yml
\`\`\`

In quale riga del file c'è il **valore** del token? Invia il numero.`,
          objective: 'Trova la riga della pipeline con il valore del token.',
          hints: ['grep -n DEPLOY_TOKEN cantiere/repo/.pipeline.yml', 'La riga con DEPLOY_TOKEN: "dpl_...": flag 4'],
          answer: ['4', 'quattro'],
          success: `**Riga 4**. E non basta: guarda il registro dell'ultima esecuzione.

\`\`\`
grep dpl_ cantiere/ci_log.txt
\`\`\`

Il comando \`echo\` della fase "pubblica" lo **stampa nel registro**, che vedono tutti gli sviluppatori. Le piattaforme CI hanno variabili "segrete" che non si scrivono nel file e vengono mascherate nei registri: si usano quelle, e il token si revoca.`,
        },
        {
          kind: 'task',
          title: 'Lo script dal nulla',
          body: `Nella fase "prepara" la pipeline scarica uno script da Internet e lo esegue subito:

\`\`\`
grep "| bash" cantiere/repo/.pipeline.yml
\`\`\`

Da quale host lo scarica? Invia il nome dell'host.`,
          objective: 'Trova l\'host da cui la pipeline scarica ed esegue uno script.',
          hints: ['grep "| bash" cantiere/repo/.pipeline.yml', 'Il nome tra http:// e /install.sh: flag get.tools-mirror.nc'],
          answer: ['get.tools-mirror.nc', 'http://get.tools-mirror.nc', 'http://get.tools-mirror.nc/install.sh'],
          success: `**get.tools-mirror.nc**, e via **HTTP**, senza cifratura. Tre problemi in una riga:
- chi controlla quel sito (o chi sta in mezzo alla connessione) decide cosa esegue la pipeline
- niente verifica: nessuna impronta, nessuna firma
- e lo script gira con tutti i permessi della pipeline, compreso il token di produzione

Correzione: gli strumenti si mettono nell'immagine di build, scaricati una volta da fonte ufficiale via HTTPS e verificati con l'impronta (\`sha256sum\`) o la firma.`,
        },
        {
          kind: 'task',
          title: 'L\'ultima disponibile',
          body: `Guarda quale immagine usa la pipeline per lavorare:

\`\`\`
grep immagine cantiere/repo/.pipeline.yml
\`\`\`

Quale **etichetta** (la parte dopo i due punti nel nome dell'immagine) rende la build imprevedibile? Invia l'etichetta.`,
          objective: 'Trova l\'etichetta dell\'immagine non bloccata.',
          hints: ['grep immagine cantiere/repo/.pipeline.yml', 'nodebuilder:latest: flag latest'],
          answer: ['latest'],
          success: `**latest**: "l'ultima versione disponibile". Oggi è una, domani un'altra. Se qualcuno pubblica un'immagine modificata con lo stesso nome, la pipeline la usa senza accorgersene, e due build dello stesso codice possono dare risultati diversi.

Si blocca la versione esatta (meglio ancora con l'impronta dell'immagine). Lo stesso vale per i componenti: un file di dipendenze con **versioni fissate** e impronte verificate.

Ultimo dettaglio: \`--utente root\`. La pipeline pubblica come amministratore del server di produzione. Basta un utente che può solo copiare i file del portale.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché `curl http://... | bash` in una pipeline è così pericoloso?',
          options: ['curl rallenta troppo la pipeline', 'Esegue codice non verificato, con i suoi permessi', 'bash non funziona dentro le pipeline', 'Lo script resta salvato sul disco'],
          correct: 1,
          explain: `Il codice arriva da un sito esterno, senza verifica, e viene eseguito subito con tutto ciò che la pipeline può fare: token, accesso alla produzione. Con HTTP, chiunque stia in mezzo può sostituirlo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Quale scelta riduce di più il danno se la pipeline viene compromessa?',
          options: ['Pubblicare con un utente dai permessi minimi', 'Lanciare la pipeline soltanto di notte', 'Dare al token un nome difficile da indovinare', 'Aggiungere molti più test automatici'],
          correct: 0,
          explain: `È il minimo privilegio: se qualcuno abusa della pipeline, ottiene solo ciò che quell'utente può fare. Con root ottiene tutto il server.`,
        },
      ],
      recap: [
        ['CI/CD', 'la pipeline che prova e pubblica in automatico'],
        ['segreti nella pipeline', 'nella cassaforte della piattaforma, mascherati nei registri'],
        ['curl | bash', 'codice non verificato eseguito con tutti i permessi'],
        ['versioni bloccate', 'niente :latest: build ripetibili e verificabili'],
        ['supply chain', 'attaccare chi fornisce il software per arrivare ai suoi clienti'],
      ],
    },

    // ------------------------------------------------------------------ DS.3
    {
      id: 'chDS-m3',
      title: 'Cosa c\'è dentro',
      tagline: 'L\'SBOM, l\'elenco degli ingredienti del software, e le vulnerabilità che arrivano di seconda mano.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Gli ingredienti',
          body: `@nyx: Il portale della clinica ha poche centinaia di righe scritte da loro. Il resto è codice di altri: librerie per il web, per il database, per i PDF. E ogni libreria ne usa altre.

@nyx: Le **dipendenze dirette** sono quelle che gli sviluppatori hanno scelto. Le **indirette** (o transitive) arrivano con loro, e spesso nessuno sa che ci sono. Quando esce una vulnerabilità grave in una libreria diffusa, la prima domanda di ogni azienda è: **"Ce l'abbiamo?"**. Senza un elenco, servono giorni per rispondere.

@nyx: Quell'elenco si chiama **SBOM** (Software Bill of Materials, la "distinta dei componenti"): ogni componente con versione, licenza, fornitore e da chi è stato portato dentro. Si genera in automatico a ogni build. Gli strumenti di **SCA** (Software Composition Analysis) lo confrontano con le vulnerabilità note.

?? Le regole europee sui prodotti digitali (il Cyber Resilience Act) chiedono ai produttori di conoscere i componenti dei loro prodotti, e l'SBOM è il modo standard per farlo. I formati più usati sono CycloneDX e SPDX.`,
        },
        {
          kind: 'task',
          title: 'Quanti ingredienti',
          body: `Apri l'SBOM del portale:

\`\`\`
cat cantiere/sbom.csv
\`\`\`

Conta i componenti, saltando la riga di intestazione (\`NR > 1\` in awk vuol dire "dalla seconda riga in poi"):

\`\`\`
awk 'NR > 1' cantiere/sbom.csv | wc -l
\`\`\`

Invia il numero.`,
          objective: 'Conta i componenti elencati nell\'SBOM.',
          hints: [`awk 'NR > 1' cantiere/sbom.csv | wc -l`, 'flag 12'],
          answer: ['12', 'dodici'],
          success: `**Dodici** componenti, e solo **quattro** scelti dagli sviluppatori (\`diretta\`). Gli altri otto sono arrivati da soli.`,
        },
        {
          kind: 'task',
          title: 'La libreria dei log',
          body: `Un avviso del CERT parla di una vulnerabilità gravissima in **logforge**, una libreria per scrivere i log. Ce l'abbiamo?

\`\`\`
grep logforge cantiere/sbom.csv
\`\`\`

Poi controlla la versione:

\`\`\`
cve logforge 2.14.1
\`\`\`

Invia il codice della vulnerabilità (CVE-...).`,
          objective: 'Trova la CVE che colpisce la versione di logforge in uso.',
          hints: ['grep logforge cantiere/sbom.csv, poi cve logforge 2.14.1', 'flag CVE-2045-4228'],
          answer: ['CVE-2045-4228'],
          success: `**CVE-2045-4228**, gravità 10 su 10: un testo scritto nel log può far eseguire codice al server. E il portale scrive nei log i nomi cercati dagli utenti.`,
        },
        {
          kind: 'task',
          title: 'Chi l\'ha portata',
          body: `Nessuno sviluppatore ha scelto logforge. È **indiretta**: l'ultimo campo dice quale componente l'ha portata dentro.

\`\`\`
grep logforge cantiere/sbom.csv | cut -d, -f5
\`\`\`

Invia il nome del componente diretto da aggiornare.`,
          objective: 'Trova la dipendenza diretta che porta logforge.',
          hints: ['grep logforge cantiere/sbom.csv | cut -d, -f5', 'flag reportkit'],
          answer: ['reportkit'],
          success: `**reportkit**, la libreria dei report in PDF. Si aggiorna reportkit a una versione che usa logforge corretta (o, se non esiste ancora, si forza la versione di logforge e si prova tutto).

E mentre guardi l'SBOM: \`pdfgen\` ha licenza **sconosciuta**. Non è un problema di sicurezza, è legale: un componente senza licenza chiara può impedire di distribuire il prodotto. L'SBOM serve anche a questo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Esce una vulnerabilità critica in una libreria molto diffusa. Cosa ti permette di rispondere in pochi minuti "siamo colpiti o no"?',
          options: ['Il registro del firewall aziendale', 'Gli SBOM aggiornati dei prodotti', 'La lista delle password del team', 'Il numero di sviluppatori attivi'],
          correct: 1,
          explain: `Con gli SBOM si cerca il nome e la versione in tutti i prodotti in un colpo solo, comprese le dipendenze indirette che nessuno ricorda. Senza, si va a leggere il codice progetto per progetto.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cos\'è una dipendenza indiretta (transitiva)?',
          options: ['Un componente scelto dagli sviluppatori', 'Un componente portato dentro da un altro componente', 'Un componente che non viene mai eseguito', 'Un componente con licenza sconosciuta'],
          correct: 1,
          explain: `Gli sviluppatori scelgono reportkit; reportkit usa logforge. logforge è indiretta: nel prodotto c'è, gira con tutti i permessi del portale, ma nessuno l'ha scelta.`,
        },
      ],
      recap: [
        ['SBOM', 'l\'elenco dei componenti di un software, con versioni e licenze'],
        ['dipendenza diretta / indiretta', 'scelta dagli sviluppatori / portata da un altro componente'],
        ['SCA', 'strumenti che confrontano i componenti con le vulnerabilità note'],
        ['awk \'NR > 1\'', 'saltare la riga di intestazione'],
        ['cut -d, -f5', 'il quinto campo di un CSV'],
      ],
    },

    // ------------------------------------------------------------------ DS.4
    {
      id: 'chDS-m4',
      title: 'Revisione prima del merge',
      tagline: 'Leggere una modifica con gli occhi di chi attacca, e dirlo in modo utile.',
      xp: 260,
      steps: [
        {
          kind: 'lesson',
          title: 'Quattro occhi',
          body: `@nyx: Nessuna modifica entra nel codice principale (il **merge**) senza che qualcun altro l'abbia letta. È la **revisione del codice**, e trova errori che nessun test trova: test e programmi controllano quello che il codice fa, chi revisiona controlla anche quello che **non dovrebbe** fare.

@nyx: Accanto agli occhi umani lavorano i controlli automatici:
- **SAST** (analisi statica): legge il codice senza eseguirlo e segnala schemi pericolosi, come le query costruite a mano
- **DAST** (analisi dinamica): attacca l'applicazione in esecuzione, dall'esterno, come farebbe un attaccante
- **SCA**: i componenti di terze parti, come hai fatto con l'SBOM
- **secret scanning**: i segreti, come hai fatto all'inizio

@nyx: E prima ancora di scrivere codice, si fa il **threat modeling**: si disegna l'applicazione e ci si chiede "cosa può andare storto qui?". Uno schema molto usato è **STRIDE**: falsificazione d'identità, manomissione, ripudio, fuga di informazioni, negazione del servizio, elevazione di privilegi.

?? In un file di differenze (*diff*), le righe che iniziano con \`-\` vengono tolte e quelle con \`+\` aggiunte. Quelle con uno spazio restano uguali.`,
        },
        {
          kind: 'task',
          title: 'La query cambiata',
          body: `Leggi la modifica da approvare:

\`\`\`
cat cantiere/modifica.diff
\`\`\`

Guarda la funzione \`cerca_prenotazioni\`: la riga tolta usava un segnaposto \`?\`, quella aggiunta incolla il nome dentro la query. Quale vulnerabilità introduce? Invia il nome.`,
          objective: 'Riconosci la vulnerabilità introdotta nella ricerca per nome.',
          hints: ['cat cantiere/modifica.diff', 'Il testo dell\'utente diventa parte della query SQL: flag sql injection'],
          answer: ['sql injection', 'sqli', 'sql-injection', 'injection'],
          success: `**SQL injection**. La versione vecchia era corretta: il segnaposto \`?\` tiene separati il comando e il dato. La nuova incolla il nome dentro la query: un "nome" come \`' OR '1'='1\` restituisce le prenotazioni di tutti.

È un passo **indietro**: in revisione si guarda sempre anche cosa viene tolto.`,
        },
        {
          kind: 'task',
          title: 'La pagina di debug',
          body: `La seconda parte aggiunge una funzione \`debug\`. Cerca la riga pericolosa:

\`\`\`
grep -n eval cantiere/modifica.diff
\`\`\`

\`eval\` esegue come codice Python il testo che riceve. Quale **parametro** della richiesta viene eseguito? Invia il nome.`,
          objective: 'Trova il parametro della richiesta passato a eval.',
          hints: ['grep -n eval cantiere/modifica.diff', 'richiesta.param("cmd"): flag cmd'],
          answer: ['cmd'],
          success: `**cmd**: con \`?debug=1&cmd=...\` chiunque esegue codice sul server della clinica. È una **porta sul retro** messa per comodità, che con ogni probabilità finirebbe in produzione.

Le funzioni di debug non si pubblicano. Se servono, stanno solo nell'ambiente di sviluppo, e mai con \`eval\` su dati che arrivano da fuori.`,
        },
        {
          kind: 'task',
          title: 'Il commento alla revisione',
          body: `Ora scrivi il tuo commento per l'autrice, con \`nano cantiere/revisione.txt\`. Una buona revisione dice **cosa** non va, **perché** è un rischio e **come** correggerlo, senza attaccare la persona.

Deve citare almeno la **SQL injection** (la parola \`sql\`) e la funzione con **eval** (la parola \`eval\`). Per esempio:

\`\`\`
Richiesta di merge #212: da correggere prima del merge.
1. cerca_prenotazioni: la query incolla il nome (SQL injection).
   Tornare al segnaposto ? con il parametro separato.
2. debug: eval sul parametro cmd esegue codice arbitrario.
   Togliere la funzione dalla versione di produzione.
\`\`\``,
          objective: 'Scrivi cantiere/revisione.txt citando la SQL injection e eval.',
          hints: ['nano cantiere/revisione.txt', 'Scrivi due punti: la query con SQL injection e la funzione con eval. Poi salva.'],
          check: (ev, sh) => {
            if (ev.type !== 'saved' || !ev.path.endsWith('cantiere/revisione.txt')) return false;
            const n = sh.fs.get(ev.path);
            return !!n && n.type === 'file' && /sql/i.test(n.content) && /eval/i.test(n.content);
          },
          success: `Una revisione chiara: due problemi, perché sono gravi, come si correggono. La modifica torna all'autrice, non entra nel codice principale.

La regola che nessuno discute: **la sicurezza costa meno qui** che dopo il rilascio. Una riga corretta in revisione vale un incidente evitato.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Quale controllo automatico avrebbe probabilmente segnalato la query costruita incollando il testo?',
          options: ['L\'analisi statica del codice (SAST)', 'Il controllo delle licenze', 'Il backup giornaliero', 'Il firewall della clinica'],
          correct: 0,
          explain: `Il SAST legge il codice e riconosce schemi pericolosi come la concatenazione di testo dell'utente in una query, o \`eval\` su dati esterni. Non sostituisce la revisione umana, la affianca.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Nel threat modeling con STRIDE, "un utente cambia il numero nella pagina e vede le prenotazioni degli altri" è soprattutto...',
          options: ['Negazione del servizio', 'Fuga di informazioni', 'Ripudio', 'Falsificazione d\'identità'],
          correct: 1,
          explain: `Dati riservati finiscono a chi non dovrebbe vederli: è la "I" di STRIDE (Information disclosure). Lo stesso caso è anche un IDOR, dal punto di vista della vulnerabilità.`,
        },
      ],
      recap: [
        ['revisione del codice', 'cosa non va, perché, come correggere: prima del merge'],
        ['SAST / DAST', 'analisi del codice fermo / dell\'applicazione in esecuzione'],
        ['threat modeling, STRIDE', 'chiedersi cosa può andare storto prima di scrivere'],
        ['diff', 'righe con - tolte, con + aggiunte'],
        ['eval', 'esegue un testo come codice: mai su dati esterni'],
      ],
    },
  ],
};
