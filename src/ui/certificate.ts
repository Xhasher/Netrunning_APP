// Schermate: attestato di completamento (con verifica dei codici) e statistiche sul dispositivo.

import { CAMPAIGNS, CAMPAIGN_IDS, findMission } from '../content';
import { CERT_OF } from '../content/objectives';
import type { CampaignId } from '../game/types';
import type { SaveData } from '../game/state';
import { today } from '../game/cards';
import { CERT_NAME, certDate, certProgress, certText, certTitle, cleanHandle, decodeCert, encodeCert, type CertData } from '../game/certificate';
import { anonymousExport, clearStats, hardQuestions, loadStats, setStatsOn, stuckSteps, totals } from '../game/stats';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export interface CertHost {
  save: SaveData;
  persist(): void;
  /** apre la scheda di un capitolo sulla mappa */
  chapter(id: string): void;
  /** apre una missione */
  mission(id: string): void;
}

function simPassed(save: SaveData, c: CampaignId): boolean {
  const kind = CERT_OF[c];
  return save.exams.some((e) => e.kind === kind && e.passed && !e.mini);
}

/** Dati dell'attestato: se è già stato rilasciato restano quelli del primo rilascio. */
export function issuedCert(save: SaveData, c: CampaignId): CertData | null {
  const p = certProgress(c, save.completed, save.chTests ?? {});
  if (!p.ready) return null;
  const sim = simPassed(save, c);
  let rec = save.certs?.[c];
  if (!rec) {
    rec = { day: today(), avg: p.avg, sim };
    save.certs = { ...(save.certs ?? {}), [c]: rec };
  } else if (sim && !rec.sim) rec.sim = true; // la simulazione superata dopo si aggiunge
  return { handle: cleanHandle(save.handle ?? 'runner'), campaign: c, day: rec.day, avg: rec.avg, chapters: p.total, sim: rec.sim };
}

function certCard(d: CertData, code: string): string {
  const cert = CERT_NAME[d.campaign];
  return `<article class="cert-sheet" aria-label="Attestato">
    <div class="cs-kicker">NIGHT CITY NETRUNNING</div>
    <h2 class="cs-title">Attestato di completamento</h2>
    <p class="cs-pre">Si attesta che</p>
    <p class="cs-name">${esc(d.handle)}</p>
    <p class="cs-pre">ha completato il</p>
    <p class="cs-course">${esc(certTitle(d.campaign))}</p>
    <ul class="cs-facts">
      <li><b>${d.chapters}</b><span>capitoli chiusi con la verifica</span></li>
      <li><b>${d.avg}%</b><span>media delle verifiche</span></li>
      <li><b>${d.sim ? '✔' : '—'}</b><span>simulazione ${cert}</span></li>
    </ul>
    <p class="cs-date">Rilasciato il ${esc(certDate(d.day))}</p>
    <p class="cs-code"><span>Codice di verifica</span><code>${esc(code)}</code></p>
    <p class="cs-note">Contenuti allineati agli obiettivi d'esame, non affiliati né approvati dagli enti di certificazione. Questo attestato riguarda il corso, non sostituisce una certificazione.</p>
  </article>`;
}

