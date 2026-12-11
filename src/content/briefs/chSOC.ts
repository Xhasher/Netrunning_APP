// Briefing del capitolo SO · Il turno al SOC.
import type { Brief } from '../../game/types';

export const BRIEFS_SOC: Record<string, Brief> = {
  // ------------------------------------------------------------------ SO.1
  'chSOC-m1|Le istruzioni del turno': {
    why: `Un turno al SOC comincia sempre dalle stesse domande: cosa c'è in coda, quali macchine sono le più importanti, quali procedure seguire, a chi passare i casi gravi. Senza queste informazioni tratti tutti gli allarmi allo stesso modo, e i più pericolosi aspettano in fila insieme al rumore.`,
    look: `Annota dove si trovano la coda, l'elenco degli asset con la loro criticità, i log di supporto e i playbook, e chi è il collega di secondo livello (L2) a cui fare escalation.`,
  },
  'chSOC-m1|Quanti sono?': {
    why: `Prima di cominciare devi sapere quanto lavoro hai davanti: decide se puoi aprire ogni allarme con calma o se devi prima raggrupparli e scegliere le priorità. In un CSV la prima riga è l'intestazione e non è un allarme: se la conti, il tuo numero è sbagliato.`,
    look: `Conta le righe e togli l'intestazione, oppure conta solo le righe che cominciano con l'id degli allarmi. Le due strade devono dare lo stesso numero.`,
  },
  'chSOC-m1|La regola più rumorosa': {
    why: `Spesso tanti allarmi sono lo stesso evento visto più volte: un unico scanner fa scattare la stessa regola cinque volte. Trovare la regola più rumorosa ti permette di trattare quei casi **insieme**, una volta sola, e liberare tempo per quelli diversi.`,
    look: `La classifica mette in cima la regola con più allarmi, con il conteggio a sinistra. Ti serve il nome della regola, scritto esattamente come nella colonna.`,
    red: [
      'Una regola che scatta sempre per la stessa sorgente: probabilmente è un solo attore.',
    ],
  },
  'chSOC-m1|Cinque allarmi, un evento': {
    why: `Se tutti gli allarmi di una regola hanno la stessa origine e lo stesso bersaglio, non sono cinque incidenti: sono uno solo, da gestire con un'unica azione (per esempio bloccare l'indirizzo). Guardare il dettaglio conferma se puoi raggrupparli.`,
    look: `Per ogni riga guarda host e origine. Se l'origine è sempre la stessa, è quella che ti serve. Leggi anche i nomi utente provati: sono persone vere o nomi presi da un dizionario?`,
    red: [
      'Nomi utente generici (root, admin, oracle, test): attacco automatico.',
      'Un accesso riuscito tra tanti falliti dalla stessa origine: allora non è più solo rumore.',
    ],
  },
  'chSOC-m1|Chi apri per primo?': {
    why: `Due allarmi critici, tempo per uno. La priorità si decide su due domande: **l'attacco è stato fermato?** e **quanto è importante la macchina colpita?** Un tentativo bloccato può aspettare qualche minuto; un'azione riuscita sulla macchina che custodisce tutte le identità no.`,
    look: `Per ognuno dei due leggi l'esito (bloccato o riuscito) e cerca l'host nell'elenco degli asset per vederne la criticità. Scegli quello che è riuscito sulla macchina più importante.`,
    red: [
      'Utenti amministratori nuovi sul domain controller.',
      'Qualsiasi modifica ai gruppi privilegiati fuori orario o senza richiesta.',
    ],
  },
  // ------------------------------------------------------------------ SO.2
  'chSOC-m2|A02: la Germania': {
    why: `Un accesso da un paese insolito fa scattare un allarme, ma da solo non prova niente: le persone viaggiano. Il contesto decide: se c'era la verifica in più passaggi, se il dispositivo è aziendale, se la trasferta è registrata. Chiudere un allarme senza controllare, o allarmare tutti senza motivo, sono errori uguali e contrari.`,
    look: `Nel log VPN guarda se l'MFA è stato superato e quale dispositivo è stato usato. Nell'elenco delle trasferte cerca il nome e le date. Se le tre cose tornano, hai la risposta; se anche una non torna, il caso resta aperto.`,
    red: [
      'Accesso dall\'estero senza MFA, o da un dispositivo mai visto.',
      'Due accessi dello stesso utente da paesi lontani a pochi minuti di distanza ("viaggio impossibile").',
    ],
  },
  'chSOC-m2|A07 e A13: la scansione': {
    why: `Una scansione interna sembra un attaccante che esplora la rete, ed è proprio per questo che la regola esiste. Ma i team IT fanno scansioni autorizzate per trovare vulnerabilità. La differenza sta in un documento: il change approvato, con orario e macchina. Senza change, è un incidente.`,
    look: `Cerca l'indirizzo tra le manutenzioni. Se c'è, controlla che l'orario dell'allarme cada nella finestra autorizzata. Ricorda le tre possibilità: l'evento non è avvenuto, è avvenuto ed è pericoloso, oppure è avvenuto davvero ma era previsto.`,
    red: [
      'Una scansione da una macchina non elencata nel change, o fuori dalla finestra oraria.',
    ],
  },
  'chSOC-m2|A05 e A06: il PC dell\'amministrazione': {
    why: `Due allarmi sullo stesso PC a due minuti di distanza sono quasi sempre lo stesso incidente visto da due sensori. L'EDR registra chi ha avviato chi: risalendo la catena dei processi trovi il primo anello, cioè come è entrato l'attacco. È quello che devi bloccare anche sugli altri PC.`,
    look: `Leggi la catena dall'alto: ogni processo ha un "padre". Risali fino al primo che non è un programma di sistema e cerca il file che è stato aperto. Guarda bene l'estensione.`,
    red: [
      'Word o Excel che avviano PowerShell o cmd: quasi mai legittimo.',
      'PowerShell con `-enc` o `-EncodedCommand` e finestra nascosta.',
      'Documenti con macro (`.docm`, `.xlsm`) arrivati via email.',
    ],
  },
  'chSOC-m2|Il battito': {
    why: `Un programma malevolo chiama il suo server a intervalli regolari per ricevere ordini. Le persone navigano in modo irregolare; un malware no. Il ritmo si vede anche quando il traffico è cifrato, ed è una seconda prova, indipendente dall'EDR.`,
    look: `Guarda solo gli orari delle righe verso quel dominio e calcola la differenza tra uno e il successivo. Se è sempre la stessa, hai trovato il battito.`,
    red: [
      'Connessioni verso lo stesso dominio a intervalli identici, anche di notte.',
      'Domini che imitano nomi di aggiornamenti o CDN con lettere sostituite da cifre.',
    ],
  },
  // ------------------------------------------------------------------ SO.3
  'chSOC-m3|Il playbook': {
    why: `Un playbook dice chi fa cosa in un incidente. Isolare un PC ferma l'attacco ma blocca anche il lavoro di una persona: è una decisione con conseguenze, e spetta a chi ne ha l'autorità. Sapere fin dove arriva il tuo ruolo evita sia di agire senza permesso sia di aspettare che qualcun altro si accorga del problema.`,
    look: `Cerca il punto del playbook che parla di isolamento e leggi il ruolo indicato. Guarda anche cosa tocca a te nei punti prima: è il lavoro da fare adesso.`,
  },
  'chSOC-m3|Raccogli gli indicatori': {
    why: `Gli IOC servono al collega per cercare lo stesso attacco su tutti gli altri PC. Un'impronta con un carattere sbagliato non trova niente, e dà la falsa sicurezza che il resto dell'azienda sia pulito. Per questo si copia dalla fonte, mai a mano.`,
    look: `Dopo il comando, apri il file e controlla che contenga la riga con l'impronta completa, lunga 64 caratteri esadecimali.`,
  },
  'chSOC-m3|La nota di escalation': {
    why: `Il collega di secondo livello deve poter agire leggendo la tua nota in trenta secondi, senza rifare le tue ricerche. Allarmi, macchina, utente, ora, indicatori e una richiesta chiara: con questi elementi l'isolamento parte subito. Una nota vaga fa perdere minuti mentre il malware lavora.`,
    look: `Rileggi la nota e spunta ogni elemento dell'elenco. Ogni frase deve essere un fatto verificabile nei log, con l'ora quando c'è. Niente giudizi sulle persone.`,
  },
  'chSOC-m3|A09: c\'è un change?': {
    why: `Un nuovo amministratore di dominio può essere un lavoro programmato o la persistenza di un attaccante con i privilegi più alti. Il change approvato è la prova che separa i due casi. Senza quella prova, l'allarme più critico del turno diventa un'emergenza.`,
    look: `grep stampa le righe trovate oppure niente. Il silenzio è una risposta: vuol dire che nessuno ha autorizzato quell'utente.`,
    red: [
      'Account con nomi provvisori (temp, test, svc) creati con privilegi alti.',
      'Account privilegiati creati durante un altro incidente in corso.',
    ],
  },
  // ------------------------------------------------------------------ SO.4
  'chSOC-m4|Scrivi le consegne': {
    why: `Il SOC lavora a turni, e un incidente non si ferma quando finisce il tuo. Le consegne dicono al collega cosa è ancora aperto, cosa è chiuso e perché, e cosa tenere d'occhio. Un caso dimenticato nel passaggio di turno è un caso che nessuno segue.`,
    look: `Tre sezioni, ognuna con gli id degli allarmi e una frase su stato e responsabile. Controlla di non aver lasciato fuori nessun id del turno.`,
  },
  'chSOC-m4|Rileggi': {
    why: `Chi legge le consegne non era con te durante il turno e non può chiederti cosa intendevi. Una rilettura con i suoi occhi trova gli id mancanti e le frasi che hanno senso solo per chi ha vissuto il turno.`,
    look: `Leggi come se fossi il collega appena arrivato: sai cosa fare per ogni caso aperto? Sai perché ogni caso chiuso è stato chiuso? C'è almeno un indirizzo da sorvegliare?`,
  },
};
