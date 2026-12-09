// Negozio: si spendono i crediti degli incarichi.
//
// Tre reparti: l'aspetto (solo estetica), la postazione (attrezzatura vera, ognuna con
// la spiegazione di perché i professionisti la usano, alcune con un effetto nel gioco)
// e i consumabili. Niente che compri punti esperienza o risposte: lo studio resta tuo.

import { earned } from './contracts';
import type { SaveData } from './state';

export type Slot = 'term' | 'prompt' | 'pcolor' | 'caret' | 'accent' | 'frame' | 'title';
export type Dept = 'aspetto' | 'postazione' | 'laboratori' | 'consumabili' | 'collezione';

export interface ShopItem {
  id: string;
  dept: Dept;
  /** solo aspetto: dove si indossa */
  slot?: Slot;
  name: string;
  price: number;
  /** cosa fa nel gioco */
  effect: string;
  /** perché esiste davvero (postazione) */
  why?: string;
  /** anteprima: colori o testo */
  preview?: string;
  /** consumabili: quanti se ne possono tenere */
  max?: number;
  /** distintivo accanto al nome (postazione) */
  badge?: string;
}

export interface ShopSave {
  /** acquisti: "oggetto|momento" */
  buys: string[];
  /** consumabili usati: "oggetto|giorno" */
  used: string[];
  /** aspetto scelto per ogni posto */
  look: Partial<Record<Slot, string>>;
}

export const SLOT_NAME: Record<Slot, string> = {
  term: 'Tema del terminale',
  prompt: 'Prompt',
  pcolor: 'Colore del prompt',
  caret: 'Cursore',
  accent: 'Colori dell\'interfaccia',
  frame: 'Cornice del nome',
  title: 'Titolo',
};

/** Ciò che si ha senza comprare niente. */
export const DEFAULT_LOOK: Record<Slot, string> = { term: 'term-neon', prompt: 'prompt-classico', pcolor: 'pcol-tema', caret: 'caret-giallo', accent: 'acc-neon', frame: 'frame-nessuna', title: 'title-nessuno' };

