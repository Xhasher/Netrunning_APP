import { describe, it, expect } from 'vitest';
import { CAPTURES, makeCapture, compileFilter, checkAnswer, conversations } from '../src/game/labs/pcap';
import { SIEM_CASES, makeSiemCase, runSiem, type Table } from '../src/game/labs/siem';
import { NET_SCENARIOS, checkNet, evaluate, isShadowed, reachMatrix, type Rule } from '../src/game/labs/netlab';

const filt = (src: string) => {
  const f = compileFilter(src);
  if (typeof f === 'string') throw new Error(f);
  return f;
};
const tab = (r: Table | string) => {
  if (typeof r === 'string') throw new Error(r);
  return r;
};

describe('catture di rete', () => {
  it('stesse catture con lo stesso seme, diverse con semi diversi', () => {
    for (const c of CAPTURES) {
      expect(makeCapture(c.id, 5)).toEqual(makeCapture(c.id, 5));
      expect(makeCapture(c.id, 5).questions[0].a).toBeDefined();
    }
    const a = new Set([1, 2, 3, 4, 5, 6].map((s) => makeCapture('scan', s).questions[0].a[0]));
    expect(a.size).toBeGreaterThan(2);
  });

  it('filtri: errori leggibili', () => {
    expect(compileFilter('ip.adr == 1')).toMatch(/sconosciuto/);
    expect(compileFilter('tcp.port == ')).toMatch(/manca/);
    expect(typeof compileFilter('')).toBe('function');
    expect(typeof compileFilter('!(ip.addr == 10.0.0.1) and (dns or http)')).toBe('function');
  });

  it('filtri: operatori di base', () => {
    const c = makeCapture('clear', 9);
    const all = c.packets.length;
    const dns = c.packets.filter(filt('dns')).length;
    const notDns = c.packets.filter(filt('!dns')).length;
    expect(dns + notDns).toBe(all);
    expect(c.packets.filter(filt('tcp.port == 80 || tcp.port eq 80')).length).toBe(c.packets.filter(filt('tcp.port == 80')).length);
  });

  for (let seed = 1; seed <= 12; seed++) {
    it(`scan #${seed}: le risposte si trovano filtrando`, () => {
      const c = makeCapture('scan', seed);
      const syn = c.packets.filter(filt('tcp.flags.syn == 1 && tcp.flags.ack == 0'));
      const counts = new Map<string, number>();
      for (const p of syn) counts.set(p.src, (counts.get(p.src) ?? 0) + 1);
      const attacker = [...counts].sort((a, b) => b[1] - a[1])[0][0];
      expect(checkAnswer(c.questions[0], attacker)).toBe(true);
      const sa = c.packets.filter(filt(`tcp.flags.syn == 1 && tcp.flags.ack == 1 && ip.dst == ${attacker}`));
      const target = sa[0].src;
      expect(checkAnswer(c.questions[1], target)).toBe(true);
      const ports = [...new Set(sa.map((p) => p.sport))].sort((a, b) => a! - b!).join(',');
      expect(checkAnswer(c.questions[2], ports)).toBe(true);
    });

    it(`clear #${seed}: credenziali in chiaro`, () => {
      const c = makeCapture('clear', seed);
      const post = c.packets.filter(filt('http.request.method == "POST"'));
      expect(post.length).toBeGreaterThan(0);
      expect(checkAnswer(c.questions[0], post[0].src)).toBe(true);
      const user = /user=([^&]+)/.exec(post[0].payload ?? '')![1];
      expect(checkAnswer(c.questions[1], user)).toBe(true);
      expect(checkAnswer(c.questions[2], String(post[0].dport))).toBe(true);
    });

    it(`beacon #${seed}: chiamate regolari e tunnel DNS`, () => {
      const c = makeCapture('beacon', seed);
      const qs = c.packets.filter(filt('dns.qry.name matches "^[a-z0-9]{16,}\\."'));
      expect(qs.length).toBeGreaterThan(0);
      const dom = qs[0].dns!.qname.split('.').slice(1).join('.');
      expect(checkAnswer(c.questions[2], dom)).toBe(true);
      expect(checkAnswer(c.questions[0], qs[0].src)).toBe(true);
    });
  }

  it('conversazioni ordinate per numero di pacchetti', () => {
    const cv = conversations(makeCapture('beacon', 2).packets);
    for (let i = 1; i < cv.length; i++) expect(cv[i - 1].packets).toBeGreaterThanOrEqual(cv[i].packets);
  });
});

