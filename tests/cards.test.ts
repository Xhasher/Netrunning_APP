import { describe, expect, it } from 'vitest';
import { allMissions, chaptersOf } from '../src/content';
import {
  CONTEXTUAL_DESC,
  INTERVALS,
  buildCards,
  buildSession,
  bumpStreak,
  checkBuild,
  checkTyped,
  exerciseFor,
  normalizeCommand,
  review,
  stats,
  taughtFlags,
  tokenize,
  unlockedCommands,
  usesTaughtFlags,
  type Srs,
} from '../src/game/cards';
import { buildChapterTest } from '../src/game/chaptertest';
import { commandsInLine } from '../src/game/cmdparse';

const ALL = allMissions().map((m) => m.id);
const seeded = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

describe('palestra della memoria', () => {
  it('senza missioni completate non ci sono carte', () => {
    expect(buildCards([], [])).toEqual([]);
  });

  it('le carte crescono con il corso e hanno id unici', () => {
    const few = buildCards(ALL.slice(0, 2), []);
    const all = buildCards(ALL, []);
    expect(few.length).toBeGreaterThan(5);
    expect(all.length).toBeGreaterThan(300);
    expect(new Set(all.map((c) => c.id)).size).toBe(all.length);
    expect(few.some((c) => c.id.startsWith('f:porte'))).toBe(false);
    expect(all.some((c) => c.id === 'f:porte:22')).toBe(true);
    expect(all.some((c) => c.id === 'r:porte:22')).toBe(true);
  });

  it('ogni carta produce esercizi validi a ogni scatola', () => {
    const rnd = seeded(7);
    for (const c of buildCards(ALL, []))
      for (let box = 0; box < INTERVALS.length; box++) {
        const ex = exerciseFor(c, box, rnd);
        if (ex.type === 'choice') {
          expect(ex.options.length, c.id).toBeGreaterThanOrEqual(3);
          expect(new Set(ex.options).size, c.id).toBe(ex.options.length);
          expect(ex.correct, c.id).toBeGreaterThanOrEqual(0);
        } else if (ex.type === 'build') {
          expect(ex.answer.join(' ')).toBe(tokenize(c.answer).join(' '));
          for (const t of ex.answer) expect(ex.tokens).toContain(t);
        } else {
          expect(checkTyped(ex, ex.answer), c.id).toBe(true);
          expect(checkTyped(ex, 'zzz-sbagliato'), c.id).toBe(false);
        }
      }
  });

  it('la difficoltà cresce: scelta, ricomposizione, scrittura', () => {
    const cards = buildCards(ALL, []);
    const ex = cards.find((c) => c.kind === 'ex' && tokenize(c.answer).length >= 3)!;
    expect(exerciseFor(ex, 1).type).toBe('build');
    expect(exerciseFor(ex, 4).type).toBe('type');
    const opt = cards.find((c) => c.id === 'o:ls:-a')!;
    expect(exerciseFor(opt, 0).type).toBe('choice');
    expect(exerciseFor(opt, 3).type).toBe('type');
  });

  it('accetta le risposte scritte in modo equivalente', () => {
    const cards = buildCards(ALL, []);
    const ssh = exerciseFor(cards.find((c) => c.id === 'f:porte:22')!, 3);
    expect(ssh.type).toBe('type');
    if (ssh.type === 'type') expect(checkTyped(ssh, '  ssh ')).toBe(true);
    const cidr = exerciseFor(cards.find((c) => c.id === 'r:cidr:/24')!, 3);
    if (cidr.type === 'type') expect(checkTyped(cidr, '24')).toBe(true);
  });

  it('ripetizione spaziata: giusto allontana, sbagliato riavvicina', () => {
    const srs: Srs = {};
    review(srs, 'a', true, 100);
    expect(srs.a).toEqual([1, 101]);
    review(srs, 'a', true, 101);
    expect(srs.a).toEqual([2, 104]);
    review(srs, 'a', true, 104);
    review(srs, 'a', true, 111);
    expect(srs.a[0]).toBe(4);
    review(srs, 'a', false, 130);
    expect(srs.a).toEqual([2, 133]);
    review(srs, 'a', true, 130, true);
    expect(srs.a).toEqual([2, 133]);
  });

  it('la sessione mescola carte in scadenza e nuove, senza doppioni', () => {
    const cards = buildCards(ALL, []);
    const srs: Srs = {};
    const first = buildSession(cards, srs, 100, 12, 6, seeded(1));
    expect(first.length).toBe(6);
    expect(first.every((i) => i.isNew)).toBe(true);
    for (const i of first) review(srs, i.card.id, true, 100);
    const next = buildSession(cards, srs, 101, 12, 6, seeded(2));
    expect(next.length).toBe(12);
    expect(new Set(next.map((i) => i.card.id)).size).toBe(12);
    expect(next.filter((i) => !i.isNew).length).toBe(6);
    const st = stats(cards, srs, 101);
    expect(st.seen).toBe(6);
    expect(st.due).toBe(6);
  });

  it('serie di giorni consecutivi', () => {
    let s = bumpStreak({ day: 0, count: 0, best: 0 }, 10);
    s = bumpStreak(s, 10);
    s = bumpStreak(s, 11);
    expect(s).toEqual({ day: 11, count: 2, best: 2 });
    s = bumpStreak(s, 14);
    expect(s).toEqual({ day: 14, count: 1, best: 2 });
  });
});

