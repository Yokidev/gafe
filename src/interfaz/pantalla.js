import {CARTAS_PARA_GANAR, FASES, PUNTOS_META} from '../nucleo/reglas.js';
import {jugadorActual, lideres} from '../nucleo/partida.js';
import {ESPERA_EFECTO} from '../ritmo.js';
import {movimientoReducido, panelDe, porId} from './dom.js';
import {pintarNombres} from './vistas/inicio.js';
import {pintarJugadores} from './vistas/jugadores.js';
import {pintarMarcador} from './vistas/marcador.js';
import {pintarMandos} from './vistas/mandos.js';
import {pintarBaraja} from './vistas/baraja.js';
import {animarReparto} from './animaciones/reparto.js';
import {animarEfecto, medirCartaPerdida} from './animaciones/efectos.js';
import {animarPlantarse} from './animaciones/plantarse.js';
import {mostrarBurla} from './animaciones/burla.js';
import {celebrar} from './animaciones/celebracion.js';

const LLEGADA_SEPTIMA_CARTA = 700;

let relojEnfoque;

// Lo que esperan la carta, la burla y la siguiente jugada a que se vea una especial
export const retrasoPorEfecto = ({especialAplicada}) => especialAplicada && !movimientoReducido() ? ESPERA_EFECTO : 0;

// Dibuja la partida entera y representa lo que acaba de pasar.
// interaccion: {elegida, confirmando}, lo que el jugador tiene a medias.
export function pintar(partida, interaccion, sucesos) {
  const enConfiguracion = partida.fase === FASES.CONFIGURACION;
  const actual = partida.fase === FASES.JUGANDO ? jugadorActual(partida) : null;
  const cartaPerdida = medirCartaPerdida(sucesos.efecto);   // antes de que desaparezca
  mostrarSecciones(partida.fase);
  if (enConfiguracion) pintarNombres(partida.nombres);
  else pintarMesa(partida, {...interaccion, actual, repartos: sucesos.repartos});
  pintarBaraja(partida, actual);
  if (!enConfiguracion) representar(partida, sucesos, cartaPerdida);
}

function mostrarSecciones(fase) {
  const enConfiguracion = fase === FASES.CONFIGURACION;
  porId('config').hidden = !enConfiguracion;
  porId('reiniciar').hidden = enConfiguracion || fase === FASES.FINAL;   // al final ya está Revancha
  for (const id of ['marcador', 'jugadores', 'mandos', 'info', 'reset']) porId(id).hidden = enConfiguracion;
}

function pintarMesa(partida, vista) {
  const cabeza = lideres(partida);
  porId('info').textContent = `Ronda ${partida.ronda}, a ${PUNTOS_META} puntos o ${CARTAS_PARA_GANAR} cartas distintas`;
  pintarMarcador(partida, cabeza);
  pintarJugadores(partida, {...vista, cabeza});
  pintarMandos(partida, vista);
}

function representar(partida, sucesos, cartaPerdida) {
  const {efecto, ganador, perdida, plantado} = sucesos, retraso = retrasoPorEfecto(sucesos);
  enfocarProtagonista(sucesos);
  if (perdida) mostrarBurla(perdida, retraso);
  animarReparto(sucesos, retraso);
  if (efecto) animarEfecto(efecto, cartaPerdida);
  if (plantado !== null) animarPlantarse(panelDe(plantado));
  if (ganador !== null) celebrar(partida.jugadores[ganador], retraso + LLEGADA_SEPTIMA_CARTA);
}

// En pantallas pequeñas se enseña primero a quien recibe la carta y luego a quien le toca
function enfocarProtagonista({efecto, plantado, repartos}) {
  const verTurno = behavior => porId('jugadores').querySelector('.activo,.siete')?.scrollIntoView({block: 'nearest', behavior});
  const conAnimacion = efecto?.objetivo ?? plantado;
  const protagonista = conAnimacion ?? (repartos.size === 1 ? [...repartos.keys()][0] : null);
  clearTimeout(relojEnfoque);
  if (protagonista === null) return verTurno('auto');
  panelDe(protagonista).scrollIntoView({block: 'nearest'});
  relojEnfoque = setTimeout(() => verTurno(movimientoReducido() ? 'auto' : 'smooth'), conAnimacion === null ? 900 : 1700);
}
