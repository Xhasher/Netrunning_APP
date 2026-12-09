// Laboratorio "Costruttore di reti": zone, host e regole di firewall in ordine.
// La prima regola che corrisponde decide; se nessuna corrisponde, il traffico è bloccato.

export type Zone = 'internet' | 'dmz' | 'lan' | 'srv' | 'mgmt';
export const ZONES: { id: Zone; label: string }[] = [
  { id: 'internet', label: 'Internet' },
  { id: 'dmz', label: 'DMZ' },
  { id: 'lan', label: 'Uffici (LAN)' },
  { id: 'srv', label: 'Server interni' },
  { id: 'mgmt', label: 'Gestione' },
];

export interface Host {
  id: string;
  label: string;
  zone: Zone;
  /** porte in ascolto */
  ports: number[];
}

export const HOSTS: Host[] = [
  { id: 'ext', label: 'Client esterno', zone: 'internet', ports: [] },
  { id: 'web', label: 'Sito MedNet', zone: 'dmz', ports: [80, 443] },
  { id: 'mail', label: 'Posta', zone: 'dmz', ports: [25, 443] },
  { id: 'pc', label: 'PC accettazione', zone: 'lan', ports: [445, 3389] },
  { id: 'db', label: 'Database pazienti', zone: 'srv', ports: [5432, 22] },
  { id: 'files', label: 'File server', zone: 'srv', ports: [445, 22] },
  { id: 'jump', label: 'Jump host admin', zone: 'mgmt', ports: [22] },
];

export const PORT_NAMES: Record<number, string> = {
  22: 'SSH', 25: 'SMTP', 80: 'HTTP', 443: 'HTTPS', 445: 'SMB', 3389: 'RDP', 5432: 'PostgreSQL',
};
export const ALL_PORTS = [22, 25, 80, 443, 445, 3389, 5432];

/** sorgente: una zona; destinazione: zona o host; 'any' per tutto */
export interface Rule {
  from: Zone | 'any';
  to: Zone | string;
  port: number | 'any';
  action: 'allow' | 'deny';
}

export interface Flow {
  from: string;
  to: string;
  port: number;
  want: 'allow' | 'deny';
  why: string;
}

export interface NetScenario {
  id: string;
  title: string;
  brief: string;
  start: Rule[];
  flows: Flow[];
  /** massimo di regole consentite (stimola regole precise ma non infinite) */
  maxRules: number;
}

const host = (id: string) => HOSTS.find((h) => h.id === id)!;

export const NET_SCENARIOS: NetScenario[] = [
  {
    id: 'dmz',
    title: 'La DMZ della clinica',
    brief:
      "La clinica apre il sito al pubblico. Il sito sta in DMZ e legge dal database interno. Scrivi le regole: da Internet si vede solo il sito, il database parla solo con chi ne ha bisogno, l'amministrazione passa dal jump host.",
    start: [],
    maxRules: 8,
    flows: [
      { from: 'ext', to: 'web', port: 443, want: 'allow', why: 'il sito pubblico deve essere raggiungibile in HTTPS' },
      { from: 'ext', to: 'db', port: 5432, want: 'deny', why: 'il database non deve mai essere esposto a Internet' },
      { from: 'ext', to: 'jump', port: 22, want: 'deny', why: "l'SSH di gestione non va lasciato aperto al mondo" },
      { from: 'web', to: 'db', port: 5432, want: 'allow', why: 'il sito legge gli appuntamenti dal database' },
      { from: 'web', to: 'pc', port: 445, want: 'deny', why: 'se il sito viene bucato non deve poter saltare agli uffici' },
      { from: 'pc', to: 'web', port: 443, want: 'allow', why: "l'accettazione usa il sito come tutti" },
      { from: 'pc', to: 'db', port: 5432, want: 'deny', why: 'i PC non parlano col database direttamente: passano dal sito' },
      { from: 'jump', to: 'db', port: 22, want: 'allow', why: 'gli amministratori entrano sul database solo dal jump host' },
      { from: 'pc', to: 'db', port: 22, want: 'deny', why: "l'SSH dai PC d'ufficio è un rischio: un PC infetto diventerebbe un admin" },
    ],
  },
  {
    id: 'order',
    title: "L'ordine conta",
    brief:
      'Un collega ha scritto queste regole ma il database risulta raggiungibile da tutti. Le regole sono giuste, l\'ordine no: la prima che corrisponde vince. Sistemale spostandole, senza aggiungerne.',
    start: [
      { from: 'any', to: 'any', port: 443, action: 'allow' },
      { from: 'any', to: 'srv', port: 'any', action: 'allow' },
      { from: 'internet', to: 'srv', port: 'any', action: 'deny' },
      { from: 'lan', to: 'db', port: 'any', action: 'deny' },
      { from: 'lan', to: 'files', port: 445, action: 'allow' },
    ],
    maxRules: 5,
    flows: [
      { from: 'ext', to: 'web', port: 443, want: 'allow', why: 'il sito pubblico resta raggiungibile' },
      { from: 'ext', to: 'db', port: 5432, want: 'deny', why: 'Internet non deve arrivare ai server interni' },
      { from: 'ext', to: 'files', port: 22, want: 'deny', why: 'Internet non deve arrivare ai server interni' },
      { from: 'pc', to: 'db', port: 5432, want: 'deny', why: 'gli uffici non toccano il database' },
      { from: 'pc', to: 'files', port: 445, want: 'allow', why: 'gli uffici usano le cartelle condivise' },
      { from: 'web', to: 'db', port: 5432, want: 'allow', why: 'il sito legge dal database' },
    ],
  },
  {
    id: 'ransom',
    title: 'Contenere il ransomware',
    brief:
      "Un PC dell'accettazione cifra file in rete. Mentre si indaga, isola gli uffici: niente SMB e RDP verso nessuno, ma la posta e il sito devono continuare a funzionare. Il jump host deve poter entrare sul PC per l'analisi.",
    start: [
      { from: 'lan', to: 'any', port: 'any', action: 'allow' },
      { from: 'internet', to: 'dmz', port: 443, action: 'allow' },
    ],
    maxRules: 7,
    flows: [
      { from: 'pc', to: 'files', port: 445, want: 'deny', why: 'il ransomware si diffonde e cifra via SMB' },
      { from: 'pc', to: 'db', port: 22, want: 'deny', why: 'nessun movimento laterale verso i server' },
      { from: 'pc', to: 'mail', port: 443, want: 'allow', why: 'la posta web deve continuare a funzionare' },
      { from: 'pc', to: 'web', port: 443, want: 'allow', why: "l'accettazione usa ancora il sito" },
      { from: 'jump', to: 'pc', port: 3389, want: 'allow', why: "l'analista si collega al PC dal jump host" },
      { from: 'ext', to: 'web', port: 443, want: 'allow', why: 'il sito pubblico resta online' },
      { from: 'ext', to: 'pc', port: 3389, want: 'deny', why: 'RDP esposto è la porta d\'ingresso preferita dei ransomware' },
    ],
  },
];