export const ITEMS: ShopItem[] = [
  // ------------------------------------------------------------ aspetto
  { id: 'term-neon', dept: 'aspetto', slot: 'term', name: 'Neon', price: 0, effect: 'Il terminale di serie.', preview: '#040406,#d6d9e4,#3dffa8,#6aa8ff' },
  { id: 'term-fosfori', dept: 'aspetto', slot: 'term', name: 'Fosfori verdi', price: 80, effect: 'Verde su nero, come i monitor a tubo catodico degli anni Ottanta.', preview: '#020802,#5dff7a,#b6ffb0,#5dff7a' },
  { id: 'term-ambra', dept: 'aspetto', slot: 'term', name: 'Ambra', price: 80, effect: 'Il giallo caldo dei vecchi terminali a fosfori ambra: stanca meno gli occhi di notte.', preview: '#0a0600,#ffb000,#ffd27a,#ffb000' },
  { id: 'term-ghiaccio', dept: 'aspetto', slot: 'term', name: 'Ghiaccio', price: 100, effect: 'Blu freddo e azzurri, per le sessioni lunghe.', preview: '#030812,#cfe6ff,#7fdcff,#8fb4ff' },
  { id: 'term-viola', dept: 'aspetto', slot: 'term', name: 'Notte viola', price: 120, effect: 'Viola e rosa, per chi lavora quando la città dorme.', preview: '#0b0414,#ecdcff,#ff7ad9,#b98cff' },
  { id: 'term-contrasto', dept: 'aspetto', slot: 'term', name: 'Alto contrasto', price: 0, effect: 'Nero assoluto, bianco e giallo pieni: si legge bene anche con poca vista o al sole.', preview: '#000000,#ffffff,#ffe600,#ffffff' },
  { id: 'term-carta', dept: 'aspetto', slot: 'term', name: 'Carta', price: 0, effect: 'Fondo chiaro e testo scuro, come un verbale stampato. Comodo di giorno.', preview: '#f6f3ea,#1a1a1a,#0a5a2a,#1f3f9a' },
  { id: 'prompt-classico', dept: 'aspetto', slot: 'prompt', name: 'Classico', price: 0, effect: 'utente@deck:~$', preview: 'tu@deck:~$' },
  { id: 'prompt-minimale', dept: 'aspetto', slot: 'prompt', name: 'Minimale', price: 60, effect: 'Solo la cartella e una freccia: più spazio per i comandi.', preview: '~ ❯' },
  { id: 'prompt-orario', dept: 'aspetto', slot: 'prompt', name: 'Con l\'orario', price: 80, effect: 'L\'ora davanti a ogni comando: utile per ricostruire una sessione, come nei verbali.', preview: '[23:41] tu@deck:~$' },
  { id: 'prompt-due-righe', dept: 'aspetto', slot: 'prompt', name: 'Su due righe', price: 100, effect: 'Informazioni sopra, comando sotto: il percorso lungo non ruba spazio.', preview: '┌─(tu@deck)-[~]\n└─$' },
  { id: 'caret-giallo', dept: 'aspetto', slot: 'caret', name: 'Giallo', price: 0, effect: 'Il cursore di serie.', preview: '#fcee0a' },
  { id: 'caret-ciano', dept: 'aspetto', slot: 'caret', name: 'Ciano', price: 30, effect: 'Cursore ciano.', preview: '#00f0ff' },
  { id: 'caret-rosa', dept: 'aspetto', slot: 'caret', name: 'Rosa', price: 30, effect: 'Cursore rosa.', preview: '#ff2a6d' },
  { id: 'caret-verde', dept: 'aspetto', slot: 'caret', name: 'Verde', price: 30, effect: 'Cursore verde.', preview: '#3dffa8' },
  { id: 'acc-neon', dept: 'aspetto', slot: 'accent', name: 'Neon', price: 0, effect: 'Ciano, giallo e rosa: i colori di serie.', preview: '#00f0ff,#fcee0a,#ff2a6d' },
  { id: 'acc-acido', dept: 'aspetto', slot: 'accent', name: 'Acido', price: 150, effect: 'Verde acido e lime per tutta l\'interfaccia.', preview: '#3dffa8,#d4ff3d,#ff5ad1' },
  { id: 'acc-corallo', dept: 'aspetto', slot: 'accent', name: 'Corallo', price: 150, effect: 'Arancio e corallo, più caldi.', preview: '#ff9f43,#ffd36b,#ff5c7a' },
  { id: 'acc-ghiaccio', dept: 'aspetto', slot: 'accent', name: 'Ghiaccio', price: 150, effect: 'Azzurri e bianchi, più sobri.', preview: '#7fdcff,#e6f4ff,#8fa8ff' },
  { id: 'pcol-tema', dept: 'aspetto', slot: 'pcolor', name: 'Come il tema', price: 0, effect: 'Il prompt prende i colori del tema del terminale.', preview: '#3dffa8,#6aa8ff' },
  { id: 'pcol-rosa', dept: 'aspetto', slot: 'pcolor', name: 'Rosa neon', price: 40, effect: 'Nome e cartella del prompt in rosa.', preview: '#ff2a6d,#ff8fb3' },
  { id: 'pcol-oro', dept: 'aspetto', slot: 'pcolor', name: 'Oro', price: 40, effect: 'Nome e cartella del prompt in oro.', preview: '#ffc83d,#ffe08a' },
  { id: 'pcol-ciano', dept: 'aspetto', slot: 'pcolor', name: 'Ciano', price: 40, effect: 'Nome e cartella del prompt in ciano.', preview: '#00f0ff,#8ff8ff' },
  { id: 'pcol-lime', dept: 'aspetto', slot: 'pcolor', name: 'Lime', price: 40, effect: 'Nome e cartella del prompt in verde lime.', preview: '#b6ff3d,#e2ff9a' },
  { id: 'frame-nessuna', dept: 'aspetto', slot: 'frame', name: 'Nessuna cornice', price: 0, effect: 'Il tuo nome senza decorazioni.' },
  { id: 'frame-neon', dept: 'aspetto', slot: 'frame', name: 'Tubo al neon', price: 90, effect: 'Il tuo nome nella mappa dentro un riquadro al neon.', preview: '#00f0ff,#ff2a6d' },
  { id: 'frame-circuito', dept: 'aspetto', slot: 'frame', name: 'Circuito stampato', price: 120, effect: 'Bordo con le piste di un circuito.', preview: '#3dffa8,#0b3a26' },
  { id: 'frame-oro', dept: 'aspetto', slot: 'frame', name: 'Placca d\'ottone', price: 160, effect: 'Una targhetta d\'ottone, come sulle porte degli uffici di una volta.', preview: '#c9a227,#fff1b8' },
  { id: 'frame-glitch', dept: 'aspetto', slot: 'frame', name: 'Glitch', price: 140, effect: 'Bordo sdoppiato in rosso e ciano, come un segnale disturbato.', preview: '#ff2a6d,#00f0ff' },
  { id: 'title-nessuno', dept: 'aspetto', slot: 'title', name: 'Nessun titolo', price: 0, effect: 'Solo il tuo nome.' },
  { id: 'title-log', dept: 'aspetto', slot: 'title', name: 'Occhi nel log', price: 50, effect: 'Titolo sotto il tuo nome nella mappa.' },
  { id: 'title-bit', dept: 'aspetto', slot: 'title', name: 'Bit dopo bit', price: 50, effect: 'Titolo sotto il tuo nome nella mappa.' },
  { id: 'title-notte', dept: 'aspetto', slot: 'title', name: 'Turno di notte', price: 80, effect: 'Titolo sotto il tuo nome nella mappa.' },
  { id: 'title-root', dept: 'aspetto', slot: 'title', name: 'Root di quartiere', price: 80, effect: 'Titolo sotto il tuo nome nella mappa.' },
  { id: 'title-dati', dept: 'aspetto', slot: 'title', name: 'Dati, non opinioni', price: 100, effect: 'Titolo sotto il tuo nome nella mappa.' },
  { id: 'title-ombra', dept: 'aspetto', slot: 'title', name: 'Ombra nella rete', price: 100, effect: 'Titolo sotto il tuo nome nella mappa.' },
  { id: 'title-lanterna', dept: 'aspetto', slot: 'title', name: 'Fantasma in linea', price: 120, effect: 'Titolo sotto il tuo nome nella mappa.' },

  // ------------------------------------------------------------ postazione
  {
    id: 'tastiera',
    dept: 'postazione',
    name: 'Tastiera da programmatore',
    price: 150,
    effect: 'Il terminale ha una seconda fila di tasti rapidi: > < * $ & ; \' = _ e Ctrl+C.',
    why: 'Chi lavora nel terminale usa di continuo simboli che sulle tastiere normali richiedono combinazioni scomode. Una tastiera (o un layout) che li mette a portata di dito fa risparmiare tempo e riduce gli errori di battitura nei comandi.',
  },
  {
    id: 'bashrc',
    dept: 'postazione',
    name: '.bashrc da professionista',
    price: 120,
    effect: 'Nel terminale del deck trovi già gli alias ll (ls -la), la (ls -a) e l (ls -l). Li vedi con alias.',
    why: 'Il file ~/.bashrc viene letto da bash a ogni nuova shell interattiva: è lì che si definiscono alias e variabili personali. Molte distribuzioni, per esempio Ubuntu, ne includono già alcuni come ll. Un alias resta una scorciatoia: il comando vero va conosciuto, perché sui server degli altri il tuo .bashrc non c\'è.',
  },
  {
    id: 'agenda',
    dept: 'postazione',
    name: 'Agenda di studio',
    price: 250,
    effect: 'Un incarico giornaliero in più, da domani.',
    why: 'Decidere in anticipo quando e cosa studiare ("martedì alle 21, un capitolo") aumenta molto la probabilità di farlo davvero: in psicologia si chiamano intenzioni di attuazione. La costanza conta più delle maratone.',
  },
  {
    id: 'rubrica',
    dept: 'postazione',
    name: 'Rubrica di contatti',
    price: 200,
    effect: 'Puoi cambiare un incarico giornaliero in più ogni giorno.',
    why: 'Nella sicurezza informatica molte opportunità passano dalle persone: community locali, CTF, conferenze, gruppi di studio. Chi conosce gente del mestiere trova lavori, aiuto e confronto.',
  },
  {
    id: 'fido2',
    dept: 'postazione',
    name: 'Chiave di sicurezza FIDO2',
    price: 180,
    badge: '🔑',
    effect: 'Distintivo 🔑 accanto al tuo nome.',
    why: 'Una chiave FIDO2 (come le YubiKey) autentica con una coppia di chiavi crittografiche legata al dominio del sito. Su un sito di phishing con un dominio diverso la chiave non produce una firma valida: per questo resiste al phishing, mentre i codici via SMS o da app si possono farsi dettare o inoltrare.',
  },
  {
    id: 'pwmanager',
    dept: 'postazione',
    name: 'Password manager',
    price: 120,
    badge: '🗝',
    effect: 'Distintivo 🗝 accanto al tuo nome.',
    why: 'Permette una password lunga e diversa per ogni sito senza ricordarle: se un sito viene violato, le altre restano al sicuro. Compila le credenziali solo sul dominio giusto, un piccolo aiuto contro il phishing. Va protetto con una passphrase forte e un secondo fattore.',
  },
  {
    id: 'backup',
    dept: 'postazione',
    name: 'Disco di backup cifrato',
    price: 140,
    badge: '💾',
    effect: 'Distintivo 💾 accanto al tuo nome.',
    why: 'Regola 3-2-1: tre copie dei dati, su due supporti diversi, una fuori casa. Cifrato, perché un disco perso non diventi una fuga di dati. Tenuto scollegato quando non serve, perché un ransomware non può cifrare ciò che non vede.',
  },
  {
    id: 'raspberry',
    dept: 'postazione',
    name: 'Raspberry Pi da laboratorio',
    price: 220,
    badge: '🍓',
    effect: 'Distintivo 🍓 accanto al tuo nome.',
    why: 'Un computer da pochi euro su cui installare servizi da configurare, attaccare e difendere. Un laboratorio a casa, sulle tue macchine, è il posto dove esercitarsi è sempre legale: il resto richiede un\'autorizzazione scritta.',
  },
  {
    id: 'webcam',
    dept: 'postazione',
    name: 'Copri-webcam',
    price: 30,
    badge: '📷',
    effect: 'Distintivo 📷 accanto al tuo nome.',
    why: 'Un malware di controllo remoto (RAT) può accendere la webcam. Il LED di solito avvisa, ma su alcuni modelli è stato aggirato modificando il firmware. Un pezzo di plastica non si aggira da software.',
  },
  {
    id: 'vpn',
    dept: 'postazione',
    name: 'Abbonamento VPN',
    price: 100,
    badge: '🛰',
    effect: 'Distintivo 🛰 accanto al tuo nome.',
    why: 'Una VPN cifra il traffico fino al suo server: utile su una Wi-Fi pubblica o per entrare nella rete dell\'azienda. Non rende anonimi: il fornitore della VPN vede ciò che prima vedeva il tuo provider, e i siti ti riconoscono comunque da account e cookie. Scegli il fornitore come sceglieresti una banca.',
  },

  // ------------------------------------------------------------ laboratori
  {
    id: 'lab-arp',
    dept: 'laboratori',
    name: 'Cattura extra: Il finto router',
    price: 150,
    effect: 'Un nuovo caso nei Laboratori visivi: risposte ARP false sulla Wi-Fi del bar. Trovi il MAC che si spaccia per il router, l\'attaccante e la vittima.',
    why: 'L\'ARP spoofing è il modo più semplice per mettersi in mezzo su una rete locale: ARP non verifica chi risponde. Nelle reti aziendali lo ferma la Dynamic ARP Inspection degli switch; su una Wi-Fi pubblica ti protegge la cifratura (HTTPS, VPN).',
  },
  {
    id: 'lab-esperto',
    dept: 'laboratori',
    name: 'Modalità esperta dei laboratori',
    price: 200,
    effect: 'Nei laboratori di catture e SIEM: niente filtri pronti, niente ricerca di partenza, niente suggerimenti. La soluzione compare solo dopo tre tentativi. Record a parte.',
    why: 'Al lavoro nessuno ti prepara il filtro giusto: si parte da una schermata vuota e da una domanda. Allenarsi senza appoggi è il modo per arrivare all\'esame (e al primo turno) con i comandi in testa.',
  },

  // ------------------------------------------------------------ consumabili
  {
    id: 'riposo',
    dept: 'consumabili',
    name: 'Giorno di riposo',
    price: 60,
    max: 2,
    effect: 'Se salti un giorno di Memoria, la serie di giorni consecutivi non si azzera: si usa da solo.',
    why: 'Il riposo fa parte dell\'apprendimento: il sonno consolida ciò che hai studiato. Saltare un giorno ogni tanto non è un problema; smettere sì.',
  },
];

