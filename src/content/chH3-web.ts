// Campagna ETHICAL HACKING · capitolo H3 · Il web dall'altra parte.
// Il sito del portale MedNet di laboratorio, visto da chi lo mette alla prova: URL, richieste
// e risposte HTTP, codici di stato, intestazioni, commenti, robots.txt, una cartella di
// esportazione lasciata aperta, cookie e sessioni prevedibili, l'idea del proxy (Burp, ZAP).
// La scoperta: di default il portale esporta ogni notte le prenotazioni in una cartella
// pubblica, e le sessioni sono numeri in fila.

import type { Shell } from '../engine/shell';
import type { Chapter } from '../game/types';

const V = 29;

/** I file del capitolo nella cartella laboratorio/. */
export function addWebLabFiles(sh: Shell): void {
  const mine = { owner: sh.user, group: sh.user };
  const w = (rel: string, lines: string[]) => sh.localFs.writeFile(`${sh.home}/laboratorio/${rel}`, lines.join('\n') + '\n', mine);
  w('sessioni.txt', [
    'Portale di laboratorio · cookie di sessione assegnati a quattro accessi di prova',
    '(account demo creati da Juno, uno dopo l\'altro)',
    '',
    '09:00:01  demo1  Set-Cookie: MEDNETSESS=1001; path=/',
    '09:00:07  demo2  Set-Cookie: MEDNETSESS=1002; path=/',
    '09:00:15  demo3  Set-Cookie: MEDNETSESS=1003; path=/',
    '09:00:22  demo4  Set-Cookie: MEDNETSESS=1004; path=/',
  ]);
  w('intercettata.txt', [
    'Richiesta intercettata con il proxy (Burp) tra il browser e il portale di laboratorio',
    '',
    'GET /referto.php?paziente=1001&formato=pdf HTTP/1.1',
    'Host: portale.lab',
    'Cookie: MEDNETSESS=1001',
    'User-Agent: Mozilla/5.0',
    '',
    '--- risposta ---',
    'HTTP/1.1 200 OK',
    'Content-Type: application/pdf',
    '(referto del Paziente Demo 1)',
  ]);
}

