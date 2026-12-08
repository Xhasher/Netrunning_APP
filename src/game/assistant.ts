// Bit: l'assistente delle missioni. Tutta la logica è qui, senza DOM, così si può provare nei test.
// Risponde solo con ciò che la missione in corso ha già spiegato (lezioni, glossario, Manuale)
// e non dà mai la soluzione del passo: per quella c'è il pulsante Suggerimento.

import { GLOSSARY, type GlossaryEntry } from '../content/glossary';
import '../engine/manual';
import { MANPAGES } from '../engine/manpages';
import { commandsInMarkup, PROSE_SKIP } from './cmdparse';
import type { Markup, Step } from './types';

export interface AssistCtx {
  steps: Step[];
  /** indice del passo in corso */
  at: number;
}

export interface Reply {
  text: Markup;
  /** schede del Manuale da proporre */
  refs: string[];
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Il testo che il giocatore ha già potuto leggere: le lezioni fino al passo in corso, il resto dei passi già superati. */
export function seenText(ctx: AssistCtx): string[] {
  const out: string[] = [];
  ctx.steps.forEach((st, i) => {
    if (i > ctx.at) return;
    if (st.kind === 'lesson') out.push(st.body);
    else if (i < ctx.at) out.push(st.kind === 'task' ? `${st.body}\n\n${st.success}` : `${st.question}\n\n${st.explain}`);
    else if (st.kind === 'quiz') out.push(st.question);
  });
  return out;
}

/** I comandi spiegati finora nella missione (solo quelli con una scheda nel Manuale). */
export function lessonCommands(ctx: AssistCtx): string[] {
  const set = new Set<string>();
  for (const t of seenText(ctx)) for (const c of commandsInMarkup(t)) if (MANPAGES[c]) set.add(c);
  return [...set];
}

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function hasForm(text: string, e: GlossaryEntry): boolean {
  return [e.term, ...(e.aliases ?? [])].some((f) =>
    new RegExp(`(?<![\\p{L}\\p{N}_])${escRe(f)}(?![\\p{L}\\p{N}_])`, e.exact ? 'u' : 'iu').test(text),
  );
}

/** Le parole difficili (dal glossario) che compaiono nei testi già letti. */
export function lessonTerms(ctx: AssistCtx): GlossaryEntry[] {
  const text = seenText(ctx)
    .join('\n')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ');
  return GLOSSARY.filter((e) => hasForm(text, e));
}

/** Spiegazioni dei messaggi d'errore più comuni, in parole semplici. */
const ERRORS: { re: RegExp; text: string; advice?: string }[] = [
  { re: /No such file or directory/i, text: 'Il terminale non trova quel file o quella cartella **partendo da dove sei adesso**. Di solito è un nome scritto male (maiuscole comprese) oppure sei nella cartella sbagliata.', advice: 'Controlla con `pwd` dove sei e con `ls` cosa c\'è. Il tasto TAB completa i nomi al posto tuo.' },
  { re: /Permission denied/i, text: 'Il file o la cartella esiste, ma **non hai il permesso** di fare quella cosa.', advice: 'Guarda i permessi con `ls -l`: le lettere r, w, x dicono chi può leggere, scrivere, eseguire.' },
  { re: /command not found|non trovato/i, text: 'Il terminale non conosce **il primo nome** che hai scritto: è il nome del comando a essere sbagliato, non il resto.', advice: 'Controlla l\'ortografia. Il tasto TAB completa anche i nomi dei comandi, e `help` li elenca tutti.' },
  { re: /Not a directory/i, text: 'Hai trattato un **file** come se fosse una cartella (per esempio con `cd`, o mettendo `/` dopo un file).', advice: 'Con `ls -l` le cartelle hanno una `d` all\'inizio della riga; i file un trattino.' },
  { re: /Is a directory/i, text: 'Hai chiesto a un comando che lavora sui **file** di aprire una cartella (per esempio `cat cartella`).', advice: 'Per guardare dentro una cartella si usa `ls`; per entrarci `cd`.' },
  { re: /missing operand|missing (file|argument)/i, text: 'Al comando **manca qualcosa** su cui lavorare: un nome di file, una cartella, un valore.', advice: 'Aggiungi dopo il comando, separato da uno spazio, la cosa su cui deve agire.' },
  { re: /invalid option|unrecognized option|illegal option/i, text: 'Hai usato un\'**opzione** (quelle col trattino, come `-l`) che il comando non conosce.', advice: 'Le opzioni giuste sono nella scheda del comando, nel Manuale.' },
  { re: /Directory not empty/i, text: 'La cartella che vuoi cancellare **non è vuota**: `rmdir` cancella solo cartelle vuote.', advice: 'Prima guarda cosa c\'è dentro con `ls`. Svuotarla va fatto con calma: cancellare è per sempre.' },
  { re: /File exists/i, text: 'Esiste **già** qualcosa con quel nome, quindi il comando non lo ricrea.', advice: 'Scegli un altro nome, oppure usa quello che c\'è già.' },
  { re: /Operation not permitted/i, text: 'Il sistema **non permette** questa operazione al tuo utente, nemmeno se il file è tuo.', advice: 'Alcune cose le può fare solo l\'amministratore: non è un errore di scrittura.' },
  { re: /syntax error|unexpected|unterminated|unmatched/i, text: 'La riga è **scritta in modo che il terminale non riesce a leggerla**: virgolette non chiuse, simboli fuori posto, parentesi spaiate.', advice: 'Rileggi la riga un pezzo alla volta e controlla che ogni virgoletta aperta sia chiusa.' },
];

/** Spiega un messaggio d'errore e, se la riga era composta, cosa è successo al resto. */
export function explainError(err: string, line = ''): Reply {
  const hit = ERRORS.find((e) => e.re.test(err));
  const parts: string[] = [];
  parts.push(hit ? hit.text : 'Leggi il messaggio d\'errore per intero: quasi sempre dice **quale parola** non va, prima dei due punti.');
  const bare = line.replace(/"[^"]*"|'[^']*'/g, '');
  if (/&&/.test(bare)) parts.push('La riga usava `&&`: appena un comando fallisce, **quelli dopo non partono**. È proprio la protezione che volevi.');
  else if (/;/.test(bare) && !/\b(for|while|if)\b/.test(bare)) parts.push('La riga usava `;`: i comandi dopo **sono partiti lo stesso**, anche se uno è fallito. Controlla che non abbiano fatto danni.');
  if (hit?.advice) parts.push(hit.advice);
  const cmd = commandsInMarkup('`' + line + '`').find((c) => MANPAGES[c]);
  return { text: parts.join('\n\n'), refs: cmd ? [cmd] : [] };
}

/** "Cosa devo fare?": riformula l'obiettivo senza dare la soluzione. */
export function whatToDo(ctx: AssistCtx): Reply {
  const st = ctx.steps[ctx.at];
  if (!st) return { text: 'La missione è finita: torna alla mappa per la prossima.', refs: [] };
  if (st.kind === 'lesson') return { text: 'Questo passo è una **lezione**: leggila con calma e prova pure gli esempi nel terminale. Quando hai finito premi **Avanti**.', refs: [] };
  if (st.kind === 'quiz') return { text: 'È una **domanda**: rileggi la lezione qui sopra e scegli la risposta che ti convince. Se sbagli ti spiego il perché, non perdi niente.', refs: [] };
  const flag = !!st.answer;
  // l'obiettivo non lo ripeto: nel riquadro i comandi già studiati sono coperti, qui li scoprirei
  const lines = [`Guarda il riquadro giallo **OBIETTIVO**: dice cosa deve succedere, non come farlo. Il "come" è nella lezione di questo passo e in quelle prima.`];
  lines.push(
    flag
      ? 'Qui devi **trovare un\'informazione** e inviarla con `flag` seguito dalla risposta. Prima cercala con i comandi della lezione.'
      : 'Lo controllo io dai comandi che scrivi nel terminale: quando è fatto compare **✔ OBIETTIVO COMPLETATO**.',
  );
  lines.push('Se sei in difficoltà, il pulsante **Suggerimento** ti aiuta un passo alla volta.');
  return { text: lines.join('\n\n'), refs: [] };
}

/** Piccole spiegazioni che i principianti chiedono più spesso. */
const FAQ: { keys: string[]; text: string; ref?: string }[] = [
  { keys: ['&&', 'e commerciale', 'concaten', 'piu comandi', 'due comandi', 'insieme', 'una riga', 'stessa riga'], text: 'Puoi scrivere più comandi in una riga. Con `;` partono **tutti, uno dopo l\'altro**, qualunque cosa succeda. Con `&&` il secondo parte **solo se il primo è andato bene**: `cd prove && ls`.', ref: 'concatena' },
  { keys: [';', 'punto e virgola'], text: '`;` separa due comandi sulla stessa riga: partono uno dopo l\'altro **anche se il primo fallisce**. Per essere più prudenti si usa `&&`.', ref: 'concatena' },
  { keys: ['..', 'due punti', 'tornare indietro', 'torna indietro', 'risalire', 'indietro', 'cartella di sopra', 'cartella sopra'], text: '`..` è la cartella **che contiene** quella in cui sei. `cd ..` risale di un livello, `cd ../..` di due in un colpo solo.', ref: 'cd' },
  { keys: ['~', 'tilde', 'home', 'casa'], text: '`~` è la tua **cartella home**, il punto di partenza. `cd ~` (o solo `cd`) ti riporta lì da qualunque posto; `~/missioni` è la cartella missioni dentro la home.', ref: 'cd' },
  { keys: ['percorso', 'assoluto', 'relativo', 'slash', '/'], text: 'Un percorso che inizia con `/` (o `~`) è **assoluto**: parte sempre dallo stesso punto. Senza, è **relativo**: parte dalla cartella in cui sei adesso (`pwd`).', ref: 'cd' },
  { keys: ['vedo i file', 'vedere i file', 'elencare', 'elenco dei file', 'cosa c\'e', 'cosa ce dentro', 'contenuto della cartella'], text: '`ls` elenca file e cartelle di dove sei; `ls cartella` quelli di un\'altra cartella senza entrarci.', ref: 'ls' },
  { keys: ['leggere un file', 'leggo un file', 'aprire un file', 'apro un file', 'dentro un file', 'contenuto di un file', 'contenuto del file'], text: '`cat nomefile` mostra il contenuto di un file di testo. Se il file è lungo, `less nomefile` lo fa scorrere una pagina alla volta.', ref: 'cat' },
  { keys: ['tab', 'completa', 'autocomplet'], text: 'Scrivi le prime lettere di un nome e premi **TAB**: il terminale completa il resto. Evita gli errori di battitura.' },
  { keys: ['pipe', '|', 'barra verticale', 'tubo'], text: 'La barra `|` passa **l\'output** di un comando come input del comando dopo: `cat file | grep parola`. Non c\'entra con `&&`, che decide solo **se** il secondo parte.', ref: 'pipe' },
  { keys: ['>', 'redirez', 'salvare', 'salva', 'scrivere in un file'], text: '`>` manda l\'output in un file **sovrascrivendolo**; `>>` lo **aggiunge in fondo**.' },
  { keys: ['flag', 'risposta', 'inviare', 'invio'], text: 'Quando un obiettivo chiede di trovare qualcosa, la risposta si invia con `flag` seguito dal valore: `flag 1234`.' },
  { keys: ['opzione', 'opzioni', 'trattino', '-l', '-a'], text: 'Le **opzioni** cambiano il comportamento di un comando e iniziano con un trattino: `ls -l` mostra i dettagli, `ls -a` anche i file nascosti.' },
  { keys: ['nascost', 'punto davanti', 'file con il punto'], text: 'I file il cui nome inizia con un punto (`.config`) sono **nascosti**: `ls` non li mostra, `ls -a` sì.', ref: 'ls' },
  { keys: ['dove sono', 'dove mi trovo', 'cartella attuale', 'pwd'], text: '`pwd` ti dice **in quale cartella sei**. Il nome compare anche nel prompt, prima del `$`.', ref: 'pwd' },
  { keys: ['errore', 'sbagliato', 'non funziona', 'non va'], text: 'Leggi il messaggio d\'errore: prima dei due punti c\'è il comando, dopo il motivo. Se vuoi, tocca **Cosa vuol dire l\'errore?** e te lo traduco io.' },
];

const STOP = new Set('che cosa come cosa per con del della dei delle di da in un una uno il lo la le gli i e o a al alla ai mi ti si non sono fare fa faccio devo posso vuol dire significa serve quando dove perche qual quale quali questo questa quello quella ho hai ha cos e\' cos\'e'.split(' '));

function words(q: string): string[] {
  return norm(q)
    .split(/[^a-z0-9~&;|>./-]+/)
    .filter((w) => w && !STOP.has(w));
}

const near = (a: string, b: string) => a === b || (a.length >= 5 && b.length >= 5 && a.slice(0, 5) === b.slice(0, 5));

/** Risponde a una domanda libera usando la lezione in corso, il glossario e il Manuale. */
export function answer(question: string, ctx: AssistCtx): Reply {
  const q = norm(question);
  const ws = words(question);
  if (!ws.length && !/[~&;|>]/.test(q)) return { text: 'Scrivimi una parola della lezione, un comando o un messaggio d\'errore, e ti spiego quello che so.', refs: [] };

  // un messaggio d'errore incollato
  if (ERRORS.some((e) => e.re.test(question))) return explainError(question);

  const found: { score: number; text: string; ref?: string }[] = [];
  const inLesson = new Set(lessonCommands(ctx));

  // comandi nominati nella domanda
  for (const w of ws) {
    const m = MANPAGES[w];
    if (!m || m.name.length < 2) continue;
    // parole che sono anche italiane o inglesi comuni ("file", "date"): contano solo se si parla di comandi
    if (PROSE_SKIP.has(w) && !/comando|cosa fa|`/.test(q)) continue;
    const ex = m.examples?.[0];
    found.push({
      score: 10 + (inLesson.has(w) ? 3 : 0),
      text: `\`${m.name}\`: ${m.short}${ex ? `\n\nEsempio: \`${ex[0]}\` (${ex[1]})` : ''}`,
      ref: m.name,
    });
  }

  // domande frequenti
  for (const f of FAQ) {
    const hits = f.keys.filter((k) => (/^[^a-z]+$/.test(k) ? question.includes(k) : q.includes(k))).length;
    if (hits) found.push({ score: 6 + hits * 2, text: f.text, ref: f.ref });
  }

  // parole del glossario
  for (const e of GLOSSARY) {
    if (hasForm(question, e)) found.push({ score: 8, text: `**${e.term}**: ${e.def}` });
  }

  // paragrafi della lezione che contengono le parole della domanda
  const paras = seenText(ctx)
    .flatMap((t) => t.split(/\n\s*\n/))
    .filter((p) => !p.startsWith('```') && p.length > 30);
  for (const p of paras) {
    const pw = words(p);
    const hits = ws.filter((w) => w.length >= 3 && pw.some((x) => near(w, x))).length;
    if (hits >= Math.min(2, ws.length)) found.push({ score: 3 + hits, text: `Dalla lezione: ${p.replace(/^@\w+:\s*/, '').replace(/^(!!|\?\?)\s*/, '')}` });
  }

  if (!found.length) {
    const cmds = [...inLesson].slice(0, 6).map((c) => `\`${c}\``).join(', ');
    return {
      text: `Su questo non so dirti molto. ${cmds ? `In questa missione si parla di ${cmds}: chiedimi di uno di loro, ` : 'Prova con '}oppure cerca nel **Manuale**.`,
      refs: [],
    };
  }
  found.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const top = found.filter((f) => (seen.has(f.text) ? false : (seen.add(f.text), true))).slice(0, 2);
  return { text: top.map((f) => f.text).join('\n\n'), refs: [...new Set(top.map((f) => f.ref).filter((r): r is string => !!r && !!MANPAGES[r]))] };
}

/** Una frase di riepilogo dei comandi della lezione, per il chip "Comandi della lezione". */
export function commandsReply(ctx: AssistCtx): Reply {
  const cmds = lessonCommands(ctx);
  if (!cmds.length) return { text: 'In questa parte della missione non ci sono ancora comandi nuovi: leggi la lezione e poi chiedimi.', refs: [] };
  return {
    text: 'I comandi di cui si parla finora:\n\n' + cmds.map((c) => `- \`${c}\`: ${MANPAGES[c].short}`).join('\n'),
    refs: cmds.slice(0, 4),
  };
}

export function termsReply(ctx: AssistCtx): Reply {
  const t = lessonTerms(ctx);
  if (!t.length) return { text: 'Niente parole strane finora: se qualcosa non è chiaro, scrivimelo qui sotto.', refs: [] };
  return { text: t.slice(0, 6).map((e) => `- **${e.term}**: ${e.def}`).join('\n'), refs: [] };
}
