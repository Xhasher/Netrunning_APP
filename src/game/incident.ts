// Incidente in diretta: gli allarmi arrivano mentre il tempo scorre, tu scegli le azioni.
// Motore puro e deterministico: il tempo avanza a "minuti" (tick); l'interfaccia decide quanto dura un tick.

import { makeRng } from '../content/drills';

export interface Threat {
  id: string;
  /** minuto in cui parte */
  at: number;
  /** danno per minuto finché è attiva */
  dmg: number;
  /** azioni che la fermano (basta una) */
  stoppedBy: string[];
  /** messaggio quando parte */
  alert: string;
  /** minacce che partono se questa resta attiva per `after` minuti */
  spawns?: { id: string; after: number };
}

export interface IncAction {
  id: string;
  label: string;
  /** visibile solo dopo che è partita questa minaccia (o comparso questo allarme) */
  after?: string;
  /** effetti sulle prove (conservare = +, distruggere = -) */
  evidence?: number;
  /** penalità fissa (azioni sbagliate o pericolose) */
  penalty?: number;
  /** si può fare solo dopo che queste minacce sono state fermate; altrimenti fallisce */
  needsStopped?: string[];
  /** risposta del sistema/della squadra */
  reply: string;
  /** spiegazione per il resoconto finale */
  explain: string;
  /** l'azione è richiesta per chiudere bene l'incidente */
  required?: boolean;
  /** entro questo minuto (dal primo allarme) per non perdere punti (es. notifica) */
  deadline?: number;
}

export interface IncScenario {
  id: string;
  title: string;
  brief: string;
  /** durata massima in minuti di gioco */
  minutes: number;
  threats: Threat[];
  actions: IncAction[];
}

export interface IncLog {
  t: number;
  kind: 'alert' | 'act' | 'fail' | 'info';
  text: string;
}

export interface IncState {
  sc: IncScenario;
  t: number;
  damage: number;
  evidence: number;
  penalty: number;
  started: Record<string, number>;
  stopped: Record<string, number>;
  done: Record<string, number>;
  log: IncLog[];
  over: boolean;
}

function names(seed: number) {
  const r = makeRng(seed);
  const pc = `PC-ACC-${String(r.int(1, 19)).padStart(2, '0')}`;
  const user = r.pick(['m.ferri', 'a.conti', 'l.rossetti', 'g.valli', 's.gallo']);
  const ip = `${r.pick([45, 91, 103, 185])}.${r.int(1, 254)}.${r.int(1, 254)}.${r.int(2, 250)}`;
  return { pc, user, ip };
}

