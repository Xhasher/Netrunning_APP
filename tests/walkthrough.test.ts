import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content';
import { buildWorld } from '../src/content/world';
import { evaluate } from '../src/game/logic';
import { DOCM_HASH } from '../src/content/chSOC-turno';
import { SOLUTIONS } from './solutions';
import { openWinConsole } from '../src/engine/pwsh';

describe('ogni missione è completabile', () => {
  for (const chapter of CHAPTERS) {
    for (const mission of chapter.missions) {
      it(`${mission.id} ${mission.title}`, () => {
        const sh = buildWorld('edge');
        // supporto IT: la missione si gioca sul PC Windows del cliente
        if (mission.pc) openWinConsole(sh, mission.pc, mission.console, true);
        const solutions = SOLUTIONS[mission.id];
        expect(solutions, `manca la soluzione per ${mission.id}`).toBeDefined();
        const tasks = mission.steps.filter((s) => s.kind === 'task');
        // i passi aggiunti dopo (since) portano con sé la loro soluzione
        expect(tasks.filter((t) => !t.since).length).toBe(solutions.length);
        let k = 0;
        const sol = tasks.map((t) => (t.since ? (t.solve ?? []) : solutions[k++]));

        tasks.forEach((step, i) => {
          let passed = false;
          for (const cmd of sol[i]) {
            // "@nano FILE|contenuto" simula l'editor: scrive il file ed emette l'evento "saved"
            let events;
            if (cmd.startsWith('@nano ') || cmd.startsWith('@sudonano ')) {
              const root = cmd.startsWith('@sudonano ');
              const rest = cmd.slice(root ? 10 : 6);
              const file = rest.slice(0, rest.indexOf('|'));
              const content = rest.slice(rest.indexOf('|') + 1);
              const path = sh.abs(file);
              expect(sh.writeText(path, content.replace(/\\n/g, '\n'), false, root)).toBeNull();
              events = [{ type: 'saved' as const, path }];
            } else {
              const res = sh.run(cmd === '@hash' ? `flag ${DOCM_HASH.slice(0, 8)}` : cmd);
              events = res.events;
              const errs = res.lines.filter((l) => l.cls === 'err').map((l) => l.text);
              expect(errs, `"${cmd}" ha prodotto errori inattesi`).toEqual(errs.filter((e) => /Permission denied|command not found|not in the sudoers|need to be root|Connection refused|Errore di sistema 1398|differenza di orario|The specified account already exists|is not digitally signed/.test(e) || ['cat /etc/shadow', 'cd /root', 'Whoami', 'sha256sum -c SHA256SUMS', 'find / -name passwd 2>/dev/null', 'nmap helix.corp', 'python3 py/rotto.py', 'curl -I http://portale.lab/pannello/', 'cd magazino && ls', 'nmap --scan-all-ports portale.lab', 'nslookup catasto.nc', 'Confirm-SecureBootUEFI'].includes(cmd)));
            }
            const out = evaluate(step, events, sh);
            expect(out, `"${cmd}" non dovrebbe dare risposta errata (${step.title})`).not.toBe('wrong-answer');
            if (out === 'pass') passed = true;
          }
          expect(passed, `passo "${step.title}" non superato con: ${sol[i].join(' ; ')}`).toBe(true);
        });
      });
    }
  }

  it('i quiz hanno una risposta corretta valida', () => {
    for (const ch of CHAPTERS)
      for (const m of ch.missions)
        for (const s of m.steps)
          if (s.kind === 'quiz') expect(s.correct).toBeLessThan(s.options.length);
  });

  it('gli id delle missioni sono unici', () => {
    const ids = CHAPTERS.flatMap((c) => c.missions.map((m) => m.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
