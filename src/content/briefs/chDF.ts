// Briefing del capitolo DF · Analisi forense.
import type { Brief } from '../../game/types';

export const BRIEFS_DF: Record<string, Brief> = {
  'chDF-m1|Il registro': {
    why: `Una prova vale solo se puoi dimostrare che nessuno l'ha cambiata. La catena di custodia registra chi ha preso il disco, quando, dove è stato conservato e la sua impronta al momento dell'acquisizione. Senza questo registro, in tribunale o davanti a un'assicurazione, la tua analisi non conta.`,
    look: `Cerca l'impronta SHA-256 registrata all'acquisizione e annota chi ha fatto ogni passaggio e quando. È il valore con cui confronterai tutte le copie.`,
    red: [
      'Passaggi senza nome, data o firma: buchi nella catena di custodia.',
    ],
  },
  'chDF-m1|Le copie sono identiche?': {
    why: `Si lavora sempre su copie, mai sull'originale. Ma una copia è utile solo se è **identica**: basta un byte cambiato, anche per un montaggio senza protezione, e le conclusioni tratte da quella copia diventano contestabili. Il confronto delle impronte lo verifica in un secondo.`,
    look: `Confronta ogni impronta calcolata con quella del registro. Bastano i primi e gli ultimi caratteri per vedere quale non coincide.`,
    red: [
      'Una copia con impronta diversa dall\'originale: va scartata e rifatta, non "corretta".',
    ],
  },
  'chDF-m2|Chi è davvero?': {
    why: `Un attaccante dà ai suoi programmi nomi innocui per non farli notare. Il nome e l'estensione li sceglie lui; il contenuto invece comincia con una firma che dice il tipo vero. Controllare tutti i file estratti trova il travestimento in un colpo solo.`,
    look: `Per ogni file confronta l'estensione con la descrizione di \`file\`. Cerca quello che si presenta come immagine ma viene descritto come eseguibile.`,
    red: [
      'Estensioni da immagine o documento su file eseguibili (firma ELF o PE).',
      'File eseguibili in cartelle di caricamento, temporanee o dei siti web.',
    ],
  },
  'chDF-m2|Chi comanda?': {
    why: `Un programma malevolo contiene spesso, in chiaro, gli indirizzi con cui comunicare. \`strings\` estrae il testo leggibile da un file binario senza eseguirlo: è un modo sicuro per scoprire il server di comando e controllo, da bloccare e da cercare nei log.`,
    look: `L'output è lungo: cerca stringhe che sembrano nomi di dominio (parole separate da punti) o indirizzi web. Guarda se il nome imita il cliente o un servizio conosciuto.`,
    red: [
      'Domini che imitano il nome del cliente o di servizi innocui (cdn, update, sync).',
      'Percorsi di cartelle nascoste e comandi di sistema dentro un file che dovrebbe essere un\'immagine.',
    ],
  },
  'chDF-m2|Lo conoscono già?': {
    why: `Se il programma è già noto, non devi capire tutto da zero: altri ricercatori hanno già descritto cosa fa, quali tracce lascia e come si rimuove. Confrontare la sua impronta con i bollettini del CERT ti fa risparmiare ore e ti dice cosa cercare ancora.`,
    look: `Calcola l'impronta e cercala nel bollettino: bastano i primi caratteri. Leggi il nome della famiglia nella stessa riga.`,
  },
  'chDF-m3|La timeline del disco': {
    why: `Le date dei file ricostruiscono cosa ha fatto l'attaccante, passo dopo passo: cosa ha scaricato, dove l'ha spostato, quando l'ha eseguito. Filtrare per l'utente compromesso e ordinare per data trasforma migliaia di righe in una storia leggibile.`,
    look: `Ogni riga ha data, tipo di data (M modifica, A accesso, C cambio dei metadati, B creazione), utente e percorso. Segui il file da \`/tmp\` alla copia con nome nuovo, e trova quella con l'accesso all'ora dell'allarme.`,
    red: [
      'Cartelle nascoste (con il punto) dentro `/tmp` o `/dev/shm`.',
      'Programmi con nomi di processi del kernel o di sistema in cartelle utente.',
    ],
  },
  'chDF-m3|La data falsa': {
    why: `Un attaccante può cambiare la data di modifica di un file per farlo sembrare vecchio e innocuo: si chiama timestomping. Ma non tutte le date si cambiano con la stessa facilità. Quando le date dello stesso file non sono coerenti tra loro, quella più difficile da falsificare dice la verità.`,
    look: `Confronta le righe del file di persistenza: la data M e la data C. Ti serve l'anno della data C.`,
    red: [
      'Date di modifica molto vecchie su file comparsi durante l\'incidente.',
      'Data di cambio dei metadati più recente della data di modifica di anni.',
    ],
  },
  'chDF-m3|Cosa ha scritto': {
    why: `La cronologia dei comandi è la prova più diretta: sono le azioni dell'attaccante nell'ordine in cui le ha fatte. Ti dice da dove ha scaricato i suoi strumenti, cosa ha cercato e se ha provato a cancellare le tracce.`,
    look: `Leggi le righe in ordine. Cerca un comando di download (\`wget\`, \`curl\`) e leggi il dominio nell'indirizzo. Guarda anche l'ultima riga.`,
    red: [
      'Download da servizi di condivisione file o da indirizzi IP diretti.',
      '`history -c`, `unset HISTFILE` o cancellazione dei log: tentativi di nascondere le tracce.',
      '`chmod +x` seguito dall\'esecuzione di un file appena scaricato.',
    ],
  },
};
