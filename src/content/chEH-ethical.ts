// Capitolo EH · Ethical hacking. Arriva dopo l'hardening e prima del pentest guidato:
// è la cornice di tutto il lavoro "offensivo" del corso. Cos'è un hacker etico, da dove
// viene la parola, chi sono stati gli eroi veri della rete; il codice e le leggi; cosa si fa
// quando si trova una falla (bug bounty, divulgazione coordinata, security.txt, il report);
// e da dove si comincia a praticare, legalmente, con una piccola CTF nel deck.
// Trama: una notte sul tetto dello Scantinato, Nyx racconta il suo mestiere.

import type { Shell } from '../engine/shell';
import type { Chapter } from '../game/types';

const V = 26;

const fileHas = (sh: Shell, rel: string, re: RegExp) => {
  const f = sh.fs.get(`${sh.home}/${rel}`);
  return !!f && f.type === 'file' && re.test(f.content);
};

/** I file del capitolo, nella cartella hacking/ della home. */
export function addHackingFiles(sh: Shell): void {
  const mine = { owner: sh.user, group: sh.user };
  const w = (rel: string, lines: string[]) => sh.localFs.writeFile(`${sh.home}/hacking/${rel}`, lines.join('\n') + '\n', mine);
  w('cappelli.txt', [
    'Quattro persone, quattro storie vere di Night City (nomi cambiati).',
    '',
    'A. Ivy trova una falla nel sito della sua banca. Scarica i dati di 200 clienti "per dimostrare quanto è grave", poi scrive alla banca: 5000 eddies e le racconta tutto.',
    '',
    'B. Dex ha un contratto firmato con una clinica. Nell\'orario concordato prova gli accessi al server di prova indicato nel perimetro, si ferma alla prima prova riuscita e scrive il report per il cliente.',
    '',
    'C. Kim, mentre compra un regalo, nota che cambiando un numero nell\'indirizzo vede l\'ordine di un altro cliente. Chiude la pagina e scrive in privato al negozio, senza chiedere niente in cambio.',
    '',
    'D. Rax scansiona di notte i server di un\'azienda senza permesso, trova un servizio vulnerabile e pubblica tutto su un forum "così sono costretti a sistemarlo".',
  ]);
  w('richieste.txt', [
    'Quattro richieste arrivate a Rook questa settimana.',
    '',
    '1. "Sono il cugino del titolare del Lucky Bar. Mi ha detto a voce che puoi provare il loro wifi, tanto lui non ci capisce niente."',
    '',
    '2. "Mi controlli il telefono della mia ex? Ho il suo numero e so la sua data di nascita, dovrebbe bastare."',
    '',
    '3. "Sono la direttrice IT di Militech Spedizioni. In allegato l\'autorizzazione firmata dall\'amministratore delegato, il perimetro (10.40.0.10 e 10.40.0.11), gli orari (lun-ven 20-23), le tecniche escluse e il numero da chiamare in caso di problemi."',
    '',
    '4. "Il sito del nostro concorrente è pieno di buchi, si vede. Trovaceli e ti paghiamo il doppio. Nessuno saprà che siamo stati noi."',
  ]);
  w('programma-kiroshi.txt', [
    '=== KIROSHI OTTICHE · PROGRAMMA DI BUG BOUNTY ===',
    '',
    'NEL PERIMETRO',
    '  www.kiroshi.nc      sito pubblico',
    '  app.kiroshi.nc      area clienti',
    '  api.kiroshi.nc      API dell\'app per telefono',
    '',
    'FUORI DAL PERIMETRO',
    '  status.kiroshi.nc   pagina di stato, gestita da un fornitore esterno',
    '  *.dev.kiroshi.nc    ambienti di sviluppo',
    '  uffici e dipendenti (niente ingegneria sociale, niente accesso fisico)',
    '',
    'VIETATO',
    '  - attacchi che rallentano o fermano i servizi (DoS)',
    '  - più di 5 richieste al secondo con strumenti automatici',
    '  - leggere o modificare dati di altri clienti oltre il minimo per la prova (usate due account vostri)',
    '',
    'COME SEGNALARE',
    '  Attraverso la piattaforma, in italiano o inglese. Risposta entro 5 giorni lavorativi. Non pubblicate nulla prima della correzione.',
    '',
    'PORTO SICURO',
    '  Chi rispetta queste regole agisce con la nostra autorizzazione: non sporgeremo denuncia e lo difenderemo se un terzo lo facesse.',
  ]);
  w('segnalazione.md', [
    '# Segnalazione di vulnerabilità',
    '',
    '## Titolo',
    'Ordini di altri clienti visibili cambiando il numero nell\'indirizzo',
    '',
    '## Gravità',
    'alta',
    '',
    '## Passi per riprodurre',
    '',
    '',
    '## Impatto',
    '',
    '',
    '## Correzione suggerita',
    'Il server controlla che l\'ordine richiesto appartenga all\'utente collegato.',
  ]);
  w('ctf/LEGGIMI.txt', [
    '=== LA PRIMA CTF DI NYX ===',
    '',
    'Tre sfide, tre flag nel formato NC{...}. Usa solo quello che sai già.',
    '',
    '  sfida1/   forensics  il nome di un file può mentire',
    '  sfida2/   crypto     un messaggio che sembra segreto',
    '  sfida3/   log        chi ha bussato più forte?',
    '',
    'Regola della casa: scrivi i comandi che hai usato. Domani ne fai un writeup.',
  ]);
  w('ctf/sfida1/indizio.png', [
    'Se stai leggendo questa riga, hai guardato il contenuto e non il nome.',
    'Flag: NC{n0n_f1d4rt1_d3l_n0m3}',
  ]);
  w('ctf/sfida2/messaggio.txt', ['Q2lhbywgcnVubmVyLiBIYWkgcmljb25vc2NpdXRvIGxhIGNvZGlmaWNhOiBOQ3tiNHMzNjRfM19zMGwwX3VuX3Yzc3QxdDB9Cg==']);
  const log: string[] = [];
  const hit = (ip: string, path: string, code: number, t: number) =>
    log.push(`${ip} - - [01/Dic/2077:23:${String(10 + Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')} +0100] "GET ${path} HTTP/1.1" ${code} ${code === 200 ? 1840 : 196}`);
  const paths = ['/admin', '/.env', '/backup.zip', '/wp-login.php', '/.git/config', '/old/', '/test.php', '/phpmyadmin/', '/config.bak'];
  let t = 0;
  hit('10.40.0.21', '/', 200, t++);
  hit('10.40.0.21', '/prodotti', 200, t++);
  paths.forEach((p, i) => hit('198.51.100.23', p, 404, (t += 1 + (i % 2))));
  hit('203.0.113.9', '/admin', 404, t++);
  hit('203.0.113.9', '/login', 200, t++);
  hit('10.40.0.33', '/', 200, t++);
  hit('203.0.113.9', '/.env', 404, t++);
  hit('10.40.0.21', '/carrello', 200, t++);
  w('ctf/sfida3/access.log', log);
  w('ctf/sfida3/LEGGIMI.txt', ['La flag è l\'indirizzo IP che ha ricevuto più risposte 404, scritto così: NC{IP}']);
}

