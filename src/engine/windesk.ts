// Il gestionale dei ticket dell'Officina Lumen (capitolo W9): il modulo PowerShell "LumenDesk".
// Nelle aziende i ticket si gestiscono di solito da un sito (ServiceNow, Jira Service Management,
// GLPI...): i campi e le regole sono gli stessi. Qui stanno in os.desk e si usano con i cmdlet
// Get-Ticket, Set-Ticket, Add-TicketNote, Send-TicketReply, Move-Ticket, Close-Ticket e quelli
// della base di conoscenza (Search-KB, Get-KBArticle, New-KBArticle).

import { addCmdlets, obj, parseArgs, PsError, type Ctx, type PsObj, type WinSystem } from './pwsh';
import type { Shell } from './shell';
import type { WinOs } from './winos';

export type Lvl = 'High' | 'Medium' | 'Low';
export type TicketState = 'New' | 'InProgress' | 'OnHold' | 'Resolved';
export type Priority = 'P1' | 'P2' | 'P3' | 'P4';

export interface TicketNote {
  at: string;
  by: string;
  text: string;
  /** visibile all'utente (risposta) o solo ai tecnici (nota di lavoro) */
  public: boolean;
}

export interface DeskTicket {
  id: number;
  title: string;
  caller: string;
  company: string;
  /** "16/12/2045 08:12" */
  opened: string;
  /** minuti passati dall'apertura */
  age: number;
  kind: 'Incident' | 'Request';
  category: string;
  impact?: Lvl;
  urgency?: Lvl;
  state: TicketState;
  group: string;
  assignedTo?: string;
  /** il messaggio dell'utente, con le sue parole */
  text: string;
  notes: TicketNote[];
  responded: boolean;
  cause?: string;
  solution?: string;
}

export interface KbArticle {
  id: string;
  title: string;
  text: string;
  tags: string[];
}

export interface DeskState {
  me: string;
  /** "16/12/2045 09:00" */
  now: string;
  tickets: DeskTicket[];
  kb: KbArticle[];
  groups: string[];
  log: string[];
}

const lc = (s: string) => s.toLowerCase();
const osOf = (sh: Shell) => ((sh.system as WinSystem | null)?.os as WinOs | undefined) ?? null;
export const deskOf = (sh: Shell): DeskState | null => osOf(sh)?.desk ?? null;

function needDesk(c: Ctx, cmd: string): DeskState {
  const d = deskOf(c.sh);
  if (!d) throw new PsError(`${cmd}: The term '${cmd}' is not recognized. Il modulo LumenDesk è installato solo sui PC dell'help desk.`);
  return d;
}

// ---------------------------------------------------------------- priorità e tempi

const LV: Record<string, Lvl> = { high: 'High', alto: 'High', alta: 'High', medium: 'Medium', medio: 'Medium', media: 'Medium', low: 'Low', basso: 'Low', bassa: 'Low' };
const RANK: Record<Lvl, number> = { High: 0, Medium: 1, Low: 2 };

/** Impatto × urgenza → priorità. Alto+alta = P1; basso+bassa e medio+bassa = P4. */
export function priorityOf(impact?: Lvl, urgency?: Lvl): Priority | undefined {
  if (!impact || !urgency) return undefined;
  const s = RANK[impact] + RANK[urgency];
  return (['P1', 'P2', 'P3', 'P4', 'P4'] as Priority[])[s];
}

/** Tempi del contratto dell'Officina: prima risposta e risoluzione, in minuti. */
export const SLA: Record<Priority, { response: number; resolve: number }> = {
  P1: { response: 15, resolve: 4 * 60 },
  P2: { response: 30, resolve: 8 * 60 },
  P3: { response: 4 * 60, resolve: 24 * 60 },
  P4: { response: 8 * 60, resolve: 5 * 24 * 60 },
};

const fmtMin = (m: number) => (m >= 120 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);

/** Minuti alla prossima scadenza (prima risposta, poi risoluzione); negativo = scaduta. */
export function dueMin(t: DeskTicket): number | null {
  const p = priorityOf(t.impact, t.urgency);
  if (!p || t.state === 'Resolved' || t.state === 'OnHold') return null;
  return (t.responded ? SLA[p].resolve : SLA[p].response) - t.age;
}

function dueText(t: DeskTicket): string {
  const p = priorityOf(t.impact, t.urgency);
  if (t.state === 'Resolved') return '-';
  if (t.state === 'OnHold') return 'in attesa, orologio fermo';
  if (!p) return 'da valutare';
  const m = dueMin(t)!;
  const what = t.responded ? 'risoluzione' : 'risposta';
  return m < 0 ? `${what} scaduta da ${fmtMin(-m)}` : `${what} tra ${fmtMin(m)}`;
}

