// Briefing del capitolo H2 · Bussare alle porte (rete, perimetro, scansioni, banner, rapporto).
import type { Brief } from '../../game/types';

export const BRIEFS_H2: Record<string, Brief> = {
  'chH2-m1|Il tuo indirizzo': {
    why: `Prima di guardare la rete degli altri devi sapere **dove sei tu**: il tuo indirizzo ti dice in quale rete ti trovi, quindi quali dispositivi puoi raggiungere direttamente. Serve anche per riconoscere te stesso nei registri e nelle scansioni, e per non scambiare il tuo traffico per quello di un altro.`,
    look: `\`ip a\` elenca le **schede di rete**. Cerca la scheda \`eth0\` e la riga che comincia con \`inet\` (IPv4, quattro numeri separati da punti). Ignora \`lo\`: è la scheda "interna", con cui il deck parla con se stesso. Il numero dopo la barra (\`/24\`) indica quanto è grande la rete.`,
  },
  'chH2-m1|L\'indirizzo del portale': {
    why: `Le persone ricordano i nomi, i computer usano i numeri. Il **DNS** traduce un nome in un indirizzo IP. Prima di contattare un dispositivo devi sapere qual è il suo indirizzo, e verificare che il nome punti davvero dove credi: è anche un primo controllo che il bersaglio sia **dentro il perimetro** autorizzato.`,
    look: `Nella risposta di \`nslookup\` ci sono due blocchi: il primo dice quale server DNS ha risposto, il secondo (dopo \`Name:\`) dà l'indirizzo del nome che hai chiesto. Prendi l'indirizzo del secondo blocco.`,
    red: ['Un nome interno che risolve in un indirizzo pubblico sconosciuto: il DNS potrebbe essere stato manomesso.'],
  },
  'chH2-m1|C\'è qualcuno?': {
    why: `\`ping\` è il modo più semplice per chiedere "sei acceso e raggiungibile?". Lo provi su due dispositivi diversi per imparare una lezione importante: una **risposta** vuol dire acceso, ma un **silenzio** non vuol dire spento. Chi conclude troppo presto da un ping manca dispositivi interi.`,
    look: `Per ogni ping guarda le righe di risposta (\`bytes from...\` con il tempo in millisecondi) e il riepilogo finale: \`0% packet loss\` vuol dire che tutte le risposte sono arrivate, \`100% packet loss\` che non ne è arrivata nessuna.`,
  },
  'chH2-m2|Il foglio del perimetro': {
    why: `Una scansione su un sistema che non sei autorizzato a toccare è un reato, anche se non fai danni. Il **foglio del perimetro** dice esattamente quali indirizzi puoi scansionare e quali no. Lo si legge **prima** di qualunque comando di rete, e lo si tiene a portata di mano per tutto il lavoro.`,
    look: `Cerca la rete autorizzata, scritta in **notazione CIDR** (un indirizzo seguito da \`/\` e un numero). Leggi anche le righe sulle **esclusioni**: quelle valgono quanto le autorizzazioni.`,
    red: ['Un bersaglio che "sembra" collegato al caso ma non compare nel perimetro: non si tocca.'],
  },
  'chH2-m2|Chi c\'è nel laboratorio': {
    why: `Prima di cercare le porte aperte di un dispositivo devi sapere **quali dispositivi esistono**. La scoperta degli host (\`-sn\`, senza scansione delle porte) è leggera e veloce: ti dà la mappa della rete autorizzata. Il ping da solo ti ha già ingannato una volta; nmap usa più metodi insieme.`,
    look: `Nell'output ogni dispositivo trovato ha una riga \`Nmap scan report for...\`. In fondo c'è il riepilogo con il numero di **hosts up**. Controlla se compare anche il portale, che al ping non rispondeva.`,
    red: ['Un dispositivo acceso che non compare in nessun inventario: un apparecchio dimenticato o messo lì da qualcuno.'],
  },
  'chH2-m2|La tentazione': {
    why: `Non è un esercizio tecnico, è un esercizio di **giudizio**. In un lavoro vero arriverà sempre il momento in cui un bersaglio fuori perimetro sembra la scorciatoia verso la prova decisiva. Cosa decidi lì determina se il tuo lavoro regge o se diventa un reato che distrugge tutto il caso.`,
    look: `Rileggi il foglio del perimetro che hai appena letto: il server degli aggiornamenti è citato? In che modo? La risposta è lì, non nel terminale.`,
    red: ['"Nessuno se ne accorge" non è un criterio: i registri del server ricorderanno il tuo indirizzo.'],
  },
  'chH2-m3|Bussare a tutte le porte': {
    why: `Ogni **porta aperta** è un servizio che accetta connessioni da fuori, quindi una possibile porta d'ingresso. Contarle e riconoscerle è il primo passo per capire la **superficie d'attacco** di un dispositivo: più porte, più cose da difendere.`,
    look: `Nella tabella ogni riga ha tre colonne: \`PORT\` (numero e protocollo), \`STATE\` (\`open\` vuol dire che qualcosa risponde) e \`SERVICE\` (il servizio che di solito usa quella porta, **indovinato** dal numero). Conta le righe \`open\` e chiediti, per ognuna, se ha senso su un portale di prenotazioni.`,
    red: [
      'Porte di accesso remoto vecchie e senza cifratura (telnet, 23 o varianti come 2323).',
      'Porte non standard aperte su un dispositivo che dovrebbe fare una cosa sola.',
    ],
  },
  'chH2-m3|Chi risponde?': {
    why: `Il nome del servizio nella scansione precedente era solo un'ipotesi basata sul numero di porta. Con \`-sV\` nmap **parla** con ogni servizio e si fa dire che programma è e in che **versione**. La versione è decisiva: è quella che si confronta con gli elenchi di vulnerabilità note.`,
    look: `Guarda la colonna \`VERSION\`: per ogni porta il nome del prodotto e il numero di versione. Cerca il servizio con un nome legato a MedNet e alla parola *Remote* o *Assist*. Annota anche le versioni degli altri programmi.`,
    red: [
      'Servizi di assistenza remota del fornitore raggiungibili da chiunque sia in rete.',
      'Versioni vecchie di anni (per esempio OpenSSH 7.x, Apache 2.4.18): si portano dietro tutte le falle scoperte dopo.',
    ],
  },
  'chH2-m4|La porta dei tecnici': {
    why: `Molti servizi, appena ti colleghi, si presentano con un **banner**: un messaggio di benvenuto che spesso dice il nome del prodotto, la versione e a volte molto di più. Leggerlo è il modo più semplice e meno invasivo per sapere con cosa hai a che fare, senza tentare nessun accesso.`,
    look: `\`nc\` apre una connessione grezza e ti mostra quello che il servizio scrive. Leggi tutte le righe del banner: cerca la parola *utente* o *user* e qualunque riferimento alle **credenziali**.`,
    red: [
      'Un banner che dichiara l\'utente predefinito.',
      'Un banner che dice dove trovare la password: chi lo ha scritto non pensava che qualcuno di estraneo si sarebbe collegato.',
    ],
  },
  'chH2-m4|Le intestazioni del sito': {
    why: `Un server web, in ogni risposta, manda delle **intestazioni** (*headers*) prima della pagina. Alcune dicono quale programma e quale versione stanno sotto. Per chi attacca è la prima informazione da cercare; per chi difende è un'informazione da **non regalare**. \`curl -I\` chiede solo le intestazioni, senza scaricare la pagina.`,
    look: `Ogni riga è \`Nome: valore\`. Cerca \`Server:\` (il server web) e soprattutto \`X-Powered-By:\` (l'applicazione). Confronta la versione con quella che hai visto nei file della clinica.`,
    red: ['Intestazioni che dichiarano prodotto e versione esatta: si chiama *information disclosure*, e rende facile cercare falle note.'],
  },
  'chH2-m4|Sezione 7': {
    why: `Il banner ha indicato un documento. Ora devi capire se l'informazione era **pubblica**: se la password del servizio di assistenza è scritta in un manuale che chiunque può scaricare, l'attacco non ha richiesto nessuna abilità, e la responsabilità è di chi l'ha pubblicata. È anche la prova più solida: viene da una **fonte aperta** di MedNet stessa.`,
    look: `Vai alla sezione indicata dal banner e cerca le credenziali del servizio di assistenza. Leggi anche le frasi intorno: dicono se la password si può cambiare e se è uguale per tutti.`,
    red: ['Credenziali "comuni a tutte le installazioni, non modificabili": chi le conosce entra ovunque.'],
  },
  'chH2-m5|Le righe del rapporto': {
    why: `Una scoperta che non è scritta in modo chiaro non serve a nessuno. Il rapporto è il **prodotto** del tuo lavoro: chi lo legge (la clinica, un giornalista, un avvocato) deve capire cosa non va, dove, quanto è grave e come lo hai visto, senza dover rifare tutto da capo.`,
    look: `Dopo aver scritto, rileggi con \`cat\`. Ogni riga deve avere: la **gravità** (ALTO, MEDIO, BASSO), il **dove** (dispositivo e porta), il **cosa** e la **prova**. Controlla di aver usato \`>\` solo per la prima riga: un \`>\` in più cancella quelle precedenti.`,
  },
  'chH2-m5|E io, cosa espongo?': {
    why: `Chi indaga è un bersaglio. Dopo aver guardato le porte degli altri, guardi le tue: ogni porta in ascolto sul tuo deck è un modo per entrarci. Se ne trovi una che non hai aperto tu, qualcuno è passato di lì.`,
    look: `\`ss -tlnp\` mostra solo le porte TCP **in ascolto**. Nella colonna \`Local Address:Port\` leggi il numero dopo i due punti; nell'ultima colonna il programma che la tiene aperta. Per ogni porta chiediti: so perché è aperta?`,
    red: [
      'Una porta in ascolto che non sai spiegare.',
      'Un programma con un nome strano, o lanciato da `/tmp`, che tiene aperta una porta.',
      'Un servizio in ascolto su `0.0.0.0` (tutte le schede) quando dovrebbe ascoltare solo su `127.0.0.1`.',
    ],
  },
};
