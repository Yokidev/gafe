import {CAMBIO_DE_RONDA} from '../ritmo.js';

// El telón cruza la pantalla, con una parada en el centro para leerlo
export function pasarTelon(telon) {
  telon.animate([{transform: 'translateX(-100%)'}, {transform: 'none', offset: .2, easing: 'linear'}, {transform: 'none', offset: .8, easing: 'ease-in'}, {transform: 'translateX(100%)'}],
    {duration: CAMBIO_DE_RONDA.telon, easing: 'ease-out', fill: 'forwards'});
  telon.firstElementChild.animate([{transform: 'scale(.4) rotate(-8deg)'}, {transform: 'scale(1.08) rotate(2deg)', offset: .7}, {transform: 'none'}], {duration: 500, delay: 250, fill: 'backwards'});
}
