import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { CHAPTERS } from '../src/content';
it('dump', () => {
  if (!process.env.DUMP) return;
  const want = process.env.DUMP.split(',');
  const out: string[] = [];
  for (const ch of CHAPTERS) {
    if (!want.includes(ch.id) && want[0] !== 'all') continue;
    out.push(`######## ${ch.id} ${ch.code} ${ch.title}`);
    for (const m of ch.missions) {
      out.push(`==== ${m.id} ${m.title}`);
      m.steps.forEach((s, i) => {
        if (s.kind === "lesson") { if (process.env.LESSONS) out.push(`-- [${i}] LESSON ${s.title}\n${s.body}`); }
        else if (s.kind === 'task') out.push(`-- [${i}] TASK «${s.title}»\n${s.body}\nOBJ: ${s.objective}\nSOLVE: ${(s.solve ?? []).join(' ; ')}\nSUCCESS: ${s.success}`);
      });
    }
  }
  writeFileSync(process.env.OUT!, out.join('\n'));
});
