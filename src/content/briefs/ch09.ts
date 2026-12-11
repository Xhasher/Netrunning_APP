// Briefing del capitolo 09 · Reti avanzate (strati, sottoreti, catture, chiavi, difese di rete).
import type { Brief } from '../../game/types';

export const BRIEFS_09: Record<string, Brief> = {
  // ------------------------------------------------------------------ 09.1
  'ch09-m1|I tuoi vicini': {
    why: `Nella rete locale i dispositivi si parlano usando l'indirizzo MAC, la "targa" della scheda di rete. La tabella dei vicini dice quale MAC risponde a ogni indirizzo IP. Conoscere il MAC vero del router serve a due cose: riconoscere dispositivi non autorizzati e accorgersi se qualcuno si sta **spacciando** per il router.`,
    look: `Ogni riga ha un indirizzo IP, \`lladdr\` e il MAC (sei coppie di caratteri separate da \`:\`). Trova la riga del router e copia il MAC.`,
    red: [
      'Due indirizzi IP diversi con lo stesso MAC: qualcuno sta facendo ARP spoofing per mettersi in mezzo.',
      'Il MAC del router che cambia all\'improvviso.',
      'Un MAC che non compare nell\'inventario dei dispositivi.',
    ],
  },
  'ch09-m1|La strada': {
    why: `La tabella di instradamento decide dove va ogni pacchetto. Il default gateway è il punto da cui passa tutto il traffico verso Internet: chi lo controlla può leggerlo o deviarlo. Saper leggere questa tabella ti fa capire da dove escono i dati e dove conviene mettere i controlli.`,
    look: `La riga \`default via\` indica il gateway. Le altre righe elencano le reti raggiungibili direttamente, senza passare dal router.`,
    red: [
      'Un default gateway diverso da quello atteso: il traffico potrebbe passare da una macchina dell\'attaccante.',
      'Rotte aggiunte verso reti sconosciute.',
    ],
  },
  // ------------------------------------------------------------------ 09.2
  'ch09-m2|La calcolatrice': {
    why: `Le sottoreti decidono chi può parlare con chi. Per dividere una rete (ospiti da una parte, casse dall'altra) devi sapere quanti dispositivi entrano in ogni pezzo e dove finisce uno e comincia il successivo. Un errore di calcolo mette due dispositivi che dovevano stare separati nella stessa rete.`,
    look: `ipcalc mostra l'indirizzo di rete, il broadcast, il primo e l'ultimo host utilizzabile e il numero di host. Ti serve quest'ultimo, per la rete più piccola.`,
  },
  'ch09-m2|Dentro o fuori?': {
    why: `In un test autorizzato lo **scope** è scritto in notazione CIDR. Toccare un indirizzo fuori dallo scope vuol dire attaccare qualcuno che non ti ha dato il permesso: è un reato, anche se succede per un errore di calcolo. Prima di ogni scansione si verifica.`,
    look: `Guarda HostMin e HostMax: sono il primo e l'ultimo indirizzo compresi. Confronta l'ultimo numero dell'indirizzo da verificare con questi due limiti.`,
  },
  'ch09-m2|La bozza di Luca': {
    why: `Segmentare una rete serve solo se ogni dispositivo finisce nel segmento giusto. Un dispositivo che gestisce pagamenti nella rete degli ospiti è raggiungibile da chiunque si colleghi al Wi-Fi del locale. Rivedere il piano prima di configurare costa due minuti; scoprirlo dopo un furto di carte costa molto di più.`,
    look: `Per ogni dispositivo confronta il terzo numero del suo indirizzo con quello del segmento a cui dovrebbe appartenere. Cerca un dispositivo delicato finito nel segmento sbagliato.`,
    red: [
      'Dispositivi di pagamento o amministrazione nella stessa rete degli ospiti.',
      'Telecamere e dispositivi smart nella rete dei computer di lavoro.',
    ],
  },
  // ------------------------------------------------------------------ 09.3
  'ch09-m3|Apri la cattura': {
    why: `Una cattura di rete è la registrazione di tutto quello che è passato sul cavo. È la prova più completa che esista: mostra chi ha parlato con chi, quando, su quale porta e, se non c'è cifratura, anche cosa si sono detti. Prima di cercare qualcosa, la si legge per capirne il ritmo normale.`,
    look: `Ogni riga ha ora, sorgente e destinazione (indirizzo.porta), i flag TCP tra parentesi quadre e la lunghezza. Riconosci la domanda DNS, l'handshake \`[S]\`, \`[S.]\`, \`[.]\` e il traffico sulla 443.`,
    red: [
      'Molte righe quasi identiche che cambiano solo la porta di destinazione.',
    ],
  },
  'ch09-m3|In chiaro': {
    why: `Una password che viaggia senza cifratura la legge chiunque sia sulla stessa rete: un cliente sul Wi-Fi, un dispositivo compromesso, chi fa ARP spoofing. Trovare credenziali in chiaro in una cattura è una delle segnalazioni più gravi e più facili da correggere.`,
    look: `Leggi la riga trovata: guarda la porta di destinazione e il testo della richiesta. Il protocollo si riconosce dal numero di porta e dalla forma della richiesta (\`POST /... \`).`,
    red: [
      'Parole come `password`, `pass=`, `Authorization: Basic` leggibili in una cattura.',
      'Pannelli di amministrazione raggiungibili solo sulla porta 80.',
    ],
  },
  'ch09-m3|Chi bussa a tutte le porte?': {
    why: `Una scansione SYN manda la prima metà dell'handshake a tante porte per vedere quali rispondono. Dentro una rete locale è il segno che qualcuno sta esplorando i dispositivi in cerca di servizi da attaccare. Trovare la sorgente e confrontarla con l'inventario dice se è un collega o un intruso.`,
    look: `Il conteggio mette accanto a ogni sorgente il numero di SYN mandati. La sorgente appare come \`indirizzo.porta\`: togli l'ultima parte. Poi cerca quell'indirizzo nella tabella dei vicini.`,
    red: [
      'Molti SYN verso porte diverse dello stesso dispositivo in pochi istanti.',
      'Risposte `[R.]` in massa: le porte chiuse che rispondono a una scansione.',
      'Una sorgente che non compare nell\'inventario dei dispositivi.',
    ],
  },
  // ------------------------------------------------------------------ 09.4
  'ch09-m4|La tua coppia di chiavi': {
    why: `Con le chiavi SSH non mandi nessuna password in rete: dimostri di possedere la chiave privata. Ma tutto si basa sul fatto che **solo tu** possa leggerla. Se un altro utente del sistema può copiarla, può entrare dovunque entri tu. Per questo i permessi del file sono la prima cosa da controllare.`,
    look: `In \`ls -l\` confronta la chiave privata (senza estensione) con quella pubblica (\`.pub\`): la pubblica può essere letta da tutti, la privata no. Leggi i nove caratteri dei permessi della privata.`,
    red: [
      'Chiavi private leggibili da gruppo o altri.',
      'Chiavi private senza passphrase su macchine condivise.',
      'Chiavi private copiate in cartelle pubbliche, repository o backup non protetti.',
    ],
  },
  // ------------------------------------------------------------------ 09.5
  'ch09-m5|Il log del proxy': {
    why: `Il proxy blocca i siti pericolosi, ma un blocco non chiude il caso. Una persona che clicca un link sbagliato ci prova una volta; un computer che tenta **più volte, a intervalli regolari**, lo stesso dominio di malware ha quasi certamente un programma infetto che cerca di chiamare casa.`,
    look: `Tra le righe bloccate guarda la categoria e conta quante volte compare lo stesso computer verso lo stesso dominio. Poi guarda gli orari: sono regolari?`,
    red: [
      'Tentativi ripetuti verso un dominio classificato come malware, anche se bloccati.',
      'Lo stesso computer che prova anche altre destinazioni non bloccate.',
    ],
  },
  'ch09-m5|Gli allarmi della notte': {
    why: `Un IDS produce molti allarmi, e la maggior parte non è grave. Il triage comincia dalla priorità: si guardano prima quelli che la regola stessa considera più pericolosi, si decide se sono incidenti, poi si scende. Contarli ti dice quanto lavoro urgente hai davanti.`,
    look: `Ogni allarme ha un campo \`[Priority: N]\`. Conta solo quelli con il valore più alto, cioè il numero più piccolo. Attento a non contare anche le priorità che contengono quella cifra in un altro punto.`,
  },
  'ch09-m5|La regola del collega': {
    why: `Una regola IDS scritta male non vede l'attacco o, al contrario, suona per ogni connessione normale. Saper leggere una regola ti fa capire **cosa** sta sorvegliando davvero: quale traffico, in quale direzione, su quale porta, con quale contenuto.`,
    look: `Una regola ha la forma \`azione protocollo sorgente porta -> destinazione porta (opzioni)\`. La porta di destinazione è il numero subito dopo la freccia e la destinazione. Leggi anche \`content:\` per sapere quale testo cerca.`,
    red: [
      'Traffico dalla rete interna verso Internet su porte non standard, con un percorso fisso e un identificativo.',
    ],
  },
};
