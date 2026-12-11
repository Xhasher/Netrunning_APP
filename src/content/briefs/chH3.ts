// Briefing del capitolo H3 · Il web dall'altra parte (HTML, codici, robots, cookie, proxy).
import type { Brief } from '../../game/types';

export const BRIEFS_H3: Record<string, Brief> = {
  'chH3-m1|La pagina, senza vestiti': {
    why: `Il browser ti mostra la pagina "vestita": grafica, colori, pulsanti. Ma il server manda un testo, l'**HTML**, che contiene anche cose che il browser non mostra: **commenti** degli sviluppatori, campi nascosti, indirizzi di altre pagine. Leggere l'HTML grezzo è il primo passo per capire cosa un sito rivela senza volerlo.`,
    look: `Scorri il codice e cerca le righe tra \`<!--\` e \`-->\`: sono commenti, visibili a chiunque legga il codice. Leggili tutti: cerca numeri di versione, nomi di prodotti, note dei tecnici.`,
    red: [
      'Commenti con versioni esatte, nomi di server interni, credenziali o "TODO: togliere prima di andare online".',
      'Indirizzi di pagine di amministrazione o di test citati nel codice ma non nei menu.',
    ],
  },
  'chH3-m1|Una pagina che non c\'è': {
    why: `Ogni risposta di un server web ha un **codice di stato** di tre cifre. Saperli leggere ti dice cosa esiste e cosa no senza vedere la pagina. È esattamente come lavorano gli scanner: provano centinaia di indirizzi e guardano solo il codice. Chi difende li legge nei registri per riconoscere chi sta frugando.`,
    look: `Nella prima riga della risposta, dopo \`HTTP/1.1\`, c'è il codice. Ricorda le famiglie: **2xx** tutto bene, **3xx** vai altrove, **4xx** errore di chi chiede (la risorsa non esiste, oppure esiste ma è vietata, oppure serve il login: ogni caso ha il suo numero), **5xx** errore del server.`,
    red: [
      'Nei registri: tanti 404 di fila dallo stesso indirizzo, su nomi come /admin o /backup. È qualcuno che cerca.',
      'Un 403 dove ti aspettavi un 404: la risorsa esiste. Per chi attacca è un indizio, per chi difende un\'informazione regalata.',
    ],
  },
  'chH3-m2|Il cartello "non guardate qui"': {
    why: `Il file \`robots.txt\` dice ai motori di ricerca quali parti del sito **non** indicizzare. Non protegge niente: è un cartello pubblico, e spesso elenca proprio le cartelle che il proprietario vorrebbe nascondere. Per questo è uno dei primi file che chi fa una ricognizione web legge.`,
    look: `Ogni riga \`Disallow:\` indica un percorso. Leggili tutti e chiediti cosa potrebbe contenere ciascuno, giudicando dal nome: \`/admin/\`, \`/backup/\`, \`/old/\` dicono molto.`,
    red: ['Un `robots.txt` che elenca cartelle di amministrazione, esportazioni o backup: il cartello indica il tesoro.'],
  },
  'chH3-m2|La cartella aperta': {
    why: `Una cartella elencata nel \`robots.txt\` può essere ancora **raggiungibile da chiunque**. Se il server mostra l'elenco dei file (si chiama *directory listing*), chiunque può scaricarli. Devi capire **cosa** c'è e se contiene dati personali: è la differenza tra una svista innocua e una fuga di dati.`,
    look: `Nella pagina dell'elenco leggi i nomi dei file. Poi leggi il \`LEGGIMI.txt\`: spiega da dove vengono quei file e se l'esportazione è un'impostazione predefinita. Cerca il file che, dal nome, contiene le prenotazioni. **Non** serve aprire i dati: basta dimostrare che sono lì.`,
    red: [
      'Un elenco di file mostrato dal server (titolo *Index of /...*).',
      'File `.csv`, `.sql` o `.zip` in una cartella pubblica: spesso sono esportazioni di database.',
      'Un\'esportazione automatica "attiva per impostazione predefinita": riguarda tutte le installazioni, non solo questa.',
    ],
  },
  'chH3-m3|Il biscotto del portale': {
    why: `Dopo il login, il sito ti riconosce grazie a un **cookie di sessione**: un codice che il browser rimanda a ogni richiesta. Chi ruba quel codice diventa te, senza bisogno della password. Per questo il cookie va protetto con alcune **opzioni** di sicurezza, che si leggono nell'intestazione \`Set-Cookie\`.`,
    look: `Cerca la riga \`Set-Cookie:\`. La parte prima dell'\`=\` è il nome del cookie, quella dopo il valore. Poi guarda le opzioni separate da \`;\`: dovrebbero esserci \`Secure\`, \`HttpOnly\` e \`SameSite\`. Conta quali mancano.`,
    red: [
      'Manca `Secure`: il cookie viaggia anche in chiaro, su HTTP.',
      'Manca `HttpOnly`: uno script nella pagina (per esempio iniettato da un attacco XSS) può leggerlo.',
      'Manca `SameSite`: altri siti possono far partire richieste a nome tuo.',
      'Un sito con login che usa HTTP invece di HTTPS.',
    ],
  },
  'chH3-m3|Contare fino a mille': {
    why: `Un identificativo di sessione deve essere **impossibile da indovinare**: è l'unica cosa che separa il tuo account da quello di un altro. Confrontando le sessioni di quattro account di prova, creati da te nel laboratorio, puoi capire se il portale le genera a caso o seguendo uno schema prevedibile.`,
    look: `Metti i quattro valori uno sotto l'altro e confrontali: sono lunghi e diversissimi tra loro, oppure c'è una regola che li lega? Se trovi la regola, applicala per ottenere il quinto.`,
    red: [
      'Sessioni corte, numeriche o in sequenza.',
      'Sessioni che contengono dati riconoscibili (il nome utente, la data, un ID) invece di caratteri casuali.',
    ],
  },
  'chH3-m4|Una richiesta, aperta': {
    why: `Un proxy come Burp si mette tra il browser e il sito e ti fa vedere (e modificare) ogni richiesta. Serve a capire **quali dati decide il browser** e quali il server. Ogni valore che arriva dal browser può essere cambiato da chi usa il sito: se il server se ne fida senza controllare, c'è un problema.`,
    look: `La richiesta ha una prima riga (metodo e indirizzo), le intestazioni e a volte un corpo. Cerca i **parametri**: le coppie \`nome=valore\` dopo il \`?\` nell'indirizzo o nel corpo. Chiediti per ognuno: chi decide questo valore? E se lo cambiassi?`,
    red: [
      'Un parametro con un numero che identifica un oggetto (un paziente, un ordine, una fattura): se il server non controlla che sia tuo, è un IDOR.',
      'Identificativi in sequenza: rendono facile provare quelli degli altri.',
    ],
  },
  'chH3-m4|Il campo nascosto': {
    why: `Un campo \`hidden\` non si vede nella pagina, ma il browser lo manda al server insieme al modulo. Chi usa un proxy, o anche solo legge l'HTML, lo vede e lo può cambiare. Se dentro c'è qualcosa che **dovrebbe decidere il server** (un importo da pagare, un ruolo, uno sconto), il sito si fida di chi non dovrebbe.`,
    look: `Nell'HTML del modulo cerca i tag \`<input>\` e guarda l'attributo \`type\`. Quello con \`type="hidden"\` ha anche un \`name\` (il nome) e un \`value\` (il valore). Chiediti: ha senso che sia il browser a mandare questo dato? Dovrebbe deciderlo il server?`,
    red: [
      'Importi, quantità, ruoli (`admin=0`) o permessi in campi nascosti.',
      'Qualunque controllo fatto solo nella pagina e non ripetuto dal server.',
    ],
  },
};
