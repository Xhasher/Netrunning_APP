// Quando Windows non va (capitolo W5): file di sistema (sfc, DISM), disco (chkdsk), avvio (bcdedit,
// modalità provvisoria), programmi all'avvio nel Registro (reg) e punti di ripristino.
// Lo stato vive in os.health e nei dispositivi; il riavvio (shutdown /r, Restore-Computer) passa da reboot().

import { WINHOOKS, type Out, type WinSystem } from './pwsh';
import type { Shell } from './shell';
import type { WinOs, WinStartup } from './winos';

export interface WinDevice {
  /** categoria come in Gestione dispositivi (Schede di rete, Schede video...) */
  cat: string;
  name: string;
  /** il motivo del triangolo giallo, come lo scrive Gestione dispositivi */
  problem?: string;
  /** classe per Get-PnpDevice (Net, Display, DiskDrive...) */
  cls?: string;
  id?: string;
  driver?: { ver: string; date: string; provider: string };
  /** il driver di prima: torna con il ripristino o con "Ripristina driver" */
  prev?: { ver: string; date: string };
}

export interface RestorePoint {
  n: number;
  date: string;
  desc: string;
  /** APPLICATION_INSTALL, DEVICE_DRIVER_INSTALL, MODIFY_SETTINGS, WINDOWS_UPDATE */
  type: string;
  /** dispositivi che tornano al driver di prima ripristinando questo punto */
  fixes?: string[];
}

export interface WinHealth {
  /** file di sistema: a posto, danneggiati (li ripara sfc), o danneggiati con l'archivio dei componenti rotto (prima DISM) */
  files?: 'ok' | 'fixable' | 'store';
  /** errori nel file system: li corregge chkdsk /f, al riavvio */
  fsErrors?: boolean;
  chkdskAtBoot?: boolean;
  /** opzione di avvio impostata con bcdedit: al prossimo riavvio si entra in provvisoria */
  safeboot?: 'Minimal' | 'Network';
  /** il PC sta girando in modalità provvisoria adesso */
  safeMode?: boolean;
  /** protezione del sistema (punti di ripristino) attiva su C: */
  protection?: boolean;
  restore?: RestorePoint[];
  /** processi di avvio messi da parte: tornano quando la loro voce di avvio torna attiva */
  parked?: WinSystem['win']['processes'];
}

const ev = (o: Out, name: string, args: string[], ok = true): void => void o.events.push({ type: 'command', name: `win:${name}`, args, ok });
const out = (o: Out, text = ''): void => void o.lines.push({ text });
const err = (o: Out, text: string): void => void o.lines.push({ text, cls: 'err' });
const info = (o: Out, text: string): void => void o.lines.push({ text, cls: 'info' });
const sysOf = (sh: Shell) => sh.system as WinSystem | null;
const osOf = (sh: Shell) => (sysOf(sh)?.os as WinOs | undefined) ?? null;
const healthOf = (sh: Shell): WinHealth => {
  const os = osOf(sh);
  return os ? (os.health ??= {}) : {};
};
const EXE = WINHOOKS.exe;
const low = (a: string[]) => a.map((x) => x.toLowerCase());
const BAR = '[==========================100.0%==========================]';

// ---------------------------------------------------------------- sfc

