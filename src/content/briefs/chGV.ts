// Briefing del capitolo GV · Le regole del gioco (rischi, modifiche, fornitori, continuità, NIS2).
import type { Brief } from '../../game/types';

export const BRIEFS_GV: Record<string, Brief> = {
  // ------------------------------------------------------------------ GV.1
  'chGV-m1|Il fascicolo': {
    why: `La governance decide **cosa** proteggere per primo, **chi** ne è responsabile e **cosa** fare quando qualcosa va storto. Per un soggetto essenziale NIS2 non è facoltativa: la legge chiede misure, responsabili e notifiche entro scadenze precise. Prima dei dati, devi sapere che obblighi ha il cliente.`,
    look: `Annota il settore del cliente, che tipo di soggetto è per la NIS2 e l'elenco dei documenti: registro dei rischi, modifiche, fornitori, analisi d'impatto, prova di ripristino.`,
  },
  'chGV-m1|Il rischio più alto': {
    why: `Il budget e il tempo sono limitati: si lavora prima sui rischi con il punteggio più alto, cioè quelli probabili **e** dannosi insieme. Moltiplicare probabilità e impatto dà un ordine chiaro, che si può spiegare al consiglio di amministrazione.`,
    look: `Ogni riga dell'output ha il punteggio e l'id del rischio, dal più alto. Leggi il primo, poi riapri il registro per capire di che rischio si tratta.`,
    red: [
      'Rischi con probabilità alta perché sono già successi, trattati come ipotetici.',
    ],
  },
  'chGV-m1|Rischi orfani': {
    why: `Un rischio senza responsabile non lo gestisce nessuno: nessuno controlla che le misure vengano fatte, nessuno risponde se succede. È uno dei primi punti che un auditor segnala, soprattutto se riguarda un rischio alto.`,
    look: `awk mostra solo le righe con il campo del responsabile vuoto. Contale e guarda di quali rischi si tratta: c'è anche quello più alto?`,
    red: [
      'Rischi alti senza responsabile o senza trattamento.',
    ],
  },
  // ------------------------------------------------------------------ GV.2
  'chGV-m2|Senza paracadute': {
    why: `Ogni modifica a un sistema importante deve avere un piano di rientro: come si torna indietro se qualcosa va storto. Senza, un intoppo a metà lavoro diventa un fermo che nessuno sa risolvere. Il comitato delle modifiche esiste proprio per non approvare salti nel vuoto.`,
    look: `awk mostra le modifiche senza piano di rientro. Leggi l'id e cosa riguarda: quanto è critico il sistema toccato?`,
    red: [
      'Modifiche a database o sistemi di produzione senza piano di rientro.',
    ],
  },
  'chGV-m2|La regola delle tre di notte': {
    why: `Confrontare le modifiche approvate con quelle fatte davvero trova le modifiche **non autorizzate**: errori, scorciatoie o un attaccante con credenziali valide. Su un firewall che protegge gli impianti, una regola aperta senza richiesta può esporre i comandi di pompe e valvole.`,
    look: `Ogni riga del registro ha ora, utente, azione e riferimento alla richiesta. Cerca quella senza ticket e leggi utente, ora e cosa ha aperto.`,
    red: [
      'Modifiche al firewall senza richiesta, di notte.',
      'Porte di protocolli industriali (502 Modbus, 102 S7, 20000 DNP3) aperte verso qualsiasi indirizzo.',
    ],
  },
  // ------------------------------------------------------------------ GV.3
  'chGV-m3|Dati senza garanzie': {
    why: `Un fornitore con accesso remoto ai tuoi sistemi è un ingresso in più, e la sua sicurezza diventa la tua. Molti attacchi gravi sono passati da un fornitore. Chi ha accesso e nessuna garanzia (certificazioni, verifiche) è il primo da controllare.`,
    look: `awk tiene solo i fornitori senza certificazione e con accesso remoto. Leggi il nome e, nel registro completo, quali dati tratta e se è mai stato verificato.`,
    red: [
      'Fornitori con accesso remoto mai verificati.',
      'Fornitori che trattano dati di molti clienti senza certificazioni o clausole di sicurezza.',
    ],
  },
  'chGV-m3|Una settimana di silenzio': {
    why: `La NIS2 chiede un primo avviso all'autorità entro 24 ore dalla scoperta di un incidente significativo. Se un fornitore può avvisarti con molto più ritardo, rischi di scoprire il suo incidente quando la tua scadenza è già passata. I contratti vanno allineati agli obblighi di legge.`,
    look: `L'ordinamento mette in cima il tempo più lungo, con il nome del fornitore. Confrontalo con le 24 ore della NIS2.`,
    red: [
      'Tempi di notifica nei contratti più lunghi delle scadenze di legge.',
    ],
  },
  // ------------------------------------------------------------------ GV.4
  'chGV-m4|Backup troppo radi': {
    why: `L'RPO è quanti dati un servizio può permettersi di perdere. Se il backup si fa meno spesso di così, in un incidente si perde più di quanto l'azienda abbia detto di poter sopportare. È un confronto semplice tra due numeri, ma spesso nessuno lo fa.`,
    look: `awk mostra i servizi in cui l'intervallo dei backup è più lungo dell'RPO. Leggi il nome e confronta i due valori.`,
    red: [
      'Servizi critici con backup giornalieri e RPO di un\'ora o meno.',
    ],
  },
  'chGV-m4|La prova che non regge': {
    why: `Un piano di continuità vale solo se è stato provato. L'RTO è il tempo entro cui un servizio deve tornare; la prova di ripristino dice quanto ci mette davvero. Se il tempo reale supera l'obiettivo, il piano promette qualcosa che non può mantenere.`,
    look: `Nel resoconto cerca la riga del telecontrollo e leggi il tempo reale di ripristino. Confrontalo con l'RTO della BIA. Guarda anche quali servizi non sono stati provati.`,
    red: [
      'Tempi reali di ripristino molto più lunghi dell\'RTO.',
      'Servizi critici mai provati.',
    ],
  },
  'chGV-m4|Il promemoria per la crisi': {
    why: `Durante una crisi nessuno ha tempo di rileggere una direttiva. Un promemoria con le scadenze, a chi notificare e cosa scrivere evita di mancare un obbligo di legge mentre si combatte l'incidente. Se ci sono dati personali, c'è anche la scadenza del GDPR verso il Garante.`,
    look: `Rileggi il promemoria: ci sono le tre scadenze NIS2 con le ore e a chi va mandata la notifica? C'è la riga per i dati personali?`,
  },
};
