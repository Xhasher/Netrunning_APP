// Briefing della missione "Una riga, più comandi", uguale nelle due campagne (cambiano solo i nomi).
import type { Brief } from '../../game/types';

interface Names {
  /** cartella più profonda, quella intermedia, quella sopra, la radice del percorso */
  deep: string;
  mid: string;
  top: string;
  root: string;
  /** file nella cartella profonda e in quella intermedia */
  note: string;
  index: string;
}

export function chainBriefs(id: string, n: Names): Record<string, Brief> {
  const k = (t: string) => `${id}|${t}`;
  return {
    [k('Tre cartelle in un colpo')]: {
      why: `Le prove di un caso stanno spesso in profondità, cartelle dentro cartelle. Scrivere il percorso intero in un solo \`cd\` è più veloce e, soprattutto, ti fa vedere tutta la strada: sai sempre dove sei rispetto alla home, e non ti perdi a metà.`,
      look: `Dopo il comando guarda il **prompt**: deve mostrare l'intero percorso fino a \`${n.deep}\`. Se compare un errore, controlla ogni pezzo del percorso: basta una lettera sbagliata e la strada non esiste.`,
    },
    [k('Due passi indietro')]: {
      why: `Mentre lavori ti sposti di continuo tra le cartelle di un caso. \`../..\` ti fa risalire di due livelli in un colpo, senza riscrivere il percorso dall'inizio e senza contare i \`cd ..\` uno per uno.`,
      look: `Confronta il prompt prima e dopo: da \`.../${n.deep}\` devi arrivare due livelli sopra. Ogni \`..\` toglie un pezzo dalla fine del percorso.`,
    },
    [k('Uno dopo l\'altro')]: {
      why: `Il \`;\` mette più comandi su una riga: utile quando una sequenza è sempre la stessa (torna a casa, poi guarda). Imparalo anche per riconoscerlo, perché lo troverai nei comandi lasciati da chi entra in un sistema senza permesso.`,
      look: `Guarda che l'elenco mostri il contenuto della cartella giusta: il secondo comando è partito **dalla home**, dove ti ha portato il primo.`,
      red: ['Nei registri di un server, una riga con molti comandi uniti da `;` (scarica un file, rendilo eseguibile, avvialo) è tipica di chi entra e installa qualcosa in fretta.'],
    },
    [k('Sbagliare apposta')]: {
      why: `Su un server vero, un \`cd\` fallito seguito da un comando che cancella file lo esegue **nella cartella sbagliata**, con danni enormi. \`&&\` esiste per questo: il secondo comando parte solo se il primo è riuscito. Lo provi sbagliando di proposito, così vedi la protezione all'opera.`,
      look: `Deve comparire **solo** l'errore di \`cd\` e nessun elenco di file: segno che \`ls\` non è partito. Con \`pwd\` puoi confermare che sei rimasto dov'eri.`,
    },
    [k('Entra e leggi')]: {
      why: `Entrare in una cartella e leggere subito un file è un'azione che farai mille volte. Con \`&&\` la lettura parte solo se sei davvero arrivato nel posto giusto: non leggi per errore un file con lo stesso nome in un'altra cartella.`,
      look: `Il contenuto di \`${n.note}\` deve comparire sotto il comando. Leggilo: ti dice cosa fare dopo. Nota che \`cat\` ha usato un percorso relativo, partendo dalla cartella in cui ti ha portato \`cd\`.`,
    },
    [k('Sali e guarda')]: {
      why: `Salire di un livello e guardarsi intorno è il modo di orientarsi quando non sai dove sta un file: vedi cosa c'è accanto alla cartella da cui vieni. È la stessa mossa che fai quando esplori un sistema sconosciuto.`,
      look: `Nell'elenco devi riconoscere la cartella da cui sei appena uscito (\`${n.deep}\`) e gli altri file dello stesso livello.`,
    },
    [k('Torna e verifica')]: {
      why: `Spostarsi e poi controllare dove sei è un'abitudine da prendere subito. Chi lavora sulle prove non lavora mai "a memoria" sulla cartella corrente: un errore lì rovina tutto quello che viene dopo.`,
      look: `\`pwd\` stampa il percorso completo: deve finire due livelli sopra \`${n.mid}\`. Se finisce altrove, ripercorri a mente i \`..\` che hai usato.`,
    },
    [k('Tre comandi, una riga')]: {
      why: `È la prova finale: una sequenza completa (entra, leggi, torna) che si ferma da sola al primo errore. Così lavorano i professionisti, e così sono scritti gli script affidabili: nessun comando parte in un posto inatteso.`,
      look: `Devi vedere il contenuto del file e poi il prompt di nuovo sulla home (\`~\`). Se il primo \`cd\` fallisce, non deve comparire nient'altro che l'errore.`,
    },
  };
}