export const CHH3: Chapter = {
  id: 'chH3',
  code: 'H3',
  title: 'Il web dall\'altra parte',
  subtitle: 'Come parla un sito, visto da chi lo mette alla prova: il portale MedNet di laboratorio',
  skipIf: ['ch07'],
  missions: [
    // ------------------------------------------------------------------ H3.1
    {
      id: 'chH3-m1',
      title: 'Come parla un sito',
      tagline: 'URL, richieste e risposte HTTP, metodi, codici di stato e intestazioni.',
      xp: 200,
      steps: [
        {
          kind: 'lesson',
          title: 'Domanda e risposta',
          body: `@juno: Il portale MedNet ha un sito: le persone prenotano le visite dal telefono. È la parte che vede tutta la città, quindi è la parte da guardare meglio.

@juno: Un sito parla con il protocollo **HTTP**, a domanda e risposta. Il browser manda una **richiesta**, il server manda una **risposta**. Tutto qui. Ma dentro quella domanda e quella risposta c'è un mondo.

Un indirizzo web, l'**URL**, ha più parti:

\`\`\`
http://portale.lab/referto.php?paziente=1001
└┬─┘   └────┬────┘└────┬─────┘└─────┬──────┘
 │          │          │            └ parametri: dati scelti da chi chiede
 │          │          └ percorso della risorsa
 │          └ nome del server (tradotto dal DNS)
 └ protocollo (http, o https se cifrato)
\`\`\`

I **parametri** dopo il \`?\` sono nella forma \`nome=valore\`, separati da \`&\`. Sono il punto più interessante per chi mette alla prova un sito, perché li **sceglie chi fa la richiesta**, non il server.

I **metodi** più comuni: \`GET\` (chiedere una pagina) e \`POST\` (inviare dati, come un modulo).

I **codici di stato** della risposta si riconoscono dalla prima cifra:
- **2xx** tutto bene: \`200 OK\`
- **3xx** vai altrove: \`301\`, \`302\`
- **4xx** errore di chi chiede: \`401\` serve il login, \`403\` vietato, \`404\` non esiste
- **5xx** errore del server: \`500\` il programma è andato in crash`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La pagina, senza vestiti',
          body: `\`curl\` è un browser senza grafica: fa la richiesta e mostra la risposta così com'è, il codice **HTML** che il browser trasforma in pagina.

\`\`\`
curl http://portale.lab/
\`\`\`

Nell'HTML c'è un **commento** (\`<!-- ... -->\`): il browser non lo mostra, ma è lì per chiunque guardi. Quale numero di **build** del portale rivela? Invialo con \`flag\`.`,
          objective: 'Trova il numero di build nel commento HTML della pagina.',
          hints: ['curl http://portale.lab/', 'Il commento dice "build 2039.06": flag 2039.06'],
          answer: ['2039.06', 'build 2039.06'],
          solve: ['curl http://portale.lab/', 'flag 2039.06'],
          success: `**2039.06**: la versione esatta del programma, scritta in un commento per i tecnici e consegnata a chiunque apra la pagina. Con versione e build, chi cerca falle sa esattamente quali provare.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Una pagina che non c\'è',
          body: `Chiedi una pagina che non esiste e guarda solo le intestazioni della risposta:

\`\`\`
curl -I http://portale.lab/pannello/
\`\`\`

Quale **codice di stato** risponde il server? Invia il numero.`,
          objective: 'Trova il codice di stato per una pagina inesistente.',
          hints: ['curl -I http://portale.lab/pannello/', 'flag 404'],
          answer: ['404'],
          solve: ['curl -I http://portale.lab/pannello/', 'flag 404'],
          success: `**404**: non esiste. Sembra un dettaglio, ma la differenza tra \`404\` (non c'è) e \`403\` (c'è, ma è vietato) dice a chi bussa se una porta esiste. Gli scanner provano centinaia di percorsi e tengono quelli che non rispondono 404.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Nell\'URL `http://portale.lab/referto.php?paziente=1001` quale parte sceglie chi fa la richiesta?',
          options: ['paziente=1001', 'http://portale.lab', 'portale.lab/referto.php', 'referto.php'],
          correct: 0,
          explain: `I parametri dopo il \`?\` li scrive chi chiede: per questo sono il primo posto in cui mettere alla prova un sito.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un server risponde `403` a `/admin/`. Cosa ti dice?',
          options: ['La pagina esiste, ma è vietata', 'Che la pagina non esiste proprio', 'Che il programma del server è in crash', 'Che bisogna riprovare tra qualche minuto'],
          correct: 0,
          explain: `403 = vietato: la risorsa c'è. 404 = non c'è. 500 = errore del server.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Che differenza c\'è tra GET e POST?',
          options: ['GET chiede una pagina, POST invia dati', 'GET è cifrato, POST no', 'POST è più veloce di GET', 'Nessuna: sono due nomi dello stesso metodo'],
          correct: 0,
          explain: `GET chiede, POST invia (un modulo, un caricamento). I dati di un GET finiscono nell'URL, e quindi nei registri: mai password in un GET.`,
        },
      ],
      recap: [
        ['HTTP', 'domanda (richiesta) e risposta'],
        ['URL', 'protocollo, server, percorso, parametri'],
        ['parametri', 'nome=valore dopo il ?, scelti da chi chiede'],
        ['GET / POST', 'chiedere / inviare dati'],
        ['200 / 403 / 404 / 500', 'ok / vietato / non esiste / errore del server'],
        ['commento HTML', 'invisibile nel browser, visibile a chiunque legga il codice'],
      ],
    },

    // ------------------------------------------------------------------ H3.2
    {
      id: 'chH3-m2',
      title: 'Quello che il sito racconta',
      tagline: 'robots.txt, cartelle con l\'elenco dei file e un\'esportazione notturna lasciata aperta di default.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'Nascondere non è proteggere',
          body: `@vex: Ogni sito ha cose che preferirebbe non mostrare. Il modo sbagliato di proteggerle è **nasconderle**: un percorso che "nessuno conosce", un commento, un file con il punto davanti. Si chiama *security through obscurity*, sicurezza tramite segretezza, e da sola non funziona mai: prima o poi qualcuno trova la cosa nascosta.

Due posti da guardare sempre:
- \`/robots.txt\`: un file pubblico che dice ai motori di ricerca quali pagine **non** indicizzare. Così facendo, le elenca a chiunque lo legga
- le cartelle con l'**elenco dei file** (*directory listing*): se il server è configurato male, aprendo una cartella mostra tutto quello che contiene, come un \`ls\` per chiunque`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il cartello "non guardate qui"',
          body: `Leggi il robots.txt del portale:

\`\`\`
curl http://portale.lab/robots.txt
\`\`\`

Oltre a \`/supporto/\`, quale altra cartella chiede di non indicizzare? Invia il percorso con \`flag\`.`,
          objective: 'Trova la seconda cartella elencata in robots.txt.',
          hints: ['curl http://portale.lab/robots.txt', 'flag /export/'],
          answer: ['/export/', '/export', 'export'],
          solve: ['curl http://portale.lab/robots.txt', 'flag /export/'],
          success: `**/export/**: una cartella di esportazione, segnalata proprio dal file che voleva nasconderla.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'La cartella aperta',
          body: `Aprila:

\`\`\`
curl http://portale.lab/export/
\`\`\`

Il server mostra l'elenco dei file. Leggi \`LEGGIMI.txt\` della cartella con \`curl\`, poi rispondi: come si chiama il file con le **prenotazioni**? Invia il nome con \`flag\`.`,
          objective: 'Trova il file delle prenotazioni nella cartella /export/.',
          hints: ['curl http://portale.lab/export/ e poi curl http://portale.lab/export/LEGGIMI.txt', 'flag prenotazioni-demo.csv'],
          answer: ['prenotazioni-demo.csv'],
          solve: ['curl http://portale.lab/export/', 'curl http://portale.lab/export/LEGGIMI.txt', 'flag prenotazioni-demo.csv'],
          success: `**prenotazioni-demo.csv**. Nel nostro portale contiene solo pazienti di prova. Ma il LEGGIMI dice: *"esportazione notturna automatica delle prenotazioni, impostazione predefinita MedNet: attiva"*.

@vex: Quindi su ogni portale MedNet installato in città, ogni notte, le prenotazioni vere (nome, reparto, telefono) finiscono in una cartella che risponde a chiunque.

@sato: E noi non andremo a verificarlo sui portali delle cliniche: non sono nostri. Lo abbiamo dimostrato sul nostro, con l'impostazione di fabbrica. Basta così, e basta per costringere MedNet a correggere.

!! È la differenza tra un ricercatore e un ladro di dati: il ricercatore dimostra il problema sul suo laboratorio e lo fa correggere; non va a scaricare le prenotazioni vere "per vedere se è vero".`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché robots.txt non protegge niente?',
          options: ['È pubblico: elenca a tutti cosa nascondere', 'Perché i motori di ricerca lo ignorano', 'Perché si può modificare da fuori', 'Perché vale solo per le immagini'],
          correct: 0,
          explain: `È un'indicazione pubblica per i motori di ricerca. Chi lo legge trova proprio i percorsi "da nascondere".`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Su `/export/` il portale MedNet risponde con l\'elenco dei file. Cosa vuol dire avere il directory listing attivo?',
          options: ['Il server mostra i file di una cartella', 'Un elenco dei siti di un server', 'L\'indice di ricerca di Google', 'Un tipo di firewall per il web'],
          correct: 0,
          explain: `Una configurazione sbagliata che rivela file che nessuno doveva vedere. Si spegne nella configurazione del server.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Hai dimostrato la falla dell\'esportazione sul portale di laboratorio. Ora cosa fai?',
          options: ['La documento e la faccio correggere', 'La verifico sui portali delle cliniche', 'Scarico i file veri come prova', 'La vendo al miglior offerente'],
          correct: 0,
          explain: `La prova sul proprio laboratorio basta. Andare sui sistemi altrui, o scaricare dati veri, trasforma chi indaga in chi viola.`,
        },
      ],
      recap: [
        ['security through obscurity', 'nascondere non è proteggere'],
        ['robots.txt', 'pubblico: elenca proprio ciò che vuole nascondere'],
        ['directory listing', 'una cartella che mostra a tutti i suoi file'],
        ['impostazione predefinita', 'ciò che il produttore sceglie per tutti i clienti'],
      ],
    },

    // ------------------------------------------------------------------ H3.3
    {
      id: 'chH3-m3',
      title: 'Biscotti e sessioni',
      tagline: 'Cookie, sessioni, i flag che li proteggono e una sessione che si indovina contando.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'Come fa un sito a ricordarsi di te',
          body: `@juno: HTTP non ha memoria: ogni richiesta è nuova, come se il server non ti avesse mai visto. Allora come fa a ricordarsi che hai fatto il login?

Con un **cookie**: un piccolo testo che il server ti consegna (intestazione \`Set-Cookie\`) e che il browser rimanda in **ogni** richiesta successiva. Di solito contiene un **identificativo di sessione**: un codice che per il server vuol dire "questa è la stessa persona, ha già fatto il login".

Per questo il cookie di sessione vale quanto la password: chi lo ha entra al posto tuo, senza conoscerla. Si chiama *session hijacking*, furto di sessione.

Un buon identificativo di sessione è:
- **lungo e casuale**: impossibile da indovinare
- protetto da tre **flag** nell'intestazione \`Set-Cookie\`:
  - \`Secure\`: viaggia solo su HTTPS, mai in chiaro
  - \`HttpOnly\`: gli script della pagina non possono leggerlo
  - \`SameSite\`: non viene mandato nelle richieste che partono da altri siti`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il biscotto del portale',
          body: `Guarda le intestazioni della pagina principale del portale:

\`\`\`
curl -I http://portale.lab/
\`\`\`

Come si chiama il cookie che il portale assegna? Invia il nome (la parte prima dell'uguale).`,
          objective: 'Trova il nome del cookie di sessione del portale.',
          hints: ['curl -I http://portale.lab/, riga Set-Cookie', 'flag MEDNETSESS'],
          answer: ['MEDNETSESS', 'mednetsess'],
          solve: ['curl -I http://portale.lab/', 'flag MEDNETSESS'],
          success: `**MEDNETSESS**. Guarda la riga intera: \`Set-Cookie: MEDNETSESS=a91f3c; path=/\`. Mancano \`Secure\`, \`HttpOnly\` e \`SameSite\`: il cookie può viaggiare in chiaro ed essere letto da uno script. E il sito è in HTTP, non HTTPS.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Contare fino a mille',
          body: `@juno: Ho creato quattro account di prova sul portale di laboratorio, uno dopo l'altro, e ho annotato i cookie di sessione che il portale ha dato a ciascuno:

\`\`\`
cat laboratorio/sessioni.txt
\`\`\`

Se adesso facessi un quinto accesso, quale valore di \`MEDNETSESS\` riceverei? Invialo con \`flag\`.`,
          objective: 'Prevedi il prossimo identificativo di sessione del portale.',
          hints: ['cat laboratorio/sessioni.txt', '1001, 1002, 1003, 1004...: flag 1005'],
          answer: ['1005', 'mednetsess=1005'],
          solve: ['cat laboratorio/sessioni.txt', 'flag 1005'],
          success: `**1005**. Le sessioni sono **numeri in fila**. Chiunque abbia un account (o nemmeno quello) può provare i numeri vicini al suo e ritrovarsi nella sessione di un altro, magari di un medico, senza conoscerne la password.

@vex: Un identificativo di sessione deve essere lungo e casuale, come \`9f2c71e0b4d8...\`: uno che non si indovina nemmeno provando per mille anni. MedNet ha usato un contatore.

!! Provare le sessioni degli altri, anche "solo per vedere", su un sito che non è tuo, è un accesso abusivo. Nel laboratorio basta questo: due righe che mostrano lo schema.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un attaccante ruba il cookie di sessione di un medico collegato. Cosa può fare?',
          options: ['Usare il portale come quel medico', 'Leggere la password del medico', 'Niente, senza la password', 'Solo vedere la pagina iniziale'],
          correct: 0,
          explain: `Il cookie di sessione dice al server "è già autenticato": chi lo ha entra senza password.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'A cosa serve il flag `HttpOnly` di un cookie?',
          options: ['Gli script della pagina non possono leggerlo', 'Il cookie viaggia solo in HTTPS', 'Il cookie scade alla chiusura', 'Il cookie vale solo per HTTP'],
          correct: 0,
          explain: `HttpOnly protegge dal furto via script (XSS). Secure lo tiene su HTTPS; SameSite lo tiene lontano dalle richieste di altri siti.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Perché un identificativo di sessione come `1005` è un problema?',
          options: ['Si indovina provando i numeri vicini', 'Perché è troppo lungo da ricordare', 'Perché contiene solo cifre pari', 'Perché il browser non lo accetta'],
          correct: 0,
          explain: `Deve essere lungo e casuale. Un contatore permette di "saltare" nelle sessioni degli altri.`,
        },
      ],
      recap: [
        ['cookie', 'testo che il browser rimanda a ogni richiesta'],
        ['sessione', 'il codice che dice "ha già fatto il login"'],
        ['session hijacking', 'entrare con il cookie di un altro'],
        ['Secure / HttpOnly / SameSite', 'solo HTTPS / niente script / niente altri siti'],
        ['sessione prevedibile', 'un contatore invece di un codice lungo e casuale'],
      ],
    },

    // ------------------------------------------------------------------ H3.4
    {
      id: 'chH3-m4',
      title: 'L\'uomo nel mezzo, per lavoro',
      tagline: 'L\'idea del proxy (Burp, ZAP), il client che può cambiare tutto, e il prossimo bersaglio.',
      xp: 250,
      steps: [
        {
          kind: 'lesson',
          title: 'Il proxy',
          body: `@vex: Il browser ti mostra la pagina "vestita". Chi mette alla prova un sito vuole vedere e **cambiare** le richieste prima che partano. Per questo usa un **proxy d'intercettazione**: un programma che si mette tra il browser e il sito, sul tuo computer, e ti fa vedere ogni richiesta e ogni risposta, una per una.

I più usati: **Burp Suite** (la versione Community è gratuita) e **OWASP ZAP** (gratuito e open source). Con un proxy puoi:
- leggere ogni richiesta, con i suoi parametri e i suoi cookie
- **modificarla** prima di mandarla: un parametro, un campo nascosto, un prezzo
- **ripeterla** cambiando un valore alla volta

!! La lezione più importante del web: **tutto ciò che arriva dal browser si può cambiare**. Un campo "nascosto" in un modulo, un prezzo, un numero di paziente: li scrive chi fa la richiesta, non il server. Un sito fatto bene controlla tutto **sul server**, e non si fida mai di quello che arriva.

?? Burp e ZAP si usano solo sui tuoi siti, nei laboratori costruiti apposta (come la PortSwigger Web Security Academy, gratuita) o dove hai un permesso. Nel deck non ci sono: ti mostro cosa si vede con uno di loro.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Una richiesta, aperta',
          body: `@juno: Ho intercettato con Burp una richiesta del browser verso il portale di laboratorio, mentre aprivo il referto di un paziente demo:

\`\`\`
cat laboratorio/intercettata.txt
\`\`\`

Quale **parametro** sceglie di chi è il referto? Invia il suo nome con \`flag\`.`,
          objective: 'Trova il parametro che indica di chi è il referto.',
          hints: ['cat laboratorio/intercettata.txt', 'referto.php?paziente=1001: flag paziente'],
          answer: ['paziente'],
          solve: ['cat laboratorio/intercettata.txt', 'flag paziente'],
          success: `**paziente**, che vale \`1001\`. E il numero del paziente lo scrive... chi fa la richiesta.

@juno: Se cambio \`1001\` in \`1002\`, il portale mi dà il referto di un altro? Dipende solo da una cosa: se il server **controlla** che quel referto sia mio. Se non lo fa, si chiama **IDOR** (*Insecure Direct Object Reference*), ed è uno dei problemi più diffusi del web.

@vex: Lo scopriremo sul nostro portale, con due account demo nostri, nel capitolo sugli accessi. Per ora annotalo: è il prossimo bersaglio.`,
        },
        {
          kind: 'task',
          since: V,
          title: 'Il campo nascosto',
          body: `Ultima occhiata: il modulo di prenotazione.

\`\`\`
curl http://portale.lab/prenota.php
\`\`\`

C'è un campo di tipo \`hidden\`, che nella pagina non si vede. Come si chiama? Invia il nome.`,
          objective: 'Trova il nome del campo nascosto nel modulo di prenotazione.',
          hints: ['curl http://portale.lab/prenota.php', 'input type="hidden" name="prezzo": flag prezzo'],
          answer: ['prezzo'],
          solve: ['curl http://portale.lab/prenota.php', 'flag prezzo'],
          success: `**prezzo**, con valore 35. Un prezzo scritto nella pagina e rimandato dal browser: con un proxy, chiunque potrebbe cambiarlo in 0. Se il server si fida, la visita costa zero.

Il prezzo vero sta solo sul server, che lo ricalcola da sé. È la regola d'oro del web: **mai fidarsi del client**.`,
        },
        {
          kind: 'lesson',
          title: 'Tre falle e una lettera',
          body: `La sera, il rapporto di laboratorio ha tre righe nuove: le prenotazioni esportate ogni notte in una cartella pubblica, le sessioni prevedibili, il prezzo affidato al browser. Tutto dimostrato sul portale della Ghostline, con impostazioni di fabbrica.

@sato: MedNet ha risposto alla mia lettera. Dice che "il portale è conforme alle migliori pratiche del settore" e che "eventuali problemi dipendono dalla configurazione del cliente".

@vex: Le impostazioni di fabbrica le sceglie MedNet. E le abbiamo documentate tutte.

@juno: Mi serve un modo più veloce per controllare queste cose. Domani scriviamo i nostri attrezzi?

@vex: Domani impari a far lavorare il deck al posto tuo. Le corporazioni hanno eserciti di tecnici; noi abbiamo gli script.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'A cosa serve un proxy come Burp o ZAP?',
          options: ['A vedere e modificare le richieste al sito', 'A nascondere il proprio indirizzo IP', 'A rendere il sito più veloce', 'A bloccare i siti pericolosi'],
          correct: 0,
          explain: `Si mette tra browser e sito: mostra, modifica e ripete ogni richiesta. È lo strumento base di chi mette alla prova le applicazioni web.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Un modulo ha un campo nascosto `prezzo=35`. Cosa deve fare il server?',
          options: ['Ricalcolare il prezzo da sé, senza fidarsi', 'Accettarlo: è nascosto, nessuno lo vede', 'Cifrarlo prima di mostrarlo', 'Controllare che sia un numero positivo'],
          correct: 0,
          explain: `Tutto ciò che arriva dal browser si può cambiare. I dati importanti (prezzi, permessi, proprietario di un documento) si decidono solo sul server.`,
        },
        {
          kind: 'quiz',
          title: 'Verifica',
          question: 'Cambiando `paziente=1001` in `1002` vedi il referto di un altro. Come si chiama il problema?',
          options: ['IDOR', 'XSS', 'SQL injection', 'Directory listing'],
          correct: 0,
          explain: `*Insecure Direct Object Reference*: il server si fida del numero invece di controllare che la risorsa sia tua.`,
        },
      ],
      recap: [
        ['proxy (Burp, ZAP)', 'vedere, modificare e ripetere le richieste'],
        ['campo hidden', 'invisibile nella pagina, ma lo scrive il browser'],
        ['mai fidarsi del client', 'prezzi, permessi, proprietario: si decidono sul server'],
        ['IDOR', 'cambi un numero e vedi le risorse di un altro'],
      ],
    },
  ],
};
