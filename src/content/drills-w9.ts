// Simulazioni del capitolo W9 · Una settimana al supporto: priorità, scadenze, risposte,
// problemi che si ripetono, base di conoscenza, escalation. Ogni sfida ha una coda di
// ticket diversa, costruita a caso sul PC dell'help desk.

import { makePc, type WinOs } from '../engine/winos';
import type { Shell } from '../engine/shell';
import type { WinSystem } from '../engine/pwsh';
import { deskOf, priorityOf, type DeskState, type DeskTicket, type KbArticle, type Lvl } from '../engine/windesk';
import { randomPc } from './drills-win';
import type { Ctx, Gen, Rng } from './drills';

const PEOPLE = ['Marta Greco', 'Luca Bianchi', 'Laura Ferri', 'Nico Sala', 'Gilda Ferri', 'Aldo Marchi', 'Ada Corti', 'Rita Bruni', 'Pino Neri', 'Carla Villa', 'Sergio Bruno', 'Elena Riva'];
const COMPANIES = ['Studio Greco', 'Assicurazioni Orsa', 'Logistica Dama', 'Bar Ritorno', 'Ferramenta Ferri', 'Studio Marchi', 'Officina Corti', 'Negozio Bruni'];
const GROUPS = ['Help desk', 'Sistemisti', 'Sicurezza', 'Rete', 'Fornitore'];

/** Situazioni con impatto e urgenza noti: il testo è quello che scrive l'utente. */
const CASES: { title: string; text: string; impact: Lvl; urgency: Lvl; cat: string }[] = [
  { title: 'Nessuno apre la cartella delle pratiche', text: 'Da stamattina nessuno in ufficio apre la cartella delle pratiche. Alle 11 c\'è la consegna al cliente e i documenti sono lì.', impact: 'High', urgency: 'High', cat: 'Rete e server' },
  { title: 'La posta non arriva a nessuno', text: 'Da un\'ora non arriva più posta a nessuno dei dodici dell\'ufficio. Aspettiamo gli ordini della giornata.', impact: 'High', urgency: 'High', cat: 'Posta' },
  { title: 'Il gestionale è lentissimo', text: 'Il gestionale è lentissimo per tutti, ogni schermata ci mette un minuto. Si lavora, ma piano.', impact: 'High', urgency: 'Medium', cat: 'Software' },
  { title: 'La cassa non stampa gli scontrini', text: 'La stampante degli scontrini non stampa. Alle 12 apriamo per il pranzo e senza scontrini non si incassa.', impact: 'Medium', urgency: 'High', cat: 'Stampanti' },
  { title: 'Il mio PC non si accende', text: 'Il mio PC non si accende, gli altri lavorano. Ho una riunione con un cliente fra un\'ora e la presentazione è sul PC.', impact: 'Medium', urgency: 'High', cat: 'Hardware' },
  { title: 'Il Wi-Fi della sala riunioni cade', text: 'Il Wi-Fi della sala riunioni cade ogni tanto. In ufficio va tutto. La prossima riunione è giovedì.', impact: 'Medium', urgency: 'Low', cat: 'Rete' },
  { title: 'Lo scanner del magazzino è lento', text: 'Lo scanner dei codici del magazzino è lento, ma funziona. I ragazzi si lamentano, quando avete tempo guardate.', impact: 'Medium', urgency: 'Medium', cat: 'Hardware' },
  { title: 'Il secondo monitor sfarfalla', text: 'Il secondo monitor ogni tanto sfarfalla. Lavoro lo stesso, quando potete.', impact: 'Low', urgency: 'Low', cat: 'Hardware' },
  { title: 'Vorrei uno sfondo diverso', text: 'URGENTISSIMO!!! Vorrei cambiare lo sfondo del desktop ma non trovo dove si fa.', impact: 'Low', urgency: 'Low', cat: 'Software' },
  { title: 'Il mouse fa doppio clic da solo', text: 'Il mouse ogni tanto fa doppio clic da solo. Lo uso lo stesso, ne avete uno di scorta?', impact: 'Low', urgency: 'Medium', cat: 'Hardware' },
];

const FREE_TEXT = ['Ciao, non riesco a entrare. Grazie.', 'Non va. Potete guardare?', 'Mi dà errore. Aiuto.'];

