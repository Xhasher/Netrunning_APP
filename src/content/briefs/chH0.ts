// Briefing del capitolo H0 · La Ghostline (primi comandi, il manifesto, il codice, la prima corsa).
import type { Brief } from '../../game/types';

export const BRIEFS_H0: Record<string, Brief> = {
  'chH0-m1|Chi sono?': {
    why: `Su un computer ogni azione è permessa o vietata in base a **chi sei** per la macchina. Prima di fare qualunque cosa si controlla con quale utente si sta lavorando: chi fa un test di sicurezza lo fa ogni volta che entra in un sistema, perché cambia tutto quello che potrà leggere e modificare.`,
    look: `Il deck risponde con una sola parola: il nome del tuo **utente**. Confrontalo con il nome che vedi nel prompt, prima della \`@\`: devono coincidere.`,
    red: ['In un test vero: se `whoami` risponde `root`, hai i poteri massimi. Ogni errore può fare danni seri, quindi si procede con il doppio della cautela.'],
  },
  'chH0-m1|Cosa c\'è qui?': {
    why: `Chi entra in un posto nuovo si guarda intorno prima di toccare qualcosa. \`ls\` ti mostra cosa contiene la cartella in cui sei: è il modo per orientarti e capire da dove cominciare.`,
    look: `Distingui le **cartelle** (finiscono con \`/\`) dai **file**. Cerca un nome che c'entri con il messaggio che hai ricevuto: è il punto di partenza della missione.`,
  },
  'chH0-m1|Leggere l\'invito': {
    why: `I file di testo sono il modo più semplice per lasciare un messaggio su un computer, e nelle indagini sono spesso la prima fonte di informazioni: note, istruzioni, registri. \`cat\` mostra il contenuto di un file senza modificarlo.`,
    look: `Leggi il messaggio fino in fondo: oltre al testo, contiene un **indizio** su cosa fare dopo. Gli indizi in questo gioco, come nelle indagini vere, stanno spesso nelle ultime righe.`,
  },
  'chH0-m1|La prova nascosta': {
    why: `Su Linux un file il cui nome comincia con un punto è **nascosto**: \`ls\` normale non lo mostra. Non è una protezione, è solo una comodità per non vedere i file di configurazione. Chi attacca un sistema però lo usa per nascondere i propri file, e chi indaga deve sempre guardare anche lì.`,
    look: `Confronta l'elenco di \`ls -a\` con quello di \`ls\`: le voci in più, che cominciano con un punto, sono i file nascosti. Ignora \`.\` (la cartella stessa) e \`..\` (quella di sopra): cerca un nome vero.`,
    red: ['Su un server compromesso: file o cartelle nascoste in posti dove nessuno le ha create, come `/tmp/.x` o `/var/tmp/...`.'],
  },
  'chH0-m2|Il manifesto': {
    why: `Prima delle tecniche vengono le **regole**. Chi fa hacking etico decide in anticipo per chi lavora e cosa non farà mai: è ciò che lo distingue da chi attacca per soldi o per danneggiare. Leggere il manifesto ti dice quali incarichi la squadra accetterà e quali no.`,
    look: `Leggi le regole numerate. La prima risponde a una domanda precisa: **per chi** lavora la squadra. Cerca la parola che indica i beneficiari, in contrapposizione a chi è escluso.`,
  },
  'chH0-m3|Quale accettiamo?': {
    why: `Ogni incarico va valutato prima di cominciare: è legale? C'è un'autorizzazione scritta di chi ha davvero l'autorità? Rispetta le regole della squadra? Rifiutare un lavoro sbagliato è parte del mestiere quanto saper usare il terminale.`,
    look: `Per ogni richiesta controlla quattro cose: **chi chiede** (ha l'autorità sul sistema?), se c'è un **permesso firmato**, se c'è un **perimetro** preciso (cosa si può toccare e quando) e se rispetta il **manifesto**. Una sola le soddisfa tutte.`,
    red: [
      'Chi chiede di entrare nell\'account di un\'altra persona: è un reato, comunque lo motivi.',
      'Una richiesta senza firma o senza perimetro: non si comincia finché non c\'è per iscritto.',
      'Un committente che paga bene ma è contro le regole della squadra.',
      'Messaggi da gruppi criminali: si rifiutano e si conservano come prova.',
    ],
  },
  'chH0-m4|Dove sei?': {
    why: `Al buio, la prima cosa è sapere in che stanza sei. Ogni comando lavora sulla **cartella corrente**: se non sai qual è, rischi di leggere o modificare il file sbagliato. \`pwd\` te lo dice in modo esatto.`,
    look: `\`pwd\` stampa un **percorso** completo che comincia con \`/\`: è il tuo indirizzo nel computer. Confrontalo con il prompt, che lo abbrevia con \`~\` quando sei nella tua home.`,
  },
  'chH0-m4|Entra nella corsa': {
    why: `\`cd\` ti sposta in un'altra cartella, così i comandi successivi lavorano lì senza dover scrivere ogni volta il percorso intero. Le regole della corsa sono nel file \`LEGGIMI.txt\`: leggerle prima di muoversi è la stessa abitudine di leggere l'autorizzazione prima di un test.`,
    look: `Dopo \`cd\` il prompt cambia e mostra la nuova cartella. Nel \`LEGGIMI.txt\` cerca cosa puoi usare e cosa devi trovare; con \`ls\` guarda quali strade hai davanti.`,
  },
  'chH0-m4|La flag di Juno': {
    why: `È la prima esplorazione senza aiuti: devi combinare da solo tutto quello che hai imparato. È esattamente come si lavora davvero: nessuno ti dice dove sta la prova, la trovi con metodo, cartella per cartella.`,
    look: `In ogni cartella fai sempre le stesse tre cose: \`ls -a\` per vedere tutto (anche i nascosti), \`cat\` sui file di testo per leggere gli indizi, \`cd\` nella direzione che gli indizi suggeriscono. Se una strada non porta a niente, \`cd ..\` e prova l'altra.`,
  },
};
