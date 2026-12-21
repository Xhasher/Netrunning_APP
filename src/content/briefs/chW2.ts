// Briefing del capitolo W2 · PowerShell da zero (cmdlet Verbo-Nome, aiuto e alias, oggetti e
// pipeline, file e cartelle con -WhatIf, servizi e report).
import type { Brief } from '../../game/types';

export const BRIEFS_W2: Record<string, Brief> = {
  // ------------------------------------------------------------------ W2.1
  'chW2-m1|Il cmdlet giusto': {
    why: `Nessuno ricorda a memoria tutti i comandi di PowerShell, nemmeno chi lo usa da anni. Quello che si impara è il modo di **trovarli**: la regola Verbo-Nome e un comando che cerca per verbo o per nome. Con questi due attrezzi ti orienti anche su cmdlet che non hai mai visto.`,
    look: `Nella colonna Name i nomi hanno tutti la stessa seconda parte. Cambia solo il verbo davanti: leggili e scegli quello che corrisponde all'azione che il cliente ti chiede.`,
  },
  'chW2-m1|Leggi le istruzioni': {
    why: `Sul PC di un cliente non si va a tentativi. Prima di lanciare un comando che cambia qualcosa, se ne legge l'aiuto: quali parametri vuole, quali sono facoltativi, se esiste un modo per provarlo senza fare danni. Due minuti di lettura evitano un'ora di riparazioni.`,
    look: `Guarda la sezione SINTASSI: ogni parametro è tra parentesi quadre. Quelli seguiti da <valore> vogliono qualcosa dopo, gli altri sono interruttori. Cerca il parametro che indica il servizio e quello che fa una prova a vuoto.`,
  },
  'chW2-m1|Gli esempi': {
    why: `Gli esempi dell'aiuto sono il modo più veloce per arrivare al comando che ti serve: spesso è già scritto, e basta cambiare un nome o un numero. È anche il modo in cui si impara una sintassi nuova, guardando come la usa chi l'ha scritta.`,
    look: `Ogni esempio ha il comando e una riga che dice cosa ottiene. Leggi le pipeline da sinistra a destra, una barra alla volta: cosa entra, cosa esce, cosa resta alla fine.`,
  },
  'chW2-m1|Chi c\'è dietro dir': {
    why: `Gli alias sono comodi alla console, ma negli script e nei ticket si scrive il nome completo. Chi legge dopo di te deve capire cosa fa il comando senza indovinare. Per tradurre un nome corto nel suo cmdlet c'è un comando apposta, e conviene saperlo usare.`,
    look: `La risposta ha la forma "alias -> cmdlet": a sinistra il soprannome, a destra il nome vero. Il nome vero segue la regola Verbo-Nome come tutti gli altri.`,
  },
  'chW2-m1|Con il nome intero': {
    why: `Scrivere il nome completo di un cmdlet ti abitua a leggerlo, e a ritrovarlo negli script degli altri. È anche il momento di guardare com'è fatto l'elenco di una cartella in PowerShell, diverso da quello del prompt classico che conosci già.`,
    look: `Guarda le quattro colonne. La prima dice se è una cartella o un file, la terza la dimensione in byte, vuota per le cartelle. Sono proprietà degli oggetti file, non semplice testo.`,
  },
  // ------------------------------------------------------------------ W2.2
  'chW2-m2|I campi della scheda': {
    why: `Prima di filtrare o ordinare devi sapere **come si chiamano** i campi di un oggetto. La tabella predefinita ne mostra pochi; gli altri ci sono ma non si vedono. Senza conoscerli, non puoi chiederli: per questo il primo passo con un tipo di oggetto nuovo è sempre elencarne i membri.`,
    look: `Guarda la colonna MemberType: Property sono i campi, Method le azioni. Tra le proprietà cerca quella che, dal nome, contiene la posizione del file eseguibile sul disco.`,
  },
  'chW2-m2|Chi si mangia la memoria': {
    why: `Un PC con la memoria quasi finita usa il disco al suo posto, e diventa lento in tutto. Trovare chi occupa più memoria è il primo controllo del ticket "il computer è lento". Ordinare per la proprietà giusta lo fa in un colpo, senza scorrere cento righe.`,
    look: `Leggi la colonna della memoria in megabyte, dall'alto. Il primo è il più pesante: è un programma di lavoro o qualcosa che non dovrebbe esserci? Quanto pesa rispetto ai 16 GB del PC?`,
    red: [
      'Un processo sconosciuto in cima alla lista della memoria.',
      'Un programma che occupa molto più del solito: può essere una perdita di memoria.',
    ],
  },
  'chW2-m2|Quante schede': {
    why: `Contare è il modo più rapido per capire se qualcosa è normale. Un browser con qualche processo è normale; uno con cinquanta no. Il numero, scritto nel ticket, è anche più chiaro di "ce ne sono tanti".`,
    look: `Il risultato ha una riga Count: è il numero di oggetti arrivati in fondo alla pipeline. Ogni scheda aperta nel browser di solito è un processo a parte.`,
  },
  'chW2-m2|Chi parte da AppData': {
    why: `La cartella AppData è dove ogni utente può scrivere senza permessi da amministratore. Per questo alcuni programmi legittimi si installano lì, ed è lì che si nasconde volentieri chi non dovrebbe esserci. Filtrare i processi per percorso è un controllo che ogni tecnico fa quando un PC si comporta in modo strano.`,
    look: `Per ognuno dei processi trovati guarda tre cose: il produttore, la cartella in cui sta, il nome. Quale ha un produttore noto e una cartella che porta il suo nome? Quale no?`,
    red: [
      'Produttore vuoto o sconosciuto.',
      'Una cartella dentro Roaming con un nome che imita il sistema (SysCache, WinUpdate, Microsoft32).',
      'Un nome generico che non dice di quale programma faccia parte.',
    ],
  },
  'chW2-m2|La scheda completa': {
    why: `Una segnalazione al secondo livello deve contenere tutto quello che serve a chi analizza, senza che debba ricollegarsi al PC: numero del processo, percorso, riga di comando, produttore. Mostrare tutte le proprietà di un oggetto è il modo per non dimenticarne nessuna.`,
    look: `Con Format-List ogni proprietà è su una riga, "Nome : valore". Cerca il numero del processo, poi leggi con attenzione la riga di comando: con quali parametri è stato avviato?`,
    red: [
      'Parametri come -silent, -hidden, -w hidden: il programma lavora senza farsi vedere.',
    ],
  },
  'chW2-m2|Le prove': {
    why: `Le prove si raccolgono **prima** di passare il caso o di cambiare qualcosa. Un file allegato al ticket mostra esattamente cosa girava sul PC in quel momento, e resta anche se il programma sparisce o si nasconde meglio. È così che lavora chi poi deve analizzare.`,
    look: `Dopo l'esportazione apri il file con Get-Content. La prima riga ha i nomi dei campi tra virgolette, le altre un processo ciascuna. C'è anche il processo sospetto?`,
  },
  // ------------------------------------------------------------------ W2.3
  'chW2-m3|Quanti PDF': {
    why: `Prima di spostare o cancellare file in blocco si guarda **cosa** prende il filtro e **quanti** sono. Il numero ti serve dopo, per controllare che lo spostamento abbia preso tutti i file, e solo quelli.`,
    look: `Il carattere jolly prende ogni nome che finisce con l'estensione indicata. Il conteggio è nella riga Count. Prova anche senza Measure-Object, per vedere i nomi: sono documenti di chi?`,
  },
  'chW2-m3|Una cartella per i biglietti': {
    why: `Mettere ordine vuol dire prima di tutto dare a ogni cosa il suo posto. I documenti dei clienti in una cartella dedicata si trovano subito, si copiano in un backup, e non si cancellano per sbaglio insieme ai file temporanei.`,
    look: `New-Item restituisce l'oggetto che ha creato. Guarda la colonna Mode: la lettera d all'inizio conferma che è una cartella e non un file vuoto con quel nome.`,
  },
  'chW2-m3|Sposta i biglietti': {
    why: `Spostare decine di file uno alla volta è lento e si sbaglia. Con il carattere jolly li sposti tutti insieme. Proprio per questo il filtro deve essere giusto: l'hai già controllato contando i file un momento fa.`,
    look: `Se tutto va bene il comando non stampa niente. Controlla tu: elenca la cartella di destinazione e quella di partenza. Il numero di documenti deve essere lo stesso di prima, nel posto nuovo.`,
  },
  'chW2-m3|Prima di cancellare, guarda': {
    why: `La cancellazione da PowerShell è definitiva: niente Cestino. Su un PC che non è tuo, un asterisco sbagliato può far sparire il lavoro di anni. La prova a vuoto mostra l'elenco esatto prima che sia troppo tardi: costa un secondo e salva il cliente.`,
    look: `Leggi ogni riga "What if": c'è solo roba temporanea? Ci sono file che il cliente potrebbe volere, come documenti, fogli di calcolo o immagini? Se sì, il filtro va cambiato.`,
    red: [
      'Nell\'elenco compaiono file di lavoro o documenti dei clienti: il filtro è troppo largo.',
    ],
  },
  'chW2-m3|Ora sì': {
    why: `Dopo aver verificato l'elenco, si lancia il comando vero, **identico** a quello provato. Cambiare qualcosa adesso renderebbe inutile la prova. I file temporanei delle installazioni occupano spazio e non servono più a nessuno.`,
    look: `Dopo la cancellazione elenca di nuovo la cartella: devono essere spariti solo i file temporanei. Il listino e la foto devono essere ancora lì.`,
  },
  'chW2-m3|Il preventivo perso': {
    why: `"Non trovo più il file" è uno dei ticket più comuni. La ricerca nelle sottocartelle con un pezzo del nome trova il file ovunque sia, anche se l'utente non ricorda dove l'ha salvato. Poi si legge solo quel file, non gli altri.`,
    look: `La ricerca può trovare più file con quel nome: guarda l'estensione e la cartella di ognuno. Il preventivo è un file di testo, in una cartella intestata al cliente. Leggilo e cerca la riga del totale.`,
  },
  // ------------------------------------------------------------------ W2.4
  'chW2-m4|La build': {
    why: `Prima di dare la colpa a un driver, si verifica che sia compatibile con la versione di Windows. I fornitori chiedono sempre la build, perché un driver può funzionare su una e non su un'altra. Rispondere subito, con il numero giusto, accorcia la telefonata.`,
    look: `Con -Property ottieni solo il campo che chiedi. La build è un numero di cinque cifre: da 22000 in su è Windows 11. Confrontalo con quello che hai imparato nel capitolo precedente.`,
  },
  'chW2-m4|Chi è fermo': {
    why: `Se un'intera funzione di Windows smette di funzionare, come la stampa per tutti i programmi, il colpevole è spesso un servizio fermo. Elencare quelli fermi è il controllo più rapido. Il segreto è capire quali sono fermi per scelta e quale invece serve.`,
    look: `Leggi la colonna DisplayName, che spiega cosa fa ogni servizio. Quale riguarda la stampa? Gli altri servono a questa farmacia, oggi?`,
    red: [
      'Un servizio che serve al lavoro di tutti i giorni fermo.',
    ],
  },
  'chW2-m4|Come parte': {
    why: `Lo stato dice com'è un servizio adesso; il tipo di avvio dice **perché**. Un servizio fermo in Manual aspetta che qualcuno lo chiami, uno in Automatic fermo si è guastato, uno disattivato è stato spento da una persona. Sono tre storie diverse, con tre cure diverse.`,
    look: `La tabella predefinita non mostra il tipo di avvio: lo chiedi tu con Select-Object. Leggi i tre valori sulla stessa riga: nome, stato, tipo di avvio.`,
  },
  'chW2-m4|Riattiva il tipo di avvio': {
    why: `Un servizio disattivato non parte in nessun modo, nemmeno a mano. Prima si cambia il tipo di avvio, poi lo si avvia. Scegliere l'avvio automatico assicura che domattina, alla riaccensione, la stampa funzioni senza chiamare di nuovo l'Officina.`,
    look: `Set-Service non stampa niente se va tutto bene. Per controllare, rileggi il tipo di avvio con lo stesso comando di prima: deve essere cambiato. Lo stato invece no, non ancora.`,
  },
  'chW2-m4|Avvia la coda di stampa': {
    why: `Il tipo di avvio vale dalla prossima accensione: adesso il servizio va avviato a mano, perché la farmacia stampa adesso. Mostrare lo stato subito dopo ti dà la conferma senza un secondo comando.`,
    look: `Guarda la colonna Status nella riga restituita: Running vuol dire che la coda di stampa è ripartita. Se c'è un errore, leggilo: dice esattamente cosa manca.`,
  },
};
