import { describe, expect, it } from 'vitest';
import { GENERATORS, LEVELS, STORIES, generateSession, makeRng, type Level } from '../src/content/drills';
import { buildWorld } from '../src/content/world';
import { openPcConsole, resetConsole } from '../src/engine/pwsh';

const chapters = Object.keys(GENERATORS);

describe('simulazioni', () => {
  it('lo stesso seme genera la stessa sessione, semi diversi sessioni diverse', () => {
    const a = generateSession(buildWorld('edge'), chapters, 2, 42).map((d) => d.prompt);
    const b = generateSession(buildWorld('edge'), chapters, 2, 42).map((d) => d.prompt);
    const c = generateSession(buildWorld('edge'), chapters, 2, 43).map((d) => d.prompt);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it('il numero di sfide dipende dalla difficoltà', () => {
    for (const lv of [1, 2, 3] as Level[]) expect(generateSession(buildWorld('edge'), ['ch01'], lv, 7)).toHaveLength(LEVELS[lv].count);
  });

  for (const lv of [1, 2, 3] as Level[]) {
    it(`ogni sfida è risolvibile (livello ${lv}, 40 sessioni casuali)`, () => {
      for (let seed = 1; seed <= 40; seed++) {
        const sh = buildWorld('edge');
        const drills = generateSession(sh, chapters, lv, seed * 7919 + lv);
        for (const d of drills) {
          let out = '';
          const events = [];
          // le sfide di supporto IT si giocano sul PC Windows che portano con sé
          if (d.pc) openPcConsole(sh, d.pc, d.console);
          else resetConsole(sh);
          for (const cmd of d.solve) {
            const r = sh.run(cmd);
            out += r.lines.map((l) => l.text).join('\n') + '\n';
            events.push(...r.events);
          }
          const where = `${d.chapter} "${d.title}" seme ${seed}`;
          if (d.answer) {
            const a = d.answer[0];
            if (a === 'si' || a === 'no') {
              // risposte sì/no: verificate dal contenuto dell'output
              if (d.title.includes('Posta')) expect(out.includes('+all'), where).toBe(a === 'si');
            } else expect(out.toLowerCase(), `${where}: atteso ${a}\n${out}`).toContain(a.toLowerCase());
          }
          if (d.state) expect(d.state(sh), where).toBe(true);
          if (d.check) expect(events.some((e) => d.check!(e, sh)), where).toBe(true);
        }
      }
    });
  }

  it('il generatore casuale è uniforme abbastanza', () => {
    const r = makeRng(1);
    const counts = [0, 0, 0];
    for (let i = 0; i < 3000; i++) counts[r.int(0, 2)]++;
    for (const n of counts) expect(n).toBeGreaterThan(850);
  });

  it('ogni sfida ha un perché narrativo', () => {
    for (const gens of Object.values(GENERATORS)) for (const g of gens) expect(STORIES[g.id]?.length, g.id).toBeGreaterThanOrEqual(2);
  });
});

describe('riparazioni', () => {
  it('ogni riparazione è risolvibile, si verifica dallo stato e ha una storia (30 semi)', async () => {
    const { REPAIRS } = await import('../src/content/drills');
    for (let seed = 1; seed <= 30; seed++) {
      const sh = buildWorld('edge');
      const drills = generateSession(sh, ['rip'], 2, seed * 31, undefined, { count: REPAIRS.length, repairs: true });
      expect(drills.length).toBe(REPAIRS.length);
      for (const d of drills) {
        expect(d.state, d.title).toBeDefined();
        expect(d.state!(sh), `${d.title} è già riparato prima di cominciare`).toBe(false);
        for (const cmd of d.solve) sh.run(cmd);
        expect(d.state!(sh), `${d.title} seme ${seed}`).toBe(true);
      }
    }
    for (const g of REPAIRS) expect(STORIES[g.id]?.length, g.id).toBeGreaterThanOrEqual(2);
  });
});
