import { describe, expect, it } from 'vitest';
import { chaptersOf } from '../src/content';
import { certProgress, certText, decodeCert, encodeCert, normalizeCode, type CertData } from '../src/game/certificate';
import { mergeSaves } from '../src/game/sync';
import { defaultSave } from '../src/game/state';

const base: CertData = { handle: 'Kira Voss', campaign: 'cyber', day: 20796, avg: 87, chapters: 25, sim: true };

describe('attestato: codice di verifica', () => {
  it('codifica e decodifica restituiscono gli stessi dati', () => {
    for (const d of [base, { ...base, campaign: 'eh' as const, sim: false, avg: 100, chapters: 6 }, { ...base, handle: 'Zoë · ネオ', avg: 0 }]) {
      const code = encodeCert(d);
      expect(code).toMatch(/^NC-[0-9A-Z]{1,4}(-[0-9A-Z]{1,4})*$/);
      expect(decodeCert(code)).toEqual(d);
    }
  });

  it('accetta il codice scritto a mano: minuscole, spazi, O al posto di 0', () => {
    const code = encodeCert(base);
    const messy = ' ' + code.toLowerCase().replace(/-/g, ' ').replace(/0/g, 'o') + ' ';
    expect(decodeCert(messy)).toEqual(base);
    expect(normalizeCode('nc-ab-cd')).toBe('ABCD');
  });

  it('una lettera cambiata rende il codice non valido', () => {
    const code = encodeCert(base);
    const chars = [...code];
    let rejected = 0;
    let tried = 0;
    for (let i = 3; i < chars.length; i++) {
      if (chars[i] === '-') continue;
      const c = [...chars];
      c[i] = c[i] === 'A' ? 'B' : 'A';
      tried++;
      if (decodeCert(c.join('')) === null) rejected++;
    }
    expect(rejected).toBe(tried);
    expect(decodeCert('NC-1234')).toBeNull();
    expect(decodeCert('')).toBeNull();
    expect(decodeCert('ciao a tutti')).toBeNull();
  });

  it('il testo dice il codice, la data e che non è affiliato', () => {
    const t = certText(base, encodeCert(base));
    expect(t).toContain(encodeCert(base));
    expect(t).toContain('Kira Voss');
    expect(t).toMatch(/non affiliati/);
  });

  it('nomi troppo lunghi vengono accorciati a 24 caratteri', () => {
    const d = decodeCert(encodeCert({ ...base, handle: 'x'.repeat(80) }))!;
    expect(d.handle).toBe('x'.repeat(24));
  });
});

describe('attestato: requisiti', () => {
  it('serve chiudere ogni capitolo della campagna', () => {
    const chs = chaptersOf('eh');
    const all = chs.flatMap((c) => c.missions.map((m) => m.id));
    const tests = Object.fromEntries(chs.map((c) => [c.id, { best: 90, day: 1, passed: true, tries: 1, prat: [10, 10] as [number, number] }]));
    expect(certProgress('eh', all, tests)).toMatchObject({ ready: true, cleared: chs.length, avg: 90 });
    const noTest = { ...tests };
    delete noTest[chs[2].id];
    const p = certProgress('eh', all, noTest);
    expect(p.ready).toBe(false);
    expect(p.missing).toEqual([{ id: chs[2].id, code: chs[2].code, title: chs[2].title, why: 'verifica' }]);
    const p2 = certProgress('eh', all.slice(1), tests);
    expect(p2.missing[0].why).toBe('missioni');
  });

  it('la sincronizzazione tiene l\'attestato rilasciato per primo', () => {
    const a = { ...defaultSave(), updatedAt: 10, certs: { cyber: { day: 100, avg: 80, sim: false } } };
    const b = { ...defaultSave(), updatedAt: 20, certs: { cyber: { day: 120, avg: 95, sim: true }, eh: { day: 130, avg: 70, sim: false } } };
    const m = mergeSaves(a, b);
    expect(m.certs?.cyber?.day).toBe(100);
    expect(m.certs?.eh?.day).toBe(130);
  });
});
