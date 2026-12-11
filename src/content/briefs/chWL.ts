// Briefing del capitolo WL · Onde e oggetti (wireless, IoT, mobile).
import type { Brief } from '../../game/types';

export const BRIEFS_WL: Record<string, Brief> = {
  // ------------------------------------------------------------------ WL.1
  'chWL-m1|Il fascicolo': {
    why: `In una verifica wireless il contratto dice cosa puoi ascoltare e cosa puoi trasmettere. Le reti dei vicini non sono mai autorizzate, e disturbare una rete (anche per prova) è un reato. Leggere le condizioni prima di guardare i dati è ciò che rende il lavoro legale.`,
    look: `Annota che cosa è stato fatto (solo ascolto o anche trasmissione) e l'elenco dei file: scansione, access point autorizzati, registro del sensore, inventario dei dispositivi.`,
  },
  'chWL-m1|Il lucchetto rotto': {
    why: `Il tipo di cifratura decide quanto è difficile entrare in una rete. WEP si rompe in pochi minuti con strumenti gratuiti: una rete WEP è di fatto una rete aperta. Se collega dispositivi aziendali, è una porta d'ingresso verso tutto il resto.`,
    look: `Nella scansione ogni riga ha BSSID, segnale, canale, cifratura e nome. Cerca quella con WEP nella colonna della cifratura e leggi il nome della rete.`,
    red: [
      'Reti con WEP o WPA (prima versione) in un\'azienda.',
      'Reti di magazzino, produzione o casse con protezioni più deboli di quelle degli uffici.',
    ],
  },
  'chWL-m1|Le reti senza lucchetto': {
    why: `Una rete aperta può essere una scelta (gli ospiti) o un errore (un dispositivo che ha lasciato acceso il suo Wi-Fi di configurazione). Contarle e capire perché ognuna è aperta è parte di ogni verifica: quelle non volute sono ingressi che nessuno sorveglia.`,
    look: `Il numero ti dice quante sono. Poi rileggi le righe con OPN e chiediti per ognuna: è voluta? Fai caso a nomi uguali.`,
    red: [
      'Reti di configurazione di dispositivi (`SETUP`, `CONFIG`, nome del produttore) rimaste accese.',
      'Due reti con lo stesso nome ma protezioni diverse.',
    ],
  },
  'chWL-m1|Due reti con lo stesso nome': {
    why: `Un **evil twin** è un access point falso con lo stesso nome di una rete legittima e un segnale più forte. I telefoni si collegano a lui, e l'attaccante vede o modifica il loro traffico. L'unico modo di riconoscerlo è confrontare il BSSID, l'indirizzo dell'antenna, con l'elenco di quelli installati davvero.`,
    look: `Per ogni riga con quel nome leggi il BSSID e cercalo nell'elenco autorizzato. Guarda anche il segnale e la cifratura: quello falso è spesso più forte e aperto.`,
    red: [
      'Un BSSID sconosciuto con il nome della rete aziendale o ospiti.',
      'Lo stesso nome con un segnale più forte del solito in un punto dove non ci sono antenne.',
    ],
  },
  // ------------------------------------------------------------------ WL.2
  'chWL-m2|La raffica': {
    why: `Per far passare i dispositivi sul gemello cattivo, l'attaccante li butta fuori dalla rete vera con messaggi di disconnessione falsi. Un access point vero non disconnette i suoi clienti a raffica: tanti messaggi in pochi minuti sono la firma dell'attacco.`,
    look: `\`grep -c\` stampa il numero. Poi guarda gli orari di alcune righe: sono sparsi nella giornata o concentrati in pochi minuti?`,
    red: [
      'Raffiche di disconnessioni in pochi minuti.',
      'Disconnessioni seguite da collegamenti a un access point sconosciuto.',
    ],
  },
  'chWL-m2|Il bersaglio': {
    why: `Se l'attacco non colpisce tutti allo stesso modo, il dispositivo più colpito è quello che interessava all'attaccante. Sapere quale è ti dice cosa voleva rubare e dove concentrare la risposta.`,
    look: `La classifica mette in cima il dispositivo con più disconnessioni. Cerca il suo MAC nell'elenco dei clienti e leggi il nome subito dopo.`,
    red: [
      'Terminali di pagamento, tablet di servizio o PC amministrativi colpiti più degli altri.',
    ],
  },
  'chWL-m2|Chi è cascato': {
    why: `Contare i dispositivi che si sono collegati al falso access point dice chi ha avuto il traffico esposto. Per ognuno bisogna valutare cosa ha trasmesso in quei minuti, e avvisare chi lo usava.`,
    look: `Leggi le righe dei collegamenti all'antenna falsa e conta i dispositivi **diversi**, non le righe: lo stesso dispositivo può essersi collegato più volte.`,
  },
  'chWL-m2|La rete ospiti': {
    why: `In una rete ospiti ogni persona deve poter raggiungere Internet, non i dispositivi degli altri. Se l'isolamento tra i client è spento, un ospite malintenzionato può attaccare i telefoni e i portatili degli altri ospiti senza nessun gemello cattivo.`,
    look: `Leggi le impostazioni nel formato \`nome=valore\`. Cerca quella che parla di isolamento dei client e guarda se è spenta.`,
    red: [
      'Reti ospiti senza isolamento tra i client.',
      'Reti ospiti che raggiungono la rete interna dell\'azienda.',
    ],
  },
  // ------------------------------------------------------------------ WL.3
  'chWL-m3|Le password di fabbrica': {
    why: `Le password predefinite dei dispositivi IoT sono stampate nei manuali e raccolte in elenchi pubblici. Programmi automatici le provano su tutto ciò che trovano in rete. Ogni dispositivo con la password di fabbrica è aperto a chiunque lo raggiunga.`,
    look: `awk tiene le righe con \`si\` nel sesto campo e wc le conta. Poi guarda quali sono: telecamere, serrature, elettrodomestici.`,
    red: [
      'Dispositivi con password di fabbrica, soprattutto se raggiungibili da Internet o dalla rete degli uffici.',
    ],
  },
  'chWL-m3|Nel posto sbagliato': {
    why: `Un dispositivo debole fa meno danni se è isolato. Nella stessa rete dei computer di lavoro, invece, diventa un trampolino: chi lo prende arriva dappertutto. Combinare due condizioni (password debole **e** rete sbagliata) trova il rischio più urgente.`,
    look: `awk tiene solo le righe che soddisfano entrambe le condizioni. Leggi il nome del dispositivo e il suo firmware.`,
    red: [
      'Oggetti IoT nella rete degli uffici.',
      'Firmware con versioni sotto 1.0 o mai aggiornati.',
    ],
  },
  'chWL-m3|Firmware vecchio': {
    why: `Il firmware è il software interno di un dispositivo. Se ha una vulnerabilità nota e non è aggiornato, il dispositivo è vulnerabile anche con una password forte. Confrontare le versioni installate con il database delle CVE dice quali vanno aggiornati subito.`,
    look: `Annota la versione di ogni telecamera. Poi guarda il risultato di \`cve\` per ogni versione e conta le telecamere che hanno una versione con vulnerabilità.`,
    red: [
      'Esecuzione di comandi senza password su dispositivi raggiungibili dalla rete.',
    ],
  },
  // ------------------------------------------------------------------ WL.4
  'chWL-m4|Cosa chiede la torcia': {
    why: `Su un telefono, i permessi dicono cosa un'app può fare: leggere messaggi, ascoltare il microfono, conoscere la posizione. Un'app che chiede molto più di quanto serva alla sua funzione è sospetta, soprattutto se installata da una fonte non ufficiale.`,
    look: `Leggi da dove arriva l'app. Poi il conteggio ti dice quanti permessi chiede: confrontalo con quelli che servono davvero per accendere il flash.`,
    red: [
      'App installate da file scaricati da forum o siti invece che dallo store ufficiale.',
      'Molti più permessi di quanti ne servano alla funzione dichiarata.',
    ],
  },
  'chWL-m4|Il permesso che ruba i codici': {
    why: `Molte banche e servizi mandano i codici di verifica per SMS. Un'app che può leggere gli SMS e accedere a Internet può rubare quei codici e superare la verifica in due passaggi. È uno dei profili tipici degli spyware bancari.`,
    look: `Leggi ogni permesso e chiediti cosa permette di fare. Cerca quello che riguarda la lettura dei messaggi di testo e copia la parte dopo \`android.permission.\`.`,
    red: [
      'Permessi su SMS, microfono e posizione precisa in un\'app che non ne ha bisogno.',
      'La combinazione di accesso ai messaggi e accesso a Internet.',
    ],
  },
  'chWL-m4|Il telefono sbloccato': {
    why: `Un telefono con i permessi di root non rispetta più le protezioni del sistema: le app possono leggere i dati delle altre, e i controlli di sicurezza aziendali possono essere aggirati. Per questo una console MDM lo segnala, e va escluso dai dati aziendali.`,
    look: `awk tiene le righe con \`si\` nel quinto campo. Leggi il nome del dispositivo e a chi è assegnato.`,
    red: [
      'Telefoni aziendali con root o jailbreak.',
      'Telefoni con il sistema operativo non aggiornato da mesi.',
    ],
  },
};
