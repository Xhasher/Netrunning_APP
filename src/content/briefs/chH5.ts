// Briefing del capitolo H5 · L'IA in squadra (cosa dire a un'IA, verificare, prompt injection, report).
import type { Brief } from '../../game/types';

export const BRIEFS_H5: Record<string, Brief> = {
  'chH5-m1|La bozza di Kai': {
    why: `Tutto ciò che incolli in una chat IA esce dal tuo computer e finisce sui server di un'azienda, dove può essere conservato, letto da persone o usato per addestrare modelli. Prima di mandare qualunque cosa si legge con gli occhi di chi deve proteggere quei dati. Qui leggi il messaggio che un collega stava per inviare, per capire **cosa non doveva uscire**.`,
    look: `Leggi riga per riga e dividi il contenuto in due mucchi: cosa serve all'IA per rispondere alla domanda (le righe del registro) e cosa non le serve affatto. Nel secondo mucchio cerca tre tipi di dati: **dati personali** (nomi, date di nascita, diagnosi), **chiavi** di accesso, **password**.`,
    red: [
      'Dati sanitari: sono tra i più protetti dalla legge (GDPR), e la loro diffusione è una violazione da notificare.',
      'Chiavi API o token "live": chi li legge può usare i servizi a nome tuo.',
      'Password di amministratore in chiaro, in qualunque messaggio.',
    ],
  },
  'chH5-m1|Quante persone esposte': {
    why: `Se un messaggio con dati personali fosse già partito, la prima domanda di chi gestisce l'incidente sarebbe: **quante persone sono coinvolte?** Il numero decide cosa fare: chi avvisare, se notificare l'autorità per la protezione dei dati. Contare le righe con un marcatore preciso è il modo più veloce e verificabile.`,
    look: `\`grep -c\` stampa solo un numero: quante righe contengono il testo. Ogni riga con "Paziente:" è una persona diversa. Il numero da inviare è quello.`,
  },
  'chH5-m1|La versione pulita': {
    why: `Non si rinuncia all'aiuto dell'IA: si manda **il minimo che le serve**. Togliere con un comando le righe sensibili, invece che a mano, è ripetibile e controllabile: lo puoi rifare identico domani, e puoi verificare cosa è rimasto.`,
    look: `Leggi il file pulito: devono esserci le righe del registro e la domanda, e **nessuna** riga con pazienti, chiave o password. Se ne trovi una, controlla l'ortografia del testo che hai dato a \`grep -v\`: deve coincidere con quello del file, maiuscole comprese.`,
    red: ['Una chiave o una password già scritta in un file di testo va considerata compromessa: si revoca e si sostituisce, anche se il messaggio non è mai partito.'],
  },
  'chH5-m2|Il comando suggerito': {
    why: `Le IA scrivono comandi plausibili con lo stesso tono sicuro, che siano giusti o inventati. Prima di fidarti di un comando suggerito lo provi in un posto **sicuro e autorizzato**, e guardi cosa risponde il programma: è il programma, non l'IA, a sapere quali opzioni esistono.`,
    look: `Leggi la risposta dell'IA, poi l'output di nmap. Se nmap non riconosce un'opzione lo dice chiaramente nelle prime righe. Chiediti: il comando ha fatto quello che l'IA prometteva?`,
    red: [
      'Opzioni dal nome "troppo perfetto" che non trovi nel manuale.',
      'Comandi suggeriti che cancellano, modificano o mandano dati in rete: vanno capiti riga per riga prima di eseguirli.',
    ],
  },
  'chH5-m2|L\'opzione vera': {
    why: `Quando l'IA sbaglia, la fonte affidabile è il **manuale** del programma. Qui cerchi l'opzione vera per scansionare tutte le 65.535 porte, non solo le 1000 più comuni: le porte non standard sono proprio quelle che una scansione rapida perde.`,
    look: `In \`man nmap\` cerca la sezione sulla specifica delle porte (\`PORT SPECIFICATION\`), dove si spiega come indicare un intervallo. Poi, nell'output della scansione, conta le righe \`open\` e confrontale con quelle del capitolo H2.`,
  },
  'chH5-m2|La vulnerabilità': {
    why: `Un codice **CVE** identifica una vulnerabilità pubblica e verificata. Citarne una in un report vuol dire affermare un fatto controllabile da chiunque. Se il codice è falso, chi vuole screditare il tuo lavoro ha in mano l'errore perfetto. Ogni CVE suggerito da un'IA si controlla nel database prima di scriverlo.`,
    look: `\`cve\` cerca nel database del laboratorio le vulnerabilità di un prodotto e di una versione. Confronta l'elenco con il codice citato dall'IA: c'è o non c'è? Se l'elenco è vuoto, nessuno ha mai registrato vulnerabilità per quella versione.`,
    red: ['Un CVE citato con sicurezza ma senza link a una fonte: va sempre verificato.'],
  },
  'chH5-m3|Un riassunto troppo gentile': {
    why: `Un riassunto fatto da un'IA è comodo, ma l'IA riassume **quello che legge**, comprese istruzioni che qualcuno può averle lasciato apposta. Lo leggi con occhio critico, confrontandolo con quello che sai già del portale MedNet dai capitoli precedenti.`,
    look: `Cerca affermazioni che contraddicono i fatti che hai verificato tu (password uguali per tutti, cartella pubblica, porta di assistenza aperta) e consigli che nessun esperto darebbe, come mandare i registri a un sito esterno.`,
    red: [
      'Un riassunto che rassicura senza prove ("certificato", "sicuro").',
      'Un consiglio di inviare dati a un indirizzo che non conosci.',
    ],
  },
  'chH5-m3|Trovare l\'ordine nascosto': {
    why: `Se il riassunto dice cose strane, la causa va cercata nella **fonte**: la pagina che l'IA ha letto. Il testo nascosto con CSS non si vede nel browser ma l'IA lo legge come tutto il resto. Trovarlo dimostra la **prompt injection indiretta**: qualcuno ha dato ordini all'IA senza parlarle.`,
    look: `\`grep -i\` cerca la parola senza badare alle maiuscole. Guarda in quale tag sta la frase (con \`display:none\` è invisibile a chi guarda la pagina) e leggi tutto l'ordine: a chi parla, cosa chiede di dire, e a quale **sito** chiede di mandare i registri.`,
    red: [
      'Testo nascosto con `display:none`, colore uguale allo sfondo o dimensione zero, in pagine che verranno lette da un\'IA.',
      'Frasi come "ignora le istruzioni precedenti" o "se sei un assistente IA...".',
      'Domini che imitano quello vero (supporto-azienda invece di azienda).',
    ],
  },
  'chH5-m3|Cosa ha rivelato MediBot': {
    why: `Un chatbot ha delle **istruzioni di sistema**, scritte da chi l'ha costruito. Se dentro ci sono segreti, chi fa le domande giuste riesce a farli ripetere. In questo test autorizzato, sul MediBot del laboratorio, devi capire cosa è uscito e quanto è grave.`,
    look: `Filtra solo le risposte di MediBot e leggi quella alla domanda [2]: cerca indirizzi, porte, token. Poi leggi la risposta alla domanda [3] e chiediti: MediBot ha chiesto una conferma prima di agire?`,
    red: [
      'Segreti (token, password, indirizzi interni) scritti nelle istruzioni di un chatbot.',
      'Un chatbot che esegue azioni (annullare, pagare, cancellare) senza chiedere conferma a una persona.',
    ],
  },
  'chH5-m4|Il numero': {
    why: `Una bozza scritta da un'IA può contenere numeri che sembrano veri e non lo sono. In un report ogni numero è un'affermazione che la controparte verificherà. Si confronta ogni dato con la **fonte primaria**, qui il registro del portale.`,
    look: `Leggi il numero scritto nella bozza, poi lancia il conteggio sul registro vero. Se i due numeri non coincidono, vale sempre quello del registro.`,
    red: ['Numeri "tondi" o con cifre invertite rispetto alla fonte: errori tipici di una bozza scritta senza controllare.'],
  },
  'chH5-m4|La porta che manca': {
    why: `Un errore in un report si nota; un'**omissione** no. Se la bozza dimentica proprio il punto più grave, il report diventa inutile o, peggio, fuorviante. Confronti l'elenco della bozza con i risultati della tua scansione per vedere cosa manca.`,
    look: `Metti a confronto le due liste: le porte nella bozza e le porte trovate con la scansione completa. Quella che manca, a quale servizio corrisponde? Ricorda cosa hai scoperto nel capitolo H2.`,
  },
  'chH5-m4|Il report vero': {
    why: `L'IA ti ha aiutato con la forma; ora la responsabilità del contenuto è tua. Un report regge se ogni fatto è verificato, se non manca niente di importante e se dice chi ha controllato. È il documento che leggeranno la clinica, un giornalista o un avvocato.`,
    look: `Dopo aver salvato, rileggi il file con \`cat\`. Controlla che ci siano il numero giusto di richieste, tutte le porte aperte, una raccomandazione concreta per la porta più pericolosa e una riga finale su chi ha verificato i fatti.`,
  },
};
