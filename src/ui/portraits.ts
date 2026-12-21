// Ritratti dei personaggi: piccole illustrazioni vettoriali, uno stile per ciascuno.
// Sono decorative (aria-hidden): il nome resta scritto accanto.

interface Look {
  bg: string;
  skin: string;
  hair: string;
  /** dettagli sopra la testa e il busto */
  extra: string;
  /** forma dei capelli dietro la testa */
  back?: string;
}

const LOOKS: Record<string, Look> = {
  nyx: {
    bg: '#2a0f22', skin: '#c99a7c', hair: '#111018',
    back: '<path d="M10 22 Q12 6 24 6 Q36 6 38 22 L38 30 Q34 20 24 18 Q14 20 10 30z"/><path d="M33 24 Q40 34 36 44 L33 44 Q36 34 31 26z"/>',
    extra: '<rect x="13" y="19" width="22" height="5" rx="2.5" fill="#00f0ff" opacity="0.9"/><path d="M8 48 Q10 36 24 35 Q38 36 40 48z" fill="#3a1030"/><path d="M18 36 L24 42 L30 36" stroke="#ff2a6d" stroke-width="1.5" fill="none"/>',
  },
  rook: {
    bg: '#2a2408', skin: '#a8765a', hair: '#2b2014',
    extra: '<path d="M9 15 L39 15 L35 13 Q34 5 24 5 Q14 5 13 13z" fill="#1a1a1a"/><rect x="9" y="14" width="30" height="2.5" fill="#fcee0a"/><path d="M8 48 Q10 35 24 34 Q38 35 40 48z" fill="#3b3320"/><path d="M20 35 L24 44 L28 35" fill="#1a1a1a"/><circle cx="31" cy="30" r="1.4" fill="#ff7a00"/><line x1="27" y1="29.5" x2="31" y2="30" stroke="#ddd" stroke-width="1.2"/>',
  },
  mama: {
    bg: '#06252a', skin: '#7a4a32', hair: '#7a1f3a',
    back: '<ellipse cx="24" cy="12" rx="13" ry="9"/>',
    extra: '<path d="M11 15 Q24 2 37 15 Q30 11 24 11 Q18 11 11 15z" fill="#00a3b0"/><circle cx="13" cy="27" r="1.8" fill="#fcee0a"/><circle cx="35" cy="27" r="1.8" fill="#fcee0a"/><path d="M7 48 Q9 34 24 33 Q39 34 41 48z" fill="#0b4a52"/><path d="M16 37 Q24 42 32 37" stroke="#fcee0a" stroke-width="1.3" fill="none"/>',
  },
  luca: {
    bg: '#0b2618', skin: '#e0b896', hair: '#5a3a1a',
    back: '<path d="M12 18 Q13 7 24 7 Q35 7 36 18 Q30 12 24 13 Q18 12 12 18z"/>',
    extra: '<path d="M10 24 Q10 9 24 9 Q38 9 38 24" stroke="#3dffa8" stroke-width="2.4" fill="none"/><rect x="7" y="21" width="6" height="9" rx="2" fill="#3dffa8"/><rect x="35" y="21" width="6" height="9" rx="2" fill="#3dffa8"/><path d="M8 48 Q10 36 24 35 Q38 36 40 48z" fill="#1f3a2a"/>',
  },
  vex: {
    bg: '#2a0c0c', skin: '#b8b0c8', hair: '#ff5468',
    extra: '<path d="M18 10 L20 1 L22 9 L24 0 L26 9 L28 1 L30 10z" fill="#ff5468"/><circle cx="29" cy="23" r="3.2" fill="#1a0a0a"/><circle cx="29" cy="23" r="1.6" fill="#ff5468"/><path d="M8 48 Q10 35 24 34 Q38 35 40 48z" fill="#222"/><path d="M12 42 L36 42" stroke="#ff5468" stroke-width="1" stroke-dasharray="2 2"/>',
  },
  juno: {
    bg: '#0f1530', skin: '#d4a684', hair: '#1c1c3a',
    back: '<circle cx="24" cy="7" r="5"/><path d="M12 20 Q13 9 24 9 Q35 9 36 20 Q30 14 24 14 Q18 14 12 20z"/>',
    extra: '<rect x="14" y="20" width="8" height="6" rx="1.5" fill="none" stroke="#6aa8ff" stroke-width="1.4"/><rect x="26" y="20" width="8" height="6" rx="1.5" fill="none" stroke="#6aa8ff" stroke-width="1.4"/><line x1="22" y1="22" x2="26" y2="22" stroke="#6aa8ff" stroke-width="1.2"/><path d="M8 48 Q10 36 24 35 Q38 36 40 48z" fill="#26305a"/>',
  },
  sato: {
    bg: '#1a1a22', skin: '#e2c09c', hair: '#0e0e12',
    back: '<path d="M13 18 Q13 8 24 8 Q35 8 35 18 Q28 11 19 14z"/>',
    extra: '<path d="M8 48 Q10 35 24 34 Q38 35 40 48z" fill="#2c2c38"/><path d="M19 34 L24 40 L29 34" fill="#f2f2f2"/><path d="M23 39 L25 39 L26 48 L22 48z" fill="#9aa1b8"/>',
  },
  // campagna Supporto IT: Teo, capo tecnico (cuffie, cacciavite nel taschino); Ilse, sistemista (occhiali tondi, badge)
  teo: {
    bg: '#0e1a33', skin: '#b07f5e', hair: '#d8d8d8',
    back: '<path d="M13 17 Q14 8 24 8 Q34 8 35 17 Q29 12 24 13 Q19 12 13 17z"/>',
    extra: '<path d="M14 30 Q24 38 34 30 Q32 35 24 36 Q16 35 14 30z" fill="#d8d8d8"/><path d="M8 48 Q10 35 24 34 Q38 35 40 48z" fill="#2b3f6b"/><rect x="29" y="38" width="5" height="6" rx="1" fill="#1d2a48"/><line x1="31.5" y1="33" x2="31.5" y2="39" stroke="#7aa7ff" stroke-width="1.6"/>',
  },
  ilse: {
    bg: '#14231a', skin: '#e9c7a8', hair: '#c46a2b',
    back: '<path d="M11 26 Q11 7 24 7 Q37 7 37 26 L37 34 Q33 24 24 22 Q15 24 11 34z"/>',
    extra: '<circle cx="19.5" cy="23" r="3.6" fill="none" stroke="#46d39a" stroke-width="1.3"/><circle cx="28.5" cy="23" r="3.6" fill="none" stroke="#46d39a" stroke-width="1.3"/><line x1="23.1" y1="23" x2="24.9" y2="23" stroke="#46d39a" stroke-width="1.1"/><path d="M8 48 Q10 35 24 34 Q38 35 40 48z" fill="#22382b"/><rect x="15" y="40" width="7" height="5" rx="1" fill="#e4e7ee"/>',
  },
};

export function portraitSvg(id: string): string {
  const l = LOOKS[id];
  if (!l) return '';
  return `<svg class="portrait" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <rect width="48" height="48" rx="10" fill="${l.bg}"/>
    ${l.back ? `<g fill="${l.hair}">${l.back}</g>` : ''}
    <rect x="20" y="28" width="8" height="8" fill="${l.skin}"/>
    <ellipse cx="24" cy="22" rx="10" ry="12" fill="${l.skin}"/>
    ${l.extra}
  </svg>`;
}
