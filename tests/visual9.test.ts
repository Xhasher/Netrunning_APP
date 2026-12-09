import { describe, it, expect } from 'vitest';
import { DIAGRAMS, SECTION_DIAGRAM, diagramSvg, diagramHtml } from '../src/ui/diagrams';
import { THEORY } from '../src/content/theory';
import { portraitSvg } from '../src/ui/portraits';
import { cityMapHtml } from '../src/ui/citymap';
import { renderMarkup } from '../src/ui/markup';

describe('schemi animati', () => {
  it('ogni schema è coerente', () => {
    for (const d of DIAGRAMS) {
      expect(d.msgs.length).toBeGreaterThanOrEqual(3);
      for (const m of d.msgs) {
        expect(m.from).toBeLessThan(d.actors.length);
        expect(m.to).toBeLessThan(d.actors.length);
        expect(m.say.length).toBeGreaterThan(20);
      }
      const svg = diagramSvg(d);
      expect(svg.match(/class="dg-m/g)!.length).toBe(d.msgs.length);
      expect(svg).toContain('aria-label');
    }
  });
  it('ogni collegamento punta a una sezione e a uno schema esistenti', () => {
    for (const [k, id] of Object.entries(SECTION_DIAGRAM)) {
      const [ch, i] = k.split('#');
      expect(THEORY[ch]?.sections[Number(i)], k).toBeDefined();
      expect(diagramHtml(id)).toContain(`data-dg="${id}"`);
    }
  });
});

describe('ritratti', () => {
  it('ogni personaggio che parla ha un ritratto', () => {
    for (const who of ['nyx', 'rook', 'mama', 'luca', 'vex', 'juno', 'sato']) {
      const h = renderMarkup(`@${who}: ciao`);
      expect(h).toContain('class="portrait"');
      expect(portraitSvg(who)).toContain('aria-hidden="true"');
    }
  });
});

describe('mappa della città', () => {
  it('fermate con stato scritto, non solo colorato', () => {
    const h = cityMapHtml(
      [
        { id: 'a', code: '01', title: 'Uno', state: 'done', done: 3, total: 3 },
        { id: 'b', code: '02', title: 'Un titolo molto lungo da tagliare', state: 'current', done: 1, total: 4 },
        { id: 'c', code: '03', title: 'Tre', state: 'locked', done: 0, total: 2 },
        { id: 'd', code: '04', title: 'Quattro', state: 'open', done: 0, total: 2 },
        { id: 'e', code: '05', title: 'Cinque', state: 'locked', done: 0, total: 2 },
      ],
      'cyber',
    );
    expect(h.match(/data-goto=/g)!.length).toBe(5);
    expect(h).toContain('completato');
    expect(h).toContain('in corso');
    expect(h).toContain('chiuso');
    expect(h).toContain('…');
  });
});