export const itemById = (id: string): ShopItem | undefined => ITEMS.find((i) => i.id === id);

export function shopOf(s: SaveData): ShopSave {
  s.shop ??= { buys: [], used: [], look: {} };
  s.shop.buys ??= [];
  s.shop.used ??= [];
  s.shop.look ??= {};
  return s.shop;
}

const countOf = (list: readonly string[], id: string) => list.filter((k) => k.split('|')[0] === id).length;

export function spent(s: SaveData): number {
  return shopOf(s).buys.reduce((a, k) => a + (itemById(k.split('|')[0])?.price ?? 0), 0);
}

export function balance(s: SaveData): number {
  return earned(s) - spent(s);
}

export function owns(s: SaveData, id: string): boolean {
  const it = itemById(id);
  if (!it) return false;
  return it.price === 0 || countOf(shopOf(s).buys, id) > 0;
}

/** Consumabili ancora disponibili. */
export function stock(s: SaveData, id: string): number {
  const sh = shopOf(s);
  return countOf(sh.buys, id) - countOf(sh.used, id);
}

export type BuyResult = 'ok' | 'poor' | 'owned' | 'full' | 'unknown';

export function canBuy(s: SaveData, id: string): BuyResult {
  const it = itemById(id);
  if (!it) return 'unknown';
  if (it.dept === 'consumabili') {
    if (stock(s, id) >= (it.max ?? 1)) return 'full';
  } else if (owns(s, id)) return 'owned';
  return balance(s) >= it.price ? 'ok' : 'poor';
}

