// La manutenzione di Windows (capitolo W6): Windows Update, i requisiti di Windows 11 (TPM, UEFI,
// Secure Boot, disco GPT), le app con winget, lo spazio e l'ottimizzazione dei dischi, il backup con
// robocopy e la crittografia del disco con BitLocker (manage-bde).
// Lo stato vive in os.maint; i cmdlet PowerShell (Get-HotFix, Get-Tpm, Get-Volume...) sono in pwsh.ts.

import { WINHOOKS, winAbs, type Out, type WinSystem } from './pwsh';
import type { Shell } from './shell';
import type { DirNode } from './vfs';
import type { WinOs } from './winos';
import { disksOfOs, volumesOfOs } from './windisk';

export interface WinUpdate {
  /** KB5048667, oppure il nome di un driver */
  kb: string;
  title: string;
  /** Security Update, Update, Driver */
  kind?: string;
}

export interface WinApp {
  name: string;
  id: string;
  ver: string;
  /** versione nuova disponibile */
  avail?: string;
  /** 'winget' se il pacchetto viene dal catalogo; vuoto per i programmi installati a mano */
  source?: string;
}

export interface WinVolume {
  letter: string;
  label: string;
  fs: string;
  /** Fixed o Removable */
  type: string;
  sizeGb: number;
  freeGb: number;
  /** numero del disco fisico */
  disk: number;
}

export interface WinPhysDisk {
  n: number;
  name: string;
  media: 'SSD' | 'HDD';
  bus: string;
  sizeGb: number;
  style: 'GPT' | 'MBR';
  health?: string;
}

export interface WinMaint {
  /** data di installazione di ogni KB, per Get-HotFix */
  installed?: Record<string, string>;
  /** aggiornamenti che Windows Update trova, se il servizio può partire */
  pending?: WinUpdate[];
  /** installati, in attesa di riavvio */
  staged?: WinUpdate[];
  firmware?: 'UEFI' | 'BIOS';
  secureBoot?: boolean;
  tpm?: { present: boolean; ready: boolean; spec: string; maker: string };
  apps?: WinApp[];
  /** volumi oltre a C: (C: viene da os.disk) */
  volumes?: WinVolume[];
  disks?: WinPhysDisk[];
  /** GB di file temporanei che Pulizia disco può liberare */
  junkGb?: number;
  /** frammentazione per lettera di unità, in percentuale */
  frag?: Record<string, number>;
  bitlocker?: { state: 'off' | 'encrypting' | 'on'; keyId?: string; key?: string; tpmId?: string };
  /** cartelle già copiate da robocopy: destinazione → numero di file */
  backups?: Record<string, number>;
}

const ev = (o: Out, name: string, args: string[], ok = true): void => void o.events.push({ type: 'command', name: `win:${name}`, args, ok });
const out = (o: Out, text = ''): void => void o.lines.push({ text });
const err = (o: Out, text: string): void => void o.lines.push({ text, cls: 'err' });
const info = (o: Out, text: string): void => void o.lines.push({ text, cls: 'info' });
const sysOf = (sh: Shell) => sh.system as WinSystem | null;
const osOf = (sh: Shell) => (sysOf(sh)?.os as WinOs | undefined) ?? null;
export const maintOf = (sh: Shell): WinMaint => {
  const os = osOf(sh);
  return os ? (os.maint ??= {}) : {};
};
const EXE = WINHOOKS.exe;
const low = (a: string[]) => a.map((x) => x.toLowerCase());
const gb = (n: number) => `${n.toFixed(1).replace(/\.0$/, '')} GB`;

