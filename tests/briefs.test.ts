import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content';
import { BRIEFS, briefKey } from '../src/content/briefs';

/** capitoli già rivisti: ogni compito deve avere il suo briefing */
const DONE = ['chH1', 'chH0', 'chH2', 'chH3', 'chH4', 'chH5', 'ch01', 'chF', 'ch02', 'ch03', 'ch04', 'chAM', 'ch05', 'ch06', 'chPY', 'ch07', 'ch08', 'chSOC', 'ch09', 'ch10', 'ch11', 'chEH', 'chPT', 'ch12', 'chDF', 'chIA', 'chWL', 'chDS', 'chGV', 'chSJ'];

describe('briefing dei compiti', () => {
  const tasks = CHAPTERS.flatMap((ch) => ch.missions.flatMap((m) => m.steps.flatMap((s) => (s.kind === 'task' ? [{ ch: ch.id, m: m.id, s }] : []))));

  it('nessuna chiave orfana', () => {
    const keys = new Set(tasks.map((t) => briefKey(t.m, t.s.title)));
    expect(Object.keys(BRIEFS).filter((k) => !keys.has(k))).toEqual([]);
  });

  it('nei capitoli rivisti ogni compito ha il briefing', () => {
    const missing = tasks.filter((t) => DONE.includes(t.ch) && !t.s.brief).map((t) => briefKey(t.m, t.s.title));
    expect(missing).toEqual([]);
  });

  it('il briefing spiega davvero: perché e cosa guardare non sono frasi di circostanza', () => {
    const short = Object.entries(BRIEFS).filter(([, b]) => b.why.length < 120 || b.look.length < 80).map(([k]) => k);
    expect(short).toEqual([]);
  });

  it('il briefing non dà la risposta', () => {
    const bad: string[] = [];
    for (const t of tasks) {
      if (!t.s.brief || !t.s.answer) continue;
      const text = `${t.s.brief.why} ${t.s.brief.look}`.toLowerCase();
      for (const a of t.s.answer) {
        const w = a.toLowerCase();
        if (w.length < 3) continue;
        const re = new RegExp(`(^|[^\\w.])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\w])`);
        if (re.test(text)) bad.push(`${briefKey(t.m, t.s.title)}: «${a}»`);
      }
    }
    expect(bad).toEqual([]);
  });
});
