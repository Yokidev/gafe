const TONOS = ['#ffd23f', '#fffaf2', '#ff5a5f', '#4fc3f7', '#7ed957', '#c58bff'];

const azar = (a, b) => a + Math.random() * (b - a);
const tonoAlAzar = () => TONOS[Math.floor(Math.random() * TONOS.length)];

// Chispas y confeti sobre un lienzo a pantalla completa.
// Dibuja durante `duracion` ms, y después hasta que se apague la última mota.
export function crearParticulas(lienzo, {duracion, estaActivo}) {
  const g = lienzo.getContext('2d');
  const ancho = lienzo.width = innerWidth, alto = lienzo.height = innerHeight;
  let motas = [], antes = performance.now();
  const fin = antes + duracion;

  function estallar(x, y, cantidad, fuerza, color) {
    for (let i = 0; i < cantidad; i++) {
      const angulo = azar(0, 2 * Math.PI), v = fuerza * Math.sqrt(Math.random());
      motas.push({x, y, vx: Math.cos(angulo) * v, vy: Math.sin(angulo) * v, peso: 260, freno: 1.6, vida: azar(.7, 1.5), color: color || tonoAlAzar(), radio: azar(2, 5)});
    }
  }

  function lanzarConfeti(cantidad) {
    for (let i = 0; i < cantidad; i++) {
      motas.push({x: azar(0, ancho), y: azar(-alto * .4, -10), vx: azar(-40, 40), vy: azar(120, 260), peso: 30, freno: 0, vida: 6, color: tonoAlAzar(), radio: azar(5, 10), giro: azar(0, 6), velocidadGiro: azar(-7, 7)});
    }
  }

  function lanzarFuego() {
    const color = tonoAlAzar();
    estallar(azar(ancho * .1, ancho * .9), azar(alto * .08, alto * .5), 60, azar(260, 460), color);
  }

  function avanzar(mota, dt) {
    const roce = Math.exp(-mota.freno * dt);
    mota.vx *= roce;
    mota.vy = mota.vy * roce + mota.peso * dt;
    mota.x += mota.vx * dt;
    mota.y += mota.vy * dt;
    if (mota.velocidadGiro) mota.giro += mota.velocidadGiro * dt;
  }

  function dibujar(mota) {
    const {x, y, radio, giro} = mota;
    g.globalAlpha = Math.min(1, mota.vida * 2);
    g.fillStyle = mota.color;
    if (mota.velocidadGiro) {   // confeti: un papel que gira y se ve de canto
      const canto = Math.abs(Math.cos(giro * 1.7));
      g.save();
      g.translate(x, y);
      g.rotate(giro);
      g.fillRect(-radio / 2, -radio * canto, radio, radio * 2 * canto);
      g.restore();
    } else {
      g.beginPath();
      g.arc(x, y, radio, 0, 2 * Math.PI);
      g.fill();
    }
  }

  function fotograma(ahora) {
    if (!estaActivo()) return;
    const dt = Math.min(.05, Math.max(0, ahora - antes) / 1000);
    antes = ahora;
    g.clearRect(0, 0, ancho, alto);
    motas = motas.filter(mota => (mota.vida -= dt) > 0 && mota.y < alto + 20);
    motas.forEach(mota => {
      avanzar(mota, dt);
      dibujar(mota);
    });
    if (ahora < fin || motas.length) requestAnimationFrame(fotograma);
  }
  requestAnimationFrame(fotograma);

  return {ancho, alto, estallar, lanzarConfeti, lanzarFuego};
}
