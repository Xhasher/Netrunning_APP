// PowerShell simulato. La differenza con bash è una sola, ma enorme: tra un comando e
// l'altro nella pipeline passano OGGETTI con proprietà (Name, Id, Length...), non testo.
// Si filtra con Where-Object, si scelgono le colonne con Select-Object, si ordina, si conta.
//
// "pwsh" apre la console sul deck (come PowerShell su Linux); "Enter-PSSession" si collega
// a un PC Windows simulato, con processi, servizi, attività pianificate, utenti ed eventi.

import { COMMANDS, Shell, type RemoteSystem } from './shell';
import { sha256 } from './sha256';
import type { Line, LineClass, ShellEvent } from './types';
import type { VNode } from './vfs';
import { activeAdapter, isApipa, isIp, reach, resolve, route, tcpOpen, workingDns, type NetAdapter, type NetOs } from './winnet';
import type { WinDevice, WinHealth } from './winfix';
import type { WinOs } from './winos';
import { disksOfOs, volumesOfOs } from './windisk';
import { SHARE_RIGHT, aclOf, ownerOf, resolveWho, sharesOf, shortWho, type AclEntry, type WinShare } from './winacl';

export type Val = string | number | boolean | null;
export type PsObj = Record<string, Val> & { __cols?: never };
export type Item = string | PsObj;

/** Dati "vivi" di un PC Windows simulato. */
export interface WinData {
  processes: {
    Name: string;
    Id: number;
    CPU: number;
    WS: number;
    Path: string;
    Parent: string;
    CommandLine: string;
    Company: string;
    /** percentuale di CPU in questo momento (Gestione attività) */
    Load?: number;
    /** non risponde: taskkill senza /F non basta */
    Hung?: boolean;
    /** perde memoria: con un riavvio torna normale */
    Leak?: boolean;
    /** parte con la voce di avvio con questo nome (vedi winfix.ts): senza la voce, al riavvio non c'è più */
    Startup?: string;
    /** un suo "guardiano" lo rilancia subito dopo taskkill */
    Respawn?: boolean;
  }[];
  services: { Name: string; DisplayName: string; Status: string; StartType: string }[];
  tasks: { TaskName: string; TaskPath: string; State: string; Author: string; Action: string; Trigger: string }[];
  conns: { LocalAddress: string; LocalPort: number; RemoteAddress: string; RemotePort: number; State: string; OwningProcess: number }[];
  users: { Name: string; Enabled: boolean; LastLogon: string; Description: string; FullName?: string; PasswordLastSet?: string }[];
  groups: Record<string, { Name: string; ObjectClass: string; PrincipalSource: string }[]>;
  events: { TimeCreated: string; Id: number; LevelDisplayName: string; LogName: string; Message: string; ProviderName?: string }[];
  /** permessi NTFS espliciti, per percorso (vedi winacl.ts) */
  acls?: Record<string, AclEntry>;
  /** cartelle condivise create (quelle amministrative ci sono sempre) */
  shares?: WinShare[];
}

export interface WinSystem extends RemoteSystem {
  win: WinData;
  /** il PC davanti a te (campagna IT): prompt senza [NOME]: e "exit" non chiude la console */
  local?: boolean;
  /** dati per i programmi classici di Windows (ipconfig, systeminfo, taskmgr...): vedi winos.ts */
  os?: unknown;
}

/** Estensioni registrate da winos.ts: il prompt dei comandi (cmd) e i programmi .exe di Windows. */
export const WINHOOKS: {
  cmd?: (sh: Shell, line: string, o: Out) => void;
  /** quello che succede a un riavvio (winfix.ts): chkdsk all'avvio, modalità provvisoria, programmi all'avvio */
  reboot?: (sh: Shell, o: Out) => void;
  /** Ripristino configurazione di sistema a un punto (winfix.ts) */
  restore?: (sh: Shell, o: Out, n: number) => boolean;
  /** shutdown /r /fw: il riavvio dentro le impostazioni del firmware (winmaint.ts) */
  firmware?: (sh: Shell, o: Out) => void;
  /** Get-WinEvent -ComputerName: il registro di un altro computer, come il controller di dominio (winad.ts) */
  remoteEvents?: (sh: Shell, computer: string) => WinData['events'] | null;
  /** .\\script.ps1: lo esegue riga per riga, se i criteri di esecuzione lo permettono (winsrv.ts) */
  script?: (sh: Shell, path: string, args: string[], o: Out) => Item[];
  exe: Record<string, (sh: Shell, args: string[], o: Out) => string[] | void>;
} = { exe: {} };

/** Computer raggiungibili con Enter-PSSession (registrati dai contenuti). */
export const PS_COMPUTERS: Record<string, () => WinSystem> = {};
/** I PC dei clienti della campagna IT: si aprono dalle missioni, non compaiono tra i computer remoti. */
export const WIN_PCS: Record<string, () => WinSystem> = {};
const REMOTES = new WeakMap<Shell, Record<string, WinSystem>>();

/** Lo stesso PC per tutta la sessione del deck: le modifiche fatte restano finché l'app è aperta. */
export function pcFor(sh: Shell, name: string): WinSystem | null {
  const mk = PS_COMPUTERS[name.toUpperCase()] ?? WIN_PCS[name.toUpperCase()];
  if (!mk) return null;
  const cache = REMOTES.get(sh) ?? {};
  REMOTES.set(sh, cache);
  return (cache[name.toUpperCase()] ??= mk());
}

/** Torna al deck chiudendo tutte le sessioni aperte, e azzera le console di Windows. */
export function resetConsole(sh: Shell): void {
  while (sh.remoteDepth > 0) sh.disconnect();
  sh.ps = false;
  sh.cmd = false;
}

/**
 * Apre la console sul PC Windows di una missione (campagna IT): il terminale parte già su Windows,
 * in PowerShell o nel prompt dei comandi classico.
 */
export function openWinConsole(sh: Shell, name: string, mode: 'ps' | 'cmd' = 'ps', fresh = false): WinSystem | null {
  // una missione ricominciata da capo trova il PC com'era all'inizio
  if (fresh) delete REMOTES.get(sh)?.[name.toUpperCase()];
  const sys = pcFor(sh, name);
  if (!sys) return null;
  resetConsole(sh);
  sh.connect(sys, sys.users[0]);
  sh.ps = true;
  sh.cmd = mode === 'cmd';
  return sys;
}

/** Apre la console su un PC costruito al volo (le sfide generate della campagna IT). */
export function openPcConsole(sh: Shell, sys: WinSystem, mode: 'ps' | 'cmd' = 'cmd'): void {
  resetConsole(sh);
  sh.connect(sys, sys.users[0]);
  sh.ps = true;
  sh.cmd = mode === 'cmd';
}

// ---------------------------------------------------------------- uscita

export interface Out {
  lines: Line[];
  events: ShellEvent[];
}

const print = (o: Out, text: string, cls?: LineClass) => o.lines.push({ text, cls });
const perr = (o: Out, text: string) => o.lines.push({ text, cls: 'err' });

export class PsError extends Error {}

// ---------------------------------------------------------------- percorsi

const isWin = (sh: Shell) => !!(sh.system as WinSystem | null)?.win;