EXE.sfc = (sh, a, o) => {
  const l = low(a);
  const scan = l.includes('/scannow');
  const verify = l.includes('/verifyonly');
  if (!scan && !verify) {
    out(o, 'Controllo risorse Microsoft (R) Windows (R) Versione 6.0');
    out(o, '');
    out(o, 'Analizza l\'integrità di tutti i file di sistema protetti e sostituisce le versioni danneggiate.');
    out(o, '');
    out(o, 'SFC [/SCANNOW] [/VERIFYONLY]');
    out(o, '/SCANNOW     analizza tutti i file di sistema protetti e ripara quelli danneggiati, se possibile.');
    out(o, '/VERIFYONLY  analizza senza riparare.');
    return ev(o, 'sfc', a, false);
  }
  const h = healthOf(sh);
  const st = h.files ?? 'ok';
  out(o, '');
  out(o, 'Avvio della scansione del sistema. Questo processo richiederà un po\' di tempo.');
  out(o, '');
  out(o, 'Avvio della fase di verifica della scansione del sistema.');
  out(o, 'Verifica completata al 100%.');
  out(o, '');
  if (st === 'ok') out(o, 'Protezione risorse di Windows non ha rilevato violazioni di integrità.');
  else if (verify) out(o, 'Protezione risorse di Windows ha rilevato violazioni di integrità. Per i dettagli, vedi CBS.log in windir\\Logs\\CBS\\CBS.log.');
  else if (st === 'fixable') {
    out(o, 'Protezione risorse di Windows ha rilevato file danneggiati e li ha ripristinati correttamente.');
    out(o, 'Per i dettagli, vedi CBS.log in windir\\Logs\\CBS\\CBS.log.');
    info(o, 'Riavvia il PC perché le riparazioni abbiano effetto.');
    h.files = 'ok';
  } else {
    out(o, 'Protezione risorse di Windows ha rilevato file danneggiati ma non è riuscito a correggerne alcuni.');
    out(o, 'Per i dettagli, vedi CBS.log in windir\\Logs\\CBS\\CBS.log.');
  }
  ev(o, 'sfc', [verify ? '/verifyonly' : '/scannow', st === 'ok' ? 'clean' : st === 'fixable' && !verify ? 'repaired' : 'failed']);
};

// ---------------------------------------------------------------- DISM

EXE.dism = (sh, a, o) => {
  const l = low(a);
  const os = osOf(sh);
  out(o, '');
  out(o, 'Strumento Gestione e manutenzione immagini distribuzione');
  out(o, 'Versione: 10.0.26100.1');
  out(o, '');
  const what = l.find((x) => /^\/(checkhealth|scanhealth|restorehealth)$/.test(x));
  if (!l.includes('/online') || !l.includes('/cleanup-image') || !what) {
    err(o, 'Errore: 87');
    out(o, '');
    err(o, 'Opzione non riconosciuta in questo contesto. Per controllare Windows acceso: DISM /Online /Cleanup-Image seguito da /CheckHealth, /ScanHealth o /RestoreHealth.');
    return ev(o, 'dism', a, false);
  }
  out(o, `Versione immagine: 10.0.${os?.build ?? '26100.2605'}`);
  out(o, '');
  const h = healthOf(sh);
  const broken = h.files === 'store';
  if (what !== '/checkhealth') out(o, BAR);
  if (what === '/restorehealth') {
    out(o, 'Operazione di ripristino completata correttamente.');
    if (broken) {
      h.files = 'fixable';
      info(o, 'L\'archivio dei componenti è di nuovo sano. I file di sistema danneggiati ci sono ancora: ora sfc /scannow ha da dove prendere le copie buone.');
    }
  } else out(o, broken ? 'L\'archivio componenti è riparabile.' : 'Non è stato rilevato alcun danneggiamento dell\'archivio componenti.');
  out(o, 'Operazione completata.');
  ev(o, 'dism', [what.slice(1), broken ? 'broken' : 'healthy']);
};

// ---------------------------------------------------------------- chkdsk

