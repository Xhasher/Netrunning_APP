// Il terminale a schermo: output, riga di input, cronologia, TAB e tasti rapidi.

import { psCompletions, psPrompt } from '../engine/pwsh';
import type { Shell } from '../engine/shell';
import type { Line, ShellEvent } from '../engine/types';

const QUICK_KEYS: { label: string; insert?: string; action?: 'tab' | 'up' | 'down' | 'enter'; wide?: boolean }[] = [
  { label: 'TAB', action: 'tab', wide: true },
  { label: '↑', action: 'up' },
  { label: '↓', action: 'down' },
  { label: '/', insert: '/' },
  { label: '-', insert: '-' },
  { label: '.', insert: '.' },
  { label: '~', insert: '~' },
  { label: '|', insert: '|' },
  { label: '"', insert: '"' },
  { label: '{', insert: '{' },
  { label: '}', insert: '}' },
  { label: '⏎', action: 'enter', wide: true },
];

/** Tasti in più della "tastiera da programmatore" (negozio). */
const EXTRA_KEYS: { label: string; insert?: string; action?: 'ctrlc' }[] = [
  { label: '>', insert: '>' },
  { label: '<', insert: '<' },
  { label: '*', insert: '*' },
  { label: '$', insert: '$' },
  { label: '&', insert: '&' },
  { label: ';', insert: ';' },
  { label: "'", insert: "'" },
  { label: '=', insert: '=' },
  { label: '_', insert: '_' },
  { label: '^C', action: 'ctrlc' },
];

export type PromptStyle = 'classico' | 'minimale' | 'orario' | 'due-righe';

