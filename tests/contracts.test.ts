import { describe, expect, it } from 'vitest';
import { allMissions } from '../src/content';
import { CONTRACTS, PER_PERIOD, activeContracts, daysLeft, earned, isDone, mergeContracts, periodKey, progressOf, setExtraDaily, settle, swapContract, swapsLeft, track } from '../src/game/contracts';
import { balance, buy, canBuy, equip, lookOf, mergeShop, owns, stock, useRestIfNeeded } from '../src/game/shop';
import { mergeSaves } from '../src/game/sync';
import { defaultSave, type SaveData } from '../src/game/state';

const DAY = 20431; // 9 dicembre 2025, martedì
const ALL = allMissions().map((m) => m.id);
const fresh = (over: Partial<SaveData> = {}): SaveData => ({ ...defaultSave(), handle: 'vito', completed: ALL.slice(0, 12), ...over });

describe('incarichi', () => {
  it('periodi: la settimana parte di lunedì, il mese segue il calendario', () => {
    const mon = DAY - 1;
    expect(periodKey('w', mon)).toBe(periodKey('w', mon + 6));
    expect(periodKey('w', mon)).not.toBe(periodKey('w', mon - 1));
    expect(periodKey('m', DAY)).toBe('m:2025-12');
    expect(daysLeft('w', mon)).toBe(7);
    expect(daysLeft('w', mon + 6)).toBe(1);
    expect(daysLeft('m', DAY)).toBe(23);
  });

  it('scelti una volta per periodo, sempre gli stessi, solo quelli sensati', () => {
    const s = fresh();
    const a = activeContracts(s, 'd', DAY).map((d) => d.id);
    expect(a.length).toBe(PER_PERIOD.d);
    expect(activeContracts(s, 'd', DAY).map((d) => d.id)).toEqual(a);
    expect(activeContracts(s, 'w', DAY).length).toBe(PER_PERIOD.w);
    expect(activeContracts(s, 'm', DAY).length).toBe(PER_PERIOD.m);
    // a corso finito niente incarichi sulle missioni nuove
    const done = fresh({ completed: ALL });
    for (const p of ['d', 'w', 'm'] as const) for (let k = 0; k < 20; k++) expect(activeContracts(done, p, DAY + k * 31).some((d) => d.ev === 'mission')).toBe(false);
    // all'inizio niente esami né operazioni
    const start = fresh({ completed: [] });
    for (let k = 0; k < 30; k++) for (const p of ['d', 'w', 'm'] as const) expect(activeContracts(start, p, DAY + k * 7).every((d) => !d.avail || d.avail(start))).toBe(true);
  });

  it('avanzano con le attività, pagano una volta sola, e c\'è il bonus per tutti', () => {
    const s = fresh();
    const list = activeContracts(s, 'd', DAY);
    for (const d of list) {
      if (d.ev === 'xp') s.xp += d.n;
      else for (let i = 0; i < d.n; i++) track(s, d.ev, 1, `k${i}`, DAY);
    }
    settle(s, DAY);
    for (const d of list) expect(isDone(s, d, DAY), d.id).toBe(true);
    const sum = list.reduce((a, d) => a + d.reward, 0);
    const before = earned(s);
    expect(before).toBeGreaterThanOrEqual(sum + 15);
    // altre attività non pagano di nuovo
    for (const d of list) track(s, d.ev, 5, 'altro', DAY);
    settle(s, DAY);
    const daily = Object.entries(s.contracts!.done).filter(([k]) => k.startsWith(periodKey('d', DAY))).reduce((a, [, v]) => a + v, 0);
    expect(daily).toBe(sum + 15);
  });

  it('gli incarichi "diversi" contano le chiavi diverse, non le volte', () => {
    const s = fresh();
    const d = CONTRACTS.find((c) => c.id === 'd-cmds')!;
    s.contracts = { picks: { [periodKey('d', DAY)]: ['d-cmds'] }, prog: {}, xp0: {}, done: {}, swaps: [] };
    for (let i = 0; i < 20; i++) track(s, 'cmd', 1, 'ls', DAY);
    expect(progressOf(s, d, DAY)).toBe(1);
    for (const c of ['cd', 'pwd', 'cat', 'grep', 'find', 'wc', 'sort']) track(s, 'cmd', 1, c, DAY);
    expect(isDone(s, d, DAY)).toBe(true);
  });

  it('un cambio di incarico al giorno (due con la rubrica)', () => {
    const s = fresh();
    const [first] = activeContracts(s, 'd', DAY);
    expect(swapsLeft(s, DAY)).toBe(1);
    expect(swapContract(s, first.id, DAY)).toBe(true);
    const now = activeContracts(s, 'd', DAY).map((d) => d.id);
    expect(now).not.toContain(first.id);
    expect(new Set(now).size).toBe(now.length);
    expect(swapsLeft(s, DAY)).toBe(0);
    expect(swapContract(s, now[0], DAY)).toBe(false);
  });

  it('l\'agenda aggiunge un incarico giornaliero', () => {
    setExtraDaily(1);
    expect(activeContracts(fresh(), 'd', DAY + 3).length).toBe(PER_PERIOD.d + 1);
    setExtraDaily(0);
  });

  it('senza nome non si registra niente', () => {
    expect(track({ ...defaultSave() }, 'mission', 1, undefined, DAY)).toEqual([]);
  });
});

