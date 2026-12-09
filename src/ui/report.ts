// Finestra "Segnala un errore": motivo, nota facoltativa, salvataggio sul dispositivo.

import { REASON_LABEL, type Report, type ReportReason } from '../game/reports';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

let sink: ((r: Report) => void) | null = null;
/** L'app dice dove salvare le segnalazioni. */
export function setReportSink(fn: (r: Report) => void): void {
  sink = fn;
}

/** Pulsante da mettere sotto una domanda. */
export function reportBtn(where: string, question: string): string {
  return `<button class="ghost rep-btn" data-rep-where="${esc(where)}" data-rep-q="${esc(question.split('\n')[0].replace(/[`*]/g, '').slice(0, 300))}">⚑ Segnala un errore</button>`;
}

/** Collega i pulsanti dentro `root` (si può chiamare più volte: il listener è unico per elemento). */
export function bindReports(root: HTMLElement): void {
  if (root.dataset.repBound) return;
  root.dataset.repBound = '1';
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-rep-q]');
    if (!b) return;
    e.stopPropagation();
    openReport(b.dataset.repWhere ?? '', b.dataset.repQ ?? '');
  });
}

export function openReport(where: string, question: string): void {
  document.querySelector('.report-sheet')?.remove();
  const ov = document.createElement('div');
  ov.className = 'report-sheet';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'Segnala un errore');
  ov.innerHTML = `
    <div class="rep-card">
      <h3>⚑ Segnala un errore</h3>
      <p class="small rep-q">${esc(question)}</p>
      <fieldset class="rep-reasons"><legend>Cosa non va?</legend>
        ${(Object.keys(REASON_LABEL) as ReportReason[]).map((k, i) => `<label class="toggle"><input type="radio" name="rep" value="${k}" ${i === 0 ? 'checked' : ''}/><span>${REASON_LABEL[k]}</span></label>`).join('')}
      </fieldset>
      <textarea class="rep-note" rows="3" maxlength="500" placeholder="Nota facoltativa: cosa ti aspettavi, quale risposta ti sembra giusta…"></textarea>
      <p class="small">La segnalazione resta sul dispositivo. Le trovi in Opzioni → Segnalazioni, da dove puoi copiarle o condividerle con chi cura il corso.</p>
      <div class="step-actions"><button class="ghost" data-r="no">Annulla</button><button class="next" data-r="ok">Salva ▸</button></div>
    </div>`;
  const close = () => ov.remove();
  ov.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t === ov) return close();
    const r = t.closest<HTMLElement>('[data-r]')?.dataset.r;
    if (r === 'no') close();
    if (r === 'ok') {
      const reason = (ov.querySelector<HTMLInputElement>('input[name=rep]:checked')?.value ?? 'altro') as ReportReason;
      const note = ov.querySelector<HTMLTextAreaElement>('.rep-note')!.value.trim();
      sink?.({ where, q: question, reason, note, ver: __APP_VERSION__, date: new Date().toISOString().slice(0, 10) });
      ov.querySelector('.rep-card')!.innerHTML = '<h3>Grazie</h3><p>Segnalazione salvata. Ogni errore corretto finisce nel registro delle correzioni.</p><div class="step-actions"><button class="next" data-r="no">Chiudi</button></div>';
    }
  });
  ov.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
  document.body.appendChild(ov);
  ov.querySelector<HTMLInputElement>('input[name=rep]')?.focus();
}