EXE.chkdsk = (sh, a, o) => {
  const l = low(a);
  const os = osOf(sh);
  const h = healthOf(sh);
  const drive = (l.find((x) => /^[a-z]:$/.test(x)) ?? 'c:').toUpperCase();
  if (drive !== 'C:') {
    err(o, `Impossibile aprire il volume per l'accesso diretto. L'unità ${drive} non esiste su questo PC.`);
    return ev(o, 'chkdsk', a, false);
  }
  const fix = l.includes('/f') || l.includes('/r');
  out(o, 'Il tipo di file system è NTFS.');
  if (fix) {
    out(o, 'Impossibile bloccare l\'unità corrente.');
    out(o, '');
    out(o, 'Impossibile eseguire CHKDSK perché il volume è in uso da un altro processo.');
    out(o, 'Pianificare la verifica del volume al prossimo riavvio del sistema? (S/N) S');
    out(o, '');
    out(o, 'Il volume verrà controllato al prossimo riavvio del sistema.');
    info(o, 'Il disco di Windows è sempre in uso: la riparazione avviene al riavvio, prima che Windows parta. Riavvia con shutdown /r /t 0.');
    h.chkdskAtBoot = true;
    return ev(o, 'chkdsk', [drive, l.includes('/r') ? '/r' : '/f']);
  }
  out(o, `Etichetta volume: ${os?.disk.label ?? 'Windows'}.`);
  out(o, '');
  out(o, 'AVVISO: parametro /F non specificato.');
  out(o, 'Esecuzione di CHKDSK in modalità sola lettura.');
  out(o, '');
  out(o, 'Fase 1: analisi della struttura base del file system...');
  out(o, 'Fase 2: analisi del collegamento dei nomi file...');
  out(o, 'Fase 3: analisi dei descrittori di sicurezza...');
  out(o, '');
  if (h.fsErrors) {
    out(o, 'Windows ha rilevato problemi nel file system.');
    out(o, 'Eseguire CHKDSK con l\'opzione /F (correggi) per correggerli.');
  } else {
    out(o, 'Windows ha analizzato il file system e non ha rilevato problemi.');
    out(o, 'Non sono necessarie altre azioni.');
  }
  const tot = (os?.disk.totalGb ?? 476) * 1048576;
  const free = (os?.disk.freeGb ?? 200) * 1048576;
  const it = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  out(o, '');
  out(o, `${it(tot).padStart(14)} KB di spazio totale su disco.`);
  out(o, `${it(free).padStart(14)} KB disponibili su disco.`);
  ev(o, 'chkdsk', [drive, h.fsErrors ? 'errors' : 'clean']);
};

// ---------------------------------------------------------------- bcdedit

EXE.bcdedit = (sh, a, o) => {
  const l = low(a);
  const h = healthOf(sh);
  const os = osOf(sh);
  const target = l[1];
  const okTarget = target === '{current}' || target === '{default}';
  if (l[0] === '/set') {
    if (!okTarget || l[2] !== 'safeboot' || !/^(minimal|network)$/.test(l[3] ?? '')) {
      err(o, 'Il comando set specificato non è valido.');
      info(o, 'Per l\'avvio in modalità provvisoria: bcdedit /set {current} safeboot minimal (oppure network, con la rete). In PowerShell metti {current} tra virgolette.');
      return ev(o, 'bcdedit', a, false);
    }
    h.safeboot = l[3] === 'network' ? 'Network' : 'Minimal';
    out(o, 'Operazione completata.');
    return ev(o, 'bcdedit-safeboot', [h.safeboot]);
  }
  if (l[0] === '/deletevalue') {
    if (!okTarget || l[2] !== 'safeboot') {
      err(o, 'Il comando deletevalue specificato non è valido.');
      return ev(o, 'bcdedit', a, false);
    }
    if (!h.safeboot) {
      err(o, 'Impossibile eliminare il valore specificato.');
      err(o, 'Elemento non trovato.');
      return ev(o, 'bcdedit-normal', [], false);
    }
    h.safeboot = undefined;
    out(o, 'Operazione completata.');
    return ev(o, 'bcdedit-normal', []);
  }
  if (l.length && l[0] !== '/enum') {
    err(o, 'Il parametro non è corretto. Usa bcdedit, bcdedit /enum, /set o /deletevalue.');
    return ev(o, 'bcdedit', a, false);
  }
  const row = (k: string, v: string) => out(o, `${k.padEnd(24)}${v}`);
  out(o, '');
  out(o, 'Gestione avvio di Windows');
  out(o, '--------------------------');
  row('identificatore', '{bootmgr}');
  row('device', 'partition=\\Device\\HarddiskVolume1');
  row('path', '\\EFI\\Microsoft\\Boot\\bootmgfw.efi');
  row('description', 'Windows Boot Manager');
  row('locale', 'it-IT');
  row('default', '{current}');
  row('timeout', '30');
  out(o, '');
  out(o, 'Caricatore di avvio di Windows');
  out(o, '-------------------------------');
  row('identificatore', '{current}');
  row('device', 'partition=C:');
  row('path', '\\Windows\\system32\\winload.efi');
  row('description', os?.edition.includes(' 10 ') ? 'Windows 10' : 'Windows 11');
  row('locale', 'it-IT');
  row('recoveryenabled', 'Yes');
  row('osdevice', 'partition=C:');
  row('systemroot', '\\Windows');
  if (h.safeboot) row('safeboot', h.safeboot);
  ev(o, 'bcdedit', ['/enum', h.safeboot ?? '']);
};

