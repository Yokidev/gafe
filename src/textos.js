import {ESTADOS, FASES} from './nucleo/reglas.js';
import {ESPECIALES, OBJETIVOS, esEspecial} from './nucleo/especiales.js';
import {puntosDeRonda} from './nucleo/jugador.js';
import {objetivosDe} from './nucleo/efectos.js';
import {jugadorActual} from './nucleo/partida.js';
import {enPuntos} from './nucleo/textos.js';

// También está en el <title> de index.html
export const NOMBRE_JUEGO = 'Gafe';

export const EFECTOS_ACTIVOS = {escudo: 'Escudo activo', doble: 'Puntos ×2', mitad: 'Puntos ×½', siesta: 'Durmiendo'};

// Lo que dice el crupier: un titular y, cuando habla de una especial, qué hace
export function avisoDe(partida, {elegida, mirada, montonAbierto}) {
  if (mirada) return avisoDeMirada(partida.jugadores[mirada.jugador], mirada.indice);
  if (partida.defensa) return {titular: textoDefensa(partida)};
  if (elegida >= 0) return avisoDeElegida(partida, jugadorActual(partida).especiales[elegida]);
  if (montonAbierto) return {titular: `${jugadorActual(partida).nombre}, ¿qué especial juegas?`};
  return {titular: textoAviso(partida)};
}

function textoAviso(partida) {
  if (partida.fase === FASES.JUGANDO) return textoTurno(partida);
  if (partida.fase === FASES.RONDA_TERMINADA) return `${partida.mensaje} Fin de la ronda ${partida.ronda}.`;
  return textoFinal(partida);
}

function textoDefensa(partida) {
  const {indiceCarta, indiceRival} = partida.defensa, yo = jugadorActual(partida);
  const especial = ESPECIALES[yo.especiales[indiceCarta]].nombre;
  return `${partida.jugadores[indiceRival].nombre}, ${yo.nombre} quiere usar ${especial} contra ti. ¿Gastas tu Escudo?`;
}

function avisoDeMirada(jugador, indice) {
  const {nombre, resumen} = ESPECIALES[jugador.especiales[indice]];
  return {titular: `${jugador.nombre} guarda ${nombre}`, explicacion: resumen};
}

const PREGUNTAS = {[OBJETIVOS.YO]: '¿la usas?', [OBJETIVOS.RIVAL]: '¿contra quién?', [OBJETIVOS.TODOS]: '¿para quién?'};

function avisoDeElegida(partida, id) {
  const {nombre, objetivo, resumen} = ESPECIALES[id];
  const pregunta = objetivosDe(partida, id).length ? PREGUNTAS[objetivo] : 'ahora no puedes usarla';
  return {titular: `${nombre}, ${pregunta}`, explicacion: resumen};
}

function textoTurno(partida) {
  if (partida.jugadores.length === 1) return partida.mensaje || 'Pide tu primera carta';
  const {nombre} = jugadorActual(partida);
  const quedan = partida.jugadores.filter(jugador => jugador.estado === ESTADOS.JUEGA).length;
  return `${partida.mensaje} ${quedan === 1 ? `Solo queda ${nombre} en la ronda.` : `Turno de ${nombre}.`}`.trim();
}

function textoFinal({jugadores, ronda}) {
  const conSiete = jugadores.find(jugador => jugador.estado === ESTADOS.SIETE);
  if (conSiete) return `¡Siete cartas distintas! ${conSiete.nombre} gana la partida.`;
  const maximo = Math.max(...jugadores.map(jugador => jugador.total));
  const ganadores = jugadores.filter(jugador => jugador.total === maximo).map(jugador => jugador.nombre);
  if (jugadores.length === 1) return `¡${ganadores[0]} llega a ${maximo} puntos en ${ronda} ${ronda === 1 ? 'ronda' : 'rondas'}!`;
  if (ganadores.length === 1) return `¡Gana ${ganadores[0]} con ${maximo} puntos!`;
  return `¡Empate a ${maximo} puntos entre ${ganadores.slice(0, -1).join(', ')} y ${ganadores.at(-1)}!`;
}

export function textoEstado(jugador, {fase, tieneTurno}) {
  const puntos = puntosDeRonda(jugador);
  if (jugador.estado === ESTADOS.PERDIDA) return 'Ha repetido: 0 puntos esta ronda';
  if (jugador.estado === ESTADOS.PLANTADO) return `Se ha plantado: +${puntos}`;
  if (jugador.estado === ESTADOS.SIETE) return `Siete distintas: gana la partida (+${puntos})`;
  if (fase === FASES.FINAL) return 'La partida acaba sin sumar esta ronda';
  return `${tieneTurno ? 'Te toca. ' : ''}En juego: ${enPuntos(puntos)}`;
}

export function textoClasificacion({jugadores}, cabeza) {
  if (jugadores.length === 1) return `Llevas ${enPuntos(jugadores[0].total)}`;
  if (!cabeza.length) return 'Nadie ha puntuado todavía';
  const puntos = enPuntos(cabeza[0].total);
  return cabeza.length > 1 ? `Empate en cabeza a ${puntos}` : `Va ganando ${cabeza[0].nombre} con ${puntos}`;
}

export function textoQuedan(mazo) {
  const especiales = mazo.filter(esEspecial).length;
  return `${mazo.length === 1 ? 'Queda 1 carta' : `Quedan ${mazo.length} cartas`}, ${especiales} de ellas ${especiales === 1 ? 'especial' : 'especiales'}`;
}