const matchTo = (to: string, h: Host) => to === 'any' || to === h.zone || to === h.id;

/** Indice della regola che decide (‑1 = nessuna: si applica il blocco di default). */
export function decidingRule(rules: readonly Rule[], from: string, to: string, port: number): number {
  const s = host(from);
  const d = host(to);
  return rules.findIndex((r) => (r.from === 'any' || r.from === s.zone) && matchTo(r.to, d) && (r.port === 'any' || r.port === port));
}

export function evaluate(rules: readonly Rule[], f: Pick<Flow, 'from' | 'to' | 'port'>): { allowed: boolean; rule: number } {
  const i = decidingRule(rules, f.from, f.to, f.port);
  return { allowed: i >= 0 && rules[i].action === 'allow', rule: i };
}

export interface NetCheck {
  results: { flow: Flow; allowed: boolean; ok: boolean; rule: number }[];
  passed: number;
  /** regole mai usate da nessun flusso verificato (spesso un segno di errore d'ordine) */
  shadowed: number[];
  tooMany: boolean;
  solved: boolean;
}

export function checkNet(sc: NetScenario, rules: readonly Rule[]): NetCheck {
  const results = sc.flows.map((flow) => {
    const { allowed, rule } = evaluate(rules, flow);
    return { flow, allowed, ok: allowed === (flow.want === 'allow'), rule };
  });
  const used = new Set(results.map((r) => r.rule));
  const shadowed = rules.map((_, i) => i).filter((i) => !used.has(i) && isShadowed(rules, i));
  const passed = results.filter((r) => r.ok).length;
  const tooMany = rules.length > sc.maxRules;
  return { results, passed, shadowed, tooMany, solved: passed === results.length && !tooMany };
}

/** Una regola è "in ombra" se ogni traffico che descrive è già deciso da una regola precedente. */
export function isShadowed(rules: readonly Rule[], i: number): boolean {
  const r = rules[i];
  const srcs = HOSTS.filter((h) => r.from === 'any' || r.from === h.zone);
  const dsts = HOSTS.filter((h) => matchTo(r.to, h));
  const ports = r.port === 'any' ? ALL_PORTS : [r.port];
  let any = false;
  for (const s of srcs)
    for (const d of dsts) {
      if (s.id === d.id) continue;
      for (const p of ports) {
        any = true;
        if (decidingRule(rules, s.id, d.id, p) === i) return false;
      }
    }
  return any;
}

/** Matrice zona→host: elenco delle porte aperte (solo porte in ascolto). */
export function reachMatrix(rules: readonly Rule[]): { from: Zone; to: string; open: number[] }[] {
  const out: { from: Zone; to: string; open: number[] }[] = [];
  for (const z of ZONES) {
    const src = HOSTS.find((h) => h.zone === z.id)!;
    for (const d of HOSTS) {
      if (d.zone === z.id) continue;
      out.push({ from: z.id, to: d.id, open: d.ports.filter((p) => evaluate(rules, { from: src.id, to: d.id, port: p }).allowed) });
    }
  }
  return out;
}

export function ruleText(r: Rule): string {
  const z = (x: string) => (x === 'any' ? 'qualsiasi' : ZONES.find((zz) => zz.id === x)?.label ?? HOSTS.find((h) => h.id === x)?.label ?? x);
  const p = r.port === 'any' ? 'tutte le porte' : `porta ${r.port}${PORT_NAMES[r.port] ? ` (${PORT_NAMES[r.port]})` : ''}`;
  return `${r.action === 'allow' ? 'PERMETTI' : 'BLOCCA'} da ${z(r.from)} a ${z(r.to)}, ${p}`;
}

export const hostLabel = (id: string) => host(id).label;
