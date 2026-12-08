// "Una riga, più comandi": la stessa missione nelle due campagne, con personaggi e cartelle diversi.
// Si sale per gradi: più livelli in un solo cd (../..), poi ; (uno dopo l'altro), poi && (solo se il
// precedente è riuscito) e perché && è più sicuro, infine una riga con tre comandi.

import type { Shell } from '../engine/shell';
import type { Mission } from '../game/types';

export interface ChainSetup {
  id: string;
  who: 'nyx' | 'juno';
  /** cartella nella home, poi due livelli sotto */
  root: string;
  mid: string;
  leaf: string;
  /** il file nella cartella più profonda e quello nella cartella di mezzo */
  file: string;
  label: string;
  /** contenuti dei file */
  fileText: string[];
  labelText: string[];
  /** inizio e fine della storia */
  intro: string;
  outro: string;
  xp: number;
  /** cartella dell'esempio sul rischio di ; con rm */
  tmp: string;
}

export const CHAIN_CYBER: ChainSetup = {
  id: 'ch01-m7',
  who: 'nyx',
  root: 'deposito',
  mid: 'scaffale',
  leaf: 'cassa',
  file: 'biglietto.txt',
  label: 'etichetta.txt',
  fileText: ['Se leggi questo biglietto, sei entrato in tre cartelle con un solo cd.', 'Adesso torna su di due livelli, sempre con un solo comando.'],
  labelText: ['SCAFFALE 7 - materiale di Rook', 'Contenuto: una cassa di vecchi deck, da non toccare.'],
  intro: `Le tre e mezza. Nyx ti guarda scrivere \`cd\`, poi \`ls\`, poi di nuovo \`cd\`, una riga alla volta.

@nyx: Funziona. Ma un lavoro vero sono decine di passaggi, e scriverli uno per uno è lento e pieno di occasioni per sbagliare. Stanotte ti insegno a mettere **più comandi in una riga sola**. Si comincia con poco.

Nella tua home c'è la cartella \`deposito\`: dentro c'è \`scaffale\`, e dentro ancora \`cassa\`.`,
  outro: `@nyx: Tre comandi, una riga, e se uno sbaglia gli altri si fermano. È così che scrivono quelli bravi. Adesso sì che sei pronto per Rook.`,
  xp: 120,
  tmp: 'tmp_prove',
};

export const CHAIN_EH: ChainSetup = {
  id: 'chH1-m6',
  who: 'juno',
  root: 'ghostline/archivio',
  mid: 'clinica',
  leaf: 'referti',
  file: 'nota.txt',
  label: 'indice.txt',
  fileText: ['Nota di Juno: tre cartelle con un solo cd. Ottimo.', 'Adesso torna su di due livelli, sempre con un solo comando.'],
  labelText: ['ARCHIVIO GHOSTLINE - clinica di Little Europe', 'Qui finiscono le copie delle prove, una cartella per caso.'],
  intro: `La copia del server della clinica è al sicuro. Juno ti osserva mentre ti muovi nell'archivio della Ghostline: \`cd\`, \`ls\`, \`cd\`, un comando per riga.

@juno: Va bene, ma sei lentissimo. Quando lavoreremo sul serio avrai centinaia di passaggi da fare, e ogni riga in più è un'occasione per sbagliare. Ti faccio vedere come si mettono **più comandi in una riga sola**. Un pezzo alla volta.

Nella tua home c'è \`ghostline/archivio\`: dentro c'è \`clinica\`, e dentro ancora \`referti\`.`,
  outro: `@juno: Tre comandi, una riga, e se il primo fallisce gli altri non partono. Così si lavora sulle prove: niente comandi che girano nella cartella sbagliata.`,
  xp: 120,
  tmp: 'copie_temporanee',
};

/** I file della missione, nella home. */
export function addChainFiles(sh: Shell, s: ChainSetup): void {
  const mine = { owner: sh.user, group: sh.user };
  const base = `${sh.home}/${s.root}`;
  sh.fs.writeFile(`${base}/${s.mid}/${s.leaf}/${s.file}`, s.fileText.join('\n') + '\n', mine);
  sh.fs.writeFile(`${base}/${s.mid}/${s.label}`, s.labelText.join('\n') + '\n', mine);
}

