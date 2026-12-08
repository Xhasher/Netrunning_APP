// Bit, il drone assistente: un pulsante fluttuante nelle missioni che apre un fumetto
// con domande pronte, una casella per le domande libere e i collegamenti al Manuale.

import { answer, commandsReply, explainError, termsReply, whatToDo, type AssistCtx, type Reply } from '../game/assistant';
import { openManual } from './manual';
import { renderMarkup } from './markup';

const DRONE = `<svg viewBox="0 0 48 48" aria-hidden="true" class="bit-svg">
  <path d="M6 14h12M30 14h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  <path d="M12 14v4M36 14v4" stroke="currentColor" stroke-width="2"/>
  <rect x="9" y="18" width="30" height="20" rx="9" fill="#11121c" stroke="currentColor" stroke-width="2"/>
  <circle class="bit-eye" cx="19" cy="28" r="3.2" fill="currentColor"/>
  <circle class="bit-eye" cx="29" cy="28" r="3.2" fill="currentColor"/>
  <path d="M20 41l4 3 4-3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>
</svg>`;

export interface AssistantHost {
  ctx(): AssistCtx | null;
  /** ultimo errore del terminale nella missione: messaggio e riga */
  lastError(): { err: string; line: string } | null;
}

export class Assistant {
  readonly el: HTMLElement;
  private panel: HTMLElement;
  private body: HTMLElement;
  private bubble: HTMLElement;
  private bubbleTimer = 0;
  private fails = 0;

  constructor(private host: AssistantHost) {
    this.el = document.createElement('div');
    this.el.className = 'bit';
    this.el.innerHTML = `
      <div class="bit-bubble" hidden></div>
      <section class="bit-panel" hidden role="dialog" aria-label="Bit, l'assistente">
        <header class="bit-head">
          <span class="bit-ava">${DRONE}</span>
          <div><strong>BIT</strong><small>il drone che ti spiega le cose</small></div>
          <button class="iconbtn bit-close" aria-label="Chiudi">✕</button>
        </header>
        <div class="bit-body"></div>
        <div class="bit-chips">
          <button data-q="todo">Cosa devo fare?</button>
          <button data-q="cmds">Comandi della lezione</button>
          <button data-q="terms">Parole difficili</button>
          <button data-q="err">Cosa vuol dire l'errore?</button>
        </div>
        <form class="bit-ask">
          <input type="text" placeholder="Chiedi a Bit: ~, &&, permessi…" autocomplete="off" autocapitalize="off" spellcheck="false" />
          <button type="submit">Chiedi</button>
        </form>
      </section>
      <button class="bit-btn" aria-label="Chiedi aiuto a Bit">${DRONE}</button>`;
    this.panel = this.el.querySelector('.bit-panel')!;
    this.body = this.el.querySelector('.bit-body')!;
    this.bubble = this.el.querySelector('.bit-bubble')!;

    this.el.querySelector('.bit-btn')!.addEventListener('click', () => (this.panel.hidden ? this.open() : this.close()));
    this.el.querySelector('.bit-close')!.addEventListener('click', () => this.close());
    this.bubble.addEventListener('click', () => {
      const err = this.host.lastError();
      this.open(this.fails >= 2 && err ? explainError(err.err, err.line) : undefined);
    });
    this.el.querySelectorAll<HTMLButtonElement>('[data-q]').forEach((b) => b.addEventListener('click', () => this.chip(b.dataset.q!)));
    const form = this.el.querySelector<HTMLFormElement>('.bit-ask')!;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input')!;
      const q = input.value.trim();
      if (!q) return;
      const ctx = this.host.ctx();
      this.show(ctx ? answer(q, ctx) : { text: 'Apri una missione e chiedimi della lezione.', refs: [] }, q);
      input.value = '';
    });
  }

  private chip(kind: string): void {
    const ctx = this.host.ctx();
    if (!ctx) return;
    if (kind === 'todo') return this.show(whatToDo(ctx));
    if (kind === 'cmds') return this.show(commandsReply(ctx));
    if (kind === 'terms') return this.show(termsReply(ctx));
    const err = this.host.lastError();
    this.show(err ? explainError(err.err, err.line) : { text: 'Nessun errore finora in questa missione. Ottimo lavoro!', refs: [] });
  }

  open(reply?: Reply): void {
    this.hideBubble();
    this.panel.hidden = false;
    this.el.classList.add('open');
    if (reply) this.show(reply);
    else if (!this.body.childElementCount)
      this.show({ text: 'Ciao, sono **Bit**. Conosco la lezione che stai facendo: chiedimi un comando, una parola che non capisci o il significato di un errore. La soluzione però non te la dico: per quella c\'è il pulsante **Suggerimento**.', refs: [] });
  }

  close(): void {
    this.panel.hidden = true;
    this.el.classList.remove('open');
  }

  private show(r: Reply, question?: string): void {
    this.body.innerHTML = '';
    if (question) {
      const q = document.createElement('p');
      q.className = 'bit-q';
      q.textContent = question;
      this.body.appendChild(q);
    }
    const a = document.createElement('div');
    a.className = 'bit-a';
    a.innerHTML = renderMarkup(r.text);
    this.body.appendChild(a);
    if (r.refs.length) {
      const row = document.createElement('div');
      row.className = 'bit-refs';
      for (const ref of r.refs) {
        const b = document.createElement('button');
        b.textContent = `📖 ${ref}`;
        b.addEventListener('click', () => openManual(ref));
        row.appendChild(b);
      }
      this.body.appendChild(row);
    }
    this.body.scrollTop = 0;
  }

  private say(text: string, ms = 9000): void {
    if (!this.panel.hidden) return;
    this.bubble.textContent = text;
    this.bubble.hidden = false;
    this.el.classList.add('talking');
    clearTimeout(this.bubbleTimer);
    this.bubbleTimer = window.setTimeout(() => this.hideBubble(), ms);
  }

  private hideBubble(): void {
    this.bubble.hidden = true;
    this.el.classList.remove('talking');
    clearTimeout(this.bubbleTimer);
  }

  /** Dopo ogni comando nella missione: due errori di fila e Bit si fa avanti. */
  onCommand(err: string | null): void {
    if (!err) {
      this.fails = 0;
      return;
    }
    this.fails++;
    if (this.fails === 2) this.say('Due errori di fila: tocca qui e ti spiego cosa dice il terminale.');
  }

  /** Nuovo passo: azzera il conteggio degli errori e chiude il fumetto. */
  onStep(): void {
    this.fails = 0;
    this.hideBubble();
    if (!this.panel.hidden) this.close();
  }

  /** Il saluto della prima volta. */
  greet(): void {
    this.say('Ciao, sono Bit! Se qualcosa della lezione non ti è chiaro, tocca me.', 7000);
  }
}
