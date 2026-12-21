import type { CampaignId } from '../game/types';

// La mappa della campagna come linea di metropolitana attraverso i quartieri di Night City:
// ogni fermata è un capitolo. Fatto, in corso, aperto, chiuso: segnati con forma e testo, non solo col colore.

export interface Stop {
  id: string;
  code: string;
  title: string;
  state: 'done' | 'current' | 'open' | 'locked';
  done: number;
  total: number;
}

/** quartieri inventati, uno per riga di fermate */
const DISTRICTS = ['Lo Scantinato', 'Mercato dei Cavi', 'Distretto Neon', 'Porto delle Gru', 'Quartiere dei Server', 'Torri di Vetro', 'Ponte dei Ripetitori', 'Zona Rossa'];

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function cityMapHtml(stops: Stop[], line: CampaignId): string {
  if (!stops.length) return '';
  const PER = 4;
  const W = 340;
  const RH = 78;
  const rows = Math.ceil(stops.length / PER);
  const H = rows * RH + 10;
  const pos = stops.map((_, i) => {
    const r = Math.floor(i / PER);
    const c = i % PER;
    const col = r % 2 ? PER - 1 - c : c;
    return { x: 44 + col * ((W - 88) / (PER - 1)), y: r * RH + 40 };
  });
  // la linea: segmenti dritti più curve a U ai cambi di riga
  let d = `M${pos[0].x},${pos[0].y}`;
  for (let i = 1; i < pos.length; i++) {
    const a = pos[i - 1];
    const b = pos[i];
    if (a.y === b.y) d += ` L${b.x},${b.y}`;
    else {
      const side = a.x > W / 2 ? 1 : -1;
      const ex = a.x + side * 26;
      d += ` C${ex},${a.y} ${ex},${b.y} ${b.x},${b.y}`;
    }
  }
  const doneIdx = stops.reduce((k, s, i) => (s.state === 'done' ? i : k), -1);
  let dDone = '';
  if (doneIdx > 0) {
    dDone = `M${pos[0].x},${pos[0].y}`;
    for (let i = 1; i <= doneIdx; i++) {
      const a = pos[i - 1];
      const b = pos[i];
      if (a.y === b.y) dDone += ` L${b.x},${b.y}`;
      else {
        const side = a.x > W / 2 ? 1 : -1;
        const ex = a.x + side * 26;
        dDone += ` C${ex},${a.y} ${ex},${b.y} ${b.x},${b.y}`;
      }
    }
  }
  const bands = Array.from({ length: rows }, (_, r) => `<g class="cm-district"><rect x="0" y="${r * RH + 4}" width="${W}" height="${RH - 4}" rx="8"/><text x="${W / 2}" y="${r * RH + 15}" text-anchor="middle">${esc(DISTRICTS[r % DISTRICTS.length])}</text></g>`).join('');
  const label = (s: Stop) => (s.title.length > 15 ? `${s.title.slice(0, 14)}…` : s.title);
  const sym = { done: '✓', current: '▶', open: '', locked: '🔒' } as const;
  const stateTxt = { done: 'completato', current: 'in corso', open: 'aperto', locked: 'chiuso' } as const;
  const nodes = stops
    .map((s, i) => {
      const p = pos[i];
      return `<g class="cm-stop ${s.state}" data-goto="${s.id}" role="button" tabindex="0" aria-label="Capitolo ${esc(s.code)} ${esc(s.title)}: ${stateTxt[s.state]}, ${s.done} di ${s.total} missioni">
        ${s.state === 'current' ? `<circle cx="${p.x}" cy="${p.y}" r="17" class="cm-pulse"/>` : ''}
        <circle cx="${p.x}" cy="${p.y}" r="13" class="cm-dot"/>
        <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" class="cm-code">${esc(s.code)}</text>
        ${sym[s.state] ? `<text x="${p.x + 11}" y="${p.y - 9}" class="cm-sym">${sym[s.state]}</text>` : ''}
        <text x="${p.x}" y="${p.y + 28}" text-anchor="middle" class="cm-title">${esc(label(s))}</text>
      </g>`;
    })
    .join('');
  const nDone = stops.filter((s) => s.state === 'done').length;
  return `<figure class="citymap ${line}">
    <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Mappa della campagna: ${nDone} capitoli completati su ${stops.length}">
      ${bands}
      <path d="${d}" class="cm-line"/>
      ${dDone ? `<path d="${dDone}" class="cm-line done"/>` : ''}
      ${nodes}
    </svg>
    <figcaption class="small muted">Linea ${line === 'eh' ? 'Ghostline' : line === 'it' ? 'Assistenza' : 'Blue'}: ${nDone}/${stops.length} fermate. Tocca una fermata per andare al capitolo. ✓ completato · ▶ in corso · 🔒 chiuso</figcaption>
  </figure>`;
}
