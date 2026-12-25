import {movimientoReducido, retrasoPorEfecto} from '../ritmo.js';
import {panelDe, porId} from './dom.js';
import {animarEfecto} from './efectos.js';
import {animarPlantarse} from './plantarse.js';
import {animarReparto} from './reparto.js';

let relojEnfoque;

// Anima y hace sonar lo que acaba de pasar, sobre la mesa ya actualizada
export function representar(sucesos, cartaPerdida, baraja) {
  const {efecto, plantado} = sucesos;
  pararAnimaciones();
  enfocarProtagonista(sucesos);
  animarReparto(sucesos, retrasoPorEfecto(sucesos));
  if (efecto) animarEfecto(efecto, cartaPerdida, baraja);
  if (plantado !== null) animarPlantarse(panelDe(plantado));
}

export const olvidarEnfoque = () => clearTimeout(relojEnfoque);

// Lo que quedara a medias de la jugada anterior falsearía las medidas de esta. Las animaciones de CSS siguen
function pararAnimaciones() {
  porId('jugadores').getAnimations({subtree: true})
    .filter(animacion => animacion.constructor === Animation)
    .forEach(animacion => animacion.cancel());
}

// En pantallas pequeñas se enseña primero a quien recibe la carta y luego a quien le toca
function enfocarProtagonista({efecto, plantado, repartos}) {
  const conAnimacion = efecto?.objetivo ?? plantado;
  const protagonista = conAnimacion ?? (repartos.size === 1 ? [...repartos.keys()][0] : null);
  olvidarEnfoque();
  if (protagonista === null) return verTurno('auto');
  panelDe(protagonista).scrollIntoView({block: 'nearest'});
  relojEnfoque = setTimeout(() => verTurno(movimientoReducido() ? 'auto' : 'smooth'), conAnimacion === null ? 900 : 1700);
}

const verTurno = behavior => porId('jugadores').querySelector('.activo,.siete')?.scrollIntoView({block: 'nearest', behavior});
