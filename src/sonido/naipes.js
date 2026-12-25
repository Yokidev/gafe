// Ruido filtrado: con el tono que sube suena a naipe deslizándose; corto y grave, a golpe en la mesa
export function roce(ctx, salida, t, dura, de, a, fuerza) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dura), ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(), vol = ctx.createGain();
  src.buffer = b;
  filtro.type = 'bandpass';
  filtro.frequency.setValueAtTime(de, t);
  filtro.frequency.exponentialRampToValueAtTime(a, t + dura);
  vol.gain.setValueAtTime(fuerza, t);
  vol.gain.exponentialRampToValueAtTime(.001, t + dura);
  src.connect(filtro).connect(vol).connect(salida);
  src.start(t);
}
export function sonarCarta(ctx, salida, t, especial) {
  roce(ctx, salida, t, .26, 900, 3800, .5);
  roce(ctx, salida, t + .29, .07, 700, 250, 1.6);
  if (especial) [659.3, 987.8, 1318.5].forEach((hz, i) => {
    const osc = ctx.createOscillator(), vol = ctx.createGain(), s = t + .36 + i * .08;
    osc.type = 'triangle';
    osc.frequency.value = hz;
    vol.gain.setValueAtTime(.22, s);
    vol.gain.exponentialRampToValueAtTime(.001, s + .35);
    osc.connect(vol).connect(salida);
    osc.start(s);
    osc.stop(s + .35);
  });
}

export function sonarMezcla(ctx, salida, t) {
  for (let i = 0; i < 14; i++) roce(ctx, salida, t + i * .035, .04, 1500 + i * 120, 900, .5);
}

export function sonarRecogida(ctx, salida, t) {
  roce(ctx, salida, t, .5, 3000, 700, .5);
}
