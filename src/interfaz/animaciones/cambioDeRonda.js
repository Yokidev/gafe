import {CAMBIO_DE_RONDA} from '../../ritmo.js';
import {sonar} from '../../sonido/motor.js';
import {sonarRecogida} from '../../sonido/naipes.js';
import {porId} from '../dom.js';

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

// Cae el telón, que se levanta con la ronda nueva ya repartiéndose
export function pasarTelon(titulo, detalle) {
  const telon = porId('paso'), duration = CAMBIO_DE_RONDA.telon;
  telon.querySelector('strong').textContent = titulo;
  telon.querySelector('span').textContent = detalle;
  telon.hidden = false;
  telon.animate([{transform: 'translateX(-100%)'}, {transform: 'none', offset: .2, easing: 'linear'}, {transform: 'none', offset: .8, easing: 'ease-in'}, {transform: 'translateX(100%)'}],
    {duration, easing: 'ease-out', fill: 'forwards'});
  setTimeout(() => { telon.hidden = true; }, duration);   // con reloj propio: en segundo plano las animaciones se paran
  telon.firstElementChild.animate([{transform: 'scale(.4) rotate(-8deg)'}, {transform: 'scale(1.08) rotate(2deg)', offset: .7}, {transform: 'none'}], {duration: 500, delay: 250, fill: 'backwards'});
}