const lineOf = (sh: Shell) => sh.history[sh.history.length - 1] ?? '';

export function chainMission(s: ChainSetup): Mission {
  const at = (sh: Shell, rel = '') => `${sh.home}/${s.root}${rel}`;
  const deep = `${s.root}/${s.mid}/${s.leaf}`;
  const who = `@${s.who}:`;
  return {
    id: s.id,
    title: 'Una riga, più comandi',
    tagline: 'cd ../.., il punto e virgola e &&: più comandi in una riga sola, senza rischi.',
    xp: s.xp,
    steps: [
      {
        kind: 'lesson',
        title: 'Più veloce, più sicuro',
        body: s.intro,
      },
      {
        kind: 'task',
        title: 'Tre cartelle in un colpo',
        body: `Un percorso può attraversare più cartelle: basta separarle con \`/\`. Invece di tre \`cd\`, ne basta uno:

\`\`\`
cd ${deep}
\`\`\``,
        objective: `Entra in ${deep} con un solo cd.`,
        hints: [`Il percorso è ${deep}: le cartelle sono separate da /.`, `Scrivi: cd ${deep}`],
        check: (ev, sh) => ev.type === 'cd' && ev.path === at(sh, `/${s.mid}/${s.leaf}`),
        success: `Sei in \`${s.leaf}\`, tre livelli sotto. Leggi il prompt: mostra tutto il percorso.`,
        solve: ['cd', `cd ${deep}`],
      },
      {
        kind: 'task',
        title: 'Due passi indietro',
        body: `Sai già che \`..\` vuol dire "la cartella di sopra". Anche \`..\` si può mettere in un percorso: \`../..\` vuol dire "sopra, e poi ancora sopra". Due livelli con un solo comando:

\`\`\`
cd ../..
\`\`\`

?? Si può salire e poi scendere da un'altra parte: \`../altra\` vuol dire "sali di uno ed entra in altra".`,
        objective: `Da ${s.leaf}, risali di due livelli con un solo cd, usando ../..`,
        hints: ['Due volte .. unite da una barra.', 'Scrivi: cd ../..'],
        check: (ev, sh) => ev.type === 'cd' && ev.path === at(sh) && lineOf(sh).includes('../..'),
        success: `Da \`${s.leaf}\` sei salito a \`${s.mid}\`, poi a \`${s.root.split('/').pop()}\`. Due livelli, un comando.`,
        solve: ['cd', `cd ${deep}`, 'cd ../..'],
      },
      {
        kind: 'lesson',
        title: 'Il punto e virgola',
        body: `${who} Adesso due comandi **diversi** sulla stessa riga. Li separi con un punto e virgola \`;\`: il terminale esegue il primo, poi il secondo, come se li avessi scritti uno sotto l'altro.

\`\`\`
cd ~ ; ls
\`\`\`

Si legge: "vai nella home, **poi** elenca cosa c'è". Gli spazi attorno a \`;\` sono facoltativi, ma aiutano a leggere.

Ricorda: \`~\` è la tua home, ovunque tu sia.`,
      },
      {
        kind: 'task',
        title: 'Uno dopo l\'altro',
        body: `Torna nella home e, sulla stessa riga, guarda cosa c'è in \`${s.root}\`:

\`\`\`
cd ~ ; ls ${s.root}
\`\`\``,
        objective: `In una riga sola: vai nella home, poi elenca il contenuto di ${s.root}. Separa i due comandi con ;`,
        hints: ['Primo comando: cd ~. Secondo comando: ls con il nome della cartella. In mezzo, il punto e virgola.', `Scrivi: cd ~ ; ls ${s.root}`],
        check: (ev, sh) => ev.type === 'ls' && ev.path === at(sh) && sh.cwd === sh.home && lineOf(sh).includes(';'),
        success: `Due comandi, una riga. Il primo ti ha portato nella home, il secondo ha elencato \`${s.root}\`.`,
        solve: [`cd ~ ; ls ${s.root}`],
      },
      {
        kind: 'lesson',
        title: 'Il problema del punto e virgola',
        body: `${who} Il punto e virgola ha un difetto: esegue il secondo comando **anche se il primo è fallito**.

Immagina di sbagliare il nome di una cartella:

\`\`\`
cd magazino ; ls
bash: cd: magazino: No such file or directory
README.txt  audit  caso  ...
\`\`\`

\`cd\` fallisce, resti dove sei, e \`ls\` parte lo stesso: ti mostra la cartella **sbagliata**, e potresti non accorgertene. Con \`ls\` non succede niente di grave. Con un comando che cancella, sì.

Per questo esiste \`&&\` (due "e commerciali"): esegue il secondo comando **solo se il primo è riuscito**.

\`\`\`
cd magazino && ls
bash: cd: magazino: No such file or directory
\`\`\`

Il \`cd\` fallisce, e \`ls\` non parte nemmeno. Si legge: "vai in magazino **e, se ci sei riuscito,** elenca".`,
      },
      {
        kind: 'task',
        title: 'Sbagliare apposta',
        body: `Prova tu: dalla home, scrivi un nome di cartella che non esiste, e collegalo a \`ls\` con \`&&\`.

\`\`\`
cd magazino && ls
\`\`\`

Guarda bene: compare solo l'errore di \`cd\`.`,
        objective: 'Scrivi cd magazino && ls e osserva che ls non parte.',
        hints: ['Il nome è sbagliato apposta: è l\'esperimento.', 'Scrivi: cd magazino && ls'],
        check: (ev, sh) => ev.type === 'command' && ev.name === 'cd' && !ev.ok && /&&\s*ls\b/.test(lineOf(sh)),
        success: `Solo l'errore, nessun elenco: \`&&\` ha fermato \`ls\` perché \`cd\` era fallito. Sei rimasto nella home, e lo sai.`,
        solve: ['cd', 'cd magazino && ls'],
      },
      {
        kind: 'task',
        title: 'Entra e leggi',
        body: `Adesso con un percorso giusto. In una riga: entra nella cartella più profonda e, se ci sei riuscito, leggi il file che c'è dentro.

\`\`\`
cd ${deep} && cat ${s.file}
\`\`\``,
        objective: `Dalla home, in una riga: entra in ${deep} e leggi ${s.file}, uniti da &&.`,
        hints: [`Primo comando: cd ${deep}. Secondo: cat ${s.file}. In mezzo: &&`, `Scrivi: cd ${deep} && cat ${s.file}`],
        check: (ev, sh) => ev.type === 'read' && ev.path === at(sh, `/${s.mid}/${s.leaf}/${s.file}`) && lineOf(sh).includes('&&'),
        success: `Il biglietto ti chiede proprio il prossimo passo. Nota che \`cat\` ha letto il file **dalla nuova cartella**: il secondo comando parte dove ti ha lasciato il primo.`,
        solve: ['cd', `cd ${deep} && cat ${s.file}`],
      },
      {
        kind: 'quiz',
        title: 'Perché && è più sicuro',
        question: `Vuoi cancellare i file temporanei della cartella \`${s.tmp}\` e scrivi \`cd ${s.tmp.slice(0, -1)} ; rm *\` (con un errore nel nome). Cosa succede?`,
        options: [
          'Niente: il terminale si accorge dell\'errore e si ferma',
          '`cd` fallisce, ma `rm *` parte lo stesso e cancella i file della cartella in cui sei rimasto',
          `Vengono cancellati i file di \`${s.tmp}\`, perché il terminale corregge il nome`,
          '`rm` chiede conferma prima di cancellare',
        ],
        correct: 1,
        explain: `Il punto e virgola non controlla niente: \`cd\` fallisce, resti dove sei e \`rm *\` cancella **lì**. Con \`cd ${s.tmp.slice(0, -1)} && rm *\` il \`cd\` fallito ferma tutto. Errori così hanno cancellato davvero server interi: quando il secondo comando dipende dal primo, usa \`&&\`.`,
      },
      {
        kind: 'task',
        title: 'Sali e guarda',
        body: `Funziona anche al contrario. Sei in \`${s.leaf}\`: sali di un livello e, se ci sei riuscito, guarda cosa c'è.

\`\`\`
cd .. && ls
\`\`\``,
        objective: `Da ${s.leaf}, in una riga: sali di un livello ed elenca il contenuto, uniti da &&.`,
        hints: ['Prima cd .., poi ls, in mezzo &&.', 'Scrivi: cd .. && ls'],
        check: (ev, sh) => ev.type === 'ls' && ev.path === at(sh, `/${s.mid}`) && /\.\.\s*&&/.test(lineOf(sh)),
        success: `Sei in \`${s.mid}\` e vedi la cartella \`${s.leaf}\` e il file \`${s.label}\`.`,
        solve: ['cd', `cd ${deep}`, 'cd .. && ls'],
      },
      {
        kind: 'task',
        title: 'Torna e verifica',
        body: `Adesso unisci le due cose che hai imparato: sali di **due** livelli con un solo \`cd\` e poi, se ci sei riuscito, chiedi dove sei.

\`\`\`
cd ../.. && pwd
\`\`\``,
        objective: `Da ${s.mid}, in una riga: risali di due livelli con ../.. e stampa dove sei con pwd, uniti da &&.`,
        hints: ['cd ../.. poi pwd, con && in mezzo.', 'Scrivi: cd ../.. && pwd'],
        check: (ev, sh) => ev.type === 'command' && ev.name === 'pwd' && ev.ok && lineOf(sh).includes('../..') && lineOf(sh).includes('&&'),
        success: `\`pwd\` ti conferma dove sei finito. Abituati a questa coppia: prima ti sposti, poi controlli.`,
        solve: ['cd', `cd ${s.root}/${s.mid}`, 'cd ../.. && pwd'],
      },
      {
        kind: 'quiz',
        title: 'Leggere una riga lunga',
        question: `Sei nella home. Cosa fa \`cd ${s.root} && cd ${s.mid} && ls\`?`,
        options: [
          `Entra in \`${s.root}\`, poi in \`${s.mid}\`, ed elenca il contenuto di \`${s.mid}\`; se un \`cd\` fallisce si ferma lì`,
          `Elenca il contenuto della home, perché \`ls\` non ha argomenti`,
          'Esegue i tre comandi contemporaneamente',
          `Entra in \`${s.mid}\` anche se \`${s.root}\` non esiste`,
        ],
        correct: 0,
        explain: `I comandi partono da sinistra a destra, ognuno dove ti ha lasciato il precedente. \`&&\` li ferma al primo errore. È come scrivere \`cd ${s.root}/${s.mid} && ls\`.`,
      },
      {
        kind: 'task',
        title: 'Tre comandi, una riga',
        body: `L'ultima prova, senza esempio già pronto. Da dove sei, in **una sola riga** con due \`&&\`:
- entra in \`~/${s.root}/${s.mid}\` (con la tilde il percorso funziona da qualsiasi cartella)
- leggi \`${s.label}\`
- torna nella home`,
        objective: `In una riga: entra in ~/${s.root}/${s.mid}, leggi ${s.label} e torna nella home, con tre comandi uniti da &&.`,
        hints: [`Sono tre comandi: cd, cat e di nuovo cd. Tra uno e l'altro: &&`, `Per tornare nella home basta cd ~ (o cd da solo).`, `Scrivi: cd ~/${s.root}/${s.mid} && cat ${s.label} && cd ~`],
        check: (ev, sh) => {
          const l = lineOf(sh);
          return ev.type === 'cd' && ev.path === sh.home && (l.match(/&&/g) ?? []).length >= 2 && new RegExp(`cat\\s+\\S*${s.label.replace('.', '\\.')}`).test(l);
        },
        success: `${s.outro}`,
        solve: [`cd ~/${s.root}/${s.mid} && cat ${s.label} && cd ~`],
      },
    ],
    recap: [
      ['cd a/b/c', 'attraversa più cartelle con un solo comando'],
      ['cd ../..', 'risale di due livelli'],
      ['A ; B', 'esegue A, poi B, anche se A è fallito'],
      ['A && B', 'esegue B solo se A è riuscito: la scelta sicura'],
      ['cd X && cat F', 'entra in X e, se ci riesce, legge F dalla nuova cartella'],
    ],
  };
}
