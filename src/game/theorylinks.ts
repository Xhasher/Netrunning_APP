// Collega il Manuale del Runner alla campagna: ogni sezione di teoria viene agganciata alla
// lezione che tratta lo stesso argomento, e ogni sezione conosce le voci collegate (altre
// sezioni, schede dei comandi, termini del glossario). Tutto calcolato dai testi, senza DOM.

import { CHAPTERS } from '../content';
import { GLOSSARY } from '../content/glossary';
import { THEORY, type TheorySection } from '../content/theory';
import { MANPAGES } from '../engine/manpages';
import '../engine/manual';
import { commandsInMarkup } from './cmdparse';

export interface SecRef {
  chId: string;
  idx: number;
}

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const forms = new Map<string, { term: string; exact: boolean; raw: string }>();
for (const e of GLOSSARY) for (const f of [e.term, ...(e.aliases ?? [])]) forms.set(f.toLowerCase(), { term: e.term, exact: !!e.exact, raw: f });
const RE = new RegExp(`(?<![\\p{L}\\p{N}_&/.-])(${[...forms.keys()].sort((a, b) => b.length - a.length).map(escRe).join('|')})(?![\\p{L}\\p{N}_/-])`, 'giu');

/** Termini del glossario citati in un testo (nella forma canonica), in ordine di comparsa. */
export function glossaryTerms(text: string): string[] {
  const out: string[] = [];
  const plain = text.replace(/`[^`]*`/g, ' ');
  for (const m of plain.matchAll(RE)) {
    const f = forms.get(m[1].toLowerCase());
    if (!f || (f.exact && m[1] !== f.raw && m[1] !== f.term)) continue;
    if (!out.includes(f.term)) out.push(f.term);
  }
  return out;
}

/** Comandi citati che hanno una scheda nel Manuale. */
export function manualCommands(text: string): string[] {
  return commandsInMarkup(text).filter((c) => MANPAGES[c]?.description?.length && c !== 'assign' && c !== 'script');
}

/** In quale missione del capitolo (1, 2, ...) si approfondisce ogni sezione; 0 = la sceglie il testo. */
const PLACE: Record<string, number[]> = {
  ch01: [1, 2, 5, 6], chF: [1, 2, 3, 4], ch02: [1, 2, 3, 4], ch03: [1, 2, 3, 3], ch04: [1, 2, 3], chAM: [2, 4, 0],
  ch05: [1, 2, 3], ch06: [1, 0, 3], chPY: [1, 3, 4], ch07: [1, 2, 3], ch08: [1, 2, 4, 3], chSOC: [1, 2, 3],
  ch09: [1, 0, 2, 4], ch10: [1, 2, 4], ch11: [2, 3, 4], chEH: [1, 3, 4], chPT: [1, 3, 4], ch12: [4, 2, 3],
  chDF: [1, 2, 3], chIA: [1, 2, 3, 4], chWL: [1, 2, 3, 4], chDS: [1, 2, 3, 4], chGV: [1, 2, 3, 4], chSJ: [1, 2, 5], ch13: [1, 1, 3],
  chH0: [1, 4, 2], chH1: [4, 3, 6], chH2: [3, 4, 2], chH3: [3, 4, 2], chH4: [3, 4, 5], chH5: [1, 2, 3, 4],
  chW1: [1, 2, 3, 4],
  chW2: [1, 2, 3, 4],
  chW3: [1, 2, 3, 4],
  chW4: [1, 2, 3, 4],
  chW5: [1, 2, 3, 4],
  chW6: [1, 2, 3, 4],
  chW7: [1, 2, 3, 4],
  chW8: [1, 2, 3, 4, 5, 6],
  chW9: [1, 2, 3, 4, 5],
};

/** Argomenti trasversali: servono a trovare le voci collegate anche quando cambiano le parole. */
const TOPICS: [string, RegExp][] = [
  ['password', /password|credenzial/],
  ['log', /\blog\b|registr|journal|diario/],
  ['phishing', /phishing|ingegneria sociale/],
  ['permessi', /permess|privilegi|sudo|\broot\b|uid/],
  ['rete', /\brete\b|indirizz|router|subnet|sottoret/],
  ['porte', /\bport[ae]\b|servizi in ascolto|nmap/],
  ['web', /\bhttp|sito|cookie|sessione|browser/],
  ['ia', /\bia\b|agente|llm|modello linguistico/],
  ['prove', /prove|catena di custodia|forense|impronta/],
  ['report', /report|rapporto/],
  ['legge', /autorizzazion|perimetro|615-ter|legge|reato/],
  ['backup', /backup|ransomware/],
  ['crypto', /cifra|hash|chiave pubblica|chiave privata|sha-256/],
  ['vuln', /vulnerabilit|cve|cvss|kev|aggiornament/],
  ['ssh', /\bssh\b/],
  ['firewall', /firewall|filtrat|blocc/],
  ['dns', /\bdns\b|dominio|sottodomini/],
  ['script', /script|bash|\$1|codic[ei] di uscita/],
  ['python', /python|counter|try\/except/],
  ['windows', /windows|powershell|active directory|event id/],
  ['incidente', /incident|contenim|eradicaz|persistenza/],
  ['rilevamento', /siem|regol[ae] di rilevamento|falsi positivi|falso positivo|allarm/],
  ['account', /account|mfa|autenticazion|identit/],
  ['cloud', /cloud|bucket|iaas|saas/],
  ['osint', /osint|fonti pubbliche|metadati|ricognizion/],
];

const bold = (text: string) => [...text.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1].toLowerCase());

/** Le "parole chiave" di un testo: comandi, termini del glossario, parole in grassetto. */
export function termsOf(text: string): Set<string> {
  const low = text.toLowerCase();
  return new Set([
    ...manualCommands(text).map((c) => 'cmd:' + c),
    ...glossaryTerms(text).map((t) => 'gl:' + t.toLowerCase()),
    ...bold(text).map((b) => 'b:' + b),
    ...TOPICS.filter(([, re]) => re.test(low)).map(([t]) => 'tp:' + t),
  ]);
}

const sectionText = (s: TheorySection) => `${s.title}\n${s.text}\n${s.street ?? ''}\n${s.real ?? ''}`;
const overlap = (a: Set<string>, b: Set<string>) => {
  let n = 0;
  for (const x of a) if (b.has(x)) n++;
  return n;
};

let placement: Map<string, SecRef[]> | null = null;
let homeOf: Map<string, { missionId: string; step: number }> | null = null;

/** Dove compare ogni sezione nella campagna: chiave "missione#passo" → sezioni da mostrare. */
function build(): void {
  placement = new Map();
  homeOf = new Map();
  for (const ch of CHAPTERS) {
    const doc = THEORY[ch.id];
    if (!doc) continue;
    const lessons: { key: string; missionId: string; step: number; mi: number; terms: Set<string> }[] = [];
    ch.missions.forEach((m, mi) =>
      m.steps.forEach((s, si) => {
        if (s.kind === 'lesson' && !s.auto) lessons.push({ key: `${m.id}#${si}`, missionId: m.id, step: si, mi, terms: termsOf(s.body + '\n' + (m.title ?? '')) });
      }),
    );
    if (!lessons.length) continue;
    doc.sections.forEach((sec, idx) => {
      const st = termsOf(sectionText(sec));
      const want = PLACE[ch.id]?.[idx] ?? 0;
      const pool = want > 0 && lessons.some((l) => l.mi === want - 1) ? lessons.filter((l) => l.mi === want - 1) : lessons;
      let best = -1;
      let pick = pool[0];
      for (const l of pool) {
        const sc = overlap(st, l.terms);
        if (sc > best) {
          best = sc;
          pick = l;
        }
      }
      if (best <= 0 && pool === lessons) {
        // nessuna parola in comune: in proporzione, nella missione che corrisponde alla posizione della sezione
        const mi = Math.min(ch.missions.length - 1, Math.floor((idx / doc.sections.length) * ch.missions.length));
        pick = lessons.find((l) => l.mi >= mi) ?? lessons[lessons.length - 1];
      }
      const list = placement!.get(pick.key) ?? [];
      list.push({ chId: ch.id, idx });
      placement!.set(pick.key, list);
      homeOf!.set(`${ch.id}#${idx}`, { missionId: pick.missionId, step: pick.step });
    });
  }
}