function row(t: DeskTicket): PsObj {
  const p = priorityOf(t.impact, t.urgency);
  return obj(
    { Id: t.id, Priority: p ?? '-', State: t.state, Due: dueText(t), DueMin: dueMin(t), Caller: t.caller, Company: t.company, Title: t.title, Kind: t.kind, Category: t.category, Impact: t.impact ?? '-', Urgency: t.urgency ?? '-', Group: t.group, AssignedTo: t.assignedTo ?? '-', Opened: t.opened },
    ['Id', 'Priority', 'State', 'Due', 'Caller', 'Title'],
  );
}

function detail(t: DeskTicket): PsObj {
  const notes = t.notes.map((n) => `[${n.at} · ${n.by} · ${n.public ? 'risposta all\'utente' : 'nota di lavoro'}] ${n.text}`);
  return obj(
    {
      Id: t.id,
      Title: t.title,
      Caller: `${t.caller} (${t.company})`,
      Opened: `${t.opened} (${fmtMin(t.age)} fa)`,
      Kind: t.kind,
      Category: t.category,
      Impact: t.impact ?? '-',
      Urgency: t.urgency ?? '-',
      Priority: priorityOf(t.impact, t.urgency) ?? '-',
      State: t.state,
      Due: dueText(t),
      Group: t.group,
      AssignedTo: t.assignedTo ?? '-',
      Description: t.text,
      Notes: notes.length ? notes.join('\n') : '(nessuna)',
      ...(t.state === 'Resolved' ? { Cause: t.cause ?? '', Solution: t.solution ?? '' } : {}),
    },
    undefined,
    { list: true },
  );
}

