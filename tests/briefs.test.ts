import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content';
import { BRIEFS, briefKey } from '../src/content/briefs';


describe('briefing dei compiti', () => {
  const tasks = CHAPTERS.flatMap((ch) => ch.missions.flatMap((m) => m.steps.flatMap((s) => (s.kind === 'task' ? [{ ch: ch.id, m: m.id, s }] : []))));

  it('nessuna chiave orfana', () => {
    const keys = new Set(tasks.map((t) => briefKey(t.m, t.s.title)));
    expect(Object.keys(BRIEFS).filter((k) => !keys.has(k))).toEqual([]);
  });

  it('ogni compito di ogni capitolo ha il briefing', () => {
    const missing = tasks.filter((t) => !t.s.brief).map((t) => briefKey(t.m, t.s.title));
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

  it('ogni esercizio è spiegato nella lezione che lo precede', () => {
    const orphan: string[] = [];
    for (const ch of CHAPTERS)
      for (const m of ch.missions)
        m.steps.forEach((s, i) => {
          if (s.kind !== 'task') return;
          const before = m.steps.slice(0, i).reverse().find((x) => x.kind === 'lesson');
          if (!before || before.kind !== 'lesson' || !before.preps?.some((p) => p.title === s.title)) orphan.push(briefKey(m.id, s.title));
        });
    expect(orphan).toEqual([]);
  });
});

describe('lezioni aggiunte all\'inizio di una missione', () => {
  it('i progressi salvati restano sullo stesso esercizio', async () => {
    const { migrateProgress } = await import('../src/game/migrate');
    const { defaultSave } = await import('../src/game/state');
    const old = { ...defaultSave(), contentVer: 30, progress: { 'ch03-m2': 1, 'ch07-m2': 1 } };
    const m = migrateProgress(old);
    const ch03 = CHAPTERS.flatMap((c) => c.missions).find((x) => x.id === 'ch03-m2')!;
    const ch07 = CHAPTERS.flatMap((c) => c.missions).find((x) => x.id === 'ch07-m2')!;
    expect((ch03.steps[m.progress['ch03-m2']] as { title: string }).title).toBe('Ispezione');
    expect((ch07.steps[m.progress['ch07-m2']] as { title: string }).title).toBe('robots.txt');
  });
});
