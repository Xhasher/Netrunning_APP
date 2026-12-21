// Briefing del capitolo W6 · Manutenzione (Windows Update, requisiti di Windows 11 e conversione del
// disco, app con winget e spazio su disco, backup con robocopy e BitLocker).
import type { Brief } from '../../game/types';

export const BRIEFS_W6: Record<string, Brief> = {
  // ------------------------------------------------------------------ W6.1
  'chW6-m1|L\'ultimo aggiornamento': {
    why: `"Si aggiorna da solo" è la frase che i clienti dicono più spesso, ed è quella da verificare per prima. La data dell'ultimo aggiornamento installato dice subito se il PC è in pari o se è scoperto da mesi, con buchi pubblicati e mai chiusi.`,
    look: `Guarda la colonna InstalledOn dell'ultima riga e confrontala con la data di oggi. Un PC sano ha un aggiornamento ogni mese, di solito pochi giorni dopo il secondo martedì.`,
    red: ['Nessun aggiornamento da più di due mesi.', 'Aggiornamenti regolari che si interrompono di colpo da una certa data: qualcosa li ha fermati.'],
  },
  'chW6-m1|Il servizio': {
    why: `Se gli aggiornamenti si sono fermati da una data precisa, la causa più comune è il servizio che li scarica: qualcuno o qualcosa l'ha spento. Prima di cercare guasti complicati si guarda se il motore è acceso.`,
    look: `Leggi le due colonne insieme: Status dice se gira adesso, StartType se può partire. Per Windows Update la combinazione normale è un servizio fermo ma con avvio manuale: Windows lo sveglia quando serve.`,
    red: ['Un tipo di avvio che impedisce al servizio di partire.', 'Una "guida per velocizzare il PC" sul desktop: spesso è lei la causa.'],
  },
  'chW6-m1|Rimettilo com\'era': {
    why: `Il tipo di avvio decide se il servizio può partire. Finché è bloccato, Windows Update non può nemmeno cercare gli aggiornamenti, e ogni tentativo finisce con un errore. Si riporta al valore normale, non a uno "più forte".`,
    look: `Il comando non stampa niente se va a buon fine. Per controllare, ripeti la lettura del servizio con le tre colonne e guarda che StartType sia cambiato.`,
  },
  'chW6-m1|Avvialo': {
    why: `Cambiare il tipo di avvio dice solo quando il servizio può partire: non lo accende. Per controllare subito gli aggiornamenti, senza aspettare che Windows lo svegli, lo avvii a mano.`,
    look: `Anche qui il comando è silenzioso. La prova è nello stato del servizio: deve risultare Running.`,
  },
  'chW6-m1|Cerca gli aggiornamenti': {
    why: `Con il servizio acceso, Windows Update può finalmente cercare quello che manca. Un aggiornamento cumulativo recupera da solo tutti i mesi persi: non serve installare uno per uno quelli saltati.`,
    look: `Leggi l'elenco degli aggiornamenti trovati: quale è il cumulativo di Windows, quale riguarda l'antivirus. In fondo guarda se la pagina chiede un riavvio.`,
    red: ['Un codice di errore al posto dell\'elenco: il servizio non è ancora a posto.'],
  },
  'chW6-m1|Il riavvio': {
    why: `Gli aggiornamenti cumulativi sostituiscono file che Windows sta usando, e possono farlo solo durante il riavvio. Finché non riavvii, la correzione è installata a metà e il buco è ancora aperto.`,
    look: `Durante il riavvio Windows mostra la configurazione degli aggiornamenti in percentuale. Dopo, la console si riapre sul PC aggiornato.`,
  },
  'chW6-m1|La verifica': {
    why: `Un lavoro non è finito finché non hai controllato il risultato: è il quinto passo del metodo. L'elenco degli aggiornamenti installati, con la data di oggi, è la prova da scrivere nel ticket.`,
    look: `Guarda l'ultima riga: il numero KB e la data. Nota cosa non compare: le definizioni dell'antivirus non sono aggiornamenti di Windows e non finiscono in quell'elenco.`,
  },

  // ------------------------------------------------------------------ W6.2
  'chW6-m2|Che Windows è': {
    why: `Prima di decidere se un PC si può aggiornare bisogna sapere cosa c'è adesso: edizione, versione e memoria. La versione dice quanto è indietro, la memoria è il primo requisito da spuntare.`,
    look: `Leggi WindowsProductName per l'edizione e WindowsVersion per la versione. La memoria è in byte: dividi per mille tre volte per avere i GB, e confrontala con il minimo di 4 GB.`,
  },
  'chW6-m2|Il chip delle chiavi': {
    why: `Il chip di sicurezza che custodisce le chiavi è uno dei due requisiti che fanno cadere più PC. Spesso c'è ma è spento nel firmware, oppure è della versione vecchia: sono due problemi diversi, con soluzioni diverse.`,
    look: `Nella console guarda prima lo stato, cioè se è pronto per l'uso, poi la versione specifica nella sezione del produttore. Windows 11 accetta solo la versione nuova.`,
    red: ['"Impossibile trovare un TPM compatibile": spento nel firmware, o assente.', 'Versione specifica 1.2: troppo vecchia per Windows 11.'],
  },
  'chW6-m2|Secure Boot': {
    why: `Secure Boot è il secondo requisito difficile, e il cmdlet che lo controlla dice anche in che modalità parte il firmware. Quella modalità decide tutti i passi successivi: non si accende Secure Boot su un PC che non sa nemmeno cosa sia.`,
    look: `True vuol dire attivo, False spento ma disponibile. Un errore che parla di piattaforma non supportata non è un guasto: è la risposta, e va letta.`,
  },
  'chW6-m2|Lo stile del disco': {
    why: `Il firmware moderno avvia solo da dischi con la tabella delle partizioni nuova. Se il disco è ancora del tipo vecchio, cambiare il firmware lascia Windows senza modo di partire: bisogna saperlo prima di toccare qualunque cosa.`,
    look: `Guarda la colonna PartitionStyle del disco 0, quello di Windows. Il resto della riga dice anche dimensione e salute del disco.`,
    red: ['Un disco di sistema con lo stile vecchio su un PC che deve passare a UEFI.'],
  },
  'chW6-m2|La prova': {
    why: `Riscrivere l'indice di un disco è un'operazione delicata. La validazione controlla che la struttura delle partizioni si possa convertire, senza cambiare niente: se fallisce, sai il perché prima di fare danni.`,
    look: `Cerca la riga finale: "Validation completed successfully" vuol dire che si può procedere. Un errore di layout dice che le partizioni non sono adatte, per esempio perché sono troppe.`,
  },
  'chW6-m2|La conversione': {
    why: `La conversione trasforma il disco senza cancellare i dati e crea la partizione da cui il firmware moderno avvierà Windows. È il passo che rende possibile tutto il resto.`,
    look: `Segui le righe della conversione fino a "Conversion completed successfully". Poi leggi l'ultimo avviso: dice cosa devi fare subito dopo, prima che il PC possa ripartire.`,
    red: ['Un errore a metà conversione: si ripristina dall\'immagine di backup, non si improvvisa.'],
  },
  'chW6-m2|Il firmware': {
    why: `Dopo la conversione il disco è pronto, ma il firmware è ancora impostato come prima. Va passato alla modalità moderna e va acceso Secure Boot. Riavviare direttamente nelle impostazioni del firmware evita di indovinare il tasto giusto all'accensione.`,
    look: `Leggi cosa cambia nelle impostazioni: la modalità di avvio, la compatibilità spenta, Secure Boot acceso, poi il salvataggio. Se il disco non fosse convertito, il messaggio ti direbbe di non cambiare niente.`,
  },
  'chW6-m2|Il controllo': {
    why: `Si verifica sempre il risultato: lo stesso controllo che prima dava errore ora deve rispondere senza problemi. È la prova che il PC ha tutti i requisiti per l'aggiornamento.`,
    look: `La risposta deve essere una parola sola, True. False vorrebbe dire firmware moderno ma Secure Boot ancora spento.`,
  },

  // ------------------------------------------------------------------ W6.3
  'chW6-m3|L\'inventario': {
    why: `Prima di aggiornare o togliere qualcosa si fa l'inventario: cosa c'è installato, che versione, da dove viene. È anche il momento in cui saltano fuori i programmi che nessuno ricorda di aver installato.`,
    look: `Leggi il nome e la colonna Origine di ogni riga. Chiediti per ogni programma: serve al lavoro di questo cliente? Un'origine vuota vuol dire installato a mano, fuori dal catalogo.`,
    red: ['Un programma che nessuno sa spiegare, con un nome da "sconti" o "ottimizzazione".', 'Un produttore sconosciuto.'],
  },
  'chW6-m3|Cosa c\'è da aggiornare': {
    why: `I programmi che aprono file arrivati da fuori, come browser, lettori di PDF e archivi compressi, sono tra le porte d'ingresso preferite dagli attaccanti. Sapere quali hanno una versione nuova dice da dove cominciare.`,
    look: `Confronta le colonne Versione e Disponibile, e conta le righe: l'ultima riga riassume il totale.`,
  },
  'chW6-m3|Uno alla volta': {
    why: `Aggiornare un programma alla volta, indicato con il suo identificativo, è il modo sicuro quando vuoi sapere esattamente cosa cambia. Si usa l'ID perché il nome può essere ambiguo.`,
    look: `Segui le righe: download, verifica dell'impronta del file, installazione. La verifica dell'impronta conferma che il file scaricato è quello pubblicato dal produttore.`,
  },
  'chW6-m3|Tutti gli altri': {
    why: `Quando gli aggiornamenti rimasti sono programmi comuni e senza rischi per il lavoro, aggiornarli tutti insieme fa risparmiare tempo. I programmi installati a mano restano fuori, ed è giusto così.`,
    look: `Guarda quali programmi vengono aggiornati e quali no. Alla fine, un nuovo elenco degli aggiornamenti deve essere vuoto.`,
    red: ['Un gestionale aggiornato senza il fornitore, a ridosso di una scadenza.'],
  },
  'chW6-m3|Via la barra': {
    why: `Un programma indesiderato mostra pubblicità, cambia il motore di ricerca e raccoglie quello che l'utente cerca. Va tolto, e va tolta anche la sua voce di avvio, così non torna.`,
    look: `Il comando conferma il programma trovato prima di disinstallarlo: controlla che sia quello giusto. Se il nome indica più programmi, winget te li elenca e chiede di essere più preciso.`,
  },
  'chW6-m3|Quanto spazio resta': {
    why: `Un disco di sistema quasi pieno rallenta tutto e fa fallire gli aggiornamenti, che non hanno dove scaricarsi. Il numero dello spazio libero dice se il problema è grave.`,
    look: `Leggi SizeRemaining e confrontalo con Size: calcola la percentuale. Sotto il 10-15% il PC soffre.`,
    red: ['Meno del 10% libero sul disco di Windows.'],
  },
  'chW6-m3|Pulizia': {
    why: `Pulizia disco toglie solo file che Windows sa ricostruire o non usa più, senza toccare documenti e programmi. È il primo modo sicuro per liberare spazio, prima di spostare dati o cambiare disco.`,
    look: `Leggi quanti GB sono stati liberati e lo spazio disponibile dopo la pulizia. Se è ancora poco, il passo successivo è capire quali cartelle occupano di più.`,
  },
  'chW6-m3|Che dischi sono': {
    why: `I dischi meccanici e quelli a memoria si curano in modo diverso, e la cura sbagliata fa danni. Prima di ottimizzare un'unità bisogna sapere su che tipo di disco sta.`,
    look: `Leggi la colonna MediaType di ogni disco, e BusType per capire come è collegato. Il disco 0 di solito è quello di Windows.`,
  },
  'chW6-m3|L\'SSD': {
    why: `Un disco a memoria resta veloce se sa quali blocchi sono liberi: è quello che gli comunica il retrim. Dopo una pulizia che ha liberato molti GB, è il momento giusto per farlo.`,
    look: `Con -Verbose il comando racconta cosa fa: cerca la riga di retrim completato e lo spazio libero comunicato al disco.`,
  },
  'chW6-m3|L\'archivio': {
    why: `Su un disco meccanico i file sparsi in tanti pezzi costringono la testina a correre avanti e indietro. Prima di deframmentare si misura quanto è frammentato: a volte non serve.`,
    look: `Leggi la percentuale di frammentazione e il consiglio dello strumento: sopra il 10% conviene deframmentare.`,
  },
  'chW6-m3|In fila': {
    why: `La deframmentazione rimette in fila i pezzi dei file sul disco meccanico, e l'archivio torna a rispondere in fretta. Su questo tipo di disco è la cura giusta.`,
    look: `Confronta il resoconto prima e dopo: la frammentazione deve scendere a zero. Se dopo una settimana risale molto, il disco è quasi pieno o sta per guastarsi.`,
  },

  // ------------------------------------------------------------------ W6.4
  'chW6-m4|Cosa c\'è da salvare': {
    why: `Un backup si progetta sapendo cosa c'è dentro: quante cartelle, che tipo di dati, quanto sono delicati. È anche il momento in cui si scoprono file che non dovrebbero esserci, come password scritte in chiaro.`,
    look: `Segui l'albero: le cartelle principali, poi le sottocartelle con i file. Conta le cartelle sotto Clienti e guarda i nomi dei file per capire quanto sono riservati.`,
    red: ['File con password scritte in chiaro.', 'Dati di clienti, come IBAN e buste paga, in una sola copia su un portatile.'],
  },
  'chW6-m4|La prova generale': {
    why: `Un errore nell'origine o nella destinazione di una copia può sovrascrivere i file sbagliati. La prova generale mostra cosa succederebbe senza toccare niente: si fa sempre, la prima volta.`,
    look: `Controlla le righe Origine e Destinazione in alto, poi la tabella in fondo: la colonna Copiati della riga File dice quanti file verrebbero copiati.`,
  },
  'chW6-m4|La copia': {
    why: `Questa è la prima copia vera: da qui in poi i dati esistono in due posti, su due supporti diversi. È metà della regola 3-2-1.`,
    look: `Nella tabella finale guarda Copiati e NON RIUSC.: tutti i file devono essere copiati e nessuno fallito.`,
    red: ['Errori di accesso o file non riusciti: un file aperto o un permesso mancante.'],
  },
  'chW6-m4|Il secondo giro': {
    why: `Un backup che ricopia tutto ogni volta diventa lento e si smette di farlo. Rilanciare la stessa copia mostra il vantaggio del sistema: si copiano solo le novità.`,
    look: `Confronta le colonne Copiati e Ignorati con il primo giro: i file già uguali in destinazione vengono saltati.`,
  },
  'chW6-m4|Lo stato': {
    why: `Un portatile che gira tra i clienti si può perdere o rubare. Prima di proteggerlo si controlla com'è adesso: se il disco è cifrato, chi lo ruba non legge niente; se non lo è, legge tutto.`,
    look: `Per l'unità C: leggi lo stato conversione, la percentuale crittografata e lo stato protezione. Guarda anche le altre unità elencate.`,
    red: ['Percentuale crittografata 0% su un portatile con dati di clienti.'],
  },
  'chW6-m4|Accendi BitLocker': {
    why: `La cifratura del disco rende inutile il furto: senza la chiave il contenuto è rumore. La chiave di ripristino creata insieme è il paracadute per il giorno in cui il chip non sblocca il disco.`,
    look: `Leggi le protezioni aggiunte e le azioni necessarie in fondo: salvare la chiave lontano dal computer e riavviare per il test hardware.`,
  },
  'chW6-m4|Il test hardware': {
    why: `Il riavvio verifica che il chip sblocchi davvero il disco da solo prima di cifrarlo tutto. Se qualcosa non va, è meglio scoprirlo adesso, con la chiave in mano.`,
    look: `Leggi il messaggio dopo il riavvio: il test deve essere riuscito, senza che l'utente abbia dovuto scrivere niente.`,
  },
  'chW6-m4|La chiave': {
    why: `Il giorno che il PC chiede la chiave di ripristino, l'utente legge un ID sullo schermo e tu devi trovare la chiave giusta tra quelle salvate. Annotare l'ID insieme alla chiave rende quella chiamata di cinque minuti invece che di un'ora.`,
    look: `Tra le protezioni cerca la password numerica: ha un ID tra graffe e la chiave di 48 cifre. Copia i primi otto caratteri dell'ID, quelli subito dopo la graffa.`,
  },
};