export function renderCertificate(box: HTMLElement, host: CertHost): void {
  const { save } = host;
  const camps: CampaignId[] = CAMPAIGN_IDS;
  // prima gli attestati rilasciati, poi il percorso in corso
  const issued = camps
    .map((c) => [c, issuedCert(save, c)] as const)
    .sort(([a, da], [b, db]) => Number(!!db) - Number(!!da) || Number(b === save.campaign) - Number(a === save.campaign));
  if (issued.some(([, d]) => d)) host.persist();
  box.innerHTML = `
    ${issued
      .map(([c, d]) => {
        if (d) {
          const code = encodeCert(d);
          return `<section class="cert-block">
            ${certCard(d, code)}
            <div class="step-actions cert-actions">
              <button class="ghost" data-c="copy" data-code="${esc(code)}" data-camp="${c}">Copia testo</button>
              ${typeof navigator !== 'undefined' && 'share' in navigator ? `<button class="ghost" data-c="share" data-camp="${c}">Condividi</button>` : ''}
              <button class="ghost" data-c="print">Stampa</button>
            </div>
            <p class="small cert-msg" aria-live="polite"></p>
          </section>`;
        }
        const p = certProgress(c, save.completed, save.chTests ?? {});
        const pct = Math.round((p.cleared / p.total) * 100);
        return `<section class="cert-block cert-todo">
          <h2 class="coach-h">${esc(certTitle(c))}</h2>
          <div class="cert-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${p.total}" aria-valuenow="${p.cleared}" aria-label="Capitoli chiusi"><span style="width:${pct}%"></span></div>
          <p class="small">${p.cleared} capitoli chiusi su ${p.total}. L'attestato arriva quando ogni capitolo ha le missioni finite e la verifica superata.</p>
          ${p.missing.length && p.cleared > 0 ? `<p class="small">Mancano:</p><ul class="cert-miss">${p.missing
            .slice(0, 6)
            .map((m) => `<li><button class="linkbtn" data-ch="${m.id}">${esc(m.code)} · ${esc(m.title)}</button> <span class="small">(${m.why === 'missioni' ? 'missioni da finire' : 'verifica da superare'})</span></li>`)
            .join('')}${p.missing.length > 6 ? `<li class="small">e altri ${p.missing.length - 6}</li>` : ''}</ul>` : ''}
        </section>`;
      })
      .join('')}
    <section class="cert-verify">
      <h2 class="coach-h">Verifica un codice</h2>
      <p class="small">Incolla il codice scritto sull'attestato. L'app ricostruisce i dati e controlla che corrispondano.</p>
      <label class="sr-only" for="cert-in">Codice di verifica</label>
      <input id="cert-in" class="cert-in" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="NC-XXXX-XXXX-…">
      <div class="step-actions"><button class="next" data-c="verify">Verifica</button></div>
      <div class="cert-out" aria-live="polite"></div>
      <details class="mem-how"><summary>Quanto è affidabile il codice?</summary>
        <p>Il codice contiene nome, percorso, data e media, più un controllo calcolato su quei dati. Se qualcuno cambia anche una lettera, la verifica non passa.</p>
        <p>Non è una firma digitale: l'app funziona senza server, quindi chi conosce bene il formato potrebbe costruire un codice falso. Serve a mostrare un risultato, non a provarlo davanti a un datore di lavoro. Per quello esistono le certificazioni vere.</p>
      </details>
    </section>`;

  box.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const ch = t.closest<HTMLElement>('[data-ch]')?.dataset.ch;
    if (ch) return host.chapter(ch);
    const b = t.closest<HTMLElement>('[data-c]');
    if (!b) return;
    const act = b.dataset.c;
    if (act === 'print') return window.print();
    if (act === 'verify') {
      const out = box.querySelector<HTMLElement>('.cert-out')!;
      const raw = box.querySelector<HTMLInputElement>('.cert-in')!.value;
      if (!raw.trim()) {
        out.innerHTML = '<div class="feedback wrong"><p>Scrivi o incolla un codice.</p></div>';
        return;
      }
      const d = decodeCert(raw);
      out.innerHTML = d
        ? `<div class="success"><p><b>Codice valido.</b> ${esc(d.handle)} ha completato il ${esc(certTitle(d.campaign))} il ${esc(certDate(d.day))}: ${d.chapters} capitoli, media delle verifiche ${d.avg}%${d.sim ? ', simulazione d\'esame superata' : ''}.</p></div>`
        : '<div class="feedback wrong"><p><b>Codice non valido.</b> Controlla di averlo copiato tutto, senza lettere cambiate. Se è giusto, l\'attestato è stato modificato.</p></div>';
      return;
    }
    const c = b.dataset.camp as CampaignId | undefined;
    const d = c ? issuedCert(save, c) : null;
    if (!d) return;
    const text = certText(d, encodeCert(d));
    const msg = b.closest('.cert-block')?.querySelector<HTMLElement>('.cert-msg');
    if (act === 'share') {
      navigator.share?.({ title: `Attestato · ${CAMPAIGNS[d.campaign].name}`, text }).catch(() => {});
      return;
    }
    if (act === 'copy') {
      const p = navigator.clipboard?.writeText(text);
      if (p) p.then(() => msg && (msg.textContent = 'Testo copiato negli appunti.'), () => msg && (msg.textContent = 'Copia non riuscita.'));
      else if (msg) msg.textContent = 'Copia non disponibile su questo dispositivo.';
    }
  });
  box.querySelector<HTMLInputElement>('.cert-in')!.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') box.querySelector<HTMLButtonElement>('[data-c="verify"]')!.click();
  });
}

function stepLabel(mission: string, step: number): { title: string; where: string } {
  const f = findMission(mission);
  if (!f) return { title: `${mission}, passo ${step + 1}`, where: '' };
  const st = f.mission.steps[step];
  const t = st && 'title' in st ? String(st.title) : `passo ${step + 1}`;
  return { title: t.replace(/<[^>]+>/g, ''), where: `${f.chapter.code} · ${f.mission.title}` };
}

