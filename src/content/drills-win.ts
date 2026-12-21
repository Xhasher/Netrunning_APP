// Simulazioni della campagna di supporto IT: ogni sfida costruisce un PC Windows diverso,
// con dati casuali, e si gioca nella sua console. Niente file nel deck: tutto sta sul PC.

import { baseProcesses, makePc, type PcSpec, type WinOs } from '../engine/winos';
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


export const STORIES_WIN: Record<string, string[]> = {
  'w-edizione': [`@teo: Prima domanda di ogni ticket: che Windows è? Metà delle soluzioni che trovi in giro valgono solo per un'edizione.`, `@ilse: Il cliente dice "ho il Windows normale". Non esiste il Windows normale. Controlla.`],
  'w-ram': [`@teo: Il gestionale nuovo ha dei requisiti. Prima di installarlo, guardiamo se il PC li ha.`, `@ilse: Mi serve la scheda del PC per l'inventario. Senza aprire il case, grazie.`],
  'w-ip': [`@teo: Il collega deve collegarsi in remoto e non trova il PC. Dagli l'indirizzo.`, `@ilse: Prima di dire "la rete non va", guarda che indirizzo ha preso il PC.`],
  'w-bloccato': [`@teo: "Il computer è impallato." Quasi mai è il computer: è un programma. Trovalo.`, `@ilse: Un processo al 95% di CPU da un'ora non sta lavorando, sta girando a vuoto.`],
  'w-file': [`@teo: "L'ho salvato, giuro." Ci crediamo. Ora troviamolo.`, `@ilse: Gli utenti salvano ovunque. Il tecnico sa cercare dappertutto.`],
  'w-copia': [`@teo: Richiesta semplice, ma attento: copiare, non spostare. Se lo sposti, domani non lo trova più nella cartella.`, `@ilse: Il cliente vuole il file "sullo schermo". Il Desktop è una cartella come le altre.`],
};