/** Aspetto del terminale scelto nel negozio: vale per tutti i terminali aperti dopo. */
export const termLook: { prompt: PromptStyle; extraKeys: boolean } = { prompt: 'classico', extraKeys: false };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class TerminalView {
  readonly el: HTMLElement;
  private out: HTMLElement;
  private inputLine: HTMLElement;
  private promptEl: HTMLElement;
  private input: HTMLInputElement;
  private histIdx = -1;
  private draft = '';
  private busy = false;

  constructor(
    readonly shell: Shell,
    private onEvents: (events: ShellEvent[]) => void,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'terminal';
    this.el.innerHTML = `
      <div class="term-scroll" role="log" aria-live="polite">
        <div class="term-out"></div>
        <label class="term-line">
          <span class="prompt"></span>
          <input class="term-in" type="text" inputmode="text" autocomplete="off" autocorrect="off"
            autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="Comando" />
        </label>
      </div>
      <div class="quickkeys"></div>`;
    this.out = this.el.querySelector('.term-out')!;
    this.inputLine = this.el.querySelector('.term-line')!;
    this.promptEl = this.el.querySelector('.prompt')!;
    this.input = this.el.querySelector('.term-in')!;
    this.updatePrompt();

    this.buildKeys();

    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        void this.submit();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        this.tab();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.historyMove(-1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.historyMove(1);
      } else if (e.key === 'l' && e.ctrlKey) {
        e.preventDefault();
        this.out.innerHTML = '';
      } else if (e.key === 'c' && e.ctrlKey && this.input.selectionStart === this.input.selectionEnd) {
        // Ctrl+C senza selezione: annulla la riga, come in bash
        e.preventDefault();
        this.echo(this.input.value + '^C');
        this.input.value = '';
      }
    });

    this.el.querySelector('.term-scroll')!.addEventListener('click', () => {
      if (!window.getSelection()?.toString()) this.focus();
    });
  }

  /** Tasti rapidi sotto il terminale (con la tastiera da programmatore, due righe). */
  private buildKeys(): void {
    const qk = this.el.querySelector('.quickkeys')!;
    qk.replaceChildren();
    const add = (label: string, run: () => void, cls?: string) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      if (cls) b.classList.add(cls);
      // pointerdown + preventDefault: il campo non perde il focus e la tastiera resta aperta
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        run();
      });
      qk.appendChild(b);
    };
    for (const k of QUICK_KEYS)
      add(
        k.label,
        () => {
          if (k.insert) this.insertText(k.insert);
          else if (k.action === 'tab') this.tab();
          else if (k.action === 'up') this.historyMove(-1);
          else if (k.action === 'down') this.historyMove(1);
          else if (k.action === 'enter') void this.submit();
        },
        k.wide ? 'wide' : undefined,
      );
    qk.classList.toggle('two-rows', termLook.extraKeys);
    if (termLook.extraKeys)
      for (const k of EXTRA_KEYS)
        add(
          k.label,
          () => {
            if (k.insert) this.insertText(k.insert);
            else {
              this.echo(this.input.value + '^C');
              this.input.value = '';
            }
          },
          'extra',
        );
  }

  /** Riapplica l'aspetto scelto nel negozio (prompt e tasti) a un terminale già aperto. */
  refreshLook(): void {
    this.buildKeys();
    this.updatePrompt();
  }

  focus(): void {
    this.input.focus({ preventScroll: true });
  }

  updatePrompt(): void {
    const sh = this.shell;
    this.promptEl.innerHTML = '';
    const sign = sh.user === 'root' ? '#' : '$';
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const style = termLook.prompt;
    const parts: [string, string][] = sh.ps
      ? [[psPrompt(sh), 'p-path']]
      : style === 'minimale'
        ? [
            [sh.promptPath(), 'p-path'],
            [' ❯', 'p-sep'],
          ]
        : style === 'due-righe'
          ? [
              ['┌─(', 'p-sep'],
              [`${sh.user}@${sh.host}`, 'p-user'],
              [')-[', 'p-sep'],
              [sh.promptPath(), 'p-path'],
              [']\n└─', 'p-sep'],
              [sign, 'p-sep'],
            ]
          : [
              ...(style === 'orario' ? ([[`[${hhmm}] `, 'p-time']] as [string, string][]) : []),
              [`${sh.user}@${sh.host}`, 'p-user'],
              [':', 'p-sep'],
              [sh.promptPath(), 'p-path'],
              [sign, 'p-sep'],
            ];
    this.promptEl.classList.toggle('two', !sh.ps && style === 'due-righe');
    for (const [t, c] of parts) {
      const s = document.createElement('span');
      s.className = c;
      s.textContent = t;
      this.promptEl.appendChild(s);
    }
  }

  private scrollToEnd(): void {
    const sc = this.el.querySelector('.term-scroll')!;
    sc.scrollTop = sc.scrollHeight;
  }

  private addLine(text: string, cls = 'out'): HTMLElement {
    const div = document.createElement('div');
    div.className = `tl ${cls}`;
    div.textContent = text === '' ? ' ' : text;
    this.out.appendChild(div);
    return div;
  }

  /** Mostra la riga digitata, con il prompt, nell'output. */
  private echo(cmd: string): void {
    const div = document.createElement('div');
    div.className = 'tl cmd';
    div.appendChild(this.promptEl.cloneNode(true));
    div.appendChild(document.createTextNode(' ' + cmd));
    this.out.appendChild(div);
  }

  async print(lines: Line[]): Promise<void> {
    for (const l of lines) {
      if (l.delay) {
        this.scrollToEnd();
        await sleep(l.delay);
      }
      this.addLine(l.text, l.cls);
    }
    this.scrollToEnd();
  }

  /** Messaggio del gioco (non del finto Linux). */
  system(text: string, cls: 'ok' | 'err' | 'info' | 'banner' = 'info'): void {
    this.addLine(text, `sys ${cls}`);
    this.scrollToEnd();
  }

  clear(): void {
    this.out.innerHTML = '';
  }

  private insertText(t: string): void {
    const i = this.input;
    const start = i.selectionStart ?? i.value.length;
    const end = i.selectionEnd ?? i.value.length;
    i.value = i.value.slice(0, start) + t + i.value.slice(end);
    i.setSelectionRange(start + t.length, start + t.length);
    this.focus();
  }

  /** completamento di PowerShell: Tab ripetuto passa alla proposta successiva */
  private psCycle: { prefix: string; items: string[]; i: number; last: string } | null = null;

  private tab(): void {
    if (this.shell.ps) return this.psTab();
    const { line, options } = this.shell.complete(this.input.value);
    if (options.length > 1) {
      this.echo(this.input.value);
      this.addLine(options.join('   '), 'dim');
      this.scrollToEnd();
    }
    this.input.value = line;
    this.input.setSelectionRange(line.length, line.length);
    this.focus();
  }

  private psTab(): void {
    const cur = this.input.value;
    const c = this.psCycle;
    let line: string;
    if (c && cur === c.last) {
      c.i = (c.i + 1) % c.items.length;
      line = c.prefix + c.items[c.i];
      c.last = line;
    } else {
      const { prefix, items } = psCompletions(this.shell, cur);
      if (!items.length) {
        this.psCycle = null;
        return this.focus();
      }
      line = prefix + items[0];
      this.psCycle = { prefix, items, i: 0, last: line };
      if (items.length > 1) {
        this.echo(cur);
        this.addLine(items.slice(0, 30).join('   ') + (items.length > 30 ? '   …' : '') + '   (Tab di nuovo per la successiva)', 'dim');
        this.scrollToEnd();
      }
    }
    this.input.value = line;
    this.input.setSelectionRange(line.length, line.length);
    this.focus();
  }

  private historyMove(dir: -1 | 1): void {
    const h = this.shell.history;
    if (!h.length) return;
    if (this.histIdx === -1) {
      if (dir === 1) return;
      this.draft = this.input.value;
      this.histIdx = h.length - 1;
    } else {
      this.histIdx += dir;
    }
    if (this.histIdx >= h.length) {
      this.histIdx = -1;
      this.input.value = this.draft;
    } else {
      this.histIdx = Math.max(0, this.histIdx);
      this.input.value = h[this.histIdx];
    }
    const n = this.input.value.length;
    this.input.setSelectionRange(n, n);
    this.focus();
  }

  async submit(): Promise<void> {
    if (this.busy) return;
    const cmd = this.input.value;
    this.input.value = '';
    this.histIdx = -1;
    this.echo(cmd);
    this.busy = true;
    this.inputLine.classList.add('busy');
    try {
      const res = this.shell.run(cmd);
      if (res.clear) this.clear();
      await this.print(res.lines);
      this.updatePrompt();
      this.onEvents(res.events);
      const edit = res.events.find((e) => e.type === 'edit');
      if (edit && edit.type === 'edit') this.openEditor(edit.path, !!edit.root);
    } finally {
      this.busy = false;
      this.inputLine.classList.remove('busy');
      this.scrollToEnd();
    }
  }

  /** Editor di testo a tutto schermo (il "nano" del deck). */
  openEditor(path: string, asRoot = false): void {
    const node = this.shell.fs.get(path);
    const content = node && node.type === 'file' ? node.content : '';
    const name = path.startsWith(this.shell.home) ? '~' + path.slice(this.shell.home.length) : path;
    const ov = document.createElement('div');
    ov.className = 'editor';
    ov.innerHTML = `
      <div class="ed-bar">
        <span class="ed-title">GNU nano · <b></b></span>
        <span class="ed-state"></span>
      </div>
      <textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea>
      <div class="ed-actions">
        <button type="button" class="ghost" data-a="exit">Esci</button>
        <button type="button" class="next" data-a="save">Salva</button>
      </div>`;
    ov.querySelector('.ed-title b')!.textContent = name;
    const ta = ov.querySelector('textarea')!;
    const state = ov.querySelector<HTMLElement>('.ed-state')!;
    ta.value = content;
    let dirty = false;
    ta.addEventListener('input', () => {
      dirty = true;
      state.textContent = 'modificato';
    });
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const st = ta.selectionStart;
        ta.setRangeText('  ', st, ta.selectionEnd, 'end');
        dirty = true;
      } else if (e.ctrlKey && (e.key === 'o' || e.key === 's')) {
        e.preventDefault();
        save();
      } else if (e.ctrlKey && e.key === 'x') {
        e.preventDefault();
        close();
      }
    });
    const save = () => {
      let text = ta.value;
      if (text && !text.endsWith('\n')) text += '\n';
      const err = this.shell.writeText(path, text, false, asRoot);
      if (err) {
        state.textContent = `errore: ${err}`;
        state.classList.add('err');
        return;
      }
      dirty = false;
      state.textContent = 'salvato ✔';
      state.classList.remove('err');
      this.system(`[ nano: scritte ${text.split('\n').length - 1} righe in ${name} ]`, 'info');
      this.onEvents([{ type: 'saved', path }]);
    };
    const close = () => {
      if (dirty && !confirm('Ci sono modifiche non salvate. Uscire lo stesso?')) return;
      ov.remove();
      this.focus();
    };
    ov.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a;
      if (a === 'save') save();
      if (a === 'exit') close();
    });
    document.body.appendChild(ov);
    setTimeout(() => ta.focus(), 30);
  }

  /** Usato dai test automatici e dai pulsanti "prova questo comando". */
  async type(cmd: string): Promise<void> {
    this.input.value = cmd;
    await this.submit();
  }
}
