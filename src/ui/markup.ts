import { portraitSvg } from './portraits';
// Trasforma il mini-markdown delle lezioni in HTML (vedi game/types.ts).

const SPEAKERS: Record<string, { name: string; cls: string }> = {
  nyx: { name: 'Nyx', cls: 'nyx' },
  rook: { name: 'Rook', cls: 'rook' },
  mama: { name: 'Mama', cls: 'mama' },
  luca: { name: 'Luca', cls: 'luca' },
  vex: { name: 'Vex', cls: 'vex' },
  juno: { name: 'Juno', cls: 'juno' },
  sato: { name: 'Avv. Sato', cls: 'sato' },
  teo: { name: 'Teo', cls: 'teo' },
  ilse: { name: 'Ilse', cls: 'ilse' },
};

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export function inline(s: string): string {
  const html = escapeHtml(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // *corsivo*: solo fuori dal codice e solo se gli asterischi sono attaccati alle parole
  return html
    .split(/(<code>.*?<\/code>)/)
    .map((part) => (part.startsWith('<code>') ? part : part.replace(/(^|[\s(])\*([^\s*](?:[^*\n]*[^\s*])?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')))
    .join('');
}

export function renderMarkup(src: string): string {
  const lines = src.split('\n');
  const html: string[] = [];
  let para: string[] = [];
  let list: string[] = [];

  const flushPara = () => {
    if (para.length) html.push(`<p>${inline(para.join(' '))}</p>`);
    para = [];
  };
  const flushList = () => {
    if (list.length) html.push(`<ul>${list.map((li) => `<li>${inline(li)}</li>`).join('')}</ul>`);
    list = [];
  };
  const flush = () => {
    flushPara();
    flushList();
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      flush();
      const code: string[] = [];
      while (++i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i]);
      // blocchi "terminale": le righe con $ sono comandi, le altre la risposta
      if (code.some((l) => l.startsWith('$ ')))
        html.push(`<pre class="code term">${code.map((l) => (l.startsWith('$ ') ? `<span class="cl-cmd"><i>$</i> ${escapeHtml(l.slice(2))}</span>` : `<span class="cl-out${/^\(nessuna risposta|^… \(altre/.test(l) ? ' cl-note' : ''}">${escapeHtml(l)}</span>`)).join('\n')}</pre>`);
      else html.push(`<pre class="code">${escapeHtml(code.join('\n'))}</pre>`);
      continue;
    }
    if (trimmed === '') {
      flush();
      continue;
    }
    const speaker = trimmed.match(/^@(\w+):\s*(.*)$/);
    if (speaker && SPEAKERS[speaker[1]]) {
      flush();
      const sp = SPEAKERS[speaker[1]];
      html.push(
        `<div class="speech ${sp.cls}">${portraitSvg(speaker[1])}<div class="speech-b"><span class="who">${sp.name}</span><span class="said">${inline(speaker[2])}</span></div></div>`,
      );
      continue;
    }
    if (trimmed.startsWith('!! ')) {
      flush();
      html.push(`<div class="callout warn"><span class="ico">⚠</span><div>${inline(trimmed.slice(3))}</div></div>`);
      continue;
    }
    if (trimmed.startsWith('~~ ') || trimmed.startsWith('~~[')) {
      flush();
      const lab = /^~~\[([^\]]+)\] /.exec(trimmed);
      const rest = lab ? trimmed.slice(lab[0].length) : trimmed.slice(3);
      html.push(`<div class="callout analog"><span class="ico">🔦</span><div><b class="analog-h">In parole povere${lab ? ` · ${escapeHtml(lab[1])}` : ''}</b> ${inline(rest)}</div></div>`);
      continue;
    }
    if (trimmed.startsWith('?! ')) {
      // "pensaci prima": una domanda, e la risposta che si apre solo dopo averci provato
      flush();
      const ans: string[] = [];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith('?= ')) ans.push(lines[++i].trim().slice(3));
      html.push(`<details class="think"><summary><span class="ico">🤔</span><span class="think-q">${inline(trimmed.slice(3))}</span><span class="think-tap">Pensaci, poi tocca per la risposta</span></summary><div class="think-a">${ans.map((a) => `<p>${inline(a)}</p>`).join('')}</div></details>`);
      continue;
    }
    if (trimmed.startsWith('?? ')) {
      flush();
      html.push(`<div class="callout tip"><span class="ico">◆</span><div>${inline(trimmed.slice(3))}</div></div>`);
      continue;
    }
    if (trimmed.startsWith('- ')) {
      flushPara();
      list.push(trimmed.slice(2));
      continue;
    }
    flushList();
    para.push(trimmed);
  }
  flush();
  return html.join('\n');
}
