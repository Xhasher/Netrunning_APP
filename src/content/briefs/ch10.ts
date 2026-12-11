// Briefing del capitolo 10 · Ricognizione e OSINT.
import type { Brief } from '../../game/types';

export const BRIEFS_10: Record<string, Brief> = {
  'ch10-m1|Il registro dei domini': {
    why: `Prima di un attacco si raccolgono informazioni pubbliche: è la ricognizione passiva, e non lascia tracce sui server del bersaglio. Il whois rivela contatti, date e fornitori. Chi difende lo consulta per sapere cosa sta regalando agli attaccanti, e cosa conviene nascondere con i servizi di privacy del registrar.`,
    look: `Scorri i campi del record: registrante, date di creazione e scadenza, server DNS e contatti. Cerca il contatto tecnico con un indirizzo email.`,
    red: [
      'Email nominative o di reparto pubbliche: diventano bersagli di phishing mirato.',
      'Un dominio vicino alla scadenza: se non viene rinnovato, chiunque può comprarlo.',
    ],
  },
  'ch10-m2|Posta e SPF': {
    why: `I record DNS della posta dicono chi riceve le email del dominio e quali server possono spedirle a suo nome. Se il record SPF è assente o troppo permissivo, chiunque può mandare email che sembrano davvero dell'azienda: la base perfetta per un phishing contro i suoi clienti.`,
    look: `Nel record MX leggi i server di posta. Tra i TXT cerca quello che comincia con \`v=spf1\` e guarda come finisce: \`-all\`, \`~all\` o \`+all\` cambiano tutto.`,
    red: [
      'SPF che finisce con `+all`, oppure nessun record SPF.',
      'Nessun record DMARC (`_dmarc.dominio`).',
    ],
  },
  'ch10-m2|Il server dimenticato': {
    why: `Ogni certificato HTTPS emesso finisce in registri pubblici, e con lui il nome del sottodominio. Così si scoprono server che l'azienda stessa ha dimenticato: vecchi ambienti di prova, siti di campagne finite. Nessuno li aggiorna e nessuno li sorveglia, quindi sono gli ingressi preferiti.`,
    look: `Per ogni sottodominio guarda il nome e la data del certificato. Cerca nomi che fanno pensare a prove o versioni vecchie, con certificati di anni fa. Poi verifica con dig se ha ancora un indirizzo.`,
    red: [
      'Sottodomini con `dev`, `test`, `old`, `staging`, `backup` nel nome.',
      'Certificati scaduti da anni su un nome che risponde ancora.',
    ],
  },
  'ch10-m3|Il catalogo': {
    why: `I documenti pubblicati portano con sé i metadati: chi li ha scritti, con quale programma, e a volte i percorsi della rete interna da cui sono stati creati. Un attaccante ci ricava nomi di dipendenti, versioni di software e nomi di server senza toccare la rete dell'azienda.`,
    look: `exiftool elenca decine di campi. Cerca autore, programma, date e soprattutto il campo che contiene un percorso con due barre iniziali: il nome subito dopo è il server.`,
    red: [
      'Nomi di persone, nomi utente e percorsi interni nei metadati di file pubblici.',
      'Versioni di software vecchie nel campo del programma che ha creato il file.',
    ],
  },
  'ch10-m4|Cosa espone Neon Ottica': {
    why: `Conoscere software e versione di ogni servizio esposto permette di confrontarli con i database di vulnerabilità note. È così che si trovano le falle più pericolose: quelle per cui esiste già una correzione, ma nessuno l'ha installata.`,
    look: `Per ogni riga del file prendi prodotto e versione e chiedi a \`cve\`. Annota il punteggio CVSS e se la falla risulta già sfruttata. Alcune versioni non avranno niente: sono aggiornate.`,
    red: [
      'Punteggi CVSS sopra 9 su servizi esposti a Internet.',
      'Vulnerabilità segnalate come già sfruttate dagli attaccanti.',
      'VPN e firewall non aggiornati: sono la porta d\'ingresso di molti attacchi ransomware.',
    ],
  },
  'ch10-m4|La priorità': {
    why: `Non si può correggere tutto subito. La priorità si decide combinando tre cose: quanto è grave la falla, quanto è esposto il sistema e se viene già sfruttata. A volte la correzione migliore non è aggiornare ma spegnere ciò che non serve più.`,
    look: `Confronta i risultati: quale servizio ha il punteggio più alto, è raggiungibile da Internet e non è sorvegliato da nessuno? Ti serve il suo sottodominio completo.`,
  },
};