describe('ricomporre un comando: solo con ciò che il corso ha già mostrato', () => {
  // Per ogni capitolo di ogni campagna si simula chi ha appena finito quel capitolo e conosce
  // SOLO ciò che le missioni fino a lì hanno mostrato (nessun comando provato per conto suo).
  it('nelle verifiche di capitolo ogni pezzo è già stato spiegato', { timeout: 120000 }, () => {
    for (const camp of ['cyber', 'eh'] as const) {
      const done: string[] = [];
      for (const ch of chaptersOf(camp)) {
        done.push(...ch.missions.map((m) => m.id));
        const taught = taughtFlags(done);
        const cmds = unlockedCommands(done, []);
        for (let k = 1; k <= 12; k++)
          for (const item of buildChapterTest(ch.id, done, [], {}, 100, seeded(k))) {
            const c = item.card;
            if (!c) continue;
            if (c.kind === 'opt') expect(c.taught, `${ch.id} ${c.id}: opzione mai mostrata`).toBe(true);
            if (c.kind !== 'ex') continue;
            const where = `${ch.id} · ${c.answer}`;
            expect(usesTaughtFlags(c.answer, taught), `${where}: usa un'opzione mai mostrata`).toBe(true);
            for (const u of commandsInLine(c.answer)) if (u !== 'assign' && u !== 'script') expect(cmds.has(u), `${where}: ${u} mai spiegato`).toBe(true);
            expect(CONTEXTUAL_DESC.test(c.prompt.replace(/^Scrivi il comando: \*\*/, '')), `${where}: descrizione che dipende da un altro esempio`).toBe(false);
            const ex = exerciseFor(c, item.box, seeded(k));
            if (ex.type !== 'build') continue;
            const extra = [...ex.tokens];
            for (const t of ex.answer) extra.splice(extra.indexOf(t), 1);
            expect(extra.length, where).toBeLessThanOrEqual(1);
            // il pezzo di troppo è un comando che la persona conosce: lo scarta ragionando, non tirando a indovinare
            for (const x of extra) {
              expect(x.startsWith('-'), `${where}: pezzo di troppo ${x} è un'opzione`).toBe(false);
              expect(cmds.has(x), `${where}: pezzo di troppo ${x} mai spiegato`).toBe(true);
            }
            expect(ex.hint).toContain(`\`${ex.answer[0]}\``);
            expect(checkBuild(ex, ex.answer)).toBe(true);
            // al secondo tentativo l'esercizio diventa più facile: si sceglie il pezzo mancante
            expect(['choice', 'build']).toContain(exerciseFor(c, 0, seeded(k)).type);
          }
      }
    }
  });

  it('accetta un ordine diverso delle opzioni, non degli argomenti che contano', () => {
    const same = (a: string, b: string) => normalizeCommand(a) === normalizeCommand(b);
    expect(same('ls -a -l x', 'ls -l -a x')).toBe(true);
    expect(same('ls -la x', 'ls -l -a x')).toBe(true);
    expect(same('nmap -sV -p 22,80 h', 'nmap -p 22,80 -sV h')).toBe(true);
    expect(same('cut -d ":" -f 1 /etc/passwd', 'cut -f 1 -d ":" /etc/passwd')).toBe(true);
    expect(same('cat a b', 'cat b a')).toBe(true);
    expect(same('mkdir x y', 'mkdir y x')).toBe(true);
    expect(same('cp a b', 'cp b a')).toBe(false);
    expect(same('mv a b', 'mv b a')).toBe(false);
    expect(same('find . -name x -type f', 'find . -type f -name x')).toBe(false);
    expect(same('head -n 3 f', 'head -n f 3')).toBe(false);
    expect(same('grep a f | wc -l', 'wc -l | grep a f')).toBe(false);
  });

  anchor();
});

function anchor() {
  it('chi segue solo l\'ethical hacking sblocca i comandi dalle sue missioni', () => {
    const h1 = chaptersOf('eh').slice(0, 2).flatMap((c) => c.missions.map((m) => m.id));
    const cmds = unlockedCommands(h1, []);
    expect(cmds.has('ls')).toBe(true);
    expect(cmds.has('cat')).toBe(true);
  });
}
