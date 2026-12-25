import {sonar} from '../sonido/motor.js';
import {sonarRecogida} from '../sonido/naipes.js';
import {porId} from './dom.js';

// El crupier recoge las cartas de la mesa
export function recogerCartas() {
  const mazo = porId('mazo').getBoundingClientRect();
  sonar(sonarRecogida);
  porId('jugadores').querySelectorAll('.carta,.esp>*').forEach((carta, i) => {
    const r = carta.getBoundingClientRect();
    carta.style.zIndex = 5;
    carta.animate([{transform: 'none', opacity: 1}, {opacity: 1, offset: .85}, {transform: `translate(${mazo.left - r.left}px,${mazo.top - r.top}px) rotate(-14deg) scale(.7)`, opacity: 0}],
      {duration: 480, delay: Math.min(i * 25, 300), easing: 'ease-in', fill: 'both'});
  });
}