function ransomware(seed: number): IncScenario {
  const { pc, user } = names(seed);
  return {
    id: 'ransom',
    title: 'Ransomware in corsia',
    brief: `Sono le 03:12. L'EDR della clinica segnala ${pc}, in accettazione, che rinomina file in .lck a raffica. Sei di turno. Ogni minuto che passa altri file vengono cifrati.`,
    minutes: 16,
    threats: [
      { id: 'pc', at: 0, dmg: 3, stoppedBy: ['isolate', 'poweroff'], alert: `EDR · ${pc}: processo "upd.exe" scrive 900 file/minuto con estensione .lck`, spawns: { id: 'share', after: 3 } },
      { id: 'share', at: 99, dmg: 6, stoppedBy: ['smb'], alert: 'File server · la cartella condivisa "referti" sta venendo cifrata da una sessione SMB di ' + pc },
      { id: 'admin', at: 5, dmg: 4, stoppedBy: ['account'], alert: `AD · l'account amministrativo adm.${user} ha effettuato accesso da ${pc} alle 03:09: le sue credenziali sono state rubate` },
    ],
    actions: [
      { id: 'isolate', label: `Isola ${pc} dalla rete (EDR)`, evidence: 1, reply: `${pc} isolato: niente più rete, ma resta acceso e la memoria è intatta.`, explain: "Isolare dalla rete ferma la diffusione e conserva la memoria del PC (chiavi di cifratura, processi, connessioni): è la mossa giusta da fare per prima.", required: true },
      { id: 'poweroff', label: `Spegni ${pc} staccando la corrente`, evidence: -2, reply: `${pc} spento. La cifratura si ferma, ma la memoria è persa.`, explain: "Spegnere ferma il ransomware ma cancella la memoria: si perdono prove e a volte la chiave per decifrare. Meglio isolare dalla rete." },
      { id: 'smb', label: 'Blocca SMB (porta 445) tra uffici e server', reply: 'Regola applicata sul firewall interno: niente SMB dagli uffici ai server.', explain: "Bloccare SMB ferma la cifratura delle cartelle condivise e il movimento laterale: segmentare in emergenza è contenimento.", required: true },
      { id: 'account', label: `Disattiva adm.${user} e chiudi le sue sessioni`, after: 'admin', reply: `adm.${user} disattivato, sessioni revocate.`, explain: 'Un account amministrativo rubato permette all\'attaccante di tornare: va disattivato subito, poi reimpostato con MFA.', required: true },
      { id: 'evidence', label: 'Conserva le prove: immagine della memoria, copia dei log, orari annotati', evidence: 2, reply: 'Immagine della memoria e log copiati con hash SHA-256, catena di custodia aperta.', explain: 'Le prove raccolte subito (con hash e catena di custodia) servono per l\'indagine, l\'assicurazione e le autorità.', required: true },
      { id: 'notify', label: 'Avvisa il responsabile e il DPO (dati sanitari coinvolti)', reply: 'Responsabile e DPO avvisati: parte il conteggio delle 72 ore per il Garante.', explain: 'Con dati personali coinvolti il GDPR chiede la notifica al Garante entro 72 ore: il DPO va avvisato subito, non a fine settimana.', required: true, deadline: 12 },
      { id: 'restore', label: 'Ripristina i file dai backup offline', needsStopped: ['pc', 'share', 'admin'], reply: 'Ripristino avviato dai backup offline verificati.', explain: 'Si ripristina solo DOPO aver contenuto e chiuso l\'accesso: altrimenti l\'attaccante cifra anche i file ripristinati.', required: true },
      { id: 'pay', label: 'Contatta i criminali per pagare il riscatto', penalty: 30, reply: 'Il responsabile ti ferma: pagare non garantisce nulla e finanzia il prossimo attacco.', explain: 'Pagare non dà garanzie, può essere illegale (sanzioni) e rende la clinica un bersaglio ricorrente.' },
      { id: 'wipe', label: `Formatta subito il file server`, penalty: 20, evidence: -3, reply: 'Formattare ora distrugge le prove e non ferma la sorgente.', explain: 'Formattare prima di aver capito e contenuto distrugge le prove e non risolve: la sorgente era il PC e l\'account rubato.' },
    ],
  };
}

