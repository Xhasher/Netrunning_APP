// Briefing del capitolo 13 · Cloud e carriera.
import type { Brief } from '../../game/types';

export const BRIEFS_13: Record<string, Brief> = {
  'ch13-m1|Il bucket': {
    why: `Nel cloud un solo campo sbagliato in una policy rende pubblico uno storage intero. È una delle cause più frequenti di fughe di dati: nessun attacco, solo qualcuno che trova il nome e scarica tutto. Leggere le policy degli storage è il primo controllo di ogni verifica cloud.`,
    look: `Nella policy cerca il blocco con \`"Effect": "Allow"\` e \`"Principal": "*"\`, poi guarda la riga \`Resource\`: il nome del bucket è tra \`arn:aws:s3:::\` e la barra.`,
    red: [
      '`"Principal": "*"` su storage che contengono dati di clienti, backup o log.',
      'Azioni di scrittura (`s3:PutObject`) concesse a chiunque.',
    ],
  },
  'ch13-m1|La chiave nel codice': {
    why: `Una chiave di accesso cloud nel repository permette a chiunque la trovi di agire con i permessi di quell'account: leggere dati, creare macchine per minare criptovalute, cancellare tutto. Anche se il file viene tolto dopo, la chiave resta nella cronologia e va revocata.`,
    look: `\`ls -a\` mostra anche i file nascosti, che cominciano con un punto. grep stampa la riga con la chiave: il nome del file è quello che hai cercato.`,
    red: [
      'Stringhe che cominciano con `AKIA` (chiavi AWS) nel codice o nei file di configurazione.',
      'File di configurazione con segreti dentro il repository.',
    ],
  },
  'ch13-m2|Il tuo primo alias': {
    why: `In un turno al SOC ripeti le stesse catene di comandi decine di volte. Un alias le trasforma in una parola: meno errori di battitura, più tempo per pensare a cosa significa il risultato.`,
    look: `Dopo aver creato l'alias, scrivilo da solo e poi in una pipe: deve dare lo stesso risultato della catena completa.`,
  },
  'ch13-m2|Promemoria': {
    why: `Nessun professionista ricorda tutte le opzioni di tutti i comandi. Avere un promemoria veloce, e soprattutto costruirne uno tuo, ti fa lavorare in fretta anche sotto pressione, durante un incidente.`,
    look: `Scorri il promemoria e cerca i comandi che usi di più. Annota quelli che non ricordavi: sono i primi da mettere nel tuo.`,
  },
  'ch13-m3|Controlla il piano': {
    why: `Un laboratorio di esercitazione contiene macchine piene di falle apposta. Se una di queste finisce sulla rete di casa, chiunque o qualsiasi malware su un altro dispositivo può attaccarla e usarla come base. Le macchine vulnerabili stanno sempre su una rete isolata.`,
    look: `Per ogni macchina guarda il tipo di rete: \`interna\` o \`host-only\` restano nel laboratorio, \`bridge\` mette la macchina sulla rete di casa. Cerca quella vulnerabile collegata nel modo sbagliato.`,
    red: [
      'Macchine volutamente vulnerabili in modalità bridge o con accesso a Internet.',
    ],
  },
  'ch13-m4|Scrivi la sintesi': {
    why: `La direzione non legge i dettagli tecnici: legge la sintesi e decide. Se la sintesi non dice in parole semplici qual è il rischio e cosa fare per primo, il lavoro tecnico migliore resta in un cassetto.`,
    look: `Rileggi come se fossi Mama: nella sintesi capisci cosa rischi? I risultati sono uno per riga, dal più grave? Le raccomandazioni sono in ordine di priorità?`,
  },
};
