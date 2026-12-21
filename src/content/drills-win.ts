// Simulazioni della campagna di supporto IT: ogni sfida costruisce un PC Windows diverso,
// con dati casuali, e si gioca nella sua console. Niente file nel deck: tutto sta sul PC.

import { baseProcesses, baseServices, makePc, type PcSpec, type WinOs } from '../engine/winos';
import type { Shell } from '../engine/shell';
import type { ShellEvent } from '../engine/types';
import type { WinSystem } from '../engine/pwsh';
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

export const STORIES_WIN: Record<string, string[]> = {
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
  'w-copia': [`@teo: Richiesta semplice, ma attento: copiare, non spostare. Se lo sposti, domani non lo trova più nella cartella.`, `@ilse: Il cliente vuole il file "sullo schermo". Il Desktop è una cartella come le altre.`],
};