function bec(seed: number): IncScenario {
  const { user, ip } = names(seed + 1);
  return {
    id: 'mail',
    title: 'Casella di posta rubata',
    brief: `Lunedì, 09:40. Il SIEM segnala un accesso alla posta di ${user}, ufficio pagamenti, da ${ip}: un paese dove la clinica non ha nessuno. ${user} è alla scrivania e dice di non aver fatto niente.`,
    minutes: 14,
    threats: [
      { id: 'session', at: 0, dmg: 3, stoppedBy: ['revoke'], alert: `SIEM · accesso riuscito a ${user} da ${ip}, nuovo dispositivo, MFA non richiesta (vecchio protocollo IMAP)`, spawns: { id: 'rule', after: 2 } },
      { id: 'rule', at: 99, dmg: 4, stoppedBy: ['rule'], alert: `Posta · creata regola: inoltra a un indirizzo esterno le mail con "fattura" o "IBAN" e cancellale dalla casella` },
      { id: 'invoice', at: 6, dmg: 5, stoppedBy: ['warn'], alert: `Posta · da ${user} parte a tre fornitori: "Abbiamo cambiato IBAN, usate questo per i prossimi pagamenti"` },
    ],
    actions: [
      { id: 'block', label: `Blocca l'IP ${ip} sul firewall`, reply: `${ip} bloccato. Due minuti dopo l'accesso riprende da un altro IP.`, explain: 'Bloccare un IP serve a poco: l\'attaccante ne cambia uno in un minuto. Conta revocare la sessione e cambiare la password.' },
      { id: 'revoke', label: `Revoca tutte le sessioni, cambia la password e attiva la MFA per ${user}`, reply: 'Sessioni revocate, password reimpostata, MFA obbligatoria.', explain: 'Revocare le sessioni chiude l\'accesso già aperto; la nuova password e la MFA impediscono di rientrare.', required: true },
      { id: 'legacy', label: 'Disattiva i protocolli vecchi (IMAP/POP) che saltano la MFA', reply: 'IMAP e POP disattivati per tutta l\'organizzazione.', explain: 'I protocolli vecchi non supportano la MFA: lasciarli accesi significa lasciare una porta aperta a chi ha la password.', required: true },
      { id: 'rule', label: 'Elimina la regola di inoltro e annota dove mandava la posta', after: 'rule', evidence: 1, reply: 'Regola eliminata; indirizzo di destinazione annotato nel ticket.', explain: 'Le regole di inoltro sono il segno tipico di una casella rubata: vanno tolte e documentate.', required: true },
      { id: 'warn', label: 'Avvisa i fornitori al telefono: nessun cambio di IBAN', after: 'invoice', reply: 'Fornitori avvisati a voce, con i numeri già in anagrafica.', explain: 'Nelle frodi sull\'IBAN si avvisa per un canale diverso dalla mail (telefono con numero già noto): la mail è compromessa.', required: true },
      { id: 'evidence', label: 'Esporta i log di accesso e della casella prima che scadano', evidence: 2, reply: 'Log di accesso e audit della casella esportati con hash.', explain: 'I log cloud hanno una conservazione limitata: esportarli subito è conservare le prove.', required: true },
      { id: 'notify', label: 'Apri l\'incidente con il responsabile e il DPO', reply: 'Incidente aperto, il DPO valuta la notifica.', explain: 'Mail di pagamento e dati di fornitori sono dati personali: il DPO deve valutare la notifica entro 72 ore.', required: true, deadline: 10 },
      { id: 'delete', label: `Cancella l'account di ${user} per sicurezza`, penalty: 15, evidence: -2, reply: 'Cancellare l\'account distrugge la casella e i log: le prove spariscono.', explain: 'Cancellare l\'account distrugge prove e blocca il lavoro: si revoca l\'accesso, non si cancella.' },
    ],
  };
}

export const INCIDENTS = [
  { id: 'ransom', title: 'Ransomware in corsia', what: 'Un PC cifra file di notte: isola, segmenta, chiudi l\'account rubato, conserva le prove, ripristina nell\'ordine giusto.' },
  { id: 'mail', title: 'Casella di posta rubata', what: 'Un accesso alla posta dall\'estero: revoca, togli la regola di inoltro, ferma la frode sull\'IBAN.' },
] as const;

export function makeIncident(id: string, seed: number): IncScenario {
  return id === 'mail' ? bec(seed) : ransomware(seed);
}

export function newIncident(sc: IncScenario): IncState {
  const s: IncState = { sc, t: 0, damage: 0, evidence: 0, penalty: 0, started: {}, stopped: {}, done: {}, log: [], over: false };
  startDue(s);
  return s;
}

function startDue(s: IncState): void {
  for (const th of s.sc.threats) {
    if (s.started[th.id] !== undefined) continue;
    if (th.at <= s.t) {
      s.started[th.id] = s.t;
      s.log.push({ t: s.t, kind: 'alert', text: th.alert });
    }
  }
}

const active = (s: IncState, id: string) => s.started[id] !== undefined && s.stopped[id] === undefined;

/** Avanza di un minuto: le minacce attive fanno danno e possono generarne altre. */
export function tick(s: IncState): void {
  if (s.over) return;
  s.t++;
  for (const th of s.sc.threats) {
    if (!active(s, th.id)) continue;
    s.damage = Math.min(100, s.damage + th.dmg);
    if (th.spawns && s.t - s.started[th.id] >= th.spawns.after) {
      const child = s.sc.threats.find((x) => x.id === th.spawns!.id)!;
      if (s.started[child.id] === undefined) child.at = Math.min(child.at, s.t);
    }
  }
  startDue(s);
  if (s.t >= s.sc.minutes || s.damage >= 100) s.over = true;
}