function findT(d: DeskState, v: string | undefined, cmd: string): DeskTicket {
  if (!v) throw new PsError(`${cmd}: manca -Id, es. -Id 4101`);
  const id = Number(String(v).replace(/^#/, ''));
  const t = d.tickets.find((x) => x.id === id);
  if (!t) throw new PsError(`${cmd}: il ticket ${v} non esiste. Get-Ticket li elenca.`);
  return t;
}

// ---------------------------------------------------------------- controlli sui testi

/** Parole che l'utente di solito non conosce: in una risposta vanno spiegate o evitate. */
const JARGON = ['dns', 'dhcp', 'gpo', 'kerberos', 'spooler', 'sid', 'token', 'cmdlet', 'powershell', 'ntfs', 'smb', 'tcp', 'lease', 'ldap', 'ticket kerberos', 'w32tm', 'gpupdate', 'active directory', 'ou', 'cache', 'record', 'ambito', 'subnet', 'gateway', 'firmware', 'driver'];
const TIME = /\b(entro|alle|tra|oggi|domani|stamattina|stasera|pomeriggio|minut[oi]|or[ae]|\d{1,2}[:.]\d{2})\b/i;
const BLAME = /\b(colpa (tua|sua|vostra)|hai sbagliato|ha sbagliato|non dovev|te l'avevo detto|come al solito|ovvio|ovviamente)\b/i;
const VAGUE = /^(fatto|risolto|sistemato|ok|done|chiuso|funziona|tutto ok|sistemato tutto|risolto problema)[\s.!]*$/i;
const VERIFY = /\b(verificat|provat|controllat|confermat|funziona|riprovat|test)/i;

export const jargonIn = (text: string): string[] => {
  const t = ` ${lc(text).replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
  return JARGON.filter((w) => t.includes(` ${w} `));
};

// ---------------------------------------------------------------- cmdlet

addCmdlets({
  'get-ticket': {
    nice: 'Get-Ticket',
    source: 'LumenDesk',
    params: ['Id', 'State', 'Caller', 'Company'],
    help: 'i ticket della coda: Id, priorità, stato, scadenza (Due), chi chiede e il titolo. Con -Id il ticket intero, con la descrizione e le note.',
    examples: [
      ['Get-Ticket', 'La coda di oggi.'],
      ['Get-Ticket -Id 4101', 'Un ticket intero: il messaggio dell\'utente e tutte le note.'],
      ['Get-Ticket | Sort-Object DueMin', 'Prima quelli che scadono prima.'],
    ],
    fn(c) {
      const d = needDesk(c, 'Get-Ticket');
      const a = parseArgs(c.toks, []);
      const id = a.named.id ?? a.pos[0]?.t;
      if (id) {
        const t = findT(d, id, 'Get-Ticket');
        c.o.events.push({ type: 'command', name: 'ps:ticket-read', args: [String(t.id)], ok: true });
        d.log.push(`read:${t.id}`);
        return [detail(t)];
      }
      let list = d.tickets;
      if (a.named.state) list = list.filter((t) => lc(t.state) === lc(a.named.state));
      if (a.named.caller) list = list.filter((t) => lc(t.caller).includes(lc(a.named.caller)));
      if (a.named.company) list = list.filter((t) => lc(t.company).includes(lc(a.named.company)));
      return list.map(row);
    },
  },
  'set-ticket': {
    nice: 'Set-Ticket',
    source: 'LumenDesk',
    params: ['Id', 'Impact', 'Urgency', 'State', 'AssignedTo', 'Category', 'Priority'],
    help: 'cambia un ticket: -Impact e -Urgency (High, Medium, Low: la priorità si calcola da sola), -State (InProgress, OnHold), -AssignedTo, -Category.',
    examples: [
      ['Set-Ticket -Id 4101 -Impact High -Urgency High', 'Tutta l\'azienda ferma, subito: diventa P1.'],
      ['Set-Ticket -Id 4101 -State InProgress -AssignedTo tecnico', 'Lo prendi in carico tu.'],
    ],
    fn(c) {
      const d = needDesk(c, 'Set-Ticket');
      const a = parseArgs(c.toks, []);
      const t = findT(d, a.named.id ?? a.pos[0]?.t, 'Set-Ticket');
      const n = a.named;
      if (t.state === 'Resolved') throw new PsError(`Set-Ticket: il ticket ${t.id} è già risolto.`);
      if (n.priority !== undefined) throw new PsError('Set-Ticket: la priorità non si sceglie, si calcola. Imposta -Impact (quante persone, quanto lavoro fermo) e -Urgency (quanto in fretta peggiora).');
      for (const k of ['impact', 'urgency'] as const) {
        if (n[k] === undefined) continue;
        const v = LV[lc(n[k])];
        if (!v) throw new PsError(`Set-Ticket: -${k === 'impact' ? 'Impact' : 'Urgency'} vuole High, Medium o Low.`);
        t[k] = v;
      }
      if (n.state !== undefined) {
        const s = ({ inprogress: 'InProgress', onhold: 'OnHold', new: 'New' } as Record<string, TicketState>)[lc(n.state).replace(/\s/g, '')];
        if (lc(n.state) === 'resolved' || lc(n.state) === 'closed') throw new PsError('Set-Ticket: un ticket si chiude con Close-Ticket, scrivendo causa e soluzione.');
        if (!s) throw new PsError('Set-Ticket: -State vuole InProgress o OnHold.');
        if (s === 'OnHold' && !t.notes.length) throw new PsError('Set-Ticket: prima di mettere un ticket in attesa scrivi perché, con Add-TicketNote o Send-TicketReply. "In attesa" di cosa?');
        t.state = s;
      }
      if (n.assignedto !== undefined) t.assignedTo = n.assignedto;
      if (n.category !== undefined) t.category = n.category;
      const p = priorityOf(t.impact, t.urgency);
      d.log.push(`set:${t.id}:${t.impact ?? '-'}:${t.urgency ?? '-'}:${p ?? '-'}:${t.state}:${t.assignedTo ?? '-'}`);
      c.o.events.push({ type: 'command', name: 'ps:ticket-set', args: [String(t.id), p ?? '', t.state], ok: true });
      if (p) c.o.lines.push({ text: `Ticket ${t.id}: ${p}, ${dueText(t)}.`, cls: 'info' });
      return [];
    },
  },
  'add-ticketnote': {
    nice: 'Add-TicketNote',
    source: 'LumenDesk',
    params: ['Id', 'Text'],
    help: 'una nota di lavoro, visibile solo ai tecnici: cosa hai fatto, cosa hai visto, cosa manca.',
    fn(c) {
      const d = needDesk(c, 'Add-TicketNote');
      const a = parseArgs(c.toks, []);
      const t = findT(d, a.named.id ?? a.pos[0]?.t, 'Add-TicketNote');
      const text = (a.named.text ?? '').trim();
      if (text.length < 15) throw new PsError('Add-TicketNote: una nota di meno di quindici caratteri non dice niente a chi la legge domani. Scrivi cosa hai fatto e cosa hai visto.');
      t.notes.push({ at: d.now, by: d.me, text, public: false });
      if (t.state === 'New') t.state = 'InProgress';
      d.log.push(`note:${t.id}`);
      return [];
    },
  },
  'send-ticketreply': {
    nice: 'Send-TicketReply',
    source: 'LumenDesk',
    params: ['Id', 'Text'],
    help: 'una risposta all\'utente, che la riceve per email. Parole semplici, cosa succede adesso, quando lo risenti.',
    fn(c) {
      const d = needDesk(c, 'Send-TicketReply');
      const a = parseArgs(c.toks, []);
      const t = findT(d, a.named.id ?? a.pos[0]?.t, 'Send-TicketReply');
      const text = (a.named.text ?? '').trim();
      if (text.length < 20) throw new PsError('Send-TicketReply: la risposta è troppo corta. Saluta, di\' cosa hai capito, cosa succede adesso e quando lo risenti.');
      const jargon = jargonIn(text);
      const time = TIME.test(text);
      const blame = BLAME.test(text);
      t.notes.push({ at: d.now, by: d.me, text, public: true });
      t.responded = true;
      if (t.state === 'New') t.state = 'InProgress';
      const flags = [jargon.length ? 'jargon' : 'clean', time ? 'time' : 'notime', blame ? 'blame' : 'kind'];
      d.log.push(`reply:${t.id}:${flags.join(':')}`);
      c.o.events.push({ type: 'command', name: 'ps:ticket-reply', args: [String(t.id), ...flags], ok: true });
      c.o.lines.push({ text: `Risposta inviata a ${t.caller}.`, cls: 'info' });
      if (jargon.length) c.o.lines.push({ text: `Parole tecniche: ${jargon.join(', ')}. ${t.caller} le capisce? Nella prossima risposta dillo con parole di tutti.`, cls: 'info' });
      if (!time) c.o.lines.push({ text: 'Manca un tempo: quando lo risenti, o entro quando pensi di risolvere?', cls: 'info' });
      if (blame) c.o.lines.push({ text: 'Il tono suona come un rimprovero. Il ticket non è un tribunale: si risolve il problema, non si cerca il colpevole.', cls: 'info' });
      return [];
    },
  },
  'move-ticket': {
    nice: 'Move-Ticket',
    source: 'LumenDesk',
    params: ['Id', 'Group', 'Note'],
    help: 'passa il ticket a un altro gruppo (escalation), con una nota che permetta di ripartire senza richiamare l\'utente.',
    examples: [['Move-Ticket -Id 4111 -Group Sicurezza -Note "Tre account bloccati in 20 secondi dallo stesso PC alle 3:10. Non ho sbloccato niente."', 'Un sospetto attacco va alla sicurezza, con i fatti.']],
    fn(c) {
      const d = needDesk(c, 'Move-Ticket');
      const a = parseArgs(c.toks, []);
      const t = findT(d, a.named.id ?? a.pos[0]?.t, 'Move-Ticket');
      const g = d.groups.find((x) => lc(x) === lc(a.named.group ?? ''));
      if (!g) throw new PsError(`Move-Ticket: -Group vuole uno di questi gruppi: ${d.groups.join(', ')}.`);
      const note = (a.named.note ?? '').trim();
      if (note.length < 30) throw new PsError('Move-Ticket: un passaggio senza una nota completa fa ricominciare da capo il collega. Scrivi cosa succede, cosa hai già fatto e cosa hai visto.');
      t.group = g;
      t.assignedTo = undefined;
      t.state = 'InProgress';
      t.notes.push({ at: d.now, by: d.me, text: `Passato a ${g}: ${note}`, public: false });
      d.log.push(`move:${t.id}:${lc(g)}`);
      c.o.lines.push({ text: `Ticket ${t.id} passato al gruppo ${g}. Avvisa l'utente: il suo caso non è perso, è in mano a chi lo può risolvere.`, cls: 'info' });
      return [];
    },
  },
  'close-ticket': {
    nice: 'Close-Ticket',
    source: 'LumenDesk',
    params: ['Id', 'Cause', 'Solution'],
    help: 'risolve un ticket: -Cause (perché è successo) e -Solution (cosa hai fatto e come hai verificato che funziona).',
    fn(c) {
      const d = needDesk(c, 'Close-Ticket');
      const a = parseArgs(c.toks, []);
      const t = findT(d, a.named.id ?? a.pos[0]?.t, 'Close-Ticket');
      if (t.state === 'Resolved') throw new PsError(`Close-Ticket: il ticket ${t.id} è già risolto.`);
      if (t.group !== 'Help desk') throw new PsError(`Close-Ticket: il ticket ${t.id} è del gruppo ${t.group}: lo chiude chi ce l'ha in mano.`);
      const cause = (a.named.cause ?? '').trim();
      const sol = (a.named.solution ?? '').trim();
      if (!cause || !sol) throw new PsError('Close-Ticket: servono -Cause e -Solution. Chi legge questo ticket fra sei mesi deve capire cosa è successo e cosa hai fatto.');
      if (VAGUE.test(cause) || VAGUE.test(sol) || cause.length < 15 || sol.length < 20) throw new PsError(`Close-Ticket: troppo vago. "${VAGUE.test(sol) || sol.length < 20 ? sol : cause}" non dice niente a chi legge fra sei mesi: scrivi la causa vera e i passi che hai fatto.`);
      if (!VERIFY.test(sol)) throw new PsError('Close-Ticket: nella soluzione manca la verifica. Come sai che adesso funziona? (es. "provato con l\'utente: stampa")');
      if (!t.responded) throw new PsError(`Close-Ticket: ${t.caller} non ha ancora ricevuto nessuna risposta. Prima Send-TicketReply: dillo a chi aspetta.`);
      t.state = 'Resolved';
      t.cause = cause;
      t.solution = sol;
      d.log.push(`close:${t.id}`);
      c.o.events.push({ type: 'command', name: 'ps:ticket-close', args: [String(t.id)], ok: true });
      c.o.lines.push({ text: `Ticket ${t.id} risolto.`, cls: 'info' });
      return [];
    },
  },
  'search-kb': {
    nice: 'Search-KB',
    source: 'LumenDesk',
    params: ['Query'],
    help: 'cerca nella base di conoscenza dell\'Officina: gli articoli scritti dai tecnici sui problemi già risolti.',
    examples: [['Search-KB 1398', 'Gli articoli che parlano dell\'errore 1398.']],
    fn(c) {
      const d = needDesk(c, 'Search-KB');
      const a = parseArgs(c.toks, []);
      const q = lc(a.named.query ?? a.pos.map((x) => x.t).join(' ')).trim();
      if (!q) throw new PsError('Search-KB: scrivi cosa cerchi, es. Search-KB stampante');
      const words = q.split(/\s+/);
      const hits = d.kb.filter((k) => words.every((w) => lc(`${k.title} ${k.text} ${k.tags.join(' ')}`).includes(w)));
      d.log.push(`kbsearch:${q}`);
      if (!hits.length) c.o.lines.push({ text: `Nessun articolo per "${q}". Prova con meno parole, o con il messaggio d'errore esatto.`, cls: 'dim' });
      return hits.map((k) => obj({ Id: k.id, Title: k.title, Tags: k.tags.join(', ') }, ['Id', 'Title', 'Tags']));
    },
  },
  'get-kbarticle': {
    nice: 'Get-KBArticle',
    source: 'LumenDesk',
    params: ['Id'],
    help: 'un articolo della base di conoscenza, intero.',
    fn(c) {
      const d = needDesk(c, 'Get-KBArticle');
      const a = parseArgs(c.toks, []);
      const id = lc(a.named.id ?? a.pos[0]?.t ?? '');
      const k = d.kb.find((x) => lc(x.id) === id);
      if (!k) throw new PsError(`Get-KBArticle: l'articolo '${id}' non esiste. Search-KB li trova.`);
      d.log.push(`kbread:${k.id}`);
      return [obj({ Id: k.id, Title: k.title, Tags: k.tags.join(', '), Text: k.text }, undefined, { list: true })];
    },
  },
  'new-kbarticle': {
    nice: 'New-KBArticle',
    source: 'LumenDesk',
    params: ['Title', 'Text', 'Tags'],
    help: 'scrive un articolo nella base di conoscenza: titolo con il sintomo, testo con causa, soluzione e verifica.',
    fn(c) {
      const d = needDesk(c, 'New-KBArticle');
      const a = parseArgs(c.toks, []);
      const title = (a.named.title ?? '').trim();
      const text = (a.named.text ?? '').trim();
      if (title.length < 10) throw new PsError('New-KBArticle: il titolo deve dire il sintomo, come lo racconterebbe un utente (es. "La stampante del magazzino non stampa").');
      if (text.length < 60) throw new PsError('New-KBArticle: il testo è troppo corto. Scrivi causa, soluzione passo per passo e come si verifica.');
      const id = `KB${String(100 + d.kb.length).padStart(4, '0')}`;
      d.kb.push({ id, title, text, tags: (a.named.tags ?? '').split(/[,;]\s*/).filter(Boolean) });
      d.log.push(`kbnew:${id}:${lc(title)}`);
      c.o.lines.push({ text: `Articolo ${id} pubblicato. La prossima volta il collega lo trova con Search-KB.`, cls: 'info' });
      return [];
    },
  },
});

