import {CELEBRACION} from '../ritmo.js';
import {crearParticulas} from './particulas.js';

// Celebración a pantalla completa de quien reúne las siete cartas distintas

const {primeraCarta, entreCartas, vuelo, explosion} = CELEBRACION;

const caidaDe = i => primeraCarta + i * entreCartas;   // cuándo empieza a caer cada carta
const animar = (elemento, fotogramas, duration, delay = 0, opciones = {}) =>
  elemento.animate(fotogramas, {duration, delay, fill: 'both', easing: 'ease-out', ...opciones});

// Colocación en abanico
export const poseDe = i => `translateY(${(i - 3) ** 2 * 3}px) rotate(${(i - 3) * 5}deg)`;

// Anima la pantalla de celebración, ya pintada. Devuelve una función que lo para todo
export function animarCelebracion(pantalla) {
  const buscar = selector => pantalla.querySelector(selector);
  const cartas = [...buscar('.siete').children];
  const sitios = cartas.map(carta => carta.getBoundingClientRect());   // antes de animarlas, ya en su sitio
  animar(pantalla, [{opacity: 0}, {opacity: 1}], 250);
  animarCaida(buscar, cartas);
  animarTension(buscar);
  animarApoteosis(buscar, cartas);
  const apagarFuegos = lanzarFuegos(buscar('canvas'), sitios);
  return () => {
    apagarFuegos();
    pantalla.getAnimations({subtree: true}).forEach(animacion => animacion.cancel());
  };
}

// 1. Cada carta cae girando desde un lado y sacude la pantalla
function animarCaida(buscar, cartas) {
  cartas.forEach((carta, i) => {
    const lado = i % 2 ? 1 : -1, golpe = caidaDe(i) + vuelo, fuerza = 5 + i * 2;
    animar(carta, [{transform: `translate(${lado * 70}vw,-60vh) rotate(${lado * 540}deg) scale(3.2)`, opacity: 0}, {opacity: 1, offset: .25}, {transform: poseDe(i), opacity: 1}], vuelo, caidaDe(i), {easing: 'ease-in'});
    carta.animate([{scale: 1}, {scale: 1.3}, {scale: 1}], {duration: 220, delay: golpe});
    buscar('.siete').animate([0, 1, -1, .7, -.7, .3, 0].map(k => ({translate: `${k * fuerza}px ${-Math.abs(k) * fuerza * .7}px`})), {duration: 200, delay: golpe});
  });
}

// 2. Tensión: las cartas tiemblan cada vez más hasta la explosión
function animarTension(buscar) {
  const inicio = caidaDe(6) + vuelo + 220;
  buscar('.siete').animate(Array.from({length: 25}, (_, i) => ({translate: `${(i % 2 ? 1 : -1) * i * .4}px ${(i % 4 < 2 ? 1 : -1) * i * .25}px`})), {duration: explosion - inicio, delay: inicio});
}

// 3. Apoteosis: destello, onda expansiva, rayos, corona, nombre y ola de cartas
function animarApoteosis(buscar, cartas) {
  animar(buscar('.fogonazo'), [{opacity: 0}, {opacity: .95, offset: .12}, {opacity: 0}], 750, explosion - 60);
  animar(buscar('.onda'), [{transform: 'scale(0)', opacity: 1}, {transform: 'scale(5)', opacity: 0}], 1000, explosion);
  animar(buscar('.rayos'), [{opacity: 0}, {opacity: 1}], 500, explosion);
  buscar('.rayos').animate([{rotate: '0deg'}, {rotate: '360deg'}], {duration: 40000, iterations: Infinity});
  animar(buscar('strong'), [{transform: 'scale(6) rotate(-10deg)', opacity: 0}, {transform: 'scale(.88) rotate(2deg)', opacity: 1, offset: .5}, {transform: 'scale(1.08) rotate(-1deg)', offset: .75}, {transform: 'none', opacity: 1}], 700, explosion);
  animar(buscar('.corona'), [{transform: 'translateY(-90vh) rotate(-200deg)'}, {transform: 'translateY(0) rotate(0deg)', offset: .5}, {transform: 'translateY(-34px) rotate(8deg)', offset: .7}, {transform: 'none'}], 1100, explosion + 350);
  animar(buscar('.titulo span'), [{transform: 'translateY(40px)', opacity: 0}, {transform: 'none', opacity: 1}], 500, explosion + 750);
  animar(buscar('.crupier'), [{transform: 'translateY(110%)'}, {transform: 'translateY(-6%)', offset: .7}, {transform: 'none'}], 700, explosion + 500);
  buscar('.crupier').animate([{translate: '0 0'}, {translate: '0 -22px'}, {translate: '0 0'}], {duration: 520, delay: explosion + 1300, iterations: 14, easing: 'ease-in-out'});
  cartas.forEach((carta, i) => carta.animate([{translate: '0 0'}, {translate: '0 -30px', offset: .2}, {translate: '0 0', offset: .4}, {translate: '0 0'}], {duration: 1500, delay: explosion + 900 + i * 100, iterations: Infinity, easing: 'ease-in-out'}));
}

// Chispas por cada carta, y confeti y fuegos artificiales tras la explosión
function lanzarFuegos(lienzo, sitios) {
  const relojes = [];
  const luego = (f, ms) => relojes.push(setTimeout(f, ms));
  let activos = true;
  const {ancho, alto, estallar, lanzarConfeti, lanzarFuego} = crearParticulas(lienzo, {duracion: explosion + 10000, estaActivo: () => activos});
  sitios.forEach((r, i) => luego(() => estallar(r.left + r.width / 2, r.top + r.height / 2, 26, 420, '#ffd23f'), caidaDe(i) + vuelo));
  luego(() => {
    estallar(ancho / 2, alto * .45, 260, Math.max(ancho, alto) * 1.1);
    lanzarConfeti(140);
  }, explosion);
  for (let k = 0; k < 16; k++) {
    luego(() => {
      lanzarFuego();
      if (k % 2) lanzarConfeti(35);
    }, explosion + 700 + k * 520);
  }
  return () => {
    activos = false;
    relojes.forEach(clearTimeout);
  };
}