function toAbs(sh: Shell, p: string): string {
  let q = p.replace(/\\/g, '/').replace(/^['"]|['"]$/g, '');
  if (isWin(sh)) q = q.replace(/^[a-z]:/i, '');
  else if (/^[a-z]:/i.test(q)) q = q.replace(/^[a-z]:/i, '');
  if (q === '~' || q.startsWith('~/')) q = sh.home + q.slice(1);
  if (!q.startsWith('/')) q = (sh.cwd === '/' ? '' : sh.cwd) + '/' + q;
  const parts: string[] = [];
  for (const s of q.split('/')) {
    if (!s || s === '.') continue;
    if (s === '..') parts.pop();
    else parts.push(s);
  }
  if (isWin(sh)) return fixCase(sh, parts);
  return '/' + parts.join('/');
}

/** Su Windows "c:\\users\\MARTA" e "C:\\Users\\marta" sono lo stesso percorso: usa i nomi veri. */
function fixCase(sh: Shell, parts: string[]): string {
  let cur = '/';
  let node = sh.fs.get('/');
  for (const s of parts) {
    let name = s;
    if (node?.type === 'dir' && !node.children.has(s)) name = [...node.children.keys()].find((k) => k.toLowerCase() === s.toLowerCase()) ?? s;
    cur = (cur === '/' ? '' : cur) + '/' + name;
    node = node?.type === 'dir' ? node.children.get(name) : undefined;
  }
  return cur;
}

/** Percorso assoluto (stile deck) da un percorso scritto alla Windows o alla Linux. */
export function winAbs(sh: Shell, p: string): string {
  return toAbs(sh, p);
}

export function psPath(sh: Shell, abs = sh.cwd): string {
  if (!isWin(sh)) return abs;
  return 'C:' + (abs === '/' ? '\\' : abs.replace(/\//g, '\\'));
}

// ---------------------------------------------------------------- tokenizer

export interface Tok {
  t: string;
  /** 'str' tra virgolette, 'block' tra graffe, 'hash' @{...}, 'word' */
  k: 'word' | 'str' | 'block' | 'hash';
}

function splitPipeline(src: string): string[] {
  const out: string[] = [];
  let cur = '';
  let depth = 0;
  let q: string | null = null;
  for (const ch of src) {
    if (q) {
      cur += ch;
      if (ch === q) q = null;
      continue;
    }
    if (ch === '"' || ch === "'") q = ch;
    else if (ch === '{' || ch === '(') depth++;
    else if (ch === '}' || ch === ')') depth--;
    else if (ch === '|' && depth === 0) {
      out.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (q || depth !== 0) throw new PsError('Missing closing quote or bracket in the expression.');
  out.push(cur.trim());
  return out;
}

function tokenize(seg: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  while (i < seg.length) {
    const ch = seg[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const j = seg.indexOf(ch, i + 1);
      if (j < 0) throw new PsError('The string is missing the terminator.');
      toks.push({ t: seg.slice(i + 1, j), k: 'str' });
      i = j + 1;
      continue;
    }
    if (ch === '{' || (ch === '@' && seg[i + 1] === '{')) {
      const start = ch === '@' ? i + 2 : i + 1;
      let d = 1;
      let j = start;
      let q: string | null = null;
      for (; j < seg.length && d > 0; j++) {
        const c = seg[j];
        if (q) {
          if (c === q) q = null;
        } else if (c === '"' || c === "'") q = c;
        else if (c === '{') d++;
        else if (c === '}') d--;
      }
      toks.push({ t: seg.slice(start, j - 1).trim(), k: ch === '@' ? 'hash' : 'block' });
      i = j;
      continue;
    }
    let j = i;
    while (j < seg.length && !/\s/.test(seg[j])) j++;
    toks.push({ t: seg.slice(i, j), k: 'word' });
    i = j;
  }
  return toks;
}

interface Args {
  named: Record<string, string>;
  switches: Set<string>;
  pos: Tok[];
}

/** Separa parametri nominati (-Nome valore), interruttori (-Recurse) e posizionali. */
export function parseArgs(toks: Tok[], switches: string[]): Args {
  const a: Args = { named: {}, switches: new Set(), pos: [] };
  const sw = new Set(switches.map((s) => s.toLowerCase()));
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.k === 'word' && /^-[a-z]/i.test(t.t) && !/^-\d/.test(t.t)) {
      const name = t.t.slice(1).replace(/:$/, '').toLowerCase();
      if (sw.has(name)) a.switches.add(name);
      else {
        const v = toks[++i];
        a.named[name] = v ? (v.k === 'hash' ? '@{' + v.t + '}' : v.t) : '';
      }
    } else a.pos.push(t);
  }
  return a;
}

// ---------------------------------------------------------------- espressioni (Where-Object)

const getProp = (it: Item, name: string): Val => {
  if (typeof it === 'string') return name.toLowerCase() === 'length' ? it.length : null;
  const k = Object.keys(it).find((x) => x.toLowerCase() === name.toLowerCase());
  return k ? (it[k] as Val) : null;
};

function literal(s: string): Val {
  const t = s.trim();
  if (/^\$true$/i.test(t)) return true;
  if (/^\$false$/i.test(t)) return false;
  if (/^\$null$/i.test(t)) return null;
  const q = t.match(/^(['"])(.*)\1$/);
  if (q) return q[2];
  const n = t.match(/^(\d+(?:\.\d+)?)(kb|mb|gb)?$/i);
  if (n) return Number(n[1]) * (n[2] ? 1024 ** (['kb', 'mb', 'gb'].indexOf(n[2].toLowerCase()) + 1) : 1);
  return t;
}

export const wildcard = (pat: string) => new RegExp('^' + pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');

function compare(a: Val, op: string, b: Val): boolean {
  const num = typeof a === 'number' && !Number.isNaN(Number(b));
  const A = num ? a : String(a ?? '').toLowerCase();
  const B = num ? Number(b) : String(b ?? '').toLowerCase();
  switch (op) {
    case '-eq':
      return typeof a === 'boolean' ? a === b : A === B;
    case '-ne':
      return typeof a === 'boolean' ? a !== b : A !== B;
    case '-gt':
      return A > B;
    case '-lt':
      return A < B;
    case '-ge':
      return A >= B;
    case '-le':
      return A <= B;
    case '-like':
      return wildcard(String(b)).test(String(a ?? ''));
    case '-notlike':
      return !wildcard(String(b)).test(String(a ?? ''));
    case '-match':
      return new RegExp(String(b), 'i').test(String(a ?? ''));
    case '-notmatch':
      return !new RegExp(String(b), 'i').test(String(a ?? ''));
    case '-contains':
      return String(a ?? '').toLowerCase().split(/[,\s]+/).includes(String(b).toLowerCase());
  }
  throw new PsError(`Operatore non supportato: ${op}`);
}

/** Valuta { $_.Prop -op valore [-and|-or ...] } su un elemento. */
function evalBlock(block: string, it: Item): boolean {
  const parts = block.split(/\s+(-and|-or)\s+/i);
  let res = evalCond(parts[0], it);
  for (let i = 1; i < parts.length; i += 2) {
    const v = evalCond(parts[i + 1], it);
    res = parts[i].toLowerCase() === '-and' ? res && v : res || v;
  }
  return res;
}

function evalCond(src: string, it: Item): boolean {
  const s = src.trim().replace(/^\((.*)\)$/, '$1');
  const m = s.match(/^\$_(?:\.(\w+))?\s+(-[a-z]+)\s+(.+)$/i) ?? s.match(/^\$PSItem(?:\.(\w+))?\s+(-[a-z]+)\s+(.+)$/i);
  if (m) {
    const val = m[1] ? getProp(it, m[1]) : typeof it === 'string' ? it : JSON.stringify(it);
    return compare(val, m[2].toLowerCase(), literal(m[3]));
  }
  const b = s.match(/^(-not\s+|!)?\$_\.(\w+)$/i);
  if (b) return !!getProp(it, b[2]) !== !!b[1];
  throw new PsError(`Espressione non capita: { ${s} }. Esempio: { $_.Name -eq 'notepad' }`);
}

/** Il -Filter dei cmdlet di Active Directory: * oppure "Proprietà -op valore [-and|-or ...]". */
export function psFilter(expr: string, it: Item): boolean {
  let e = expr.trim();
  if ((e.startsWith('{') && e.endsWith('}')) || (e.length > 1 && /^["']/.test(e) && e.endsWith(e[0]))) e = e.slice(1, -1).trim();
  if (e === '*' || e === '') return true;
  return evalBlock(e.replace(/(^|\s|\()([A-Za-z]\w*)(?=\s+-[a-z]+\s)/g, '$1$$_.$2'), it);
}

/** Cmdlet aggiunti da altri moduli (Active Directory, Criteri di gruppo...). */
export interface PsDef {
  fn: Cmdlet;
  nice: string;
  help: string;
  params?: string[];
  switches?: string[];
  source?: string;
  examples?: [string, string][];
  aliases?: string[];
}
const EXTRA_SOURCE: Record<string, string> = {};
export function addCmdlets(defs: Record<string, PsDef>): void {
  for (const [k, d] of Object.entries(defs)) {
    CMDLETS[k] = d.fn;
    NICE[k] = d.nice;
    HELP[k] = d.help;
    if (d.params) PARAMS[k] = d.params;
    for (const x of d.switches ?? []) SWITCHES.add(x);
    if (d.source) EXTRA_SOURCE[k] = d.source;
    if (d.examples) EXAMPLES[k] = d.examples;
    for (const al of d.aliases ?? []) ALIAS[al] = k;
  }
}

// ---------------------------------------------------------------- formattazione

const DEFAULT_COLS = Symbol('cols');
const TYPE = Symbol('type');
const VIEW = Symbol('view');
const AS_LIST = Symbol('list');
type Typed = PsObj & { [DEFAULT_COLS]?: string[]; [TYPE]?: string; [VIEW]?: Record<string, Val>; [AS_LIST]?: boolean };

/**
 * Un oggetto di PowerShell. cols = le colonne della tabella predefinita; type = il nome del tipo
 * (lo mostra Get-Member); view = colonne calcolate solo per la vista, come "WS(M)" di Get-Process.
 */
export function obj(o: Record<string, Val>, cols?: string[], meta: { type?: string; view?: Record<string, Val>; list?: boolean } = {}): PsObj {
  const x = { ...o } as Typed;
  if (cols) Object.defineProperty(x, DEFAULT_COLS, { value: cols, enumerable: false });
  if (meta.type) Object.defineProperty(x, TYPE, { value: meta.type, enumerable: false });
  if (meta.view) Object.defineProperty(x, VIEW, { value: meta.view, enumerable: false });
  if (meta.list) Object.defineProperty(x, AS_LIST, { value: true, enumerable: false });
  return x as PsObj;
}

const colsOf = (o: PsObj) => (o as Typed)[DEFAULT_COLS] ?? Object.keys(o);
const cellOf = (it: PsObj, k: string): Val => {
  const v = (it as Typed)[VIEW];
  return v && k in v ? v[k] : getProp(it, k);
};
const show = (v: Val) => (v === null ? '' : typeof v === 'boolean' ? (v ? 'True' : 'False') : String(v));

function formatTable(o: Out, items: PsObj[], cols?: string[]): void {
  if (!items.length) return;
  const c = cols ?? colsOf(items[0]);
  // in tabella un valore su più righe mostra solo la prima, con i puntini (come PowerShell)
  const one = (v: Val) => {
    const t = show(v);
    return t.includes('\n') ? t.split('\n')[0] + '…' : t;
  };
  const w = c.map((k) => Math.min(70, Math.max(k.length, ...items.map((it) => one(cellOf(it, k)).length))));
  const numeric = c.map((k) => items.every((it) => typeof cellOf(it, k) === 'number'));
  const cell = (s: string, i: number) => {
    const t = s.length > w[i] ? s.slice(0, w[i] - 1) + '…' : s;
    return numeric[i] ? t.padStart(w[i]) : t.padEnd(w[i]);
  };
  print(o, '');
  print(o, c.map((k, i) => cell(k, i)).join(' ').trimEnd(), 'dim');
  print(o, c.map((k, i) => cell('-'.repeat(k.length), i)).join(' ').trimEnd(), 'dim');
  for (const it of items) print(o, c.map((k, i) => cell(one(cellOf(it, k)), i)).join(' ').trimEnd());
  print(o, '');
}

function formatList(o: Out, items: PsObj[], props?: string[]): void {
  for (const it of items) {
    const keys = props && !(props.length === 1 && props[0] === '*') ? props : Object.keys(it);
    const w = Math.max(...keys.map((k) => k.length));
    print(o, '');
    for (const k of keys) {
      const [first, ...rest] = show(getProp(it, k)).split('\n');
      print(o, `${k.padEnd(w)} : ${first}`);
      for (const r of rest) print(o, `${''.padEnd(w)}   ${r}`);
    }
  }
  print(o, '');
}

function render(o: Out, items: Item[]): void {
  const strs = items.filter((x): x is string => typeof x === 'string');
  if (strs.length === items.length) {
    for (const s of strs) print(o, s);
    return;
  }
  // gruppi di oggetti con le stesse colonne predefinite
  let batch: PsObj[] = [];
  const flush = () => {
    if (batch.length) formatTable(o, batch);
    batch = [];
  };
  for (const it of items) {
    if (typeof it === 'string') {
      flush();
      print(o, it);
    } else if ((it as Typed)[AS_LIST]) {
      // alcuni oggetti (Test-NetConnection, Get-NetIPConfiguration) si mostrano a lista, come in PowerShell
      flush();
      formatList(o, [it], colsOf(it));
    } else {
      if (batch.length && colsOf(batch[0]).join() !== colsOf(it).join()) flush();
      batch.push(it);
    }
  }
  flush();
}

// ---------------------------------------------------------------- cmdlet

export interface Ctx {
  sh: Shell;
  o: Out;
  input: Item[];
  toks: Tok[];
  /** primo comando della pipeline? (serve a capire se c'è input) */
  first: boolean;
}

export type Cmdlet = (c: Ctx) => Item[];

const winData = (sh: Shell): WinData | null => (sh.system as WinSystem | null)?.win ?? null;

export function needWin(c: Ctx, name: string): WinData {
  const w = winData(c.sh);
  if (!w) throw new PsError(`${name}: questo cmdlet esiste solo su Windows. Il deck è un Linux: collegati a un PC Windows con Enter-PSSession -ComputerName NOME.`);
  return w;
}

function readFile(c: Ctx, p: string, cmd: string): { abs: string; node: VNode & { type: 'file' } } {
  const abs = toAbs(c.sh, p);
  const node = c.sh.fs.get(abs);
  if (!node || c.sh.blocked(abs)) throw new PsError(`${cmd}: Cannot find path '${psPath(c.sh, abs)}' because it does not exist.`);
  if (node.locked) throw new PsError(`${cmd}: Access to the path '${psPath(c.sh, abs)}' is denied.`);
  if (node.type !== 'file') throw new PsError(`${cmd}: '${psPath(c.sh, abs)}' è una cartella.`);
  c.o.events.push({ type: 'read', path: abs });
  return { abs, node: node as VNode & { type: 'file' } };
}

const hidden = (name: string) => name.startsWith('.') || name === 'AppData';

const CMDLETS: Record<string, Cmdlet> = {
  'get-childitem'(c) {
    const a = parseArgs(c.toks, ['recurse', 'force', 'file', 'directory']);
    const path = a.named.path ?? a.pos[0]?.t ?? '.';
    const filter = a.named.filter ? wildcard(a.named.filter) : null;
    const abs = toAbs(c.sh, path);
    const node = c.sh.fs.get(abs);
    if (!node || c.sh.blocked(abs)) throw new PsError(`Get-ChildItem: Cannot find path '${psPath(c.sh, abs)}' because it does not exist.`);
    const out: Item[] = [];
    const walk = (dir: VNode, dabs: string) => {
      if (dir.type !== 'dir') return;
      for (const [name, n] of [...dir.children].sort(([x], [y]) => x.localeCompare(y))) {
        if (hidden(name) && !a.switches.has('force')) continue;
        const full = `${dabs === '/' ? '' : dabs}/${name}`;
        const isDir = n.type === 'dir';
        if ((!filter || filter.test(name)) && !(a.switches.has('file') && isDir) && !(a.switches.has('directory') && !isDir))
          out.push(
            obj(
              {
                Mode: isDir ? 'd----' : hidden(name) ? '-a-h-' : '-a---',
                LastWriteTime: '13/11/2045 09:01',
                Length: isDir ? null : c.sh.fs.size(n),
                Name: name,
                FullName: psPath(c.sh, full),
                Directory: psPath(c.sh, dabs),
                Extension: isDir ? '' : (/\.[^.]+$/.exec(name)?.[0] ?? ''),
              },
              ['Mode', 'LastWriteTime', 'Length', 'Name'],
              { type: isDir ? 'System.IO.DirectoryInfo' : 'System.IO.FileInfo' },
            ),
          );
        if (isDir && a.switches.has('recurse') && !n.locked) walk(n, full);
      }
    };
    if (node.type === 'file') out.push(itemObj(c.sh, abs));
    else if (node.locked) throw new PsError(`Get-ChildItem: Access to the path '${psPath(c.sh, abs)}' is denied.`);
    else walk(node, abs);
    return out;
  },

  'get-content'(c) {
    const a = parseArgs(c.toks, []);
    const p = a.named.path ?? a.pos[0]?.t;
    if (!p) throw new PsError('Get-Content: manca il percorso del file (-Path).');
    const lines = readFile(c, p, 'Get-Content').node.content.replace(/\n$/, '').split('\n');
    const head = Number(a.named.totalcount ?? a.named.head ?? a.named.first ?? 0);
    const tail = Number(a.named.tail ?? a.named.last ?? 0);
    return head ? lines.slice(0, head) : tail ? lines.slice(-tail) : lines;
  },

  'select-string'(c) {
    const a = parseArgs(c.toks, ['simplematch', 'casesensitive', 'notmatch']);
    const pat = a.named.pattern ?? a.pos[0]?.t;
    if (!pat) throw new PsError('Select-String: manca -Pattern.');
    const path = a.named.path ?? (a.named.pattern ? a.pos[0]?.t : a.pos[1]?.t);
    const re = new RegExp(a.switches.has('simplematch') ? pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : pat, a.switches.has('casesensitive') ? '' : 'i');
    const out: Item[] = [];
    const test = (s: string) => re.test(s) !== a.switches.has('notmatch');
    if (path) {
      const { abs, node } = readFile(c, path, 'Select-String');
      node.content
        .replace(/\n$/, '')
        .split('\n')
        .forEach((l, i) => {
          if (test(l)) out.push(obj({ Path: psPath(c.sh, abs), LineNumber: i + 1, Line: l }, ['LineNumber', 'Line']));
        });
    } else for (const it of c.input) if (typeof it === 'string' ? test(it) : test(JSON.stringify(it))) out.push(it);
    return out;
  },

  'where-object'(c) {
    const a = c.toks;
    const block = a.find((t) => t.k === 'block');
    if (block) return c.input.filter((it) => evalBlock(block.t, it));
    // sintassi semplificata: Where-Object Prop -eq valore
    if (a.length >= 3) return c.input.filter((it) => compare(getProp(it, a[0].t), a[1].t.toLowerCase(), literal(a[2].k === 'str' ? `'${a[2].t}'` : a[2].t)));
    if (a.length === 1) return c.input.filter((it) => !!getProp(it, a[0].t));
    throw new PsError("Where-Object: scrivi la condizione tra graffe, es. Where-Object { $_.Id -gt 1000 }");
  },

  'select-object'(c) {
    const a = parseArgs(c.toks, ['unique']);
    let items = [...c.input];
    const first = Number(a.named.first ?? 0);
    const last = Number(a.named.last ?? 0);
    const expand = a.named.expandproperty;
    const props = (a.named.property ?? a.pos.map((t) => t.t).join(','))
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (a.switches.has('unique')) items = items.filter((x, i) => items.findIndex((y) => JSON.stringify(y) === JSON.stringify(x)) === i);
    if (first) items = items.slice(0, first);
    if (last) items = items.slice(-last);
    if (expand) return items.map((it) => show(getProp(it, expand)));
    if (props.length && !(props.length === 1 && props[0] === '*'))
      return items.map((it) =>
        obj(
          Object.fromEntries(props.map((p) => [Object.keys(typeof it === 'string' ? {} : it).find((k) => k.toLowerCase() === p.toLowerCase()) ?? p, getProp(it, p)])),
          undefined,
        ),
      );
    return items;
  },

  'sort-object'(c) {
    const a = parseArgs(c.toks, ['descending', 'unique']);
    const prop = a.named.property ?? a.pos[0]?.t;
    const items = [...c.input].sort((x, y) => {
      const A = prop ? getProp(x, prop) : (x as Val);
      const B = prop ? getProp(y, prop) : (y as Val);
      if (typeof A === 'number' && typeof B === 'number') return A - B;
      return show(A).localeCompare(show(B));
    });
    if (a.switches.has('descending')) items.reverse();
    return a.switches.has('unique') ? items.filter((x, i) => i === 0 || JSON.stringify(x) !== JSON.stringify(items[i - 1])) : items;
  },

  'group-object'(c) {
    const a = parseArgs(c.toks, ['noelement']);
    const prop = a.named.property ?? a.pos[0]?.t;
    if (!prop) throw new PsError('Group-Object: indica la proprietà, es. Group-Object Id');
    const groups = new Map<string, number>();
    for (const it of c.input) {
      const k = show(getProp(it, prop));
      groups.set(k, (groups.get(k) ?? 0) + 1);
    }
    return [...groups].map(([Name, Count]) => obj({ Count, Name }, ['Count', 'Name']));
  },

  'measure-object'(c) {
    const a = parseArgs(c.toks, ['sum', 'average', 'maximum', 'minimum', 'line']);
    const prop = a.named.property ?? a.pos[0]?.t;
    const r: Record<string, Val> = { Count: c.input.length };
    if (prop) {
      const nums = c.input.map((it) => Number(getProp(it, prop))).filter((n) => !Number.isNaN(n));
      if (a.switches.has('sum')) r.Sum = nums.reduce((s, n) => s + n, 0);
      if (a.switches.has('average')) r.Average = nums.length ? Math.round((nums.reduce((s, n) => s + n, 0) / nums.length) * 100) / 100 : 0;
      if (a.switches.has('maximum')) r.Maximum = Math.max(...nums);
      if (a.switches.has('minimum')) r.Minimum = Math.min(...nums);
      r.Property = prop;
    }
    return [obj(r)];
  },

  'format-list'(c) {
    const a = parseArgs(c.toks, []);
    const props = (a.named.property ?? a.pos.map((t) => t.t).join(','))
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const objs = c.input.filter((x): x is PsObj => typeof x !== 'string');
    formatList(c.o, objs, props.length ? props : undefined);
    for (const s of c.input) if (typeof s === 'string') print(c.o, s);
    return [];
  },

  'format-table'(c) {
    const a = parseArgs(c.toks, ['autosize']);
    const props = (a.named.property ?? a.pos.map((t) => t.t).join(','))
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const objs = c.input.filter((x): x is PsObj => typeof x !== 'string');
    formatTable(c.o, objs, props.length ? props : undefined);
    return [];
  },

  'write-output'(c) {
    return c.toks.map((t) => t.t);
  },

  'get-location'(c) {
    return [obj({ Path: psPath(c.sh) })];
  },

  'set-location'(c) {
    const p = c.toks[0]?.t ?? '~';
    const abs = toAbs(c.sh, p);
    const n = c.sh.fs.get(abs);
    if (!n || n.type !== 'dir' || c.sh.blocked(abs)) throw new PsError(`Set-Location: Cannot find path '${psPath(c.sh, abs)}' because it does not exist.`);
    c.sh.cwd = abs;
    return [];
  },

  'clear-host'(c) {
    c.o.lines.length = 0;
    (c.o as Out & { clear?: boolean }).clear = true;
    return [];
  },

  'get-filehash'(c) {
    const a = parseArgs(c.toks, []);
    const p = a.named.path ?? a.pos[0]?.t;
    if (!p) throw new PsError('Get-FileHash: manca il percorso del file.');
    const alg = (a.named.algorithm ?? 'SHA256').toUpperCase();
    if (alg !== 'SHA256') throw new PsError(`Get-FileHash: nel deck è disponibile solo SHA256 (hai chiesto ${alg}).`);
    const { abs, node } = readFile(c, p, 'Get-FileHash');
    return [obj({ Algorithm: 'SHA256', Hash: sha256(node.content).toUpperCase(), Path: psPath(c.sh, abs) })];
  },

  'get-process'(c) {
    const a = parseArgs(c.toks, []);
    const name = a.named.name ?? a.pos[0]?.t;
    const id = a.named.id;
    const w = winData(c.sh);
    const list = w
      ? w.processes
      : [
          { Name: 'systemd', Id: 1, CPU: 1.2, WS: 12, Path: '/sbin/init', Parent: '', CommandLine: '/sbin/init', Company: '' },
          { Name: 'cron', Id: 402, CPU: 0.1, WS: 4, Path: '/usr/sbin/cron', Parent: 'systemd', CommandLine: '/usr/sbin/cron -f', Company: '' },
          { Name: 'sshd', Id: 455, CPU: 0.3, WS: 9, Path: '/usr/sbin/sshd', Parent: 'systemd', CommandLine: 'sshd: /usr/sbin/sshd -D', Company: '' },
          { Name: 'pwsh', Id: 1500, CPU: 2.4, WS: 96, Path: '/opt/microsoft/powershell/7/pwsh', Parent: 'bash', CommandLine: 'pwsh', Company: 'Microsoft Corporation' },
        ];
    const sel = list.filter((p) => (!name || wildcard(name).test(p.Name)) && (!id || p.Id === Number(id)));
    if ((name || id) && !sel.length) throw new PsError(`Get-Process: Cannot find a process with the ${id ? 'process identifier ' + id : 'name "' + name + '"'}.`);
    return sel.map((p) =>
      obj({ Name: p.Name, Id: p.Id, CPU: p.CPU, WS: p.WS * MB, Path: p.Path, Parent: p.Parent, CommandLine: p.CommandLine, Company: p.Company }, ['Id', 'Name', 'CPU', 'WS(M)'], {
        type: 'System.Diagnostics.Process',
        view: { 'WS(M)': p.WS },
      }),
    );
  },

  'stop-process'(c) {
    const w = needWin(c, 'Stop-Process');
    const a = parseArgs(c.toks, ['force']);
    const byName = a.named.name;
    if (byName) {
      const hit = w.processes.filter((p) => wildcard(byName.replace(/\.exe$/i, '')).test(p.Name));
      if (!hit.length) throw new PsError(`Stop-Process: Cannot find a process with the name "${byName}". Verify the process name and call the cmdlet again.`);
      for (const p of hit) {
        w.processes.splice(w.processes.indexOf(p), 1);
        c.o.events.push({ type: 'command', name: 'ps:stop-process', args: [String(p.Id), p.Name], ok: true });
      }
      return [];
    }
    const id = Number(a.named.id ?? (c.input[0] && typeof c.input[0] !== 'string' ? getProp(c.input[0], 'Id') : NaN));
    const i = w.processes.findIndex((p) => p.Id === id);
    if (i < 0) throw new PsError(`Stop-Process: Cannot find a process with the process identifier ${a.named.id ?? '?'}.`);
    const [p] = w.processes.splice(i, 1);
    w.conns = w.conns.filter((x) => x.OwningProcess !== id);
    c.o.events.push({ type: 'command', name: 'ps:stop-process', args: [String(id), p.Name], ok: true });
    return [];
  },

  'get-service'(c) {
    const w = needWin(c, 'Get-Service');
    const a = parseArgs(c.toks, []);
    const name = a.named.name ?? a.pos[0]?.t;
    const sel = w.services.filter((s) => !name || wildcard(name).test(s.Name) || wildcard(name).test(s.DisplayName));
    if (name && !/[*?]/.test(name) && !sel.length) throw new PsError(`Get-Service: Cannot find any service with service name '${name}'.`);
    return sel.map((s) => obj({ ...s }, ['Status', 'Name', 'DisplayName'], { type: 'System.ServiceProcess.ServiceController' }));
  },

  'get-scheduledtask'(c) {
    const w = needWin(c, 'Get-ScheduledTask');
    const a = parseArgs(c.toks, []);
    const name = a.named.taskname ?? a.pos[0]?.t;
    const sel = w.tasks.filter((t) => !name || wildcard(name).test(t.TaskName));
    if (name && !sel.length) throw new PsError(`Get-ScheduledTask: No MSFT_ScheduledTask objects found with property 'TaskName' equal to '${name}'.`);
    return sel.map((t) => obj({ ...t }, ['TaskPath', 'TaskName', 'State']));
  },

  'disable-scheduledtask'(c) {
    const w = needWin(c, 'Disable-ScheduledTask');
    const a = parseArgs(c.toks, []);
    const name = a.named.taskname ?? a.pos[0]?.t ?? (c.input[0] && typeof c.input[0] !== 'string' ? String(getProp(c.input[0], 'TaskName')) : '');
    const t = w.tasks.find((x) => x.TaskName.toLowerCase() === name.toLowerCase());
    if (!t) throw new PsError(`Disable-ScheduledTask: The system cannot find the file specified. (${name})`);
    t.State = 'Disabled';
    c.o.events.push({ type: 'command', name: 'ps:disable-scheduledtask', args: [t.TaskName], ok: true });
    return [obj({ TaskPath: t.TaskPath, TaskName: t.TaskName, State: t.State }, ['TaskPath', 'TaskName', 'State'])];
  },

  'get-nettcpconnection'(c) {
    const w = needWin(c, 'Get-NetTCPConnection');
    const a = parseArgs(c.toks, []);
    return w.conns
      .filter((x) => (!a.named.state || x.State.toLowerCase() === a.named.state.toLowerCase()) && (!a.named.owningprocess || x.OwningProcess === Number(a.named.owningprocess)))
      .map((x) => obj({ ...x }, ['LocalAddress', 'LocalPort', 'RemoteAddress', 'RemotePort', 'State', 'OwningProcess']));
  },

  'get-localuser'(c) {
    const w = needWin(c, 'Get-LocalUser');
    const a = parseArgs(c.toks, []);
    const name = a.named.name ?? a.pos[0]?.t;
    const sel = w.users.filter((u) => !name || wildcard(name).test(u.Name));
    if (name && !/[*?]/.test(name) && !sel.length) throw new PsError(`Get-LocalUser: User ${name} was not found.`);
    return sel.map((u) =>
      obj(
        { Name: u.Name, Enabled: u.Enabled, FullName: u.FullName ?? '', Description: u.Description, LastLogon: u.LastLogon, PasswordLastSet: u.PasswordLastSet ?? '12/03/2044 10:15:02' },
        ['Name', 'Enabled', 'Description'],
        { type: 'Microsoft.PowerShell.Commands.LocalUser' },
      ),
    );
  },

  'enable-localuser'(c) {
    const w = needWin(c, 'Enable-LocalUser');
    const a = parseArgs(c.toks, []);
    const name = a.named.name ?? a.pos[0]?.t ?? '';
    const u = w.users.find((x) => x.Name.toLowerCase() === name.toLowerCase());
    if (!u) throw new PsError(`Enable-LocalUser: User ${name} was not found.`);
    u.Enabled = true;
    return [];
  },

  'new-localuser'(c) {
    const w = needWin(c, 'New-LocalUser');
    const sys = c.sh.system as WinSystem;
    const a = parseArgs(c.toks, ['nopassword']);
    const name = a.named.name ?? a.pos[0]?.t;
    if (!name) throw new PsError('New-LocalUser: manca -Name, es. New-LocalUser -Name mario');
    if (w.users.some((x) => x.Name.toLowerCase() === name.toLowerCase())) throw new PsError(`New-LocalUser: User ${name} already exists.`);
    if (!a.switches.has('nopassword')) {
      if (a.named.password !== undefined && !/^\$|read-host/i.test(a.named.password))
        throw new PsError('New-LocalUser: -Password vuole una SecureString, non un testo in chiaro. Togli -Password: la console te la chiede senza mostrarla.');
      print(c.o, 'Password per il nuovo account: ************', 'dim');
    }
    const u = { Name: name, Enabled: true, LastLogon: '', Description: a.named.description ?? '', FullName: a.named.fullname ?? '', PasswordLastSet: a.switches.has('nopassword') ? '' : 'oggi' };
    w.users.push(u);
    (w.groups.Users ??= []).push({ ObjectClass: 'User', Name: `${sys.hostname}\\${name}`, PrincipalSource: 'Local' });
    return [obj({ Name: u.Name, Enabled: true, Description: u.Description }, ['Name', 'Enabled', 'Description'], { type: 'Microsoft.PowerShell.Commands.LocalUser' })];
  },

  'remove-localuser'(c) {
    const w = needWin(c, 'Remove-LocalUser');
    const a = parseArgs(c.toks, ['whatif']);
    const name = a.named.name ?? a.pos[0]?.t ?? '';
    const u = w.users.find((x) => x.Name.toLowerCase() === name.toLowerCase());
    if (!u) throw new PsError(`Remove-LocalUser: User ${name} was not found.`);
    if (a.switches.has('whatif')) return [`What if: Performing the operation "Remove local user" on target "${u.Name}".`];
    w.users.splice(w.users.indexOf(u), 1);
    for (const g of Object.values(w.groups)) g.splice(0, g.length, ...g.filter((m) => shortWho(m.Name).toLowerCase() !== u.Name.toLowerCase()));
    return [];
  },

  'get-localgroup'(c) {
    const w = needWin(c, 'Get-LocalGroup');
    const a = parseArgs(c.toks, []);
    const name = a.named.name ?? a.pos[0]?.t;
    const DESC: Record<string, string> = {
      Administrators: 'Gli amministratori hanno accesso completo e illimitato al computer',
      Users: 'Gli utenti non possono apportare modifiche al sistema',
      Guests: 'Accesso ospite, con i permessi minimi',
    };
    return Object.keys(w.groups)
      .filter((g) => !name || wildcard(name).test(g))
      .sort()
      .map((g) => obj({ Name: g, Description: DESC[g] ?? '' }, ['Name', 'Description'], { type: 'Microsoft.PowerShell.Commands.LocalGroup' }));
  },

  'add-localgroupmember'(c) {
    return groupChange(c, 'Add-LocalGroupMember', true);
  },

  'remove-localgroupmember'(c) {
    return groupChange(c, 'Remove-LocalGroupMember', false);
  },

  'get-acl'(c) {
    needWin(c, 'Get-Acl');
    const sys = c.sh.system as WinSystem;
    const a = parseArgs(c.toks, []);
    const p = a.named.path ?? a.pos[0]?.t ?? '.';
    const abs = toAbs(c.sh, p);
    if (!c.sh.fs.get(abs)) throw new PsError(`Get-Acl: Cannot find path '${psPath(c.sh, abs)}' because it does not exist.`);
    const NAMES: Record<string, string> = { F: 'FullControl', M: 'Modify, Synchronize', RX: 'ReadAndExecute, Synchronize', R: 'Read, Synchronize', W: 'Write, Synchronize' };
    const access = aclOf(sys, abs)
      .map((x) => `${x.who} ${x.deny ? 'Deny ' : 'Allow'}  ${NAMES[x.rights]}${x.inherited ? '' : '   (esplicito)'}`)
      .join('\n');
    return [obj({ Path: psPath(c.sh, abs), Owner: ownerOf(sys, abs), Access: access }, ['Path', 'Owner', 'Access'], { type: 'System.Security.AccessControl.DirectorySecurity' })];
  },

  'get-smbshare'(c) {
    needWin(c, 'Get-SmbShare');
    const a = parseArgs(c.toks, []);
    const name = a.named.name ?? a.pos[0]?.t;
    const sel = sharesOf(c.sh.system as WinSystem).filter((x) => !name || wildcard(name).test(x.Name));
    if (name && !/[*?]/.test(name) && !sel.length) throw new PsError(`Get-SmbShare: No MSFT_SMBShare objects found with property 'Name' equal to '${name}'.`);
    return sel.map((x) => obj({ Name: x.Name, ScopeName: '*', Path: x.Path, Description: x.Description }, ['Name', 'ScopeName', 'Path', 'Description'], { type: 'MSFT_SmbShare' }));
  },

  'get-smbshareaccess'(c) {
    return shareRows(shareOf(c, 'Get-SmbShareAccess'));
  },

  'grant-smbshareaccess'(c) {
    const x = shareOf(c, 'Grant-SmbShareAccess');
    const sys = c.sh.system as WinSystem;
    const a = parseArgs(c.toks, ['force']);
    const who = resolveWho(sys, a.named.accountname ?? '');
    if (!who) throw new PsError(`Grant-SmbShareAccess: No mapping between account names and security IDs was done. (${a.named.accountname ?? '?'})`);
    const right = SHARE_RIGHT[(a.named.accessright ?? '').toLowerCase()];
    if (!right) throw new PsError('Grant-SmbShareAccess: -AccessRight vuole Full, Change o Read.');
    x.access = x.access.filter((y) => y.who !== who);
    x.access.push({ who, right });
    c.o.events.push({ type: 'command', name: 'ps:share-grant', args: [x.Name, shortWho(who), right], ok: true });
    return shareRows(x);
  },

  'revoke-smbshareaccess'(c) {
    const x = shareOf(c, 'Revoke-SmbShareAccess');
    const sys = c.sh.system as WinSystem;
    const a = parseArgs(c.toks, ['force']);
    const who = resolveWho(sys, a.named.accountname ?? '');
    if (!who) throw new PsError(`Revoke-SmbShareAccess: No mapping between account names and security IDs was done. (${a.named.accountname ?? '?'})`);
    if (!x.access.some((y) => y.who === who)) throw new PsError(`Revoke-SmbShareAccess: ${shortWho(who)} non ha permessi su ${x.Name}.`);
    x.access = x.access.filter((y) => y.who !== who);
    c.o.events.push({ type: 'command', name: 'ps:share-revoke', args: [x.Name, shortWho(who)], ok: true });
    return shareRows(x);
  },

  'test-connection'(c) {
    const { os, ad } = netOf(c, 'Test-Connection');
    const a = parseArgs(c.toks, ['quiet']);
    const target = a.named.computername ?? a.named.targetname ?? a.pos[0]?.t;
    if (!target) throw new PsError('Test-Connection: manca il computer da provare, es. Test-Connection 192.168.1.1');
    const n = Math.max(1, Math.min(10, Number(a.named.count) || 4));
    const r = resolve(os, target, c.sh.host);
    const ms = r.ip ? reach(os, r.ip) : undefined;
    c.o.events.push({ type: 'command', name: 'ps:ping', args: [target], ok: ms !== undefined });
    if (a.switches.has('quiet')) return [ms !== undefined ? 'True' : 'False'];
    if (!r.ip) throw new PsError(`Test-Connection: Testing connection to computer '${target}' failed: No such host is known`);
    if (ms === undefined) throw new PsError(`Test-Connection: Testing connection to computer '${target}' failed: ${ad?.ipv4 && !isApipa(ad.ipv4) ? 'Request timed out' : 'Error due to lack of resources'}`);
    return Array.from({ length: n }, () =>
      obj({ Source: c.sh.host, Destination: target, IPV4Address: r.ip!, Bytes: 32, 'Time(ms)': ms }, ['Source', 'Destination', 'IPV4Address', 'Bytes', 'Time(ms)']),
    );
  },

  'test-netconnection'(c) {
    const { os, ad } = netOf(c, 'Test-NetConnection');
    const a = parseArgs(c.toks, ['traceroute']);
    const target = a.named.computername ?? a.pos[0]?.t ?? 'internetbeacon.msedge.net';
    const COMMON: Record<string, number> = { http: 80, https: 443, smb: 445, rdp: 3389, winrm: 5985 };
    const port = a.named.port ? Number(a.named.port) : a.named.commontcpport ? COMMON[a.named.commontcpport.toLowerCase()] : undefined;
    const r = resolve(os, target, c.sh.host);
    const out: Item[] = [];
    if (!r.ip) {
      out.push(`AVVISO: Name resolution of ${target} failed`);
      c.o.events.push({ type: 'command', name: 'ps:tnc', args: [target, String(port ?? '')], ok: false });
      out.push(obj({ ComputerName: target, RemoteAddress: '', InterfaceAlias: ad?.name ?? '', SourceAddress: ad?.ipv4 ?? '', PingSucceeded: false }, undefined, { list: true }));
      return out;
    }
    const ms = reach(os, r.ip);
    const base = { ComputerName: target, RemoteAddress: r.ip, ...(port ? { RemotePort: port } : {}), InterfaceAlias: ad?.name ?? '', SourceAddress: ad?.ipv4 ?? '' };
    if (port) {
      const ok = tcpOpen(os, r.ip, port);
      if (!ok) {
        out.push(`AVVISO: TCP connect to (${r.ip} : ${port}) failed`);
        if (ms === undefined) out.push(`AVVISO: Ping to ${r.ip} failed with status: TimedOut`);
      }
      c.o.events.push({ type: 'command', name: 'ps:tnc', args: [target, String(port), ok ? 'tcp-ok' : 'tcp-ko', ms !== undefined ? 'ping-ok' : 'ping-ko'], ok: true });
      out.push(obj({ ...base, PingSucceeded: ms !== undefined, TcpTestSucceeded: ok }, ['ComputerName', 'RemoteAddress', 'RemotePort', 'InterfaceAlias', 'SourceAddress', 'TcpTestSucceeded'], { list: true }));
      return out;
    }
    if (ms === undefined) out.push(`AVVISO: Ping to ${target} failed with status: TimedOut`);
    c.o.events.push({ type: 'command', name: 'ps:tnc', args: [target, '', ms !== undefined ? 'ping-ok' : 'ping-ko'], ok: true });
    const extra: Record<string, Val> = { PingSucceeded: ms !== undefined, PingReplyDetails: ms !== undefined ? `(RTT) : ${ms} ms` : '' };
    if (a.switches.has('traceroute')) extra.TraceRoute = route(os, r.ip).hops.map((h) => h ?? '0.0.0.0').join('\n');
    out.push(obj({ ...base, ...extra }, undefined, { list: true }));
    return out;
  },

  'resolve-dnsname'(c) {
    const { os } = netOf(c, 'Resolve-DnsName');
    const a = parseArgs(c.toks, []);
    const name = a.named.name ?? a.pos[0]?.t;
    if (!name) throw new PsError('Resolve-DnsName: manca il nome, es. Resolve-DnsName www.example.com');
    const lan = os.lan;
    const server = a.named.server ?? workingDns(os);
    c.o.events.push({ type: 'command', name: 'ps:resolve-dnsname', args: [name, server ?? ''], ok: !!server });
    if (!lan || !server || (a.named.server && (!lan.dnsUp.includes(server) || reach(os, server) === undefined)))
      throw new PsError(`Resolve-DnsName: ${name} : This operation returned because the timeout period expired`);
    const h = lan.hosts[name.toLowerCase()] ?? lan.hosts[name.toLowerCase().split('.')[0]];
    if (!h) throw new PsError(`Resolve-DnsName: ${name} : DNS name does not exist`);
    return [obj({ Name: name, Type: 'A', TTL: h.internet ? 300 : 1200, Section: 'Answer', IPAddress: h.ip }, ['Name', 'Type', 'TTL', 'Section', 'IPAddress'])];
  },

  'clear-dnsclientcache'(c) {
    const { os } = netOf(c, 'Clear-DnsClientCache');
    if (os.lan) os.lan.staleCache = {};
    return [];
  },

  'get-netipconfiguration'(c) {
    const { os } = netOf(c, 'Get-NetIPConfiguration');
    return os.adapters.map((x) =>
      obj(
        {
          InterfaceAlias: x.name,
          InterfaceDescription: (x as { desc?: string }).desc ?? '',
          NetProfileName: os.lan?.networkName ?? '',
          IPv4Address: x.connected ? (x.ipv4 ?? '') : '',
          IPv4DefaultGateway: x.connected ? (x.gw ?? '') : '',
          DNSServer: x.connected ? x.dns.join(', ') : '',
        },
        undefined,
        { list: true },
      ),
    );
  },

  'get-dnsclientserveraddress'(c) {
    const { os } = netOf(c, 'Get-DnsClientServerAddress');
    return os.adapters.map((x) => obj({ InterfaceAlias: x.name, AddressFamily: 'IPv4', ServerAddresses: `{${x.dns.join(', ')}}` }, ['InterfaceAlias', 'AddressFamily', 'ServerAddresses']));
  },

  'set-dnsclientserveraddress'(c) {
    const { os } = netOf(c, 'Set-DnsClientServerAddress');
    const a = parseArgs(c.toks, ['resetserveraddresses']);
    const x = adapterNamed(os, a.named.interfacealias ?? a.pos[0]?.t, 'Set-DnsClientServerAddress');
    if (a.switches.has('resetserveraddresses')) {
      x.dnsManual = false;
      x.dns = [...(os.lan?.dhcp?.dns ?? (x.gw ? [x.gw] : []))];
    } else {
      const list = (a.named.serveraddresses ?? '').split(',').map((y) => y.trim().replace(/^["'(]|["')]$/g, '')).filter(Boolean);
      if (!list.length || !list.every(isIp)) throw new PsError('Set-DnsClientServerAddress: -ServerAddresses vuole uno o più indirizzi IP, separati da virgole. Per tornare a quelli del DHCP: -ResetServerAddresses');
      x.dnsManual = true;
      x.dns = list;
    }
    c.o.events.push({ type: 'command', name: 'ps:set-dns', args: [x.name, ...x.dns], ok: true });
    return [];
  },

  'get-netconnectionprofile'(c) {
    const { os, ad } = netOf(c, 'Get-NetConnectionProfile');
    if (!ad) return [];
    const net = os.lan;
    const conn = !ad.ipv4 || isApipa(ad.ipv4) ? 'NoTraffic' : reach(os, '1.1.1.1') !== undefined || Object.values(net?.hosts ?? {}).some((h) => h.internet && reach(os, h.ip) !== undefined) ? 'Internet' : 'LocalNetwork';
    return [obj({ Name: net?.networkName ?? 'Rete', InterfaceAlias: ad.name, NetworkCategory: net?.profile ?? 'Private', IPv4Connectivity: conn }, undefined, { list: true })];
  },

  'set-netconnectionprofile'(c) {
    const { os } = netOf(c, 'Set-NetConnectionProfile');
    const a = parseArgs(c.toks, []);
    adapterNamed(os, a.named.interfacealias ?? a.named.name ?? a.pos[0]?.t, 'Set-NetConnectionProfile');
    const cat = (a.named.networkcategory ?? '').toLowerCase();
    if (cat === 'domainauthenticated') throw new PsError('Set-NetConnectionProfile: il profilo Domain non si imposta a mano: lo sceglie Windows quando trova il controller di dominio.');
    if (cat !== 'private' && cat !== 'public') throw new PsError('Set-NetConnectionProfile: -NetworkCategory vuole Private o Public.');
    if (os.lan) os.lan.profile = cat === 'private' ? 'Private' : 'Public';
    c.o.events.push({ type: 'command', name: 'ps:set-profile', args: [cat], ok: true });
    return [];
  },

  'get-netfirewallprofile'(c) {
    const { os } = netOf(c, 'Get-NetFirewallProfile');
    const fw = os.lan?.firewall ?? { Domain: true, Private: true, Public: true };
    const a = parseArgs(c.toks, []);
    const want = (a.named.profile ?? a.named.name ?? a.pos[0]?.t)?.toLowerCase();
    return (['Domain', 'Private', 'Public'] as const)
      .filter((k) => !want || k.toLowerCase() === want)
      .map((k) => obj({ Name: k, Enabled: fw[k], DefaultInboundAction: 'Block', DefaultOutboundAction: 'Allow' }, ['Name', 'Enabled', 'DefaultInboundAction', 'DefaultOutboundAction']));
  },

  'set-netfirewallprofile'(c) {
    const { os } = netOf(c, 'Set-NetFirewallProfile');
    const a = parseArgs(c.toks, []);
    const which = (a.named.profile ?? a.named.name ?? 'Domain,Private,Public').split(',').map((x) => x.trim().toLowerCase());
    const on = /^(\$?true|1)$/i.test(a.named.enabled ?? '');
    if (!os.lan) return [];
    const fw = (os.lan.firewall ??= { Domain: true, Private: true, Public: true });
    for (const k of ['Domain', 'Private', 'Public'] as const) if (which.includes(k.toLowerCase())) fw[k] = on;
    c.o.events.push({ type: 'command', name: 'ps:set-firewall', args: [which.join(','), on ? 'on' : 'off'], ok: true });
    return on ? [] : ['AVVISO: il firewall è spento. Un PC senza firewall accetta connessioni da chiunque sulla rete: riaccendilo appena hai finito la prova.'];
  },

  'get-pnpdevice'(c) {
    needWin(c, 'Get-PnpDevice');
    const os = (c.sh.system as WinSystem).os as FixOs | undefined;
    const a = parseArgs(c.toks, ['PresentOnly']);
    const st = a.named.status?.toLowerCase();
    const cls = a.named.class?.toLowerCase();
    const fn = a.named.friendlyname ?? a.pos[0]?.t;
    const re = fn ? new RegExp('^' + fn.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i') : null;
    const rows = (os?.devices ?? []).map((d, i) =>
      obj(
        { Status: d.problem ? 'Error' : 'OK', Class: d.cls ?? classOf(d.cat), FriendlyName: d.name, InstanceId: d.id ?? `PCI\\VEN_8086&DEV_${(4000 + i * 37).toString(16).toUpperCase()}\\3&11583659&0&${(i * 8).toString(16).toUpperCase().padStart(2, '0')}`, Problem: d.problem ? 'CM_PROB_FAILED_START' : 'CM_PROB_NONE', ProblemDescription: d.problem ?? '', DriverVersion: d.driver?.ver ?? '', DriverDate: d.driver?.date ?? '', DriverProvider: d.driver?.provider ?? '' },
        ['Status', 'Class', 'FriendlyName', 'InstanceId'],
      ),
    );
    const res = rows.filter((r) => (!st || String(r.Status).toLowerCase() === st) && (!cls || String(r.Class).toLowerCase() === cls) && (!re || re.test(String(r.FriendlyName))));
    c.o.events.push({ type: 'command', name: 'ps:pnp', args: [st ?? '', cls ?? '', fn ?? '', String(res.length)], ok: true });
    return res;
  },

  'get-computerrestorepoint'(c) {
    needWin(c, 'Get-ComputerRestorePoint');
    const h = fixOf(c);
    if (h.protection === false && !(h.restore ?? []).length) return [];
    return (h.restore ?? []).map((p) => obj({ CreationTime: p.date, Description: p.desc, SequenceNumber: p.n, EventType: 'BEGIN_SYSTEM_CHANGE', RestorePointType: p.type }, ['CreationTime', 'Description', 'SequenceNumber', 'EventType', 'RestorePointType']));
  },

  'checkpoint-computer'(c) {
    needWin(c, 'Checkpoint-Computer');
    const h = fixOf(c);
    const a = parseArgs(c.toks, []);
    const desc = a.named.description ?? a.pos[0]?.t;
    if (!desc) throw new PsError('Checkpoint-Computer: serve -Description "cosa stai per fare", così domani si capisce a cosa serve il punto.');
    if (h.protection === false) throw new PsError('Checkpoint-Computer: impossibile creare il punto di ripristino perché la Protezione del sistema è disattivata su C:. Attivala con Enable-ComputerRestore -Drive "C:\\".');
    const list = (h.restore ??= []);
    const n = (list.at(-1)?.n ?? 0) + 1;
    list.push({ n, date: 'oggi', desc, type: (a.named.restorepointtype ?? 'MODIFY_SETTINGS').toUpperCase() });
    c.o.events.push({ type: 'command', name: 'ps:checkpoint', args: [desc, String(n)], ok: true });
    return ['Creazione di un punto di ripristino... completata.'];
  },

  'enable-computerrestore'(c) {
    needWin(c, 'Enable-ComputerRestore');
    const a = parseArgs(c.toks, []);
    const d = (a.named.drive ?? a.pos[0]?.t ?? '').toUpperCase();
    if (!/^C:\\?$/.test(d)) throw new PsError('Enable-ComputerRestore: indica il disco di Windows, -Drive "C:\\".');
    fixOf(c).protection = true;
    c.o.events.push({ type: 'command', name: 'ps:enable-restore', args: ['C:'], ok: true });
    return [];
  },

  'restore-computer'(c) {
    needWin(c, 'Restore-Computer');
    const a = parseArgs(c.toks, ['Confirm']);
    const n = Number(a.named.restorepoint ?? a.pos[0]?.t);
    const h = fixOf(c);
    if (!n || !h.restore?.some((p) => p.n === n)) throw new PsError(`Restore-Computer: il punto di ripristino ${n || '?'} non esiste. Guarda i numeri con Get-ComputerRestorePoint (colonna SequenceNumber).`);
    const sink = { lines: [] as { text: string; cls?: string }[], events: [] as ShellEvent[] };
    WINHOOKS.restore?.(c.sh, sink as Out, n);
    c.o.events.push({ type: 'command', name: 'ps:restore', args: [String(n)], ok: true });
    return sink.lines.map((l) => l.text);
  },

  // ------------------------------------------------ manutenzione (capitolo W6)

  'get-hotfix'(c) {
    needWin(c, 'Get-HotFix');
    const os = maintOs(c);
    const sys = c.sh.system as WinSystem;
    const a = parseArgs(c.toks, []);
    const want = (a.named.id ?? a.pos[0]?.t)?.toLowerCase();
    const rows = (os?.hotfixes ?? [])
      .filter((kb) => !want || kb.toLowerCase() === want)
      .map((kb, i, all) => {
        const when = os?.maint?.installed?.[kb] ?? (os?.installed ?? '').split(',')[0];
        const sec = i === all.length - 1 || /security/i.test(kb);
        return obj({ Source: sys.hostname, Description: sec ? 'Security Update' : 'Update', HotFixID: kb, InstalledBy: 'NT AUTHORITY\\SYSTEM', InstalledOn: when }, ['Source', 'Description', 'HotFixID', 'InstalledBy', 'InstalledOn']);
      });
    if (want && !rows.length) throw new PsError(`Get-HotFix: Cannot find the requested hotfix on the '${sys.hostname}' computer. Verify the input and run the command again.`);
    c.o.events.push({ type: 'command', name: 'ps:hotfix', args: [String(rows.length), String(rows.at(-1)?.HotFixID ?? '')], ok: true });
    return rows;
  },

  'restart-computer'(c) {
    needWin(c, 'Restart-Computer');
    const a = parseArgs(c.toks, ['force', 'whatif']);
    if (a.switches.has('whatif')) return [`What if: Performing the operation "Enable the Local shutdown access rights and restart the computer." on target "${c.sh.host}".`];
    const sink: Out = { lines: [], events: [] };
    WINHOOKS.exe.shutdown?.(c.sh, ['/r', '/t', '0'], sink);
    c.o.lines.push(...sink.lines.filter((l) => l.cls === 'info' || l.cls === 'err'));
    c.o.events.push(...sink.events, { type: 'command', name: 'ps:restart-computer', args: [], ok: true });
    return [];
  },

  'get-tpm'(c) {
    needWin(c, 'Get-Tpm');
    const t = maintOs(c)?.maint?.tpm ?? { present: true, ready: true, spec: '2.0', maker: 'INTC' };
    c.o.events.push({ type: 'command', name: 'ps:tpm', args: [String(t.present), String(t.ready)], ok: true });
    return [obj({ TpmPresent: t.present, TpmReady: t.present && t.ready, TpmEnabled: t.present, TpmActivated: t.present, TpmOwned: t.present && t.ready, RestartPending: false, ManufacturerId: t.present ? 1229870147 : 0, ManufacturerIdTxt: t.present ? t.maker : '', ManufacturerVersion: t.present ? '600.18.0.0' : '', ManagedAuthLevel: 'Full', OwnerClearDisabled: false, AutoProvisioning: 'Enabled', LockedOut: false, LockoutHealTime: '10 minutes', LockoutCount: 0, LockoutMax: 31, SelfTest: '' }, undefined, { list: true })];
  },

  'confirm-securebootuefi'(c) {
    needWin(c, 'Confirm-SecureBootUEFI');
    const m = maintOs(c)?.maint;
    if ((m?.firmware ?? 'UEFI') === 'BIOS') {
      c.o.events.push({ type: 'command', name: 'ps:secureboot', args: ['bios'], ok: false });
      throw new PsError('Confirm-SecureBootUEFI : Cmdlet non supportato su questa piattaforma: 0xC0000002. (Il PC si avvia in modalità BIOS legacy, non UEFI: Secure Boot non esiste.)');
    }
    const on = m?.secureBoot ?? true;
    c.o.events.push({ type: 'command', name: 'ps:secureboot', args: [on ? 'true' : 'false'], ok: true });
    return [on ? 'True' : 'False'];
  },

  'get-disk'(c) {
    needWin(c, 'Get-Disk');
    const os = maintOs(c);
    if (!os) return [];
    const rows = disksOfOs(os).map((d) => obj({ Number: d.n, FriendlyName: d.name, HealthStatus: d.health ?? 'Healthy', OperationalStatus: 'Online', Size: `${d.sizeGb} GB`, PartitionStyle: d.style, BusType: d.bus }, ['Number', 'FriendlyName', 'HealthStatus', 'OperationalStatus', 'Size', 'PartitionStyle']));
    c.o.events.push({ type: 'command', name: 'ps:disk', args: rows.map((r) => String(r.PartitionStyle)), ok: true });
    return rows;
  },

  'get-physicaldisk'(c) {
    needWin(c, 'Get-PhysicalDisk');
    const os = maintOs(c);
    if (!os) return [];
    const rows = disksOfOs(os).map((d) => obj({ DeviceId: d.n, FriendlyName: d.name, MediaType: d.media, BusType: d.bus, HealthStatus: d.health ?? 'Healthy', OperationalStatus: 'OK', Size: `${d.sizeGb} GB` }, ['DeviceId', 'FriendlyName', 'MediaType', 'BusType', 'HealthStatus', 'Size']));
    c.o.events.push({ type: 'command', name: 'ps:physicaldisk', args: rows.map((r) => String(r.MediaType)), ok: true });
    return rows;
  },

  'get-volume'(c) {
    needWin(c, 'Get-Volume');
    const os = maintOs(c);
    if (!os) return [];
    const a = parseArgs(c.toks, []);
    const want = (a.named.driveletter ?? a.pos[0]?.t)?.replace(/:$/, '').toUpperCase();
    const g = (n: number) => `${n.toFixed(1)} GB`;
    const rows = volumesOfOs(os)
      .filter((v) => !want || v.letter === want)
      .map((v) => obj({ DriveLetter: v.letter, FriendlyName: v.label, FileSystemType: v.fs, DriveType: v.type, HealthStatus: 'Healthy', OperationalStatus: 'OK', SizeRemaining: g(v.freeGb), Size: g(v.sizeGb) }, ['DriveLetter', 'FriendlyName', 'FileSystemType', 'DriveType', 'HealthStatus', 'SizeRemaining', 'Size']));
    if (want && !rows.length) throw new PsError(`Get-Volume: No MSFT_Volume objects found with property 'DriveLetter' equal to '${want}'.`);
    c.o.events.push({ type: 'command', name: 'ps:volume', args: [want ?? '', String(rows.length)], ok: true });
    return rows;
  },

  'optimize-volume'(c) {
    needWin(c, 'Optimize-Volume');
    const os = maintOs(c);
    const a = parseArgs(c.toks, ['retrim', 'defrag', 'analyze', 'verbose']);
    const L = (a.named.driveletter ?? a.pos[0]?.t ?? '').replace(/:$/, '').toUpperCase();
    if (!os || !L) throw new PsError('Optimize-Volume: indica l\'unità, es. Optimize-Volume -DriveLetter C');
    const v = volumesOfOs(os).find((x) => x.letter === L);
    if (!v) throw new PsError(`Optimize-Volume: No MSFT_Volume objects found with property 'DriveLetter' equal to '${L}'.`);
    const d = disksOfOs(os).find((x) => x.n === v.disk);
    const ssd = d?.media !== 'HDD';
    const m = (os.maint ??= {});
    const frag = (m.frag ??= {});
    const lines: string[] = [];
    const what = a.switches.has('retrim') ? 'retrim' : a.switches.has('defrag') ? 'defrag' : a.switches.has('analyze') ? 'analyze' : ssd ? 'retrim' : 'defrag';
    if (what === 'retrim' && !ssd) {
      c.o.events.push({ type: 'command', name: 'ps:optimize', args: [L, 'retrim-hdd'], ok: false });
      throw new PsError(`Optimize-Volume : The volume optimization operation requested is not supported by the hardware backing the volume. (L'unità ${L}: sta su un disco meccanico: il TRIM serve solo agli SSD. Per un HDD si usa -Defrag.)`);
    }
    lines.push(`VERBOSE: Invoking ${what === 'retrim' ? 'retrim' : what === 'defrag' ? 'defragmentation' : 'analysis'} on ${v.label} (${L}:)...`);
    if (what === 'analyze') {
      lines.push(`VERBOSE: Current fragmentation: ${frag[L] ?? 0}%`);
      lines.push(ssd ? 'VERBOSE: Il volume è su un SSD: la frammentazione non rallenta niente, si fa solo il retrim.' : (frag[L] ?? 0) > 10 ? 'VERBOSE: You should defragment this volume.' : 'VERBOSE: You do not need to defragment this volume.');
    } else if (what === 'retrim') {
      lines.push('VERBOSE: Retrim:  100% complete.');
      lines.push(`VERBOSE: Spazio libero comunicato all'SSD: ${v.freeGb.toFixed(1)} GB. Il disco sa quali blocchi può ripulire in anticipo.`);
    } else {
      lines.push(`VERBOSE: Pre-Optimization Report: frammentazione ${frag[L] ?? 0}%`);
      lines.push('VERBOSE: Defragmentation:  100% complete.');
      lines.push('VERBOSE: Post Defragmentation Report: frammentazione 0%');
      if (ssd) c.o.lines.push({ text: 'Su un SSD la deframmentazione non serve: i blocchi si leggono tutti alla stessa velocità, e ogni scrittura in più consuma il disco. Per gli SSD si usa -ReTrim.', cls: 'info' });
      frag[L] = 0;
    }
    c.o.events.push({ type: 'command', name: 'ps:optimize', args: [L, ssd && what === 'defrag' ? 'defrag-ssd' : what], ok: true });
    return lines;
  },

  'get-printer'(c) {
    const { os } = netOf(c, 'Get-Printer');
    const ports = os.lan?.printerPorts ?? {};
    return (os.lan?.printers ?? []).map((p) => {
      const ip = ports[p.PortName];
      const st = ip === undefined ? 'Normal' : reach(os, ip) !== undefined ? 'Normal' : 'Offline';
      return obj({ Name: p.Name, ComputerName: '', Type: 'Local', DriverName: p.DriverName, PortName: p.PortName, Shared: p.Shared, PrinterStatus: st }, ['Name', 'DriverName', 'PortName', 'Shared', 'PrinterStatus']);
    });
  },

  'get-printerport'(c) {
    const { os } = netOf(c, 'Get-PrinterPort');
    const ports = os.lan?.printerPorts ?? {};
    const fixed = ['PORTPROMPT:', 'FILE:', 'LPT1:', 'COM1:'].map((n) => obj({ Name: n, Description: 'Porta locale', PrinterHostAddress: '' }, ['Name', 'Description', 'PrinterHostAddress']));
    return [...fixed, ...Object.entries(ports).map(([n, ip]) => obj({ Name: n, Description: 'Porta TCP/IP standard', PrinterHostAddress: ip }, ['Name', 'Description', 'PrinterHostAddress']))];
  },

  'add-printerport'(c) {
    const { os } = netOf(c, 'Add-PrinterPort');
    const a = parseArgs(c.toks, []);
    const ip = a.named.printerhostaddress;
    const name = a.named.name ?? (ip ? `IP_${ip}` : '');
    if (!ip || !isIp(ip)) throw new PsError('Add-PrinterPort: serve -PrinterHostAddress con l\'indirizzo IP della stampante, es. -Name IP_192.168.1.60 -PrinterHostAddress 192.168.1.60');
    if (!os.lan) return [];
    const ports = (os.lan.printerPorts ??= {});
    if (ports[name]) throw new PsError(`Add-PrinterPort: la porta ${name} esiste già.`);
    ports[name] = ip;
    c.o.events.push({ type: 'command', name: 'ps:add-printerport', args: [name, ip], ok: true });
    return [];
  },

  'set-printer'(c) {
    const { os } = netOf(c, 'Set-Printer');
    const a = parseArgs(c.toks, []);
    const name = a.named.name ?? a.pos[0]?.t ?? '';
    const p = os.lan?.printers?.find((x) => x.Name.toLowerCase() === name.toLowerCase());
    if (!p) throw new PsError(`Set-Printer: la stampante ${name} non esiste. I nomi con gli spazi vanno tra virgolette.`);
    if (a.named.portname) {
      const fixed = ['portprompt:', 'file:', 'lpt1:', 'com1:'];
      if (!(os.lan!.printerPorts ?? {})[a.named.portname] && !fixed.includes(a.named.portname.toLowerCase())) throw new PsError(`Set-Printer: la porta ${a.named.portname} non esiste. Creala prima con Add-PrinterPort.`);
      p.PortName = a.named.portname;
    }
    c.o.events.push({ type: 'command', name: 'ps:set-printer', args: [p.Name, p.PortName], ok: true });
    return [];
  },

  'disable-localuser'(c) {
    const w = needWin(c, 'Disable-LocalUser');
    const a = parseArgs(c.toks, []);
    const name = a.named.name ?? a.pos[0]?.t ?? '';
    const u = w.users.find((x) => x.Name.toLowerCase() === name.toLowerCase());
    if (!u) throw new PsError(`Disable-LocalUser: User ${name} was not found.`);
    u.Enabled = false;
    c.o.events.push({ type: 'command', name: 'ps:disable-localuser', args: [u.Name], ok: true });
    return [];
  },

  'get-localgroupmember'(c) {
    const w = needWin(c, 'Get-LocalGroupMember');
    const a = parseArgs(c.toks, []);
    const g = a.named.group ?? a.named.name ?? a.pos[0]?.t ?? '';
    const key = Object.keys(w.groups).find((k) => k.toLowerCase() === g.toLowerCase());
    if (!key) throw new PsError(`Get-LocalGroupMember: Group ${g} was not found.`);
    return w.groups[key].map((m) => obj({ ...m }, ['ObjectClass', 'Name', 'PrincipalSource']));
  },

  'get-winevent'(c) {
    const w = needWin(c, 'Get-WinEvent');
    const a = parseArgs(c.toks, []);
    let log = a.named.logname ?? a.pos[0]?.t ?? '';
    let ids: number[] = [];
    let levels: number[] = [];
    let provider = '';
    const fh = a.named.filterhashtable;
    if (fh) {
      const body = fh.replace(/^@\{|\}$/g, '');
      for (const part of body.split(';')) {
        const [k, v] = part.split('=').map((x) => x?.trim());
        if (!k || v === undefined) continue;
        if (/^logname$/i.test(k)) log = v.replace(/['"]/g, '');
        if (/^id$/i.test(k)) ids = v.split(',').map((x) => Number(x.trim()));
        if (/^level$/i.test(k)) levels = v.split(',').map((x) => Number(x.trim()));
        if (/^providername$/i.test(k)) provider = v.replace(/['"]/g, '').toLowerCase();
      }
    }
    if (!log) throw new PsError("Get-WinEvent: indica il registro, es. -LogName Security oppure -FilterHashtable @{LogName='Security'; Id=4625}");
    const lv = (e: { LevelDisplayName: string }) => (/crit/i.test(e.LevelDisplayName) ? 1 : /err/i.test(e.LevelDisplayName) ? 2 : /warn|avviso/i.test(e.LevelDisplayName) ? 3 : 4);
    const remote = a.named.computername;
    const pool = remote ? WINHOOKS.remoteEvents?.(c.sh, remote) : w.events;
    if (!pool) throw new PsError(`Get-WinEvent: The RPC server is unavailable. (${remote} non risponde o non è un computer del dominio)`);
    let ev = pool.filter((e) => e.LogName.toLowerCase() === log.toLowerCase() && (!ids.length || ids.includes(e.Id)) && (!levels.length || levels.includes(lv(e))) && (!provider || (e.ProviderName ?? '').toLowerCase() === provider));
    if (!ev.length) throw new PsError('Get-WinEvent: No events were found that match the specified selection criteria.');
    ev = [...ev].reverse(); // dal più recente, come il vero Get-WinEvent
    const max = Number(a.named.maxevents ?? 0);
    if (max) ev = ev.slice(0, max);
    return ev.map((e) => obj({ ...e, ProviderName: e.ProviderName ?? '' }, ['TimeCreated', 'Id', 'LevelDisplayName', 'Message']));
  },

  'enter-pssession'(c) {
    const a = parseArgs(c.toks, []);
    const name = (a.named.computername ?? a.pos[0]?.t ?? '').toUpperCase();
    if (winData(c.sh)) throw new PsError('Enter-PSSession: sei già in una sessione remota. Esci con Exit-PSSession.');
    const sys = pcFor(c.sh, name);
    if (!sys) throw new PsError(`Enter-PSSession: Connecting to remote server ${name || '?'} failed: WinRM cannot complete the operation. Verify that the specified computer name is valid.`);
    c.sh.connect(sys, sys.users[0]);
    c.o.events.push({ type: 'command', name: 'ps:enter-pssession', args: [name], ok: true });
    return [];
  },

  'exit-pssession'(c) {
    if (!winData(c.sh)) return [];
    const host = c.sh.disconnect();
    c.o.events.push({ type: 'command', name: 'ps:exit-pssession', args: [host ?? ''], ok: true });
    return [];
  },

  'get-command'(c) {
    const a = parseArgs(c.toks, []);
    const verb = a.named.verb;
    const noun = a.named.noun;
    const name = a.named.name ?? a.pos[0]?.t;
    if (name && !/[*?]/.test(name) && ALIAS[name.toLowerCase()])
      return [obj({ CommandType: 'Alias', Name: `${name} -> ${NICE[ALIAS[name.toLowerCase()]]}`, Source: '' }, ['CommandType', 'Name', 'Source'])];
    const list = Object.entries(NICE)
      .filter(([, n]) => {
        const [v, ...rest] = n.split('-');
        return (!verb || wildcard(verb).test(v)) && (!noun || wildcard(noun).test(rest.join('-'))) && (!name || wildcard(name).test(n));
      })
      .sort(([, x], [, y]) => x.localeCompare(y));
    if (name && !/[*?]/.test(name) && !list.length)
      throw new PsError(`Get-Command: The term '${name}' is not recognized as a name of a cmdlet, function, script file, or executable program.`);
    return list.map(([k, n]) => obj({ CommandType: 'Cmdlet', Name: n, Source: sourceOf(k) }, ['CommandType', 'Name', 'Source']));
  },

  'get-help'(c) {
    const a = parseArgs(c.toks, ['examples', 'full', 'detailed', 'online']);
    const n = (a.named.name ?? a.pos[0]?.t ?? '').toLowerCase();
    const k = ALIAS[n] ?? n;
    if (!HELP[k]) {
      if (n) throw new PsError(`Get-Help: Get-Help could not find ${a.pos[0]?.t ?? n} in a help file in this session. Get-Command elenca i cmdlet che esistono.`);
      return ['Get-Help NOME-CMDLET spiega un cmdlet; Get-Help NOME -Examples mostra gli esempi. Get-Command elenca i cmdlet disponibili. La scheda completa è nel Manuale: man pwsh.'];
    }
    const out: string[] = [];
    if (a.switches.has('examples')) {
      const ex = EXAMPLES[k] ?? [];
      out.push('', 'NOME', `    ${NICE[k]}`, '', 'SINTESI', `    ${HELP[k]}`, '');
      if (!ex.length) out.push('    (nessun esempio per questo cmdlet nel deck)');
      ex.forEach(([cmd, what], i) => out.push(`    --------------------- Esempio ${i + 1} ---------------------`, '', `    PS C:\\> ${cmd}`, '', `    ${what}`, ''));
      return out;
    }
    const params = (PARAMS[k] ?? []).map((p) => (SWITCHES.has(p) ? `[-${p}]` : `[-${p} <valore>]`)).join(' ');
    out.push('', 'NOME', `    ${NICE[k]}`, '', 'SINTESI', `    ${HELP[k]}`, '', 'SINTASSI', `    ${NICE[k]}${params ? ' ' + params : ''}`, '');
    if (ALIAS_OF(k).length) out.push('ALIAS', `    ${ALIAS_OF(k).join(', ')}`, '');
    out.push('NOTE', `    Per gli esempi: Get-Help ${NICE[k]} -Examples`, '');
    return out;
  },

  'get-alias'(c) {
    const a = parseArgs(c.toks, []);
    const name = a.named.name ?? a.pos[0]?.t;
    const def = a.named.definition;
    const list = Object.entries(ALIAS).filter(([al, k]) => (!name || wildcard(name).test(al)) && (!def || wildcard(def).test(NICE[k] ?? k)));
    if (name && !list.length) throw new PsError(`Get-Alias: This command cannot find a matching alias because an alias with the name '${name}' does not exist.`);
    return list.sort(([x], [y]) => x.localeCompare(y)).map(([al, k]) => obj({ CommandType: 'Alias', Name: `${al} -> ${NICE[k]}`, Definition: NICE[k] }, ['CommandType', 'Name']));
  },

  'get-member'(c) {
    if (!c.input.length) throw new PsError('Get-Member: You must specify an object for the Get-Member cmdlet. Si usa in fondo a una pipeline: Get-Process | Get-Member');
    const a = parseArgs(c.toks, []);
    const kind = (a.named.membertype ?? '').toLowerCase();
    const res: Item[] = [];
    const seen = new Set<string>();
    for (const it of c.input) {
      const type = typeof it === 'string' ? 'System.String' : ((it as Typed)[TYPE] ?? 'System.Management.Automation.PSCustomObject');
      if (seen.has(type)) continue;
      seen.add(type);
      const rows: PsObj[] = [];
      if (!kind || kind === 'method') for (const [m, d] of METHODS[type] ?? []) rows.push(obj({ Name: m, MemberType: 'Method', Definition: d }, ['Name', 'MemberType', 'Definition']));
      if (!kind || /^(property|properties)$/.test(kind)) {
        const props: [string, Val][] = typeof it === 'string' ? [['Length', it.length]] : Object.entries(it);
        for (const [pn, v] of props) rows.push(obj({ Name: pn, MemberType: 'Property', Definition: `${typeName(v, pn)} ${pn} {get;}` }, ['Name', 'MemberType', 'Definition']));
      }
      rows.sort((x, y) => String(x.MemberType).localeCompare(String(y.MemberType)) || String(x.Name).localeCompare(String(y.Name)));
      res.push('', `   TypeName: ${type}`, ...rows);
    }
    return res;
  },

  'get-computerinfo'(c) {
    const w = needWin(c, 'Get-ComputerInfo');
    const sys = c.sh.system as WinSystem;
    const os = (sys.os ?? {}) as Partial<{ edition: string; version: string; build: string; manufacturer: string; model: string; cpu: string; ramMb: number; ramFreeMb: number; boot: string; uptimeDays: number; domain: string; owner: string; bios: string; arch: string }>;
    void w;
    const a = parseArgs(c.toks, []);
    const info = obj(
      {
        WindowsProductName: os.edition ?? 'Windows',
        WindowsVersion: os.version ?? '',
        OsBuildNumber: (os.build ?? '').split('.')[0],
        OsArchitecture: os.arch ?? '64 bit',
        OsLastBootUpTime: os.boot ?? '',
        OsUptime: `${os.uptimeDays ?? 0}.00:00:00`,
        CsName: sys.hostname,
        CsDomain: os.domain ?? 'WORKGROUP',
        CsManufacturer: os.manufacturer ?? '',
        CsModel: os.model ?? '',
        CsProcessors: os.cpu ?? '',
        CsTotalPhysicalMemory: (os.ramMb ?? 0) * MB,
        OsFreePhysicalMemory: (os.ramFreeMb ?? 0) * 1024,
        BiosSMBIOSBIOSVersion: os.bios ?? '',
        WindowsRegisteredOwner: os.owner ?? '',
      },
      undefined,
      { type: 'Microsoft.PowerShell.Commands.ComputerInfo' },
    );
    const prop = a.named.property ?? a.pos[0]?.t;
    if (prop) {
      const want = prop.split(',').map((x) => wildcard(x.trim()));
      return [obj(Object.fromEntries(Object.entries(info).filter(([k]) => want.some((re) => re.test(k)))), undefined, { type: 'Microsoft.PowerShell.Commands.ComputerInfo' })];
    }
    formatList(c.o, [info]);
    return [];
  },

  'test-path'(c) {
    const a = parseArgs(c.toks, []);
    const p = a.named.path ?? a.pos[0]?.t;
    if (!p) throw new PsError('Test-Path: manca il percorso (-Path).');
    const abs = toAbs(c.sh, p);
    return [show(!!c.sh.fs.get(abs) && !c.sh.blocked(abs))];
  },

  'new-item'(c) {
    const a = parseArgs(c.toks, ['force', 'whatif']);
    const p = a.named.path ?? a.pos[0]?.t;
    const type = (a.named.itemtype ?? a.named.type ?? 'File').toLowerCase();
    if (!p) throw new PsError('New-Item: manca il percorso (-Path).');
    const abs = toAbs(c.sh, a.named.name ? `${p}/${a.named.name}` : p);
    if (c.sh.fs.get(abs) && !a.switches.has('force')) throw new PsError(`New-Item: An item with the specified name ${psPath(c.sh, abs)} already exists.`);
    if (a.switches.has('whatif')) return [`What if: Performing the operation "Create ${type === 'directory' ? 'Directory' : 'File'}" on target "Destination: ${psPath(c.sh, abs)}".`];
    const owner = { owner: c.sh.user, group: c.sh.user };
    if (type === 'directory') c.sh.fs.mkdirp(abs, owner);
    else if (type === 'file') c.sh.fs.writeFile(abs, a.named.value ? a.named.value + '\n' : '', owner);
    else throw new PsError(`New-Item: -ItemType vuole Directory o File (hai scritto ${a.named.itemtype}).`);
    c.o.events.push({ type: 'command', name: 'ps:new-item', args: [abs, type], ok: true });
    return [itemObj(c.sh, abs)];
  },

  'copy-item'(c) {
    return moveCopy(c, 'Copy-Item', false);
  },

  'move-item'(c) {
    return moveCopy(c, 'Move-Item', true);
  },

  'rename-item'(c) {
    const a = parseArgs(c.toks, ['whatif']);
    const p = a.named.path ?? a.pos[0]?.t;
    const nn = a.named.newname ?? a.pos[1]?.t;
    if (!p || !nn) throw new PsError('Rename-Item: servono il percorso e il nome nuovo: Rename-Item VECCHIO -NewName NUOVO');
    const abs = toAbs(c.sh, p);
    const node = c.sh.fs.get(abs);
    if (!node || c.sh.blocked(abs)) throw new PsError(`Rename-Item: Cannot rename because item at '${psPath(c.sh, abs)}' does not exist.`);
    const dst = abs.replace(/\/[^/]*$/, '') + '/' + nn;
    if (a.switches.has('whatif')) return [`What if: Performing the operation "Rename File" on target "Item: ${psPath(c.sh, abs)} Destination: ${psPath(c.sh, dst)}".`];
    const parent = c.sh.fs.get(abs.replace(/\/[^/]*$/, '') || '/');
    if (parent?.type === 'dir') {
      parent.children.delete(abs.split('/').pop()!);
      parent.children.set(nn, node);
    }
    c.o.events.push({ type: 'command', name: 'ps:rename-item', args: [abs, dst], ok: true });
    return [];
  },

  'remove-item'(c) {
    const a = parseArgs(c.toks, ['recurse', 'force', 'whatif', 'confirm']);
    const p = a.named.path ?? a.pos[0]?.t;
    if (!p) throw new PsError('Remove-Item: manca il percorso (-Path).');
    const targets = expandPath(c.sh, p);
    if (!targets.length) throw new PsError(`Remove-Item: Cannot find path '${psPath(c.sh, toAbs(c.sh, p))}' because it does not exist.`);
    const out: Item[] = [];
    for (const abs of targets) {
      const node = c.sh.fs.get(abs)!;
      if (node.locked) throw new PsError(`Remove-Item: Access to the path '${psPath(c.sh, abs)}' is denied.`);
      if (a.switches.has('whatif')) {
        out.push(`What if: Performing the operation "Remove ${node.type === 'dir' ? 'Directory' : 'File'}" on target "${psPath(c.sh, abs)}".`);
        continue;
      }
      if (node.type === 'dir' && node.children.size && !a.switches.has('recurse'))
        throw new PsError(`Remove-Item: The item at ${psPath(c.sh, abs)} has children and the Recurse parameter was not specified. Nel deck: aggiungi -Recurse solo se sei sicuro.`);
      c.sh.fs.removePaths([abs]);
      c.o.events.push({ type: 'command', name: 'ps:remove-item', args: [abs], ok: true });
    }
    return out;
  },

  'start-service'(c) {
    return serviceOp(c, 'Start-Service', 'Running');
  },

  'stop-service'(c) {
    return serviceOp(c, 'Stop-Service', 'Stopped');
  },

  'restart-service'(c) {
    return serviceOp(c, 'Restart-Service', 'Running');
  },

  'set-service'(c) {
    const w = needWin(c, 'Set-Service');
    const a = parseArgs(c.toks, ['whatif']);
    const name = a.named.name ?? a.pos[0]?.t ?? '';
    const s = w.services.find((x) => x.Name.toLowerCase() === name.toLowerCase());
    if (!s) throw new PsError(`Set-Service: Service ${name} was not found on computer '.'.`);
    const st = a.named.startuptype;
    const ok = ['Automatic', 'Manual', 'Disabled', 'AutomaticDelayedStart'];
    const real = ok.find((x) => x.toLowerCase() === (st ?? '').toLowerCase());
    if (!real) throw new PsError(`Set-Service: -StartupType vuole uno di: ${ok.join(', ')}.`);
    if (a.switches.has('whatif')) return [`What if: Performing the operation "Set-Service" on target "${s.DisplayName} (${s.Name})".`];
    s.StartType = real;
    c.o.events.push({ type: 'command', name: 'ps:set-service', args: [s.Name, real], ok: true });
    return [];
  },

  'export-csv'(c) {
    const a = parseArgs(c.toks, ['notypeinformation', 'append', 'force']);
    const p = a.named.path ?? a.pos[0]?.t;
    if (!p) throw new PsError('Export-Csv: manca il percorso del file (-Path).');
    const objs = c.input.filter((x): x is PsObj => typeof x !== 'string');
    if (!objs.length) throw new PsError('Export-Csv: non c\'è niente da esportare: mettilo in fondo a una pipeline, es. Get-Process | Export-Csv processi.csv');
    const cols = Object.keys(objs[0]);
    const q = (v: Val) => `"${show(v).replace(/"/g, '""')}"`;
    const text = [cols.map((k) => `"${k}"`).join(','), ...objs.map((o) => cols.map((k) => q(getProp(o, k))).join(','))].join('\n') + '\n';
    const abs = toAbs(c.sh, p);
    const prev = c.sh.fs.get(abs);
    const body = a.switches.has('append') && prev?.type === 'file' ? prev.content + text.split('\n').slice(1).join('\n') : text;
    c.sh.fs.writeFile(abs, body, { owner: c.sh.user, group: c.sh.user });
    c.o.events.push({ type: 'command', name: 'ps:export-csv', args: [abs, String(objs.length)], ok: true });
    return [];
  },

  'out-file'(c) {
    const a = parseArgs(c.toks, ['append', 'force']);
    const p = a.named.filepath ?? a.named.path ?? a.pos[0]?.t;
    if (!p) throw new PsError('Out-File: manca il percorso del file (-FilePath).');
    const sink: Out = { lines: [], events: [] };
    render(sink, c.input);
    const text = sink.lines.map((l) => l.text).join('\n') + '\n';
    const abs = toAbs(c.sh, p);
    const prev = c.sh.fs.get(abs);
    c.sh.fs.writeFile(abs, a.switches.has('append') && prev?.type === 'file' ? prev.content + text : text, { owner: c.sh.user, group: c.sh.user });
    c.o.events.push({ type: 'command', name: 'ps:out-file', args: [abs], ok: true });
    return [];
  },
};

const MB = 1024 * 1024;

const LONG = new Set(['WS', 'Length', 'CsTotalPhysicalMemory', 'OsFreePhysicalMemory']);
const typeName = (v: Val, name = '') => (typeof v === 'number' ? (LONG.has(name) ? 'long' : Number.isInteger(v) ? 'int' : 'double') : typeof v === 'boolean' ? 'bool' : 'string');

/** Alcuni metodi per tipo, come li mostra Get-Member: servono a far vedere che un oggetto "sa fare" cose. */
const METHODS: Record<string, [string, string][]> = {
  'System.Diagnostics.Process': [
    ['Kill', 'void Kill()'],
    ['Refresh', 'void Refresh()'],
    ['WaitForExit', 'bool WaitForExit(int milliseconds)'],
  ],
  'System.ServiceProcess.ServiceController': [
    ['Start', 'void Start()'],
    ['Stop', 'void Stop()'],
    ['Refresh', 'void Refresh()'],
  ],
  'System.IO.FileInfo': [
    ['CopyTo', 'System.IO.FileInfo CopyTo(string destFileName)'],
    ['Delete', 'void Delete()'],
    ['MoveTo', 'void MoveTo(string destFileName)'],
  ],
  'System.IO.DirectoryInfo': [
    ['CreateSubdirectory', 'System.IO.DirectoryInfo CreateSubdirectory(string path)'],
    ['Delete', 'void Delete()'],
    ['GetFiles', 'System.IO.FileInfo[] GetFiles()'],
  ],
  'System.String': [
    ['Contains', 'bool Contains(string value)'],
    ['Replace', 'string Replace(string oldValue, string newValue)'],
    ['Split', 'string[] Split(char separator)'],
    ['ToUpper', 'string ToUpper()'],
  ],
};

/** Il modulo da cui arriva un cmdlet, come lo mostra Get-Command nella colonna Source. */
function sourceOf(k: string): string {
  if (EXTRA_SOURCE[k]) return EXTRA_SOURCE[k];
  if (/localuser|localgroup/.test(k)) return 'Microsoft.PowerShell.LocalAccounts';
  if (/smbshare/.test(k)) return 'SmbShare';
  if (/dns/.test(k)) return 'DnsClient';
  if (/firewall/.test(k)) return 'NetSecurity';
  if (/printer/.test(k)) return 'PrintManagement';
  if (/pnpdevice/.test(k)) return 'PnpDevice';
  if (/tpm/.test(k)) return 'TrustedPlatformModule';
  if (/securebootuefi/.test(k)) return 'SecureBoot';
  if (/(disk|volume)/.test(k)) return 'Storage';
  if (/netconnectionprofile/.test(k)) return 'NetConnection';
  if (/^(test-netconnection|get-netipconfiguration)$/.test(k)) return 'NetTCPIP';
  if (k === 'get-acl') return 'Microsoft.PowerShell.Security';
  if (/scheduledtask/.test(k)) return 'ScheduledTasks';
  if (/nettcp/.test(k)) return 'NetTCPIP';
  if (/winevent/.test(k)) return 'Microsoft.PowerShell.Diagnostics';
  if (/^(get-command|get-help|where-object|enter-pssession|exit-pssession)$/.test(k)) return 'Microsoft.PowerShell.Core';
  if (/-object$|^(select-string|format-|write-output|get-member|get-alias|export-csv|get-filehash)/.test(k) || k === 'format-list' || k === 'format-table') return 'Microsoft.PowerShell.Utility';
  return 'Microsoft.PowerShell.Management';
}

/** L'oggetto che Get-ChildItem mostrerebbe per un percorso. */
function itemObj(sh: Shell, abs: string): PsObj {
  const n = sh.fs.get(abs)!;
  const isDir = n.type === 'dir';
  const dir = abs.replace(/\/[^/]*$/, '') || '/';
  return obj(
    { Mode: isDir ? 'd----' : '-a---', LastWriteTime: '13/11/2045 09:01', Length: isDir ? null : sh.fs.size(n), Name: abs.split('/').pop()!, FullName: psPath(sh, abs), Directory: psPath(sh, dir), Extension: isDir ? '' : (/\.[^.]+$/.exec(abs)?.[0] ?? '') },
    ['Mode', 'LastWriteTime', 'Length', 'Name'],
    { type: isDir ? 'System.IO.DirectoryInfo' : 'System.IO.FileInfo' },
  );
}

/** Un percorso con i caratteri jolly nell'ultima parte (es. Downloads\*.tmp) diventa la lista dei percorsi veri. */
function expandPath(sh: Shell, p: string): string[] {
  const abs = toAbs(sh, p);
  const last = abs.split('/').pop() ?? '';
  if (!/[*?]/.test(last)) return sh.fs.get(abs) && !sh.blocked(abs) ? [abs] : [];
  const dir = abs.replace(/\/[^/]*$/, '') || '/';
  const node = sh.fs.get(dir);
  if (!node || node.type !== 'dir') return [];
  const re = wildcard(last);
  return [...node.children.keys()].filter((n) => re.test(n)).sort().map((n) => `${dir === '/' ? '' : dir}/${n}`);
}

function moveCopy(c: Ctx, cmd: string, move: boolean): Item[] {
  const a = parseArgs(c.toks, ['recurse', 'force', 'whatif']);
  const p = a.named.path ?? a.pos[0]?.t ?? (c.input[0] && typeof c.input[0] !== 'string' ? String(getProp(c.input[0], 'FullName')) : '');
  const d = a.named.destination ?? (a.named.path ? a.pos[0]?.t : a.pos[1]?.t);
  if (!p || !d) throw new PsError(`${cmd}: servono l'origine e la destinazione: ${cmd} ORIGINE -Destination CARTELLA`);
  const sources = c.input.length && !a.named.path && !a.pos.length ? c.input.map((x) => toAbs(c.sh, String(getProp(x as PsObj, 'FullName')))) : expandPath(c.sh, p);
  if (!sources.length) throw new PsError(`${cmd}: Cannot find path '${psPath(c.sh, toAbs(c.sh, p))}' because it does not exist.`);
  const dstAbs = toAbs(c.sh, d);
  const out: Item[] = [];
  for (const src of sources) {
    const node = c.sh.fs.get(src)!;
    const target = c.sh.fs.get(dstAbs)?.type === 'dir' ? `${dstAbs === '/' ? '' : dstAbs}/${src.split('/').pop()}` : dstAbs;
    if (a.switches.has('whatif')) {
      out.push(`What if: Performing the operation "${move ? 'Move' : 'Copy'} ${node.type === 'dir' ? 'Directory' : 'File'}" on target "Item: ${psPath(c.sh, src)} Destination: ${psPath(c.sh, target)}".`);
      continue;
    }
    if (node.locked) throw new PsError(`${cmd}: Access to the path '${psPath(c.sh, src)}' is denied.`);
    if (node.type === 'dir') {
      if (!move && !a.switches.has('recurse')) {
        c.sh.fs.mkdirp(target, { owner: c.sh.user, group: c.sh.user });
        continue;
      }
      copyTree(c.sh, src, target);
    } else c.sh.fs.writeFile(target, node.content, { owner: c.sh.user, group: c.sh.user });
    if (move) c.sh.fs.removePaths([src]);
    c.o.events.push({ type: 'command', name: move ? 'ps:move-item' : 'ps:copy-item', args: [src, target], ok: true });
  }
  return out;
}

function copyTree(sh: Shell, src: string, dst: string): void {
  const n = sh.fs.get(src);
  if (!n) return;
  if (n.type === 'file') {
    sh.fs.writeFile(dst, n.content, { owner: sh.user, group: sh.user });
    return;
  }
  sh.fs.mkdirp(dst, { owner: sh.user, group: sh.user });
  for (const k of n.children.keys()) copyTree(sh, `${src}/${k}`, `${dst}/${k}`);
}

function serviceOp(c: Ctx, cmd: string, to: 'Running' | 'Stopped'): Item[] {
  const w = needWin(c, cmd);
  const a = parseArgs(c.toks, ['force', 'whatif', 'passthru']);
  const names = (a.named.name ?? a.pos[0]?.t ?? (c.input[0] && typeof c.input[0] !== 'string' ? String(getProp(c.input[0], 'Name')) : '')).split(',').map((x) => x.trim()).filter(Boolean);
  if (!names.length) throw new PsError(`${cmd}: indica il servizio, es. ${cmd} -Name Spooler`);
  const out: Item[] = [];
  for (const name of names) {
    const s = w.services.find((x) => x.Name.toLowerCase() === name.toLowerCase() || x.DisplayName.toLowerCase() === name.toLowerCase());
    if (!s) throw new PsError(`${cmd}: Cannot find any service with service name '${name}'.`);
    if (a.switches.has('whatif')) {
      out.push(`What if: Performing the operation "${cmd}" on target "${s.DisplayName} (${s.Name})".`);
      continue;
    }
    if (to === 'Running' && s.StartType === 'Disabled') throw new PsError(`${cmd}: Service '${s.DisplayName} (${s.Name})' cannot be started due to the following error: Cannot start service ${s.Name} on computer '.'. Il servizio è disabilitato: prima Set-Service -StartupType.`);
    if (cmd === 'Stop-Service' && CRITICAL_SVC.includes(s.Name.toLowerCase())) throw new PsError(`${cmd}: Service '${s.DisplayName} (${s.Name})' cannot be stopped due to the following error: Access is denied.`);
    s.Status = to;
    c.o.events.push({ type: 'command', name: `ps:${cmd.toLowerCase()}`, args: [s.Name], ok: true });
    if (a.switches.has('passthru')) out.push(obj({ ...s }, ['Status', 'Name', 'DisplayName'], { type: 'System.ServiceProcess.ServiceController' }));
  }
  return out;
}

const CRITICAL_SVC = ['eventlog', 'windefend', 'rpcss'];

/** La rete del PC Windows a cui sei collegato. */
// ---------------------------------------------------------------- dispositivi e ripristino (capitolo W5)

type FixOs = { devices?: WinDevice[]; health?: WinHealth };
const maintOs = (c: Ctx) => ((c.sh.system as WinSystem).os as WinOs | undefined) ?? null;
function fixOf(c: Ctx): WinHealth {
  const os = (c.sh.system as WinSystem).os as FixOs | undefined;
  if (!os) return {};
  return (os.health ??= {});
}
const CLASS_OF: Record<string, string> = { 'Schede video': 'Display', 'Schede di rete': 'Net', 'Unità disco': 'DiskDrive', 'Bluetooth': 'Bluetooth', 'Dispositivi audio': 'MEDIA', 'Stampanti': 'Printer', 'Tastiere': 'Keyboard', 'Mouse e altri dispositivi di puntamento': 'Mouse', 'Fotocamere': 'Camera', 'Controller USB': 'USB' };
const classOf = (cat: string) => CLASS_OF[cat] ?? 'System';

function netOf(c: Ctx, cmd: string): { os: NetOs; ad: NetAdapter | undefined } {
  needWin(c, cmd);
  const os = (c.sh.system as WinSystem).os as NetOs | undefined;
  if (!os?.adapters) throw new PsError(`${cmd}: questo PC non ha schede di rete.`);
  return { os, ad: activeAdapter(os) ?? os.adapters.find((x) => x.connected) };
}

function adapterNamed(os: NetOs, name: string | undefined, cmd: string): NetAdapter {
  const x = name ? os.adapters.find((y) => y.name.toLowerCase() === name.replace(/^["']|["']$/g, '').toLowerCase()) : undefined;
  if (!x) throw new PsError(`${cmd}: scheda di rete "${name ?? ''}" non trovata. Usa -InterfaceAlias con il nome che mostra Get-NetIPConfiguration (es. Ethernet).`);
  return x;
}

function groupChange(c: Ctx, cmd: string, add: boolean): Item[] {
  const w = needWin(c, cmd);
  const sys = c.sh.system as WinSystem;
  const a = parseArgs(c.toks, ['whatif']);
  const g = a.named.group ?? a.named.name ?? a.pos[0]?.t ?? '';
  const key = Object.keys(w.groups).find((k) => k.toLowerCase() === g.toLowerCase());
  if (!key) throw new PsError(`${cmd}: Group ${g} was not found.`);
  const members = (a.named.member ?? a.pos[1]?.t ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  if (!members.length) throw new PsError(`${cmd}: manca -Member, es. ${cmd} -Group ${key} -Member nome`);
  const out: Item[] = [];
  for (const m of members) {
    const who = resolveWho(sys, m);
    if (!who) throw new PsError(`${cmd}: Principal ${m} was not found.`);
    const i = w.groups[key].findIndex((x) => x.Name.toLowerCase() === who.toLowerCase());
    if (a.switches.has('whatif')) {
      out.push(`What if: Performing the operation "${add ? 'Add member' : 'Remove member'}" on target "${who}" (gruppo ${key}).`);
      continue;
    }
    if (add) {
      if (i >= 0) throw new PsError(`${cmd}: ${who} is already a member of group ${key}.`);
      const isUser = w.users.some((u) => u.Name.toLowerCase() === shortWho(who).toLowerCase());
      w.groups[key].push({ ObjectClass: isUser ? 'User' : 'Group', Name: who, PrincipalSource: 'Local' });
    } else {
      if (i < 0) throw new PsError(`${cmd}: ${who} was not found in group ${key}.`);
      w.groups[key].splice(i, 1);
    }
  }
  return out;
}

function shareOf(c: Ctx, cmd: string): WinShare {
  needWin(c, cmd);
  const a = parseArgs(c.toks, ['force']);
  const name = a.named.name ?? a.pos[0]?.t ?? '';
  const x = sharesOf(c.sh.system as WinSystem).find((y) => y.Name.toLowerCase() === name.toLowerCase());
  if (!x) throw new PsError(`${cmd}: No MSFT_SMBShare objects found with property 'Name' equal to '${name}'.`);
  return x;
}

const shareRows = (x: WinShare): Item[] =>
  x.access.map((ac) =>
    obj({ Name: x.Name, ScopeName: '*', AccountName: ac.who, AccessControlType: 'Allow', AccessRight: ac.right }, ['Name', 'ScopeName', 'AccountName', 'AccessControlType', 'AccessRight']),
  );

const NICE: Record<string, string> = Object.fromEntries(
  Object.keys(CMDLETS).map((k) => [
    k,
    k
      .split('-')
      .map((p) => p.replace(/^./, (x) => x.toUpperCase()))
      .join('-')
      .replace('Childitem', 'ChildItem')
      .replace('Filehash', 'FileHash')
      .replace('Scheduledtask', 'ScheduledTask')
      .replace('Nettcpconnection', 'NetTCPConnection')
      .replace('Localuser', 'LocalUser')
      .replace('Localgroupmember', 'LocalGroupMember')
      .replace('Localgroup', 'LocalGroup')
      .replace('Smbshareaccess', 'SmbShareAccess')
      .replace('Smbshare', 'SmbShare')
      .replace('Winevent', 'WinEvent')
      .replace('Netconnectionprofile', 'NetConnectionProfile')
      .replace('Netconnection', 'NetConnection')
      .replace('Dnsname', 'DnsName')
      .replace('Dnsclientcache', 'DnsClientCache')
      .replace('Dnsclientserveraddress', 'DnsClientServerAddress')
      .replace('Netipconfiguration', 'NetIPConfiguration')
      .replace('Netfirewallprofile', 'NetFirewallProfile')
      .replace('Printerport', 'PrinterPort')
      .replace('Pssession', 'PSSession')
      .replace('Computerinfo', 'ComputerInfo')
      .replace('Pnpdevice', 'PnpDevice')
      .replace('Computerrestorepoint', 'ComputerRestorePoint')
      .replace('Computerrestore', 'ComputerRestore')
      .replace('Hotfix', 'HotFix')
      .replace('Securebootuefi', 'SecureBootUEFI')
      .replace('Physicaldisk', 'PhysicalDisk')
      .replace('-Item', '-Item')
      .replace('Test-Path', 'Test-Path'),
  ]),
);

const HELP: Record<string, string> = {
  'get-childitem': 'elenca file e cartelle (alias ls, dir, gci). -Recurse, -Filter *.txt, -Force per i nascosti.',
  'get-content': 'legge un file riga per riga (alias cat, gc). -Tail N, -TotalCount N.',
  'select-string': 'cerca un testo o un\'espressione regolare (alias sls): il grep di PowerShell.',
  'where-object': 'filtra gli oggetti: Where-Object { $_.Proprietà -eq valore } (alias ?, where).',
  'select-object': 'sceglie proprietà o elementi: -Property A,B, -First N, -ExpandProperty A (alias select).',
  'sort-object': 'ordina per una proprietà; -Descending dal più grande (alias sort).',
  'group-object': 'raggruppa e conta per una proprietà (alias group).',
  'measure-object': 'conta (Count), e con -Property X -Sum/-Average/-Maximum fa i calcoli (alias measure).',
  'format-list': 'mostra ogni oggetto come elenco "Nome : valore"; Format-List * mostra tutto (alias fl).',
  'get-process': 'i processi in esecuzione, con Id, CPU, memoria, percorso (alias ps, gps).',
  'get-service': 'i servizi di Windows e il loro stato (alias gsv).',
  'get-scheduledtask': 'le attività pianificate di Windows: uno dei posti preferiti per la persistenza.',
  'get-nettcpconnection': 'le connessioni di rete TCP, con il processo che le possiede: il netstat di PowerShell.',
  'get-localuser': 'gli account locali del PC.',
  'get-localgroupmember': 'i membri di un gruppo locale, es. -Group Administrators.',
  'get-winevent': 'legge il Registro eventi: -FilterHashtable @{LogName=\'Security\'; Id=4625}.',
  'get-filehash': 'calcola l\'impronta SHA256 di un file.',
  'enter-pssession': 'apre una sessione PowerShell su un altro computer (WinRM).',
  'exit-pssession': 'chiude la sessione remota.',
  'stop-process': 'termina un processo: Stop-Process -Id N.',
  'disable-scheduledtask': 'disattiva un\'attività pianificata senza cancellarla (le prove restano).',
  'disable-localuser': 'disattiva un account locale.',
  'format-table': 'mostra gli oggetti come tabella, con le colonne che scegli (alias ft).',
  'write-output': 'scrive un testo o un valore nella pipeline (alias echo, write).',
  'get-location': 'la cartella in cui sei (alias pwd, gl).',
  'set-location': 'entra in una cartella (alias cd, sl).',
  'clear-host': 'pulisce lo schermo (alias cls, clear).',
  'get-command': 'elenca i cmdlet: -Verb Get, -Noun Service, oppure un nome con * (alias gcm).',
  'get-help': 'spiega un cmdlet: sintassi e parametri; -Examples mostra gli esempi (alias help, man).',
  'get-alias': 'gli alias, cioè i nomi corti: Get-Alias dir mostra che dir è Get-ChildItem (alias gal).',
  'get-member': 'le proprietà e i metodi degli oggetti che arrivano dalla pipeline (alias gm).',
  'get-computerinfo': 'la scheda del PC: edizione, build, modello, memoria, ultimo avvio. -Property per sceglierne alcune.',
  'test-path': 'True se il percorso esiste, False se no.',
  'new-item': 'crea un file o una cartella: -ItemType Directory per le cartelle (alias ni, md, mkdir).',
  'copy-item': 'copia file e cartelle (-Recurse per le cartelle piene). -WhatIf mostra cosa farebbe (alias copy, cp, cpi).',
  'move-item': 'sposta file e cartelle. -WhatIf mostra cosa farebbe (alias move, mv, mi).',
  'rename-item': 'rinomina un file o una cartella: Rename-Item VECCHIO -NewName NUOVO (alias ren, rni).',
  'remove-item': 'cancella file e cartelle, SENZA passare dal Cestino. -WhatIf prima, sempre (alias del, rm, ri).',
  'start-service': 'avvia un servizio fermo (alias sasv).',
  'stop-service': 'ferma un servizio (alias spsv).',
  'restart-service': 'ferma e riavvia un servizio: la cura classica della coda di stampa bloccata.',
  'set-service': 'cambia come parte un servizio: -StartupType Automatic, Manual o Disabled.',
  'export-csv': 'salva gli oggetti in un file CSV, che si apre con Excel (alias epcsv).',
  'out-file': 'salva in un file quello che vedresti a schermo.',
  'test-connection': 'il ping di PowerShell; con -Quiet risponde solo True o False.',
  'test-netconnection': 'prova un computer: ping, e con -Port se una porta TCP risponde (alias tnc).',
  'resolve-dnsname': 'chiede al DNS l\'indirizzo di un nome; -Server per usare un DNS preciso.',
  'clear-dnsclientcache': 'svuota la cache DNS del PC (come ipconfig /flushdns).',
  'get-netipconfiguration': 'la configurazione IP delle schede: indirizzo, gateway, DNS.',
  'get-dnsclientserveraddress': 'i server DNS che usa ogni scheda di rete.',
  'set-dnsclientserveraddress': 'cambia i server DNS di una scheda; -ResetServerAddresses torna a quelli del DHCP.',
  'get-netconnectionprofile': 'il profilo della rete: Public, Private o Domain.',
  'set-netconnectionprofile': 'cambia il profilo della rete tra Public e Private.',
  'get-netfirewallprofile': 'i tre profili del firewall e se sono attivi.',
  'set-netfirewallprofile': 'accende o spegne il firewall per un profilo (spegnerlo non è mai la soluzione).',
  'get-printer': 'le stampanti installate, con la porta e lo stato.',
  'get-pnpdevice': 'i dispositivi del PC come in Gestione dispositivi: -Status Error mostra solo quelli con il triangolo giallo.',
  'get-computerrestorepoint': 'i punti di ripristino del sistema, con il numero (SequenceNumber) e la descrizione.',
  'checkpoint-computer': 'crea un punto di ripristino prima di una modifica rischiosa: -Description "cosa stai per fare".',
  'enable-computerrestore': 'attiva la Protezione del sistema (i punti di ripristino) su un disco: -Drive "C:\\".',
  'restore-computer': 'riporta Windows a un punto di ripristino: programmi, driver e impostazioni tornano indietro, i documenti no.',
  'get-hotfix': 'gli aggiornamenti di Windows installati, con il numero KB e la data: l\'ultima riga è il più recente.',
  'restart-computer': 'riavvia il PC (come shutdown /r /t 0): gli aggiornamenti in attesa finiscono di installarsi.',
  'get-tpm': 'il chip TPM: c\'è (TpmPresent), è pronto (TpmReady). Serve a Windows 11 e a BitLocker.',
  'confirm-securebootuefi': 'True se Secure Boot è attivo, False se è spento; errore se il PC si avvia in modalità BIOS legacy.',
  'get-disk': 'i dischi del PC con lo stile delle partizioni: MBR (vecchio) o GPT (quello che vuole UEFI).',
  'get-physicaldisk': 'i dischi fisici con il tipo: SSD o HDD (MediaType) e il collegamento (BusType).',
  'get-volume': 'le unità con la lettera, il file system, lo spazio libero (SizeRemaining) e il totale (Size).',
  'optimize-volume': 'ottimizza un\'unità: -ReTrim per gli SSD, -Defrag per gli HDD, -Analyze per misurare la frammentazione.',
  'get-printerport': 'le porte delle stampanti, con l\'indirizzo IP.',
  'add-printerport': 'crea una porta TCP/IP verso l\'indirizzo di una stampante.',
  'set-printer': 'cambia le impostazioni di una stampante, per esempio la porta.',
  'enable-localuser': 'riattiva un account locale disattivato.',
  'new-localuser': 'crea un account locale; la password la chiede la console, senza mostrarla.',
  'remove-localuser': 'cancella un account locale (meglio disattivarlo prima, e cancellarlo dopo).',
  'get-localgroup': 'i gruppi locali del PC.',
  'add-localgroupmember': 'aggiunge un utente a un gruppo: -Group Administrators -Member nome.',
  'remove-localgroupmember': 'toglie un utente da un gruppo: -Group Administrators -Member nome.',
  'get-acl': 'i permessi NTFS di un file o una cartella: proprietario e chi può fare cosa.',
  'get-smbshare': 'le cartelle condivise in rete del PC, comprese quelle nascoste con il $.',
  'get-smbshareaccess': 'chi può entrare in una condivisione e con che diritto (Full, Change, Read).',
  'grant-smbshareaccess': 'dà un diritto su una condivisione: -AccountName Segreteria -AccessRight Change.',
  'revoke-smbshareaccess': 'toglie i diritti di qualcuno su una condivisione.',
};

/** Esempi di Get-Help -Examples. */
const EXAMPLES: Record<string, [string, string][]> = {
  'get-pnpdevice': [['Get-PnpDevice -Status Error', 'Solo i dispositivi con un problema, come il triangolo giallo di Gestione dispositivi.']],
  'get-hotfix': [['Get-HotFix | Select-Object -Last 3', 'Gli ultimi tre aggiornamenti installati.']],
  'get-volume': [['Get-Volume -DriveLetter C', 'Solo il disco di Windows: quanto spazio resta.']],
  'optimize-volume': [['Optimize-Volume -DriveLetter C -ReTrim -Verbose', 'Il retrim di un SSD, con il resoconto.']],
  'get-computerrestorepoint': [['Get-ComputerRestorePoint', 'I punti di ripristino, dal più vecchio: il numero serve a Restore-Computer.']],
  'checkpoint-computer': [['Checkpoint-Computer -Description "Prima del driver nuovo"', 'Un punto di ripristino prima di una modifica rischiosa.']],
  'restore-computer': [['Restore-Computer -RestorePoint 12', 'Torna al punto 12. Windows si riavvia.']],
  'get-localgroupmember': [['Get-LocalGroupMember -Group Administrators', 'Chi ha i poteri di amministratore sul PC.']],
  'remove-localgroupmember': [['Remove-LocalGroupMember -Group Administrators -Member mario', 'mario non è più amministratore.']],
  'get-acl': [['Get-Acl C:\Dati\Clienti | Format-List', 'Proprietario e permessi della cartella, uno per riga.']],
  'get-smbshareaccess': [['Get-SmbShareAccess -Name Scansioni', 'Chi entra nella condivisione Scansioni, e con che diritto.']],
  'grant-smbshareaccess': [['Grant-SmbShareAccess -Name Scansioni -AccountName Segreteria -AccessRight Change -Force', 'La segreteria può leggere e scrivere nella condivisione.']],
  'revoke-smbshareaccess': [['Revoke-SmbShareAccess -Name Scansioni -AccountName Everyone -Force', "Toglie l'accesso a tutti."]],
  'get-command': [
    ['Get-Command -Noun Service', 'Tutti i cmdlet che lavorano sui servizi.'],
    ['Get-Command -Verb Stop', 'Tutti i cmdlet che fermano qualcosa.'],
    ['Get-Command *process*', 'Tutti i cmdlet con "process" nel nome.'],
  ],
  'get-help': [['Get-Help Get-Service -Examples', 'Gli esempi di Get-Service.']],
  'get-alias': [
    ['Get-Alias dir', 'Che cmdlet c\'è dietro "dir".'],
    ['Get-Alias -Definition Get-ChildItem', 'Tutti i nomi corti di Get-ChildItem.'],
  ],
  'get-member': [
    ['Get-Process | Get-Member', 'Proprietà e metodi di un processo.'],
    ['Get-Service | Get-Member -MemberType Property', 'Solo le proprietà di un servizio.'],
  ],
  'get-process': [
    ['Get-Process -Name chrome', 'Solo i processi che si chiamano chrome.'],
    ['Get-Process | Sort-Object CPU -Descending | Select-Object -First 5', 'I cinque processi che hanno usato più CPU.'],
    ['Get-Process | Where-Object { $_.WS -gt 500MB }', 'I processi che occupano più di 500 MB di memoria.'],
  ],
  'get-service': [
    ['Get-Service -Name Spooler', 'Lo stato della coda di stampa.'],
    ['Get-Service | Where-Object Status -eq Stopped', 'I servizi fermi.'],
  ],
  'get-childitem': [
    ['Get-ChildItem -Path C:\\Users\\marta\\Documents', 'Il contenuto dei Documenti di marta.'],
    ['Get-ChildItem -Recurse -Filter *.pdf', 'Tutti i PDF, anche nelle sottocartelle.'],
    ['Get-ChildItem Downloads | Measure-Object -Property Length -Sum', 'Quanti byte occupano i Download.'],
  ],
  'new-item': [
    ['New-Item -ItemType Directory -Path Archivio', 'Crea la cartella Archivio.'],
    ['New-Item -ItemType File -Path note.txt -Value "ciao"', 'Crea un file di testo con una riga.'],
  ],
  'copy-item': [
    ['Copy-Item fattura.pdf -Destination D:\\Backup', 'Copia un file in un\'altra cartella.'],
    ['Copy-Item Documents -Destination D:\\Backup -Recurse', 'Copia una cartella con tutto quello che contiene.'],
  ],
  'move-item': [['Move-Item Downloads\\*.pdf -Destination Documents\\PDF', 'Sposta tutti i PDF dei Download.']],
  'remove-item': [
    ['Remove-Item Downloads\\*.tmp -WhatIf', 'Mostra cosa cancellerebbe, senza cancellare.'],
    ['Remove-Item Downloads\\*.tmp', 'Cancella i file .tmp. Non passano dal Cestino.'],
  ],
  'restart-service': [['Restart-Service -Name Spooler', 'Riavvia la coda di stampa.']],
  'set-service': [['Set-Service -Name Spooler -StartupType Automatic', 'La coda di stampa parte da sola all\'accensione.']],
  'export-csv': [['Get-Process | Select-Object Name,Id,CPU | Export-Csv processi.csv', 'Un file CSV da allegare al ticket o aprire in Excel.']],
  'get-computerinfo': [['Get-ComputerInfo -Property WindowsProductName,OsBuildNumber,CsTotalPhysicalMemory', 'Solo edizione, build e memoria.']],
  'where-object': [['Get-Service | Where-Object { $_.Status -eq \'Stopped\' -and $_.StartType -eq \'Automatic\' }', 'I servizi che dovrebbero partire da soli ma sono fermi.']],
};

/** Gli alias di un cmdlet, per Get-Help. */
const ALIAS_OF = (k: string) => Object.entries(ALIAS).filter(([, v]) => v === k).map(([a]) => a);

/** I parametri che non vogliono un valore (per la sintassi di Get-Help). */
const SWITCHES = new Set(['Recurse', 'Force', 'File', 'Directory', 'SimpleMatch', 'CaseSensitive', 'NotMatch', 'Unique', 'Descending', 'NoElement', 'Sum', 'Average', 'Maximum', 'Minimum', 'Line', 'AutoSize', 'WhatIf', 'Examples', 'Append', 'PassThru', 'NoTypeInformation', 'Quiet', 'TraceRoute', 'ResetServerAddresses', 'PresentOnly', 'Confirm', 'ReTrim', 'Defrag', 'Analyze', 'Verbose']);

const ALIAS: Record<string, string> = {
  ls: 'get-childitem',
  dir: 'get-childitem',
  gci: 'get-childitem',
  cat: 'get-content',
  gc: 'get-content',
  type: 'get-content',
  sls: 'select-string',
  '?': 'where-object',
  where: 'where-object',
  select: 'select-object',
  sort: 'sort-object',
  group: 'group-object',
  measure: 'measure-object',
  fl: 'format-list',
  ft: 'format-table',
  echo: 'write-output',
  write: 'write-output',
  pwd: 'get-location',
  gl: 'get-location',
  cd: 'set-location',
  sl: 'set-location',
  cls: 'clear-host',
  clear: 'clear-host',
  ps: 'get-process',
  gps: 'get-process',
  gsv: 'get-service',
  kill: 'stop-process',
  help: 'get-help',
  man: 'get-help',
  gcm: 'get-command',
  etsn: 'enter-pssession',
  exsn: 'exit-pssession',
  gal: 'get-alias',
  gm: 'get-member',
  tnc: 'test-netconnection',
  ni: 'new-item',
  md: 'new-item',
  mkdir: 'new-item',
  copy: 'copy-item',
  cp: 'copy-item',
  cpi: 'copy-item',
  move: 'move-item',
  mv: 'move-item',
  mi: 'move-item',
  ren: 'rename-item',
  rni: 'rename-item',
  del: 'remove-item',
  rm: 'remove-item',
  ri: 'remove-item',
  erase: 'remove-item',
  rmdir: 'remove-item',
  rd: 'remove-item',
  sasv: 'start-service',
  spsv: 'stop-service',
  epcsv: 'export-csv',
};

// ---------------------------------------------------------------- esecuzione

/** Esegue una riga di PowerShell. Restituisce false se la riga chiede di uscire da pwsh. */
export function runPs(sh: Shell, line: string, o: Out): boolean {
  const t = line.trim();
  if (sh.cmd && WINHOOKS.cmd) {
    WINHOOKS.cmd(sh, line, o);
    return true;
  }
  if (/^exit$/i.test(t)) {
    if ((sh.system as WinSystem | null)?.local) {
      o.lines.push({ text: 'Questa è la console del PC su cui lavori: resta aperta. Per tornare alla mappa usa la freccia in alto.', cls: 'info' });
      return true;
    }
    if (winData(sh)) {
      const host = sh.disconnect();
      o.events.push({ type: 'command', name: 'ps:exit-pssession', args: [host ?? ''], ok: true });
      return true;
    }
    return false;
  }
  try {
    render(o, pipeline(sh, t, o));
  } catch (e) {
    if (!(e instanceof PsError) && !(e instanceof SyntaxError)) throw e;
    perr(o, e.message);
    if (/not recognized/.test(e.message)) o.lines.push({ text: '💡 Get-Command elenca i cmdlet disponibili; Get-Help NOME ne spiega uno.', cls: 'info' });
  }
  return true;
}

/** Esegue una riga di PowerShell e restituisce gli oggetti che escono dall'ultima pipeline, senza mostrarli.
 *  Serve anche a ForEach-Object, agli script .ps1 e a Invoke-Command. */
export function pipeline(sh: Shell, line: string, o: Out, input: Item[] = []): Item[] {
  const t = line.trim().replace(/^&\s+/, '');
  let items: Item[] = input;
  {
    const segs = splitPipeline(t);
    segs.forEach((seg, i) => {
      const toks = tokenize(seg);
      if (!toks.length) throw new PsError('An empty pipe element is not allowed.');
      const word = toks[0].t.toLowerCase();
      const name = ALIAS[word] ?? word;
      const fn = CMDLETS[name];
      const exe = WINHOOKS.exe[word.replace(/\.exe$/, '')];
      if (!fn && exe && winData(sh)) {
        if (i > 0) throw new PsError(`${toks[0].t}: in questo deck i programmi .exe vanno all'inizio della pipeline.`);
        // gli argomenti tra virgolette restano interi ("Backup notte"), le graffe di {current} restano
        const raw = toks.slice(1).map((x) => (x.k === 'block' ? `{${x.t}}` : x.k === 'hash' ? `@{${x.t}}` : x.t));
        const sink: Out = { lines: [], events: [] };
        const ret = exe(sh, raw, sink);
        o.events.push(...sink.events);
        if (segs.length > 1) {
          // l'output di un programma entra nella pipeline come righe di testo
          for (const l of sink.lines) if (l.cls === 'err' || l.cls === 'info') o.lines.push(l);
          items = ret ?? sink.lines.filter((l) => l.cls !== 'err' && l.cls !== 'info').map((l) => l.text);
        } else {
          o.lines.push(...sink.lines);
          items = [];
        }
        return;
      }
      if (!fn && /\.ps1$/i.test(word) && WINHOOKS.script && winData(sh)) {
        if (i > 0) throw new PsError(`${toks[0].t}: uno script va all'inizio della pipeline.`);
        items = WINHOOKS.script(sh, toks[0].t, toks.slice(1).map((x) => x.t), o);
        return;
      }
      if (!fn) {
        // un comando di Linux dentro PowerShell (su Linux pwsh li trova davvero)
        // i comandi del gioco (flag, hint, report...) valgono ovunque; quelli di Linux solo sul deck
        const GAME = ['flag', 'risposta', 'hint', 'suggerimento', 'report', 'cheat'];
        if (COMMANDS[word] && i === 0 && segs.length === 1 && (GAME.includes(word) || !winData(sh))) {
          const r = sh.runBash(t);
          o.lines.push(...r.lines);
          o.events.push(...r.events);
          items = [];
          return;
        }
        throw new PsError(`${toks[0].t}: The term '${toks[0].t}' is not recognized as a name of a cmdlet, function, script file, or executable program.`);
      }
      // md e mkdir sono New-Item -ItemType Directory
      const extra: Tok[] = (word === 'md' || word === 'mkdir') && !toks.some((x) => /^-itemtype$/i.test(x.t)) ? [{ t: '-ItemType', k: 'word' }, { t: 'Directory', k: 'word' }] : [];
      items = fn({ sh, o, input: items, toks: [...extra, ...toks.slice(1)], first: i === 0 && !input.length });
      o.events.push({ type: 'command', name: `ps:${name}`, args: toks.slice(1).map((x) => x.t), ok: true });
    });
  }
  return items;
}

/** Il prompt di PowerShell: "PS C:\Users\x>" o, in una sessione remota, "[PC]: PS C:\...>". */
export function psPrompt(sh: Shell): string {
  if (sh.cmd) return `${psPath(sh)}>`;
  const remote = winData(sh) && !(sh.system as WinSystem).local ? `[${sh.host}]: ` : '';
  return `${remote}PS ${psPath(sh)}>`;
}

Object.assign(COMMANDS, {
  pwsh(c: { sh: Shell; args: string[]; out: (t: string, cls?: LineClass) => void; err: (t: string) => void; info: (t: string) => void; emit: (e: ShellEvent) => void }) {
    const i = c.args.findIndex((a) => /^-c(ommand)?$/i.test(a));
    if (i >= 0) {
      const o: Out = { lines: [], events: [] };
      runPs(c.sh, c.args.slice(i + 1).join(' '), o);
      for (const l of o.lines) l.cls === 'err' ? c.err(l.text) : l.cls === 'info' ? c.info(l.text) : c.out(l.text, l.cls);
      o.events.forEach((e) => c.emit(e));
      return o.lines.some((l) => l.cls === 'err') ? 1 : 0;
    }
    c.sh.ps = true;
    c.out('PowerShell 7.4.6');
    c.out(''); 
    c.info('Sei in PowerShell: i comandi si chiamano Verbo-Nome (Get-ChildItem, Get-Content...) e nella pipeline passano oggetti. "exit" per tornare a bash.');
    c.emit({ type: 'command', name: 'pwsh-start', args: [], ok: true });
    return 0;
  },
});
(COMMANDS as Record<string, unknown>).powershell = COMMANDS.pwsh;

Shell.psHook = runPs;

// ---------------------------------------------------------------- completamento con Tab
//
// Come PowerShell su Windows: Tab completa il nome del cmdlet, il parametro, il valore o il
// percorso con la prima proposta in ordine alfabetico; premuto di nuovo passa alla successiva.

const PARAMS: Record<string, string[]> = {
  'get-childitem': ['Path', 'Filter', 'Recurse', 'Force', 'File', 'Directory'],
  'get-content': ['Path', 'TotalCount', 'Head', 'Tail'],
  'select-string': ['Pattern', 'Path', 'SimpleMatch', 'CaseSensitive', 'NotMatch'],
  'select-object': ['Property', 'First', 'Last', 'ExpandProperty', 'Unique'],
  'sort-object': ['Property', 'Descending', 'Unique'],
  'group-object': ['Property', 'NoElement'],
  'measure-object': ['Property', 'Sum', 'Average', 'Maximum', 'Minimum', 'Line'],
  'format-list': ['Property'],
  'format-table': ['Property', 'AutoSize'],
  'get-filehash': ['Path', 'Algorithm'],
  'get-process': ['Name', 'Id'],
  'stop-process': ['Id', 'Force'],
  'get-service': ['Name'],
  'get-scheduledtask': ['TaskName'],
  'disable-scheduledtask': ['TaskName'],
  'get-nettcpconnection': ['State', 'OwningProcess'],
  'disable-localuser': ['Name'],
  'get-localgroupmember': ['Group'],
  'get-winevent': ['LogName', 'FilterHashtable', 'MaxEvents'],
  'get-pnpdevice': ['FriendlyName', 'Status', 'Class', 'PresentOnly'],
  'get-computerrestorepoint': [],
  'checkpoint-computer': ['Description', 'RestorePointType'],
  'enable-computerrestore': ['Drive'],
  'restore-computer': ['RestorePoint', 'Confirm'],
  'get-hotfix': ['Id'],
  'restart-computer': ['Force', 'WhatIf'],
  'get-tpm': [],
  'confirm-securebootuefi': [],
  'get-disk': [],
  'get-physicaldisk': [],
  'get-volume': ['DriveLetter'],
  'optimize-volume': ['DriveLetter', 'ReTrim', 'Defrag', 'Analyze', 'Verbose'],
  'enter-pssession': ['ComputerName'],
  'set-location': ['Path'],
  'get-help': ['Name', 'Examples'],
  'get-command': ['Name', 'Verb', 'Noun'],
  'get-alias': ['Name', 'Definition'],
  'get-member': ['MemberType'],
  'get-computerinfo': ['Property'],
  'test-path': ['Path'],
  'new-item': ['Path', 'ItemType', 'Name', 'Value', 'Force', 'WhatIf'],
  'copy-item': ['Path', 'Destination', 'Recurse', 'Force', 'WhatIf'],
  'move-item': ['Path', 'Destination', 'Force', 'WhatIf'],
  'rename-item': ['Path', 'NewName', 'WhatIf'],
  'remove-item': ['Path', 'Recurse', 'Force', 'WhatIf'],
  'start-service': ['Name', 'PassThru', 'WhatIf'],
  'stop-service': ['Name', 'Force', 'PassThru', 'WhatIf'],
  'restart-service': ['Name', 'Force', 'PassThru', 'WhatIf'],
  'set-service': ['Name', 'StartupType', 'WhatIf'],
  'export-csv': ['Path', 'Append', 'NoTypeInformation'],
  'test-connection': ['ComputerName', 'Count', 'Quiet'],
  'test-netconnection': ['ComputerName', 'Port', 'CommonTCPPort', 'TraceRoute'],
  'resolve-dnsname': ['Name', 'Server'],
  'set-dnsclientserveraddress': ['InterfaceAlias', 'ServerAddresses', 'ResetServerAddresses'],
  'set-netconnectionprofile': ['InterfaceAlias', 'NetworkCategory'],
  'get-netfirewallprofile': ['Profile'],
  'set-netfirewallprofile': ['Profile', 'Enabled'],
  'add-printerport': ['Name', 'PrinterHostAddress'],
  'set-printer': ['Name', 'PortName'],
  'get-localuser': ['Name'],
  'enable-localuser': ['Name'],
  'new-localuser': ['Name', 'FullName', 'Description', 'NoPassword'],
  'remove-localuser': ['Name', 'WhatIf'],
  'get-localgroup': ['Name'],
  'add-localgroupmember': ['Group', 'Member', 'WhatIf'],
  'remove-localgroupmember': ['Group', 'Member', 'WhatIf'],
  'get-acl': ['Path'],
  'get-smbshare': ['Name'],
  'get-smbshareaccess': ['Name'],
  'grant-smbshareaccess': ['Name', 'AccountName', 'AccessRight', 'Force'],
  'revoke-smbshareaccess': ['Name', 'AccountName', 'Force'],
  'out-file': ['FilePath', 'Append'],
};

/** Valori proposti per un parametro, se il deck li conosce. */
function paramValues(sh: Shell, cmdlet: string, param: string): string[] {
  const w = winData(sh);
  const p = param.toLowerCase();
  if (p === 'computername') return Object.keys(PS_COMPUTERS);
  if (p === 'logname') return w ? [...new Set(w.events.map((e) => e.LogName))] : ['Security'];
  if (p === 'algorithm') return ['SHA256'];
  if (p === 'state') return ['Established', 'Listen'];
  if (!w) return [];
  if (p === 'taskname') return w.tasks.map((t) => t.TaskName);
  if (p === 'group') return Object.keys(w.groups);
  if (p === 'status' && cmdlet === 'get-pnpdevice') return ['OK', 'Error', 'Unknown'];
  if (p === 'restorepointtype') return ['APPLICATION_INSTALL', 'DEVICE_DRIVER_INSTALL', 'MODIFY_SETTINGS'];
  if (p === 'restorepoint') return (((sh.system as WinSystem).os as FixOs | undefined)?.health?.restore ?? []).map((x) => String(x.n));
  {
    const os = (sh.system as WinSystem | null)?.os as NetOs | undefined;
    if (p === 'interfacealias') return os?.adapters?.map((x) => x.name) ?? [];
    if (p === 'networkcategory') return ['Private', 'Public'];
    if (p === 'profile') return ['Domain', 'Private', 'Public'];
    if (p === 'commontcpport') return ['HTTP', 'RDP', 'SMB', 'WINRM'];
    if (p === 'portname') return Object.keys(os?.lan?.printerPorts ?? {});
    if (p === 'name' && cmdlet === 'set-printer') return (os?.lan?.printers ?? []).map((x) => x.Name);
  }
  if (p === 'name' && cmdlet === 'get-process') return [...new Set(w.processes.map((x) => x.Name))];
  if (p === 'name' && /-service$/.test(cmdlet)) return w.services.map((x) => x.Name);
  if (p === 'startuptype') return ['Automatic', 'Disabled', 'Manual'];
  if (p === 'itemtype') return ['Directory', 'File'];
  if (p === 'driveletter') return ['C', 'D', 'E'];
  if (p === 'name' && /localuser$/.test(cmdlet)) return w.users.map((x) => x.Name);
  if (p === 'member' || p === 'accountname') return w.users.map((x) => x.Name);
  if (p === 'accessright') return ['Change', 'Full', 'Read'];
  if (p === 'name' && /smbshare/.test(cmdlet)) return (w.shares ?? []).map((x) => x.Name);
  return [];
}

const quoteIfNeeded = (s: string) => (/\s/.test(s) ? `'${s}'` : s);

/**
 * Proposte di completamento per la riga scritta finora.
 * prefix = la parte della riga che resta uguale; items = le alternative per l'ultima parola.
 */
export function psCompletions(sh: Shell, input: string): { prefix: string; items: string[] } {
  const none = { prefix: input, items: [] };
  const segStart = Math.max(input.lastIndexOf('|') + 1, 0);
  const seg = input.slice(segStart);
  const m = seg.match(/^(.*?)(\S*)$/s)!;
  const before = input.slice(0, segStart) + m[1];
  const word = m[2];
  const words = m[1].trim().split(/\s+/).filter(Boolean);
  const ci = (a: string, b: string) => a.toLowerCase().startsWith(b.toLowerCase());
  const sortCi = (l: string[]) => [...new Set(l)].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));

  // 1. nome del comando: cmdlet, alias, comandi del gioco
  if (!words.length) {
    const names = [...Object.values(NICE), ...Object.keys(ALIAS), 'exit', 'flag', 'hint'];
    return { prefix: before, items: sortCi(names.filter((n) => ci(n, word))) };
  }
  const cmdlet = ALIAS[words[0].toLowerCase()] ?? words[0].toLowerCase();

  // 2. nome di un parametro
  if (word.startsWith('-')) {
    const params = PARAMS[cmdlet] ?? [];
    return { prefix: before, items: sortCi(params.filter((p) => ci(p, word.slice(1)))).map((p) => `-${p}`) };
  }

  // 3. valore di un parametro noto
  const prev = words[words.length - 1];
  if (prev.startsWith('-')) {
    const vals = paramValues(sh, cmdlet, prev.slice(1));
    if (vals.length) return { prefix: before, items: sortCi(vals.filter((v) => ci(v, word.replace(/^'/, '')))).map(quoteIfNeeded) };
  }

  // 4. percorso (con la barra del sistema: \ su Windows, / sul deck)
  const sep = isWin(sh) ? '\\' : '/';
  const raw = word.replace(/^['"]/, '');
  const cut = Math.max(raw.lastIndexOf('/'), raw.lastIndexOf('\\'));
  const dirPart = cut >= 0 ? raw.slice(0, cut + 1) : '';
  const partial = cut >= 0 ? raw.slice(cut + 1) : raw;
  const dirAbs = toAbs(sh, dirPart || '.');
  const dir = sh.fs.get(dirAbs);
  if (!dir || dir.type !== 'dir' || dir.locked || sh.blocked(dirAbs)) return none;
  const shownDir = dirPart ? dirPart.replace(/[\\/]/g, sep) : `.${sep}`;
  const items = [...dir.children.entries()]
    .filter(([n]) => ci(n, partial))
    .sort(([a], [b]) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
    .map(([n, node]) => quoteIfNeeded(shownDir + n + (node.type === 'dir' ? sep : '')));
  return { prefix: before, items };
}

// ---------------------------------------------------------------- ForEach-Object e Import-Csv

/** Divide un blocco in istruzioni separate da ; (fuori da virgolette e parentesi). */
function statements(src: string): string[] {
  const out: string[] = [];
  let cur = '';
  let depth = 0;
  let q: string | null = null;
  for (const ch of src) {
    if (q) {
      cur += ch;
      if (ch === q) q = null;
      continue;
    }
    if (ch === '"' || ch === "'") q = ch;
    else if (ch === '{' || ch === '(') depth++;
    else if (ch === '}' || ch === ')') depth--;
    else if ((ch === ';' || ch === '\n') && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Mette i valori dell'oggetto corrente al posto di $_.Proprietà e $($_.Proprietà). */
export function substItem(code: string, it: Item): string {
  const val = (p?: string) => (p ? show(getProp(it, p)) : typeof it === 'string' ? it : JSON.stringify(it));
  return code
    .replace(/\$\(\$(?:_|PSItem)(?:\.(\w+))?\)/gi, (_, p) => val(p))
    .replace(/\$(?:_|PSItem)(?:\.(\w+))?/gi, (_, p) => `'${val(p).replace(/'/g, "''")}'`);
}

/** Separa un CSV in campi, rispettando le virgolette. */
function csvFields(line: string, d: string): string[] {
  const out: string[] = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === d) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

addCmdlets({
  'foreach-object': {
    nice: 'ForEach-Object',
    aliases: ['%', 'foreach'],
    help: 'ripete il blocco tra graffe per ogni oggetto che arriva dalla pipeline; $_ è l\'oggetto di quel giro.',
    examples: [
      ["Import-Csv .\\nuovi.csv -Delimiter ';' | ForEach-Object { $_.Utente }", 'Il campo Utente di ogni riga del file.'],
      ["Get-Service Spooler,W32Time | ForEach-Object { $_.Status }", 'Lo stato di ogni servizio, uno per riga.'],
    ],
    fn(c) {
      const block = c.toks.find((t) => t.k === 'block');
      if (!block) {
        const prop = c.toks.find((t) => t.k === 'word' && !t.t.startsWith('-'))?.t;
        if (prop) return c.input.map((it) => show(getProp(it, prop)));
        throw new PsError('ForEach-Object: scrivi tra graffe cosa fare per ogni oggetto, es. ForEach-Object { $_.Name }');
      }
      if (c.first) throw new PsError('ForEach-Object: non riceve niente. Mettilo dopo una pipeline, es. Import-Csv file.csv | ForEach-Object { ... }');
      const out: Item[] = [];
      for (const it of c.input) {
        for (const stmt of statements(substItem(block.t, it))) {
          const lit = stmt.match(/^(['"])(.*)\1$/s);
          if (lit) {
            out.push(lit[2]);
            continue;
          }
          try {
            out.push(...pipeline(c.sh, stmt, c.o));
          } catch (e) {
            // un errore su un oggetto non ferma gli altri giri (errore "non bloccante")
            if (!(e instanceof PsError)) throw e;
            perr(c.o, e.message);
          }
        }
      }
      return out;
    },
  },
  'import-csv': {
    nice: 'Import-Csv',
    aliases: ['ipcsv'],
    params: ['Path', 'Delimiter', 'Header'],
    help: 'legge un file CSV e trasforma ogni riga in un oggetto, con le colonne come proprietà. -Delimiter \';\' per i CSV salvati da Excel in italiano.',
    examples: [["Import-Csv .\\nuovi.csv -Delimiter ';'", 'Un CSV con il punto e virgola, come lo salva Excel in italiano.']],
    fn(c) {
      const a = parseArgs(c.toks, []);
      const p = a.named.path ?? a.pos[0]?.t;
      if (!p) throw new PsError('Import-Csv: manca il file, es. Import-Csv .\\nuovi.csv');
      const d = a.named.delimiter ?? ',';
      if (d.length !== 1) throw new PsError("Import-Csv: il delimitatore è un solo carattere, es. -Delimiter ';'");
      const lines = readFile(c, p, 'Import-Csv').node.content.replace(/\r/g, '').split('\n').filter((l) => l.trim());
      if (!lines.length) return [];
      const head = a.named.header ? a.named.header.split(',').map((x) => x.trim()) : csvFields(lines.shift()!, d);
      return lines.map((l) => {
        const f = csvFields(l, d);
        return obj(Object.fromEntries(head.map((h, i) => [h, f[i] ?? ''])), head);
      });
    },
  },
});