export function buy(s: SaveData, id: string, now = Date.now()): BuyResult {
  const r = canBuy(s, id);
  if (r !== 'ok') return r;
  const sh = shopOf(s);
  let k = `${id}|${now}`;
  while (sh.buys.includes(k)) k = `${id}|${++now}`;
  sh.buys.push(k);
  const it = itemById(id)!;
  if (it.slot) sh.look[it.slot] = id;
  return 'ok';
}

export function equip(s: SaveData, id: string): boolean {
  const it = itemById(id);
  if (!it?.slot || !owns(s, id)) return false;
  shopOf(s).look[it.slot] = id;
  return true;
}

/** L'oggetto indossato in un posto (se non è più posseduto, quello di serie). */
export function lookOf(s: SaveData, slot: Slot): string {
  const id = s.shop?.look?.[slot];
  return id && owns(s, id) ? id : DEFAULT_LOOK[slot];
}

/** Distintivi della postazione, da mostrare accanto al nome. */
export function badges(s: SaveData): string {
  return ITEMS.filter((i) => i.badge && owns(s, i.id))
    .map((i) => i.badge)
    .join('');
}

/**
 * Serie di Memoria: se tra l'ultimo giorno e oggi c'è un solo giorno saltato e c'è un
 * giorno di riposo, lo consuma e la serie continua. Da chiamare prima di aggiornarla.
 */
export function useRestIfNeeded(s: SaveData, day: number): boolean {
  const st = s.streak;
  if (!st || st.count <= 0) return false;
  const gap = day - st.day;
  if (gap < 2) return false;
  const need = gap - 1;
  if (stock(s, 'riposo') < need) return false;
  const sh = shopOf(s);
  for (let i = 1; i <= need; i++) sh.used.push(`riposo|${st.day + i}`);
  s.streak = { ...st, day: day - 1 };
  return true;
}

/** Unisce il negozio di due dispositivi: acquisti e consumi si sommano, l'aspetto è del più recente. */
export function mergeShop(newer: ShopSave | undefined, older: ShopSave | undefined): ShopSave | undefined {
  if (!newer && !older) return undefined;
  return {
    buys: [...new Set([...(older?.buys ?? []), ...(newer?.buys ?? [])])],
    used: [...new Set([...(older?.used ?? []), ...(newer?.used ?? [])])],
    look: { ...(older?.look ?? {}), ...(newer?.look ?? {}) },
  };
}