describe('negozio', () => {
  const rich = () => {
    const s = fresh();
    s.contracts = { picks: {}, prog: {}, xp0: {}, done: { 'd:1|x': 500 }, swaps: [] };
    return s;
  };

  it('si compra con i crediti degli incarichi, una volta sola', () => {
    const s = rich();
    expect(balance(s)).toBe(500);
    expect(buy(s, 'term-ambra')).toBe('ok');
    expect(balance(s)).toBe(420);
    expect(lookOf(s, 'term')).toBe('term-ambra');
    expect(buy(s, 'term-ambra')).toBe('owned');
    expect(equip(s, 'term-neon')).toBe(true);
    expect(lookOf(s, 'term')).toBe('term-neon');
    expect(equip(s, 'term-viola')).toBe(false);
    expect(canBuy(s, 'agenda')).toBe('ok');
    expect(buy(s, 'agenda')).toBe('ok');
    expect(canBuy(s, 'raspberry')).toBe('poor');
    expect(owns(s, 'agenda')).toBe(true);
  });

  it('il giorno di riposo salva la serie e si consuma', () => {
    const s = rich();
    buy(s, 'riposo', 1);
    buy(s, 'riposo', 2);
    expect(canBuy(s, 'riposo')).toBe('full');
    s.streak = { day: DAY, count: 9, best: 9 };
    expect(useRestIfNeeded(s, DAY + 1)).toBe(false);
    expect(useRestIfNeeded(s, DAY + 2)).toBe(true);
    expect(s.streak.day).toBe(DAY + 1);
    expect(stock(s, 'riposo')).toBe(1);
    // due giorni saltati con un solo riposo: la serie si perde
    s.streak = { day: DAY, count: 4, best: 9 };
    expect(useRestIfNeeded(s, DAY + 3)).toBe(false);
  });

  it('due dispositivi si uniscono senza perdere né raddoppiare crediti', () => {
    const a = rich();
    const b = rich();
    a.contracts!.done['d:2|y'] = 30;
    b.contracts!.done['d:3|z'] = 40;
    buy(a, 'caret-rosa', 100);
    buy(b, 'title-log', 200);
    a.updatedAt = 1;
    b.updatedAt = 2;
    const m = mergeSaves(a, b);
    expect(earned(m)).toBe(570);
    expect(owns(m, 'caret-rosa') && owns(m, 'title-log')).toBe(true);
    expect(balance(m)).toBe(570 - 30 - 50);
    expect(mergeContracts(undefined, undefined)).toBeUndefined();
    expect(mergeShop(undefined, undefined)).toBeUndefined();
  });
});
