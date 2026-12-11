// Briefing del capitolo PT · Penetration test (regole, ricognizione, prove, report, nmap a livelli).
import type { Brief } from '../../game/types';

export const BRIEFS_PT: Record<string, Brief> = {
  // ------------------------------------------------------------------ PT.1
  'chPT-m1|Leggi le regole': {
    why: `Le regole d'ingaggio sono il confine legale del test. Toccare un indirizzo escluso, anche per sbaglio, può fermare un servizio vero del cliente e far cadere la tua autorizzazione. Si leggono **prima** del primo pacchetto, e si tengono sotto mano per tutto il lavoro.`,
    look: `Cerca le sezioni su perimetro ed esclusioni: un indirizzo nella stessa rete del bersaglio che non va toccato. Annota anche finestra oraria, tecniche vietate e contatto d'emergenza.`,
  },
  // ------------------------------------------------------------------ PT.2
  'chPT-m2|La mappa delle porte': {
    why: `La scansione con le versioni è la mappa di partenza: ogni porta aperta è un servizio da esaminare, e la versione dice se ha vulnerabilità note. Senza questa mappa si prova a caso.`,
    look: `Conta le righe con \`open\` e, per ognuna, leggi servizio e versione. Annota i servizi che non dovrebbero essere raggiungibili dalla rete, come un database o un pannello di amministrazione.`,
    red: [
      'Database raggiungibili dalla rete.',
      'Pannelli di gestione (Jenkins, Tomcat, phpMyAdmin) esposti senza restrizioni.',
    ],
  },
  'chPT-m2|Cosa dice il sito': {
    why: `robots.txt dice ai motori di ricerca cosa non indicizzare, e quindi elenca spesso proprio le cartelle che il proprietario considera delicate. È una delle prime cose da leggere in un test web, perché non costa niente e non disturba il servizio.`,
    look: `Le righe \`Disallow:\` contengono i percorsi. Ti serve quello della cartella, scritto con le barre come appare.`,
  },
  'chPT-m2|La cartella dimenticata': {
    why: `Una cartella che mostra l'elenco dei suoi file permette a chiunque di scoprire copie, backup e configurazioni. Le copie di configurazione spesso contengono credenziali in chiaro, e un commento sul riuso della password trasforma una fuga di dati in un accesso al server.`,
    look: `Nell'elenco cerca file con estensioni da copia (\`.bak\`, \`.old\`, \`~\`). Aprilo e cerca le righe di connessione al database: ti serve il nome utente. Leggi anche i commenti.`,
    red: [
      'Elenco dei file attivo su cartelle del sito.',
      'Commenti come "stessa password di..." nei file di configurazione.',
    ],
  },
  // ------------------------------------------------------------------ PT.3
  'chPT-m3|Il pannello': {
    why: `Una versione vecchia di un pannello di automazione esposto può permettere di eseguire comandi sul server senza credenziali. Se la vulnerabilità è nota e già sfruttata, non serve dimostrarla con un attacco: versione e identificativo bastano per chiedere la correzione immediata.`,
    look: `Tra le vulnerabilità elencate confronta i punteggi CVSS e cerca quella più alta. Guarda anche se è segnalata come sfruttata attivamente. Ti serve l'identificativo completo.`,
    red: [
      'Esecuzione di codice senza autenticazione su un servizio esposto.',
      'Vulnerabilità nel catalogo di quelle sfruttate attivamente.',
    ],
  },
  'chPT-m3|Una sola prova': {
    why: `Le regole consentono **una** prova con le credenziali trovate: serve a dimostrare che il riuso della password porta davvero dentro il server. Si fa una volta, si annota l'ora e ci si ferma: il resto è documentazione, non esplorazione libera.`,
    look: `Se l'accesso riesce il prompt mostra utente e macchina del bersaglio. Annota l'ora esatta dell'accesso: andrà nella cronologia del report.`,
  },
  'chPT-m3|Cosa ti è permesso': {
    why: `Dopo un accesso, la domanda è se quell'utente può diventare amministratore. Una regola sudo troppo larga è la strada più breve. Trovarla e segnalarla, senza sfruttarla oltre il necessario, mostra al cliente quanto è vicino il controllo totale del server.`,
    look: `Leggi le righe dopo \`may run the following commands\`. Cerca quella con \`NOPASSWD\` e chiediti se il programma permette di aprire file qualsiasi o lanciare comandi. Ti serve il percorso completo.`,
    red: [
      'Editor, interpreti o programmi con shell interna concessi come root senza password.',
    ],
  },
  'chPT-m3|Il lavoro programmato': {
    why: `Se root esegue a orari fissi uno script che chiunque può modificare, chi lo modifica decide cosa farà root alla prossima esecuzione. È uno degli errori di configurazione più comuni, ed è grave quanto una password di amministratore lasciata in giro.`,
    look: `Nel crontab trova la riga eseguita da root e il percorso dello script. Poi guarda i permessi con \`ls -l\`: se l'ultimo gruppo di tre lettere contiene \`w\`, chiunque può scriverlo.`,
    red: [
      'Script eseguiti da root con permessi di scrittura per tutti (`rwxrwxrwx`).',
      'Script in cartelle scrivibili da utenti normali.',
    ],
  },
  // ------------------------------------------------------------------ PT.4
  'chPT-m4|Scrivi il report': {
    why: `Il cliente paga per il report, non per le scansioni. Ogni problema deve avere una gravità, perché è quella che decide cosa si corregge per primo. Un elenco senza gravità lascia al cliente il lavoro più difficile: capire da dove cominciare.`,
    look: `Rileggi i tuoi appunti del test e metti un problema per riga, con la gravità alla fine. Chiediti per ognuno: senza autenticazione? esposto a Internet? porta al controllo totale?`,
  },
  'chPT-m4|Porte e cartella': {
    why: `La riverifica controlla che le correzioni siano state fatte davvero. Non basta che il cliente dica "fatto": si ripetono le stesse prove e si confrontano i risultati. Ogni problema finisce come risolto, parzialmente risolto o ancora aperto.`,
    look: `Confronta la nuova scansione con quella del primo test, porta per porta. Cerca quella che prima era aperta e ora non compare più. Controlla anche se la cartella risponde ancora.`,
  },
  'chPT-m4|Dentro, di nuovo': {
    why: `Alcuni problemi si vedono solo da dentro il server. Una correzione può essere stata annullata da un ripristino da backup, o fatta solo a metà. Ricontrollare entrambi i punti è l'unico modo per dire al cliente con certezza cosa è ancora aperto.`,
    look: `Leggi il file della regola sudo: la riga è ancora attiva o commentata? Poi guarda i permessi dello script con \`ls -l\`. Uno dei due è come prima.`,
  },
  // ------------------------------------------------------------------ PT.5
  'chPT-m5|Livello 2: le porte comuni': {
    why: `La scansione predefinita è il primo sguardo: veloce, controlla le porte più usate. Ti dà un'idea della macchina, ma non è la mappa completa. Sapere cosa **non** ha controllato è importante quanto quello che trova.`,
    look: `Conta le righe con \`open\` e leggi i servizi. Nota la riga che dice quante porte non sono state mostrate.`,
  },
  'chPT-m5|Livello 5: tutte le porte': {
    why: `I servizi su porte insolite sfuggono alla scansione predefinita, e spesso sono proprio quelli installati in fretta e dimenticati, senza password e senza aggiornamenti. In un test vero, saltare la scansione completa vuol dire lasciare fuori dal report il problema più grave.`,
    look: `Confronta l'elenco con quello della scansione predefinita, riga per riga: cerca la porta che prima non compariva e annota il suo numero.`,
    red: [
      'Porte alte aperte che non corrispondono a nessun servizio dichiarato dal cliente.',
    ],
  },
  'chPT-m5|Livello 4: cos\'è?': {
    why: `Un numero di porta non dice con certezza quale servizio ci gira. La rilevazione delle versioni lo chiede al servizio stesso, e con nome e versione puoi cercare le vulnerabilità note.`,
    look: `Nella riga della porta leggi la colonna SERVICE e la versione accanto. Ti serve il nome del servizio.`,
    red: [
      'Database raggiungibili dalla rete, soprattutto in versioni vecchie.',
    ],
  },
  'chPT-m5|Che macchina è contab?': {
    why: `Sapere quale sistema operativo gira su una macchina orienta tutto il resto del test: strumenti, vulnerabilità da cercare, configurazioni da controllare. Il rilevamento richiede pacchetti speciali, e per questo i privilegi di amministratore.`,
    look: `Senza sudo nmap si rifiuta e lo dice. Con sudo cerca le righe \`OS details\` o \`Running\` e prendi la famiglia del sistema. Le porte aperte sono un indizio in più.`,
    red: [
      'Macchine che non rispondono al ping ma hanno porte aperte: una scansione superficiale le darebbe per spente.',
    ],
  },
  'chPT-m5|Gli script predefiniti': {
    why: `Gli script predefiniti fanno controlli sicuri su ogni servizio: titolo della pagina, accesso anonimo, certificati. Trovano errori di configurazione che nessuna CVE descrive, ma che sono gravi lo stesso, come un server che consegna file a chiunque.`,
    look: `Sotto la porta 21 leggi l'output dello script dell'accesso anonimo: se è permesso, mostra l'elenco dei file. Cerca quello con estensione \`.sql\`.`,
    red: [
      'FTP con accesso anonimo che mostra backup o file di database.',
    ],
  },
  'chPT-m5|Gli script di vulnerabilità': {
    why: `Gli script della categoria vuln confrontano le versioni trovate con le vulnerabilità note e ti danno identificativi e punteggi. Sono più invasivi, quindi si usano solo se le regole d'ingaggio lo permettono.`,
    look: `Cerca la sezione sotto la porta del database e leggi l'identificativo CVE con il suo punteggio.`,
  },
  'chPT-m5|Livello 8: tutto, e salvato': {
    why: `In un penetration test ogni scansione si salva: serve per il report e per dimostrare cosa hai fatto, quando e come. Se il cliente ha un problema durante il test, il file con comando e orario dice se la causa può essere stata la tua attività.`,
    look: `Dopo la scansione apri il file salvato e controlla che contenga il comando, l'ora di inizio, le porte, le versioni e il sistema operativo.`,
  },
};
