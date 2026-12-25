let contexto = null;
let mudo = false;

export function silenciar(valor) { mudo = valor; }

// Hace sonar algo si el sonido está activado. Recibe un instrumento: (contexto, salida, instante, ...resto)
export function sonar(instrumento, ...resto) {
  if (mudo) return;
  try {
    contexto ??= new AudioContext();
    contexto.resume();
    instrumento(contexto, contexto.destination, contexto.currentTime + .02, ...resto);
  } catch {}   // sin audio se sigue jugando
}

// Como sonar(), pero devuelve una función que lo corta
export function sonarCortable(instrumento, espera = 0) {
  let volumen = null;
  sonar((ctx, salida, t) => {
    volumen = ctx.createGain();
    volumen.connect(salida);
    instrumento(ctx, volumen, t + espera / 1000);
  });
  return () => volumen?.disconnect();
}