// ---------------------------------------------------------------- reg (solo le chiavi Run dell'avvio)

const RUN = '\\software\\microsoft\\windows\\currentversion\\run';
const hive = (k: string): 'HKCU' | 'HKLM' | null => {
  const m = /^(hkcu|hkey_current_user|hklm|hkey_local_machine)(\\.*)?$/i.exec(k);
  if (!m) return null;
  return /^(hkcu|hkey_current_user)$/i.test(m[1]) ? 'HKCU' : 'HKLM';
};
export const valueName = (s: WinStartup) => s.Value ?? s.Name.replace(/[^A-Za-z0-9]/g, '');
const keyOf = (s: WinStartup) => s.Key ?? (/microsoft/i.test(s.Publisher) ? 'HKCU' : 'HKLM');
const cmdOf = (s: WinStartup) => s.Command ?? `"C:\\Program Files\\${s.Name}\\${valueName(s)}.exe" /background`;
const full = (h: 'HKCU' | 'HKLM') => `${h === 'HKCU' ? 'HKEY_CURRENT_USER' : 'HKEY_LOCAL_MACHINE'}\\Software\\Microsoft\\Windows\\CurrentVersion\\Run`;

EXE.reg = (sh, a, o) => {
  const os = osOf(sh);
  const verb = (a[0] ?? '').toLowerCase();
  const key = a[1] ?? '';
  const h = hive(key);
  if (verb !== 'query' && verb !== 'delete') {
    err(o, 'ERRORE: sintassi non valida. Nel gioco: reg query CHIAVE, reg delete CHIAVE /v NOME /f');
    return ev(o, 'reg', a, false);
  }
  if (!h) {
    err(o, 'ERRORE: chiave principale non valida. Comincia con HKCU (utente) o HKLM (computer).');
    return ev(o, 'reg', a, false);
  }
  const rest = key.replace(/^[^\\]+/, '').toLowerCase();
  if (rest !== RUN) {
    err(o, 'ERRORE: Impossibile trovare la chiave o il valore del Registro di sistema specificato.');
    info(o, 'Nel gioco si leggono solo le chiavi dei programmi all\'avvio: HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run e la stessa sotto HKLM.');
    return ev(o, 'reg', a, false);
  }
  const list = (os?.startup ?? []).filter((s) => keyOf(s) === h);
  const l = low(a);
  if (verb === 'query') {
    out(o, '');
    out(o, full(h));
    for (const s of list) out(o, `    ${valueName(s).padEnd(22)} REG_SZ    ${cmdOf(s)}`);
    out(o, '');
    return ev(o, 'reg-query', [h, String(list.length)]);
  }
  const vi = l.indexOf('/v');
  const v = vi >= 0 ? a[vi + 1] : undefined;
  if (!v) {
    err(o, 'ERRORE: indica il valore da cancellare con /v NOME. Cancellare tutta la chiave Run toglierebbe dall\'avvio anche i programmi buoni.');
    return ev(o, 'reg-delete', [h], false);
  }
  const it = list.find((s) => valueName(s).toLowerCase() === v.toLowerCase());
  if (!it) {
    err(o, 'ERRORE: Impossibile trovare la chiave o il valore del Registro di sistema specificato.');
    return ev(o, 'reg-delete', [h, v], false);
  }
  if (!l.includes('/f')) {
    out(o, `Eliminare il valore del Registro di sistema ${valueName(it)} (Sì/No)? No`);
    info(o, 'Operazione annullata. Nel terminale del gioco aggiungi /f per confermare senza domanda.');
    return ev(o, 'reg-delete', [h, v], false);
  }
  os!.startup.splice(os!.startup.indexOf(it), 1);
  out(o, 'Operazione completata.');
  ev(o, 'reg-delete', [h, it.Name]);
};

