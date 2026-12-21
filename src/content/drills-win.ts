// Simulazioni della campagna di supporto IT: ogni sfida costruisce un PC Windows diverso,
// con dati casuali, e si gioca nella sua console. Niente file nel deck: tutto sta sul PC.

import { baseProcesses, baseServices, makePc, type PcSpec, type WinOs, type WinStartup } from '../engine/winos';
import type { Shell } from '../engine/shell';
import type { ShellEvent } from '../engine/types';
import type { WinSystem } from '../engine/pwsh';
import { aclOf } from '../engine/winacl';
import { isApipa, type LanInfo } from '../engine/winnet';
import { bdeKeysFor, type WinApp } from '../engine/winmaint';
import type { Ctx, Gen, Rng } from './drills';

const FIRST = ['anna', 'bruno', 'carla', 'dario', 'elena', 'fabio', 'gina', 'irene', 'luca', 'marta', 'nico', 'olga', 'paolo', 'rita', 'sara', 'vera'];
const SHOPS = ['FORNO', 'OTTICA', 'STUDIO', 'BAR', 'SARTORIA', 'FARMACIA', 'ALBERGO', 'CASSA', 'UFFICIO', 'RECEPTION'];

/** Le versioni di Windows che si trovano sui banchi dei tecnici, con la build che le riconosce. */
export const WIN_VERSIONS = [
  { edition: 'Windows 11 Pro', version: '24H2', build: '26100.2605', ten: false },
  { edition: 'Windows 11 Home', version: '24H2', build: '26100.2605', ten: false },
  { edition: 'Windows 11 Pro', version: '23H2', build: '22631.4602', ten: false },
  { edition: 'Windows 11 Home', version: '23H2', build: '22631.4602', ten: false },
  { edition: 'Windows 10 Pro', version: '22H2', build: '19045.5247', ten: true },
  { edition: 'Windows 10 Home', version: '22H2', build: '19045.5247', ten: true },
] as const;

const MODELS = [
  ['LENOVO', 'ThinkCentre M70q', 'Intel(R) Core(TM) i5-12400T'],
  ['HP', 'ProDesk 400 G7', 'Intel(R) Core(TM) i5-10500'],
  ['Dell Inc.', 'OptiPlex 7010', 'Intel(R) Core(TM) i5-13500'],
  ['ASUSTeK', 'VivoBook 15', 'AMD Ryzen 5 5500U'],
  ['Acer', 'Aspire 5', 'Intel(R) Core(TM) i7-1165G7'],
] as const;