describe('console SIEM', () => {
  it('errori leggibili', () => {
    const ev = makeSiemCase('brute', 1).events;
    expect(runSiem('| bogus', ev)).toMatch(/sconosciuto/);
    expect(runSiem('* | stats', ev)).toMatch(/vuoto/);
    expect(runSiem('* | stats count by', ev)).toMatch(/by/);
    expect(runSiem('* | timechart span=7x count', ev)).toMatch(/span/);
    expect(runSiem('bytes>abc', ev)).toMatch(/numero/);
  });

  it('stats, sort, head, where, dedup, table', () => {
    const ev = makeSiemCase('exfil', 4).events;
    const t = tab(runSiem('sourcetype=proxy | stats count sum(bytes_out) by user | sort -count | head 3', ev));
    expect(t.cols).toEqual(['user', 'count', 'sum(bytes_out)']);
    expect(t.rows.length).toBe(3);
    expect(Number(t.rows[0][1])).toBeGreaterThanOrEqual(Number(t.rows[1][1]));
    const w = tab(runSiem('* | stats count by user | where count>1000', ev));
    expect(w.rows.length).toBe(0);
    const d = tab(runSiem('* | dedup user | table user', ev));
    expect(new Set(d.rows.map((r) => r[0])).size).toBe(d.rows.length);
    expect(tab(runSiem('user=a.* | dedup user | table user', ev)).rows.every((r) => String(r[0]).startsWith('a.'))).toBe(true);
  });

  for (let seed = 1; seed <= 10; seed++) {
    it(`i casi si risolvono con le query #${seed}`, () => {
      const b = makeSiemCase('brute', seed);
      const top = tab(runSiem(b.starter, b.events)).rows[0][0] as string;
      expect(checkAnswer(b.questions[0], top)).toBe(true);
      const u = tab(runSiem(`src_ip=${top} | stats count by user | sort -count`, b.events)).rows[0][0] as string;
      expect(checkAnswer(b.questions[1], u)).toBe(true);
      expect(tab(runSiem(`src_ip=${top} action=success`, b.events)).rows.length).toBe(1);

      const s = makeSiemCase('scan', seed);
      const sc = tab(runSiem(s.starter, s.events)).rows[0][0] as string;
      expect(checkAnswer(s.questions[0], sc)).toBe(true);
      const tc = tab(runSiem(`src_ip=${sc} | timechart span=1h count`, s.events));
      const peak = tc.rows.reduce((a, r) => (Number(r[1]) > Number(a[1]) ? r : a));
      expect(checkAnswer(s.questions[1], String(Math.floor(Number(peak[0]) / 3600)).padStart(2, '0'))).toBe(true);
      const hit = tab(runSiem(`src_ip=${sc} status=200 | table uri`, s.events)).rows[0][0] as string;
      expect(checkAnswer(s.questions[2], hit)).toBe(true);

      const e = makeSiemCase('exfil', seed);
      const who = tab(runSiem(e.starter, e.events)).rows[0][0] as string;
      expect(checkAnswer(e.questions[0], who)).toBe(true);
      const dst = tab(runSiem(`user=${who} | stats sum(bytes_out) by dest | sort -sum(bytes_out)`, e.events)).rows[0][0] as string;
      expect(checkAnswer(e.questions[1], dst)).toBe(true);
    });
  }

  it('timechart riempie le ore vuote', () => {
    const c = makeSiemCase('exfil', 2);
    const t = tab(runSiem('* | timechart span=1h count', c.events));
    expect(t.chart).toBe('time');
    for (let i = 1; i < t.rows.length; i++) expect(Number(t.rows[i][0]) - Number(t.rows[i - 1][0])).toBe(3600);
    expect(SIEM_CASES.length).toBe(3);
  });
});

describe('costruttore di reti', () => {
  const sol: Record<string, Rule[]> = {
    dmz: [
      { from: 'internet', to: 'web', port: 443, action: 'allow' },
      { from: 'dmz', to: 'db', port: 5432, action: 'allow' },
      { from: 'lan', to: 'dmz', port: 443, action: 'allow' },
      { from: 'mgmt', to: 'srv', port: 22, action: 'allow' },
    ],
    order: [
      { from: 'internet', to: 'srv', port: 'any', action: 'deny' },
      { from: 'lan', to: 'db', port: 'any', action: 'deny' },
      { from: 'lan', to: 'files', port: 445, action: 'allow' },
      { from: 'any', to: 'srv', port: 'any', action: 'allow' },
      { from: 'any', to: 'any', port: 443, action: 'allow' },
    ],
    ransom: [
      { from: 'lan', to: 'dmz', port: 443, action: 'allow' },
      { from: 'internet', to: 'dmz', port: 443, action: 'allow' },
      { from: 'mgmt', to: 'pc', port: 3389, action: 'allow' },
    ],
  };

  it('le regole di partenza non bastano', () => {
    for (const sc of NET_SCENARIOS) expect(checkNet(sc, sc.start).solved).toBe(false);
  });

  it('ogni scenario ha una soluzione', () => {
    for (const sc of NET_SCENARIOS) {
      const k = checkNet(sc, sol[sc.id]);
      expect(k.results.filter((r) => !r.ok).map((r) => r.flow)).toEqual([]);
      expect(k.solved).toBe(true);
    }
  });

  it("l'ordine giusto usa le stesse regole di partenza", () => {
    const sc = NET_SCENARIOS.find((s) => s.id === 'order')!;
    const key = (r: Rule) => JSON.stringify(r);
    expect(sol.order.map(key).sort()).toEqual(sc.start.map(key).sort());
  });

  it('prima regola vince, blocco di default', () => {
    const r: Rule[] = [
      { from: 'internet', to: 'any', port: 'any', action: 'deny' },
      { from: 'internet', to: 'web', port: 443, action: 'allow' },
    ];
    expect(evaluate(r, { from: 'ext', to: 'web', port: 443 })).toEqual({ allowed: false, rule: 0 });
    expect(isShadowed(r, 1)).toBe(true);
    expect(evaluate([], { from: 'ext', to: 'web', port: 443 })).toEqual({ allowed: false, rule: -1 });
  });

  it('matrice: solo porte in ascolto', () => {
    const m = reachMatrix([{ from: 'any', to: 'any', port: 'any', action: 'allow' }]);
    const cell = m.find((x) => x.from === 'internet' && x.to === 'web')!;
    expect(cell.open).toEqual([80, 443]);
  });

  it('troppe regole: non risolto', () => {
    const sc = NET_SCENARIOS[0];
    const many = [...sol.dmz, ...Array.from({ length: 10 }, () => ({ from: 'lan', to: 'web', port: 80, action: 'deny' }) as Rule)];
    expect(checkNet(sc, many).tooMany).toBe(true);
  });
});
