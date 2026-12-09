import { describe, expect, it } from 'vitest';
import { buildWorld } from '../src/content/world';
import { posixToJs } from '../src/engine/posixre';

const text = (r: { lines: { text: string }[] }) => r.lines.map((l) => l.text).join('\n');
const LINES = ['root:x:0:0', 'mama:x:1000:1000', 'backup:x:0:0', 'web error 404', 'web ok 200', 'ERROR: disk', 'warning: low'];
const world = () => {
  const sh = buildWorld('edge');
  for (const l of LINES) sh.run(`echo '${l}' >> t.txt`);
  return sh;
};

describe('espressioni regolari POSIX', () => {
  it('traduzione BRE ed ERE', () => {
    expect(posixToJs('a\\|b', false)).toBe('a|b');
    expect(posixToJs('a|b', false)).toBe('a\\|b');
    expect(posixToJs('a|b', true)).toBe('a|b');
    expect(posixToJs('\\(x\\)\\{2\\}', false)).toBe('(x){2}');
    expect(posixToJs('(x){2}', false)).toBe('\\(x\\)\\{2\\}');
    expect(posixToJs('[[:digit:]]+', true)).toBe('[0-9]+');
    expect(posixToJs('*abc', false)).toBe('\\*abc');
    expect(posixToJs('a^b', false)).toBe('a\\^b');
  });
});

describe('grep come su Linux', () => {
  it('BRE: oppure, ancore, classi, ripetizioni', () => {
    const sh = world();
    expect(text(sh.run('grep "root\\|backup" t.txt'))).toBe('root:x:0:0\nbackup:x:0:0');
    expect(text(sh.run('grep ":0$" t.txt'))).toBe('root:x:0:0\nbackup:x:0:0');
    expect(text(sh.run('grep "^web" t.txt')).split('\n')).toHaveLength(2);
    expect(text(sh.run('grep "[0-9]\\{4\\}" t.txt'))).toBe('mama:x:1000:1000');
    expect(text(sh.run('grep -c . t.txt'))).toBe('7');
    expect(text(sh.run('grep "web (ok)" t.txt'))).toBe('');
  });
  it('-E, -F, -P, -x, -e ripetuto, -f', () => {
    const sh = world();
    expect(text(sh.run('grep -E "^(root|mama)" t.txt'))).toBe('root:x:0:0\nmama:x:1000:1000');
    expect(text(sh.run('grep -F "x:0" t.txt'))).toBe('root:x:0:0\nbackup:x:0:0');
    expect(text(sh.run("grep -P '\\d{4}' t.txt"))).toBe('mama:x:1000:1000');
    expect(text(sh.run("grep -x 'web ok 200' t.txt"))).toBe('web ok 200');
    expect(text(sh.run('grep -e root -e mama t.txt'))).toBe('root:x:0:0\nmama:x:1000:1000');
    sh.run('echo ERROR > pat.txt');
    sh.run('echo warning >> pat.txt');
    expect(text(sh.run('grep -f pat.txt t.txt'))).toBe('ERROR: disk\nwarning: low');
  });
  it('errori e aiuti come su Linux', () => {
    const sh = world();
    expect(text(sh.run("grep '[' t.txt"))).toContain('Unmatched [');
    expect(text(sh.run('grep -Z x t.txt'))).toContain("Try 'grep --help'");
    expect(text(sh.run('grep "Flags [S]" rete/cattura.txt'))).toContain('grep -F');
    expect(text(sh.run('grep "Flags \\[S\\]" rete/cattura.txt'))).toContain('Flags [S]');
  });
});

describe('awk e sed più completi', () => {
  it('awk: FS in BEGIN, OFS, intervalli, gsub, sub, match, -v ripetuto', () => {
    const sh = world();
    expect(text(sh.run('awk \'BEGIN{FS=":"} $3 == 0 {print $1}\' t.txt'))).toBe('root\nbackup');
    expect(text(sh.run("awk -F: -v OFS=';' 'NR==1 {print $1, $3}' t.txt"))).toBe('root;0');
    expect(text(sh.run("awk 'NR==2,NR==3' t.txt"))).toBe('mama:x:1000:1000\nbackup:x:0:0');
    expect(text(sh.run("awk '/^web/,/^ERROR/' t.txt")).split('\n')).toHaveLength(3);
    expect(text(sh.run('awk \'{gsub(/web/,"W")} /W/\' t.txt'))).toBe('W error 404\nW ok 200');
    expect(text(sh.run('awk \'NR==1 {sub(/:.*/, ""); print}\' t.txt'))).toBe('root');
    expect(text(sh.run("awk 'NR==2 && match($0, /[0-9]+/) {print RSTART, RLENGTH}' t.txt"))).toBe('8 4');
    expect(text(sh.run("awk -v a=1 -v b=2 'BEGIN{print a+b}'"))).toBe('3');
    expect(text(sh.run("awk '$0 ~ /[[:digit:]]{4}/' t.txt"))).toBe('mama:x:1000:1000');
  });
  it('sed: gruppi BRE e ERE, intervalli, errori', () => {
    const sh = world();
    expect(text(sh.run("sed -n 's/\\(web\\) \\(ok\\)/\\2 \\1/p' t.txt"))).toBe('ok web 200');
    expect(text(sh.run("sed -nE 's/(web) (ok)/[\\2]/p' t.txt"))).toBe('[ok] 200');
    expect(text(sh.run("sed -n '/^web/,/ERROR/p' t.txt")).split('\n')).toHaveLength(3);
    expect(text(sh.run("sed -n 's/[0-9]\\{4\\}/N/gp' t.txt"))).toBe('mama:x:N:N');
    expect(text(sh.run("sed 's/a/b' t.txt"))).toContain("unterminated `s' command");
  });
});
