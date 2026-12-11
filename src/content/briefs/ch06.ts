// Briefing del capitolo 06 · Crittografia e password.
import type { Brief } from '../../game/types';

export const BRIEFS_06: Record<string, Brief> = {
  'ch06-m1|Un messaggio "segreto"': {
    why: `Molti credono che un testo illeggibile sia protetto. Il Base64 non protegge niente: è solo un modo di scrivere i dati con caratteri "sicuri" per email e pagine web, e chiunque lo riporta in chiaro senza chiavi. In un'analisi trovi password e token "nascosti" così in configurazioni, cookie e script: riconoscerlo ti fa scoprire segreti esposti.`,
    look: `Il segno del Base64: solo lettere maiuscole e minuscole, cifre, \`+\` e \`/\`, a volte uno o due \`=\` alla fine. Dopo la decodifica cerca nel testo la flag, nel formato che conosci.`,
    red: [
      'Password o chiavi "cifrate" in Base64 dentro file di configurazione o script.',
      'Comandi lunghi in Base64 lanciati da script o da PowerShell: è un modo classico per nascondere cosa fa un programma malevolo.',
    ],
  },
  'ch06-m2|L\'effetto valanga': {
    why: `Un hash è l'impronta digitale di un file: se cambia anche un solo carattere, l'impronta cambia del tutto. È per questo che si usa per accorgersi delle manomissioni: non serve confrontare i file riga per riga, basta confrontare due impronte.`,
    look: `Confronta le due stringhe esadecimali: hanno la stessa lunghezza, ma nessuna somiglianza. Se le impronte di due file fossero "quasi uguali", non potresti fidarti del confronto.`,
  },
  'ch06-m2|Il firmware manomesso': {
    why: `Un aggiornamento scaricato può essere stato modificato lungo la strada o sul sito da cui l'hai preso. Il produttore pubblica le impronte originali: se l'impronta del tuo file non coincide, **non è il file del produttore**, e installarlo vorrebbe dire dare il controllo del dispositivo a qualcun altro.`,
    look: `\`sha256sum -c\` scrive una riga per file con \`OK\` oppure \`FAILED\`. Ti interessa quello che non passa. Poi guarda cosa contiene: cerca righe che scaricano qualcosa da Internet o lo eseguono.`,
    red: [
      'Un file che non corrisponde all\'impronta pubblicata.',
      'Righe come `curl ... | sh` o `wget ... && bash` aggiunte in fondo a uno script di installazione.',
      'Indirizzi che hai già visto in altri incidenti.',
    ],
  },
  'ch06-m3|L\'audit delle impronte': {
    why: `Le password non si salvano in chiaro ma come hash, e l'algoritmo usato fa tutta la differenza: un formato vecchio si attacca a velocità enormi se qualcuno ruba il file. Il prefisso tra \`$\` dice quale algoritmo è stato usato, quindi bastano pochi secondi per trovare gli account deboli.`,
    look: `Ogni riga è \`account:impronta\`. Guarda il prefisso: \`$6$\` è SHA-512, \`$y$\` è yescrypt (moderno), \`$2b$\` è bcrypt. Cerca quello che non appartiene alla famiglia moderna.`,
    red: [
      'Prefissi `$1$` (MD5) o impronte senza prefisso e senza sale.',
      'Due account con la stessa identica impronta: hanno la stessa password.',
      'Un campo password vuoto: si entra senza password.',
    ],
  },
};
