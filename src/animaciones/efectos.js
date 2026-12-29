import {ESPECIALES, esEspecial} from '../nucleo/especiales.js';
import {dibujarCarta} from '../barajas/catalogo.js';
import {movimientoReducido} from '../ritmo.js';
import {centroDe, panelDe, porId} from './dom.js';
import {colorDeEspecial, dibujoDe} from '../aspecto.js';
import {colocar, limpiarCapa, mover} from './capa.js';

// Descarte: dónde está la carta que va a desaparecer, relativo a su panel.
// Hay que medirlo antes de que React actualice la mesa.
export function medirCartaPerdida(efecto) {
  if (efecto?.indiceCarta === undefined) return null;
  const panel = panelDe(efecto.objetivo);
  const p = panel.getBoundingClientRect(), c = panel.querySelectorAll('.carta')[efecto.indiceCarta].getBoundingClientRect();
  return {dx: c.left - p.left, dy: c.top - p.top};
}

// Cada especial tiene su animación sobre el panel de quien la recibe
export function animarEfecto(efecto, cartaPerdida, baraja) {
  limpiarCapa();
  if (movimientoReducido()) return;
  const {id, autor, objetivo} = efecto, panel = panelDe(objetivo);
  const [x, y] = centroDe(panel);
  const simbolo = enviarSimbolo(id, centroDe(panelDe(autor)), id === 'vidente' ? puntoDelMazo() : [x, y]);
  ANIMACIONES[id]({...efecto, cartaPerdida, baraja, panel, x, y, simbolo, dibujo: simbolo.firstElementChild});
}

function puntoDelMazo() {
  const [x, y] = centroDe(porId('mazo'));
  return [Math.max(x, 80), y];
}

const ALTURA_VIDENTE = 170;   // el ojo flota por encima del mazo

// El símbolo viaja desde quien la usa hasta quien la recibe
function enviarSimbolo(id, [ox, oy], [x, y]) {
  const simbolo = ponerSimbolo(id, x, id === 'vidente' ? y - ALTURA_VIDENTE : y);
  const viaje = `translate(${ox - x}px,${oy - y}px)`, ida = `${viaje} scale(.2)`;
  mover(simbolo, id === 'robo'
    ? [{transform: ida}, {transform: 'none', offset: .35}, {transform: 'scale(.85)', offset: .5}, {transform: viaje, opacity: 1, offset: .9}, {transform: ida, opacity: 0}]
    : [{transform: ida, opacity: 0}, {transform: 'none', opacity: 1, offset: .2}, {transform: 'none', opacity: 1, offset: .82}, {transform: 'scale(1.3)', opacity: 0}], id === 'vidente' ? 2100 : 1400);
  return simbolo;
}

const icono = id => `<svg class="ico" viewBox="0 0 48 48">${dibujoDe(id)}</svg>`;

const ponerSimbolo = (id, x, y) => colocar('efecto', icono(id), x, y, `--e:${colorDeEspecial(id)}`);

const ponerNaipe = (baraja, carta, x, y) => esEspecial(carta)
  ? colocar('naipe', icono(carta) + ESPECIALES[carta].nombre, x - 15, y - 15, `--e:${colorDeEspecial(carta)}`)
  : colocar('carta', dibujarCarta(baraja, carta), x, y, '--w:48px');

const anillo = (panel, color) => mover(panel, [{boxShadow: `0 0 0 0 ${color}`}, {boxShadow: `0 0 0 10px ${color}`, offset: .4}, {boxShadow: `0 0 0 26px ${color}00`}], 1000, 300);

// La carta repetida choca con el escudo y sale rebotada
function rebotarRepetida(baraja, valor, x, y) {
  mover(ponerNaipe(baraja, valor, x - 24, y - 36), [{transform: 'translate(-150px,150px)', opacity: 0}, {opacity: 1, offset: .1}, {transform: 'translate(-85px,0px)', offset: .4}, {transform: 'translate(-190px,-110px) rotate(-200deg)', opacity: 1, offset: .7}, {transform: 'translate(-240px,220px) rotate(-420deg)', opacity: 0}], 1400, 250);
}

