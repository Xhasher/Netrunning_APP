// Suoni discreti, sintetizzati al momento (nessun file audio). Spenti di serie.

export type Sfx = 'ok' | 'err' | 'step' | 'done' | 'alert' | 'tick';

let on = false;
let ctx: AudioContext | null = null;

export function setSound(enabled: boolean): void {
  on = enabled;
}

export const soundOn = () => on;

/** sequenze di note: [frequenza Hz, durata s, forma] */
const NOTES: Record<Sfx, [number, number, OscillatorType][]> = {
  tick: [[1200, 0.03, 'square']],
  ok: [[660, 0.07, 'triangle'], [990, 0.1, 'triangle']],
  step: [[520, 0.06, 'triangle'], [780, 0.06, 'triangle'], [1040, 0.12, 'triangle']],
  done: [[523, 0.09, 'triangle'], [659, 0.09, 'triangle'], [784, 0.09, 'triangle'], [1046, 0.2, 'triangle']],
  err: [[220, 0.09, 'sawtooth'], [180, 0.14, 'sawtooth']],
  alert: [[880, 0.08, 'square'], [660, 0.08, 'square'], [880, 0.08, 'square']],
};

export function play(kind: Sfx): void {
  if (!on) return;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    let t = ctx.currentTime + 0.01;
    for (const [f, d, type] of NOTES[kind]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = f;
      // volume basso, attacco e coda morbidi per non disturbare
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(type === 'triangle' ? 0.09 : 0.035, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + d + 0.02);
      t += d * 0.9;
    }
  } catch {
    /* audio non disponibile: si gioca in silenzio */
  }
}
