import {roce} from './naipes.js';

// Pedo al plantarse: zumbido grave que tiembla y se desinfla; cada vez sale algo distinto
export function pedo(ctx, salida, t, dura = .8) {
  const hz = 85 + Math.random() * 45;
  const osc = ctx.createOscillator(), filtro = ctx.createBiquadFilter(), vol = ctx.createGain();
  osc.type = 'sawtooth';
  filtro.type = 'lowpass';
  filtro.Q.value = 5;
  filtro.frequency.setValueAtTime(900, t);
  filtro.frequency.linearRampToValueAtTime(380, t + dura);
  vol.gain.setValueAtTime(0, t);
  for (let s = 0; s < dura; s += .028) {   // el temblor: tono y volumen a saltos
    const p = s / dura;
    osc.frequency.linearRampToValueAtTime(hz * (1.15 - .5 * p) * (.85 + Math.random() * .3), t + s + .02);
    vol.gain.linearRampToValueAtTime((.45 - .25 * p) * (.35 + Math.random() * .65), t + s + .014);
  }
  vol.gain.linearRampToValueAtTime(0, t + dura + .03);
  osc.connect(filtro).connect(vol).connect(salida);
  osc.start(t);
  osc.stop(t + dura + .05);
  roce(ctx, salida, t, dura, 500, 220, .25);   // un poco de aire
}
