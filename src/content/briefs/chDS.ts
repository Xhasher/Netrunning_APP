// Briefing del capitolo DS · Codice pulito (segreti, pipeline, SBOM, revisione).
import type { Brief } from '../../game/types';

export const BRIEFS_DS: Record<string, Brief> = {
  // ------------------------------------------------------------------ DS.1
  'chDS-m1|Il fascicolo': {
    why: `Molti attacchi oggi non passano dal server ma dal **codice** e da come viene costruito: segreti dimenticati nel repository, pipeline che scaricano roba da Internet, librerie vulnerabili. Sapere cosa ti ha dato il cliente ti dice dove cercare ognuno di questi problemi.`,
    look: `Annota i materiali: repository, storia delle modifiche, pipeline, elenco dei componenti e modifica da approvare. Ognuno corrisponde a una missione.`,
  },
  'chDS-m1|La chiave dei pagamenti': {
    why: `Una chiave scritta nel codice la legge chiunque abbia accesso al repository: colleghi, fornitori, e chiunque lo rubi o lo trovi pubblicato per errore. Una chiave di **produzione** dei pagamenti permette di spostare soldi veri a nome dell'azienda.`,
    look: `grep stampa file, numero di riga e testo. Tra i risultati cerca una chiave che comincia con un prefisso da produzione (\`live\`) e leggi il nome del file prima dei due punti.`,
    red: [
      'Chiavi con prefissi `live`, `prod`, `sk_`, `AKIA` scritte nel codice.',
      'Commenti come "TODO spostare", "temporaneo", "da togliere" accanto a un segreto.',
    ],
  },
  'chDS-m1|Il file che doveva restare a casa': {
    why: `Le password si mettono in un file di configurazione locale proprio per non salvarle nel repository. Ma serve escluderlo esplicitamente: se il file delle esclusioni lo dimentica, finisce nella storia del repository insieme al codice, e da lì non se ne va più.`,
    look: `Confronta l'elenco dei file, compresi quelli nascosti, con le righe del file delle esclusioni. Cerca il file con le password che compare nella cartella ma non tra le esclusioni.`,
    red: [
      'File di configurazione locale con password presenti nel repository.',
      'Un file delle esclusioni che non elenca i file con i segreti indicati nel README.',
    ],
  },
  'chDS-m1|La storia non dimentica': {
    why: `Togliere un segreto con una nuova modifica lo nasconde solo dalla versione attuale: nella storia del repository resta per sempre, e chiunque abbia una copia lo può recuperare. Trovare **quando** è entrato dice per quanto tempo è stato esposto, e che l'unica correzione vera è revocare la chiave.`,
    look: `Leggi la storia dall'alto: ogni blocco ha un codice di commit, autore, data e le righe aggiunte (\`+\`) o tolte (\`-\`). Cerca il blocco con la riga \`+\` della chiave dello storage.`,
    red: [
      'Segreti tolti dal codice ma mai revocati: sono ancora validi per chi ha la storia.',
    ],
  },
  // ------------------------------------------------------------------ DS.2
  'chDS-m2|Il token in chiaro': {
    why: `La pipeline pubblica il software in produzione, quindi il suo token apre le porte di tutto. Scritto nel file della pipeline, lo legge chiunque veda il repository, e spesso compare anche nei registri delle esecuzioni. I segreti della pipeline vanno nel suo archivio dei segreti, mai nel file.`,
    look: `\`grep -n\` mette il numero di riga davanti al testo. Cerca la riga in cui il token ha un valore vero, non un riferimento a una variabile segreta.`,
    red: [
      'Token di pubblicazione con il valore scritto nel file della pipeline.',
      'Segreti stampati nei registri delle esecuzioni.',
    ],
  },
  'chDS-m2|Lo script dal nulla': {
    why: `Una pipeline che scarica uno script e lo esegue subito fa girare, con tutti i suoi permessi, qualsiasi cosa ci sia a quell'indirizzo in quel momento. Se qualcuno controlla quel sito, o intercetta una connessione non cifrata, controlla anche la tua pipeline e il software che pubblichi.`,
    look: `Leggi la riga trovata: dopo \`curl\` o \`wget\` c'è l'indirizzo. Ti serve solo il nome dell'host, tra \`//\` e la barra successiva. Nota anche se l'indirizzo comincia con http o https.`,
    red: [
      '`curl ... | bash` o `wget -O- ... | sh` in una pipeline.',
      'Download senza HTTPS e senza controllo dell\'impronta.',
    ],
  },
  'chDS-m2|L\'ultima disponibile': {
    why: `Un'immagine indicata con un'etichetta mobile cambia nel tempo senza che nessuno se ne accorga. Due build dello stesso codice possono dare risultati diversi, e se qualcuno pubblica un'immagine modificata con lo stesso nome, la pipeline la usa. Le immagini si bloccano a una versione precisa, meglio ancora con l'impronta.`,
    look: `Nel nome dell'immagine la parte dopo i due punti è l'etichetta. Chiediti se indica una versione precisa o "quella del momento".`,
    red: [
      'Immagini senza versione o con etichette mobili nelle pipeline di produzione.',
    ],
  },
  // ------------------------------------------------------------------ DS.3
  'chDS-m3|Quanti ingredienti': {
    why: `L'SBOM è l'elenco degli ingredienti del software: ogni libreria, con la versione. Quando esce una vulnerabilità grave, chi ha l'SBOM sa in un minuto se è colpito; chi non ce l'ha cerca a mano per giorni. Contare i componenti ti fa capire quanto codice altrui sta dentro il tuo.`,
    look: `Il conteggio esclude l'intestazione. Poi guarda la colonna che dice se ogni componente è diretto o indiretto: quanti sono arrivati senza che nessuno li abbia scelti?`,
  },
  'chDS-m3|La libreria dei log': {
    why: `Quando il CERT avvisa di una falla gravissima in una libreria, la prima domanda è: ce l'abbiamo, e in quale versione? Con l'SBOM la risposta è immediata. Con il codice CVE puoi leggere i dettagli e seguire gli aggiornamenti del produttore.`,
    look: `Il primo comando ti dice se la libreria c'è e con quale versione. \`cve\` ti dà identificativo e punteggio: ti serve l'identificativo completo.`,
    red: [
      'Librerie con vulnerabilità di punteggio 9 o 10 in un servizio esposto.',
      'Applicazioni che scrivono nei log testo inserito dagli utenti.',
    ],
  },
  'chDS-m3|Chi l\'ha portata': {
    why: `Una libreria indiretta non si aggiorna da sola: va aggiornato il componente diretto che la porta dentro. Sapere quale è ti dice dove intervenire e chi avvisare nel team.`,
    look: `Il campo estratto contiene il nome del componente diretto che dipende dalla libreria vulnerabile. È quello da aggiornare.`,
  },
  // ------------------------------------------------------------------ DS.4
  'chDS-m4|La query cambiata': {
    why: `La revisione del codice è l'ultimo punto in cui una vulnerabilità si ferma prima di arrivare in produzione. Una query che incolla dentro il testo dell'utente, invece di passarlo separato, permette a chiunque di cambiare il comando mandato al database.`,
    look: `Nel diff le righe con \`-\` sono state tolte e quelle con \`+\` aggiunte. Confronta come viene messo il nome nella query nelle due versioni: con un segnaposto o incollato nel testo?`,
    red: [
      'Query costruite unendo stringhe con dati dell\'utente (`+`, f-string, `format`).',
      'Un segnaposto sostituito da concatenazione in una modifica "di pulizia".',
    ],
  },
  'chDS-m4|La pagina di debug': {
    why: `\`eval\` esegue come codice qualsiasi testo riceva. Se quel testo arriva da una richiesta web, chiunque può far fare al server quello che vuole. Le funzioni di debug aggiunte "per comodità" finiscono in produzione più spesso di quanto si pensi.`,
    look: `Leggi la riga con eval e guarda cosa riceve: \`request.args.get(...)\` prende un valore dall'indirizzo. Il nome tra virgolette è il parametro.`,
    red: [
      '`eval`, `exec`, `os.system` o `subprocess` con dati che arrivano dalla richiesta.',
      'Funzioni di debug attivabili con un semplice parametro nell\'indirizzo.',
    ],
  },
  'chDS-m4|Il commento alla revisione': {
    why: `Una revisione utile fa correggere il problema, non litigare. Deve dire cosa non va, perché è un rischio e come si corregge, in modo che l'autrice possa agire subito. Attaccare la persona fa solo nascondere gli errori la volta dopo.`,
    look: `Rileggi il commento: per ogni problema ci sono il punto del codice, il rischio e la correzione proposta? Il tono parla del codice, non di chi l'ha scritto?`,
  },
};
