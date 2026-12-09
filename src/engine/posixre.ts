// Espressioni regolari POSIX (come le leggono grep, sed e awk) tradotte in RegExp di JavaScript.
//
// BRE (grep e sed senza -E): . * ^ $ [..] sono speciali; \| \( \) \{ \} \+ \? sono le
// versioni "attive" (estensioni GNU); | ( ) { } + ? da soli sono caratteri normali.
// ERE (grep -E, sed -E, awk): | ( ) { } + ? sono speciali senza barra.
// In entrambe: classi POSIX [[:digit:]] e simili, \< \> (inizio e fine parola), \w \s \b.

const CLASSES: Record<string, string> = {
  digit: '0-9',
  alpha: 'A-Za-z',
  alnum: 'A-Za-z0-9',
  upper: 'A-Z',
  lower: 'a-z',
  space: ' \\t\\n\\r\\f\\v',
  blank: ' \\t',
  punct: '!-\\/:-@\\[-`{-~',
  xdigit: '0-9A-Fa-f',
  word: 'A-Za-z0-9_',
};

/** Copia una classe tra parentesi quadre a partire da `i` (che punta a '['). Restituisce [js, nuovo indice]. */
function bracket(p: string, i: number): [string, number] {
  let j = i + 1;
  let out = '[';
  if (p[j] === '^') {
    out += '^';
    j++;
  }
  // un ']' subito dopo '[' o '[^' è un carattere normale
  if (p[j] === ']') {
    out += '\\]';
    j++;
  }
  while (j < p.length && p[j] !== ']') {
    if (p.startsWith('[:', j)) {
      const end = p.indexOf(':]', j + 2);
      const name = end > 0 ? p.slice(j + 2, end) : '';
      if (end > 0 && CLASSES[name] !== undefined) {
        out += CLASSES[name];
        j = end + 2;
        continue;
      }
    }
    // dentro le parentesi la barra è un carattere normale in POSIX
    if (p[j] === '\\') out += '\\\\';
    else if (p[j] === '[') out += '\\[';
    else out += p[j];
    j++;
  }
  if (j >= p.length) throw new Error('parentesi [ non chiusa');
  return [out + ']', j + 1];
}

/** Traduce un'espressione POSIX in sorgente di RegExp JavaScript. */
export function posixToJs(p: string, ere: boolean): string {
  let out = '';
  let i = 0;
  // inizio di un'espressione: dove un '*' è un carattere normale (in BRE)
  let atStart = true;
  while (i < p.length) {
    const ch = p[i];
    if (ch === '[') {
      const [b, j] = bracket(p, i);
      out += b;
      i = j;
      atStart = false;
      continue;
    }
    if (ch === '\\' && i + 1 < p.length) {
      const n = p[i + 1];
      i += 2;
      if (!ere && '|(){}+?'.includes(n)) {
        out += n;
        atStart = n === '(' || n === '|';
        continue;
      }
      if (n === '<' || n === '>') {
        out += n === '<' ? '\\b(?=\\w)' : '\\b(?<=\\w)';
        continue;
      }
      // \w \s \b, i riferimenti \1 e le sequenze come \. \* \/ passano così come sono
      // (anche \d, che GNU grep non conosce ma che molti scrivono pensando alle cifre)
      out += '\\' + n;
      atStart = false;
      continue;
    }
    if (ch === '*') {
      out += atStart ? '\\*' : '*';
      i++;
      continue;
    }
    if (ch === '^') {
      // in BRE '^' è un'ancora solo all'inizio; altrove è un carattere
      out += ere || atStart ? '^' : '\\^';
      i++;
      continue;
    }
    if (ch === '$') {
      const end = i === p.length - 1 || (!ere && p.startsWith('\\)', i + 1)) || (!ere && p.startsWith('\\|', i + 1)) || (ere && (p[i + 1] === ')' || p[i + 1] === '|'));
      out += ere || end ? '$' : '\\$';
      i++;
      atStart = false;
      continue;
    }
    if ('|(){}+?'.includes(ch)) {
      if (ere) {
        out += ch;
        atStart = ch === '(' || ch === '|';
      } else {
        out += '\\' + ch;
        atStart = false;
      }
      i++;
      continue;
    }
    if (ch === '/') {
      out += '\\/';
      i++;
      atStart = false;
      continue;
    }
    out += ch;
    i++;
    atStart = false;
  }
  return out;
}

/** RegExp pronta, o un messaggio d'errore come quelli di GNU. */
export function compilePosix(p: string, ere: boolean, flags = ''): RegExp | string {
  try {
    return new RegExp(posixToJs(p, ere), flags);
  } catch (e) {
    const m = String((e as Error).message ?? '');
    if (/parentesi \[/.test(m) || /Unterminated character class/.test(m)) return 'Unmatched [, [^, [:, [., or [=';
    if (/Unterminated group|Unmatched '\)'/i.test(m)) return ere ? 'Unmatched ( or \\(' : 'Unmatched \\( or \\)';
    if (/Nothing to repeat/i.test(m)) return 'Invalid preceding regular expression';
    return 'Invalid regular expression';
  }
}