// ---------------------------------------------------------------- il riavvio

function reboot(sh: Shell, o: Out): void {
  const os = osOf(sh);
  const sys = sysOf(sh);
  if (!os || !sys) return;
  const h = (os.health ??= {});
  if (h.chkdskAtBoot) {
    info(o, '(simulato) Prima di Windows, su sfondo nero: "Analisi e riparazione dell\'unità C: in corso... completato al 100%."');
    if (h.fsErrors) {
      info(o, 'CHKDSK ha trovato e corretto errori nel file system. Il rapporto è nel Visualizzatore eventi, registro Applicazione, origine Wininit, ID 1001.');
      sys.win.events.push({ TimeCreated: 'oggi', Id: 1001, LevelDisplayName: 'Informazioni', LogName: 'Application', ProviderName: 'Wininit', Message: 'Controllo del disco C:. Windows ha corretto il file system. Non sono necessarie altre azioni.' });
    }
    h.fsErrors = false;
    h.chkdskAtBoot = false;
  }
  h.safeMode = !!h.safeboot;
  if (h.safeMode) info(o, `(simulato) Windows è ripartito in modalità provvisoria${h.safeboot === "Network" ? " con rete" : ""}: sfondo nero, solo i driver e i servizi essenziali, niente programmi all'avvio. Per tornare all'avvio normale: bcdedit /deletevalue {current} safeboot e un altro riavvio.`);
  // i programmi all'avvio: partono solo se la loro voce c'è, è attiva e non siamo in provvisoria
  const parked = (h.parked ??= []);
  const w = sys.win;
  for (const p of [...w.processes]) if (p.Startup) {
    w.processes.splice(w.processes.indexOf(p), 1);
    parked.push(p);
  }
  for (const p of [...parked]) {
    const s = os.startup.find((x) => x.Name === p.Startup);
    if (s && s.Status === 'Abilitato' && !h.safeMode) {
      parked.splice(parked.indexOf(p), 1);
      w.processes.push(p);
    }
  }
}
WINHOOKS.reboot = reboot;
WINHOOKS.restore = (sh, o, n) => restoreTo(sh, o, n);

/** Ripristino configurazione di sistema a un punto: i driver installati dopo tornano indietro, poi si riavvia. */
export function restoreTo(sh: Shell, o: Out, n: number): boolean {
  const os = osOf(sh);
  const h = healthOf(sh);
  const p = h.restore?.find((x) => x.n === n);
  if (!os || !p) return false;
  for (const name of p.fixes ?? []) {
    const d = os.devices?.find((x) => x.name === name);
    if (d?.prev) {
      d.driver = { ...(d.driver ?? { provider: '' }), ver: d.prev.ver, date: d.prev.date };
      d.prev = undefined;
      d.problem = undefined;
    }
  }
  info(o, `(simulato) Ripristino configurazione di sistema al punto ${n} ("${p.desc}"): Windows si riavvia due volte. I documenti e le foto non vengono toccati, tornano indietro i programmi, i driver e le impostazioni installati dopo quel momento.`);
  reboot(sh, o);
  return true;
}