// La especial del rival choca contra el escudo y sale rebotada
function rebotarAtaque(ataque, atacante, x, y) {
  const [ax, ay] = centroDe(panelDe(atacante)), lado = Math.sign(ax - x) || 1;
  mover(ponerSimbolo(ataque, x, y),
    [{transform: `translate(${ax - x}px,${ay - y}px) scale(.3)`, opacity: 0}, {opacity: 1, offset: .1}, {transform: `translate(${lado * 85}px,-10px) scale(.75)`, offset: .45}, {transform: `translate(${lado * 190}px,-110px) rotate(${lado * 200}deg) scale(.7)`, opacity: 1, offset: .7}, {transform: `translate(${lado * 260}px,240px) rotate(${lado * 420}deg) scale(.6)`, opacity: 0}], 1500, 250);
}

const ANIMACIONES = {
  escudo({baraja, dibujo, panel, x, y, valor, ataque, atacante}) {   // late y protege el panel con una onda azul
    mover(dibujo, [{transform: 'scale(.6)'}, {transform: 'scale(1.35)', offset: .4}, {transform: 'scale(1)', offset: .6}, {transform: 'scale(1.2)', offset: .8}, {transform: 'none'}], 1000, 200);
    anillo(panel, '#6aa5f2');
    if (valor !== undefined) rebotarRepetida(baraja, valor, x, y);
    if (ataque) rebotarAtaque(ataque, atacante, x, y);
  },
  doble({simbolo, dibujo, panel}) {   // la moneda se desdobla en dos
    const otra = simbolo.appendChild(dibujo.cloneNode(true));
    [[dibujo, -46], [otra, 46]].forEach(([el, d]) => mover(el, [{transform: 'none'}, {transform: `translateX(${d}px) rotate(${d / 4}deg)`}], 700, 350));
    mover(panel, [{transform: 'none'}, {transform: 'scale(1.06)'}, {transform: 'none'}], 500, 500);
  },
  vidente({baraja, dibujo, valor}) {   // el ojo se abre y la próxima carta asoma del mazo
    const [mx, my] = puntoDelMazo();
    mover(dibujo, [{transform: 'scaleY(.05)'}, {transform: 'none', offset: .3}, {transform: 'translateX(-9px)', offset: .5}, {transform: 'translateX(9px)', offset: .75}, {transform: 'none'}], 1500, 250);
    if (valor === undefined) return;   // en línea, solo la ve quien usa la carta
    mover(ponerNaipe(baraja, valor, mx + 50, my - 40), [{transform: 'translate(-60px,20px) scale(0,1)'}, {transform: 'translate(0,0) scale(1.25)', offset: .2}, {transform: 'translate(0,0) scale(1.25)', offset: .85}, {transform: 'translate(-60px,20px) scale(0,1)'}], 1900, 350);
  },
  segura({dibujo, panel}) {   // sello de aprobado y onda verde
    mover(dibujo, [{transform: 'scale(1.9) rotate(-25deg)'}, {transform: 'none', offset: .5}, {transform: 'scale(1.15)', offset: .75}, {transform: 'none'}], 700, 200);
    anillo(panel, '#7cc47f');
  },
  descarte({baraja, dibujo, panel, x, y, valor, cartaPerdida}) {   // la carta cae girando a la papelera
    const p = panel.getBoundingClientRect(), l = p.left + cartaPerdida.dx, a = p.top + cartaPerdida.dy;
    mover(ponerNaipe(baraja, valor, l, a), [{transform: 'none'}, {transform: `translate(${(x - l - 24) / 2}px,${y - a - 150}px) rotate(160deg)`, offset: .55}, {transform: `translate(${x - l - 24}px,${y - a - 40}px) rotate(360deg) scale(.2)`}], 750, 250);
    mover(dibujo, [{transform: 'none'}, {transform: 'rotate(-12deg)'}, {transform: 'rotate(12deg)'}, {transform: 'none'}], 300, 950);
  },
  robo({dibujo, panel}) {   // el ladrón va, agarra y vuelve con la carta
    mover(dibujo, [0, -14, 14, -14, 0].map(g => ({transform: `rotate(${g}deg)`})), 1000, 200);
    mover(panel, [0, 8, -8, 0].map(d => ({transform: `translateX(${d}px)`})), 300, 500);
  },
  forzada({dibujo, panel}) {   // golpe sobre la mesa que sacude al rival
    mover(dibujo, [{transform: 'scale(2.4)'}, {transform: 'scale(.9)', offset: .6}, {transform: 'none'}], 450, 150, 'ease-in');
    mover(panel, [0, -10, 10, -8, 8, 0].map(d => ({transform: `translate(${d}px,${Math.abs(d) / 2}px)`})), 450, 420);
  },
  mitad({simbolo, dibujo, panel, y}) {   // las tijeras cruzan el panel y lo cortan
    const r = panel.getBoundingClientRect();
    mover(colocar('corte', '', r.left, y, `width:${r.width}px`), [{transform: 'scaleX(0)'}, {transform: 'none', offset: .7}, {transform: 'none', opacity: 0}], 1100, 250);
    simbolo.getAnimations()[0].cancel();
    mover(simbolo, [{transform: `translateX(${-r.width / 2}px) rotate(90deg) scale(.7)`}, {transform: `translateX(${r.width / 2}px) rotate(90deg) scale(.7)`, opacity: 1, offset: .8}, {transform: `translateX(${r.width / 2}px) rotate(90deg) scale(.7)`, opacity: 0}], 1000, 250);
    mover(dibujo, [0, 1, 0, 1, 0, 1, 0].map(k => ({transform: `scaleX(${k ? .6 : 1})`})), 900, 250);
    mover(panel, [{transform: 'none'}, {transform: 'scaleY(.8)'}, {transform: 'none'}], 350, 1000);
  },
  cambio({dibujo, autor, objetivo}) {   // las dos manos se cruzan por el aire
    mover(dibujo, [{transform: 'none'}, {transform: 'rotate(720deg)'}], 1200, 100);
    const manos = [autor, objetivo].map(i => panelDe(i).querySelector('.mano')), rs = manos.map(m => m.getBoundingClientRect());
    manos.forEach((m, i) => {
      const o = rs[1 - i], r = rs[i], ax = o.left - r.left, ay = o.top - r.top, lado = i ? 60 : -60;
      mover(m, [{transform: `translate(${ax}px,${ay}px)`}, {transform: `translate(${ax / 2 + (ay ? lado : 0)}px,${ay / 2 + (ay ? 0 : lado)}px) rotate(${lado / 6}deg)`}, {transform: 'none'}], 900, 250);
    });
  },
  siesta({dibujo, panel, x, y}) {   // se mece la luna, suben las zetas y el panel se adormece
    mover(dibujo, [0, -16, 16, -16, 0].map(g => ({transform: `rotate(${g}deg)`})), 1300, 100);
    [0, 1, 2].forEach(k => mover(colocar('zeta', 'Z', x + 45 + k * 20, y - 30), [{transform: 'scale(.3)', opacity: 0}, {opacity: 1, offset: .3}, {transform: `translate(${20 + k * 12}px,-110px) scale(${.8 + k * .3}) rotate(15deg)`, opacity: 0}], 1100, 250 + k * 280));
    mover(panel, [{opacity: 1}, {opacity: .4, offset: .3}, {opacity: .4, offset: .7}, {opacity: 1}], 1700);
  },
};
