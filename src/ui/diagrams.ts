// Schemi animati per la teoria: diagrammi di sequenza che si costruiscono un passo alla volta.
// Ogni passo ha una didascalia; si avanza con i pulsanti o con "Riproduci".
// Con il movimento ridotto i passi compaiono senza animazione.

export interface SeqMsg {
  from: number;
  to: number;
  label: string;
  /** didascalia del passo */
  say: string;
  /** messaggio ostile o falso (tratteggiato, segnato con ⚠) */
  bad?: boolean;
}

export interface Diagram {
  id: string;
  title: string;
  actors: string[];
  msgs: SeqMsg[];
}

export const DIAGRAMS: Diagram[] = [
  {
    id: 'tcp',
    title: 'La stretta di mano TCP',
    actors: ['Client', 'Server :443'],
    msgs: [
      { from: 0, to: 1, label: 'SYN  seq=100', say: 'Il client chiede di aprire una connessione: "sincronizziamo, parto dal numero 100".' },
      { from: 1, to: 0, label: 'SYN-ACK  seq=300 ack=101', say: 'Il server accetta: conferma il 100 (ack=101) e propone il suo numero, 300. Una porta chiusa risponderebbe con RST.' },
      { from: 0, to: 1, label: 'ACK  ack=301', say: 'Il client conferma: la connessione è aperta e i dati possono viaggiare. Una scansione SYN si ferma prima di questo passo.' },
      { from: 0, to: 1, label: 'dati (TLS, HTTP…)', say: 'Solo ora passano i dati dell\'applicazione. Alla fine si chiude con FIN da entrambe le parti.' },
    ],
  },
  {
    id: 'arp',
    title: 'ARP e chi si mette in mezzo',
    actors: ['PC 192.168.1.20', 'Tutta la rete', 'Router .1', 'Attaccante'],
    msgs: [
      { from: 0, to: 1, label: 'Chi ha 192.168.1.1?', say: 'Il PC conosce l\'IP del router ma non il suo indirizzo fisico (MAC): lo chiede a tutta la rete locale (broadcast).' },
      { from: 2, to: 0, label: '.1 è a aa:bb:cc:01', say: 'Il router risponde con il suo MAC. Il PC lo salva nella tabella ARP e manda lì il traffico.' },
      { from: 3, to: 0, label: '.1 è a ee:ee:ee:66', say: 'L\'attaccante manda risposte false senza che nessuno chieda: ARP non verifica chi risponde, e il PC aggiorna la tabella.', bad: true },
      { from: 0, to: 3, label: 'traffico per Internet', say: 'Ora il PC consegna tutto all\'attaccante, che lo inoltra al router dopo averlo letto: è un "uomo nel mezzo". Difese: Dynamic ARP Inspection sullo switch, cifratura end-to-end.', bad: true },
    ],
  },
  {
    id: 'http',
    title: 'Richiesta, risposta, sessione',
    actors: ['Browser', 'Server web'],
    msgs: [
      { from: 0, to: 1, label: 'POST /login  user+password', say: 'Il browser manda le credenziali nel corpo della richiesta. Senza HTTPS chiunque in mezzo le legge.' },
      { from: 1, to: 0, label: '302  Set-Cookie: sess=8f3a…', say: 'Il server verifica e risponde con un cookie di sessione: d\'ora in poi quel valore vale come la password.' },
      { from: 0, to: 1, label: 'GET /referti  Cookie: sess=8f3a…', say: 'HTTP non ricorda nulla: a ogni richiesta il browser rimanda il cookie e il server riconosce la sessione.' },
      { from: 1, to: 0, label: '200 OK  (pagina)', say: 'Se il cookie viene rubato (XSS, rete in chiaro) l\'attaccante entra senza password. Per questo: HttpOnly, Secure, SameSite e scadenza breve.' },
    ],
  },
  {
    id: 'dns',
    title: 'Come si trova un nome',
    actors: ['PC', 'Resolver', 'Radice', 'Server .city', 'Autoritativo'],
    msgs: [
      { from: 0, to: 1, label: 'mednet.city?', say: 'Il PC chiede al resolver (di solito il router o il provider). Se la risposta è in cache, finisce qui.' },
      { from: 1, to: 2, label: 'mednet.city?', say: 'Il resolver parte dalla radice, che non sa la risposta ma sa chi gestisce .city.' },
      { from: 1, to: 3, label: 'mednet.city?', say: 'Il server di .city indica il server autoritativo del dominio mednet.city.' },
      { from: 4, to: 1, label: 'A 203.0.113.40', say: 'L\'autoritativo dà la risposta vera, con una durata (TTL) per la cache.' },
      { from: 1, to: 0, label: 'A 203.0.113.40', say: 'Il PC ora sa dove collegarsi. Se qualcuno avvelena la cache del resolver, tutti i PC vanno all\'indirizzo sbagliato: DNSSEC firma le risposte.' },
    ],
  },
  {
    id: 'custody',
    title: 'La catena di custodia',
    actors: ['Scena', 'Primo intervento', 'Analista', 'Deposito'],
    msgs: [
      { from: 0, to: 1, label: 'disco, RAM, log', say: 'Si raccoglie in ordine di volatilità: prima la memoria, poi i dischi, poi i log remoti. Si annota chi, cosa, quando.' },
      { from: 1, to: 1, label: 'copia bit a bit + SHA-256', say: 'Si fa una copia esatta e se ne calcola l\'impronta. Si lavora sempre sulla copia, mai sull\'originale.' },
      { from: 1, to: 3, label: 'originale sigillato + modulo firmato', say: 'L\'originale va in deposito sigillato. Ogni passaggio di mano è firmato con data e ora.' },
      { from: 1, to: 2, label: 'copia + hash', say: 'L\'analista riceve la copia e ricalcola l\'hash: se coincide, la prova non è stata toccata.' },
      { from: 2, to: 2, label: 'analisi documentata', say: 'Ogni passo dell\'analisi è scritto e ripetibile. Un anello mancante nella catena può far escludere la prova in tribunale.' },
    ],
  },
  {
    id: 'hash',
    title: 'L\'impronta di un file',
    actors: ['File', 'SHA-256', 'Impronta'],
    msgs: [
      { from: 0, to: 1, label: '"referto: ok"', say: 'Una funzione di hash prende un contenuto di qualsiasi lunghezza…' },
      { from: 1, to: 2, label: '6b1f…e09a', say: '…e restituisce sempre un\'impronta della stessa lunghezza. Non si torna indietro: non è cifratura.' },
      { from: 0, to: 1, label: '"referto: Ok"', say: 'Cambia una sola lettera…' },
      { from: 1, to: 2, label: 'c7d2…41f3', say: '…e l\'impronta cambia completamente. Per questo l\'hash dimostra che un file non è stato alterato.', bad: true },
    ],
  },
];

