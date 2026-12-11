// Briefing del capitolo EH · Ethical hacking.
import type { Brief } from '../../game/types';

export const BRIEFS_EH: Record<string, Brief> = {
  'chEH-m1|Quattro persone, quattro cappelli': {
    why: `Le tecniche di un ethical hacker e di un criminale sono spesso le stesse. A separarli non è la bravura, è il **permesso**: un contratto, un perimetro, regole chiare e un report finale al proprietario. Saperlo riconoscere protegge te, prima ancora dei sistemi.`,
    look: `Per ogni storia cerca questi elementi: chi ha autorizzato il lavoro, cosa si poteva toccare, quando, cosa è stato fatto con i risultati. Solo una persona li ha tutti.`,
    red: [
      'Test "per aiutare" senza un permesso scritto: resta un accesso abusivo.',
      'Chi chiede soldi per non pubblicare una falla: è estorsione, non ricerca.',
    ],
  },
  'chEH-m2|Le richieste di lavoro': {
    why: `Prima di accettare un incarico si verifica che chi lo chiede **possa** autorizzarlo, e che sia scritto cosa si può fare e cosa no. Un incarico ambiguo, o chiesto da chi non è il proprietario, ti espone a conseguenze penali anche se le tue intenzioni sono buone.`,
    look: `Per ogni richiesta controlla: chi la firma e che ruolo ha, se il perimetro è preciso, se ci sono orari, esclusioni e un contatto d'emergenza. Scarta quelle che chiedono di attaccare sistemi di altri o non dicono cosa è permesso.`,
    red: [
      'Richieste di "testare" un concorrente, un ex partner o un account di qualcun altro.',
      'Nessuna firma di chi ha l\'autorità, o perimetro "fate voi".',
    ],
  },
  'chEH-m3|A chi lo dico?': {
    why: `Chi trova una falla deve poterla segnalare alla persona giusta, in fretta e in modo sicuro. Il file security.txt, in un percorso standard, dice esattamente dove scrivere e con quali regole. Cercarlo è il primo passo di una divulgazione responsabile.`,
    look: `Il file ha righe nel formato \`Campo: valore\`. Cerca \`Contact:\` e copia l'indirizzo senza il prefisso \`mailto:\`. Leggi anche \`Expires\` e \`Policy\`.`,
  },
  'chEH-m3|Dentro o fuori?': {
    why: `In un bug bounty sei autorizzato **solo** su ciò che il programma elenca. Un sottodominio con il nome dell'azienda può essere gestito da un fornitore, e l'azienda non può darti il permesso di provarlo. Uscire dal perimetro fa perdere la protezione legale del programma.`,
    look: `Leggi le sezioni del programma su ciò che è incluso e ciò che è escluso, e cerca il nome esatto del sottodominio. Conta quello che è scritto, non quello che sembra.`,
  },
  'chEH-m3|Scrivi la segnalazione': {
    why: `Una segnalazione deve far capire il problema in un minuto e permettere di ripeterlo in due. Se è vaga, la falla resta aperta; se contiene dati di altre persone copiati, diventa un problema anche per te. Si dimostra il minimo indispensabile e si propone una correzione.`,
    look: `Nei passi scrivi azioni precise e numerate, con i numeri d'ordine. Nell'impatto spiega cosa rischiano i clienti, senza riportare i loro dati. Rileggi chiedendoti: un altro riuscirebbe a ripeterlo?`,
  },
  'chEH-m4|La prima CTF di Nyx · forensics': {
    why: `Nelle analisi forensi il nome e l'estensione di un file non dimostrano niente: li sceglie chi crea il file. Il contenuto invece ha una "firma" nei primi byte. Controllare il tipo vero è come si scoprono eseguibili travestiti da immagini o documenti.`,
    look: `\`file\` legge l'inizio del contenuto e dice cos'è davvero. Se il tipo non corrisponde all'estensione, aprilo nel modo adatto al tipo vero e cerca la flag.`,
    red: [
      'Un file con estensione da immagine o documento che in realtà è testo, script o eseguibile.',
    ],
  },
  'chEH-m4|La prima CTF di Nyx · crypto': {
    why: `Nelle CTF, come nelle analisi vere, la prima cosa è riconoscere il formato di un dato. Molti "segreti" sono solo codificati, non cifrati: basta lo strumento giusto per leggerli.`,
    look: `Lettere maiuscole e minuscole, cifre e un \`=\` finale sono la firma del Base64. Decodifica e cerca la flag nel risultato.`,
  },
  'chEH-m4|La prima CTF di Nyx · log': {
    why: `La sfida ripete il lavoro di ogni analista: trovare in un log chi sta cercando pagine a caso. È lo stesso schema dello scanner del jukebox, e la stessa catena di comandi lo trova.`,
    look: `Leggi prima il LEGGIMI per il formato della flag. Poi la catena ti dà un conteggio per indirizzo: prendi quello più alto e scrivilo nel formato richiesto.`,
    red: [
      'Molte pagine non trovate in fila dallo stesso indirizzo: ricognizione automatica.',
    ],
  },
};
