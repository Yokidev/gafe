import {CELEBRACION} from '../ritmo.js';
import {roce} from './naipes.js';

// Fanfarria de las siete cartas, al compás de CELEBRACION: redoble, un golpe por carta y apoteosis
export function fanfarria(ctx, salida, t) {
  const comp = ctx.createDynamicsCompressor(), volumen = ctx.createGain();
  volumen.gain.value = .8;   // para que la explosión no sature
  comp.connect(volumen).connect(salida);
  const nota = (hz, s, dura, fuerza, tipo = 'sawtooth') => {
    const osc = ctx.createOscillator(), filtro = ctx.createBiquadFilter(), vol = ctx.createGain();
    osc.type = tipo;
    osc.frequency.value = hz;
    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(700, s);
    filtro.frequency.linearRampToValueAtTime(3200, s + .07);
    filtro.frequency.linearRampToValueAtTime(1500, s + dura);
    vol.gain.setValueAtTime(0, s);
    vol.gain.linearRampToValueAtTime(fuerza, s + .03);
    vol.gain.setValueAtTime(fuerza, s + dura * .7);
    vol.gain.linearRampToValueAtTime(0, s + dura);
    osc.connect(filtro).connect(vol).connect(comp);
    osc.start(s);
    osc.stop(s + dura);
  };
  const bombo = (s, fuerza) => {
    const osc = ctx.createOscillator(), vol = ctx.createGain();
    osc.frequency.setValueAtTime(150, s);
    osc.frequency.exponentialRampToValueAtTime(38, s + .35);
    vol.gain.setValueAtTime(fuerza, s);
    vol.gain.exponentialRampToValueAtTime(.001, s + .5);
    osc.connect(vol).connect(comp);
    osc.start(s);
    osc.stop(s + .5);
  };
  const boom = CELEBRACION.explosion / 1000;
  for (let s = 0; s < boom - .04; s += .055) roce(ctx, comp, t + s, .05, 1100, 500, .08 + .4 * s / boom);
  [262, 294, 330, 349, 392, 440, 494].forEach((hz, i) => {
    const s = t + (CELEBRACION.primeraCarta + i * CELEBRACION.entreCartas + CELEBRACION.vuelo) / 1000;
    bombo(s, .6);
    nota(hz, s, .3, .16);
    nota(hz * 2, s, .3, .06, 'square');
  });
  bombo(t + boom, 1);
  roce(ctx, comp, t + boom, 2.2, 5000, 2500, .7);
  [[0, .17, 262, 330, 392], [.2, .17, 262, 330, 392], [.4, .17, 262, 330, 392], [.62, .4, 349, 440, 523], [1.06, .4, 392, 494, 587], [1.52, 2.4, 131, 262, 330, 392, 523, 659, 784]]
    .forEach(([s, dura, ...acorde]) => { acorde.forEach(hz => nota(hz, t + boom + s, dura, .13)); bombo(t + boom + s, .5); });
}
