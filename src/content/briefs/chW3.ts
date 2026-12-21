// Briefing del capitolo W3 · Utenti, gruppi e permessi (account locali, amministratori e UAC,
// permessi NTFS con icacls, cartelle condivise).
import type { Brief } from '../../game/types';

export const BRIEFS_W3: Record<string, Brief> = {
  // ------------------------------------------------------------------ W3.1
  "chW3-m1|L'elenco": {
    why: `La domanda "chi può entrare in questo PC?" comincia sempre dall'elenco degli account. Ogni account è una porta: se non sai quante porte ci sono, non puoi sapere quali sono aperte. È il primo controllo di qualunque verifica di sicurezza su un computer.`,
    look: `Conta gli account e dividili in due: quelli di serie di Windows e quelli creati per delle persone. Per ognuno dei secondi chiediti: questa persona lavora ancora qui?`,
    red: ['Account con nomi generici come "utente", "admin" o "test", che nessuno sa a chi appartengano.', 'Account di persone che non lavorano più nel negozio.'],
  },
  "chW3-m1|L'ospite": {
    why: `L'account ospite entra senza password. Su un PC di lavoro dovrebbe essere sempre disattivato, perché chiunque si sieda davanti alla tastiera può usarlo. Controllarlo è il modo più veloce per trovare una porta lasciata aperta per comodità.`,
    look: `Leggi la riga "Account attivo" e poi quella dell'ultimo accesso. Se c'è una data, qualcuno lo ha usato davvero: guarda il giorno e l'ora.`,
    red: ["Un ultimo accesso dell'ospite fuori dall'orario di apertura.", "Un ospite attivo su un PC che contiene dati di clienti."],
  },
  'chW3-m1|La stagista': {
    why: `Gli account di chi se ne va sono il problema più comune nei piccoli uffici: nessuno li chiude, e restano attivi per anni. Chi conosce ancora la password può entrare. La data dell'ultimo accesso ti dice da quanto tempo l'account non serve più a nessuno.`,
    look: `Confronta l'ultimo accesso con quello che sai: il tirocinio è finito in estate. Poi guarda se l'account è ancora attivo e in quali gruppi si trova.`,
    red: ['Un account fermo da mesi ma ancora attivo.', "Un accesso recente con l'account di una persona che non lavora più lì."],
  },
  "chW3-m1|Chiudi la porta all'ospite": {
    why: `Una porta trovata aperta si chiude subito, non alla prossima visita. Disattivare l'ospite non toglie niente a nessuno che lavora nel negozio, e chiude l'unico modo di entrare nel PC senza conoscere una password.`,
    look: `Il comando risponde con una sola riga, se va bene. Per esserne certo rileggi la scheda dell'account: la riga che conta deve essere cambiata.`,
  },
  'chW3-m1|Il tirocinio è finito': {
    why: `Disattivare invece di cancellare è la scelta prudente: chiude l'accesso oggi, ma lascia intatti i file della persona. Il cliente ha già detto che gli serve un documento di quell'account, quindi cancellarlo adesso sarebbe un errore che non si annulla.`,
    look: `Dopo il comando, la scheda dell'account deve dire che non è attivo, e la sua cartella in C:\\Users deve esistere ancora.`,
  },
  // ------------------------------------------------------------------ W3.2
  'chW3-m2|Gli account': {
    why: `Prima di cambiare i poteri di qualcuno devi sapere chi c'è sul PC e a cosa serve ogni account. La colonna della descrizione spesso lo dice: chi l'ha creato ci ha scritto lo scopo. In PowerShell l'elenco arriva come oggetti, pronti da filtrare.`,
    look: `Guarda le colonne Enabled e Description. Quali account sono attivi? Quali sono usati da una sola persona e quali da più persone?`,
    red: ['Un account condiviso da più persone: nessuno sa chi ha fatto cosa.', 'Administrator o Guest attivi.'],
  },
  'chW3-m2|Chi comanda': {
    why: `Il cliente ha preso un virus. La prima domanda è: con quali poteri girava? Un programma lanciato da un amministratore può fare tutto sul PC. Per questo si controlla chi è nel gruppo degli amministratori, e si confronta con chi ne ha davvero bisogno.`,
    look: `Ogni riga è un membro del gruppo. Per ognuno chiediti: a questa persona serve installare programmi o cambiare il sistema? O usa il PC solo per lavorare con il gestionale e le email?`,
    red: ['Un account condiviso tra gli amministratori.', 'Più amministratori che persone che amministrano.'],
  },
  'chW3-m2|Meno poteri alla segreteria': {
    why: `Togliere un account dagli amministratori è il modo più semplice per applicare il minimo privilegio. Chi lo usa continua a lavorare come prima. Solo che un allegato malevolo aperto da lì non potrà più installarsi o spegnere l'antivirus senza una password.`,
    look: `Il cmdlet non risponde niente, se va bene. Rilancia l'elenco dei membri del gruppo e controlla che la riga sia sparita e che l'account esista ancora.`,
  },
  "chW3-m2|L'account per amministrare": {
    why: `Chi amministra un PC ha bisogno dei poteri pieni solo per pochi minuti alla settimana. Un account separato, usato solo per quello, non apre email e non naviga: è molto più difficile che un virus lo raggiunga.`,
    look: `Il cmdlet ti chiede la password senza mostrarla. Alla fine mostra il nuovo account: deve risultare attivo. Per ora è un utente standard come gli altri.`,
  },
  'chW3-m2|I poteri al posto giusto': {
    why: `Un account nuovo nasce standard. Perché possa rispondere all'UAC al posto del titolare, deve entrare nel gruppo degli amministratori. Va fatto prima di togliere i poteri al vecchio account, mai dopo.`,
    look: `Rileggi i membri del gruppo degli amministratori: adesso ci deve essere anche l'account nuovo, accanto a quelli di prima.`,
  },
  'chW3-m2|Giorgio torna standard': {
    why: `Ora che c'è un amministratore separato, anche il titolare può lavorare da utente standard. È l'ultimo passo del lavoro, e si fa per ultimo apposta: in questo modo il PC non resta mai senza un amministratore.`,
    look: `Nel gruppo devono restare solo l'Administrator di serie, disattivato, e l'account nuovo. Se l'elenco fosse vuoto, avresti un problema serio.`,
    red: ['Un gruppo degli amministratori senza nessun account attivo.'],
  },
  // ------------------------------------------------------------------ W3.3
  'chW3-m3|La lista dei permessi': {
    why: `Le schede dei pazienti sono dati sanitari: la legge chiede che le veda solo chi ci lavora. Per sapere chi può aprirle non basta chiederlo al cliente. Bisogna leggere i permessi che il disco applica davvero a quella cartella.`,
    look: `Ogni riga ha un nome a sinistra e il permesso tra parentesi in fondo. Cerca i nomi che indicano gruppi molto larghi, e le righe senza (I), scritte apposta su questa cartella.`,
    red: ['Un gruppo larghissimo con il controllo completo su dati personali.', "Permessi scritti a mano su una cartella, senza che nessuno ricordi perché."],
  },
  'chW3-m3|Chi ci lavora': {
    why: `Prima di togliere un permesso sbagliato si aggiunge quello giusto. Così chi lavora con le schede non resta chiuso fuori nemmeno per un minuto. Il permesso va dato al gruppo, non alle singole persone: chi entra o esce dal gruppo lo eredita da solo.`,
    look: `Rileggi la lista dopo il comando. La riga nuova deve avere la lettera della modifica e i segni che la fanno scendere a file e sottocartelle.`,
  },
  'chW3-m3|Fuori tutti': {
    why: `Adesso che la segreteria ha il suo accesso, il permesso aperto a tutti non serve più a nessuno. Toglierlo è il cuore del lavoro: è la riga che esponeva le schede a chiunque entrasse nel PC.`,
    look: `Rileggi la lista: quella riga non deve più esserci. Guarda però le righe che restano, una per una: c'è ancora qualcuno che non lavora con i pazienti e può leggere?`,
    red: ['Gruppi ampi che restano con permessi ereditati dalla cartella sopra.'],
  },
  'chW3-m3|La cartella fa da sé': {
    why: `Un permesso ereditato non si toglie dalla cartella che lo riceve: arriva dall'alto. Per decidere da soli chi entra, la cartella deve smettere di ricevere permessi dal disco. Copiandoli prima, nessuno perde l'accesso finché non lo decidi tu.`,
    look: `Dopo il comando nessuna riga deve avere più (I). Le righe sono le stesse di prima: cambia solo che ora appartengono a questa cartella.`,
    red: ["Una cartella di dati senza più l'accesso del sistema o degli amministratori: vuol dire che è stata usata l'opzione sbagliata."],
  },
  'chW3-m3|Solo chi ci lavora': {
    why: `L'ultimo passo toglie l'accesso agli utenti standard del PC, tra cui il tirocinante. È il minimo privilegio applicato a una cartella: entra solo chi ci deve lavorare, più il sistema e chi amministra.`,
    look: `Nella lista finale devono restare tre righe: il sistema, gli amministratori, il gruppo della segreteria. Ogni altro nome è un accesso in più da giustificare.`,
  },
  // ------------------------------------------------------------------ W3.4
  "chW3-m4|Cosa c'è in rete": {
    why: `Una cartella condivisa si raggiunge da tutti i PC della rete. Se uno di quei PC prende un ransomware, la cartella condivisa è la prima cosa che viene cifrata. Sapere cosa il PC mette in rete è il primo passo per proteggerlo.`,
    look: `Separa le condivisioni create da Windows, che hanno nomi brevi con il simbolo del dollaro, da quelle create a mano. Per ognuna leggi il percorso: cosa c'è dentro quella cartella?`,
    red: ['Una condivisione su una cartella con dati personali o fatture.', 'Condivisioni create a mano di cui nessuno ricorda lo scopo.'],
  },
  'chW3-m4|Chi entra dalla rete': {
    why: `I permessi di condivisione decidono chi entra dalla rete e con che diritto. Sono la prima delle due serrature: se è troppo larga, resta solo NTFS a proteggere i file. Qui conta soprattutto chi può scrivere e cancellare.`,
    look: `Leggi le colonne AccountName e AccessRight. Chi c'è nella lista? Il diritto è il minimo che serve per il lavoro, o il massimo?`,
    red: ['Un gruppo che comprende tutti, con il diritto più alto.', 'Una condivisione di dati importanti scrivibile da chiunque in rete.'],
  },
  "chW3-m4|L'accesso giusto": {
    why: `Come per NTFS, prima si dà l'accesso a chi lavora e poi lo si toglie agli altri. Così lo studio continua a vedere le radiografie durante il cambio. Il gruppo che le salva e le cancella ha bisogno di modificare, non di cambiare i permessi.`,
    look: `Il cmdlet mostra la lista dopo il cambio. Devi vedere due righe: quella vecchia, ancora lì, e quella nuova del gruppo con il diritto di modifica.`,
  },
  'chW3-m4|Fuori Everyone': {
    why: `Ora il gruppo che lavora ha il suo accesso, e la riga aperta a tutti si può togliere. Da questo momento un PC infetto in rete, con un account che non è nel gruppo, non può più toccare le radiografie.`,
    look: `Nella lista deve restare solo il gruppo della segreteria. Se la lista fosse vuota, nessuno potrebbe più aprire la cartella dalla rete.`,
  },
  'chW3-m4|Quella che non si vede': {
    why: `Le condivisioni nascoste non compaiono sfogliando la rete, e proprio per questo nessuno le controlla. Chi ne conosce il nome però le apre. Trovarle, e capire chi le ha create e perché, fa parte di ogni verifica.`,
    look: `Nell'elenco delle condivisioni, i nomi che finiscono con il dollaro sono nascosti. Tre sono di Windows e servono alla gestione remota: cerca quella che resta, e guarda dove punta.`,
    red: ['Una condivisione nascosta su una cartella con dati economici o personali.', 'Una condivisione nascosta con un accesso largo.'],
  },
};
