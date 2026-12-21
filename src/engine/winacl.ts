// Utenti, gruppi, permessi NTFS e cartelle condivise dei PC Windows simulati.
//
// Le ACL sono salvate per percorso (stile deck, /Dati/Pazienti) solo dove sono esplicite;
// il resto si eredita dalla cartella sopra, come su NTFS. La radice e le cartelle personali
// hanno permessi predefiniti. Qui ci sono i dati e le regole; i comandi (net, icacls e i
// cmdlet) li usano da winos.ts e pwsh.ts.

import type { WinSystem } from './pwsh';

/** F controllo completo, M modifica, RX lettura ed esecuzione, R lettura, W scrittura. */
export type Right = 'F' | 'M' | 'RX' | 'R' | 'W';
export const RIGHTS: Right[] = ['F', 'M', 'RX', 'R', 'W'];
export const RIGHT_NAME: Record<Right, string> = { F: 'Controllo completo', M: 'Modifica', RX: 'Lettura ed esecuzione', R: 'Lettura', W: 'Scrittura' };

export interface Ace {
  /** nome canonico: Everyone, BUILTIN\Administrators, NT AUTHORITY\SYSTEM, PC\utente */
  who: string;
  rights: Right;
  deny?: boolean;
  /** passa alle sottocartelle e ai file (OI)(CI); di serie sì */
  inherit?: boolean;
}

export interface AclEntry {
  aces: Ace[];
  /** l'ereditarietà è disattivata: non riceve niente dalla cartella sopra */
  noInherit?: boolean;
  owner?: string;
}

export interface ShareAccess {
  who: string;
  right: 'Full' | 'Change' | 'Read';
}

export interface WinShare {
  Name: string;
  /** percorso alla Windows, C:\Dati\... */
  Path: string;
  Description: string;
  access: ShareAccess[];
}

export interface EffAce extends Ace {
  inherited: boolean;
}

const BUILTIN: Record<string, string> = {
  everyone: 'Everyone',
  tutti: 'Everyone',
  administrators: 'BUILTIN\\Administrators',
  users: 'BUILTIN\\Users',
  guests: 'BUILTIN\\Guests',
  system: 'NT AUTHORITY\\SYSTEM',
  'authenticated users': 'NT AUTHORITY\\Authenticated Users',
  'creator owner': 'CREATOR OWNER',
};

