// Briefing del capitolo SJ · Una settimana da junior.
import type { Brief } from '../../game/types';

export const BRIEFS_SJ: Record<string, Brief> = {
  // ------------------------------------------------------------------ SJ.1
  'chSJ-m1|Chi se n\'è andato': {
    why: `Un ex dipendente con l'account ancora attivo può rientrare, per rancore o per errore, e la sua password può essere già finita in qualche furto di credenziali. È uno dei rischi più comuni nelle aziende, e si trova incrociando due elenchi: risorse umane e account.`,
    look: `Cerca le righe in cui la quarta colonna dice che la persona è cessata **e** la quinta che l'account è attivo. Contale e annota i nomi.`,
    red: [
      'Account attivi di persone che hanno lasciato l\'azienda.',
      'Accessi recenti con account di ex dipendenti.',
    ],
  },
  'chSJ-m1|Admin senza MFA': {
    why: `Una password di amministratore rubata con un phishing basta a un attaccante per prendere il controllo dei sistemi. La verifica in più passaggi blocca quasi tutti questi attacchi. Gli amministratori sono i primi che devono averla, senza eccezioni.`,
    look: `Filtra gli account con ruolo di amministratore e stato attivo, poi guarda la colonna della MFA. Cerca quello che non ce l'ha.`,
    red: [
      'Amministratori senza MFA.',
      'Eccezioni alla MFA "temporanee" che durano da mesi.',
    ],
  },
  'chSJ-m1|L\'account che non è una persona': {
    why: `Gli account di servizio sono usati da programmi, non da persone: spesso hanno privilegi alti, password che non scadono e nessuna MFA. Sono un bersaglio ideale per chi entra in rete, e in molte aziende nessuno sa più a cosa servono.`,
    look: `Cerca un nome che non sembra una persona: prefissi come \`svc\`, \`srv\`, o nomi di funzioni come backup e integrazione. Guarda anche il reparto e il ruolo.`,
    red: [
      'Account di servizio con privilegi di amministratore e password che non scade.',
      'Account di servizio usati per accessi interattivi da PC di persone.',
    ],
  },
  'chSJ-m1|Il verbale': {
    why: `Un controllo senza verbale non è successo. Il verbale dice cosa hai trovato e cosa va fatto, e permette a chi gestisce gli account di agire e a un auditor di verificare che sia stato fatto.`,
    look: `Rileggi il file: c'è una riga per ogni problema, con l'account e l'azione richiesta (disattivare, attivare la MFA, verificare)?`,
  },
  // ------------------------------------------------------------------ SJ.2
  'chSJ-m2|La scansione': {
    why: `La scansione delle vulnerabilità è il punto di partenza della gestione delle patch: trova i servizi e le falle note. Salvarla è una prova del lavoro fatto e la base per confrontare i risultati dopo le correzioni.`,
    look: `Controlla che il file sia stato creato e contenga porte, versioni e le uscite degli script di vulnerabilità per ogni servizio.`,
  },
  'chSJ-m2|La più grave': {
    why: `Non si correggono tutte le vulnerabilità insieme: si comincia dalla più grave. Il punteggio CVSS è il primo criterio, a cui si aggiungono esposizione e sfruttamento attivo.`,
    look: `Nell'output cerca i punteggi accanto a ogni identificativo e trova il più alto. Guarda anche se è segnalata come sfruttata attivamente (KEV).`,
    red: [
      'Vulnerabilità con punteggio 9 o più nel catalogo KEV.',
    ],
  },
  'chSJ-m2|È esposta?': {
    why: `La stessa vulnerabilità è molto più urgente se il servizio è raggiungibile da Internet: chiunque può provarla, anche con programmi automatici. L'esposizione trasforma una falla grave in un'emergenza da correggere oggi.`,
    look: `Nel file dell'esposizione cerca \`range.lan\` e la porta del servizio, e leggi se è raggiungibile dall'esterno.`,
  },
  'chSJ-m2|Confronto': {
    why: `Una vulnerabilità riguarda versioni precise. Controllare una seconda macchina con una versione diversa ti dice se è già corretta, e ti dà un riferimento: "portate l'altra a questa versione".`,
    look: `Leggi la versione rilevata su range2.lan e confrontala con le versioni colpite dalla vulnerabilità, indicate da \`cve\`.`,
  },
  // ------------------------------------------------------------------ SJ.3
  'chSJ-m3|Quanti utenti presi di mira?': {
    why: `Pochi tentativi falliti su molti utenti diversi, in pochi minuti, sono il segno di un password spraying. Contare gli utenti distinti è ciò che distingue un attacco da una persona che ha dimenticato la password.`,
    look: `Filtra gli eventi 4625, prendi la colonna dell'utente, togli i doppioni e conta. Guarda anche gli orari e l'indirizzo di provenienza.`,
    red: [
      'Molti utenti diversi con un solo fallimento ciascuno, dallo stesso indirizzo.',
    ],
  },
  'chSJ-m3|Ha funzionato?': {
    why: `Uno spraying è un incidente solo se è riuscito. Un accesso valido dallo stesso indirizzo dei fallimenti vuol dire che l'attaccante ha un account vero, e da quel momento ogni sua azione sembra quella di un dipendente.`,
    look: `Tra gli eventi 4624 cerca quello con lo stesso indirizzo dei fallimenti e leggi l'utente e l'ora.`,
    red: [
      'Un 4624 dall\'indirizzo dello spraying, soprattutto di notte.',
    ],
  },
  'chSJ-m3|Cosa ha aperto?': {
    why: `Dopo l'accesso, la domanda è cosa ha visto o preso. Le cartelle condivise aperte dicono quali dati sono stati esposti, e quindi se è una violazione di dati personali da notificare.`,
    look: `Filtra gli eventi 5140 dell'account violato e conta le cartelle diverse. Leggi i loro nomi: contengono dati finanziari o personali?`,
    red: [
      'Accessi notturni a cartelle che l\'utente non usa per il suo lavoro.',
      'Cartelle di risorse umane o contabilità aperte da account di altri reparti.',
    ],
  },
  'chSJ-m3|Da quale macchina?': {
    why: `Un indirizzo interno non dice da solo quale computer sia: il DHCP li assegna e li cambia. Il log del DHCP collega l'indirizzo al nome del PC a quell'ora, e quel PC è probabilmente compromesso.`,
    look: `Cerca l'indirizzo nel log del DHCP e prendi la riga che copre l'ora dell'attacco. Leggi il nome del PC.`,
  },
  // ------------------------------------------------------------------ SJ.4
  'chSJ-m4|La nuova configurazione': {
    why: `L'hardening di SSH riduce gli attacchi più comuni: niente accesso diretto per l'amministratore, niente password, solo chiavi. Fare la modifica su una copia permette di rivederla prima di applicarla al server.`,
    look: `Apri il file nuovo e controlla che le quattro impostazioni abbiano il valore sicuro, senza \`#\` davanti. Verifica che l'accesso con chiave sia rimasto attivo.`,
  },
  'chSJ-m4|Il confronto': {
    why: `Chi rivede una modifica guarda solo le differenze. Una modifica piccola e chiara si approva in pochi minuti; una che cambia anche altro fa nascere dubbi e ritardi.`,
    look: `diff deve mostrare solo le righe che volevi cambiare, con la versione vecchia e quella nuova. Se compaiono altre differenze, controlla di non aver toccato altro.`,
  },
  'chSJ-m4|La chiave': {
    why: `Una chiave privata leggibile da altri utenti può essere copiata e usata per entrare dovunque sia autorizzata. SSH stesso rifiuta di usarla se i permessi sono troppo larghi.`,
    look: `Guarda i permessi con \`ls -l\` prima e dopo la correzione. Alla fine devono restare solo lettura e scrittura per il proprietario.`,
    red: [
      'Chiavi private leggibili da gruppo o altri.',
    ],
  },
  // ------------------------------------------------------------------ SJ.5
  'chSJ-m5|Scrivi il report': {
    why: `Molti clienti e molte aziende lavorano in inglese, e il report è il prodotto finale della settimana. Deve riassumere i problemi e le raccomandazioni in modo che anche chi non è tecnico capisca cosa fare.`,
    look: `Rileggi il report: ci sono le tre sezioni? Nei findings compaiono gli account, la vulnerabilità, lo spraying con l'account violato e l'hardening SSH?`,
  },
};