const tkt = (id: number, caller: string, company: string, title: string, text: string, age: number, extra: Partial<DeskTicket> = {}): DeskTicket => ({
  id,
  caller,
  company,
  title,
  text,
  age,
  opened: '22/12/2045 09:00',
  kind: 'Incident',
  category: 'Generale',
  state: 'New',
  group: 'Help desk',
  notes: [],
  responded: false,
  ...extra,
});

function deskPc(c: Ctx, tickets: DeskTicket[], kb: KbArticle[] = []): WinSystem {
  const desk: DeskState = { me: 'tecnico', now: '22/12/2045 09:00', tickets, kb, groups: GROUPS, log: [] };
  const spec = randomPc(c.r, { hostname: 'HELPDESK-01', user: 'tecnico', os: { desk } as unknown as WinOs });
  return makePc(spec);
}

const dlog = (sh: Shell, re: RegExp) => !!deskOf(sh)?.log.some((l) => re.test(l));
const tk = (sh: Shell, id: number) => deskOf(sh)?.tickets.find((t) => t.id === id);
const pick = <T,>(r: Rng, arr: readonly T[], n: number): T[] => r.shuffle(arr).slice(0, n);
const firstName = (p: string) => p.split(' ')[0];

export const GW9: Gen[] = [
  // ------------------------------------------------------------ priorità
  {
    id: 'w-prio',
    dirName: 'desk',
    make: (c: Ctx) => {
      const n = c.lv;
      const cases = pick(c.r, CASES, n + 1);
      const base = c.r.int(5100, 5800);
      const tickets = cases.map((k, i) => tkt(base + i, c.r.pick(PEOPLE), c.r.pick(COMPANIES), k.title, k.text, c.r.int(5, 90), { category: k.cat }));
      const todo = tickets.slice(0, n);
      const want = cases.slice(0, n);
      const ids = todo.map((t) => t.id).join(', ');
      return {
        title: n === 1 ? 'Quanto pesa' : 'La coda da valutare',
        prompt: n === 1 ? `Leggi il ticket **${ids}** e dagli impatto e urgenza giusti.` : `Leggi i ticket **${ids}** e dai a ognuno impatto e urgenza giusti.`,
        hints: [
          'Impatto: quante persone, quanto lavoro fermo. Urgenza: c\'è una scadenza vicina? Leggi con Get-Ticket -Id, poi Set-Ticket -Impact -Urgency.',
          todo.map((t, i) => `Set-Ticket -Id ${t.id} -Impact ${want[i].impact} -Urgency ${want[i].urgency}`).join('; '),
        ],
        state: (sh) => todo.every((t, i) => tk(sh, t.id)?.impact === want[i].impact && tk(sh, t.id)?.urgency === want[i].urgency),
        solve: [...todo.map((t) => `Get-Ticket -Id ${t.id}`), ...todo.map((t, i) => `Set-Ticket -Id ${t.id} -Impact ${want[i].impact} -Urgency ${want[i].urgency}`)],
        pc: deskPc(c, tickets),
        console: 'ps',
      };
    },
  },
  // ------------------------------------------------------------ scadenze
  {
    id: 'w-due',
    dirName: 'desk',
    make: (c: Ctx) => {
      const base = c.r.int(5100, 5800);
      const n = 3 + c.lv;
      const cases = pick(c.r, CASES, n);
      const tickets = cases.map((k, i) => tkt(base + i * 3, c.r.pick(PEOPLE), c.r.pick(COMPANIES), k.title, k.text, c.r.int(1, 300), { category: k.cat, impact: k.impact, urgency: k.urgency }));
      // livello 3: il ticket più vecchio è in attesa, quindi non conta
      if (c.lv === 3) {
        const old = tickets[0];
        old.age = 900;
        old.state = 'OnHold';
        old.responded = true;
        old.notes = [{ at: '22/12/2045 08:00', by: 'tecnico', text: 'Chiesto all\'utente il messaggio d\'errore esatto.', public: true }];
      }
      const SLA: Record<string, [number, number]> = { P1: [15, 240], P2: [30, 480], P3: [240, 1440], P4: [480, 7200] };
      const left = (t: DeskTicket) => {
        if (t.state === 'OnHold') return Infinity;
        const s = SLA[priorityOf(t.impact, t.urgency)!];
        return (t.responded ? s[1] : s[0]) - t.age;
      };
      const sorted = [...tickets].sort((a, b) => left(a) - left(b));
      // niente pareggi in cima
      if (left(sorted[1]) === left(sorted[0])) sorted[1].age -= 1;
      const first = sorted[0];
      return {
        title: 'Chi scade per primo',
        prompt: `La coda ha già le priorità. Quale ticket prendi per primo, quello con la scadenza più vicina (o già passata)? Invia il suo Id con \`flag\`.`,
        hints: ['Get-Ticket, poi ordina per la proprietà DueMin. I ticket in attesa hanno l\'orologio fermo.', 'Get-Ticket | Sort-Object DueMin'],
        answer: [String(first.id)],
        solve: ['Get-Ticket | Sort-Object DueMin'],
        pc: deskPc(c, tickets),
        console: 'ps',
      };
    },
  },
  // ------------------------------------------------------------ la risposta
  {
    id: 'w-reply',
    dirName: 'desk',
    make: (c: Ctx) => {
      const id = c.r.int(5100, 5800);
      const who = c.r.pick(PEOPLE);
      const k = c.r.pick(CASES.filter((x) => x.impact !== 'Low'));
      const t = tkt(id, who, c.r.pick(COMPANIES), k.title, k.text, c.r.int(3, 12), { category: k.cat, impact: k.impact, urgency: k.urgency });
      const hour = c.r.pick(['10', '11', '14', '15', '16']);
      const reply = `Send-TicketReply -Id ${id} -Text "Ciao ${firstName(who)}, ho letto la tua richiesta e ci sto lavorando adesso. Ti aggiorno entro le ${hour}."`;
      const note = `Add-TicketNote -Id ${id} -Text "Letto il ticket, sintomo confermato dall'utente al telefono. Controllo in corso."`;
      if (c.lv === 1)
        return {
          title: 'La prima risposta',
          prompt: `Rispondi a **${who}** sul ticket **${id}**: hai letto, ci stai lavorando e dici **quando** la aggiorni. Niente parole tecniche e niente rimproveri.`,
          hints: ['Send-TicketReply -Id N -Text "...": il nome, cosa succede, un orario. Se LumenDesk ti avvisa, rispondi di nuovo meglio: conta l\'ultima.', reply],
          state: (sh) => [...(deskOf(sh)?.log ?? [])].reverse().find((l) => l.startsWith(`reply:${id}:`)) === `reply:${id}:clean:time:kind`,
          solve: [reply],
          pc: deskPc(c, [t]),
          console: 'ps',
        };
      if (c.lv === 2)
        return {
          title: 'Risposta e nota',
          prompt: `Rispondi a **${who}** sul ticket **${id}** (senza gergo, con un orario), poi lascia una **nota di lavoro** per i colleghi e prendi in carico il ticket a nome **tecnico**.`,
          hints: ['Send-TicketReply, Add-TicketNote, poi Set-Ticket -State InProgress -AssignedTo tecnico.', `${reply}; ${note}; Set-Ticket -Id ${id} -State InProgress -AssignedTo tecnico`],
          state: (sh) => dlog(sh, new RegExp(`^reply:${id}:clean:time:kind$`)) && !!tk(sh, id)?.notes.some((n) => !n.public) && tk(sh, id)?.assignedTo?.toLowerCase() === 'tecnico',
          solve: [reply, note, `Set-Ticket -Id ${id} -State InProgress -AssignedTo tecnico`],
          pc: deskPc(c, [t]),
          console: 'ps',
        };
      // livello 3: un ticket che non dice niente, da mettere in attesa
      const vague = tkt(id, who, c.r.pick(COMPANIES), 'Problema', c.r.pick(FREE_TEXT), c.r.int(3, 12), { category: 'Generale', impact: 'Low', urgency: 'Medium' });
      const ask = `Send-TicketReply -Id ${id} -Text "Ciao ${firstName(who)}, dove vedi il problema, che messaggio compare e da quando? Se mi rispondi entro le ${hour} ti richiamo subito."`;
      return {
        title: 'Il ticket che non dice niente',
        prompt: `Il ticket **${id}** di ${who} non dice abbastanza per lavorare. Fai le domande che servono (con un orario) e metti il ticket **in attesa**.`,
        hints: ['Send-TicketReply con domande precise e un orario, poi Set-Ticket -State OnHold.', `${ask}; Set-Ticket -Id ${id} -State OnHold`],
        state: (sh) => tk(sh, id)?.state === 'OnHold' && dlog(sh, new RegExp(`^reply:${id}:clean:time:`)),
        solve: [ask, `Set-Ticket -Id ${id} -State OnHold`],
        pc: deskPc(c, [vague]),
        console: 'ps',
      };
    },
  },
  // ------------------------------------------------------------ la chiusura
  {
    id: 'w-close',
    dirName: 'desk',
    make: (c: Ctx) => {
      const id = c.r.int(5100, 5800);
      const who = c.r.pick(PEOPLE);
      const fix = c.r.pick([
        { title: 'Non stampa dal mio PC', cause: 'Servizio Spooler fermo sul PC dell\'utente', sol: 'Start-Service Spooler. Verificato: stampa di prova uscita con l\'utente', say: 'si era fermato il programma che manda le stampe: ora è ripartito' },
        { title: 'Cartelle che chiedono la password', cause: 'Orologio del PC indietro di 8 minuti rispetto al dominio', sol: 'w32tm /resync. Verificato: la cartella si apre e l\'orologio è allineato', say: 'l\'orologio del PC era indietro e il server non ti riconosceva: ora è a posto' },
        { title: 'PC senza rete dopo il blackout', cause: 'Il PC si è acceso prima del router e ha preso un indirizzo 169.254', sol: 'ipconfig /release e /renew. Verificato: indirizzo della rete giusta e ping del gateway riuscito', say: 'il PC si era acceso prima del router: ora è collegato di nuovo' },
      ]);
      const t = tkt(id, who, c.r.pick(COMPANIES), fix.title, 'Vedi la telefonata di stamattina.', 40, { category: 'Generale', impact: 'Medium', urgency: 'Medium', state: 'InProgress', assignedTo: 'tecnico' });
      if (c.lv === 1) {
        t.responded = true;
        t.notes = [{ at: '22/12/2045 08:30', by: 'tecnico', text: 'Ho letto, ci lavoro subito.', public: true }];
      }
      const reply = `Send-TicketReply -Id ${id} -Text "Ciao ${firstName(who)}, ${fix.say}. Se il problema torna entro domani, scrivici subito."`;
      const close = `Close-Ticket -Id ${id} -Cause "${fix.cause}" -Solution "${fix.sol}"`;
      const done = (sh: Shell) => tk(sh, id)?.state === 'Resolved';
      if (c.lv === 1)
        return {
          title: 'Chiudere bene',
          prompt: `Il guasto del ticket **${id}** è risolto. Causa: ${fix.cause.toLowerCase()}. Soluzione: ${fix.sol.split('.')[0]}. Chiudi il ticket con **causa**, **soluzione** e **verifica**.`,
          hints: ['Close-Ticket -Id N -Cause "..." -Solution "...": nella soluzione, i passi e come hai verificato.', close],
          state: done,
          solve: [close],
          pc: deskPc(c, [t]),
          console: 'ps',
        };
      return {
        title: c.lv === 2 ? 'Dillo, poi chiudi' : 'La chiusura completa',
        prompt: `Il guasto del ticket **${id}** è risolto. Causa: ${fix.cause.toLowerCase()}. Soluzione: ${fix.sol.split('.')[0]}. Avvisa ${who} in parole semplici, poi chiudi il ticket con causa, soluzione e verifica.${c.lv === 3 ? ' Poi scrivi un articolo nella base di conoscenza con il sintomo nel titolo.' : ''}`,
        hints: ['Prima Send-TicketReply (LumenDesk non chiude senza), poi Close-Ticket.' + (c.lv === 3 ? ' Infine New-KBArticle -Title -Text -Tags.' : ''), reply + '; ' + close],
        state: (sh) => done(sh) && (c.lv < 3 || dlog(sh, /^kbnew:/)),
        solve: [reply, close, ...(c.lv === 3 ? [`New-KBArticle -Title "${fix.title}" -Text "Causa: ${fix.cause}. Soluzione e verifica: ${fix.sol}." -Tags "${fix.title.toLowerCase().split(' ').slice(0, 2).join(', ')}"`] : [])],
        pc: deskPc(c, [t]),
        console: 'ps',
      };
    },
  },
  // ------------------------------------------------------------ cosa si ripete
  {
    id: 'w-recur',
    dirName: 'desk',
    make: (c: Ctx) => {
      const cats = c.r.shuffle(['Stampanti', 'Account', 'Rete', 'Posta', 'Software', 'Hardware']);
      const counts = [c.r.int(9, 11), c.r.int(3, 5), c.r.int(2, 4), c.r.int(1, 3)];
      const tickets: DeskTicket[] = [];
      let id = c.r.int(4000, 4500);
      const repeat = c.r.pick(PEOPLE);
      const repeatN = c.r.int(3, 5);
      counts.forEach((n, i) => {
        for (let j = 0; j < n; j++) tickets.push(tkt(id++, c.r.pick(PEOPLE.filter((p) => p.split(' ')[1] !== repeat.split(' ')[1])), c.r.pick(COMPANIES), `Problema di ${cats[i].toLowerCase()}`, 'Vedi storico.', 5000, { category: cats[i], state: 'Resolved', responded: true, impact: 'Medium', urgency: 'Medium' }));
      });
      for (let j = 0; j < repeatN; j++) tickets.push(tkt(id++, repeat, 'Studio Marchi', 'Il PC si spegne da solo', 'Ancora.', 3000 - j * 500, { category: cats[3], state: 'Resolved', responded: true, impact: 'Medium', urgency: 'Medium', cause: 'boh', solution: 'sistemato' }));
      const all = c.r.shuffle(tickets);
      if (c.lv === 1) {
        const top = cats[0];
        return {
          title: 'Il problema dietro i ticket',
          prompt: `Raggruppa per categoria i ticket **risolti** del mese. Quale categoria ha più ticket? Inviala con \`flag\`.`,
          hints: ['Get-Ticket -State Resolved, poi Group-Object sulla proprietà Category.', 'Get-Ticket -State Resolved | Group-Object Category'],
          answer: [top],
          solve: ['Get-Ticket -State Resolved | Group-Object Category'],
          pc: deskPc(c, all),
          console: 'ps',
        };
      }
      if (c.lv === 3)
        return {
          title: 'Quanti, di quella categoria',
          prompt: `Nel rapporto del mese serve un numero: quanti ticket **risolti** ci sono nella categoria **${cats[0]}**? Invia il numero con \`flag\`.`,
          hints: ['Get-Ticket -State Resolved, poi Group-Object Category: guarda la colonna Count.', 'Get-Ticket -State Resolved | Group-Object Category'],
          answer: [String(counts[0])],
          solve: ['Get-Ticket -State Resolved | Group-Object Category'],
          pc: deskPc(c, all),
          console: 'ps',
        };
      const surname = repeat.split(' ')[1];
      return {
        title: 'Il cliente che torna',
        prompt: `**${repeat}** ha scritto di nuovo, arrabbiato. Quanti ticket ha aperto nell'ultimo mese? Invia il numero con \`flag\`.`,
        hints: ['Get-Ticket con -Caller e il cognome, poi Measure-Object.', `Get-Ticket -Caller ${surname} | Measure-Object`],
        answer: [String(repeatN)],
        solve: [`Get-Ticket -Caller ${surname} | Measure-Object`],
        pc: deskPc(c, all),
        console: 'ps',
      };
    },
  },
  // ------------------------------------------------------------ base di conoscenza
  {
    id: 'w-kb',
    dirName: 'desk',
    make: (c: Ctx) => {
      const arts: KbArticle[] = [
        { id: 'KB0042', title: 'Errore 1398 sulle cartelle condivise del dominio', tags: ['1398', 'kerberos', 'ora'], text: 'Orologio lontano più di 5 minuti dal controller: w32tm /config /syncfromflags:domhier /update e w32tm /resync. Verifica: la cartella si apre.' },
        { id: 'KB0017', title: 'La stampa resta in coda e non esce', tags: ['stampante', 'coda', 'spooler'], text: 'Spooler fermo su quel PC: Start-Service Spooler. Verifica: stampa di prova.' },
        { id: 'KB0008', title: 'PC con indirizzo 169.254 dopo un blackout', tags: ['169.254', 'apipa', 'rete'], text: 'Il PC si è acceso prima del router: ipconfig /release e /renew. Verifica: ping del gateway.' },
        { id: 'KB0055', title: 'Windows Update fermo con errore 0x80070422', tags: ['0x80070422', 'aggiornamenti', 'wuauserv'], text: 'Servizio Windows Update disattivato: Set-Service wuauserv -StartupType Manual e Start-Service wuauserv. Verifica: aggiornamenti scaricati.' },
        { id: 'KB0063', title: 'Outlook chiede la password ogni dieci minuti', tags: ['outlook', 'password', 'posta'], text: 'Credenziali vecchie in Gestione credenziali: rimuoverle e riavviare Outlook. Verifica: un\'ora senza richieste.' },
      ].map((a, i) => ({ ...a, id: `KB${String(c.r.int(1, 9))}${String(i)}${String(c.r.int(10, 99))}` }));
      const target = c.r.pick(arts);
      const key = target.tags[0];
      const t = tkt(c.r.int(5100, 5800), c.r.pick(PEOPLE), c.r.pick(COMPANIES), target.title, `Ho un problema: ${target.title.toLowerCase()}. Cosa faccio?`, 20, { category: 'Generale' });
      if (c.lv < 3)
        return {
          title: 'Qualcuno l\'ha già risolto',
          prompt: `Ticket ${t.id}: "${target.title}". Prima di indagare, cerca nella base di conoscenza. Qual è l'Id dell'articolo giusto? Invialo con \`flag\`.`,
          hints: ['Search-KB con la parola più precisa del sintomo (meglio un codice d\'errore).', `Search-KB ${key}`],
          answer: [target.id],
          solve: [`Search-KB ${key}`],
          pc: deskPc(c, [t], arts),
          console: 'ps',
        };
      return {
        title: 'Un articolo che mancava',
        prompt: `Nessun articolo parla dello **scanner del magazzino che perde la rete Wi-Fi dopo la sospensione**: Teo l'ha risolto disattivando il risparmio energetico della scheda di rete. Scrivi l'articolo: il titolo deve contenere la parola **scanner**, il testo causa, soluzione e verifica.`,
        hints: ['New-KBArticle -Title "sintomo" -Text "causa, soluzione, verifica" -Tags "parole"', 'New-KBArticle -Title "Lo scanner del magazzino perde il Wi-Fi dopo la sospensione" -Text "Causa: risparmio energetico della scheda di rete. Soluzione: disattivarlo nelle proprietà della scheda. Verifica: dopo la sospensione lo scanner resta collegato." -Tags "scanner, wi-fi, sospensione"'],
        state: (sh) => dlog(sh, /^kbnew:kb\d+:.*scanner/i),
        solve: ['New-KBArticle -Title "Lo scanner del magazzino perde il Wi-Fi dopo la sospensione" -Text "Causa: risparmio energetico della scheda di rete. Soluzione: disattivarlo nelle proprietà della scheda. Verifica: dopo la sospensione lo scanner resta collegato." -Tags "scanner, wi-fi, sospensione"'],
        pc: deskPc(c, [t], arts),
        console: 'ps',
      };
    },
  },
  // ------------------------------------------------------------ escalation
  {
    id: 'w-escal',
    dirName: 'desk',
    make: (c: Ctx) => {
      const id = c.r.int(5100, 5800);
      const pcName = `PC-${c.r.pick(['ORSA', 'DAMA', 'GRECO', 'CORTI'])}-${String(c.r.int(2, 30)).padStart(2, '0')}`;
      const sc = c.r.pick([
        { group: 'Sicurezza', title: 'Account bloccati di notte', text: `Avviso dal controller: ${c.r.int(3, 6)} account di uffici diversi bloccati tra le 02:41:03 e le 02:41:30. Nome computer chiamante: ${pcName} per tutti. Ufficio chiuso.`, note: `Account bloccati in 30 secondi alle 02:41, tutti da ${pcName}, ufficio chiuso. Possibile password spraying. Non ho sbloccato niente e non ho toccato il PC.` },
        { group: 'Fornitore', title: 'Tastiera del portatile rotta', text: `La tastiera del portatile non scrive più metà delle lettere. È un Lenovo ThinkPad comprato quattro mesi fa, numero di serie PF${c.r.hex(6).toUpperCase()}.`, note: 'Lenovo ThinkPad in garanzia (acquisto di quattro mesi fa), tastiera guasta. Numero di serie nel ticket. Salvare i dati prima della spedizione.' },
        { group: 'Rete', title: 'Tutto il primo piano senza rete', text: 'Da dieci minuti tutto il primo piano è senza rete, cavo e Wi-Fi. Il piano terra va. Le luci dello switch nell\'armadio sono spente.', note: 'Primo piano senza rete da dieci minuti, piano terra ok. Luci dello switch del primo piano spente: probabile alimentazione o guasto dello switch.' },
        { group: 'Sistemisti', title: 'Il server dei file è pieno', text: 'Nessuno riesce a salvare sulla cartella condivisa: "disco pieno". Il server è quello dell\'ufficio, nel ripostiglio.', note: 'Cartella condivisa piena, nessuno riesce a salvare. Sul server serve un accesso amministrativo che l\'help desk non ha.' },
      ]);
      const t = tkt(id, c.r.pick(PEOPLE), c.r.pick(COMPANIES), sc.title, sc.text, c.r.int(5, 40), { category: 'Generale' });
      const move = `Move-Ticket -Id ${id} -Group ${sc.group} -Note "${sc.note}"`;
      if (c.lv === 1)
        return {
          title: 'A chi lo passi',
          prompt: `Leggi il ticket **${id}**. Non è un caso da primo livello: a quale gruppo va passato? Invia il nome con \`flag\`.`,
          hints: [`Get-Ticket -Id ${id}, poi pensa: permessi, attacco, garanzia, rete? I gruppi sono: ${GROUPS.slice(1).join(', ')}.`, `Get-Ticket -Id ${id}; Get-Help Move-Ticket`],
          answer: [sc.group],
          solve: [`Get-Ticket -Id ${id}`, `Move-Ticket -Id ${id} -Group ${sc.group} -Note "${sc.note}"`],
          pc: deskPc(c, [t]),
          console: 'ps',
        };
      return {
        title: 'Passare la palla',
        prompt: `Leggi il ticket **${id}** e passalo al gruppo giusto (${GROUPS.slice(1).join(', ')}) con una nota completa: cosa succede, cosa hai visto, cosa hai fatto o non fatto.${c.lv === 3 ? ' Prima dagli impatto e urgenza.' : ''}`,
        hints: ['Get-Ticket -Id; poi Move-Ticket -Group -Note con i fatti.' + (c.lv === 3 ? ' Prima Set-Ticket -Impact -Urgency.' : ''), move],
        state: (sh) => dlog(sh, new RegExp(`^move:${id}:${sc.group.toLowerCase()}$`)) && (c.lv < 3 || !!priorityOf(tk(sh, id)?.impact, tk(sh, id)?.urgency)),
        solve: [`Get-Ticket -Id ${id}`, ...(c.lv === 3 ? [`Set-Ticket -Id ${id} -Impact High -Urgency High`] : []), move],
        pc: deskPc(c, [t]),
        console: 'ps',
      };
    },
  },
];

