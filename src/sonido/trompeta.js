// Trompeta de perdedor: tres notas que bajan y una última larga y temblorosa
export function trompeta(ctx, salida, t) {
  [[293.7, .38], [277.2, .38], [261.6, .38], [246.9, 1.5]].forEach(([hz, dura], i) => {
    const osc = ctx.createOscillator(), filtro = ctx.createBiquadFilter(), vol = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(hz * .96, t);
    osc.frequency.linearRampToValueAtTime(hz, t + .06);
    if (i === 3) {
      const lfo = ctx.createOscillator(), prof = ctx.createGain();
      lfo.frequency.value = 5.5;
      prof.gain.value = 9;
      lfo.connect(prof).connect(osc.frequency);
      lfo.start(t + .2);
      lfo.stop(t + dura);
      osc.frequency.linearRampToValueAtTime(hz * .9, t + dura);
    }
    filtro.type = 'lowpass';            // al abrir y cerrar el filtro suena el "wah"
    filtro.Q.value = 4;
    filtro.frequency.setValueAtTime(350, t);
    filtro.frequency.linearRampToValueAtTime(1900, t + .12);
    filtro.frequency.linearRampToValueAtTime(450, t + dura);
    vol.gain.setValueAtTime(0, t);
    vol.gain.linearRampToValueAtTime(.3, t + .04);
    vol.gain.setValueAtTime(.3, t + dura * .7);
    vol.gain.linearRampToValueAtTime(0, t + dura);
    osc.connect(filtro).connect(vol).connect(salida);
    osc.start(t);
    osc.stop(t + dura);
    t += dura + .04;
  });
}