/** Il nome canonico di un utente o gruppo scritto in un comando, o null se non esiste. */
export function resolveWho(sys: WinSystem, input: string): string | null {
  const raw = input.replace(/^["']|["']$/g, '').trim();
  const bare = raw.replace(/^(builtin|nt authority|\.|[\w-]+)\\/i, '').toLowerCase();
  if (BUILTIN[bare]) return BUILTIN[bare];
  const host = sys.hostname.toUpperCase();
  const u = sys.win.users.find((x) => x.Name.toLowerCase() === bare);
  if (u) return `${host}\\${u.Name}`;
  const g = Object.keys(sys.win.groups).find((k) => k.toLowerCase() === bare);
  if (g) return `${host}\\${g}`;
  return null;
}

/** Il nome corto (senza PC\ o BUILTIN\) di un nome canonico. */
export const shortWho = (who: string) => who.replace(/^.*\\/, '');

const homeOf = (abs: string) => /^\/Users\/[^/]+$/i.test(abs) && !/^\/Users\/Public$/i.test(abs);

function defaults(sys: WinSystem, abs: string): AclEntry | null {
  if (abs === '/')
    return {
      owner: 'NT AUTHORITY\\SYSTEM',
      aces: [
        { who: 'NT AUTHORITY\\SYSTEM', rights: 'F' },
        { who: 'BUILTIN\\Administrators', rights: 'F' },
        { who: 'BUILTIN\\Users', rights: 'RX' },
      ],
    };
  if (homeOf(abs)) {
    const u = abs.split('/')[2];
    return {
      noInherit: true,
      owner: `${sys.hostname.toUpperCase()}\\${u}`,
      aces: [
        { who: 'NT AUTHORITY\\SYSTEM', rights: 'F' },
        { who: 'BUILTIN\\Administrators', rights: 'F' },
        { who: `${sys.hostname.toUpperCase()}\\${u}`, rights: 'F' },
      ],
    };
  }
  return null;
}

const entryOf = (sys: WinSystem, abs: string): AclEntry | null => sys.win.acls?.[abs] ?? defaults(sys, abs);
const parentOf = (abs: string) => abs.replace(/\/[^/]*$/, '') || '/';

/** I permessi di un percorso: quelli espliciti e quelli ereditati dalle cartelle sopra. */
export function aclOf(sys: WinSystem, abs: string): EffAce[] {
  const e = entryOf(sys, abs);
  const own: EffAce[] = (e?.aces ?? []).map((a) => ({ ...a, inherited: false }));
  if (abs === '/' || e?.noInherit) return own;
  const up = aclOf(sys, parentOf(abs))
    .filter((a) => a.inherit !== false)
    .map((a) => ({ ...a, inherited: true }));
  // prima i "nega" espliciti, poi i "consenti" espliciti, poi gli ereditati (ordine canonico)
  return [...own.filter((a) => a.deny), ...own.filter((a) => !a.deny), ...up];
}

/** Il proprietario di un percorso (il primo trovato salendo). */
export function ownerOf(sys: WinSystem, abs: string): string {
  for (let p = abs; ; p = parentOf(p)) {
    const o = entryOf(sys, p)?.owner;
    if (o) return o;
    if (p === '/') return 'BUILTIN\\Administrators';
  }
}

function editable(sys: WinSystem, abs: string): AclEntry {
  sys.win.acls ??= {};
  if (!sys.win.acls[abs]) {
    const d = defaults(sys, abs);
    sys.win.acls[abs] = d ? { ...d, aces: d.aces.map((a) => ({ ...a })) } : { aces: [] };
  }
  return sys.win.acls[abs];
}

/** Aggiunge (o sostituisce) un permesso esplicito. */
export function grant(sys: WinSystem, abs: string, ace: Ace): void {
  const e = editable(sys, abs);
  e.aces = e.aces.filter((a) => !(a.who === ace.who && !!a.deny === !!ace.deny));
  e.aces.push(ace);
}

/** Toglie i permessi espliciti di qualcuno. Restituisce quanti ne ha tolti. */
export function removeWho(sys: WinSystem, abs: string, who: string): number {
  const e = sys.win.acls?.[abs] ?? (defaults(sys, abs) ? editable(sys, abs) : null);
  if (!e) return 0;
  const before = e.aces.length;
  e.aces = e.aces.filter((a) => a.who !== who);
  return before - e.aces.length;
}

/** Disattiva l'ereditarietà copiando i permessi ereditati come espliciti (icacls /inheritance:d). */
export function stopInheritance(sys: WinSystem, abs: string, copy: boolean): void {
  const eff = aclOf(sys, abs);
  const e = editable(sys, abs);
  e.noInherit = true;
  if (copy) for (const a of eff.filter((x) => x.inherited)) if (!e.aces.some((x) => x.who === a.who && !!x.deny === !!a.deny)) e.aces.push({ who: a.who, rights: a.rights, deny: a.deny, inherit: a.inherit });
}

/** Una riga di icacls: "BUILTIN\Users:(I)(OI)(CI)(RX)". */
export function aceText(a: EffAce, isDir: boolean): string {
  const flags = (a.inherited ? '(I)' : '') + (isDir && a.inherit !== false ? '(OI)(CI)' : '');
  return `${a.who}:${flags}${a.deny ? '(DENY)' : ''}(${a.rights})`;
}

/** Le condivisioni del PC: quelle amministrative di serie più quelle create. */
export function sharesOf(sys: WinSystem): WinShare[] {
  sys.win.shares ??= [];
  const admin: WinShare[] = [
    { Name: 'ADMIN$', Path: 'C:\\Windows', Description: 'Amministrazione remota', access: [{ who: 'BUILTIN\\Administrators', right: 'Full' }] },
    { Name: 'C$', Path: 'C:\\', Description: 'Condivisione predefinita', access: [{ who: 'BUILTIN\\Administrators', right: 'Full' }] },
    { Name: 'IPC$', Path: '', Description: 'IPC remoto', access: [] },
  ];
  return [...admin, ...sys.win.shares];
}

export const SHARE_RIGHT: Record<string, ShareAccess['right']> = { full: 'Full', change: 'Change', read: 'Read', completo: 'Full', modifica: 'Change', lettura: 'Read' };
