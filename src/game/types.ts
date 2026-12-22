import type { Shell } from '../engine/shell';
import type { ShellEvent } from '../engine/types';

/**
 * Formato dei testi delle lezioni (mini-markdown):
 * - riga vuota = nuovo paragrafo
 * - "- " = elenco puntato
 * - ``` ... ``` = blocco di codice/terminale
 * - `codice` e **grassetto** dentro il testo
 * - "@nyx: testo" = battuta di un personaggio (nyx, rook)
 * - "!! testo" = riquadro di attenzione
 * - "?? testo" = riquadro "lo sapevi?"
 */
export type Markup = string;

/** La spiegazione di un esercizio, mostrata nella lezione che lo precede. */
export interface Prep {
  title: string;
  brief: Brief;
  /** cosa chiederà l'esercizio (il suo obiettivo) */
  goal?: string;
  /** quale esercizio della missione è (1, 2, ...) e quanti sono in tutto */
  n?: number;
  of?: number;
}

export interface LessonStep {
  kind: 'lesson';
  title: string;
  body: Markup;
  /** scheda di studio generata dal Manuale per questo comando */
  scheda?: string;
  /** versione dei contenuti in cui il passo è stato aggiunto (per spostare i progressi salvati) */
  since?: number;
  /** la spiegazione degli esercizi che seguono questa lezione (fino alla lezione successiva) */
  preps?: Prep[];
  /** passo creato dividendo una lezione lunga: 'parte' = seconda metà, 'prep' = spiegazione di un esercizio */
  auto?: 'parte' | 'prep';
  /** niente analogie dei concetti in questa lezione (per esempio quella sul metodo di studio) */
  noAnalogies?: boolean;
}

export interface TaskStep {
  kind: 'task';
  since?: number;
  /** esercizio di interpretazione di un output o di correzione di un errore */
  ex?: 'interpreta' | 'correggi';
  /** esercizio senza suggerimenti, qualunque sia la fase del corso */
  noHints?: boolean;
  /** la lezione sul comando va DOPO l'esercizio: prima si prova, poi si capisce (primissimi passi) */
  lessonAfter?: boolean;
  /** il compito spiega da sé l'opzione nuova: niente lezione breve automatica prima */
  ownLesson?: boolean;
  title: string;
  body: Markup;
  /** cosa fare, in una riga */
  objective: string;
  /** suggerimenti progressivi: il primo è vago, l'ultimo dà la soluzione */
  hints: string[];
  /** controllo sugli eventi della shell */
  check?: (ev: ShellEvent, sh: Shell) => boolean;
  /**
   * verifica lo stato del sistema (file creati, permessi...): se è già vero l'obiettivo
   * è completato, anche se il lavoro è stato fatto prima di arrivare a questo passo
   */
  state?: (sh: Shell) => boolean;
  /** in alternativa: risposte accettate con il comando flag (maiuscole ignorate) */
  answer?: string[];
  /** spiegazione mostrata quando l'obiettivo è raggiunto */
  success: Markup;
  /** soluzione di riferimento (per i test) */
  solve?: string[];
  /** briefing: perché si fa, cosa guardare, cosa deve insospettire (vedi content/briefs) */
  brief?: Brief;
}

/** Il briefing di un compito: lo scopo nell'indagine, prima di eseguire il comando. */
export interface Brief {
  /** perché lo fai: quale domanda dell'indagine risolve questo comando */
  why: Markup;
  /** cosa guardare nell'output, senza dare la risposta */
  look: Markup;
  /** cosa deve insospettirti: segnali di intrusione o di errore, quando c'entrano */
  red?: Markup[];
}

export interface QuizStep {
  kind: 'quiz';
  since?: number;
  /** competenze che la domanda verifica (se assente: i comandi citati) */
  skills?: string[];
  /** esercizio di interpretazione di un output o di correzione di un errore */
  ex?: 'interpreta' | 'correggi';
  title: string;
  question: Markup;
  options: string[];
  correct: number;
  explain: Markup;
}

export type Step = LessonStep | TaskStep | QuizStep;

export interface Mission {
  id: string;
  title: string;
  tagline: string;
  xp: number;
  steps: Step[];
  /** riepilogo finale: comando/concetto → spiegazione */
  recap: [string, string][];
  /** missioni di supporto IT: il PC Windows (registrato in PS_COMPUTERS) su cui si apre la console */
  pc?: string;
  /** con pc: la console che si apre, PowerShell (predefinita) o prompt dei comandi */
  console?: 'ps' | 'cmd';
}

export type CampaignId = 'cyber' | 'eh' | 'it';

export interface Chapter {
  id: string;
  code: string; // es. "01"
  title: string;
  subtitle: string;
  missions: Mission[];
  /** campagna a cui appartiene (se manca: cyber security) */
  campaign?: CampaignId;
  /** capitoli dell'altra campagna che insegnano le stesse basi: chi li ha completati può superare questo con la verifica */
  skipIf?: string[];
}

/** Capitolo futuro, mostrato nella mappa come "in arrivo". */
export interface PlannedChapter {
  code: string;
  title: string;
  subtitle: string;
  topics: string[];
}
