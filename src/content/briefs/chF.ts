// Briefing del capitolo F · Fondamenti di sicurezza (triade, rischio, minacce, identità, regole).
import type { Brief } from '../../game/types';

export const BRIEFS_F: Record<string, Brief> = {
  'chF-m1|Le segnalazioni del mattino': {
    why: `Ogni lavoro di sicurezza comincia da una **segnalazione**: qualcuno nota che qualcosa non va e lo racconta con parole sue, spesso confuse. Il primo compito è leggere con attenzione e separare i **fatti** (cosa è successo, a chi, quando) dalle impressioni.`,
    look: `Per ogni caso annota tre cose: cosa **non funziona più** come prima, se qualcosa è stato **cambiato** e se qualcosa è finito **a chi non doveva**. Sono le tre domande che ti serviranno nei prossimi passi.`,
  },
  'chF-m1|Il primo cliente': {
    why: `Classificare un incidente in una delle tre proprietà della **triade** non è teoria: decide cosa fare per primo. Se i dati non si possono usare, la priorità è far ripartire il lavoro; se sono stati letti da estranei, capire cosa è uscito e chi avvisare; se sono stati cambiati, trovare e correggere ogni dato toccato.`,
    look: `Rileggi il caso A e chiediti: i dati sono stati letti da estranei? Sono stati modificati? Oppure ci sono, ma **non si possono usare**? La proprietà colpita è quella che corrisponde alla risposta "sì".`,
    red: [
      'File che di colpo non si aprono più, magari con un\'estensione nuova e strana: tipico di un ransomware.',
      'Un file di testo comparso in ogni cartella con istruzioni per pagare.',
    ],
  },
  'chF-m1|Il secondo cliente': {
    why: `Questo tipo di attacco è il più subdolo: tutto sembra normale, il documento è quello vero, ma un dato dentro è stato cambiato. Riconoscerlo ti fa capire che la difesa non è solo tecnica, ma anche di **procedura**.`,
    look: `Rileggi il caso B: la fattura era leggibile e arrivata come sempre. Quale dato è diverso da come dovrebbe essere? Chiediti se il problema è che qualcuno ha letto, cambiato o bloccato qualcosa.`,
    red: [
      'Un fornitore che comunica "nuove coordinate bancarie" via email.',
      'Un indirizzo del mittente quasi uguale a quello solito.',
      'Fretta e richieste di non seguire la procedura abituale.',
    ],
  },
  'chF-m1|Il terzo cliente': {
    why: `Certe violazioni non lasciano niente di rotto: i dati ci sono, sono giusti, tutto funziona. Ma qualcuno che non doveva li ha visti. Spesso non serve un hacker: basta un errore umano. E quando i dati riguardano persone, scattano obblighi di legge.`,
    look: `Rileggi il caso C: niente è stato cancellato né cambiato. Allora cosa è successo ai dati? Pensa a **chi** li ha ricevuti.`,
    red: ['Un allegato con dati personali inviato al destinatario sbagliato: è una violazione da gestire, non solo un imbarazzo.'],
  },
  'chF-m2|Il registro dei rischi': {
    why: `Nessuna azienda può difendersi da tutto: tempo e soldi sono limitati. Il **registro dei rischi** serve a decidere cosa sistemare per primo, con un criterio che si può spiegare a chi paga: **probabilità per impatto**. Senza calcolo si sceglie a sensazione, e la sensazione sbaglia.`,
    look: `Per ogni riga moltiplica i due numeri (da 1 a 5 ciascuno, quindi il risultato va da 1 a 25). Scrivi i risultati accanto e confrontali. Il più alto è la priorità, anche se non è quello che fa più paura.`,
    red: ['Sistemi raggiungibili da Internet e non aggiornati: sono cercati di continuo da programmi automatici, quindi la probabilità è alta.'],
  },
  'chF-m3|La posta della signora': {
    why: `Il **phishing** è il modo più comune con cui comincia un attacco: invece di forzare un sistema, si convince una persona a cliccare, pagare o dare la password. Riconoscerlo è una competenza che serve a tutti, e chi lavora in sicurezza deve saperla insegnare.`,
    look: `Per ogni messaggio controlla: l'**indirizzo del mittente** lettera per lettera (non solo il nome), la **fretta**, le **minacce**, le richieste di **saltare una procedura**, e dove porta il **link**. Un solo dettaglio strano non basta: conta l'insieme.`,
    red: [
      'Domini quasi uguali a quello vero, con parole o trattini in più.',
      'Scadenze strette e minacce ("entro le 17", "sarà sospeso").',
      'Richieste di pagare o di dare credenziali saltando i controlli abituali.',
      'Link che portano a siti che non c\'entrano con il mittente.',
    ],
  },
  'chF-m4|L\'account sbagliato': {
    why: `Chi attacca preferisce **entrare** piuttosto che forzare: un account con molti poteri e una password debole è la via più facile. Passare in rassegna gli account e cercare quello più esposto è uno dei primi controlli in ogni azienda.`,
    look: `Per ogni account incrocia quattro informazioni: quanti **permessi** ha, se ha la **MFA** (il secondo fattore), quanto è **vecchia** la password, e se qualcuno lo usa ancora davvero. Il più esposto è quello che ha il caso peggiore su tutte insieme.`,
    red: [
      'Account di servizio con permessi da amministratore e senza MFA.',
      'Password mai cambiate da anni, o conosciute da ex fornitori.',
      'Account di persone che hanno lasciato l\'azienda ancora attivi (account orfani).',
    ],
  },
  'chF-m5|Il contratto': {
    why: `Prima di qualunque test si legge il **contratto di ingaggio**: dice cosa si può toccare, quando e come. Andare fuori da quei confini è un reato e può fare danni veri, anche a persone. Leggerlo con attenzione è la prima competenza tecnica di chi fa test di sicurezza.`,
    look: `Cerca le sezioni sul **perimetro** (indirizzi autorizzati) e soprattutto sulle **esclusioni**: un indirizzo può stare dentro la rete autorizzata ed essere comunque vietato. Leggi anche orari, tecniche vietate e contatti d'emergenza.`,
    red: [
      'Apparecchi medici, industriali o di sicurezza fisica dentro il perimetro: vanno esclusi per iscritto.',
      'Un contratto senza orari, senza contatto d\'emergenza o senza divieto di attacchi che bloccano i servizi: prima di cominciare si chiede.',
    ],
  },
};
