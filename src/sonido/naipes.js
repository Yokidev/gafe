// Ruido filtrado que entra de golpe: lo usan el choque, la fanfarria y el pedo. Para las cartas, papel()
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

// Papel que roza: a diferencia de roce(), entra poco a poco y con grano, para que no parezca un golpe
function papel(ctx, salida, t, {dura, ataque, de, a, q = .8, fuerza, grano = 0}) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dura), ctx.sampleRate), d = b.getChannelData(0);
  const paso = Math.round(ctx.sampleRate / 260);
  let nivel = 1, meta = 1;
  for (let i = 0; i < d.length; i++) {
    if (i % paso === 0) meta = 1 - grano * Math.random();
    nivel += (meta - nivel) * .02;
    d[i] = (Math.random() * 2 - 1) * nivel;
  }
  const src = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(), vol = ctx.createGain();
  src.buffer = b;
  filtro.type = 'bandpass';
  filtro.Q.value = q;
  filtro.frequency.setValueAtTime(de, t);
  filtro.frequency.exponentialRampToValueAtTime(a, t + dura);
  vol.gain.setValueAtTime(0, t);
  vol.gain.linearRampToValueAtTime(fuerza, t + ataque);
  vol.gain.exponentialRampToValueAtTime(.001, t + dura);
  src.connect(filtro).connect(vol).connect(salida);
  src.start(t);
}

// Un 10 % arriba o abajo: así no hay dos cartas que suenen igual
const azar = valor => valor * (.9 + Math.random() * .2);

// Toque seco al posarse en la mesa
const toque = (ctx, salida, t, fuerza) => papel(ctx, salida, t, {dura: .045, ataque: .002, de: azar(1250), a: 800, q: 2.2, fuerza});

// Una carta: un roce corto y un toque seco al posarse en la mesa
export function sonarCarta(ctx, salida, t, especial) {
  papel(ctx, salida, t + .05, {dura: azar(.13), ataque: .05, de: 1900, a: azar(6000), fuerza: .42, grano: .4});
  toque(ctx, salida, t + .27, .55);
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

// Tres montones que resbalan de una mano a otra. Solo papel: con clics sueltos parecería una ruleta
export function sonarMezcla(ctx, salida, t) {
  [0, .18, .35].forEach((espera, i) => {
    papel(ctx, salida, t + espera, {dura: azar(.14), ataque: .05, de: azar(1700 + i * 150), a: azar(4200), q: .6, fuerza: .42, grano: .6});
    papel(ctx, salida, t + espera + .085, {dura: .06, ataque: .012, de: azar(1100), a: 700, q: .7, fuerza: .26});
  });
}

// Las cartas se van juntando, cada vez más seguidas, y el mazo se posa
export function sonarRecogida(ctx, salida, t) {
  for (let i = 0; i < 7; i++) {
    const s = t + .5 * (1 - (1 - i / 7) ** 1.5);
    papel(ctx, salida, s, {dura: .07, ataque: .02, de: azar(2200 + i * 150), a: azar(4800), fuerza: .3, grano: .3});
    papel(ctx, salida, s + .05, {dura: .02, ataque: .001, de: azar(1700), a: 1275, q: 1.3, fuerza: .25});
  }
  toque(ctx, salida, t + .62, .5);
}
