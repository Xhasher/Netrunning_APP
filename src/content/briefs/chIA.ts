// Briefing del capitolo IA · Agenti fuori controllo.
import type { Brief } from '../../game/types';

export const BRIEFS_IA: Record<string, Brief> = {
  // ------------------------------------------------------------------ IA.1
  'chIA-m1|Il fascicolo': {
    why: `Prima di analizzare un registro devi sapere com'è fatto: quale campo è l'ora, quale l'indirizzo, quale la pagina, quale lo user agent. Se sbagli colonna, ogni conteggio successivo è sbagliato e accusi la persona sbagliata.`,
    look: `Annota la posizione di ogni campo del registro, in particolare l'indirizzo, la richiesta, il codice di risposta e lo user agent. Guarda anche quali altri file ti ha lasciato il cliente.`,
  },
  'chIA-m1|Chi ha bussato di più': {
    why: `Un agente IA che raccoglie dati fa molte più richieste di una persona, perché non si stanca e non legge. Contare le richieste per indirizzo porta in cima il candidato più probabile. Da solo non è una prova: dietro un indirizzo può esserci un ufficio intero.`,
    look: `La prima riga della classifica ha il conteggio più alto. Confronta il suo numero con quelli sotto: è un po' più alto o di un altro ordine di grandezza?`,
    red: [
      'Un indirizzo con decine di volte le richieste di un visitatore normale, in pochi minuti.',
    ],
  },
  'chIA-m1|La firma': {
    why: `Lo user agent è il nome con cui un programma si presenta al server. I browser veri cominciano quasi tutti con "Mozilla/5.0"; librerie di programmazione e strumenti per agenti hanno nomi propri. Può essere falsificato, ma spesso chi automatizza non si prende la briga di farlo.`,
    look: `Leggi l'ultimo campo tra virgolette. Dopo il nome della libreria HTTP c'è il nome del programma che la sta usando: ti serve senza il numero di versione.`,
    red: [
      'User agent di librerie (python-requests, httpx, curl, Go-http-client) su pagine pensate per persone.',
      'User agent vuoti o generici.',
    ],
  },
  'chIA-m1|Il ritmo': {
    why: `Il ritmo delle richieste è una delle prove più forti di automazione, ed è difficile da nascondere. Una persona legge, si distrae, torna indietro: i suoi intervalli sono irregolari. Un programma lavora a intervalli fissi e brevi, anche per centinaia di richieste.`,
    look: `Calcola la differenza tra un orario e il successivo, per l'agente e per la persona. Guarda se gli intervalli dell'agente sono sempre uguali.`,
    red: [
      'Intervalli identici tra le richieste per minuti interi.',
      'Pagine aperte più in fretta di quanto una persona possa leggerle.',
    ],
  },
  'chIA-m1|Cosa si è portato via': {
    why: `Il danno non si misura in richieste ma in dati. Un utente normale vede solo la propria scheda; chi ne scarica molte, in ordine, sta copiando l'archivio. Il numero di schede è quello che finirà nella notifica di violazione: quante persone sono state colpite.`,
    look: `\`grep -c\` stampa un numero. Poi guarda alcune righe: i numeri delle schede crescono di uno alla volta? È il segno di un'enumerazione.`,
    red: [
      'Identificativi consecutivi richiesti in fila dallo stesso indirizzo.',
      'Accesso a schede di altri utenti da un account che dovrebbe vedere solo la propria.',
    ],
  },
  // ------------------------------------------------------------------ IA.2
  'chIA-m2|La pagina che non esiste': {
    why: `Una pagina trappola è un percorso che nessuna persona ha motivo di visitare: nessun menu ci porta. Elencarla in robots.txt è un'esca per i programmi che leggono quel file in cerca di posti interessanti. Chi ci entra si rivela da solo.`,
    look: `Leggi le righe Disallow. Chiediti, per ognuna: questa pagina serve a qualcuno, o è stata messa lì solo per vedere chi ci va?`,
  },
  'chIA-m2|Chi è caduto nella trappola': {
    why: `Ogni visita alla pagina trappola è un segnale: nessun utente normale ci arriva. Contare gli indirizzi distinti ti dice quanti programmi curiosi hanno abboccato, e confrontarli con gli altri sospetti conferma chi è l'agente.`,
    look: `L'output è un elenco senza doppioni. Contali e guarda chi sono: riconosci l'indirizzo dell'agente? L'altro chi è, e a che ora è passato?`,
    red: [
      'Qualsiasi visita a una pagina trappola: nessuno ci finisce per caso.',
    ],
  },
  'chIA-m2|L\'esca morsa': {
    why: `Un honeytoken è un dato finto (una chiave, una password, un documento) che nessuno dovrebbe usare. Quando qualcuno lo usa, l'allarme è certo: niente falsi positivi. In più ti dice **dove** è entrato l'attaccante, cioè quale file ha letto.`,
    look: `Ogni riga dell'allarme ha l'ora, l'evento e il file. Ti serve il percorso del file che conteneva l'esca. Guarda anche quanto tempo passa tra il download e il tentativo d'uso.`,
    red: [
      'Un honeytoken usato pochi secondi dopo essere stato letto: un programma, non una persona.',
    ],
  },
  // ------------------------------------------------------------------ IA.3
  'chIA-m3|Con chi è entrato': {
    why: `Se l'agente ha scaricato pagine riservate, si è autenticato. Trovare l'account usato è fondamentale: bloccare l'indirizzo non basta se le credenziali funzionano ancora da qualsiasi altro indirizzo.`,
    look: `Guarda i codici di risposta dei login: tanti rifiutati e uno accettato. Leggi l'utente della riga accettata. Nota anche quanti utenti diversi sono stati provati e in quanto tempo.`,
    red: [
      'Molti utenti diversi provati in pochi secondi: credential stuffing con password rubate altrove.',
      'Un login riuscito al termine di una serie di rifiuti dallo stesso indirizzo.',
    ],
  },
  'chIA-m3|Il primo blocco': {
    why: `Bloccare l'indirizzo è la prima mossa di contenimento: ferma subito il furto in corso. Non è la soluzione definitiva, perché un agente può cambiare indirizzo in pochi minuti, ma fa guadagnare tempo per le contromisure vere.`,
    look: `ufw deve rispondere che la regola è stata aggiunta. Puoi verificare con \`sudo ufw status\`.`,
  },
  'chIA-m3|Ritorna': {
    why: `Un agente bloccato su un indirizzo riparte da un altro, spesso passando da proxy residenziali che sembrano connessioni di casa. Per questo si cerca la sua **firma** (lo user agent, l'account usato) e non solo l'indirizzo: è la prova che il blocco per indirizzo da solo non basta.`,
    look: `L'output elenca gli indirizzi distinti con la stessa firma. Contali e guarda di che tipo sono: indirizzi di data center o di reti domestiche?`,
    red: [
      'Lo stesso user agent e lo stesso account da indirizzi nuovi subito dopo un blocco.',
      'Indirizzi di reti domestiche che fanno richieste automatiche: proxy residenziali.',
    ],
  },
  'chIA-m3|Dove sono andati i dati': {
    why: `Sapere che i dati sono stati letti non basta: bisogna sapere se sono **usciti**, e verso dove. Un server del portale che spedisce all'esterno un volume enorme, durante l'attacco, è la prova dell'esfiltrazione e ti dà l'indirizzo dove sono finiti.`,
    look: `L'ultima riga dopo l'ordinamento è quella con più byte. Leggi la destinazione e l'ora, e confrontala con il traffico normale: database interno, aggiornamenti.`,
    red: [
      'Grandi volumi verso indirizzi esterni sconosciuti, soprattutto di notte.',
      'Traffico in uscita che coincide con l\'orario di un attacco.',
    ],
  },
  // ------------------------------------------------------------------ IA.4
  'chIA-m4|Mettere al sicuro': {
    why: `Per trovare i colpevoli servono prove che reggano: copie dei registri, con l'impronta calcolata subito. Se qualcuno contesta che i registri siano stati modificati, ricalcoli l'impronta e dimostri che il file è lo stesso bit per bit.`,
    look: `Il file delle impronte deve avere una riga per ogni registro copiato. Con \`&&\` la riga si ferma al primo errore: se manca un file, non viene creato un elenco incompleto.`,
  },
  'chIA-m4|Collegare gli indizi': {
    why: `Un indirizzo IP da solo non indica un colpevole: può essere un proxy, una macchina violata, un servizio condiviso. I collegamenti forti sono quelli che non si condividono con migliaia di sconosciuti: lo stesso server di raccolta in più furti, lo stesso conto di pagamento. È così che si arriva a un gruppo.`,
    look: `Leggi la riga che riguarda la destinazione dei dati e il nome del gruppo. Poi leggi le altre righe del feed e chiediti quali indicatori sono deboli (condivisi da molti) e quali forti.`,
  },
  'chIA-m4|La segnalazione': {
    why: `Chi difende raccoglie e conserva le prove; chi può arrivare al nome del colpevole sono il fornitore del servizio IA, i provider e la polizia. Una segnalazione chiara, con indirizzi, account, destinazione e orari, permette loro di agire in fretta. Con dati personali coinvolti, scattano anche gli obblighi verso il Garante.`,
    look: `Rileggi la segnalazione: ci sono l'indirizzo dell'agente, l'account usato e la destinazione dei dati? Ci sono gli orari e il riferimento alle impronte delle prove?`,
  },
};
