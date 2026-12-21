// Il Manuale del Runner: la teoria di ogni capitolo, scritta come un manuale che gira a Night City.
// Si apre dalla scheda del capitolo e dal Manuale. Il testo usa il mini-markdown delle lezioni
// (paragrafi separati da una riga vuota, elenchi con "- ", `codice` e **grassetto**).

import { THEORY_A } from './theory-a';
import { THEORY_B } from './theory-b';
import { THEORY_EH } from './theory-eh';
import { THEORY_C } from './theory-c';
import { THEORY_IT } from './theory-it';

export interface TheorySection {
  title: string;
  /** spiegazione principale */
  text: string;
  /** "Dalla strada": un esempio raccontato a Night City */
  street?: string;
  /** "Nel mondo reale": come funziona fuori dal gioco, oggi */
  real?: string;
}

export interface TheoryDoc {
  /** riga d'apertura, nella voce del manuale */
  epigraph: string;
  sections: TheorySection[];
  /** errori comuni di chi comincia */
  mistakes: string[];
  /** da ricordare per la verifica */
  remember: string[];
}

export const THEORY_COLOPHON =
  'Manuale del Runner · Edizione 2045. Copiato a mano, ristampato di nascosto, passato di deck in deck al bancone dello Short Circuit. Nessuna corporazione l\'ha approvato: per questo è affidabile.';

export const THEORY: Record<string, TheoryDoc> = { ...THEORY_A, ...THEORY_B, ...THEORY_C, ...THEORY_EH, ...THEORY_IT };
