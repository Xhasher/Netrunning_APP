// Navigazione principale: cinque sezioni al posto dei tredici pulsanti della mappa.
// Sul telefono è una barra in basso, sugli schermi larghi una colonna a sinistra.
// Le sezioni con più voci (Studio, Pratica, Profilo) aprono una pagina-indice con una riga di
// spiegazione per ogni voce, così si sceglie sapendo cosa c'è dietro.

export type Tab = 'missioni' | 'studio' | 'pratica' | 'esami' | 'profilo';

const svg = (d: string) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;

/** Icone a tratto, tutte sulla stessa griglia di 24 px. */
export const ICONS = {
  missioni: svg('<path d="M4 19V8l5-3 6 3 5-3v11l-5 3-6-3-5 3Z"/><path d="M9 5v11M15 8v11"/>'),
  studio: svg('<path d="M4 5.5C6.5 4 9.5 4 12 5.5v14C9.5 18 6.5 18 4 19.5Z"/><path d="M20 5.5C17.5 4 14.5 4 12 5.5v14c2.5-1.5 5.5-1.5 8 0Z"/>'),
  pratica: svg('<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m7 10 3 2.5L7 15M12.5 15H17"/>'),
  esami: svg('<path d="M9 4.5h6M8 4.5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-14a1 1 0 0 0-1-1h-2"/><path d="m8.5 12.5 2.2 2.2 4.8-4.8"/>'),
  profilo: svg('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.6 4-5.2 7-5.2s5.8 1.6 7 5.2"/>'),
  manual: svg('<path d="M6 3.5h10.5a1 1 0 0 1 1 1V20H7a2 2 0 0 1-2-2V5a1.5 1.5 0 0 1 1-1.5Z"/><path d="M5 18a2 2 0 0 1 2-2h10.5M9 8h5"/>'),
  memory: svg('<rect x="3.5" y="6" width="12" height="14" rx="1.5"/><path d="M8.5 6V4.5A1 1 0 0 1 9.5 3.5h10a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4"/>'),
  skills: svg('<path d="M4 20V14M10 20V9M16 20v-6M22 20H2"/><circle cx="4" cy="11" r="1.6"/><circle cx="10" cy="6" r="1.6"/><circle cx="16" cy="11" r="1.6"/>'),
  palestra: svg('<path d="M6.5 8v8M17.5 8v8M4 10v4M20 10v4M6.5 12h11"/>'),
  codex: svg('<path d="M5 4.5h14v15H5z"/><path d="M9 9h6M9 12.5h6M9 16h3"/>'),
  sandbox: svg('<path d="m5 8 4 4-4 4M11 16h8"/>'),
  ops: svg('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>'),
  games: svg('<path d="M7 9h10a4 4 0 0 1 3.9 4.9l-.7 3a2 2 0 0 1-3.5.7L15 15.5H9l-1.7 2.1a2 2 0 0 1-3.5-.7l-.7-3A4 4 0 0 1 7 9Z"/><path d="M8 11.5v2.5M6.75 12.75h2.5M15.5 12.25h.01M17 13.75h.01"/>'),
  contracts: svg('<path d="M7 3.5h7.5L18 7v13.5H7z"/><path d="M14 3.5V7.5h4M10 12h5M10 15.5h5"/>'),
  career: svg('<rect x="3.5" y="7.5" width="17" height="12" rx="1.5"/><path d="M9 7.5V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3.5 12.5h17"/>'),
  orient: svg('<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'),
  shop: svg('<path d="M4 9.5h16l-1.2 10H5.2z"/><path d="M8.5 9.5V8a3.5 3.5 0 0 1 7 0v1.5"/>'),
  settings: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  campaigns: svg('<path d="M4 6h10M4 12h16M4 18h10"/><path d="m17 4 3 2-3 2M17 16l3 2-3 2"/>'),
  check: svg('<path d="m5.5 12.5 4 4 9-9"/>'),
  play: svg('<path d="M8 5.5v13l10-6.5z"/>'),
  lock: svg('<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
  book: svg('<path d="M4 5.5C6.5 4 9.5 4 12 5.5v14C9.5 18 6.5 18 4 19.5Z"/><path d="M20 5.5C17.5 4 14.5 4 12 5.5v14c2.5-1.5 5.5-1.5 8 0Z"/>'),
  chevron: svg('<path d="m9.5 6 6 6-6 6"/>'),
  back: svg('<path d="m14.5 6-6 6 6 6"/>'),
} as const;

export const TABS: { id: Tab; label: string }[] = [
  { id: 'missioni', label: 'Missioni' },
  { id: 'studio', label: 'Studio' },
  { id: 'pratica', label: 'Pratica' },
  { id: 'esami', label: 'Esami' },
  { id: 'profilo', label: 'Profilo' },
];

/** A quale sezione appartiene ogni schermata (quelle senza sezione non mostrano la barra). */
const SCREEN_TAB: Record<string, Tab> = {
  map: 'missioni',
  campaigns: 'missioni',
  debrief: 'missioni',
  'hub-studio': 'studio',
  memory: 'studio',
  skills: 'studio',
  palestra: 'studio',
  codex: 'studio',
  train: 'studio',
  'hub-pratica': 'pratica',
  ops: 'pratica',
  games: 'pratica',
  contracts: 'pratica',
  arch: 'pratica',
  exams: 'esami',
  objectives: 'esami',
  'sim-setup': 'esami',
  'hub-profilo': 'profilo',
  career: 'profilo',
  orient: 'profilo',
  'orient-taste': 'profilo',
  'orient-test': 'profilo',
  mentor: 'profilo',
  settings: 'profilo',
  shop: 'profilo',
};

export function tabOf(screen: string): Tab | null {
  return SCREEN_TAB[screen] ?? null;
}

/** Le pagine-indice delle sezioni sono il "torna indietro" delle loro voci. */
export function isHub(screen: string): boolean {
  return screen === 'map' || screen.startsWith('hub-') || screen === 'exams';
}

export function navHtml(active: Tab, badges: Partial<Record<Tab, number>> = {}): string {
  return `<nav class="appnav" aria-label="Sezioni dell'app">${TABS.map(
    (t) =>
      `<button class="appnav-b${t.id === active ? ' on' : ''}" data-tab="${t.id}"${t.id === active ? ' aria-current="page"' : ''}>${ICONS[t.id]}<span class="appnav-l">${t.label}</span>${badges[t.id] ? `<b class="appnav-badge" aria-label="${badges[t.id]} da fare">${badges[t.id]}</b>` : ''}</button>`,
  ).join('')}</nav>`;
}

export interface HubItem {
  act: string;
  icon: keyof typeof ICONS;
  name: string;
  desc: string;
  badge?: string;
}

/** Una voce della pagina-indice: icona, nome, cosa trovi dentro. */
export function hubItemHtml(i: HubItem): string {
  return `<button class="hub-item" data-act="${i.act}"><span class="hub-ico">${ICONS[i.icon]}</span><span class="hub-text"><span class="hub-name">${i.name}${i.badge ? ` <b class="hub-badge">${i.badge}</b>` : ''}</span><span class="hub-desc">${i.desc}</span></span><span class="hub-go">${ICONS.chevron}</span></button>`;
}
