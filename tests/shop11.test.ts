import { describe, it, expect } from 'vitest';
import { COLLECTION, collected, newlyCollected } from '../src/game/collection';
import { ITEMS, DEFAULT_LOOK, SLOT_NAME } from '../src/game/shop';
import { CHAPTERS } from '../src/content';
import { defaultSave as newSave } from '../src/game/state';
import { makeCapture, compileFilter, checkAnswer, CAPTURES } from '../src/game/labs/pcap';
import { weeklyPlan } from '../src/game/weekly';

describe('collezione', () => {
  it('un oggetto per ogni capitolo, nomi unici, storie vere', () => {
    for (const ch of CHAPTERS) expect(COLLECTION.some((c) => c.id === `c-${ch.id}`), ch.id).toBe(true);
    expect(new Set(COLLECTION.map((c) => c.name)).size).toBe(COLLECTION.length);
    for (const c of COLLECTION) {
      expect(c.story.length).toBeGreaterThan(60);
      expect(c.how.length).toBeGreaterThan(10);
    }
  });
  it('si sblocca finendo il capitolo e viene mostrato una volta sola', () => {
    const s = newSave();
    expect(collected(s).length).toBe(0);
    s.completed = CHAPTERS.find((c) => c.id === 'ch01')!.missions.map((m) => m.id);
    expect(newlyCollected(s).map((c) => c.id)).toEqual(['c-ch01']);
    expect(newlyCollected(s)).toEqual([]);
    s.best.ctf = 1200;
    expect(newlyCollected(s).map((c) => c.id)).toEqual(['g-ctf']);
  });
});

describe('negozio', () => {
  it('ogni posto ha un oggetto gratuito di partenza, solo estetica', () => {
    for (const slot of Object.keys(SLOT_NAME)) {
      const def = ITEMS.find((i) => i.id === DEFAULT_LOOK[slot as keyof typeof DEFAULT_LOOK]);
      expect(def?.price, slot).toBe(0);
      expect(def?.slot).toBe(slot);
    }
    for (const it of ITEMS.filter((i) => i.dept === 'laboratori')) expect(it.why!.length).toBeGreaterThan(50);
  });
});

describe('cattura extra: il finto router', () => {
  for (let seed = 1; seed <= 8; seed++)
    it(`si risolve con i filtri #${seed}`, () => {
      const c = makeCapture('arp', seed);
      const f = compileFilter('arp && frame contains "192.168.10.1 is at"');
      if (typeof f === 'string') throw new Error(f);
      const macs = new Map<string, number>();
      for (const p of c.packets.filter(f)) macs.set(p.src, (macs.get(p.src) ?? 0) + 1);
      const fake = [...macs].sort((a, b) => b[1] - a[1])[0][0];
      expect(checkAnswer(c.questions[0], fake)).toBe(true);
      const g = compileFilter(`arp && frame contains "is at ${fake}"`);
      if (typeof g === 'string') throw new Error(g);
      const own = c.packets.filter(g).find((p) => !p.info.startsWith('192.168.10.1 '))!;
      expect(checkAnswer(c.questions[1], own.info.split(' ')[0])).toBe(true);
      const victim = c.packets.filter(f).filter((p) => p.src === fake)[0].dst;
      expect(checkAnswer(c.questions[2], victim)).toBe(true);
    });
  it('non entra nella sfida della settimana', () => {
    expect(CAPTURES.map((c) => String(c.id))).not.toContain('arp');
    for (let w = 1; w <= 52; w++) expect(String(weeklyPlan(`2027-W${String(w).padStart(2, '0')}`).pcap)).not.toBe('arp');
  });
});
