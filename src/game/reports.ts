// Segnalazioni di errori nei contenuti, fatte dall'app. Restano sul dispositivo:
// chi gioca le copia o le condivide quando vuole (nessun invio automatico).

export type ReportReason = 'risposta' | 'ambigua' | 'refuso' | 'spiegazione' | 'altro';

export const REASON_LABEL: Record<ReportReason, string> = {
  risposta: 'La risposta indicata come giusta è sbagliata',
  ambigua: 'Più risposte sono giuste, o nessuna',
  refuso: 'Errore di battitura o di grammatica',
  spiegazione: 'La spiegazione è poco chiara o sbagliata',
  altro: 'Altro',
};

export interface Report {
  /** dove: esame, verifica, memoria… */
  where: string;
  /** la domanda (prima riga) */
  q: string;
  reason: ReportReason;
  note: string;
  /** versione dell'app */
  ver: string;
  /** data ISO (solo il giorno) */
  date: string;
}

export const MAX_REPORTS = 100;

export function addReport(list: Report[], r: Report): Report[] {
  // la stessa domanda con lo stesso motivo non si ripete: si aggiorna la nota
  const i = list.findIndex((x) => x.q === r.q && x.reason === r.reason);
  if (i >= 0) list[i] = r;
  else list.push(r);
  if (list.length > MAX_REPORTS) list.splice(0, list.length - MAX_REPORTS);
  return list;
}

/** Testo da copiare o condividere: leggibile da una persona, senza dati personali. */
export function reportsText(list: readonly Report[]): string {
  return [
    `Segnalazioni Night City Netrunning (${list.length})`,
    '',
    ...list.map((r, i) => `${i + 1}. [${r.ver} · ${r.date} · ${r.where}] ${REASON_LABEL[r.reason]}\n   Domanda: ${r.q}${r.note ? `\n   Nota: ${r.note}` : ''}`),
  ].join('\n');
}