/** Quale schema accompagna quale sezione del Manuale. */
export const SECTION_DIAGRAM: Record<string, string> = {
  'ch09#0': 'tcp',
  'ch02#2': 'tcp',
  'chH2#0': 'tcp',
  'ch09#1': 'arp',
  'ch07#0': 'http',
  'chH3#0': 'http',
  'ch02#1': 'dns',
  'chDF#0': 'custody',
  'ch06#0': 'hash',
};

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function diagramSvg(d: Diagram): string {
  const W = 340;
  const n = d.actors.length;
  const x = (i: number) => 20 + ((W - 40) * (i + 0.5)) / n;
  const top = 34;
  const row = 40;
  const H = top + d.msgs.length * row + 14;
  const heads = d.actors
    .map((a, i) => `<g class="dg-actor"><rect x="${x(i) - (W - 40) / n / 2 + 3}" y="2" width="${(W - 40) / n - 6}" height="24" rx="5"/><text x="${x(i)}" y="18" text-anchor="middle">${esc(a)}</text><line x1="${x(i)}" y1="26" x2="${x(i)}" y2="${H - 4}" class="dg-life"/></g>`)
    .join('');
  const msgs = d.msgs
    .map((m, k) => {
      const y = top + k * row + 24;
      if (m.from === m.to) {
        const cx = x(m.from);
        return `<g class="dg-m${m.bad ? ' bad' : ''}" data-k="${k}"><rect x="${cx - 70}" y="${y - 16}" width="140" height="22" rx="4" class="dg-self"/><text x="${cx}" y="${y - 1}" text-anchor="middle">${esc(m.label)}</text></g>`;
      }
      const x1 = x(m.from);
      const x2 = x(m.to);
      const dir = x2 > x1 ? 1 : -1;
      return `<g class="dg-m${m.bad ? ' bad' : ''}" data-k="${k}"><line x1="${x1}" y1="${y}" x2="${x2 - dir * 6}" y2="${y}" class="dg-arrow" marker-end="url(#dg-head)"/><text x="${(x1 + x2) / 2}" y="${y - 6}" text-anchor="middle">${m.bad ? '⚠ ' : ''}${esc(m.label)}</text></g>`;
    })
    .join('');
  return `<svg class="dg-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(d.title)}: ${esc(d.msgs.map((m, i) => `${i + 1}. ${d.actors[m.from]} → ${d.actors[m.to]}: ${m.label}`).join('; '))}">
    <defs><marker id="dg-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="dg-headp"/></marker></defs>
    ${heads}${msgs}</svg>`;
}

