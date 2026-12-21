// Manuale del Runner, campagna di supporto IT Windows: la teoria dei capitoli W.
import type { TheoryDoc } from './theory';

export const THEORY_IT: Record<string, TheoryDoc> = {
  chW1: {
    epigraph: 'Metà di Night City gira su PC che nessuno capisce. Chi li sa aggiustare non resta mai senza lavoro, e sa sempre dove sono le porte.',
    sections: [
      {
        title: 'L\'help desk e le edizioni di Windows',
        text: `Il **supporto tecnico** lavora a livelli. Il **primo livello** risponde a tutte le richieste e risolve quelle comuni: password, stampanti, programmi bloccati. Il **secondo livello** prende i casi che chiedono più tempo o più permessi. Il **terzo** sono gli specialisti, o il produttore. Ogni richiesta diventa un **ticket**, che si scrive mentre si lavora.

La prima domanda di ogni ticket è: che Windows è? Windows si distingue per **edizione** (Home, Pro, Enterprise, Education), **versione** (23H2, 24H2: anno e semestre) e **build** (26100.2605). Si legge con \`winver\`, da Win+R.

Le edizioni Home non entrano in un dominio aziendale, non hanno BitLocker completo e mancano di alcune console come lusrmgr.msc e gpedit.msc. Pro ha tutto questo. Per passare da Home a Pro si cambia licenza, non si reinstalla.`,
        street: 'All\'Officina Lumen un apprendista ha passato un pomeriggio a cercare l\'Editor criteri di gruppo sul portatile di una farmacista. Aveva Home. Teo da allora appende un cartello sul banco: "Prima winver, poi tutto il resto".',
        real: 'Microsoft pubblica per ogni versione di Windows una data di fine supporto. Le aziende tengono un inventario con edizione e build di ogni PC proprio per pianificare gli aggiornamenti prima di quelle date.',
      },
      {
        title: 'Il prompt dei comandi e i percorsi di Windows',
        text: `Il **prompt dei comandi** (cmd) è la console classica di Windows. Si apre con Win+R e \`cmd\`. Il prompt mostra dove sei, per esempio \`C:\\Users\\gilda>\`: **C:** è l'unità (il disco), le cartelle sono separate dalla barra rovesciata, e maiuscole e minuscole non contano.

I comandi di base: \`dir\` elenca, \`cd\` entra in una cartella (\`cd ..\` sale, \`cd \\\` torna alla radice), \`tree /f\` disegna l'albero con i file, \`type\` legge un file di testo, \`copy\` copia, \`move\` sposta. Le opzioni cominciano con la barra: /f, /a.

I nomi con gli spazi vanno tra **virgolette**: senza, il prompt li legge come parole separate. Le cartelle personali sul disco hanno nomi inglesi (Documents, Pictures, Downloads), anche se Esplora file le mostra in italiano.`,
        street: 'Gilda Ferri era sicura di aver cancellato il contratto d\'affitto. Era in Documenti\\Negozio, dove l\'aveva salvato lei stessa due anni prima. Un tree /f, dieci secondi, e una cliente che da allora porta i biscotti all\'Officina.',
        real: 'Il prompt dei comandi esiste da decenni e molti script aziendali (file .bat) lo usano ancora. PowerShell lo sta sostituendo, ma accetta quasi tutti i suoi comandi: impararli serve comunque.',
      },
      {
        title: 'La scheda del PC e il riavvio',
        text: `Prima di aggiustare si compila la **scheda del PC**: nome (\`hostname\`), utente (\`whoami\`, nella forma PC\\utente o DOMINIO\\utente), versione (\`ver\`), e tutto il resto con \`systeminfo\`: modello, processore, memoria totale e libera, ultimo avvio, aggiornamenti installati. L'indirizzo di rete si legge con \`ipconfig\`.

Anche Windows 11 si presenta come "10.0": a distinguere le due famiglie è la build. 19045 è Windows 10, da 22000 in su è Windows 11.

Un PC acceso da settimane accumula **perdite di memoria**: programmi che prendono memoria e non la restituiscono. Il rimedio è \`shutdown /r /t 0\`. Con l'**avvio rapido**, "Arresta il sistema" non azzera niente: solo "Riavvia" riparte da capo.`,
        street: 'Lo studio Riva aveva chiamato tre tecnici per un PC "lento". Nessuno aveva guardato il tempo di avvio: ventitré giorni. Un riavvio vero, e una riga nel ticket che consiglia di farlo ogni lunedì.',
        real: 'Windows 10 ha smesso di ricevere aggiornamenti di sicurezza gratuiti il 14 ottobre 2025. Chi non può passare a Windows 11 compra gli aggiornamenti estesi (ESU), anno per anno, per un periodo limitato.',
      },
      {
        title: 'Processi, Gestione attività e programmi all\'avvio',
        text: `Un **processo** è un programma in esecuzione, con un numero che lo identifica: il **PID**. **Gestione attività** (Ctrl+Maiusc+Esc, o \`taskmgr\`) mostra i processi con la CPU e la memoria che usano, e nella scheda **Avvio** i programmi che partono all'accensione, con il loro impatto.

Un processo fermo sopra il 90% di CPU per minuti di solito è **bloccato**. Dal prompt, \`tasklist\` dà il PID e \`taskkill /PID numero\` chiede al processo di chiudersi. Un processo bloccato non risponde e va chiuso con **/F**, perdendo ciò che non era salvato. \`/IM nome.exe\` chiude tutti i processi con quel nome. I processi di sistema non si chiudono.

Dalla scheda Avvio si **disabilita** ciò che non serve al lavoro, soprattutto se ha impatto alto. Disabilitare non è disinstallare.`,
        street: 'Al Bar Ritorno la cassa si piantava ogni mattina alle otto. Il driver della stampante degli scontrini, bloccato al 96%, e un launcher di videogiochi installato dal nipote del titolare. Due minuti di lavoro, un ticket chiaro, e la coda è sparita.',
        real: 'Nel lavoro vero un ticket chiuso riporta il problema, la causa, le azioni, la verifica e i consigli. È quello che il cliente legge, e quello che il collega troverà la prossima volta.',
      },
    ],
    mistakes: [
      'Cercare una soluzione senza sapere edizione e versione di Windows.',
      'Scrivere un percorso con gli spazi senza virgolette.',
      'Usare i nomi italiani delle cartelle (Documenti, Immagini) nel prompt.',
      'Chiudere a forza un programma senza avvisare l\'utente, o provare a chiudere un processo di sistema.',
      'Pensare che "Arresta il sistema" valga come un riavvio.',
    ],
    remember: [
      'winver: edizione, versione, build. Home non entra in un dominio.',
      'compmgmt.msc raccoglie quasi tutte le console; devmgmt.msc, eventvwr.msc, services.msc, diskmgmt.msc, lusrmgr.msc.',
      'dir, cd, tree /f, type, copy; virgolette per gli spazi.',
      'systeminfo: memoria, ultimo avvio, aggiornamenti. Build 19045 = Windows 10.',
      'tasklist dà il PID; taskkill /PID n, /F per forzare, /IM per nome.',
      'Ticket chiuso: problema, causa, azioni, verifica, consigli.',
    ],
  },
};
