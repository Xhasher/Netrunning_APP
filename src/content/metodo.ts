// "Come si studia qui": la prima volta, si spiega anche il metodo. Chi studia tende a credere
// che rileggere ed evidenziare funzioni meglio che mettersi alla prova, ed è il contrario
// (Dunlosky e altri, 2013): dirlo subito aiuta a usare bene gli strumenti del corso.
import type { LessonStep } from '../game/types';

export function studyLesson(since: number): LessonStep {
  return {
    kind: 'lesson',
    since,
    noAnalogies: true,
    title: 'Come si studia in questo gioco',
    body: `Prima di accendere il deck, una cosa su **come** imparerai, fuori dalla storia. Qui ti verranno spiegate cose che non hai mai visto: comandi, reti, attacchi. Non serve essere portati. Serve studiarle nel modo giusto, e il modo giusto non è quello che pensano quasi tutti.

**Rileggere non basta.** Rileggere ed evidenziare danno la sensazione di sapere, ma quello che resta in testa è poco. Quello che funziona davvero, secondo decenni di ricerche, è questo:

- **Provare a ricordare, prima di riguardare.** Ogni volta che tiri fuori dalla memoria una cosa, anche con fatica, la fissi. Per questo troverai i riquadri 🤔 **"Pensaci, poi tocca"**: prima rispondi tu, anche a caso, poi leggi. Sbagliare va benissimo: un tentativo sbagliato aiuta a ricordare la risposta giusta.
- **Pezzi piccoli, poi subito la pratica.** Le lezioni sono brevi, e dopo ognuna c'è l'esercizio che la usa. Leggi con calma, poi fai.
- **Agganciare il nuovo a quello che conosci.** I riquadri 🔦 **"In parole povere"** traducono ogni comando in un'immagine di tutti i giorni: un evidenziatore, un buttafuori, una catena di montaggio. Le immagini si ricordano meglio delle definizioni.
- **Chiederti sempre "perché?".** Prima di ogni esercizio trovi perché si fa, cosa guardare e cosa deve insospettirti. Un comando di cui sai il perché non lo dimentichi.
- **Spiegarlo a voce alta.** Alla fine di ogni lezione su un comando ti verrà chiesto di dire, con parole tue, a cosa serve. Se non ci riesci, hai trovato il punto da rileggere.
- **Ripassare a distanza di giorni.** Dieci minuti oggi e dieci tra tre giorni valgono più di un'ora tutta insieme. La sezione **Memoria** ti ripropone le carte proprio quando stai per dimenticarle, e le **verifiche** di fine capitolo mescolano argomenti vecchi e nuovi, come succede nel lavoro vero.

?! Prova subito: senza tornare su, quali sono due cose che funzionano meglio del rileggere?
?= Per esempio: provare a ricordare prima di riguardare (i riquadri 🤔), e ripassare a distanza di giorni (la Memoria). Valgono anche: pezzi piccoli con subito la pratica, le immagini 🔦, chiedersi "perché?", spiegarlo a voce alta.

Hai appena fatto la prima cosa del metodo: hai provato a ricordare. Ora torna nella storia.`,
  };
}