export function renderStats(box: HTMLElement, host: CertHost): void {
  const draw = () => {
    const st = loadStats();
    const tot = totals(st);
    const stuck = stuckSteps(st);
    const hard = hardQuestions(st);
    box.innerHTML = `
      <div class="prose">
        <p>Le statistiche mostrano dove ti blocchi e quali domande sbagli più spesso, così sai cosa ripassare.</p>
        <p><b>Restano solo su questo dispositivo.</b> Non entrano nel backup né nella sincronizzazione, non contengono il tuo nome né i comandi che scrivi. Spegnendole si cancellano.</p>
      </div>
      <label class="toggle"><input type="checkbox" data-s="on" ${st.on ? 'checked' : ''}> <span>Raccogli le statistiche di studio</span></label>
      ${
        !st.on
          ? '<p class="small">Spente. Accendile per iniziare a raccogliere dati dalle prossime missioni, verifiche ed esami.</p>'
          : `
      <ul class="stat-tot">
        <li><b>${tot.steps}</b><span>esercizi superati</span></li>
        <li><b>${tot.errors}</b><span>tentativi sbagliati</span></li>
        <li><b>${tot.hints}</b><span>suggerimenti</span></li>
        <li><b>${tot.answers ? Math.round(((tot.answers - tot.wrong) / tot.answers) * 100) : 0}%</b><span>risposte giuste su ${tot.answers}</span></li>
      </ul>
      <h2 class="coach-h">Dove ti blocchi</h2>
      ${
        stuck.length
          ? `<ol class="stat-list">${stuck
              .map((x) => {
                const l = stepLabel(x.mission, x.step);
                return `<li><button class="linkbtn" data-m="${esc(x.mission)}">${esc(l.title)}</button><small>${esc(l.where)} · ${x.err} ${x.err === 1 ? 'errore' : 'errori'}${x.hints ? ` · ${x.hints} ${x.hints === 1 ? 'suggerimento' : 'suggerimenti'}` : ''}${x.done ? '' : ' · non ancora superato'}</small></li>`;
              })
              .join('')}</ol>`
          : '<p class="small">Ancora nessun punto difficile: servono almeno due errori sullo stesso esercizio.</p>'
      }
      <h2 class="coach-h">Domande che sbagli più spesso</h2>
      ${
        hard.length
          ? `<ol class="stat-list">${hard.map((q) => `<li><span>${esc(q.q)}</span><small>${esc(q.where)} · sbagliata ${q.wrong} ${q.wrong === 1 ? 'volta' : 'volte'} su ${q.seen}</small></li>`).join('')}</ol>`
          : '<p class="small">Nessuna domanda sbagliata finora.</p>'
      }
      <details class="mem-how"><summary>Condividere i dati con chi tiene un corso</summary>
        <p>Se segui un corso, puoi copiare un riepilogo anonimo e mandarlo tu a chi lo tiene. Contiene solo conteggi di errori per esercizio e per domanda. L'app non lo invia da sola.</p>
        <div class="step-actions"><button class="ghost" data-s="export">Copia riepilogo anonimo</button></div>
      </details>
      <div class="step-actions"><button class="ghost" data-s="clear">Azzera le statistiche</button></div>
      <p class="small stat-msg" aria-live="polite"></p>
      <p class="small">Raccolte dal ${st.since ? new Date(st.since * 86400000).toLocaleDateString('it-IT', { timeZone: 'UTC' }) : '—'}.</p>`
      }`;
  };
  draw();
  box.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.s !== 'on') return;
    if (!t.checked && !confirm('Spegnere le statistiche? I dati raccolti verranno cancellati.')) {
      t.checked = true;
      return;
    }
    setStatsOn(t.checked, today());
    draw();
  });
  box.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const m = t.closest<HTMLElement>('[data-m]')?.dataset.m;
    if (m) return host.mission(m);
    const a = t.closest<HTMLElement>('[data-s]')?.dataset.s;
    if (a === 'clear') {
      if (!confirm('Azzerare le statistiche raccolte finora?')) return;
      clearStats(today());
      draw();
    } else if (a === 'export') {
      const msg = box.querySelector<HTMLElement>('.stat-msg');
      const p = navigator.clipboard?.writeText(anonymousExport(loadStats()));
      if (p) p.then(() => msg && (msg.textContent = 'Riepilogo copiato negli appunti.'), () => msg && (msg.textContent = 'Copia non riuscita.'));
    }
  });
}
