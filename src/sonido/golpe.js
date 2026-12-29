import {roce} from './naipes.js';
import {trompeta} from './trompeta.js';

export function bombo(ctx, salida, t, fuerza) {
  const osc = ctx.createOscillator(), vol = ctx.createGain();
  osc.frequency.setValueAtTime(150, t);
  osc.frequency.exponentialRampToValueAtTime(38, t + .35);
  vol.gain.setValueAtTime(fuerza, t);
  vol.gain.exponentialRampToValueAtTime(.001, t + .5);
  osc.connect(vol).connect(salida);
  osc.start(t);
  osc.stop(t + .5);
}

// Las dos cartas chocan, y la trompeta se ríe
export function sonarChoque(ctx, salida, t) {
  bombo(ctx, salida, t, .8);
  roce(ctx, salida, t, .09, 2600, 500, 1.4);
  trompeta(ctx, salida, t + .2);
}