export const CHEH: Chapter = {
  id: 'chEH',
  code: 'EH',
  title: 'Ethical hacking',
  subtitle: 'Gli eroi della rete: cos\'è l\'hacking etico, le sue regole e come si comincia a praticarlo',
  missions: [
    // ------------------------------------------------------------------ EH.1
    {
      id: 'chEH-m1',
      title: 'I veri eroi della rete',
      tagline: 'Cos\'è l\'ethical hacking, da dove viene la parola "hacker", i cappelli, i ruoli e tre storie vere.',
      xp: 200,
      steps: [
        {
          kind: 'lesson',
          title: 'Sul tetto',
          body: `Mezzanotte, sul tetto dello Scantinato. Sotto, il jukebox suona piano. Nyx guarda le luci di Night City.

@nyx: La prima notte ti ho detto che entro nei computer degli altri, ma solo con un contratto firmato. Non ti ho mai detto come si chiama questo mestiere.

@nyx: Si chiama **ethical hacking**, *hacking etico*: usare le stesse conoscenze, gli stessi strumenti e lo stesso modo di pensare di chi attacca, ma **con il permesso** del proprietario, per **trovare i punti deboli e farli correggere** prima che li trovi un criminale.

@nyx: Hai già fatto ethical hacking senza chiamarlo così: la rete del bar di Mama, il negozio di Judy, il server di laboratorio. Ogni volta: un'autorizzazione, un perimetro, un metodo, un report. Stanotte ti racconto cosa c'è dietro.`,
        },
        {
          kind: 'lesson',
          title: 'Hacker non vuol dire criminale',
          body: `@nyx: La parola **hacker** è nata negli anni Sessanta tra gli studenti del MIT, a Boston. Un *hack* era una soluzione ingegnosa: far fare a una macchina qualcosa che nessuno aveva previsto. Un hacker era una persona **curiosa**, che smonta le cose per capire come funzionano.

Poi i giornali hanno cominciato a usare "hacker" per chiunque entrasse nei computer degli altri, e il significato si è sporcato. Nel mestiere si distingue ancora:
- **hacker**: chi capisce a fondo un sistema e sa trovarne i limiti. Di per sé, né buono né cattivo
- **criminale informatico** (a volte detto *cracker*): chi usa quelle capacità senza permesso, per soldi, per fare danni o per vendetta

La differenza non è la tecnica. Sono le stesse tre domande che ti fai prima di ogni lavoro:
- **ho il permesso** scritto di chi può darlo?
- **resto dentro i limiti** concordati?
- **lo faccio per proteggere**, e consegno tutto ciò che trovo a chi deve correggerlo?

?? Nel capitolo F hai visto i **cappelli**: *white hat* (con autorizzazione), *black hat* (criminale), *grey hat* (senza autorizzazione "a fin di bene"). Ricorda la riga più importante: per la legge, il grey hat **resta senza autorizzazione**.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Quattro persone, quattro cappelli',
          body: `@nyx: Ti ho scritto quattro storie. Leggile e dimmi chi, tra queste persone, sta facendo **ethical hacking**.

\`\`\`
cat hacking/cappelli.txt
\`\`\`

Invia la lettera con \`flag\`.`,
          objective: 'Trova la persona che lavora come ethical hacker.',
          hints: ['Cerca chi ha un permesso scritto, un perimetro e consegna un report.', 'È Dex, con il contratto della clinica: flag B'],
          answer: ['B', 'b', 'dex'],
          solve: ['cat hacking/cappelli.txt', 'flag B'],
          success: `**B**, Dex: contratto firmato, perimetro, orario, una sola prova, report. È il lavoro.

Gli altri:
- **A**, Ivy, è un'**estorsione**: ha copiato dati di persone vere e chiede soldi. Le buone intenzioni dichiarate non cambiano niente
- **C**, Kim, ha fatto la cosa giusta con una scoperta **casuale**: si è fermata e ha segnalato in privato. È divulgazione responsabile, ma non è un incarico, e da lì in poi non deve "provare" altro
- **D**, Rax, è un **grey hat**: ha scansionato senza permesso e ha messo in pericolo l'azienda pubblicando la falla prima della correzione. Per la legge è accesso abusivo, e chi legge quel forum può usarla davvero`,
        },
        {
          kind: 'lesson',
          title: 'Chi sono, oggi',
          body: `@nyx: "Hacker etico" non è un ruolo unico. È una famiglia di mestieri:

- **penetration tester**: prova la sicurezza di sistemi, reti e applicazioni su incarico, e scrive il report. Il capitolo che viene dopo questo
- **red teamer**: simula per settimane un attaccante vero, di nascosto, per mettere alla prova anche chi difende
- **bug bounty hunter**: cerca falle nei programmi pubblici delle aziende, che pagano per ogni problema valido
- **ricercatore di vulnerabilità**: studia un software (un router, un'app, un sistema operativo) per trovarne le falle e farle correggere dal produttore, che le pubblica come CVE
- **application security**: lavora con chi sviluppa, per trovare i problemi nel codice prima che vada in produzione

E tutti, prima o poi, sono passati dalle **CTF**, le gare in cui si cercano flag in sistemi costruiti apposta. Le hai già incontrate la prima notte.

?? Per un hacker etico difesa e attacco sono due facce della stessa medaglia: chi sa come si entra sa anche dove mettere la serratura. Molti dei migliori analisti SOC hanno fatto CTF, e molti pentester hanno lavorato in un SOC.`,
        },
        {
          kind: 'lesson',
          title: 'Tre storie vere',
          body: `@nyx: Mi hai chiesto chi sono gli eroi. Eccone tre, veri, fuori da Night City.

**2008, il DNS.** Il ricercatore **Dan Kaminsky** scopre una falla nel DNS, la rubrica di Internet che conosci dal capitolo 02: un attaccante avrebbe potuto mandare milioni di persone su siti falsi scrivendo l'indirizzo giusto. Invece di pubblicarla, contatta in segreto i produttori di tutto il mondo. Per mesi lavorano insieme, e l'8 luglio 2008 esce una correzione **coordinata**, nello stesso giorno, per quasi tutti i sistemi. Solo dopo, la spiegazione pubblica.

**2017, WannaCry.** Un ransomware si diffonde da solo in centinaia di migliaia di computer, ospedali inglesi compresi. Il ricercatore **Marcus Hutchins**, analizzandolo, nota che il programma controlla un dominio Internet che non esiste. Lo registra per pochi dollari, per studiarlo, e scopre che quel dominio fa da **interruttore**: appena esiste, il malware smette di diffondersi.

La sua storia ha anche un'altra faccia: anni prima, da giovane, aveva scritto programmi malevoli, e nel 2019 si è dichiarato colpevole per quei fatti. La strada etica non è un talento: è una **scelta**, e le scelte sbagliate hanno conseguenze anche per chi poi fa cose straordinarie.

**2021, Log4Shell.** Un ricercatore del team di sicurezza di Alibaba Cloud, **Chen Zhaojun**, trova una falla gravissima in Log4j, una libreria usata da milioni di programmi Java. La segnala **in privato** alla fondazione Apache, che prepara la correzione. Quando la falla diventa pubblica, la correzione esiste già.

@nyx: Nessuno di loro ha "bucato" niente per farsi notare. Hanno trovato, avvisato chi doveva correggere, e aiutato a farlo. Questi sono gli eroi della rete.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa distingue un hacker etico da un criminale informatico?',
          options: ['Il permesso, i limiti e lo scopo', 'Gli strumenti che usa', 'Quanto è bravo tecnicamente', 'Il sistema operativo che usa'],
          correct: 0,
          explain: `Tecniche e strumenti sono gli stessi. Cambiano l'**autorizzazione** scritta, il rispetto del **perimetro** e lo **scopo**: proteggere, consegnando ciò che si trova a chi deve correggerlo.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Da dove viene la parola "hacker"?',
          options: ['Dagli studenti curiosi del MIT', 'Da un gruppo criminale degli anni 90', 'Da un film di fantascienza', 'Da una legge americana sui computer'],
          correct: 0,
          explain: `Negli anni Sessanta, al MIT, un *hack* era una soluzione ingegnosa. Il senso di "criminale" è arrivato dopo, con i giornali.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché Dan Kaminsky non pubblicò subito la falla del DNS nel 2008?',
          options: ['Per dare tempo a tutti di correggerla', 'Perché voleva venderla al migliore offerente', 'Perché non era sicuro che esistesse', 'Perché gli era vietato parlarne per legge'],
          correct: 0,
          explain: `Pubblicarla subito avrebbe dato a tutti i criminali un'arma, senza difese pronte. Coordinare la correzione con i produttori è la **divulgazione coordinata**: la vedrai nella terza missione.`,
        },
      ],
      recap: [
        ['ethical hacking', 'tecniche da attaccante, con permesso, per far correggere'],
        ['hacker', 'in origine: chi capisce a fondo un sistema, per curiosità'],
        ['white / grey / black hat', 'autorizzato / senza permesso "a fin di bene" / criminale'],
        ['ruoli', 'pentester, red teamer, bug hunter, ricercatore, AppSec'],
        ['Kaminsky, Hutchins, Log4Shell', 'trovare, avvisare in privato, aiutare a correggere'],
      ],
    },

    // ------------------------------------------------------------------ EH.2
    {
      id: 'chEH-m2',
      title: 'Il codice',
      tagline: 'Le leggi che ogni hacker etico conosce, le regole che si dà da solo e come si sceglie un incarico.',
      xp: 200,
      steps: [
        {
          kind: 'lesson',
          title: 'La legge non fa sconti',
          body: `@rook: Il romanticismo lo lascio a Nyx. Io ti dico cosa ti porta in tribunale.

@nyx: In Italia i reati informatici stanno nel codice penale. Te li dico in parole semplici: non è una consulenza legale, ma ti basta per capire dove passa il confine.
- **art. 615-ter, accesso abusivo**: entrare, o restare, in un sistema protetto senza il permesso di chi ne è responsabile. Lo conosci dal capitolo F
- **art. 615-quater**: procurarsi o diffondere senza diritto password, codici e altri mezzi per entrare nei sistemi degli altri
- **art. 615-quinquies**: procurarsi, diffondere o installare programmi fatti per danneggiare o bloccare un sistema
- **art. 617-quater**: intercettare comunicazioni informatiche altrui
- **art. 635-bis e seguenti**: danneggiare dati, programmi o sistemi

!! Nessuno di questi reati guarda alle tue intenzioni. "Volevo solo aiutare" non è una difesa. L'unica cosa che trasforma le stesse azioni in un lavoro è l'**autorizzazione** di chi ha il diritto di darla.

?? E il GDPR resta sempre valido: i dati personali che vedi durante un lavoro non sono tuoi. Li vedi solo quanto basta, li proteggi, e alla fine li cancelli.`,
        },
        {
          kind: 'lesson',
          title: 'Le regole che ti dai da solo',
          body: `@nyx: La legge dice cosa non puoi fare. Un hacker etico si dà anche delle regole in più, e le rispetta quando nessuno guarda:

- **permesso prima, sempre**: scritto, firmato da chi ha davvero l'autorità sul sistema. Non da un amico, non da un dipendente qualsiasi, non "a voce"
- **perimetro sacro**: ciò che non è scritto è vietato. Se trovi altro, ti fermi e lo segnali
- **minimo impatto**: dimostri un problema con la prova più piccola possibile. Niente servizi fermati, niente dati copiati "per sicurezza"
- **riservatezza**: ciò che vedi da un cliente non esce da lì. Mai
- **niente tenuto per sé**: tutto ciò che trovi va nel report, anche se ti fa fare brutta figura averlo trovato tardi
- **niente lasciato indietro**: account di prova, file, strumenti installati durante il lavoro si rimuovono, e si scrive che sono stati rimossi
- **onestà sui limiti**: se non hai provato qualcosa, lo scrivi. Un report che sembra completo e non lo è fa più danni di un report che ammette i suoi buchi

@nyx: Sono le stesse cose che hai fatto con Judy e con Kang Tao. Ora hanno un nome: è il **codice** del mestiere.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Le richieste di lavoro',
          body: `@rook: Questa settimana sono arrivate quattro richieste. Una sola si può accettare. Quale?

\`\`\`
cat hacking/richieste.txt
\`\`\`

Invia il numero con \`flag\`.`,
          objective: 'Trova l\'unica richiesta che si può accettare.',
          hints: ['Serve un\'autorizzazione scritta di chi ha l\'autorità sul sistema, con un perimetro chiaro.', 'È quella della direttrice IT, con tutto per iscritto: flag 3'],
          answer: ['3', 'tre'],
          solve: ['cat hacking/richieste.txt', 'flag 3'],
          success: `La **3**: chi chiede ha l'autorità (direttrice IT, con la firma dell'amministratore delegato), c'è un perimetro preciso, gli orari, le esclusioni e un contatto d'emergenza. Prima di cominciare, un'ultima verifica: chiamare l'azienda a un numero preso dal suo sito, per essere sicuri che la richiesta sia vera.

Le altre:
- **1**: un cugino non ha l'autorità, e "a voce" non vale niente in tribunale
- **2**: entrare nel telefono di un'altra persona è un reato, e anche una forma di controllo e di violenza. Si rifiuta, sempre
- **4**: il sito è di qualcun altro. Pagare il doppio non lo rende tuo`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Durante un incarico autorizzato trovi i dati personali di centinaia di clienti. Cosa fai?',
          options: ['Prova minima, segnalo subito, nessuna copia', 'Li copio per allegarli al report', 'Li scarico tutti per stimare il danno', 'Non lo scrivo, per non spaventare il cliente'],
          correct: 0,
          explain: `Si dimostra il problema con il minimo indispensabile, lo si segnala **subito** al referente del contratto e non si conserva nulla. Stimare quanti dati sono esposti è compito del cliente, sui suoi sistemi.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un amico che lavora in un\'azienda ti dice: "fai pure, testa il nostro sito, ti autorizzo io". Basta?',
          options: ['No: serve chi ha l\'autorità, per iscritto', 'Sì, se è un dipendente fisso', 'Sì, se lo scrive in un messaggio sul telefono aziendale', 'Sì, se il test dura poco'],
          correct: 0,
          explain: `L'autorizzazione la dà chi è responsabile del sistema (di solito la direzione o il responsabile IT), per iscritto, con un perimetro. Un dipendente qualsiasi non può autorizzare niente.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'A fine incarico hai lasciato un account di prova sul server del cliente. Cosa prevede il codice?',
          options: ['Toglierlo e scriverlo nel report', 'Lasciarlo per la riverifica futura', 'Cambiargli solo la password', 'Non dire niente, è innocuo'],
          correct: 0,
          explain: `Tutto ciò che hai creato si rimuove, e il report dice cosa è stato creato e quando è stato tolto. Un account dimenticato è una porta in più, aperta da te.`,
        },
      ],
      recap: [
        ['615-ter', 'accesso abusivo a un sistema informatico'],
        ['615-quater / quinquies', 'codici d\'accesso / programmi per danneggiare'],
        ['617-quater, 635-bis', 'intercettazione / danneggiamento'],
        ['il codice', 'permesso, perimetro, minimo impatto, riservatezza, tutto nel report'],
        ['chi autorizza', 'chi ha l\'autorità sul sistema, per iscritto'],
      ],
    },

    // ------------------------------------------------------------------ EH.3
    {
      id: 'chEH-m3',
      title: 'Trovato! E adesso?',
      tagline: 'Divulgazione coordinata, security.txt, programmi di bug bounty, perimetro e una segnalazione scritta bene.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'La divulgazione coordinata',
          body: `@nyx: La parte più difficile di trovare una falla non è trovarla. È cosa fai dopo.

Il metodo che si usa nel mondo si chiama **divulgazione coordinata** (*coordinated vulnerability disclosure*, CVD):
1. **avvisi in privato** chi può correggere: l'azienda, il produttore del software
2. gli dai **il tempo** di preparare la correzione
3. la falla diventa **pubblica** solo quando la correzione è pronta, o quando il tempo concordato è scaduto

Quanto tempo? Una regola famosa è quella di **Project Zero**, il gruppo di ricerca di Google: **90 giorni** per correggere, poi la pubblicazione. Il tempo serve all'azienda; il limite serve alle persone, perché una falla tenuta segreta per anni resta aperta per chiunque la scopra.

E se trovi una falla in un sito, a chi scrivi? Molti siti pubblicano un file apposta, **security.txt** (standard RFC 9116), sempre allo stesso indirizzo:

\`\`\`
https://sito/.well-known/security.txt
\`\`\`

Dentro ci sono il contatto per le segnalazioni, la lingua preferita e il link alle regole.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'A chi lo dico?',
          body: `@nyx: Dopo il tuo audit, Judy ha fatto le cose per bene e ha pubblicato un security.txt sul negozio. Leggilo:

\`\`\`
curl http://negozio.lan/.well-known/security.txt
\`\`\`

Qual è l'indirizzo per segnalare una falla? Invialo con \`flag\`.`,
          objective: 'Trova il contatto per le segnalazioni di sicurezza del negozio.',
          hints: ['Cerca la riga Contact:', 'flag sicurezza@judybd.nc'],
          answer: ['sicurezza@judybd.nc', 'mailto:sicurezza@judybd.nc'],
          solve: ['curl http://negozio.lan/.well-known/security.txt', 'flag sicurezza@judybd.nc'],
          success: `**sicurezza@judybd.nc**. Il file dice anche fino a quando è valido (\`Expires\`), dove sono le regole (\`Policy\`) e in che lingua scrivere. Con un security.txt, chi trova un problema non deve cercare a caso tra le email del sito: sa subito dove scrivere, e l'azienda riceve la segnalazione dalla persona giusta.`,
        },
        {
          kind: 'lesson',
          title: 'Il bug bounty',
          body: `@nyx: Alcune aziende fanno un passo in più: **invitano** chiunque a cercare falle nei loro sistemi, con regole scritte, e **pagano** per ogni problema valido. Si chiamano **programmi di bug bounty** (*bounty* = taglia).

Le piattaforme più note: **HackerOne** e **Bugcrowd** (americane), **Intigriti** (belga) e **YesWeHack** (francese). Ognuna ospita centinaia di programmi.

Ogni programma ha:
- il **perimetro**: quali siti e app si possono provare. Tutto il resto è vietato, anche se appartiene alla stessa azienda
- le **regole**: cosa non si fa (niente DoS, niente ingegneria sociale, limiti alle richieste automatiche, niente dati di altri utenti)
- le **ricompense**: quanto vale una falla, in base alla gravità
- spesso un **porto sicuro** (*safe harbor*): chi rispetta le regole agisce con il permesso dell'azienda, che si impegna a non denunciarlo

!! Le regole del programma **sono** l'autorizzazione. Uscire dal perimetro, anche di un solo sottodominio, vuol dire tornare a essere un accesso abusivo.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Dentro o fuori?',
          body: `@nyx: Kiroshi Ottiche, quelli del server che hai analizzato, ha aperto un programma di bug bounty. Leggilo:

\`\`\`
cat hacking/programma-kiroshi.txt
\`\`\`

Navigando su \`app.kiroshi.nc\` noti un link a \`status.kiroshi.nc\`, che sembra mal configurato. Puoi provarlo? Rispondi \`flag si\` oppure \`flag no\`.`,
          objective: 'Decidi se status.kiroshi.nc è nel perimetro del programma.',
          hints: ['Guarda la sezione FUORI DAL PERIMETRO.', 'La pagina di stato è di un fornitore esterno: flag no'],
          answer: ['no'],
          solve: ['cat hacking/programma-kiroshi.txt', 'flag no'],
          success: `**No.** È scritto: \`status.kiroshi.nc\` è gestito da un fornitore esterno, quindi Kiroshi non può autorizzarti a provarlo. Il nome dell'azienda nell'indirizzo non conta: conta chi ne è responsabile.

Cosa puoi fare: annotarlo e scrivere a Kiroshi che hai notato qualcosa di strano lì, **senza** averlo provato. Saranno loro ad avvisare il fornitore.`,
        },
        {
          kind: 'lesson',
          title: 'Una segnalazione che funziona',
          body: `@nyx: Chi riceve una segnalazione ne legge decine al giorno. La tua deve farsi capire in un minuto, e permettere a chiunque di **ripetere** il problema.

La struttura:
- **titolo**: cosa e dove, in una riga. "Ordini di altri clienti visibili su /ordine.php"
- **gravità**: critica, alta, media, bassa, con il motivo
- **passi per riprodurre**: numerati, precisi, con gli indirizzi e gli account usati. Chi legge deve poter vedere il problema seguendo solo questi passi
- **impatto**: cosa potrebbe fare un attaccante, in parole semplici. Non "è gravissimo", ma "chiunque abbia un account può leggere nome, indirizzo e carta degli altri clienti"
- **correzione suggerita**: concreta

E un tono **gentile e neutro**. Niente minacce, niente richieste di soldi fuori dal programma, niente "il vostro sito fa schifo". Chi ti legge è una persona che sta per passare una brutta giornata: aiutala.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Scrivi la segnalazione',
          body: `@nyx: Mettiamola in pratica sul problema più grave del negozio di Judy, quello degli ordini. Lo schema è già pronto:

\`\`\`
nano hacking/segnalazione.md
\`\`\`

Completa le due sezioni vuote:
- **Passi per riprodurre**: almeno due passi numerati, che parlino dell'**ordine** 1041 (il tuo) e del 1042 (di un'altra cliente)
- **Impatto**: una frase su cosa rischiano i clienti

Poi salva.`,
          objective: 'Completa i passi per riprodurre e l\'impatto nella segnalazione.',
          hints: [
            'Sotto "## Passi per riprodurre" scrivi per esempio: 1. Entro con l\'account di prova e apro ordine.php?id=1041 2. Cambio il numero in 1042',
            'Sotto "## Impatto": Chiunque abbia un account vede nome, indirizzo e carta degli altri clienti.',
          ],
          check: (ev, sh) => ev.type === 'saved' && ev.path.endsWith('hacking/segnalazione.md') && fileHas(sh, 'hacking/segnalazione.md', /##\s*passi[^\n]*\n[\s\S]*1042[\s\S]*##\s*impatto[^\n]*\n\s*[^#\s]/i),
          solve: [
            '@nano hacking/segnalazione.md|# Segnalazione di vulnerabilità\n\n## Titolo\nOrdini di altri clienti visibili cambiando il numero nell\'indirizzo\n\n## Gravità\nalta\n\n## Passi per riprodurre\n1. Entro con l\'account di prova e apro ordine.php?id=1041\n2. Cambio il numero in 1042 e vedo l\'ordine di un\'altra cliente\n\n## Impatto\nChiunque abbia un account vede nome, indirizzo e carta degli altri clienti.\n\n## Correzione suggerita\nIl server controlla che l\'ordine appartenga all\'utente collegato.\n',
          ],
          success: `Una segnalazione così si capisce in un minuto e si ripete in due. Nota cosa **non** c'è: nessun dato della cliente copiato, nessuna prova su cento ordini. Due passi, una frase di impatto, una correzione. È esattamente ciò che chiede un programma di bug bounty, e ciò che un'azienda ricorda quando cerca persone da assumere.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Hai trovato una falla in un sito senza programma di bug bounty. Qual è il primo passo giusto?',
          options: ['Cercare security.txt e scrivere in privato', 'Pubblicarla subito sui social per mettere pressione', 'Provarla a fondo per capire quanto vale', 'Chiedere un compenso prima di spiegarla'],
          correct: 0,
          explain: `Prima si cerca il contatto giusto (security.txt, la pagina sulla sicurezza, il supporto) e si avvisa in privato. Chiedere soldi in cambio dei dettagli, fuori da un programma, assomiglia a un'estorsione.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cosa garantisce il "porto sicuro" (safe harbor) di un programma di bug bounty?',
          options: ['Niente denuncia se rispetti le regole', 'Un compenso per ogni segnalazione', 'Il permesso di provare tutti i sistemi', 'La pubblicazione subito dopo la scoperta'],
          correct: 0,
          explain: `L'azienda si impegna a considerare autorizzato chi rispetta perimetro e regole. Fuori dalle regole, il porto sicuro non vale più.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Quanti giorni dà Project Zero di Google a un produttore prima di pubblicare una falla?',
          options: ['90 giorni', '7 giorni', '1 anno', 'Nessun limite'],
          correct: 0,
          explain: `90 giorni: abbastanza per correggere quasi tutto, non abbastanza per dimenticarsene. È uno dei riferimenti più citati della divulgazione coordinata.`,
        },
      ],
      recap: [
        ['divulgazione coordinata', 'avviso privato, tempo per correggere, poi pubblico'],
        ['security.txt', '/.well-known/security.txt: a chi segnalare'],
        ['bug bounty', 'programma pubblico con perimetro, regole e ricompense'],
        ['safe harbor', 'chi rispetta le regole è autorizzato'],
        ['segnalazione', 'titolo, gravità, passi per riprodurre, impatto, correzione'],
      ],
    },

    // ------------------------------------------------------------------ EH.4
    {
      id: 'chEH-m4',
      title: 'Da dove si comincia',
      tagline: 'Le fondamenta, le CTF, i posti legali dove allenarsi in Italia e nel mondo, e la tua prima CTF nel deck.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'Le fondamenta',
          body: `@luca: Nyx, ma io da dove comincio? Voglio fare quello che fate voi.

@nyx: Dalle fondamenta. Nessuno diventa bravo saltandole, e chi prova a farlo si ferma al primo problema vero. Sono quattro, e le hai già viste tutte in questo deck:

- **Linux e il terminale**: la casa di quasi tutti gli strumenti. Muoversi, leggere file, permessi, processi (capitoli 01, 03, AM)
- **le reti**: indirizzi, porte, DNS, HTTP, cosa passa sul cavo (capitoli 02 e 09)
- **il web**: come funziona un sito, cosa sono richieste, cookie, parametri (capitolo 07)
- **lo scripting**: bash e Python, per automatizzare e per capire il codice altrui (capitoli 05 e PY)

Poi viene il resto: crittografia, Windows e Active Directory, cloud. E soprattutto l'abitudine più importante di tutte: **prendere appunti**. Ogni comando che funziona, ogni errore che hai capito, in un quaderno tuo, ordinato per argomento.

?? Il metodo è più importante degli strumenti. Uno strumento si impara in un pomeriggio; il metodo (guardare, annotare, provare il minimo, verificare) è ciò che ti fa trovare quello che gli altri non vedono.`,
        },
        {
          kind: 'lesson',
          title: 'Le CTF',
          body: `@nyx: Il modo migliore per allenarsi è giocare. Le **CTF** (*Capture The Flag*) sono gare in cui si cercano flag nascoste in sistemi costruiti apposta per essere attaccati. Sono **legali** per definizione: chi le organizza ti dà il permesso.

Due formati:
- **jeopardy**: un tabellone di sfide divise per categoria, ognuna con il suo punteggio. Il formato più comune, adatto a chi comincia
- **attack-defense**: ogni squadra ha i suoi server, deve proteggerli e intanto attaccare quelli degli altri. Più difficile, molto realistico

Le categorie che troverai:
- **web**: siti con falle da trovare
- **crypto**: messaggi cifrati o codificati male
- **forensics**: file, catture di rete, immagini di dischi da analizzare
- **reversing**: capire cosa fa un programma leggendolo
- **pwn**: sfruttare errori di programmazione nei programmi (la più tecnica)
- **OSINT**: trovare informazioni da fonti aperte
- **misc**: un po' di tutto

Dopo ogni sfida si scrive un **writeup**: il racconto di come l'hai risolta, comando per comando. Serve a te per ricordare, e agli altri per imparare. Un blog di writeup è il miglior curriculum che esista.`,
        },
        {
          kind: 'lesson',
          title: 'Dove allenarsi, legalmente',
          body: `@nyx: Ecco dove puoi praticare senza chiedere permesso a nessuno, perché il permesso c'è già.

**Per cominciare**
- **OverTheWire**, gioco *Bandit*: Linux da zero, un livello alla volta. Gratuito
- **picoCTF**: CTF per principianti della Carnegie Mellon University, sempre aperta. Gratuita
- **TryHackMe**: stanze guidate, con spiegazioni passo per passo

**Per crescere**
- **HackTheBox**: macchine vulnerabili da attaccare, dalla più facile alle più difficili
- **PortSwigger Web Security Academy**: il riferimento per il web, gratuito
- **VulnHub**: macchine da scaricare e attaccare nel tuo laboratorio (capitolo 13)

**In Italia**
- **OliCyber.IT**: le Olimpiadi Italiane di Cybersicurezza, per chi va alle superiori
- **CyberChallenge.IT**: un programma di formazione gratuito per giovani tra i 16 e i 24 anni, con lezioni e gare in università di tutta Italia
- i migliori entrano in **TeamItaly**, la squadra nazionale che partecipa alla European Cybersecurity Challenge
- le comunità e le squadre di CTF delle università: cercale, si entra anche da principianti

?? Le certificazioni arrivano dopo. Le più note per chi comincia sono pratiche: **eJPT**, poi **PNPT** o **OSCP**. Negli annunci trovi spesso anche **CEH** (*Certified Ethical Hacker*): è molto conosciuta dalle risorse umane, ma chi lavora sul campo la considera più teorica.

!! Una regola sola, sempre: si attacca solo ciò che è tuo, ciò che è costruito per essere attaccato, o ciò per cui hai un'autorizzazione scritta. Tutto il resto, anche "solo per provare", è un reato.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La prima CTF di Nyx · forensics',
          body: `@nyx: Adesso giochi. Ti ho preparato una piccola CTF nella cartella \`hacking/ctf\`: tre sfide, tre flag. Comincia dalle istruzioni:

\`\`\`
cat hacking/ctf/LEGGIMI.txt
\`\`\`

Prima sfida: nella cartella \`hacking/ctf/sfida1\` c'è un'"immagine". Ricordi come si scopre cos'è davvero un file? Trova la flag e inviala.`,
          objective: 'Scopri cos\'è davvero il file della sfida 1 e trova la flag.',
          hints: ['Il comando file guarda il contenuto, non il nome: file hacking/ctf/sfida1/indizio.png', 'È testo: cat hacking/ctf/sfida1/indizio.png, poi flag NC{n0n_f1d4rt1_d3l_n0m3}'],
          answer: ['NC{n0n_f1d4rt1_d3l_n0m3}'],
          solve: ['cat hacking/ctf/LEGGIMI.txt', 'file hacking/ctf/sfida1/indizio.png', 'cat hacking/ctf/sfida1/indizio.png', 'flag NC{n0n_f1d4rt1_d3l_n0m3}'],
          success: `Prima flag! \`file\` ha detto "ASCII text": un'immagine vera avrebbe avuto la firma PNG. È la lezione del capitolo forense, in versione gara: il nome lo sceglie chi crea il file, il contenuto no.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La prima CTF di Nyx · crypto',
          body: `@nyx: Seconda sfida, in \`hacking/ctf/sfida2\`. Un messaggio che sembra segreto. Guardalo bene: lettere, numeri, un \`=\` in fondo... Trova la flag.`,
          objective: 'Decodifica il messaggio della sfida 2 e trova la flag.',
          hints: ['È Base64, come il file "cifrato" di Luca nel capitolo 06.', 'base64 -d hacking/ctf/sfida2/messaggio.txt'],
          answer: ['NC{b4s364_3_s0l0_un_v3st1t0}'],
          solve: ['base64 -d hacking/ctf/sfida2/messaggio.txt', 'flag NC{b4s364_3_s0l0_un_v3st1t0}'],
          success: `Seconda flag. Nelle categorie crypto delle CTF per principianti la prima cosa da fare è sempre riconoscere il formato: Base64, esadecimale, ROT13. Strumenti come **CyberChef** provano decine di trasformazioni in un clic.

@luca: Base64... non me lo farete dimenticare mai, vero?`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La prima CTF di Nyx · log',
          body: `@nyx: Ultima sfida, in \`hacking/ctf/sfida3\`. Leggi il LEGGIMI della sfida, poi usa la catena dell'analista sul log: chi ha ricevuto più risposte 404?

Invia la flag nel formato che chiede la sfida.`,
          objective: 'Trova l\'IP con più risposte 404 nel log della sfida 3.',
          hints: ['grep " 404 " hacking/ctf/sfida3/access.log | cut -d " " -f 1 | sort | uniq -c', 'flag NC{198.51.100.23}'],
          answer: ['NC{198.51.100.23}', '198.51.100.23'],
          solve: ['cat hacking/ctf/sfida3/LEGGIMI.txt', 'grep " 404 " hacking/ctf/sfida3/access.log | cut -d " " -f 1 | sort | uniq -c', 'flag NC{198.51.100.23}'],
          success: `Terza flag: **198.51.100.23**, nove percorsi inesistenti uno dopo l'altro. Uno scanner, come quello del jukebox.

@nyx: Tre categorie, tre flag, solo con quello che sapevi già. Questo è il segreto delle CTF: non serve conoscere trucchi magici, serve guardare con metodo. Domani scrivi il writeup: sfida, ragionamento, comandi, flag.`,
        },
        {
          kind: 'lesson',
          title: 'L\'alba',
          body: `Il cielo sopra Night City diventa viola. Luca ha riempito tre pagine di appunti.

@nyx: Ti ho detto che gli hacker etici sono gli eroi della rete. Non perché sono più bravi degli altri. Perché, con le stesse capacità, scelgono ogni giorno di usarle per **proteggere** chi non sa difendersi: un bar, una clinica, un negozio di braindance.

@rook: E perché a fine mese qualcuno li paga per farlo. Domani c'è Kang Tao: il primo pentest tutto tuo. Fammi vedere che hai capito.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'In una CTF di tipo jeopardy, come sono organizzate le sfide?',
          options: ['Tabellone per categorie, ognuna con un punteggio', 'Ogni squadra difende i suoi server', 'Una sola lunga sfida da risolvere rigorosamente in ordine', 'Domande a risposta multipla sulla teoria'],
          correct: 0,
          explain: `Jeopardy: un tabellone di sfide indipendenti (web, crypto, forensics...). Attack-defense: ogni squadra protegge i suoi server e attacca quelli degli altri.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cos\'è un writeup?',
          options: ['Il racconto di come hai risolto una sfida', 'La lista delle flag trovate', 'Il regolamento di una gara', 'Un programma che risolve le sfide da solo, in automatico'],
          correct: 0,
          explain: `Sfida, ragionamento, comandi, risultato. Serve a fissare quello che hai imparato e, pubblicato, mostra a chi assume come lavori.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Hai 19 anni e vuoi allenarti in Italia con lezioni e gare gratuite. Cosa cerchi?',
          options: ['CyberChallenge.IT', 'Un programma di bug bounty', 'Un server di un\'azienda vicina', 'Una certificazione a pagamento'],
          correct: 0,
          explain: `CyberChallenge.IT è il programma gratuito per chi ha tra 16 e 24 anni, con lezioni e gare in università di tutta Italia. Per chi va alle superiori ci sono anche le OliCyber.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Qual è il primo passo per chi vuole iniziare a praticare l\'ethical hacking?',
          options: ['Fondamenta: Linux, reti, web, scripting', 'Comprare gli strumenti più costosi', 'Provare sui siti di aziende vere', 'Imparare a memoria gli exploit più famosi degli ultimi anni'],
          correct: 0,
          explain: `Senza fondamenta gli strumenti non servono: non sai cosa stai guardando. Poi si pratica su piattaforme e laboratori legali, prendendo appunti.`,
        },
      ],
      recap: [
        ['fondamenta', 'Linux, reti, web, scripting, e prendere appunti'],
        ['CTF jeopardy / attack-defense', 'tabellone per categorie / difendi e attacca'],
        ['categorie', 'web, crypto, forensics, reversing, pwn, OSINT, misc'],
        ['dove allenarsi', 'OverTheWire, picoCTF, TryHackMe, HackTheBox, PortSwigger'],
        ['in Italia', 'OliCyber.IT, CyberChallenge.IT, TeamItaly'],
        ['writeup', 'il racconto di come hai risolto: il tuo portfolio'],
      ],
    },
  ],
};
