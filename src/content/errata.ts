// Registro delle correzioni: ogni errore trovato nei contenuti, cosa è cambiato e in quale versione.
// Le correzioni nascono dalle prove di gioco e dalle segnalazioni dall'app (Opzioni → Segnalazioni).

export interface Erratum {
  ver: string;
  where: string;
  what: string;
}

export const ERRATA: Erratum[] = [
  { ver: '1.48', where: 'Capitolo 09 · Chi bussa a tutte le porte?', what: 'Il comando della lezione era `grep "Flags [S],"`: sul vero Linux non trova nulla, perché per grep `[S]` vuol dire "una S". Ora è `grep "Flags \\[S\\],"`, con la spiegazione.' },
  { ver: '1.48', where: 'Shell del gioco', what: 'grep trattava il testo cercato come letterale anche senza -F: `grep -c .` dava 0 e `grep "a\\|b"` non trovava niente. Ora segue le regole POSIX come su Linux.' },
  { ver: '1.47', where: 'Banca domande', what: 'Riscritte le risposte sbagliate di 80 domande nuove: la giusta si riconosceva perché era la più lunga.' },
  { ver: '1.47', where: 'Banca domande', what: 'Rinominata "Cosa fa un SIEM?": esisteva già una domanda con lo stesso testo e una correzione collegata.' },
  { ver: '1.46', where: 'Domande pratiche', what: 'L\'ordine di partenza delle domande da ordinare non è mai già quello giusto.' },
  { ver: '1.43', where: 'Obiettivi d\'esame', what: 'La padronanza di un obiettivo non somma più i capitoli secondari: un 85% non diventa più 91%.' },
  { ver: '1.42', where: 'Manuale del Runner', what: 'Le sezioni di teoria compaiono nella missione giusta (scelta a mano): l\'aggancio automatico sbagliava capitolo in alcuni casi.' },
  { ver: '1.41', where: 'Domande di ripasso', what: 'Riscritte decine di risposte sbagliate troppo corte, che rendevano ovvia quella giusta.' },
  { ver: '1.41', where: 'Palestra · cut-uid0', what: 'La soluzione usava l\'ancora `$` che la shell del gioco non supportava: ora usa `grep ":0"`.' },
  { ver: '1.40', where: 'Capitolo IA', what: 'Il registro web si chiama `agente/access_log` e non `.log`: falsava la risposta di un esercizio PowerShell del capitolo 12.' },
];