export const STORIES_W9: Record<string, string[]> = {
  'w-prio': [`@teo: Lunedì mattina, la coda del fine settimana. Prima di toccare niente, leggi e dai un peso a ogni ticket.`, `@ilse: Chi scrive in maiuscolo non ha per forza la priorità più alta. Leggi cosa c'è scritto, non come.`],
  'w-due': [`@teo: Le priorità ci sono. Adesso conta l'orologio: chi aspetta da più tempo di quello che abbiamo promesso?`, `@ilse: In attesa vuol dire orologio fermo. Non farti spaventare da un ticket vecchio che aspetta l'utente.`],
  'w-reply': [`@ilse: Due righe con un orario valgono più di un'ora di lavoro in silenzio. L'utente deve sapere che ci sei.`, `@teo: Niente gergo. Se tua nonna non capisce la risposta, riscrivila.`],
  'w-close': [`@ilse: "Sistemato" non vuol dire niente. Fra sei mesi chi legge deve capire cosa è successo e cosa hai fatto.`, `@teo: Prima lo dici all'utente, poi chiudi. Mai il contrario.`],
  'w-recur': [`@ilse: Un incidente lo chiudi. Cinque incidenti uguali sono un problema, e il problema si cerca nei ticket chiusi.`, `@teo: Quando un cliente scrive arrabbiato, guarda la sua storia prima di rispondere. Spesso ha ragione.`],
  'w-kb': [`@teo: Prima di inventare, cerca. Qualcuno l'ha già risolto, e l'ha scritto.`, `@ilse: Un articolo che nessuno trova è un articolo che non esiste. Il titolo dice il sintomo.`],
  'w-escal': [`@teo: Non è una sconfitta passare un caso. È una sconfitta passarlo senza dire cosa hai visto.`, `@ilse: Attacchi, garanzie, permessi che non hai: lo passi subito, con i fatti, e non tocchi niente.`],
};