/** Le sezioni del Manuale da mostrare come approfondimento in un passo di lezione. */
export function theoryForStep(missionId: string, step: number): SecRef[] {
  if (!placement) build();
  return placement!.get(`${missionId}#${step}`) ?? [];
}

/** La lezione della campagna che approfondisce una sezione. */
export function lessonForSection(chId: string, idx: number): { missionId: string; step: number } | undefined {
  if (!homeOf) build();
  return homeOf!.get(`${chId}#${idx}`);
}

/** Voci collegate scelte a mano: per ogni sezione, le sezioni di altri capitoli che la completano. */
const SEE: Record<string, string[]> = {
  'ch01#0': ['ch01#1', 'chH0#1', 'ch05#1'],
  'ch01#1': ['ch01#0', 'chH1#0', 'ch03#2'],
  'ch01#2': ['ch01#1', 'ch03#2', 'chAM#1'],
  'ch01#3': ['ch05#1', 'chH4#0', 'ch03#2'],
  'chF#0': ['chF#1', 'ch11#2', 'ch06#0'],
  'chF#1': ['ch10#2', 'chSJ#1', 'ch11#0'],
  'chF#2': ['ch08#2', 'ch06#2', 'chIA#0'],
  'chF#3': ['ch06#2', 'chEH#0', 'chH0#2', 'chSJ#0'],
  'ch02#0': ['ch09#0', 'ch09#2', 'ch02#3'],
  'ch02#1': ['ch02#3', 'ch10#1', 'ch09#0'],
  'ch02#2': ['chH2#0', 'ch11#1', 'ch09#3'],
  'ch02#3': ['ch02#1', 'ch02#2', 'chAM#0'],
  'ch03#0': ['ch03#1', 'chH1#1', 'chSJ#0'],
  'ch03#1': ['ch11#0', 'chH1#1', 'ch03#0'],
  'ch03#2': ['ch01#3', 'chH1#0', 'ch05#2'],
  'ch03#3': ['chAM#0', 'ch04#1', 'chDF#0'],
  'ch04#0': ['chAM#0', 'chPY#1', 'ch08#0'],
  'ch04#1': ['ch08#2', 'chIA#1', 'ch06#2'],
  'ch04#2': ['chDF#0', 'chIA#2', 'chSOC#2'],
  'chAM#0': ['ch04#0', 'ch03#3', 'ch12#2'],
  'chAM#1': ['ch11#2', 'ch01#2', 'ch04#0'],
  'chAM#2': ['ch04#2', 'ch05#1', 'ch12#2'],
  'ch05#0': ['ch05#1', 'ch01#0', 'chH4#0'],
  'ch05#1': ['chH4#0', 'ch01#3', 'ch05#0'],
  'ch05#2': ['chPY#0', 'chH4#0', 'ch04#0'],
  'ch06#0': ['ch06#1', 'chDF#0', 'chPY#2'],
  'ch06#1': ['ch09#3', 'ch06#0', 'ch07#0'],
  'ch06#2': ['chF#3', 'ch04#1', 'chIA#2'],
  'chPY#0': ['ch05#2', 'chH4#1', 'chPY#1'],
  'chPY#1': ['ch04#0', 'chIA#1', 'chH4#1'],
  'chPY#2': ['ch06#0', 'chH4#1', 'ch08#0'],
  'ch07#0': ['chH3#0', 'ch02#2', 'ch06#1'],
  'ch07#1': ['chH3#2', 'ch10#1', 'chH2#1'],
  'ch07#2': ['chH3#1', 'ch04#0', 'chIA#1'],
  'ch08#0': ['chSOC#1', 'ch04#0', 'chH4#2'],
  'ch08#1': ['ch08#3', 'ch04#2', 'chIA#0'],
  'ch08#2': ['chF#2', 'chIA#1', 'ch04#1'],
  'ch08#3': ['ch08#1', 'ch12#2', 'chDF#2'],
  'chSOC#0': ['chSOC#1', 'ch08#0', 'ch04#1'],
  'chSOC#1': ['ch08#0', 'chH4#2', 'chSOC#2'],
  'chSOC#2': ['ch04#2', 'chPT#2', 'chSJ#2'],
  'ch09#0': ['ch02#0', 'ch02#2', 'ch09#1'],
  'ch09#1': ['ch09#0', 'ch02#0', 'chH3#1'],
  'ch09#2': ['ch02#0', 'ch11#1', 'ch13#2'],
  'ch09#3': ['ch06#1', 'ch11#1', 'ch02#2'],
  'ch10#0': ['chEH#0', 'chPT#0', 'ch10#1'],
  'ch10#1': ['ch02#1', 'ch07#1', 'chDF#1'],
  'ch10#2': ['chF#1', 'chSJ#1', 'chPT#0'],
  'ch11#0': ['ch03#1', 'chF#1', 'ch12#1'],
  'ch11#1': ['ch02#2', 'ch09#3', 'chH2#0'],
  'ch11#2': ['chF#0', 'ch06#2', 'ch13#1'],
  'chEH#0': ['chH0#2', 'chF#3', 'chPT#0'],
  'chEH#1': ['chEH#0', 'chPT#2', 'chH2#2'],
  'chEH#2': ['ch13#2', 'chEH#0', 'chPT#2'],
  'chPT#0': ['chEH#0', 'ch10#0', 'chH2#0'],
  'chPT#1': ['chPT#2', 'chEH#1', 'chDF#0'],
  'chPT#2': ['chSJ#2', 'chH5#3', 'chSOC#2'],
  'ch12#0': ['ch05#2', 'chPY#0', 'ch12#2'],
  'ch12#1': ['ch11#0', 'chF#3', 'ch12#2'],
  'ch12#2': ['ch04#0', 'ch08#3', 'chAM#0'],
  'chDF#0': ['ch04#2', 'chIA#3', 'ch06#0'],
  'chDF#1': ['chPY#2', 'ch03#2', 'ch06#0'],
  'chDF#2': ['chDF#0', 'ch04#0', 'ch08#3'],
  'chWL#0': ['ch09#1', 'ch06#1', 'ch02#0'],
  'chWL#1': ['ch09#2', 'ch09#1', 'ch08#0'],
  'chWL#2': ['ch11#1', 'ch11#2', 'chGV#1'],
  'chWL#3': ['ch06#2', 'chF#3', 'chH5#0'],
  'chDS#0': ['ch06#2', 'chH1#0', 'ch13#1'],
  'chDS#1': ['chH4#2', 'ch11#0', 'chF#2'],
  'chDS#2': ['ch10#2', 'chSJ#1', 'chH4#2'],
  'chDS#3': ['ch07#2', 'chH3#1', 'chPT#2'],
  'chGV#0': ['chF#1', 'chSJ#1', 'chF#0'],
  'chGV#1': ['chSOC#2', 'ch09#2', 'chAM#0'],
  'chGV#2': ['chF#2', 'chDS#1', 'ch13#0'],
  'chGV#3': ['ch11#2', 'chIA#3', 'ch04#2'],
  'chIA#0': ['chH5#0', 'chF#2', 'chIA#1'],
  'chIA#1': ['ch04#1', 'ch08#2', 'chPY#1'],
  'chIA#2': ['ch04#2', 'chF#3', 'ch11#1'],
  'chIA#3': ['chDF#0', 'ch10#1', 'ch04#2'],
  'chSJ#0': ['chF#3', 'ch03#0', 'ch12#1'],
  'chSJ#1': ['ch10#2', 'chF#1', 'ch11#2'],
  'chSJ#2': ['chPT#2', 'chSOC#2', 'chH5#3'],
  'ch13#0': ['chF#1', 'ch13#1', 'ch11#1'],
  'ch13#1': ['ch11#0', 'chH5#0', 'ch10#1'],
  'ch13#2': ['chEH#2', 'ch09#2', 'chPT#2'],
  'chH0#0': ['chEH#0', 'chH0#2', 'chF#3'],
  'chW1#0': ['chSOC#0', 'chSOC#2', 'ch12#1'],
  'chW1#1': ['ch01#0', 'ch01#1', 'ch01#2'],
  'chW1#2': ['chAM#0', 'chAM#1', 'ch12#2'],
  'chW1#3': ['ch12#0', 'chAM#0', 'chSOC#2'],
  'chW2#0': ['ch12#0', 'chW1#1', 'ch01#0'],
  'chW2#1': ['ch12#0', 'ch03#2', 'chW1#3'],
  'chW2#2': ['ch01#2', 'chW1#1', 'ch03#2'],
  'chW2#3': ['chAM#0', 'chW1#2', 'ch05#1'],
  'chW3#0': ['ch03#0', 'chSJ#0', 'chW2#0'],
  'chW3#1': ['ch11#0', 'ch03#0', 'chW3#0'],
  'chW3#2': ['ch03#1', 'chW3#1', 'ch11#0'],
  'chW3#3': ['chW3#2', 'ch08#1', 'ch02#1'],
  'chW5#0': ['ch12#2', 'chW1#3', 'chW2#3'],
  'chW5#1': ['chW5#0', 'chW1#2', 'chGV#1'],
  'chW5#2': ['chW5#1', 'chAM#1', 'chGV#3'],
  'chW5#3': ['chW1#3', 'chW2#3', 'chW5#1'],
  'chW6#0': ['chW2#3', 'chW5#1', 'chGV#1'],
  'chW6#1': ['chW1#0', 'chW5#3', 'chW6#3'],
  'chW6#2': ['chAM#1', 'chW1#3', 'chW6#0'],
  'chW6#3': ['chGV#3', 'chW5#2', 'chW6#1'],
  'chW7#0': ['ch12#1', 'chW4#1', 'chW7#1'],
  'chW7#1': ['ch08#2', 'chSOC#2', 'chW7#2'],
  'chW7#2': ['chW3#0', 'ch11#0', 'chSOC#2'],
  'chW7#3': ['chW3#2', 'chW6#3', 'chW4#2'],
  'chW8#0': ['chW4#0', 'chW4#1', 'ch02#1'],
  'chW8#1': ['chW4#1', 'chW7#0', 'chW8#0'],
  'chW8#2': ['chW2#0', 'ch05#2', 'chW7#2'],
  'chW8#3': ['ch08#0', 'ch12#0', 'chW8#4'],
  'chW8#4': ['ch12#0', 'chW6#0', 'chW8#3'],
  'chW8#5': ['chW3#0', 'chW7#2', 'ch11#0'],
  'chW9#0': ['chSOC#0', 'chW1#0', 'chSJ#1'],
  'chW9#1': ['chW1#0', 'chW7#2', 'chSOC#2'],
  'chW9#2': ['chGV#1', 'chSOC#1', 'chW5#0'],
  'chW9#3': ['chSOC#2', 'chW7#1', 'chW6#3'],
  'chW9#4': ['chW8#5', 'chW7#2', 'chGV#2'],
  'chW4#0': ['ch02#0', 'ch02#1', 'chW1#2'],
  'chW4#1': ['ch02#1', 'chW4#0', 'ch09#0'],
  'chW4#2': ['ch02#2', 'chW3#3', 'ch11#2'],
  'chW4#3': ['chW3#3', 'chW4#0', 'ch02#2'],
  'chH0#1': ['ch01#0', 'ch01#1', 'chH1#0'],
  'chH0#2': ['chEH#0', 'chF#3', 'chPT#0'],
  'chH1#0': ['ch03#2', 'ch01#1', 'chDF#2'],
  'chH1#1': ['ch03#1', 'ch03#0', 'ch11#0'],
  'chH1#2': ['chDF#0', 'chPT#2', 'ch01#2'],
  'chH2#0': ['ch02#2', 'chPT#0', 'ch11#1'],
  'chH2#1': ['ch07#1', 'ch10#2', 'chH2#0'],
  'chH2#2': ['chEH#0', 'chPT#0', 'ch10#0'],
  'chH3#0': ['ch07#0', 'ch06#1', 'chH3#1'],
  'chH3#1': ['ch07#2', 'ch09#1', 'chH3#0'],
  'chH3#2': ['ch07#1', 'ch10#1', 'ch11#1'],
  'chH4#0': ['ch05#1', 'ch01#3', 'chH4#1'],
  'chH4#1': ['chPY#1', 'chPY#2', 'chH4#0'],
  'chH4#2': ['ch08#0', 'chSOC#1', 'chH5#1'],
  'chH5#0': ['chIA#0', 'ch13#1', 'chF#0'],
  'chH5#1': ['chH4#2', 'chPT#1', 'ch10#2'],
  'chH5#2': ['ch07#2', 'chIA#0', 'chH3#1'],
  'chH5#3': ['chPT#2', 'chSJ#2', 'chH5#1'],
};

/** Altre sezioni del Manuale che completano questa (anche di altri capitoli). */
export function relatedSections(chId: string, idx: number): SecRef[] {
  return (SEE[`${chId}#${idx}`] ?? []).map((k) => {
    const [c, i] = k.split('#');
    return { chId: c, idx: Number(i) };
  });
}

export const sectionOf = (r: SecRef) => THEORY[r.chId]?.sections[r.idx];
