import {REPARTO, VUELO_CARTA, movimientoReducido} from '../ritmo.js';
import {sonar} from '../sonido/motor.js';
import {sonarCarta} from '../sonido/naipes.js';
import {panelDe, porId} from './dom.js';

// La carta recién repartida vuela desde el mazo (o desde la mano robada) y se da la vuelta
export function animarReparto({repartos, victimaDeRobo}, retraso) {
  const esPrimerReparto = repartos.size > 1;
  [...repartos].forEach(([indice, esEspecial], turno) => {
    const carta = panelDe(indice).querySelector('.nueva');
    if (!carta) return;
    const espera = esPrimerReparto ? REPARTO.espera + turno * REPARTO.entreCartas : retraso;
    sonar((ctx, salida, t) => sonarCarta(ctx, salida, t + espera / 1000, esEspecial));
    if (!movimientoReducido()) lanzar(carta, {esEspecial, victimaDeRobo, espera});
  });
}

function lanzar(carta, {esEspecial, victimaDeRobo, espera}) {
  const esRobada = victimaDeRobo !== null;
  const origen = esRobada ? panelDe(victimaDeRobo).querySelector('.mano') : porId('mazo');
  const a = origen.getBoundingClientRect(), b = carta.getBoundingClientRect();
  const ida = `translate(${a.left - b.left}px,${a.top - b.top}px)`;
  const tiempo = {duration: VUELO_CARTA, delay: espera, easing: 'ease-out'};
  carta.style.setProperty('--d', `${espera}ms`);
  // el crupier coge la carta del mazo y la lanza
  if (!esRobada) porId('brazo').animate([{transform: 'translate(-58px,-14px) rotate(-4deg)'}, {transform: 'translate(8px,-22px) rotate(8deg)', offset: .45}, {transform: 'none'}], tiempo);
  // solo mientras vuela pasa por encima del crupier; después queda debajo al desplazar la página
  carta.animate({zIndex: [5, 5]}, {...tiempo, fill: 'backwards'});
  carta.animate(esEspecial
    ? [{opacity: 0, transform: `${ida} rotate(-12deg) scale(.6)`}, {opacity: 1, offset: .08}, {transform: 'none', offset: .65}, {transform: 'scale(1.15)', offset: .82}, {transform: 'none'}]
    : [{opacity: 0, transform: `${ida} rotate(-12deg)`}, {opacity: 1, offset: .08}, {transform: 'none', offset: .6}, {transform: 'scaleX(0)', offset: .75}, {transform: 'none'}],
  {...tiempo, fill: 'backwards'});
}