export function visibleActions(s: IncState): IncAction[] {
  return s.sc.actions.filter((a) => !a.after || s.started[a.after] !== undefined);
}

export function act(s: IncState, id: string): IncLog {
  const a = s.sc.actions.find((x) => x.id === id);
  if (!a || s.over) return { t: s.t, kind: 'info', text: '' };
  if (s.done[id] !== undefined) {
    const e: IncLog = { t: s.t, kind: 'info', text: 'Già fatto.' };
    s.log.push(e);
    return e;
  }
  const missing = (a.needsStopped ?? []).filter((x) => s.stopped[x] === undefined);
  if (missing.length) {
    s.penalty += 5;
    const e: IncLog = { t: s.t, kind: 'fail', text: `Troppo presto: ${missing.some((m) => s.started[m] !== undefined) ? "c'è ancora una minaccia attiva" : 'non hai ancora chiuso tutte le strade'}. Il ripristino verrebbe cifrato di nuovo.` };
    s.log.push(e);
    return e;
  }
  s.done[id] = s.t;
  s.evidence += a.evidence ?? 0;
  s.penalty += a.penalty ?? 0;
  for (const th of s.sc.threats) {
    if (!th.stoppedBy.includes(id) || s.stopped[th.id] !== undefined) continue;
    s.stopped[th.id] = s.t;
    // fermare la sorgente prima che si diffonda: il figlio non parte più
    if (th.spawns && s.started[th.spawns.id] === undefined) s.stopped[th.spawns.id] = s.t;
  }
  const e: IncLog = { t: s.t, kind: a.penalty ? 'fail' : 'act', text: a.reply };
  s.log.push(e);
  if (isClosed(s)) s.over = true;
  return e;
}

/** richiesta e pertinente: un'azione legata a una minaccia mai partita non serve */
const needed = (s: IncState, a: IncAction) => !!a.required && (!a.after || s.started[a.after] !== undefined);

/** Chiuso: nessuna minaccia attiva o in arrivo e tutte le azioni richieste fatte. */
export function isClosed(s: IncState): boolean {
  const threatsOk = s.sc.threats.every((th) => s.stopped[th.id] !== undefined);
  const req = s.sc.actions.filter((a) => needed(s, a)).every((a) => s.done[a.id] !== undefined);
  return threatsOk && req;
}

export interface IncReport {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D';
  closed: boolean;
  damage: number;
  lines: { ok: boolean; text: string }[];
}

export function report(s: IncState): IncReport {
  const lines: IncReport['lines'] = [];
  for (const a of s.sc.actions) {
    const at = s.done[a.id];
    if (a.required && !needed(s, a)) lines.push({ ok: true, text: `Non è servito: ${a.label}. Hai fermato la minaccia prima che partisse.` });
    else if (a.required) {
      const late = a.deadline !== undefined && at !== undefined && at > a.deadline;
      lines.push({ ok: at !== undefined && !late, text: `${at === undefined ? 'Non fatto' : late ? `Fatto tardi (minuto ${at})` : `Fatto al minuto ${at}`}: ${a.label}. ${a.explain}` });
    } else if (at !== undefined) lines.push({ ok: !a.penalty && (a.evidence ?? 0) >= 0, text: `${a.label}. ${a.explain}` });
  }
  const missed = s.sc.actions.filter((a) => needed(s, a) && s.done[a.id] === undefined).length;
  const late = s.sc.actions.filter((a) => a.deadline !== undefined && s.done[a.id] !== undefined && s.done[a.id] > a.deadline).length;
  const closed = isClosed(s);
  const score = Math.max(0, Math.min(100, 100 - s.damage - s.penalty - missed * 8 - late * 5 + Math.min(4, s.evidence) * 2));
  const grade = score >= 80 && closed ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : 'D';
  return { score, grade, closed, damage: s.damage, lines };
}
