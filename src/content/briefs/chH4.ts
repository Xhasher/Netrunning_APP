// Briefing del capitolo H4 · Attrezzi propri (variabili, cicli, script, decisioni, Python).
import type { Brief } from '../../game/types';

export const BRIEFS_H4: Record<string, Brief> = {
  'chH4-m1|Un nome per il bersaglio': {
    why: `In un lavoro vero lo stesso indirizzo compare in decine di comandi. Scriverlo ogni volta è lento e, soprattutto, pericoloso: basta un numero sbagliato e scansioni un dispositivo **fuori perimetro**. Una **variabile** lo scrive una volta sola, in un posto solo, e tutti i comandi usano quello.`,
    look: `L'assegnazione (\`NOME=valore\`) non stampa niente: è normale. Guarda la riga di \`echo\`: al posto di \`$BERSAGLIO\` deve comparire l'indirizzo. Attenzione: niente spazi intorno all'\`=\`, altrimenti la shell pensa che \`BERSAGLIO\` sia un comando.`,
  },
  'chH4-m1|Tre porte in un colpo': {
    why: `Controllare la stessa cosa su molti dispositivi è il lavoro più ripetitivo di un controllo di sicurezza, ed è dove si sbaglia per stanchezza. Un **ciclo** \`for\` ripete il comando per ogni elemento della lista, sempre allo stesso modo. Qui controlli quali dispositivi del laboratorio espongono l'accesso remoto SSH.`,
    look: `Per ogni dispositivo \`nc -zv\` scrive una riga: *succeeded* (o *open*) se la porta risponde, *Connection refused* se è chiusa. Conta le righe di successo. Ogni porta aperta va poi spiegata: chi deve entrare da lì?`,
    red: ['SSH aperto su dispositivi che nessuno amministra da remoto: è una porta in più da difendere, e un bersaglio per chi prova password.'],
  },
  'chH4-m1|Il risultato in una variabile': {
    why: `Contare è utile; **salvare il conteggio** è ciò che permette di automatizzare. Un numero in una variabile si può confrontare con una soglia ("più di 10 richieste in un minuto è sospetto"), scrivere in un rapporto o usare per far scattare un allarme. È il primo mattone di ogni strumento di rilevamento.`,
    look: `\`$( ... )\` esegue il comando dentro le parentesi e mette il suo risultato nella variabile. La riga di \`echo\` deve mostrare il numero. Confrontalo con quello che avevi contato a mano nel capitolo H1: devono coincidere.`,
    red: ['Un singolo indirizzo esterno con molte più richieste degli altri: è il primo indizio di una scansione o di un attacco automatico.'],
  },
  'chH4-m2|Scrivi porte.sh': {
    why: `Una riga che usi spesso diventa uno **script**: un file con i comandi, che si lancia con un nome. Così il controllo è sempre identico (stesse porte, stesso ordine), lo puoi dare a qualcun altro e lo puoi correggere in un punto solo. \`$1\` è il **primo argomento**: il bersaglio lo scegli quando lanci lo script.`,
    look: `Dopo \`chmod +x\` lo script diventa eseguibile; se dimentichi questo passo, il terminale risponde *Permission denied*. Lanciandolo, conta le righe di successo di \`nc\`. Guarda anche **quali** porte sono aperte: ognuna corrisponde a un servizio.`,
    red: ['Sul portale: porte di assistenza (2323) e porte web sia cifrate che in chiaro aperte insieme. Ogni porta aperta senza motivo è superficie d\'attacco.'],
  },
  'chH4-m2|Stesso strumento, altro bersaglio': {
    why: `Un buon strumento vale se funziona su bersagli diversi senza modifiche. Lanciandolo su un altro dispositivo verifichi due cose: che lo script sia davvero generale, e quali sono i suoi **limiti**, cioè cosa non controlla.`,
    look: `Conta le porte aperte, poi chiediti: l'archivio offre servizi che la lista dello script non contiene? Un NAS di solito condivide file: su quale porta?`,
    red: ['Fidarsi ciecamente di uno strumento: se non controlla una porta, non ti dirà mai che è aperta.'],
  },
  'chH4-m3|L\'allarme': {
    why: `Un controllo diventa un **allarme** quando parla solo se c'è un problema. Con \`&&\` il messaggio compare solo se \`nc\` è riuscito, cioè se la porta di assistenza è davvero aperta. Lo provi su due dispositivi per vedere entrambi i casi: allarme e silenzio.`,
    look: `Sul portale devi vedere la riga di \`nc\` e subito sotto l'avviso in maiuscolo. Sull'archivio solo la riga di errore di \`nc\`, senza avviso. Se l'avviso comparisse anche lì, l'allarme sarebbe inutile.`,
  },
  'chH4-m3|Troppe porte?': {
    why: `Un buon controllo non dice solo "cosa c'è", ma **se va bene**. Qui conti le porte aperte e le confronti con una soglia: un portale di prenotazioni dovrebbe esporre pochissimi servizi. È lo stesso ragionamento delle regole di un sistema di monitoraggio: misura, confronta, decidi.`,
    look: `\`grep -c open\` conta le righe con la parola *open* nell'output di nmap. L'\`if\` stampa una frase diversa a seconda del numero: leggi quale ha scelto. Il numero da inviare è quello dopo i due punti.`,
    red: ['Un servizio web che espone molte più porte di quelle che gli servono: di solito sono impostazioni di fabbrica mai chiuse.'],
  },
  'chH4-m4|La prima riga': {
    why: `Bash è ottimo per collegare comandi; per elaborare dati (contare, confrontare, ricordare, produrre rapporti) **Python** è più chiaro e potente. Molti strumenti di sicurezza sono scritti in Python. Cominci con una riga per verificare che l'interprete funzioni e capire come la shell gli passa il codice.`,
    look: `Deve comparire solo la frase, senza virgolette. Se vedi un errore di sintassi, controlla le virgolette: doppie fuori (per la shell), singole dentro (per Python).`,
  },
  'chH4-m4|Chi bussa più forte, in Python': {
    why: `Rifai in Python un'analisi che conosci già (l'indirizzo con più richieste nel registro del portale). Così puoi confrontare i risultati e fidarti dello script. Da qui in poi potrai aggiungere quello che una catena di comandi non sa fare: soglie, confronti tra registri, rapporti scritti.`,
    look: `Lo script stampa una lista con una coppia: l'indirizzo e il numero di richieste. Confrontali con il risultato di \`cut | sort | uniq -c\` del capitolo H1. Se Python dà un errore, leggi l'ultima riga: dice il tipo di errore e la riga del file.`,
    red: ['Un indirizzo esterno in cima alla classifica, con richieste concentrate di notte: lo stesso segnale di scansione che avevi visto a mano.'],
  },
  'chH4-m5|controlla-mednet.sh': {
    why: `Hai trovato i difetti di fabbrica del portale MedNet a mano, uno alla volta. Ora li metti in uno **strumento** che una clinica può lanciare sul **proprio** portale per sapere in dieci secondi se è esposta. È il modo in cui una ricerca diventa utile a chi non sa usare il terminale.`,
    look: `Alla fine lo script stampa il rapporto. Ogni riga di problema deve corrispondere a una prova che hai già visto: la porta 2323, la cartella di esportazione pubblica, la versione annunciata nelle intestazioni. Se manca una riga, controlla il comando corrispondente nello script.`,
    red: [
      'Porta di assistenza remota del fornitore aperta.',
      'Cartella di esportazione dei dati raggiungibile da chiunque.',
      'Intestazioni che annunciano prodotto e versione.',
    ],
  },
  'chH4-m5|La prova del contrario': {
    why: `Uno strumento che segnala problemi anche dove non ci sono crea **falsi positivi**: allarmi inutili che fanno perdere tempo e, alla lunga, fanno ignorare anche quelli veri. Per questo si prova sempre anche su un sistema **sano**: deve restare zitto.`,
    look: `Leggi il rapporto riga per riga e conta solo quelle che cominciano con ALTO o BASSO. La riga iniziale "Controllo di..." non è un problema.`,
  },
};
