// Partita automatica nel browser: gioca tutte le missioni dall'interfaccia, come farebbe una
// persona (lezioni, quiz, comandi nel terminale, editor), su uno schermo da telefono.
// Segnala errori della pagina, passi che non si completano, missioni non registrate ed
// elementi che escono dallo schermo.
//
//   npm run playtest                 tutte le missioni
//   npm run playtest -- chWL,ch01-m3 solo alcuni capitoli o missioni
//
// Usa il copione scritto da tests/playplan.test.ts e la build in .playtest/dist.

const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '.playtest');
const DIST = path.join(ROOT, 'dist');
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'plan.json'), 'utf8'));
const only = process.argv[2] ? process.argv[2].split(',') : null;
const SAVE_KEY = 'nc-edgerunner-save-v1';
const serveDist = require('./serve-dist.cjs');

(async () => {
  const srv = await serveDist(DIST);
  const URL = srv.url;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  fs.mkdirSync(path.join(ROOT, 'shots'), { recursive: true });
  const problems = [];
  let where = '';
  const note = (m) => {
    problems.push(`[${where}] ${m}`);
    console.log(`  ! [${where}] ${m}`);
  };
  p.on('pageerror', (e) => note(`errore della pagina: ${e.message}`));
  p.on('console', (m) => m.type() === 'error' && note(`console: ${m.text()}`));
  p.on('dialog', (d) => d.accept());
  await p.goto(URL);

  const setSave = (s) => p.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, JSON.stringify(s)); }, [SAVE_KEY, s]);
  const overflow = () =>
    p.evaluate(() => {
      const w = window.innerWidth;
      const bad = [...document.querySelectorAll('body *')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.right > w + 2 && getComputedStyle(el).position !== 'fixed' && !el.closest('pre, .term, .terminal, table, .tab-scroll, .mapnav, .kbar, .keys, .editor');
      });
      return bad.slice(0, 3).map((e) => `${e.tagName}.${e.className}`.slice(0, 60));
    });
  const run = async (cmd) => {
    await p.fill('.term-in', cmd);
    await p.press('.term-in', 'Enter');
    await p.waitForFunction(() => !document.querySelector('.term-line.busy'), null, { timeout: 30000 }).catch(() => note(`comando bloccato: ${cmd}`));
    await p.waitForTimeout(50);
  };
  const lastOut = () => p.evaluate(() => [...document.querySelectorAll('.term-out > *')].slice(-6).map((e) => e.textContent).join(' | ').slice(-300)).catch(() => '');

  let played = 0;
  for (let mi = 0; mi < plan.length; mi++) {
    const m = plan[mi];
    if (only && !only.includes(m.id) && !only.includes(m.ch)) continue;
    played++;
    where = m.id;
    // tutto ciò che viene prima nella stessa campagna è fatto, verifiche di fine capitolo comprese
    const before = plan.slice(0, mi).filter((x) => x.campaign === m.campaign);
    const chTests = Object.fromEntries([...new Set(before.map((x) => x.ch))].filter((c) => c !== m.ch).map((c) => [c, { best: 100, day: 1, passed: true, tries: 1, prat: [10, 10] }]));
    await setSave({ handle: 'collaudo', xp: 100 * before.length, completed: before.map((x) => x.id), known: [], progress: {}, contentVer: 30, warmup: false, campaign: m.campaign, chTests, collSeen: [] });
    await p.goto(URL);
    await p.waitForTimeout(150);
    const cta = await p.$('button.cta');
    if (cta) { await cta.click(); await p.waitForTimeout(150); }
    const cont = await p.$('button.continue[data-mission]');
    if (!cont) { note('nessun pulsante "continua" sulla mappa'); continue; }
    const mid = await cont.getAttribute('data-mission');
    if (mid !== m.id) note(`la mappa propone ${mid} invece di ${m.id}`);
    await cont.click();
    await p.waitForTimeout(250);
    let ok = true;
    for (let si = 0; si < m.steps.length && ok; si++) {
      const st = m.steps[si];
      where = `${m.id} passo ${si + 1}/${m.steps.length} (${st.kind}${st.title ? ' · ' + st.title : ''})`;
      const num = await p.textContent('.step-num').catch(() => null);
      if (num !== `${si + 1}/${m.steps.length}`) { note(`contatore dei passi: "${num}"`); ok = false; break; }
      const ov = await overflow();
      if (ov.length) note(`esce dallo schermo: ${ov.join(', ')}`);
      if (st.kind === 'task') {
        for (const cmd of st.cmds) {
          if (cmd.startsWith('@nano ') || cmd.startsWith('@sudonano ')) {
            const root = cmd.startsWith('@sudonano ');
            const rest = cmd.slice(root ? 10 : 6);
            const file = rest.slice(0, rest.indexOf('|'));
            const content = rest.slice(rest.indexOf('|') + 1).replace(/\\n/g, '\n');
            await run(`${root ? 'sudo ' : ''}nano ${file}`);
            const ta = await p.waitForSelector('.editor textarea', { timeout: 3000 }).catch(() => null);
            if (!ta) { note(`l'editor non si apre per ${file}: ${await lastOut()}`); continue; }
            await ta.fill(content);
            await p.click('.editor [data-a="save"]');
            const state = await p.textContent('.editor .ed-state');
            if (!/salvato/.test(state)) note(`editor: stato "${state}"`);
            await p.click('.editor [data-a="exit"]');
            await p.waitForTimeout(60);
          } else await run(cmd);
        }
        await p.waitForTimeout(120);
        if (!(await p.$('.lesson [data-act="next"]'))) {
          note(`obiettivo non completato con: ${st.cmds.join(' ; ')} → ${await lastOut()}`);
          await p.screenshot({ path: path.join(ROOT, 'shots', `${m.id}-${si + 1}.png`) });
          ok = false;
          break;
        }
      } else if (st.kind === 'quiz') {
        const n = await p.$$eval('.lesson [data-opt]', (els) => els.length);
        if (!n) { note('quiz senza opzioni'); ok = false; break; }
        await p.click(`.lesson [data-opt="${st.correct}"]`);
        await p.waitForTimeout(60);
        if (!(await p.$('.lesson [data-act="next"]'))) { note('la risposta giusta non viene accettata'); ok = false; break; }
      }
      await p.click('.lesson [data-act="next"]');
      await p.waitForTimeout(100);
    }
    where = m.id;
    if (ok) {
      await p.waitForTimeout(250);
      const done = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).completed, SAVE_KEY);
      if (!done.includes(m.id)) { note('missione non registrata come completata'); await p.screenshot({ path: path.join(ROOT, 'shots', `${m.id}-fine.png`) }); }
      const ov = await overflow();
      if (ov.length) note(`la schermata finale esce dallo schermo: ${ov.join(', ')}`);
    }
    console.log(`${m.id} ${ok ? 'ok' : 'INTERROTTA'}`);
  }
  console.log(`\n${played} missioni giocate, ${problems.length} problemi`);
  fs.writeFileSync(path.join(ROOT, 'report.txt'), problems.join('\n') + '\n');
  await b.close();
  srv.close();
  process.exit(problems.length ? 1 : 0);
})();