/** Un numero pseudo-casuale stabile, dal nome del PC: la stessa chiave a ogni partita. */
function seeded(s: string): () => number {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
const hex = (r: () => number, n: number) => Array.from({ length: n }, () => '0123456789ABCDEF'[Math.floor(r() * 16)]).join('');
const guid = (r: () => number) => `{${hex(r, 8)}-${hex(r, 4)}-${hex(r, 4)}-${hex(r, 4)}-${hex(r, 12)}}`;

// ---------------------------------------------------------------- volumi e dischi (anche per pwsh.ts)

export const volumesOf = (sh: Shell): WinVolume[] => {
  const os = osOf(sh);
  return os ? volumesOfOs(os) : [];
};
export const disksOf = (sh: Shell): WinPhysDisk[] => {
  const os = osOf(sh);
  return os ? disksOfOs(os) : [];
};

// ---------------------------------------------------------------- Windows Update

const wuService = (sh: Shell) => sysOf(sh)?.win.services.find((s) => s.Name.toLowerCase() === 'wuauserv');

function windowsUpdate(sh: Shell, o: Out): void {
  const m = maintOf(sh);
  const svc = wuService(sh);
  const line = (t: string) => out(o, `│ ${t}`);
  out(o, '┌─ Impostazioni › Windows Update ─────────────────');
  if (svc && svc.StartType === 'Disabled') {
    line('Si sono verificati problemi durante l\'installazione');
    line('degli aggiornamenti. Riproveremo più tardi.');
    line('');
    line('Codice di errore: (0x80070422)');
    out(o, '└─────────────────────────────────────────────────');
    info(o, '0x80070422 vuol dire "il servizio non può partire perché è disabilitato". Il servizio di Windows Update si chiama wuauserv: controlla come parte con Get-Service.');
    return ev(o, 'wu', ['0x80070422'], false);
  }
  if (svc) svc.Status = 'Running';
  if (m.staged?.length) {
    line('Riavvio necessario');
    for (const u of m.staged) line(`  ${u.title}: in attesa di riavvio`);
    out(o, '└─────────────────────────────────────────────────');
    info(o, 'Gli aggiornamenti sono installati a metà: finiscono solo al riavvio. Finché non riavvii, il PC resta scoperto.');
    return ev(o, 'wu', ['reboot', String(m.staged.length)]);
  }
  const todo = m.pending ?? [];
  if (!todo.length) {
    line('Il dispositivo è aggiornato.');
    line('Ultimo controllo: oggi, pochi secondi fa');
    out(o, '└─────────────────────────────────────────────────');
    return ev(o, 'wu', ['uptodate']);
  }
  line('Verifica disponibilità aggiornamenti... trovati:');
  for (const u of todo) line(`  ${u.title}`);
  line('');
  line('(simulato) Scarica e installa tutto:');
  for (const u of todo) line(`  ${u.kb}: installazione completata, in attesa di riavvio`);
  line('');
  line('Riavvio necessario');
  out(o, '└─────────────────────────────────────────────────');
  info(o, 'Gli aggiornamenti cumulativi cambiano file che Windows sta usando: si completano al riavvio. Riavvia, poi controlla con Get-HotFix.');
  m.staged = [...todo];
  m.pending = [];
  ev(o, 'wu', ['installed', String(todo.length)]);
}
EXE['ms-settings:windowsupdate'] = (sh, _a, o) => windowsUpdate(sh, o);
EXE.wuapp = EXE['ms-settings:windowsupdate'];

// "start ms-settings:windowsupdate" anche in PowerShell (start è l'alias di Start-Process)
EXE.start = (sh, a, o) => {
  const t = a.find((x) => !x.startsWith('/'));
  if (!t) return;
  const k = t.toLowerCase().replace(/\.exe$/, '');
  if (EXE[k] && k !== 'start') return void EXE[k](sh, [], o);
  err(o, `Impossibile trovare '${t}'. Verificare di aver digitato il nome correttamente, quindi riprovare.`);
};

// ---------------------------------------------------------------- il riavvio: aggiornamenti e BitLocker

const baseReboot = WINHOOKS.reboot;
WINHOOKS.reboot = (sh, o) => {
  baseReboot?.(sh, o);
  const os = osOf(sh);
  const m = os?.maint;
  if (!os || !m) return;
  if (m.staged?.length) {
    info(o, '(simulato) Prima del desktop: "Configurazione degli aggiornamenti di Windows... 100%. Non spegnere il computer."');
    for (const u of m.staged) {
      if (!/^KB\d+$/.test(u.kb)) continue;
      if (!os.hotfixes.includes(u.kb)) os.hotfixes.push(u.kb);
      (m.installed ??= {})[u.kb] = 'oggi';
    }
    const cu = m.staged.find((u) => /cumulativo/i.test(u.title));
    if (cu) {
      const n = Number(os.build.split('.')[1] ?? 0);
      os.build = `${os.build.split('.')[0]}.${n + 1}`;
    }
    m.staged = [];
  }
  if (m.bitlocker?.state === 'encrypting') {
    m.bitlocker.state = 'on';
    info(o, '(simulato) Il test hardware è riuscito: il TPM ha sbloccato il disco da solo. La crittografia ha lavorato in sottofondo e, mezz\'ora dopo, è completata.');
  }
};

// ---------------------------------------------------------------- firmware (shutdown /r /fw)

WINHOOKS.firmware = (sh, o) => {
  const m = maintOf(sh);
  const d = disksOf(sh)[0];
  info(o, '(simulato) Il PC riparte dentro le impostazioni del firmware (il "BIOS"), senza dover indovinare il tasto giusto all\'accensione.');
  if ((m.firmware ?? 'UEFI') === 'UEFI') {
    if (!(m.secureBoot ?? true)) {
      m.secureBoot = true;
      info(o, 'Il firmware è già UEFI: alla voce Secure Boot scegli Enabled, salvi con F10 e riavvii.');
    } else info(o, 'Firmware UEFI, Secure Boot già attivo: non c\'è niente da cambiare. Esci senza salvare.');
    return ev(o, 'firmware', ['UEFI']);
  }
  if (d?.style !== 'GPT') {
    info(o, 'Il disco è ancora MBR: se passi a UEFI adesso, Windows non parte più ("No bootable device"). Lasci il firmware in modalità Legacy ed esci senza salvare. Prima si converte il disco con mbr2gpt.');
    return ev(o, 'firmware', ['BIOS'], false);
  }
  m.firmware = 'UEFI';
  m.secureBoot = true;
  info(o, 'Boot Mode: da Legacy (CSM) a UEFI; CSM: Disabled; Secure Boot: Enabled. Salvi con F10. Windows riparte dal disco GPT, in UEFI.');
  ev(o, 'firmware', ['UEFI']);
};

// ---------------------------------------------------------------- mbr2gpt

EXE.mbr2gpt = (sh, a, o) => {
  const l = low(a);
  const m = maintOf(sh);
  const d = disksOf(sh)[0];
  const validate = l.includes('/validate');
  const convert = l.includes('/convert');
  if (!validate && !convert) {
    out(o, 'MBR2GPT: converte un disco da MBR a GPT senza cancellare i dati.');
    out(o, 'MBR2GPT /validate|/convert [/disk:N] [/allowFullOS]');
    return ev(o, 'mbr2gpt', a, false);
  }
  if (!l.includes('/allowfullos')) {
    err(o, 'ERROR: MBR2GPT can only be used from the Windows Preinstallation Environment. Use /allowFullOS to override.');
    info(o, 'Di solito si lancia dall\'ambiente di ripristino. Da Windows acceso serve /allowFullOS.');
    return ev(o, 'mbr2gpt', [validate ? 'validate' : 'convert'], false);
  }
  out(o, `MBR2GPT: Attempting to ${validate ? 'validate' : 'convert'} disk 0`);
  out(o, 'MBR2GPT: Retrieving layout of disk');
  out(o, 'MBR2GPT: Validating layout, disk sector size is: 512 bytes');
  if (d.style === 'GPT') {
    err(o, 'Disk layout validation failed for disk 0: il disco è già GPT.');
    return ev(o, 'mbr2gpt', [validate ? 'validate' : 'convert'], false);
  }
  if (validate) {
    out(o, 'MBR2GPT: Validation completed successfully');
    info(o, 'Il disco ha al massimo tre partizioni primarie e spazio per le tabelle GPT: si può convertire senza perdere niente. Il backup però si fa lo stesso.');
    return ev(o, 'mbr2gpt', ['validate']);
  }
  out(o, 'MBR2GPT: Backing up the system partition...');
  out(o, 'MBR2GPT: Creating the EFI system partition');
  out(o, 'MBR2GPT: Installing the new boot files');
  out(o, 'MBR2GPT: Performing the layout conversion');
  out(o, 'MBR2GPT: Migrating default boot entry');
  out(o, 'MBR2GPT: Adding recovery boot entry');
  out(o, 'MBR2GPT: Fixing drive letter mapping');
  out(o, 'MBR2GPT: Conversion completed successfully');
  out(o, 'MBR2GPT: Before the new system can boot properly you need to switch the firmware to boot to UEFI mode!');
  d.style = 'GPT';
  void m;
  info(o, 'Disco convertito. Adesso il firmware va messo in UEFI, se no Windows non trova da dove partire: riavvia dentro il firmware con shutdown /r /fw /t 0.');
  ev(o, 'mbr2gpt', ['convert']);
};

// ---------------------------------------------------------------- winget

const WG_HEAD = (o: Out, avail: boolean) => {
  out(o, `${'Nome'.padEnd(26)} ${'ID'.padEnd(24)} ${'Versione'.padEnd(10)} ${avail ? 'Disponibile'.padEnd(11) + ' ' : ''}Origine`);
  out(o, '-'.repeat(avail ? 80 : 68));
};
const wgRow = (o: Out, x: WinApp, avail: boolean) =>
  out(o, `${x.name.slice(0, 26).padEnd(26)} ${x.id.slice(0, 24).padEnd(24)} ${x.ver.padEnd(10)} ${avail ? (x.avail ?? '').padEnd(11) + ' ' : ''}${x.source ?? ''}`);

function idArg(a: string[]): string | undefined {
  const l = low(a);
  const i = l.findIndex((x) => x === '--id' || x === '-id');
  if (i >= 0) return a[i + 1];
  return a.slice(1).find((x) => !x.startsWith('-'));
}

EXE.winget = (sh, a, o) => {
  const os = osOf(sh);
  const m = maintOf(sh);
  // senza un elenco preparato, le app sono quelle di Installazione applicazioni, fuori dal catalogo
  const apps: WinApp[] = (m.apps ??= (os?.apps ?? []).map((p): WinApp => ({ name: p.Name, id: `ARP\\Machine\\X64\\${p.Name.replace(/[^A-Za-z0-9]/g, '')}`, ver: p.Version, source: '' })));
  const verb = (a[0] ?? '').toLowerCase();
  if (verb === 'list') {
    WG_HEAD(o, true);
    for (const x of apps) wgRow(o, x, true);
    return ev(o, 'winget', ['list', String(apps.length)]);
  }
  if (verb === 'upgrade' || verb === 'update') {
    const all = low(a).includes('--all');
    const id = all ? undefined : idArg(a);
    const can = apps.filter((x) => x.avail && x.source);
    if (!all && !id) {
      if (!can.length) {
        out(o, 'Non sono stati trovati aggiornamenti disponibili.');
        return ev(o, 'winget', ['upgrade-list', '0']);
      }
      WG_HEAD(o, true);
      for (const x of can) wgRow(o, x, true);
      out(o, `${can.length} aggiornament${can.length === 1 ? 'o' : 'i'} disponibil${can.length === 1 ? 'e' : 'i'}.`);
      return ev(o, 'winget', ['upgrade-list', String(can.length)]);
    }
    const todo = all ? can : apps.filter((x) => x.id.toLowerCase() === id!.toLowerCase());
    if (!todo.length) {
      err(o, 'Nessun pacchetto installato corrisponde ai criteri di input.');
      return ev(o, 'winget', ['upgrade', id ?? ''], false);
    }
    for (const x of todo) {
      if (!x.avail || !x.source) {
        out(o, `Nessun aggiornamento disponibile per ${x.name}.`);
        if (!x.source) info(o, 'Questo programma non viene dal catalogo di winget: si aggiorna con l\'installatore del produttore, o con il suo supporto.');
        ev(o, 'winget', ['upgrade', x.id], false);
        continue;
      }
      out(o, `Trovato ${x.name} [${x.id}] Versione ${x.avail}`);
      out(o, 'Questa applicazione è concessa in licenza dal proprietario.');
      out(o, `Download in corso https://cdn.winget.example/${x.id.toLowerCase()}/${x.avail}/setup.exe`);
      out(o, '  ██████████████████████████████  100%');
      out(o, 'Hash del programma di installazione verificato');
      out(o, 'Avvio dell\'installazione del pacchetto in corso...');
      out(o, 'Installazione completata');
      x.ver = x.avail;
      x.avail = undefined;
      const appw = os?.apps?.find((p) => p.Name.toLowerCase().startsWith(x.name.split(' ')[0].toLowerCase()));
      if (appw) appw.Version = x.ver;
      ev(o, 'winget', ['upgrade', x.id]);
    }
    return;
  }
  if (verb === 'uninstall' || verb === 'remove') {
    const id = idArg(a);
    const q = (id ?? '').toLowerCase();
    // come winget vero: l'ID esatto, oppure una parte del nome che indichi un'app sola
    const byName = q ? apps.filter((p) => p.name.toLowerCase().includes(q)) : [];
    const x = apps.find((p) => p.id.toLowerCase() === q) ?? (byName.length === 1 ? byName[0] : undefined);
    if (!x && byName.length > 1) {
      err(o, 'Più pacchetti installati corrispondono ai criteri di input. Specifica meglio, con --id.');
      for (const p of byName) out(o, `  ${p.name} [${p.id}]`);
      return ev(o, 'winget', ['uninstall', q], false);
    }
    if (!x) {
      err(o, 'Nessun pacchetto installato corrisponde ai criteri di input.');
      return ev(o, 'winget', ['uninstall', id ?? ''], false);
    }
    out(o, `Trovato ${x.name} [${x.id}]`);
    out(o, 'Avvio della disinstallazione del pacchetto in corso...');
    out(o, 'Disinstallazione completata');
    apps.splice(apps.indexOf(x), 1);
    if (os?.apps) os.apps = os.apps.filter((p) => !p.Name.toLowerCase().startsWith(x.name.split(' ')[0].toLowerCase()));
    if (os) os.startup = os.startup.filter((s) => !s.Name.toLowerCase().startsWith(x.name.split(' ')[0].toLowerCase()));
    return ev(o, 'winget', ['uninstall', x.id]);
  }
  if (verb === 'install' || verb === 'search' || verb === 'show') {
    info(o, 'Nel gioco il catalogo di winget non è raggiungibile: si lavora sulle app già installate (list, upgrade, uninstall).');
    return ev(o, 'winget', [verb], false);
  }
  out(o, 'Gestione pacchetti di Windows');
  out(o, 'Uso: winget <comando> [<opzioni>]');
  out(o, '  list       mostra le app installate');
  out(o, '  upgrade    mostra e installa gli aggiornamenti (--id ID, oppure --all)');
  out(o, '  uninstall  disinstalla un\'app (--id ID)');
  ev(o, 'winget', a, !a.length);
};

// ---------------------------------------------------------------- Pulizia disco

EXE.cleanmgr = (sh, a, o) => {
  const os = osOf(sh);
  const m = maintOf(sh);
  const junk = m.junkGb ?? 0;
  const l = low(a);
  if (l.includes('/verylowdisk') || l.includes('/sagerun:1') || l.includes('/autoclean')) {
    if (os) os.disk.freeGb = Math.round((os.disk.freeGb + junk) * 10) / 10;
    m.junkGb = 0;
    out(o, '┌─ Pulizia disco ─────────────────────────────');
    out(o, `│ Pulizia di (C:) completata: liberati ${gb(junk)}.`);
    out(o, `│ Spazio disponibile adesso: ${gb(os?.disk.freeGb ?? 0)}`);
    out(o, '└─────────────────────────────────────────────');
    return ev(o, 'cleanmgr', [String(junk)]);
  }
  const parts: [string, number][] = [
    ['File temporanei', junk * 0.35],
    ['Cestino', junk * 0.2],
    ['File di Windows Update già installati', junk * 0.3],
    ['Anteprime', junk * 0.05],
    ['File di ottimizzazione recapito', junk * 0.1],
  ];
  out(o, '┌─ Pulizia disco per (C:) ────────────────────');
  for (const [n, v] of parts) out(o, `│ ${n.padEnd(40)} ${gb(Math.round(v * 10) / 10).padStart(8)}`);
  out(o, `│ Spazio totale che si può liberare: ${gb(junk)}`);
  out(o, '└─────────────────────────────────────────────');
  info(o, 'Pulizia disco toglie solo file che Windows sa ricostruire o non usa più. Da riga di comando, con le scelte predefinite: cleanmgr /d C: /verylowdisk');
  ev(o, 'open', ['cleanmgr']);
};

// ---------------------------------------------------------------- robocopy

function countFiles(d: DirNode, deep: boolean): { files: number; dirs: number; bytes: number } {
  let files = 0;
  let dirs = 0;
  let bytes = 0;
  for (const c of d.children.values()) {
    if (c.type === 'file') {
      files++;
      bytes += c.content.length;
    } else if (deep) {
      dirs++;
      const r = countFiles(c, true);
      files += r.files;
      dirs += r.dirs;
      bytes += r.bytes;
    }
  }
  return { files, dirs, bytes };
}

EXE.robocopy = (sh, a, o) => {
  const l = low(a);
  const pos = a.filter((x) => !x.startsWith('/'));
  const [src, dest] = pos;
  if (!src || !dest) {
    out(o, 'ROBOCOPY origine destinazione [file] [opzioni]');
    out(o, '  /E    copia anche le sottocartelle, comprese quelle vuote');
    out(o, '  /MIR  rende la destinazione identica all\'origine: cancella quello che in origine non c\'è più');
    out(o, '  /L    solo elenco: mostra cosa farebbe, senza copiare niente');
    return ev(o, 'robocopy', a, false);
  }
  const m = maintOf(sh);
  const vols = volumesOf(sh);
  const node = /^[a-z]:/i.test(src) && !/^c:/i.test(src) ? undefined : sh.fs.get(winAbs(sh, src));
  const dl = /^([a-z]):/i.exec(dest)?.[1]?.toUpperCase();
  const list = l.includes('/l');
  const mir = l.includes('/mir');
  const deep = l.includes('/e') || l.includes('/s') || mir;
  const S = (p: string) => (p.endsWith('\\') ? p : p + '\\');
  out(o, '-------------------------------------------------------------------------------');
  out(o, '   ROBOCOPY     ::     Robust File Copy for Windows');
  out(o, '-------------------------------------------------------------------------------');
  out(o, '');
  out(o, `     Origine : ${S(src)}`);
  out(o, `Destinazione : ${S(dest)}`);
  out(o, '        File : *.*');
  out(o, `     Opzioni : *.* ${deep ? '/S /E ' : ''}${mir ? '/PURGE /MIR ' : ''}${list ? '/L ' : ''}/DCOPY:DA /COPY:DAT /R:1000000 /W:30`);
  out(o, '-------------------------------------------------------------------------------');
  if (!node || node.type !== 'dir') {
    err(o, `ERRORE 2 (0x00000002) Accesso alla directory di origine ${S(src)}`);
    err(o, 'Impossibile trovare il file specificato.');
    return ev(o, 'robocopy', [src, dest, 'nosrc'], false);
  }
  if (!dl || (dl !== 'C' && !vols.some((v) => v.letter === dl))) {
    err(o, `ERRORE 3 (0x00000003) Accesso alla directory di destinazione ${S(dest)}`);
    err(o, 'Impossibile trovare il percorso specificato.');
    info(o, 'L\'unità di destinazione non c\'è: il disco esterno è collegato? Controlla le lettere con Get-Volume o in Esplora file.');
    return ev(o, 'robocopy', [src, dest, 'nodest'], false);
  }
  const r = countFiles(node, deep);
  const key = dest.toLowerCase().replace(/\\$/, '');
  const done = m.backups?.[key] ?? 0;
  const copied = Math.max(0, r.files - done);
  if (list) out(o, `  (solo elenco: ${copied} file verrebbero copiati, nessun file è stato toccato)`);
  out(o, '');
  out(o, '-------------------------------------------------------------------------------');
  out(o, '');
  out(o, '               Totale    Copiati   Ignorati  Non corr.   NON RIUSC.    Extra');
  const row = (n: string, t: number, c: number) => out(o, `${n.padStart(12)} ${String(t).padStart(8)} ${String(c).padStart(10)} ${String(t - c).padStart(10)} ${'0'.padStart(9)} ${'0'.padStart(11)} ${'0'.padStart(8)}`);
  row('Directory:', r.dirs + 1, done ? 0 : r.dirs + 1);
  row('File:', r.files, copied);
  out(o, '');
  if (!list) {
    (m.backups ??= {})[key] = r.files;
    const v = vols.find((x) => x.letter === dl);
    if (v && copied) v.freeGb = Math.max(0, Math.round((v.freeGb - Math.max(0.1, r.bytes / 1e6)) * 10) / 10);
  }
  info(o, list ? 'Era una prova (/L): adesso lo stesso comando senza /L copia davvero.' : copied ? `Copiati ${copied} file. Se rilanci lo stesso comando, robocopy salta i file già uguali: copia solo quelli nuovi o cambiati.` : 'Niente da copiare: in destinazione i file ci sono già, uguali. È così che un backup incrementale risparmia tempo.');
  ev(o, 'robocopy', [src, dest, String(copied), list ? 'L' : mir ? 'MIR' : '']);
};

// ---------------------------------------------------------------- BitLocker (manage-bde)

const bdeKeys = (sh: Shell) => bdeKeysFor(sh.host);

/** Le chiavi BitLocker di un PC: sempre le stesse per lo stesso nome, così le missioni sanno la risposta. */
export function bdeKeysFor(host: string) {
  const r = seeded(`${host.toUpperCase()}-bitlocker`);
  const tpmId = guid(r);
  const keyId = guid(r);
  const key = Array.from({ length: 8 }, () => String(Math.floor(r() * 65536) * 11).padStart(6, '0')).join('-');
  return { tpmId, keyId, key };
}

EXE['manage-bde'] = (sh, a, o) => {
  const os = osOf(sh);
  const m = maintOf(sh);
  const l = low(a);
  const bl = (m.bitlocker ??= { state: 'off' });
  out(o, 'Crittografia unità BitLocker: Strumento di configurazione versione 10.0.26100');
  out(o, 'Copyright (C) 2013 Microsoft Corporation. Tutti i diritti riservati.');
  out(o, '');
  if (os && /home/i.test(os.edition)) {
    err(o, 'ERRORE: BitLocker non è disponibile in questa edizione di Windows.');
    info(o, `${os.edition}: niente BitLocker. Se l'hardware la supporta c'è la "Crittografia dispositivo", più semplice; altrimenti serve passare a Pro.`);
    return ev(o, 'bde', [l[0] ?? ''], false);
  }
  const vol = (l.find((x) => /^[a-z]:$/.test(x)) ?? 'c:').toUpperCase();
  if (l[0] === '-status' || l[0] === '/status' || !l.length) {
    const vs = volumesOf(sh).filter((v) => !l[1] || v.letter + ':' === vol);
    for (const v of vs) {
      const isC = v.letter === 'C';
      const st = isC ? bl.state : 'off';
      const row = (k: string, val: string) => out(o, `    ${(k + ':').padEnd(30)}${val}`);
      out(o, `Volume ${v.letter}: [${v.label}]`);
      out(o, isC ? '[Volume del sistema operativo]' : '[Volume dati]');
      out(o, '');
      row('Dimensioni', `${v.sizeGb.toFixed(2).replace('.', ',')} GB`);
      row('Versione BitLocker', st === 'off' ? 'Nessuno' : '2.0');
      row('Stato conversione', st === 'off' ? 'Completamente decrittografato' : st === 'encrypting' ? 'Crittografia in corso' : 'Completamente crittografato');
      row('Percentuale crittografata', st === 'off' ? '0,0%' : st === 'encrypting' ? '0,0%' : '100,0%');
      row('Metodo di crittografia', st === 'off' ? 'Nessuno' : 'XTS-AES 128');
      row('Stato protezione', st === 'on' ? 'Protezione attivata' : 'Protezione disattivata');
      row('Stato blocco', 'Sbloccato');
      row('Campo di identificazione', st === 'off' ? 'Nessuno' : 'Sconosciuto');
      row('Protezioni chiave', st === 'off' ? 'Nessuna trovata' : 'TPM, Password numerica');
      out(o, '');
    }
    return ev(o, 'bde-status', [bl.state]);
  }
  if (l[0] === '-on' || l[0] === '/on') {
    if (vol !== 'C:') {
      err(o, `ERRORE: nel gioco si cifra solo il disco di Windows (C:).`);
      return ev(o, 'bde-on', [vol], false);
    }
    if (bl.state !== 'off') {
      err(o, 'ERRORE: il volume C: è già crittografato o la crittografia è in corso.');
      return ev(o, 'bde-on', [vol], false);
    }
    if (m.tpm && (!m.tpm.present || !m.tpm.ready)) {
      err(o, 'ERRORE: Impossibile trovare un TPM compatibile in questo computer.');
      info(o, 'Senza TPM la chiave non ha dove stare: serve un TPM attivo, o una password o una chiavetta all\'avvio.');
      return ev(o, 'bde-on', [vol], false);
    }
    if (!l.includes('-recoverypassword') && !l.includes('-rp')) {
      err(o, 'Nel gioco non si cifra un disco senza chiave di ripristino: aggiungi -RecoveryPassword.');
      info(o, 'Senza la chiave di ripristino, il giorno che il TPM non sblocca il disco (scheda madre cambiata, aggiornamento del firmware) i dati sono persi per sempre.');
      return ev(o, 'bde-on', [vol], false);
    }
    const k = bdeKeys(sh);
    Object.assign(bl, { state: 'encrypting', ...k });
    out(o, 'Volume C: [Windows]');
    out(o, '[Volume del sistema operativo]');
    out(o, 'Protezioni chiave aggiunte:');
    out(o, '');
    out(o, '    TPM:');
    out(o, `      ID: ${k.tpmId}`);
    out(o, '      Profilo di convalida PCR: 7, 11');
    out(o, '');
    out(o, '    Password numerica:');
    out(o, `      ID: ${k.keyId}`);
    out(o, '');
    out(o, '      Password:');
    out(o, `        ${k.key}`);
    out(o, '');
    out(o, 'AZIONI NECESSARIE:');
    out(o, '');
    out(o, '    1. Salvare la password di ripristino numerica in un luogo sicuro, lontano dal computer:');
    out(o, `       ${k.key}`);
    out(o, '       Per impedire la perdita di dati, salvarla subito. Questa password garantisce');
    out(o, '       che sia possibile sbloccare il volume crittografato.');
    out(o, '');
    out(o, '    2. Riavviare il computer per eseguire un test hardware.');
    out(o, '       (Digitare "shutdown /?" per le istruzioni della riga di comando.)');
    return ev(o, 'bde-on', ['C:']);
  }
  if ((l[0] === '-protectors' || l[0] === '/protectors') && (l[1] === '-get' || l[1] === '/get')) {
    out(o, 'Volume C: [Windows]');
    out(o, 'Tutte le protezioni chiave');
    out(o, '');
    if (bl.state === 'off') {
      out(o, 'ERRORE: Impossibile trovare protezioni chiave del tipo specificato.');
      return ev(o, 'bde-get', [''], false);
    }
    out(o, '    TPM:');
    out(o, `      ID: ${bl.tpmId}`);
    out(o, '      Profilo di convalida PCR: 7, 11');
    out(o, '');
    out(o, '    Password numerica:');
    out(o, `      ID: ${bl.keyId}`);
    out(o, '      Password:');
    out(o, `        ${bl.key}`);
    return ev(o, 'bde-get', [bl.keyId ?? '']);
  }
  err(o, 'ERRORE: parametro non valido. Nel gioco: manage-bde -status, manage-bde -on C: -RecoveryPassword, manage-bde -protectors -get C:');
  ev(o, 'bde', a, false);
};