/** Un PC a caso: chi lo usa, che Windows ha, quanta memoria, che indirizzo. */
export function randomPc(r: Rng, over: Partial<PcSpec> & { os?: Partial<WinOs> } = {}): PcSpec {
  const user = r.pick(FIRST);
  const v = r.pick(WIN_VERSIONS);
  const [maker, model, cpu] = r.pick(MODELS);
  const ram = r.pick([4096, 8192, 16384, 32768]);
  const net = r.int(1, 9);
  const host = `PC-${r.pick(SHOPS)}-${String(r.int(1, 30)).padStart(2, '0')}`;
  const ip = `192.168.${net}.${r.int(20, 199)}`;
  const os: WinOs = {
    edition: v.edition,
    version: v.version,
    build: v.build,
    arch: '64 bit',
    manufacturer: maker,
    model,
    cpu: `${cpu} @ 2,50GHz`,
    ramMb: ram,
    ramFreeMb: Math.round(ram * (0.15 + r.next() * 0.4)),
    bios: `${maker} ${r.int(1, 2)}.${r.int(10, 40)}.0`,
    installed: `${r.int(1, 28)}/${r.int(1, 12)}/204${r.int(1, 4)}, 10:${r.int(10, 59)}:00`,
    boot: `${r.int(1, 28)}/11/2045, 08:${r.int(10, 59)}:12`,
    uptimeDays: r.int(1, 40),
    domain: 'WORKGROUP',
    owner: user,
    hotfixes: ['KB5048685', 'KB5046633'].slice(0, r.int(1, 2)),
    adapters: [
      { name: 'Ethernet', kind: 'Ethernet', desc: 'Intel(R) Ethernet Connection I219-V', mac: `3C-52-82-${r.hex(2)}-${r.hex(2)}-${r.hex(2)}`.toUpperCase(), connected: true, dhcp: true, ipv4: ip, mask: '255.255.255.0', gw: `192.168.${net}.1`, dns: [`192.168.${net}.1`], dhcpServer: `192.168.${net}.1` },
    ],
    disk: { totalGb: 476, freeGb: r.int(20, 300), label: 'Windows', serial: r.hex(8).toUpperCase() },
    startup: [
      { Name: 'Microsoft OneDrive', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Medio' },
      { Name: 'Windows Security notification', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Basso' },
    ],
    ...over.os,
  };
  const { os: _o, ...rest } = over;
  void _o;
  return { hostname: host, user, ...rest, os };
}

/** Prepara il PC della sfida: il generatore lo costruisce, la sfida lo porta con sé. */
const pcOf = (spec: PcSpec): WinSystem => makePc(spec);

// ---------------------------------------------------------------- W1 · il banco del tecnico

export const GW1: Gen[] = [
  {
    id: 'w-edizione',
    dirName: 'pc',
    make: (c: Ctx) => {
      const spec = randomPc(c.r);
      const ask = c.lv === 1 ? 'edition' : c.r.pick(['edition', 'version', 'family'] as const);
      const os = spec.os;
      const answer = ask === 'edition' ? [os.edition.replace('Windows ', '').replace(/^1[01] /, ''), os.edition] : ask === 'version' ? [os.version] : [os.edition.includes(' 10 ') ? '10' : '11', os.edition.includes(' 10 ') ? 'windows 10' : 'windows 11'];
      return {
        title: 'Che Windows è?',
        prompt:
          ask === 'edition'
            ? `Prima di cercare una soluzione devi sapere su cosa lavori. Qual è l'**edizione** di Windows di questo PC (Home, Pro...)? Inviala con \`flag\`.`
            : ask === 'version'
              ? `Qual è la **versione** di Windows di questo PC (nel formato 23H2, 24H2...)? Inviala con \`flag\`.`
              : `Questo PC ha Windows **10 o 11**? Invia il numero con \`flag\`.`,
        hints: ['La finestra "Informazioni su Windows" mostra edizione, versione e build.', 'winver'],
        answer: answer.map((a) => a.toLowerCase()),
        solve: ['winver'],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-ram',
    dirName: 'pc',
    make: (c: Ctx) => {
      const spec = randomPc(c.r);
      const ask = c.r.pick(['ram', 'model', 'host'] as const);
      const os = spec.os;
      const mb = String(os.ramMb).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return {
        title: 'La carta d\'identità',
        prompt:
          ask === 'ram'
            ? `Il cliente chiede se il PC regge il nuovo gestionale, che vuole almeno 8 GB di memoria. Quanta **memoria fisica totale** ha il PC, in MB come la scrive Windows? Inviala con \`flag\`.`
            : ask === 'model'
              ? `Per ordinare il pezzo di ricambio serve il **modello** del PC (non il produttore). Invialo con \`flag\`.`
              : `Il ticket deve dire su quale PC hai lavorato. Qual è il **nome** del computer? Invialo con \`flag\`.`,
        hints: ['Un solo comando mostra nome, sistema, produttore, modello e memoria.', 'systeminfo'],
        answer: ask === 'ram' ? [mb, String(os.ramMb), `${mb} mb`] : ask === 'model' ? [os.model.toLowerCase()] : [spec.hostname.toLowerCase()],
        solve: ['systeminfo'],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-ip',
    dirName: 'pc',
    make: (c: Ctx) => {
      const spec = randomPc(c.r);
      const ad = spec.os.adapters[0];
      const ask = c.r.pick(['ip', 'gw'] as const);
      return {
        title: 'L\'indirizzo',
        prompt: ask === 'ip' ? `Il collega al telefono ti chiede l'**indirizzo IPv4** di questo PC, per raggiungerlo in assistenza remota. Invialo con \`flag\`.` : `Qual è il **gateway predefinito** di questo PC, cioè il router a cui manda tutto il traffico verso fuori? Invialo con \`flag\`.`,
        hints: ['Il comando che mostra la configurazione di rete di Windows finisce con "config".', 'ipconfig'],
        answer: [ask === 'ip' ? ad.ipv4! : ad.gw!],
        solve: ['ipconfig'],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-bloccato',
    dirName: 'pc',
    make: (c: Ctx) => {
      const name = c.r.pick(['PrintBridge', 'ScanHelper', 'GestionaleSync', 'CassaLink', 'PdfMaker']);
      const id = c.r.int(4100, 9800);
      const procs = baseProcesses();
      procs.push({ Name: name, Id: id, CPU: 4210.5, WS: c.r.int(300, 900), Path: `C:\\Program Files\\${name}\\${name}.exe`, Parent: 'explorer', CommandLine: `"C:\\Program Files\\${name}\\${name}.exe"`, Company: `${name} Srl`, Load: c.r.int(88, 98), Hung: true });
      procs.push({ Name: 'chrome', Id: c.r.int(1200, 4000), CPU: 300.2, WS: 410, Path: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', Parent: 'explorer', CommandLine: 'chrome.exe', Company: 'Google LLC', Load: 2.1 });
      const spec = randomPc(c.r, { processes: procs });
      return {
        title: 'Il programma piantato',
        prompt: `Il PC è lentissimo e un programma non risponde più. Trova il processo che usa quasi tutta la CPU e **chiudilo**. L'utente ha già salvato il lavoro.`,
        hints: ['Gestione attività ordina i processi per CPU; tasklist ti dà il PID.', `taskkill /PID ${id} /F`],
        check: (ev: ShellEvent) => ev.type === 'command' && ev.name === 'win:killed' && ev.args[0] === name,
        solve: ['taskmgr', `taskkill /PID ${id} /F`],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-file',
    dirName: 'pc',
    make: (c: Ctx) => {
      const code = `${c.r.pick(['FT', 'PR', 'OR', 'CT'])}-${c.r.int(1000, 9999)}`;
      const folder = c.r.pick(['Fatture', 'Clienti', 'Ordini', 'Contratti']);
      const sub = c.lv === 1 ? '' : `\\${c.r.pick(['2045', 'Archivio', 'Vecchi'])}`;
      const file = c.r.pick(['riepilogo', 'promemoria', 'scadenze']) + '.txt';
      const spec0 = randomPc(c.r);
      const u = spec0.user;
      const spec = { ...spec0, files: { [`Users\\${u}\\Documents\\${folder}${sub}\\${file}`]: `Codice pratica: ${code}\nDa richiamare entro venerdì.\n`, [`Users\\${u}\\Documents\\${folder}\\leggimi.txt`]: 'Qui ci sono solo le pratiche aperte.\n', [`Users\\${u}\\Documents\\lista spesa.txt`]: 'pane, caffè\n' } };
      return {
        title: 'Il file perso',
        prompt: `L'utente ha salvato "da qualche parte nei Documenti" un file chiamato \`${file}\`, e gli serve il **codice pratica** scritto dentro. Trovalo, leggilo e invia il codice con \`flag\`.`,
        hints: ['tree /f mostra tutte le cartelle e i file; type legge un file di testo.', `type "C:\\Users\\${u}\\Documents\\${folder}${sub}\\${file}"`],
        answer: [code.toLowerCase()],
        solve: [`tree /f C:\\Users\\${u}\\Documents`, `type "C:\\Users\\${u}\\Documents\\${folder}${sub}\\${file}"`],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-copia',
    dirName: 'pc',
    make: (c: Ctx) => {
      const file = c.r.pick(['Preventivo cucina.txt', 'Menu autunno.txt', 'Orari estate.txt', 'Listino 2046.txt']);
      const spec0 = randomPc(c.r);
      const u = spec0.user;
      const spec = { ...spec0, files: { [`Users\\${u}\\Documents\\Lavoro\\${file}`]: 'bozza definitiva\n' } };
      const dest = `/Users/${u}/Desktop/${file}`;
      return {
        title: 'Sul Desktop, per favore',
        prompt: `L'utente vuole trovare il file \`${file}\` (è nella cartella Lavoro, dentro Documenti) **sul Desktop**, senza toglierlo da dove sta. Fai una copia.`,
        hints: ['copy origine destinazione; i nomi con gli spazi vanno tra virgolette.', `copy "C:\\Users\\${u}\\Documents\\Lavoro\\${file}" C:\\Users\\${u}\\Desktop`],
        state: (sh: Shell) => {
          const pc = (sh.system as WinSystem | null) ?? null;
          return !!pc?.fs.get(dest) && !!pc.fs.get(`/Users/${u}/Documents/Lavoro/${file}`);
        },
        solve: [`copy "C:\\Users\\${u}\\Documents\\Lavoro\\${file}" C:\\Users\\${u}\\Desktop`],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
];


// ---------------------------------------------------------------- W2 · PowerShell da zero

const APPS = [
  ['GestioNet', 'GestioNet Srl'],
  ['MagazzinoPro', 'MagazzinoPro Srl'],
  ['CassaLink', 'CassaLink Srl'],
  ['ArchivioDocs', 'ArchivioDocs Srl'],
  ['FotoStudio', 'FotoStudio Srl'],
] as const;

const chromeProc = (id: number, ws: number) => ({ Name: 'chrome', Id: id, CPU: 40 + ws / 10, WS: ws, Path: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', Parent: 'explorer', CommandLine: 'chrome.exe', Company: 'Google LLC', Load: 0.4 });

export const GW2: Gen[] = [
  {
    id: 'w-ps-memoria',
    dirName: 'pc',
    make: (c: Ctx) => {
      const procs = baseProcesses();
      const apps = c.r.shuffle(APPS).slice(0, 3);
      const sizes = c.r.shuffle([2100, 1450, 980]);
      apps.forEach(([n, co], i) => procs.push({ Name: n, Id: 4000 + i * 211, CPU: 300 + i * 77, WS: sizes[i], Path: `C:\\Program Files\\${n}\\${n}.exe`, Parent: 'explorer', CommandLine: `${n}.exe`, Company: co, Load: 1 }));
      procs.push(chromeProc(5200, 420));
      const top = apps[sizes.indexOf(2100)][0];
      const spec = randomPc(c.r, { processes: procs });
      return {
        title: 'Chi si mangia la memoria',
        prompt: `Il PC è lento e la memoria libera è quasi finita. Quale processo occupa **più memoria**? Invia il suo nome con \`flag\`.`,
        hints: ['Ordina i processi per la proprietà della memoria, dal più grande.', 'Get-Process | Sort-Object WS -Descending | Select-Object -First 3'],
        answer: [top.toLowerCase(), `${top.toLowerCase()}.exe`],
        solve: ['Get-Process | Sort-Object WS -Descending | Select-Object -First 3'],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-ps-conta',
    dirName: 'pc',
    make: (c: Ctx) => {
      const procs = baseProcesses();
      const n = c.r.int(3, 9);
      for (let i = 0; i < n; i++) procs.push(chromeProc(5000 + i * 37, c.r.int(150, 450)));
      const extra = c.lv > 1 ? c.r.int(2, 4) : 0;
      for (let i = 0; i < extra; i++) procs.push({ ...chromeProc(7000 + i, 90), Name: 'chromedriver', Path: 'C:\\Tools\\chromedriver.exe', CommandLine: 'chromedriver.exe', Company: 'Google LLC' });
      const spec = randomPc(c.r, { processes: procs });
      return {
        title: 'Quanti sono',
        prompt: `L'utente giura di avere "solo due schede aperte". Quanti processi si chiamano esattamente **chrome**? Invia il numero con \`flag\`.`,
        hints: ['Get-Process -Name prende solo i processi con quel nome; poi si contano.', 'Get-Process -Name chrome | Measure-Object'],
        answer: [String(n)],
        solve: ['Get-Process -Name chrome | Measure-Object'],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-ps-appdata',
    dirName: 'pc',
    make: (c: Ctx) => {
      const bad = c.r.pick(['updater', 'svchelper', 'syncsvc', 'winhost', 'taskagent']);
      const folder = c.r.pick(['SysCache', 'WinUpdate', 'Microsoft32', 'SystemData']);
      const procs = baseProcesses();
      const spec0 = randomPc(c.r);
      const u = spec0.user;
      procs.push({ Name: 'OneDrive', Id: 3880, CPU: 30.1, WS: 110, Path: `C:\\Users\\${u}\\AppData\\Local\\Microsoft\\OneDrive\\OneDrive.exe`, Parent: 'explorer', CommandLine: 'OneDrive.exe /background', Company: 'Microsoft Corporation', Load: 0.2 });
      procs.push(chromeProc(5300, 300));
      const id = c.r.int(5400, 9800);
      procs.push({ Name: bad, Id: id, CPU: 512.4, WS: 80, Path: `C:\\Users\\${u}\\AppData\\Roaming\\${folder}\\${bad}.exe`, Parent: 'explorer', CommandLine: `"C:\\Users\\${u}\\AppData\\Roaming\\${folder}\\${bad}.exe" -silent`, Company: '', Load: 0.8 });
      const ask = c.lv === 1 ? 'name' : c.r.pick(['name', 'id'] as const);
      return {
        title: 'L\'ospite in AppData',
        prompt: ask === 'name' ? `Tra i processi che partono da una cartella **AppData** ce n'è uno senza produttore, in una cartella dal nome finto. Invia il suo **nome** con \`flag\`.` : `Tra i processi che partono da una cartella **AppData** ce n'è uno senza produttore. Per la segnalazione serve il suo **Id**: invialo con \`flag\`.`,
        hints: ['Where-Object con -like \'*AppData*\' sulla proprietà Path; poi guarda Company.', "Get-Process | Where-Object { $_.Path -like '*AppData*' } | Select-Object Name,Id,Path,Company"],
        answer: ask === 'name' ? [bad, `${bad}.exe`] : [String(id)],
        solve: ["Get-Process | Where-Object { $_.Path -like '*AppData*' } | Select-Object Name,Id,Path,Company"],
        pc: pcOf({ ...spec0, processes: procs }),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-ps-servizio',
    dirName: 'pc',
    make: (c: Ctx) => {
      const pick = c.r.pick([
        ['Spooler', 'la stampa non funziona per nessun programma'],
        ['Dnscache', 'i siti non si aprono, ma la rete sembra collegata'],
        ['W32Time', 'l\'orologio del PC è indietro di dieci minuti'],
      ] as const);
      const [name, symptom] = pick;
      const disabled = c.lv > 1;
      const services = baseServices().map((x) => (x.Name === name ? { ...x, Status: 'Stopped', StartType: disabled ? 'Disabled' : 'Automatic' } : x));
      services.push({ Name: 'Fax', DisplayName: 'Fax', Status: 'Stopped', StartType: 'Manual' });
      const spec = randomPc(c.r, { services });
      return {
        title: 'Il servizio fermo',
        prompt: `Il cliente dice che ${symptom}. Trova il servizio **fermo** che serve e **rimettilo in funzione**, in modo che riparta anche alla prossima accensione.`,
        hints: ['Get-Service filtrato su Status Stopped; Select-Object per vedere lo StartType.', disabled ? `Set-Service -Name ${name} -StartupType Automatic; poi Start-Service -Name ${name}` : `Start-Service -Name ${name}`],
        state: (sh: Shell) => {
          const s = (sh.system as WinSystem | null)?.win.services.find((x) => x.Name === name);
          return s?.Status === 'Running' && s.StartType === 'Automatic';
        },
        solve: disabled ? ['Get-Service | Where-Object Status -eq Stopped', `Set-Service -Name ${name} -StartupType Automatic`, `Start-Service -Name ${name}`] : ['Get-Service | Where-Object Status -eq Stopped', `Start-Service -Name ${name}`],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-ps-ordina',
    dirName: 'pc',
    make: (c: Ctx) => {
      const ext = c.r.pick(['pdf', 'jpg', 'xlsx']);
      const folder = { pdf: 'Documenti PDF', jpg: 'Foto', xlsx: 'Fogli' }[ext];
      const n = c.r.int(3, 6);
      const spec0 = randomPc(c.r);
      const u = spec0.user;
      const files: Record<string, string> = {};
      for (let i = 1; i <= n; i++) files[`Users\\${u}\\Downloads\\file_${c.r.hex(3)}_${i}.${ext}`] = 'contenuto\n';
      files[`Users\\${u}\\Downloads\\setup.exe`] = 'MZ\n';
      files[`Users\\${u}\\Downloads\\appunti.txt`] = 'appunti\n';
      const dest = `/Users/${u}/Documents/${folder}`;
      return {
        title: 'Metti in ordine',
        prompt: `I Download di ${u} sono un caos. Crea la cartella **${folder}** dentro Documents e spostaci **tutti i file .${ext}** dei Download. Gli altri file restano dove sono.`,
        hints: ['New-Item -ItemType Directory, poi Move-Item con l\'asterisco e -Destination.', `New-Item -ItemType Directory -Path "Documents\\${folder}"; poi Move-Item Downloads\\*.${ext} -Destination "Documents\\${folder}"`],
        state: (sh: Shell) => {
          const pc = sh.system as WinSystem | null;
          const d = pc?.fs.get(dest);
          const dl = pc?.fs.get(`/Users/${u}/Downloads`);
          if (d?.type !== 'dir' || dl?.type !== 'dir') return false;
          const moved = [...d.children.keys()].filter((k) => k.endsWith(`.${ext}`)).length;
          const left = [...dl.children.keys()];
          return moved === n && !left.some((k) => k.endsWith(`.${ext}`)) && left.includes('setup.exe') && left.includes('appunti.txt');
        },
        solve: [`New-Item -ItemType Directory -Path "C:\\Users\\${u}\\Documents\\${folder}"`, `Move-Item C:\\Users\\${u}\\Downloads\\*.${ext} -Destination "C:\\Users\\${u}\\Documents\\${folder}"`],
        pc: pcOf({ ...spec0, files }),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-ps-pulizia',
    dirName: 'pc',
    make: (c: Ctx) => {
      const spec0 = randomPc(c.r);
      const u = spec0.user;
      const n = c.r.int(2, 5);
      const files: Record<string, string> = {};
      for (let i = 1; i <= n; i++) files[`Users\\${u}\\Downloads\\install_${i}.tmp`] = 'temporaneo\n';
      const keep = c.r.pick(['contratto.pdf', 'preventivo.docx', 'foto ferie.jpg']);
      files[`Users\\${u}\\Downloads\\${keep}`] = 'documento del cliente\n';
      if (c.lv > 1) files[`Users\\${u}\\Downloads\\template.tmpl`] = 'modello del gestionale\n';
      return {
        title: 'Via i temporanei',
        prompt: `Il disco è quasi pieno. Cancella dai Download **solo i file .tmp** delle installazioni. Tutto il resto è del cliente e deve restare. Prima di cancellare, guarda cosa prende il filtro.`,
        hints: ['Remove-Item con l\'asterisco; prima con -WhatIf per vedere l\'elenco.', `Remove-Item C:\\Users\\${u}\\Downloads\\*.tmp -WhatIf; poi senza -WhatIf`],
        state: (sh: Shell) => {
          const dl = (sh.system as WinSystem | null)?.fs.get(`/Users/${u}/Downloads`);
          if (dl?.type !== 'dir') return false;
          const left = [...dl.children.keys()];
          return !left.some((k) => k.endsWith('.tmp')) && left.includes(keep) && (c.lv === 1 || left.includes('template.tmpl'));
        },
        solve: [`Remove-Item C:\\Users\\${u}\\Downloads\\*.tmp -WhatIf`, `Remove-Item C:\\Users\\${u}\\Downloads\\*.tmp`],
        pc: pcOf({ ...spec0, files }),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-ps-alias',
    dirName: 'pc',
    make: (c: Ctx) => {
      const [al, full] = c.r.pick([
        ['gci', 'get-childitem'],
        ['gsv', 'get-service'],
        ['gps', 'get-process'],
        ['sls', 'select-string'],
        ['gm', 'get-member'],
        ['gc', 'get-content'],
        ['ni', 'new-item'],
        ['ri', 'remove-item'],
      ] as const);
      const spec = randomPc(c.r);
      return {
        title: 'Il nome corto',
        prompt: `In uno script trovato sul PC c'è scritto \`${al}\`. Nel ticket va il nome completo: quale cmdlet c'è dietro? Invialo con \`flag\`.`,
        hints: ['Il cmdlet che traduce gli alias si chiama come loro.', `Get-Alias ${al}`],
        answer: [full],
        solve: [`Get-Alias ${al}`],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
];

// ---------------------------------------------------------------- W3 · utenti, gruppi e permessi

const acct = (Name: string, Enabled: boolean, LastLogon: string, Description = '') => ({ Name, Enabled, LastLogon, Description });
const grp = (host: string, names: string[]) => names.map((n) => ({ ObjectClass: 'User', Name: `${host}\\${n}`, PrincipalSource: 'Local' }));
const winSys = (sh: Shell) => sh.system as WinSystem | null;
const DATA_DIRS = [
  ['Clienti', 'le schede dei clienti'],
  ['Paghe', 'le buste paga'],
  ['Contratti', 'i contratti firmati'],
  ['Cartelle cliniche', 'le cartelle cliniche'],
] as const;
const TEAMS = ['Segreteria', 'Amministrazione', 'Ufficio', 'Banco'];

/** Un PC con alcuni account di persone, uno dei quali di chi se n'è andato. */
function peoplePc(c: Ctx) {
  const spec0 = randomPc(c.r);
  const host = spec0.hostname;
  const names = c.r.shuffle(FIRST.filter((n) => n !== spec0.user)).slice(0, 4);
  const [gone, ...staff] = names;
  const team = c.r.pick(TEAMS);
  const users = [
    acct('Administrator', false, '', "Account predefinito per l'amministrazione del computer"),
    acct('Guest', false, '', "Account predefinito per l'accesso guest al computer"),
    acct(spec0.user, true, '03/12/2045 08:10:00', 'Titolare'),
    ...staff.map((n, i) => acct(n, true, `0${i + 1}/12/2045 09:1${i}:00`)),
    acct(gone, true, `${c.r.int(10, 28)}/0${c.r.int(3, 7)}/2045 17:30:00`),
  ];
  const groups: Record<string, { ObjectClass: string; Name: string; PrincipalSource: string }[]> = {
    Administrators: grp(host, ['Administrator', spec0.user]),
    Users: grp(host, [...staff, gone]),
    Guests: grp(host, ['Guest']),
    [team]: grp(host, staff.slice(0, 2)),
  };
  return { spec0, host, gone, staff, team, users, groups };
}

export const GW3: Gen[] = [
  {
    id: 'w-account-ex',
    dirName: 'pc',
    make: (c: Ctx) => {
      const p = peoplePc(c);
      const spec = { ...p.spec0, users: p.users, groups: p.groups };
      const told = c.lv === 1;
      return {
        title: 'Chi se n\'è andato',
        prompt: told
          ? `**${p.gone}** non lavora più qui da mesi. Chiudi il suo accesso al PC, **senza cancellare** l'account: i suoi file servono ancora.`
          : `Una persona ha lasciato il lavoro mesi fa, ma il suo account è ancora attivo. Trovala dall'**ultimo accesso** e chiudi il suo accesso al PC, **senza cancellare** l'account.`,
        hints: told ? ['net user NOME con l\'opzione che rende l\'account non attivo.', `net user ${p.gone} /active:no`] : ['Guarda le schede con net user NOME: la riga "Ultimo accesso".', `net user ${p.gone} /active:no`],
        state: (sh: Shell) => {
          const s = winSys(sh);
          const u = s?.win.users.find((x) => x.Name === p.gone);
          return !!u && !u.Enabled && !!s?.win.users.filter((x) => p.staff.includes(x.Name)).every((x) => x.Enabled);
        },
        solve: ['net user', `net user ${p.gone}`, `net user ${p.gone} /active:no`],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-ospite',
    dirName: 'pc',
    make: (c: Ctx) => {
      const p = peoplePc(c);
      p.users[1] = acct('Guest', true, `${c.r.int(1, 28)}/11/2045 2${c.r.int(0, 3)}:0${c.r.int(0, 9)}:00`, "Account predefinito per l'accesso guest al computer");
      const spec = { ...p.spec0, users: p.users, groups: p.groups };
      const ask = c.r.pick(['attivo', 'ora'] as const);
      const guest = p.users[1];
      return ask === 'attivo' && c.lv > 1
        ? {
            title: 'L\'ospite',
            prompt: `Controlla l'account ospite del PC. A che **ora** è stato usato l'ultima volta? Invia l'ora (hh:mm) con \`flag\`.`,
            hints: ['net user seguito dal nome dell\'ospite.', 'net user Guest'],
            answer: [guest.LastLogon.split(' ')[1].slice(0, 5), guest.LastLogon.split(' ')[1]],
            solve: ['net user Guest'],
            pc: pcOf(spec),
            console: 'cmd',
          }
        : {
            title: 'Porta aperta',
            prompt: `Su questo PC c'è un account che entra **senza password** ed è rimasto attivo. Disattivalo.`,
            hints: ['È l\'account ospite di Windows.', 'net user Guest /active:no'],
            state: (sh: Shell) => winSys(sh)?.win.users.find((x) => x.Name === 'Guest')?.Enabled === false,
            solve: ['net user Guest', 'net user Guest /active:no'],
            pc: pcOf(spec),
            console: 'cmd',
          };
    },
  },
  {
    id: 'w-admin',
    dirName: 'pc',
    make: (c: Ctx) => {
      const p = peoplePc(c);
      const shared = c.r.pick(['cassa', 'banco', 'reception', 'magazzino']);
      p.users.push(acct(shared, true, '03/12/2045 09:00:00', 'Account condiviso dal personale'));
      p.groups.Administrators.push(...grp(p.host, [shared]));
      const spec = { ...p.spec0, users: p.users, groups: p.groups };
      return {
        title: 'Troppi amministratori',
        prompt: `Tra gli amministratori del PC c'è un **account condiviso** dal personale. Toglilo dal gruppo, **senza cancellarlo**: deve diventare un utente standard. Il titolare resta amministratore.`,
        hints: ['Get-LocalGroupMember -Group Administrators, poi il cmdlet con il verbo Remove.', `Remove-LocalGroupMember -Group Administrators -Member ${shared}`],
        state: (sh: Shell) => {
          const s = winSys(sh);
          const adm = s?.win.groups.Administrators ?? [];
          const has = (n: string) => adm.some((m) => m.Name.toLowerCase().endsWith('\\' + n.toLowerCase()));
          return !has(shared) && has(p.spec0.user) && !!s?.win.users.some((u) => u.Name === shared);
        },
        solve: ['Get-LocalGroupMember -Group Administrators', `Remove-LocalGroupMember -Group Administrators -Member ${shared}`],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-ntfs',
    dirName: 'pc',
    make: (c: Ctx) => {
      const p = peoplePc(c);
      const [dir, what] = c.r.pick(DATA_DIRS);
      const abs = `/Dati/${dir}`;
      const spec = {
        ...p.spec0,
        users: p.users,
        groups: p.groups,
        files: { [`Dati\\${dir}\\elenco.txt`]: 'dati riservati\n' },
        acls: { [abs]: { aces: [{ who: 'Everyone', rights: 'F' as const, inherit: true }] } },
      };
      const q = dir.includes(' ') ? `"C:\\Dati\\${dir}"` : `C:\\Dati\\${dir}`;
      return {
        title: 'Aperta a tutti',
        prompt: `In \`C:\\Dati\\${dir}\` ci sono ${what}, e chiunque entri nel PC li può cambiare. Dai la **modifica** al gruppo **${p.team}** (anche su file e sottocartelle) e togli il permesso dato a tutti.`,
        hints: ['Prima icacls con /grant GRUPPO:(OI)(CI)M, poi /remove.', `icacls ${q} /grant ${p.team}:(OI)(CI)M; poi icacls ${q} /remove Everyone`],
        state: (sh: Shell) => {
          const s = winSys(sh);
          if (!s) return false;
          const a = aclOf(s, abs);
          return !a.some((x) => x.who === 'Everyone') && a.some((x) => x.who.toLowerCase().endsWith('\\' + p.team.toLowerCase()) && x.rights === 'M' && !x.deny);
        },
        solve: [`icacls ${q}`, `icacls ${q} /grant ${p.team}:(OI)(CI)M`, `icacls ${q} /remove Everyone`],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-ntfs-leggi',
    dirName: 'pc',
    make: (c: Ctx) => {
      const p = peoplePc(c);
      const [dir] = c.r.pick(DATA_DIRS);
      const abs = `/Dati/${dir}`;
      const right = c.r.pick(['M', 'RX', 'R', 'F'] as const);
      const inherited = c.lv > 1;
      const spec = {
        ...p.spec0,
        users: p.users,
        groups: p.groups,
        files: { [`Dati\\${dir}\\elenco.txt`]: 'dati\n' },
        acls: inherited
          ? { '/Dati': { aces: [{ who: `${p.host}\\${p.team}`, rights: right, inherit: true }] } }
          : { [abs]: { aces: [{ who: `${p.host}\\${p.team}`, rights: right, inherit: true }] } },
      };
      const q = dir.includes(' ') ? `"C:\\Dati\\${dir}"` : `C:\\Dati\\${dir}`;
      return {
        title: 'Che permesso ha',
        prompt: inherited
          ? `Che permesso ha il gruppo **${p.team}** su \`C:\\Dati\\${dir}\`? Invia la sigla (F, M, RX, R o W) con \`flag\`. Poi pensa: da dove arriva?`
          : `Che permesso ha il gruppo **${p.team}** su \`C:\\Dati\\${dir}\`? Invia la sigla (F, M, RX, R o W) con \`flag\`.`,
        hints: ['icacls seguito dal percorso; il permesso è l\'ultima parentesi della riga.', `icacls ${q}`],
        answer: [right.toLowerCase()],
        solve: [`icacls ${q}`],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-share',
    dirName: 'pc',
    make: (c: Ctx) => {
      const p = peoplePc(c);
      const [dir, what] = c.r.pick(DATA_DIRS);
      const name = dir.replace(/ .*/, '');
      const spec = {
        ...p.spec0,
        users: p.users,
        groups: p.groups,
        files: { [`Dati\\${dir}\\elenco.txt`]: 'dati\n' },
        shares: [{ Name: name, Path: `C:\\Dati\\${dir}`, Description: what, access: [{ who: 'Everyone', right: 'Full' as const }] }],
      };
      return {
        title: 'Condivisa con tutti',
        prompt: `La condivisione **${name}** (${what}) dà a tutti il controllo completo dalla rete. Dai **Change** al gruppo **${p.team}** e togli l'accesso a tutti gli altri. Senza lasciare la condivisione vuota, neanche per un attimo.`,
        hints: ['Prima Grant-SmbShareAccess, poi Revoke-SmbShareAccess, con -Force.', `Grant-SmbShareAccess -Name ${name} -AccountName ${p.team} -AccessRight Change -Force; poi Revoke-SmbShareAccess -Name ${name} -AccountName Everyone -Force`],
        state: (sh: Shell) => {
          const x = winSys(sh)?.win.shares?.find((y) => y.Name === name);
          return !!x && !x.access.some((a) => a.who === 'Everyone') && x.access.some((a) => a.who.toLowerCase().endsWith('\\' + p.team.toLowerCase()) && a.right === 'Change');
        },
        solve: [`Get-SmbShareAccess -Name ${name}`, `Grant-SmbShareAccess -Name ${name} -AccountName ${p.team} -AccessRight Change -Force`, `Revoke-SmbShareAccess -Name ${name} -AccountName Everyone -Force`],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-share-nascosta',
    dirName: 'pc',
    make: (c: Ctx) => {
      const p = peoplePc(c);
      const [dir, what] = c.r.pick(DATA_DIRS);
      const hidden = dir.replace(/ .*/, '') + '$';
      const spec = {
        ...p.spec0,
        users: p.users,
        groups: p.groups,
        files: { [`Dati\\${dir}\\elenco.txt`]: 'dati\n', 'Dati\\Pubblico\\avvisi.txt': 'avvisi\n' },
        shares: [
          { Name: 'Pubblico', Path: 'C:\\Dati\\Pubblico', Description: 'Avvisi per tutti', access: [{ who: 'Everyone', right: 'Read' as const }] },
          { Name: hidden, Path: `C:\\Dati\\${dir}`, Description: '', access: [{ who: 'Everyone', right: 'Read' as const }] },
        ],
      };
      return {
        title: 'Quella che non si vede',
        prompt: `Sfogliando la rete si vede solo la condivisione Pubblico. Ma il PC ne ha un'altra, **nascosta** e creata a mano, con ${what}. Trovala e invia il suo nome con \`flag\`.`,
        hints: ['net share o Get-SmbShare: le nascoste finiscono con $. C$, ADMIN$ e IPC$ sono di Windows.', 'Get-SmbShare'],
        answer: [hidden.toLowerCase()],
        solve: ['Get-SmbShare'],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
];

// ---------------------------------------------------------------- W4 · la rete vista dal supporto

const WEB = {
  'portale.fornitori.nc': { ip: '31.14.22.8', ms: 18, internet: true, ports: [443], hops: ['10.64.0.1', '172.16.20.9', '31.14.0.1'] },
  'catasto.nc': { ip: '41.22.10.5', ms: 22, internet: true, ports: [443], hops: ['10.64.0.1', '172.16.20.9', '41.22.0.1'] },
};

/** Un PC a caso con la sua piccola rete: router, siti su Internet e quello che serve alla sfida. */
function lanPc(c: Ctx, hosts: LanInfo['hosts'] = {}, extra: Partial<LanInfo> = {}) {
  const spec = randomPc(c.r);
  const ad = spec.os.adapters[0];
  const gw = ad.gw!;
  const lan: LanInfo = {
    hosts: { router: { ip: gw, ms: 1, ports: [80] }, ...WEB, ...hosts },
    dnsUp: [gw],
    dhcp: { ip: ad.ipv4!, mask: '255.255.255.0', gw, dns: [gw], server: gw },
    profile: 'Private',
    networkName: 'Rete',
    ...extra,
  };
  spec.os.lan = lan;
  const base = gw.replace(/\.1$/, '.');
  return { spec, ad, gw, base, lan };
}
const osOfSh = (sh: Shell) => winSys(sh)?.os as WinOs | undefined;
const PRINTERS = ['Stampante segreteria', 'Laser ufficio', 'Stampante cassa', 'Multifunzione sala'];
const SHARES = ['Documenti', 'Pratiche', 'Archivio', 'Scansioni'];

export const GW4: Gen[] = [
  {
    id: 'w-apipa',
    dirName: 'pc',
    make: (c: Ctx) => {
      const p = lanPc(c);
      const want = p.ad.ipv4!;
      p.ad.ipv4 = `169.254.${c.r.int(2, 250)}.${c.r.int(2, 250)}`;
      p.ad.mask = '255.255.0.0';
      p.ad.gw = undefined;
      p.ad.dns = [];
      const told = c.lv === 1;
      return {
        title: 'Senza indirizzo',
        prompt: told
          ? `Stanotte è mancata la corrente e il PC si è acceso prima del router: ha un indirizzo **169.254**, quindi il DHCP non gli ha risposto. Ora il router è acceso. Fai chiedere al PC un indirizzo nuovo.`
          : `"Non va niente, né internet né la stampante." Guarda che indirizzo ha il PC e, se serve, fagliene chiedere uno nuovo al server DHCP.`,
        hints: ['ipconfig mostra l\'indirizzo. Se comincia con 169.254, il DHCP non ha risposto.', 'ipconfig /release e poi ipconfig /renew'],
        state: (sh: Shell) => {
          const a = osOfSh(sh)?.adapters[0];
          return !!a?.ipv4 && !isApipa(a.ipv4) && a.ipv4 === want;
        },
        solve: ['ipconfig', 'ipconfig /release', 'ipconfig /renew'],
        pc: pcOf(p.spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-dns-manuale',
    dirName: 'pc',
    make: (c: Ctx) => {
      const p = lanPc(c);
      const dead = `${p.base}${c.r.int(200, 254)}`;
      p.ad.dns = [dead];
      p.ad.dnsManual = true;
      const fix = c.lv > 1 && c.r.next() < 0.6;
      return fix
        ? {
            title: 'Il DNS scritto a mano',
            prompt: `Il PC raggiunge gli indirizzi numerici ma non apre nessun sito per nome. Qualcuno anni fa gli ha scritto a mano un DNS che non esiste più. Riporta il DNS **in automatico**, come sugli altri PC.`,
            hints: ['Get-DnsClientServerAddress mostra il DNS; il cmdlet con il verbo Set lo cambia.', 'Set-DnsClientServerAddress -InterfaceAlias Ethernet -ResetServerAddresses'],
            state: (sh: Shell) => {
              const a = osOfSh(sh)?.adapters[0];
              return !!a && !a.dnsManual && a.dns[0] === p.gw;
            },
            solve: ['Get-DnsClientServerAddress', 'Set-DnsClientServerAddress -InterfaceAlias Ethernet -ResetServerAddresses'],
            pc: pcOf(p.spec),
            console: 'ps',
          }
        : {
            title: 'A chi chiede i nomi',
            prompt: `I siti non si aprono per nome. Prima di cambiare qualcosa, scopri **a quale server DNS** chiede i nomi questo PC. Invia l'indirizzo con \`flag\`.`,
            hints: ['Il cmdlet ha DnsClient e ServerAddress nel nome.', 'Get-DnsClientServerAddress'],
            answer: [dead],
            solve: ['Get-DnsClientServerAddress'],
            pc: pcOf(p.spec),
            console: 'ps',
          };
    },
  },
  {
    id: 'w-profilo',
    dirName: 'pc',
    make: (c: Ctx) => {
      const p = lanPc(c, {}, { profile: 'Public', networkName: `Rete ${c.r.int(2, 5)}`, firewall: { Domain: true, Private: true, Public: true } });
      p.lan.hosts[`pc-${c.r.pick(FIRST)}`] = { ip: `${p.base}${c.r.int(30, 90)}`, ms: 1, ports: [445] };
      const ask = c.lv > 1 && c.r.next() < 0.4;
      return ask
        ? {
            title: 'Che rete crede di essere',
            prompt: `Dopo un aggiornamento il PC non vede più le cartelle dei colleghi. Controlla **che profilo** ha la rete (Private o Public) e invialo con \`flag\`.`,
            hints: ['Il cmdlet ha ConnectionProfile nel nome.', 'Get-NetConnectionProfile'],
            answer: ['public'],
            solve: ['Get-NetConnectionProfile'],
            pc: pcOf(p.spec),
            console: 'ps',
          }
        : {
            title: 'Rete di casa, non del bar',
            prompt: `Il PC è nella rete dell'ufficio, ma Windows la tratta come una rete **pubblica**: nasconde il PC e non vede le condivisioni. Imposta il profilo giusto, **senza** spegnere il firewall.`,
            hints: ['Get-NetConnectionProfile mostra il profilo; il verbo Set lo cambia con -NetworkCategory.', 'Set-NetConnectionProfile -InterfaceAlias Ethernet -NetworkCategory Private'],
            state: (sh: Shell) => {
              const os = osOfSh(sh);
              const fw = os?.lan?.firewall;
              return os?.lan?.profile === 'Private' && (!fw || Object.values(fw).every(Boolean));
            },
            solve: ['Get-NetConnectionProfile', 'Set-NetConnectionProfile -InterfaceAlias Ethernet -NetworkCategory Private'],
            pc: pcOf(p.spec),
            console: 'ps',
          };
    },
  },
  {
    id: 'w-porta',
    dirName: 'pc',
    make: (c: Ctx) => {
      const svc = c.r.pick([
        ['gestionale', 1433, 'il database del gestionale'],
        ['licenze', 27000, 'il server delle licenze'],
        ['intranet', 443, 'la intranet dell\'ufficio'],
        ['nas', 445, 'le cartelle condivise del NAS'],
      ] as const);
      const open = c.r.next() < 0.5;
      const ports = [80, 3389, ...(open ? [svc[1]] : [])];
      const name = `srv-${svc[0]}`;
      const p = lanPc(c, {});
      p.lan.hosts[name] = { ip: `${p.base}${c.r.int(2, 19)}`, ms: 1, ports };
      return {
        title: 'La porta giusta',
        prompt: `Il programma dice che ${svc[2]} non risponde. Il server **${name}** ascolta sulla porta **${svc[1]}**. La porta risponde dal PC del cliente? Invia **True** o **False** con \`flag\`.`,
        hints: ['Il ping non basta: prova la porta con Test-NetConnection e -Port.', `Test-NetConnection ${name} -Port ${svc[1]}`],
        answer: [open ? 'true' : 'false'],
        solve: [`Test-NetConnection ${name} -Port ${svc[1]}`],
        pc: pcOf(p.spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-unita',
    dirName: 'pc',
    make: (c: Ctx) => {
      const share = c.r.pick(SHARES);
      const oldNas = c.r.pick(['NAS-VECCHIO', 'SERVER2019', 'FILESERVER']);
      const newNas = c.r.pick(['NAS-UFFICIO', 'NAS-NUOVO', 'ARCHIVIO-NAS']);
      const letter = c.r.pick(['Z:', 'S:', 'P:']);
      const p = lanPc(c, {}, { drives: [{ letter, remote: `\\\\${oldNas}\\${share}` }] });
      p.lan.hosts[newNas.toLowerCase()] = { ip: `${p.base}${c.r.int(20, 29)}`, ms: 1, ports: [445], shares: [share, 'Scansioni'] };
      const target = `\\\\${newNas}\\${share}`;
      return {
        title: 'L\'unità con la X rossa',
        prompt: c.lv === 1
          ? `L'unità **${letter}** punta ancora al server **${oldNas}**, dismesso la settimana scorsa. Le stesse cartelle ora stanno su **${newNas}**, condivisione **${share}**. Ricollega ${letter} al server nuovo, con la stessa lettera.`
          : `"La ${letter} ha la X rossa." I dati sono stati spostati sul server **${newNas}**, nella condivisione con lo stesso nome di prima. Guarda a cosa punta ${letter} e ricollegala al server nuovo, con la stessa lettera.`,
        hints: ['net use mostra le unità. Prima si cancella quella vecchia con /delete, poi si ricollega.', `net use ${letter} /delete e poi net use ${letter} ${target}`],
        state: (sh: Shell) => osOfSh(sh)?.lan?.drives?.find((d) => d.letter === letter)?.remote.toLowerCase() === target.toLowerCase(),
        solve: ['net use', `net use ${letter} /delete`, `net use ${letter} ${target} /persistent:yes`],
        pc: pcOf(p.spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-stampante',
    dirName: 'pc',
    make: (c: Ctx) => {
      const pname = c.r.pick(PRINTERS);
      const host = `stampante-${c.r.pick(['sala', 'ufficio', 'cassa', 'piano1'])}`;
      const p = lanPc(c);
      const oldIp = `${p.base}${c.r.int(40, 59)}`;
      const newIp = `${p.base}${c.r.int(60, 79)}`;
      p.lan.hosts[host] = { ip: newIp, ms: 2, ports: [9100, 80] };
      p.lan.printers = [
        { Name: pname, DriverName: 'HP LaserJet Pro M404-M405 PCL 6', PortName: `IP_${oldIp}`, Shared: false },
        { Name: 'Microsoft Print to PDF', DriverName: 'Microsoft Print To PDF', PortName: 'PORTPROMPT:', Shared: false },
      ];
      p.lan.printerPorts = { [`IP_${oldIp}`]: oldIp };
      const told = c.lv === 1;
      const solve = ['Get-Printer', ...(told ? [] : [`Resolve-DnsName ${host}`]), `Add-PrinterPort -Name IP_${newIp} -PrinterHostAddress ${newIp}`, `Set-Printer -Name "${pname}" -PortName IP_${newIp}`];
      return {
        title: 'La stampante Offline',
        prompt: told
          ? `La stampante **${pname}** risulta Offline: dopo un guasto del router ha preso l'indirizzo **${newIp}**. Crea una porta verso il nuovo indirizzo e assegnala alla stampante.`
          : `La stampante **${pname}** risulta Offline, ma è accesa e il suo display mostra il nome **${host}**. Trova il suo indirizzo attuale chiedendolo al DNS, poi crea una porta verso quell'indirizzo e assegnala alla stampante.`,
        hints: ['Get-Printer e Get-PrinterPort mostrano la porta vecchia. Resolve-DnsName trova l\'indirizzo nuovo.', `Add-PrinterPort -Name IP_${newIp} -PrinterHostAddress ${newIp}, poi Set-Printer -Name "${pname}" -PortName IP_${newIp}`],
        state: (sh: Shell) => {
          const lan = osOfSh(sh)?.lan;
          const pr = lan?.printers?.find((x) => x.Name === pname);
          return !!pr && lan?.printerPorts?.[pr.PortName] === newIp;
        },
        solve,
        pc: pcOf(p.spec),
        console: 'ps',
      };
    },
  },
];

// ---------------------------------------------------------------- W5 · quando il PC non va

const STOPS = [
  ['0x000000d1', 'DRIVER_IRQL_NOT_LESS_OR_EQUAL'],
  ['0x0000001a', 'MEMORY_MANAGEMENT'],
  ['0x0000003b', 'SYSTEM_SERVICE_EXCEPTION'],
  ['0x000000ef', 'CRITICAL_PROCESS_DIED'],
  ['0x00000050', 'PAGE_FAULT_IN_NONPAGED_AREA'],
] as const;
const KP = 'Il sistema è stato riavviato senza prima arrestarsi correttamente. Questo errore può essere causato da un blocco del sistema, da una perdita di alimentazione o da un arresto anomalo.';
const sysEv = (TimeCreated: string, Id: number, LevelDisplayName: string, ProviderName: string, Message: string) => ({ TimeCreated, Id, LevelDisplayName, LogName: 'System', ProviderName, Message });

/** Un registro System con n schermate blu (41 + 1001) mescolate a eventi normali. */
function crashLog(c: Ctx, n: number, code: readonly [string, string]) {
  const ev: ReturnType<typeof sysEv>[] = [sysEv('18/11/2045 08:00:12', 7036, 'Informazioni', 'Service Control Manager', 'Il servizio Spooler di stampa è stato avviato.')];
  const days = c.r.shuffle([19, 20, 21, 22, 23, 24, 25, 26, 27, 28]).slice(0, n).sort((a, b) => a - b);
  for (const d of days) {
    const h = `${String(c.r.int(8, 18)).padStart(2, '0')}:${String(c.r.int(10, 59))}`;
    ev.push(sysEv(`${d}/11/2045 ${h}:02`, 41, 'Critico', 'Microsoft-Windows-Kernel-Power', KP));
    ev.push(sysEv(`${d}/11/2045 ${h}:20`, 1001, 'Errore', 'Microsoft-Windows-WER-SystemErrorReporting', `Il computer è stato riavviato dopo un controllo bug. Il controllo bug era: ${code[0]} (${code[1]}). Un dump è stato salvato in: C:\\Windows\\MEMORY.DMP.`));
    if (c.r.next() < 0.5) ev.push(sysEv(`${d}/11/2045 ${h}:40`, 7036, 'Informazioni', 'Service Control Manager', 'Il servizio Windows Update è stato avviato.'));
  }
  return ev;
}

const BAD_DEVICES = [
  { cat: 'Schede di rete', cls: 'Net', name: 'Realtek RTL8852BE WiFi 6 PCIe Adapter', maker: 'Realtek Semiconductor Corp.' },
  { cat: 'Schede video', cls: 'Display', name: 'NVIDIA GeForce RTX 3050 Laptop GPU', maker: 'NVIDIA' },
  { cat: 'Dispositivi audio', cls: 'MEDIA', name: 'Realtek(R) Audio', maker: 'Realtek Semiconductor Corp.' },
  { cat: 'Bluetooth', cls: 'Bluetooth', name: 'Intel(R) Wireless Bluetooth(R)', maker: 'Intel Corporation' },
];
const JUNK = [
  ['TurboPC Pro', 'TurboPC', 'Turbo Software Ltd'],
  ['PCBooster', 'PCBooster', 'Booster Labs'],
  ['SuperCleaner 2045', 'SuperCleaner', 'Clean Media Inc.'],
  ['DriverFix Ultra', 'DriverFixU', 'DFX Software'],
] as const;

export const GW5: Gen[] = [
  {
    id: 'w-bsod-conta',
    dirName: 'pc',
    make: (c: Ctx) => {
      const n = c.r.int(2, 7);
      const spec = { ...randomPc(c.r), events: crashLog(c, n, c.r.pick(STOPS)) };
      return {
        title: 'Quante volte',
        prompt: `Il cliente dice che il PC "ogni tanto si spegne da solo". Quante volte si è spento **senza arrestarsi correttamente**, secondo il registro System? Invia il numero con \`flag\`.`,
        hints: ['L\'evento Kernel-Power con l\'Id 41, contato con Measure-Object.', "Get-WinEvent -FilterHashtable @{LogName='System'; Id=41} | Measure-Object"],
        answer: [String(n)],
        solve: ["Get-WinEvent -FilterHashtable @{LogName='System'; Id=41} | Measure-Object"],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-bsod-codice',
    dirName: 'pc',
    make: (c: Ctx) => {
      const code = c.r.pick(STOPS);
      const spec = { ...randomPc(c.r), events: crashLog(c, c.r.int(1, 4), code) };
      const byName = c.lv > 1 && c.r.next() < 0.5;
      return {
        title: 'Il codice di arresto',
        prompt: byName
          ? `Le schermate blu di questo PC hanno sempre lo stesso codice. Qual è il suo **nome** (in maiuscolo, con i trattini bassi)? Invialo con \`flag\`.`
          : `Le schermate blu di questo PC hanno sempre lo stesso codice. Qual è il **numero** esadecimale (comincia con 0x)? Invialo con \`flag\`.`,
        hints: ['Gli eventi 1001 del registro System riportano il controllo bug. | Format-List mostra il messaggio intero.', "Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001} | Format-List"],
        answer: byName ? [code[1].toLowerCase()] : [code[0], code[0].replace(/^0x0+/, '0x')],
        solve: ["Get-WinEvent -FilterHashtable @{LogName='System'; Id=1001} | Format-List"],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-driver',
    dirName: 'pc',
    make: (c: Ctx) => {
      const bad = c.r.pick(BAD_DEVICES);
      const spec = randomPc(c.r);
      const n0 = c.r.int(10, 80);
      const dd = c.r.int(10, 25);
      spec.os.devices = [
        { cat: 'Unità disco', cls: 'DiskDrive', name: 'SAMSUNG MZVL2512HCJQ', driver: { ver: '10.0.26100.1', date: '21/06/2006', provider: 'Microsoft' } },
        { cat: bad.cat, cls: bad.cls, name: bad.name, problem: 'Impossibile avviare il dispositivo. (Codice 10)', driver: { ver: '2045.11.1.0', date: `${dd}/11/2045`, provider: bad.maker }, prev: { ver: '2045.5.2.0', date: '02/05/2045' } },
      ];
      spec.os.health = {
        protection: true,
        restore: [
          { n: n0, date: `0${c.r.int(1, 9)}/11/2045 03:10:00`, desc: 'Windows Update', type: 'WINDOWS_UPDATE' },
          { n: n0 + 1, date: `${dd - 2}/11/2045 15:20:00`, desc: `Installato ${c.r.pick(['Gestionale 7.2', 'Adobe Reader', 'Zoom'])}`, type: 'APPLICATION_INSTALL' },
          { n: n0 + 2, date: `${dd}/11/2045 10:04:00`, desc: `Device Driver Package Install: ${bad.maker} ${bad.cls}`, type: 'DEVICE_DRIVER_INSTALL', fixes: [bad.name] },
        ],
      };
      const ask = c.lv === 1 ? 'class' : c.r.pick(['class', 'point', 'fix'] as const);
      const base = { pc: pcOf(spec), console: 'ps' as const };
      if (ask === 'class')
        return { ...base, title: 'Il triangolo giallo', prompt: `Un dispositivo del PC ha smesso di funzionare. Di che **classe** è (Net, Display...)? Inviala con \`flag\`.`, hints: ['Get-PnpDevice con il filtro sullo stato.', 'Get-PnpDevice -Status Error'], answer: [bad.cls.toLowerCase()], solve: ['Get-PnpDevice -Status Error'] };
      if (ask === 'point')
        return { ...base, title: 'Il punto giusto', prompt: `Il dispositivo con il problema ha un driver nuovo. Qual è il **numero** del punto di ripristino creato subito prima della sua installazione? Invialo con \`flag\`.`, hints: ['Get-ComputerRestorePoint: cerca il tipo DEVICE_DRIVER_INSTALL.', 'Get-ComputerRestorePoint'], answer: [String(n0 + 2)], solve: ['Get-PnpDevice -Status Error', 'Get-ComputerRestorePoint'] };
      return {
        ...base,
        title: 'Indietro nel tempo',
        prompt: `Il driver installato il ${dd}/11 ha rotto **${bad.name}**. Il cliente è d'accordo: crea prima un punto di ripristino, poi riporta Windows al punto creato prima del driver.`,
        hints: ['Checkpoint-Computer -Description, poi Get-ComputerRestorePoint e Restore-Computer -RestorePoint.', `Restore-Computer -RestorePoint ${n0 + 2}`],
        state: (sh: Shell) => {
          const os = osOfSh(sh);
          const d = os?.devices?.find((x) => x.name === bad.name);
          return !!d && !d.problem && (os?.health?.restore?.length ?? 0) > 3;
        },
        solve: ['Checkpoint-Computer -Description "Prima del ripristino del driver"', 'Get-ComputerRestorePoint', `Restore-Computer -RestorePoint ${n0 + 2}`],
      };
    },
  },
  {
    id: 'w-sfc',
    dirName: 'pc',
    make: (c: Ctx) => {
      const spec = randomPc(c.r);
      const store = c.lv > 1;
      spec.os.health = { files: store ? 'store' : 'fixable' };
      return {
        title: 'File di Windows rovinati',
        prompt: store
          ? `Il menu Start non si apre e le Impostazioni si chiudono da sole. Ripara i **file di sistema** di Windows. Attento: se il primo tentativo non basta, ripara prima il magazzino delle copie buone.`
          : `Dopo un aggiornamento interrotto, alcune finestre di Windows si chiudono da sole. Ripara i **file di sistema** di Windows.`,
        hints: store ? ['Prima sfc; se non ripara, DISM /Online /Cleanup-Image /RestoreHealth e di nuovo sfc.', 'DISM /Online /Cleanup-Image /RestoreHealth, poi sfc /scannow'] : ['Il controllo dei file di sistema.', 'sfc /scannow'],
        state: (sh: Shell) => osOfSh(sh)?.health?.files === 'ok',
        solve: store ? ['sfc /scannow', 'DISM /Online /Cleanup-Image /RestoreHealth', 'sfc /scannow'] : ['sfc /scannow'],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-chkdsk',
    dirName: 'pc',
    make: (c: Ctx) => {
      const spec = randomPc(c.r);
      const err = c.r.next() < (c.lv === 1 ? 1 : 0.6);
      spec.os.health = { fsErrors: err };
      if (c.lv > 1 && c.r.next() < 0.4)
        return {
          title: 'Il disco è a posto?',
          prompt: `Prima di chiudere il ticket, controlla il file system del disco C: **senza modificare niente**. Ci sono errori? Invia **si** o **no** con \`flag\`.`,
          hints: ['chkdsk con la lettera, senza opzioni.', 'chkdsk C:'],
          answer: [err ? 'si' : 'no', err ? 'sì' : 'no'],
          check: (ev: ShellEvent) => ev.type === 'command' && ev.name === 'win:chkdsk' && ev.args[1] === (err ? 'errors' : 'clean'),
          solve: ['chkdsk C:'],
          pc: pcOf(spec),
          console: 'cmd',
        };
      spec.os.health.fsErrors = true;
      return {
        title: 'L\'indice del disco',
        prompt: `Dopo uno spegnimento forzato, il registro dice che il file system di C: è danneggiato. Fai correggere gli errori e **riavvia** perché la correzione avvenga.`,
        hints: ['chkdsk C: /f programma la correzione; poi un riavvio.', 'chkdsk C: /f e poi shutdown /r /t 0'],
        state: (sh: Shell) => {
          const h = osOfSh(sh)?.health;
          return !!h && !h.fsErrors && !h.chkdskAtBoot;
        },
        solve: ['chkdsk C:', 'chkdsk C: /f', 'shutdown /r /t 0'],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
  {
    id: 'w-avvio',
    dirName: 'pc',
    make: (c: Ctx) => {
      const [name, exe, pub] = c.r.pick(JUNK);
      const hive = c.lv === 1 ? 'HKLM' : c.r.pick(['HKLM', 'HKCU'] as const);
      const spec = randomPc(c.r);
      const keep: WinStartup = { Name: 'Windows Security notification', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Basso', Key: 'HKLM', Value: 'SecurityHealth', Command: '%windir%\\system32\\SecurityHealthSystray.exe' };
      const od: WinStartup = { Name: 'Microsoft OneDrive', Publisher: 'Microsoft Corporation', Status: 'Abilitato', Impact: 'Medio', Key: 'HKCU', Value: 'OneDrive', Command: '"C:\\Users\\utente\\AppData\\Local\\Microsoft\\OneDrive\\OneDrive.exe" /background' };
      const junk: WinStartup = { Name: name, Publisher: pub, Status: 'Abilitato', Impact: 'Alto', Key: hive, Command: `"C:\\Program Files (x86)\\${exe}\\${exe}.exe" /tray` };
      spec.os.startup = c.r.shuffle([keep, od, junk]);
      spec.processes = [...baseProcesses(), { Name: exe, Id: c.r.int(3000, 9000), CPU: 300, WS: 400, Path: `C:\\Program Files (x86)\\${exe}\\${exe}.exe`, Parent: 'explorer', CommandLine: junk.Command!, Company: pub, Load: 20, Startup: name, Respawn: true }];
      spec.os.health = {};
      const key = `${hive}\\Software\\Microsoft\\Windows\\CurrentVersion\\Run`;
      const value = name.replace(/[^A-Za-z0-9]/g, '');
      return {
        title: 'Il programma che non se ne va',
        prompt: `**${exe}.exe** si riapre ogni volta che lo chiudi. Toglilo dall'avvio di Windows${hive === 'HKCU' && c.lv > 1 ? ' (parte solo per l\'utente collegato)' : ' (parte per tutti gli utenti)'}, lasciando gli altri programmi, e riavvia in modo **normale**: dopo il riavvio non deve più girare.`,
        hints: [`reg query ${hive}\\Software\\Microsoft\\Windows\\CurrentVersion\\Run, poi reg delete con /v e /f; poi shutdown /r /t 0.`, `reg delete ${key} /v ${value} /f`],
        state: (sh: Shell) => {
          const os = osOfSh(sh);
          const st = os?.startup ?? [];
          const h = os?.health ?? {};
          return !st.some((x) => x.Name === name) && st.length === 2 && !h.safeboot && !h.safeMode && !winSys(sh)?.win.processes.some((p) => p.Name === exe);
        },
        solve: ['bcdedit /set {current} safeboot minimal', 'shutdown /r /t 0', `reg query ${key}`, `reg delete ${key} /v ${value} /f`, 'bcdedit /deletevalue {current} safeboot', 'shutdown /r /t 0'],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
];

// ---------------------------------------------------------------- W6 Manutenzione

const MONTHS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'];
/** Una storia di aggiornamenti: un KB al mese, fino a un mese preciso. */
function hotfixHistory(c: Ctx, last: number): { kbs: string[]; dates: Record<string, string> } {
  const kbs: string[] = [];
  const dates: Record<string, string> = {};
  for (let m = Math.max(0, last - c.r.int(2, 4)); m <= last; m++) {
    const kb = `KB50${c.r.int(40, 59)}${c.r.int(100, 999)}`;
    kbs.push(kb);
    dates[kb] = `${String(c.r.int(9, 15)).padStart(2, '0')}/${MONTHS[m]}/2045`;
  }
  return { kbs, dates };
}

const APP_POOL: [string, string, string, string][] = [
  ['7-Zip 23.01 (x64)', '7zip.7zip', '23.01', '24.09'],
  ['Mozilla Firefox (x64 it)', 'Mozilla.Firefox.it', '128.0.2', '133.0.3'],
  ['Adobe Acrobat Reader (64-bit)', 'Adobe.Acrobat.Reader.64-bit', '24.002.20933', '24.005.20320'],
  ['Google Chrome', 'Google.Chrome', '129.0.6668.90', '131.0.6778.140'],
  ['Notepad++ (64-bit x64)', 'Notepad++.Notepad++', '8.6.9', '8.7.4'],
  ['VLC media player', 'VideoLAN.VLC', '3.0.20', '3.0.21'],
  ['Zoom Workplace', 'Zoom.Zoom', '6.1.11', '6.3.0'],
  ['KeePassXC', 'KeePassXCTeam.KeePassXC', '2.7.8', '2.7.9'],
];

export const GW6: Gen[] = [
  {
    id: 'w-hotfix',
    dirName: 'pc',
    make: (c: Ctx) => {
      const last = c.r.int(2, 10);
      const h = hotfixHistory(c, last);
      const spec = randomPc(c.r);
      spec.os.hotfixes = h.kbs;
      spec.os.maint = { installed: h.dates };
      const lastKb = h.kbs[h.kbs.length - 1];
      const byKb = c.lv > 1 && c.r.next() < 0.5;
      return {
        title: byKb ? 'L\'ultimo KB' : 'Da quando',
        prompt: byKb
          ? `Il cliente deve dire alla software house quale aggiornamento di Windows ha installato per ultimo. Qual è il suo numero **KB**? Invialo con \`flag\`.`
          : `Il cliente giura che il PC "si aggiorna da solo". In che **data** è stato installato l'ultimo aggiornamento? Inviala con \`flag\` (gg/mm/aaaa).`,
        hints: ['Gli aggiornamenti installati, in ordine: l\'ultima riga è la più recente.', 'Get-HotFix'],
        answer: byKb ? [lastKb.toLowerCase(), lastKb.slice(2)] : [h.dates[lastKb]],
        solve: ['Get-HotFix'],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-wu',
    dirName: 'pc',
    make: (c: Ctx) => {
      const spec = randomPc(c.r);
      const kb = `KB50${c.r.int(60, 69)}${c.r.int(100, 999)}`;
      const start = c.r.pick(['Disabled', 'Disabled', 'Manual'] as const);
      spec.services = baseServices().map((x) => (x.Name === 'wuauserv' ? { ...x, Status: 'Stopped', StartType: start } : x));
      spec.os.maint = { pending: [{ kb, title: `2045-12 Aggiornamento cumulativo per ${spec.os.edition} (${kb})` }] };
      const wuOf = (sh: Shell) => winSys(sh)?.win.services.find((x) => x.Name === 'wuauserv');
      if (c.lv === 1)
        return {
          title: 'Il servizio fermo',
          prompt: `Windows Update dà errore su questo PC. Guarda il servizio **wuauserv**: che **tipo di avvio** ha? Invialo con \`flag\`.`,
          hints: ['Get-Service con il nome, poi Select-Object con Name, Status e StartType.', 'Get-Service wuauserv | Select-Object Name, Status, StartType'],
          answer: [start.toLowerCase()],
          solve: ['Get-Service wuauserv | Select-Object Name, Status, StartType'],
          pc: pcOf(spec),
          console: 'ps',
        };
      const fix = start === 'Disabled' ? ['Set-Service -Name wuauserv -StartupType Manual', 'Start-Service wuauserv'] : ['Start-Service wuauserv'];
      return {
        title: 'Rimettilo in pari',
        prompt: `Questo PC non si aggiorna. Rimetti in piedi Windows Update, **installa** l'aggiornamento che trova e fai in modo che risulti tra quelli installati.`,
        hints: ['Il servizio wuauserv: tipo di avvio e stato. Poi la pagina di Windows Update e un riavvio.', 'Set-Service -Name wuauserv -StartupType Manual; Start-Service wuauserv; start ms-settings:windowsupdate; Restart-Computer'],
        state: (sh: Shell) => !!osOfSh(sh)?.hotfixes.includes(kb) && wuOf(sh)?.StartType !== 'Disabled',
        solve: ['Get-Service wuauserv | Select-Object Name, Status, StartType', ...fix, 'start ms-settings:windowsupdate', 'Restart-Computer', 'Get-HotFix'],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-win11',
    dirName: 'pc',
    make: (c: Ctx) => {
      const spec = randomPc(c.r, {});
      spec.os.edition = 'Windows 10 Pro';
      spec.os.version = '22H2';
      spec.os.build = '19045.5247';
      const miss = c.r.pick(['tpm', 'uefi', 'secureboot'] as const);
      spec.os.maint = {
        tpm: miss === 'tpm' ? { present: false, ready: false, spec: '', maker: '' } : { present: true, ready: true, spec: '2.0', maker: c.r.pick(['INTC', 'AMD']) },
        firmware: miss === 'uefi' ? 'BIOS' : 'UEFI',
        secureBoot: miss !== 'uefi' && miss !== 'secureboot',
        disks: [{ n: 0, name: 'NVMe SSD 512GB', media: 'SSD', bus: 'NVMe', sizeGb: 476, style: miss === 'uefi' ? 'MBR' : 'GPT' }],
      };
      return {
        title: 'Pronto per Windows 11?',
        prompt: `Il cliente vuole passare a Windows 11. Memoria e disco vanno bene, ma manca **uno** di questi requisiti: il TPM, il firmware UEFI, il Secure Boot attivo. Quale? Invia \`tpm\`, \`uefi\` o \`secureboot\` con \`flag\`.`,
        hints: ['Controlla il TPM (tpm.msc o Get-Tpm), poi Confirm-SecureBootUEFI: True, False o errore dicono cose diverse.', 'tpm.msc, poi Confirm-SecureBootUEFI'],
        answer: miss === 'tpm' ? ['tpm'] : miss === 'uefi' ? ['uefi', 'bios'] : ['false', 'secureboot', 'secure boot'],
        solve: ['tpm.msc', 'Confirm-SecureBootUEFI'],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-winget',
    dirName: 'pc',
    make: (c: Ctx) => {
      const spec = randomPc(c.r);
      const pool = c.r.shuffle(APP_POOL).slice(0, c.r.int(4, 6));
      const n = c.r.int(1, pool.length - 1);
      const apps: WinApp[] = pool.map(([name, id, ver, avail], i) => ({ name, id, ver, avail: i < n ? avail : undefined, source: 'winget' }));
      apps.push({ name: 'Gestionale Cassa 7', id: 'ARP\\Machine\\X64\\GestCassa', ver: '7.2', source: '' });
      spec.os.maint = { apps: c.r.shuffle(apps) };
      if (c.lv === 1)
        return {
          title: 'Quanti da aggiornare',
          prompt: `Prima di pianificare il lavoro: quante app di questo PC hanno una **versione nuova** nel catalogo? Invia il numero con \`flag\`.`,
          hints: ['winget con il verbo che aggiorna, senza altro: l\'ultima riga dice il totale.', 'winget upgrade'],
          answer: [`${n} aggiornament`, String(n)],
          solve: ['winget upgrade'],
          pc: pcOf(spec),
          console: 'ps',
        };
      const target = apps.find((a) => a.avail)!;
      return {
        title: 'Solo quella',
        prompt: `**${target.name.split(' (')[0]}** apre file che arrivano da fuori ed è indietro di versione. Aggiorna **solo** quella, indicandola con il suo ID: le altre il cliente le vuole provare prima.`,
        hints: ['winget upgrade mostra gli ID; poi winget upgrade --id ID.', `winget upgrade --id ${target.id}`],
        state: (sh: Shell) => {
          const list = (osOfSh(sh)?.maint?.apps ?? []) as WinApp[];
          return list.find((a) => a.id === target.id)?.avail === undefined && list.filter((a) => a.avail).length === n - 1;
        },
        solve: ['winget upgrade', `winget upgrade --id ${target.id}`],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-dischi',
    dirName: 'pc',
    make: (c: Ctx) => {
      const spec = randomPc(c.r);
      const old = c.r.next() < 0.3;
      const cMedia = old ? 'HDD' : 'SSD';
      const dMedia = old ? 'SSD' : 'HDD';
      const hdd = old ? 'C' : 'D';
      const ssd = old ? 'D' : 'C';
      const frag = c.r.int(14, 38);
      spec.os.maint = {
        volumes: [{ letter: 'D', label: c.r.pick(['Archivio', 'Dati', 'Foto']), fs: 'NTFS', type: 'Fixed', sizeGb: 931, freeGb: c.r.int(100, 600), disk: 1 }],
        disks: [
          { n: 0, name: old ? 'ST500DM002-1BD142' : 'KINGSTON SNV2S500G', media: cMedia, bus: old ? 'SATA' : 'NVMe', sizeGb: spec.os.disk.totalGb, style: 'GPT' },
          { n: 1, name: old ? 'Samsung SSD 870 EVO 1TB' : 'ST1000DM010-2EP102', media: dMedia, bus: 'SATA', sizeGb: 931, style: 'GPT' },
        ],
        frag: { [hdd]: frag, [ssd]: 4 },
      };
      const fragOf = (sh: Shell) => osOfSh(sh)?.maint?.frag ?? {};
      if (c.lv === 1) {
        const n = c.r.int(0, 1);
        return {
          title: 'SSD o HDD',
          prompt: `Prima di ottimizzare i dischi, bisogna sapere cosa sono. Di che **tipo** è il disco **${n}**? Invia \`ssd\` o \`hdd\` con \`flag\`.`,
          hints: ['Get-PhysicalDisk: colonna MediaType.', 'Get-PhysicalDisk'],
          answer: [(n === 0 ? cMedia : dMedia).toLowerCase()],
          solve: ['Get-PhysicalDisk'],
          pc: pcOf(spec),
          console: 'ps',
        };
      }
      return {
        title: 'La cura giusta',
        prompt: `Il PC ha due unità, C: e D:, su due dischi diversi. **Deframmenta** quella che sta su un disco meccanico e **non** deframmentare l'altra: a lei basta il retrim.`,
        hints: ['Get-PhysicalDisk per il tipo, Get-Volume per le lettere (il disco 0 è quello di C:).', `Optimize-Volume -DriveLetter ${hdd} -Defrag`],
        state: (sh: Shell) => fragOf(sh)[hdd] === 0 && fragOf(sh)[ssd] === 4,
        solve: ['Get-PhysicalDisk', `Optimize-Volume -DriveLetter ${ssd} -ReTrim`, `Optimize-Volume -DriveLetter ${hdd} -Defrag`],
        pc: pcOf(spec),
        console: 'ps',
      };
    },
  },
  {
    id: 'w-bitlocker',
    dirName: 'pc',
    make: (c: Ctx) => {
      const spec = randomPc(c.r);
      spec.os.edition = spec.os.edition.replace('Home', 'Pro');
      const k = bdeKeysFor(spec.hostname);
      if (c.lv === 1 || c.r.next() < 0.5) {
        spec.os.maint = { tpm: { present: true, ready: true, spec: '2.0', maker: 'INTC' }, bitlocker: { state: 'on', ...k } };
        return {
          title: 'La chiave al telefono',
          prompt: `Un utente chiama: il PC chiede la chiave di ripristino di BitLocker, con l'ID che comincia per **${k.keyId.slice(1, 9)}**. Questo è il suo PC, e da qui puoi leggere le protezioni. Dettagli il **primo gruppo** di 6 cifre della chiave: invialo con \`flag\`.`,
          hints: ['manage-bde con -protectors -get e l\'unità: la password numerica.', 'manage-bde -protectors -get C:'],
          answer: [k.key.slice(0, 6)],
          solve: ['manage-bde -protectors -get C:'],
          pc: pcOf(spec),
          console: 'cmd',
        };
      }
      spec.os.maint = { tpm: { present: true, ready: true, spec: '2.0', maker: 'INTC' } };
      return {
        title: 'Il portatile in viaggio',
        prompt: `Questo portatile esce dall'ufficio ogni giorno, e il disco non è cifrato. Accendi **BitLocker** su C: con una chiave di ripristino e completa il test hardware: alla fine la protezione deve risultare attiva.`,
        hints: ['manage-bde -on con l\'unità e -RecoveryPassword, poi un riavvio.', 'manage-bde -on C: -RecoveryPassword e poi shutdown /r /t 0'],
        state: (sh: Shell) => osOfSh(sh)?.maint?.bitlocker?.state === 'on',
        solve: ['manage-bde -status', 'manage-bde -on C: -RecoveryPassword', 'shutdown /r /t 0', 'manage-bde -status'],
        pc: pcOf(spec),
        console: 'cmd',
      };
    },
  },
];

export const STORIES_WIN: Record<string, string[]> = {
  'w-hotfix': [`@teo: "Si aggiorna da solo." Forse. La data dell'ultimo aggiornamento non ha opinioni.`, `@ilse: Un PC indietro di mesi è un PC con i buchi documentati. Prima di tutto, guarda la data.`],
  'w-wu': [`@teo: Il servizio di Windows Update spento da una guida trovata online. Lo rimettiamo com'era, e aggiorniamo.`, `@ilse: Installato non basta: finché non riavvii, l'aggiornamento è a metà.`],
  'w-win11': [`@ilse: "Non compatibile" non vuol dire niente. Trova cosa manca: alcune cose si accendono, altre no.`, `@teo: TPM, firmware, Secure Boot. Uno alla volta, e si sa cosa dire al cliente.`],
  'w-winget': [`@teo: Browser, PDF, archivi: le porte preferite degli attaccanti. E nessuno li aggiorna mai.`, `@ilse: Un aggiornamento alla volta, con l'ID: sai sempre cosa hai cambiato.`],
  'w-dischi': [`@teo: Due dischi, due cure. Se deframmenti l'SSD lo consumi e basta.`, `@ilse: Prima di ottimizzare, chiedi al PC che dischi ha. Non fidarti dell'età del PC.`],
  'w-bitlocker': [`@ilse: Un portatile che viaggia senza cifratura è un archivio di dati in regalo al primo ladro.`, `@teo: La chiave di ripristino si legge con calma, un gruppo alla volta. Al telefono si sbaglia facile.`],
  'w-bsod-conta': [`@teo: "Ogni tanto si spegne" vuol dire una volta o venti? Il registro lo sa. Conta.`, `@ilse: Un numero nel ticket vale più di un "spesso". E dopo la riparazione serve per dire se è finita.`],
  'w-bsod-codice': [`@teo: Il codice di arresto è la prima riga della diagnosi. Driver, memoria o file di Windows: cambia tutto.`, `@ilse: Il cliente non ha fatto la foto alla schermata blu. Per fortuna Windows ha scritto tutto nel registro.`],
  'w-driver': [`@teo: Il PC andava, poi è arrivato un driver nuovo, e adesso no. La storia più vecchia del supporto.`, `@ilse: Prima del ripristino, un punto nuovo. Sempre. Anche quando sei sicuro.`],
  'w-sfc': [`@teo: Windows stesso è rovinato. Si ripara dall'interno, con i ricambi giusti.`, `@ilse: Se sfc non ce la fa, non insistere: ripara prima il magazzino con DISM.`],
  'w-chkdsk': [`@teo: Prima di ogni altra cosa, guarda il disco. Se l'indice è rovinato, si rovina tutto il resto.`, `@ilse: chkdsk senza opzioni guarda e basta. Con /f corregge, ma solo al riavvio.`],
  'w-avvio': [`@teo: Chiuderlo non serve, si rialza. Va tolto da dove parte, e il posto più comune è la chiave Run.`, `@ilse: Cancella il valore, non la chiave. E togli la provvisoria prima di riconsegnare il PC.`],
  'w-apipa': [`@teo: Un indirizzo che comincia con 169.254 è il PC che dice "ho chiesto, nessuno mi ha risposto". Fallo chiedere di nuovo.`, `@ilse: Dopo un blackout succede sempre: i PC si accendono prima del router. Non serve riavviare tutto.`],
  'w-dns-manuale': [`@ilse: Se i numeri funzionano e i nomi no, il colpevole è il DNS. Guarda chi l'ha scritto a mano.`, `@teo: Un DNS scritto a mano anni fa è una bomba a orologeria: funziona finché quel server esiste.`],
  'w-profilo': [`@teo: Rete pubblica in ufficio vuol dire PC invisibile ai colleghi. Il firewall non si spegne: si sceglie il profilo giusto.`, `@ilse: Gli aggiornamenti a volte azzerano il profilo di rete. Controlla prima di toccare altro.`],
  'w-porta': [`@ilse: Il ping dice se il server è acceso. La porta dice se il servizio risponde. Sono due domande diverse.`, `@teo: "Il server è giù" lo dice l'utente. Tu porta una prova: True o False.`],
  'w-unita': [`@teo: Server nuovo, unità vecchie. La X rossa non è un guasto: è un indirizzo che non esiste più.`, `@ilse: Stessa lettera, server nuovo: così gli utenti non devono cambiare abitudini.`],
  'w-stampante': [`@teo: "La stampante non va" e la stampante è accesa. Ha cambiato indirizzo: il PC bussa alla porta sbagliata.`, `@ilse: Dopo, chiedi una prenotazione DHCP per la stampante. Altrimenti ci rivediamo al prossimo guasto.`],
  'w-edizione': [`@teo: Prima domanda di ogni ticket: che Windows è? Metà delle soluzioni che trovi in giro valgono solo per un'edizione.`, `@ilse: Il cliente dice "ho il Windows normale". Non esiste il Windows normale. Controlla.`],
  'w-ram': [`@teo: Il gestionale nuovo ha dei requisiti. Prima di installarlo, guardiamo se il PC li ha.`, `@ilse: Mi serve la scheda del PC per l'inventario. Senza aprire il case, grazie.`],
  'w-ip': [`@teo: Il collega deve collegarsi in remoto e non trova il PC. Dagli l'indirizzo.`, `@ilse: Prima di dire "la rete non va", guarda che indirizzo ha preso il PC.`],
  'w-bloccato': [`@teo: "Il computer è impallato." Quasi mai è il computer: è un programma. Trovalo.`, `@ilse: Un processo al 95% di CPU da un'ora non sta lavorando, sta girando a vuoto.`],
  'w-file': [`@teo: "L'ho salvato, giuro." Ci crediamo. Ora troviamolo.`, `@ilse: Gli utenti salvano ovunque. Il tecnico sa cercare dappertutto.`],
  'w-ps-memoria': [`@ilse: Memoria quasi finita. Non scorrere cento righe: ordina e guarda in cima.`, `@teo: Il cliente dice "è lento". Il primo sospettato è chi si prende tutta la memoria.`],
  'w-ps-conta': [`@teo: "Ho solo due schede aperte." Lo dicono tutti. Contiamo.`, `@ilse: Un numero nel ticket vale più di "ce n'erano tanti".`],
  'w-ps-appdata': [`@ilse: AppData non è il male, ma è dove il male si nasconde volentieri. Guarda chi firma cosa.`, `@teo: Un processo senza nome di produttore e con un nome che non dice niente. Trovalo, non toccarlo, segnalalo.`],
  'w-ps-servizio': [`@teo: Quando una funzione intera di Windows smette di andare, il primo sospettato è un servizio fermo.`, `@ilse: Fermo per scelta o fermo per guasto? Lo dice il tipo di avvio.`],
  'w-ps-ordina': [`@teo: Ordine nei Download: una cartella per tipo, e i file al loro posto. Con un comando, non con cento clic.`, `@ilse: Prima guarda cosa prende il filtro, poi sposta. L'asterisco non perdona.`],
  'w-ps-pulizia': [`@teo: Disco pieno. I temporanei vanno via, i file del cliente no. La regola dell'idraulico: prima -WhatIf.`, `@ilse: Remove-Item non conosce il Cestino. Guarda l'elenco, poi cancella.`],
  'w-ps-alias': [`@ilse: Negli script si scrive il nome completo. Questo l'ha scritto qualcuno di fretta: traduciamolo.`, `@teo: Gli alias sono comodi alla console. Nel ticket no: chi legge deve capire.`],
  'w-account-ex': [`@teo: Chi se ne va si disattiva il giorno stesso. Oggi siamo in ritardo di qualche mese.`, `@ilse: Un account fermo da mesi e ancora attivo è una chiave che nessuno ha restituito.`],
  'w-ospite': [`@teo: L'ospite non ha password. Su un PC di lavoro non deve poter entrare nessuno così.`, `@ilse: Se l'ospite ha un ultimo accesso, qualcuno l'ha usato. Prima chiudi, poi chiedi chi.`],
  'w-admin': [`@ilse: Un account condiviso tra gli amministratori: tre persone, nessun responsabile, pieni poteri. Si sistema subito.`, `@teo: Minimo privilegio: per battere uno scontrino non serve installare programmi.`],
  'w-ntfs': [`@teo: Everyone con il controllo completo su dati riservati. Prima dai l'accesso a chi ci lavora, poi togli quello a tutti.`, `@ilse: I permessi si danno ai gruppi. Le persone vanno e vengono, il gruppo resta.`],
  'w-ntfs-leggi': [`@ilse: Prima di cambiare un permesso, leggilo. E guarda se ha la (I): se è ereditato, arriva da più in alto.`, `@teo: Il cliente chiede "chi può modificare quella cartella?". Rispondi con icacls, non a memoria.`],
  'w-share': [`@ilse: Una condivisione con Everyone Full è la prima cosa che cifra un ransomware. Sistemiamola, nell'ordine giusto.`, `@teo: Due serrature: condivisione e NTFS. Oggi tocca alla prima.`],
  'w-share-nascosta': [`@teo: Il dollaro nasconde, non protegge. Trova quella che qualcuno ha creato e dimenticato.`, `@ilse: Le condivisioni di Windows le conosci: C$, ADMIN$, IPC$. Tutto il resto l'ha fatto una persona.`],
  'w-copia': [`@teo: Richiesta semplice, ma attento: copiare, non spostare. Se lo sposti, domani non lo trova più nella cartella.`, `@ilse: Il cliente vuole il file "sullo schermo". Il Desktop è una cartella come le altre.`],
};
