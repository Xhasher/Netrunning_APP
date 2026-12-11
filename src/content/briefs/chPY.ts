// Briefing del capitolo PY · Python per la sicurezza.
import type { Brief } from '../../game/types';

export const BRIEFS_PY: Record<string, Brief> = {
  // ------------------------------------------------------------------ PY.1
  'chPY-m1|La prima riga': {
    why: `Quasi tutti gli strumenti di sicurezza che userai sono scritti in Python, o si possono estendere con Python: scanner, analizzatori di log, script di risposta agli incidenti. \`print\` è il modo con cui uno script ti dice cosa ha trovato: senza, non vedresti nessun risultato.`,
    look: `Deve comparire esattamente la frase, senza virgolette intorno. Se vedi un errore \`SyntaxError\`, controlla di aver usato le doppie virgolette fuori e le singole dentro.`,
  },
  'chPY-m1|Il calcolo': {
    why: `Prima di scegliere uno strumento si fanno i conti: quanto spazio serve per conservare i log, quanto ci vuole a leggerli, se una ricerca a mano è realistica. Numeri così grandi spiegano perché un analista automatizza invece di scorrere i file.`,
    look: `Python usa \`*\` per moltiplicare e stampa il risultato senza separatori delle migliaia. Inviane il valore così com'è.`,
  },
  'chPY-m1|Il primo script': {
    why: `Uno script salvato si può rieseguire, correggere e dare a un collega. Le variabili e le f-string sono quello che userai per costruire le righe dei report: "porta 22 aperta su 192.168.1.10", con i valori che cambiano a ogni esecuzione.`,
    look: `L'output deve contenere il valore della variabile al posto di \`{nome}\`. Se vedi le graffe scritte pari pari, manca la \`f\` prima delle virgolette.`,
  },
  'chPY-m1|Ripara lo script': {
    why: `Gli strumenti che scaricherai, o che ti passerà un collega, prima o poi si romperanno. Saper leggere un traceback ti fa capire in pochi secondi dove e perché, invece di abbandonare lo strumento o, peggio, fidarti di un risultato a metà.`,
    look: `Leggi il traceback **dal basso**: l'ultima riga dice il tipo di errore, quella sopra il numero di riga nel file. Correggi un errore alla volta e rilancia: il secondo compare solo dopo che hai sistemato il primo.`,
  },
  // ------------------------------------------------------------------ PY.2
  'chPY-m2|Porte da chiudere': {
    why: `Una scansione su cento server produce migliaia di porte aperte. Nessuno le confronta a mano con l'elenco di quelle pericolose: lo fa uno script, che ripete lo stesso giudizio su ogni macchina senza stancarsi e senza saltarne nessuna. Il risultato è la lista delle cose da chiudere per prime.`,
    look: `Devono comparire solo le porte che sono **sia** nella lista delle aperte **sia** tra le chiavi del dizionario dei rischi, una per riga, con il nome del servizio. Se ne vedi tutte o nessuna, controlla la condizione dell'\`if\`.`,
    red: [
      'Servizi che mandano tutto in chiaro (FTP, Telnet) esposti in rete.',
      'Il desktop remoto di Windows raggiungibile da fuori: uno degli ingressi preferiti dai gruppi ransomware.',
    ],
  },
  'chPY-m2|Il dizionario dei servizi': {
    why: `Durante un'analisi incontri continuamente porte che non conosci a memoria. Un dizionario porta → servizio è la tabella di consultazione dentro i tuoi script. Con \`.get\` lo script non si blocca davanti a una porta mai vista: la segnala come sconosciuta e va avanti.`,
    look: `La prima esecuzione stampa il nome del servizio; la seconda, con una porta che non è nel dizionario, stampa il valore di riserva invece di un errore.`,
    red: [
      'Una porta aperta che non corrisponde a nessun servizio noto: va sempre verificata, può essere una backdoor.',
    ],
  },
  'chPY-m2|La gravità': {
    why: `Un report di vulnerabilità ne elenca decine: si decide cosa sistemare prima in base al punteggio CVSS. Una funzione che traduce il numero nella fascia di gravità ti permette di ordinare e filtrare i risultati in modo coerente, sempre con la stessa scala che usano tutti.`,
    look: `Ogni riga stampata ha un punteggio e una fascia. Controlla soprattutto i valori di confine: 9.0, 7.0, 4.0 e 0.0 devono finire nella fascia giusta, non in quella sotto.`,
  },
  // ------------------------------------------------------------------ PY.3
  'chPY-m3|Quanti tentativi?': {
    why: `È lo stesso conteggio che facevi con grep, ma dentro un programma. Il vantaggio arriva dopo: lo script può tenere in memoria il valore di ieri, confrontarlo con quello di oggi e avvisarti solo se qualcosa è cambiato, cosa che una riga di shell fa a fatica.`,
    look: `Lo script stampa un solo numero. Confrontalo con quello che avevi ottenuto con \`grep | wc -l\` nel capitolo 04: devono coincidere. Se no, controlla maiuscole e spazi nella frase cercata.`,
  },
  'chPY-m3|Chi bussa più forte?': {
    why: `Sapere quanti tentativi ci sono non basta: per bloccare un attacco serve sapere **da dove** arriva. Raggruppare i fallimenti per indirizzo mette in cima chi insiste di più, cioè l'indirizzo da bloccare sul firewall e da cercare negli altri log.`,
    look: `\`most_common(3)\` restituisce coppie (indirizzo, conteggio) dalla più alta. Guarda il primo e chiediti: è interno o esterno? Compare anche in una riga di accesso riuscito?`,
    red: [
      'Un indirizzo esterno con decine di fallimenti.',
      'Lo stesso indirizzo che poi riesce a entrare.',
    ],
  },
  'chPY-m3|Uno strumento vero': {
    why: `Contare gli indirizzi distinti dice quante sorgenti diverse parlano con un servizio: pochi indirizzi con tante richieste sono bot o scanner, tanti indirizzi diversi possono essere un attacco distribuito. Con un argomento, lo stesso script vale per qualsiasi log.`,
    look: `Lo script stampa un numero. Poi guarda **quali** indirizzi ha trovato: la regex cerca la forma di un indirizzo ovunque nella riga, anche dentro il testo di una richiesta. Chiediti se uno di quelli è strano per un sito web.`,
    red: [
      'L\'indirizzo `169.254.169.254` dentro una richiesta web: è il servizio dei metadati del cloud, e chi lo chiede spesso cerca di rubare le credenziali del server (attacco SSRF).',
    ],
  },
  // ------------------------------------------------------------------ PY.4
  'chPY-m4|Il firmware manomesso': {
    why: `Gli attacchi alla catena di fornitura passano da aggiornamenti modificati: il file sembra quello del fornitore, ma dentro c'è altro. Controllare le impronte di tutti i file prima di installarli è una regola base, e uno script la applica a decine di file senza errori di distrazione.`,
    look: `Ogni riga dell'output ha un nome e un esito. Cerca quella che non coincide con il manifesto. Se tutte risultano diverse, probabilmente leggi il file in modo testo invece che binario (\`'rb'\`).`,
    red: [
      'Un file che non corrisponde all\'impronta pubblicata dal fornitore: non si installa.',
      'Un manifesto scaricato dallo stesso posto del file: se l\'attaccante controlla quel posto, può aver cambiato anche le impronte.',
    ],
  },
  'chPY-m4|Gli storage aperti': {
    why: `Una delle cause più comuni di fughe di dati è uno storage cloud lasciato leggibile da chiunque. Le aziende ne hanno centinaia, e nessuno li controlla tutti a mano: si esporta la configurazione in JSON e uno script trova quelli pubblici in un istante.`,
    look: `Lo script stampa un nome per ogni storage pubblico. Non fermarti alla lista: per ognuno chiediti se deve essere pubblico (immagini di un sito) o se contiene dati che nessuno fuori dall'azienda dovrebbe vedere.`,
    red: [
      'Backup, esportazioni di clienti o log in uno storage leggibile da chiunque.',
      'Nomi come `backup`, `export`, `dump`, `private` con lettori pubblici.',
    ],
  },
  'chPY-m4|Lo script che non cade': {
    why: `Uno strumento di controllo che si ferma al primo file mancante ti lascia senza risposta su tutti quelli dopo, e magari proprio quelli erano importanti. Gestire gli errori fa sì che lo script arrivi in fondo e ti dica, per ogni file, cosa è andato storto.`,
    look: `L'output deve avere una riga per ogni percorso dell'elenco, nessuno escluso: un numero di righe per i file letti, un motivo chiaro per gli altri. Se lo script si interrompe con un traceback, un errore non è stato catturato.`,
    red: [
      'Un file di log di sistema diventato illeggibile o sparito all\'improvviso.',
    ],
  },
};
