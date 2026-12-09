import { describe, it, expect } from 'vitest';
import { INCIDENTS, makeIncident, newIncident, tick, act, report, visibleActions, isClosed } from '../src/game/incident';
import { RB_STEPS, makeRbCase, redScore, type RbChoice } from '../src/game/redblue';
import { runSiem, type Table } from '../src/game/labs/siem';
import { checkAnswer } from '../src/game/labs/pcap';
import { weekKey, weeklyPlan, weekSeed, weeklyScore, WEEKLY_MAX } from '../src/game/weekly';

const tab = (r: Table | string) => {
  if (typeof r === 'string') throw new Error(r);
  return r;
};

describe('incidente in diretta', () => {
  const play = (id: string, plan: (s: ReturnType<typeof newIncident>) => void) => {
    const s = newIncident(makeIncident(id, 3));
    let guard = 0;
    while (!s.over && guard++ < 50) {
      plan(s);
      if (!s.over) tick(s);
    }
    return s;
  };

  it('ransomware: la sequenza giusta chiude bene', () => {
    const s = play('ransom', (s) => {
      for (const a of ['isolate', 'smb', 'evidence', 'notify', 'account', 'restore']) if (visibleActions(s).some((x) => x.id === a) && s.done[a] === undefined) act(s, a);
    });
    expect(isClosed(s)).toBe(true);
    const r = report(s);
    expect(r.grade).toBe('A');
    expect(r.lines.every((l) => l.ok)).toBe(true);
  });

  it('ripristinare troppo presto fallisce e costa punti', () => {
    const s = newIncident(makeIncident('ransom', 1));
    const e = act(s, 'restore');
    expect(e.kind).toBe('fail');
    expect(s.penalty).toBeGreaterThan(0);
    expect(s.done.restore).toBeUndefined();
  });

  it('non fare niente: il danno cresce e la diffusione parte', () => {
    const s = play('ransom', () => {});
    expect(s.started.share).toBeDefined();
    expect(report(s).grade).toBe('D');
  });

  it('spegnere e pagare: si perdono prove e punti', () => {
    const s = newIncident(makeIncident('ransom', 2));
    act(s, 'poweroff');
    act(s, 'pay');
    expect(s.evidence).toBeLessThan(0);
    expect(s.penalty).toBeGreaterThanOrEqual(30);
    expect(s.stopped.pc).toBeDefined();
  });

  it('posta: bloccare l\'IP non ferma la sessione', () => {
    const s = newIncident(makeIncident('mail', 4));
    act(s, 'block');
    expect(s.stopped.session).toBeUndefined();
    act(s, 'revoke');
    expect(s.stopped.session).toBeDefined();
    // regola di inoltro mai partita: la sorgente è stata fermata in tempo
    expect(s.stopped.rule).toBeDefined();
  });

  it('posta: partita completa', () => {
    const s = play('mail', (s) => {
      for (const a of ['revoke', 'legacy', 'evidence', 'notify', 'rule', 'warn']) if (visibleActions(s).some((x) => x.id === a) && s.done[a] === undefined) act(s, a);
    });
    expect(isClosed(s)).toBe(true);
    expect(report(s).score).toBeGreaterThanOrEqual(80);
  });

  it('ogni scenario ha azioni richieste e spiegate', () => {
    for (const i of INCIDENTS) {
      const sc = makeIncident(i.id, 1);
      expect(sc.actions.filter((a) => a.required).length).toBeGreaterThanOrEqual(4);
      for (const a of sc.actions) expect(a.explain.length).toBeGreaterThan(30);
    }
  });
});

describe('Red contro Blue', () => {
  const all: RbChoice[] = [];
  for (const a of RB_STEPS[0].options) for (const b of RB_STEPS[1].options) for (const c of RB_STEPS[2].options) all.push({ recon: a.id, access: b.id, exfil: c.id });

  it('18 combinazioni, punteggio rosso da 0 a 6', () => {
    expect(all.length).toBe(18);
    const scores = all.map((c) => redScore(makeRbCase(c, 1)));
    expect(Math.min(...scores)).toBe(0);
    expect(Math.max(...scores)).toBe(6);
  });

  for (const [i, ch] of all.entries()) {
    it(`blu trova tutto con le ricerche suggerite: ${ch.recon}/${ch.access}/${ch.exfil}`, () => {
      const c = makeRbCase(ch, 100 + i);
      // ricognizione: dc(uri) per IP sui 404
      const top = tab(runSiem('sourcetype=web status=404 | stats dc(uri) by src_ip | sort -dc(uri)', c.events)).rows[0][0] as string;
      expect(checkAnswer(c.questions[0], top)).toBe(true);
      const u = tab(runSiem(`sourcetype=auth src_ip=${top} action=success | table user`, c.events)).rows[0][0] as string;
      expect(checkAnswer(c.questions[1], u)).toBe(true);
      const q = ch.exfil === 'dns' ? 'sourcetype=dns | stats count by domain | sort -count' : 'sourcetype=proxy | stats count dc(user) sum(bytes_out) by dest | where dc(user)<2 | sort -count';
      const d = tab(runSiem(q, c.events)).rows[0][0] as string;
      expect(checkAnswer(c.questions[2], d)).toBe(true);
    });
  }
});

describe('sfida della settimana', () => {
  it('settimana ISO', () => {
    expect(weekKey(new Date(2026, 11, 9))).toBe('2026-W50');
    expect(weekKey(new Date(2027, 0, 1))).toBe('2026-W53');
    expect(weekKey(new Date(2026, 0, 1))).toBe('2026-W01');
  });
  it('stesso piano nella stessa settimana, diverso tra settimane', () => {
    expect(weeklyPlan('2026-W50')).toEqual(weeklyPlan('2026-W50'));
    expect(weekSeed('2026-W50')).not.toBe(weekSeed('2026-W51'));
    const ids = new Set(['2026-W50', '2026-W51', '2026-W52'].map((k) => weeklyPlan(k).pcap));
    expect(ids.size).toBe(3);
  });
  it('punteggio massimo', () => {
    expect(weeklyScore(3, 3, 100)).toBe(WEEKLY_MAX);
  });
});
