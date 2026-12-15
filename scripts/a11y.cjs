// Controllo automatico dell'accessibilità (axe-core, regole WCAG) sulle schermate principali,
// con le impostazioni normali e con quelle di accessibilità (alto contrasto, testo leggibile,
// niente animazioni). Esce con errore se trova violazioni.
//
//   npm run a11y
//
// Usa la build in .playtest/dist (npm run playtest:prepare la crea).

const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const serveDist = require('./serve-dist.cjs');

const DIST = path.join(__dirname, '..', '.playtest', 'dist');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const SAVE_KEY = 'nc-edgerunner-save-v1';
const DONE = ['ch01-m1', 'ch01-m2', 'ch01-m3', 'ch01-m4', 'ch01-m6', 'ch01-m7', 'ch01-m5', 'chF-m1', 'chF-m2', 'chF-m3', 'chF-m4', 'chF-m5'];
const PASSED = { best: 100, day: 1, passed: true, tries: 1, prat: [3, 3] };

(async () => {
  const srv = await serveDist(DIST);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(5000);
  const found = [];
  let mode = '';

  const audit = async (name) => {
    await p.waitForTimeout(250);
    await p.addScriptTag({ content: AXE });
    const r = await p.evaluate(async () => {
      // eslint-disable-next-line no-undef
      const res = await axe.run(document, { resultTypes: ['violations'] });
      return res.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, ex: v.nodes.slice(0, 2).map((x) => x.target.join(' ')) }));
    });
    console.log(`${mode} · ${name}: ${r.length ? r.map((v) => `${v.id}×${v.n}`).join(', ') : 'ok'}`);
    for (const v of r) found.push(`${mode} · ${name}: ${v.id} [${v.impact}] ×${v.n} (${v.ex.join(' | ')})`);
  };
  const home = async () => {
    await p.goto(srv.url);
    await p.waitForTimeout(300);
    await p.getByText('CONTINUA').first().click();
    await p.waitForTimeout(400);
  };
  const click = async (sel) => {
    await p.locator(sel).first().click();
    await p.waitForTimeout(250);
  };

  for (const a11y of [null, { contrast: true, readable: true, motion: true }]) {
    mode = a11y ? 'accessibilità attiva' : 'impostazioni normali';
    await p.goto(srv.url);
    await p.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem('nc-inc-speed', '0'); localStorage.setItem(k, JSON.stringify(s)); }, [
      SAVE_KEY,
      { handle: 'collaudo', xp: 900, completed: DONE, known: [], progress: {}, contentVer: 30, warmup: false, campaign: 'cyber', exams: [], chTests: { ch01: PASSED }, collSeen: [], ...(a11y ? { a11y } : {}) },
    ]);
    await p.reload();
    await p.waitForTimeout(500);
    await audit('titolo');
    await p.getByText('CONTINUA').first().click();
    await p.waitForTimeout(400);
    await audit('mappa');
    await click('[data-mission="chF-m1"]');
    await audit('lezione');
    await home();
    await click('[data-theory="ch01"]');
    await audit('Manuale del Runner');
    await home();
    await click('[data-chtest="chF"]');
    await audit('verifica di fine capitolo');
    await home();
    await click('[data-tab="pratica"]');
    await audit('sezione Pratica');
    await click('[data-act="games"]');
    await audit('giochi');
    await click('[data-g="labs"]');
    await click('[data-lab="siem:brute"]');
    await audit('laboratorio SIEM');
    await home();
    await click('[data-tab="pratica"]');
    await click('[data-act="games"]');
    await click('[data-g="labs"]');
    await click('[data-lab="net:dmz"]');
    await audit('laboratorio reti');
    await home();
    await click('[data-tab="pratica"]');
    await click('[data-act="games"]');
    await click('[data-g="incident"]');
    await click('[data-inc-id="mail"]');
    await audit('incidente in diretta');
    await home();
    await click('[data-tab="esami"]');
    await audit('esami');
    await home();
    await click('[data-tab="studio"]');
    await audit('sezione Studio');
    await click('[data-act="memory"]');
    await audit('memoria');
    await home();
    await click('[data-tab="profilo"]');
    await audit('sezione Profilo');
    await click('[data-act="shop"]');
    await audit('negozio');
    await home();
    await click('[data-tab="profilo"]');
    await click('[data-act="settings"]');
    await audit('impostazioni');
  }

  console.log(`\n${found.length ? found.length + ' violazioni' : 'nessuna violazione'}`);
  for (const f of found) console.log(' - ' + f);
  await b.close();
  srv.close();
  process.exit(found.length ? 1 : 0);
})().catch((e) => {
  console.error(e.message);
  process.exit(2);
});