/** Il blocco completo: titolo, schema, didascalia e comandi. Si attiva con bindDiagrams. */
export function diagramHtml(id: string): string {
  const d = DIAGRAMS.find((x) => x.id === id);
  if (!d) return '';
  return `<figure class="dg" data-dg="${d.id}" data-step="0">
    <figcaption class="dg-title">▶ Schema animato · ${esc(d.title)}</figcaption>
    ${diagramSvg(d)}
    <p class="dg-say" aria-live="polite">Premi ▸ per vedere il primo passo.</p>
    <div class="dg-ctl"><button class="ghost small" data-dgo="-1" aria-label="Passo precedente">◂</button><span class="dg-n">0/${d.msgs.length}</span><button class="ghost small" data-dgo="1" aria-label="Passo successivo">▸</button><button class="ghost small" data-dgo="play">Riproduci</button></div>
  </figure>`;
}

export const diagramForSection = (chId: string, idx: number) => SECTION_DIAGRAM[`${chId}#${idx}`];

function setStep(fig: HTMLElement, k: number): void {
  const d = DIAGRAMS.find((x) => x.id === fig.dataset.dg);
  if (!d) return;
  const step = Math.max(0, Math.min(d.msgs.length, k));
  fig.dataset.step = String(step);
  fig.querySelectorAll<SVGGElement>('.dg-m').forEach((g) => {
    const i = Number(g.dataset.k);
    g.classList.toggle('on', i < step);
    g.classList.toggle('now', i === step - 1);
  });
  fig.querySelector('.dg-n')!.textContent = `${step}/${d.msgs.length}`;
  fig.querySelector('.dg-say')!.textContent = step ? `${step}. ${d.msgs[step - 1].say}` : 'Premi ▸ per vedere il primo passo.';
}

/** Collega tutti gli schemi dentro root (delegato: basta chiamarlo una volta per contenitore). */
export function bindDiagrams(root: HTMLElement): void {
  if (root.dataset.dgBound) return;
  root.dataset.dgBound = '1';
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-dgo]');
    const fig = b?.closest<HTMLElement>('.dg');
    if (!b || !fig) return;
    const cur = Number(fig.dataset.step ?? 0);
    const v = b.dataset.dgo!;
    if (v !== 'play') return setStep(fig, cur + Number(v));
    const d = DIAGRAMS.find((x) => x.id === fig.dataset.dg)!;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion');
    if (reduce) return setStep(fig, d.msgs.length);
    let k = 0;
    setStep(fig, 0);
    const t = window.setInterval(() => {
      if (!fig.isConnected || ++k > d.msgs.length) return window.clearInterval(t);
      setStep(fig, k);
    }, 2600);
  });
}
