import {ESTADOS, FASES, MIN_EN_LINEA} from './nucleo/reglas.js';
import {ESPECIALES, OBJETIVOS, esEspecial} from './nucleo/especiales.js';
import {puntosDeRonda} from './nucleo/jugador.js';
import {objetivosDe} from './nucleo/efectos.js';
import {jugadorActual} from './nucleo/partida.js';
import {enPuntos} from './nucleo/textos.js';
import {ERRORES} from './red/protocolo.js';

// También está en el <title> de index.html
export const NOMBRE_JUEGO = 'Gafe';

export const EFECTOS_ACTIVOS = {escudo: 'Escudo activo', doble: 'Puntos ×2', mitad: 'Puntos ×½', siesta: 'Durmiendo'};

// Lo que dice el crupier: un titular y, cuando habla de una especial, qué hace
export function avisoDe(partida, {elegida, mirada, montonAbierto, esMio = true}) {
  if (mirada) return avisoDeMirada(partida.jugadores[mirada.jugador], mirada.indice);
  if (partida.defensa) return {titular: textoDefensa(partida, esMio)};
  if (elegida >= 0) return avisoDeElegida(partida, jugadorActual(partida).especiales[elegida]);
  if (montonAbierto) return {titular: `${jugadorActual(partida).nombre}, ¿qué especial juegas?`};
  return {titular: textoAviso(partida)};
}

function textoAviso(partida) {
  if (partida.fase === FASES.JUGANDO) return textoTurno(partida);
  if (partida.fase === FASES.RONDA_TERMINADA) return `${partida.mensaje} Fin de la ronda ${partida.ronda}.`;
  return textoFinal(partida);
}

function textoDefensa(partida, esMio) {
  const {indiceCarta, indiceRival} = partida.defensa, yo = jugadorActual(partida);
  const especial = ESPECIALES[yo.especiales[indiceCarta]].nombre;
  if (!esMio) return `${yo.nombre} quiere usar ${especial} contra ${partida.jugadores[indiceRival].nombre}, que puede gastar su Escudo.`;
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

const mensajeDe = ({mensaje, revelacion = ''}) => mensaje + revelacion;   // las partidas guardadas antes no la tienen

function textoTurno(partida) {
  if (partida.jugadores.length === 1) return mensajeDe(partida) || 'Pide tu primera carta';
  const {nombre} = jugadorActual(partida);
  const quedan = partida.jugadores.filter(jugador => jugador.estado === ESTADOS.JUEGA).length;
  return `${mensajeDe(partida)} ${quedan === 1 ? `Solo queda ${nombre} en la ronda.` : `Turno de ${nombre}.`}`.trim();
}

function textoFinal({jugadores, ronda}) {
  const conSiete = jugadores.find(jugador => jugador.estado === ESTADOS.SIETE);
  if (conSiete) return `¡Siete cartas distintas! ${conSiete.nombre} gana la partida.`;
  const maximo = Math.max(...jugadores.map(jugador => jugador.total));
  const ganadores = jugadores.filter(jugador => jugador.total === maximo).map(jugador => jugador.nombre);
  if (jugadores.length === 1) return `¡${ganadores[0]} llega a ${maximo} puntos en ${enRondas(ronda)}!`;
  if (ganadores.length === 1) return `¡Gana ${ganadores[0]} con ${maximo} puntos!`;
  return `¡Empate a ${maximo} puntos entre ${enLista(ganadores)}!`;
}

const enRondas = n => n === 1 ? '1 ronda' : `${n} rondas`;
const enLista = nombres => nombres.length === 1 ? nombres[0] : `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`;

const MAX_EN_LISTA = 3;   // con más nombres, la burbuja se llena de texto

// Lo que se pregunta antes de una acción de juego.js que hace perder la partida
export function textoConfirmacion(accion, {jugadores}, enLinea) {
  if (enLinea) return {pregunta: '¿Salir de la partida?', consecuencia: 'Los demás seguirán sin ti y no podrás volver a esta partida.', aceptar: 'Salir'};
  if (accion === 'reiniciar') return {pregunta: '¿Reiniciar la partida?', consecuencia: textoVueltaACero(jugadores), aceptar: 'Reiniciar'};
  if (accion === 'cambiarJugadores') return {pregunta: '¿Cambiar jugadores?', consecuencia: 'Esta partida se pierde y se elige de nuevo quién se sienta.', aceptar: 'Cambiar'};
  return {pregunta: '¿Salir de la partida?', consecuencia: 'Esta partida se pierde y vuelves a la pantalla de inicio.', aceptar: 'Salir'};
}

function textoVueltaACero(jugadores) {
  if (jugadores.length === 1) return `${jugadores[0].nombre} volverá a 0 puntos.`;
  if (jugadores.length > MAX_EN_LISTA) return `Los ${jugadores.length} jugadores volverán a 0 puntos.`;
  return `${enLista(jugadores.map(jugador => jugador.nombre))} volverán a 0 puntos.`;
}

// Titular del podio y, debajo, a quién le toca el gato. Recibe el resultado de clasificar()
export function textoPodio(puestos, ronda) {
  const ganadores = puestos.filter(puesto => puesto.gana).map(puesto => puesto.nombre), ultimo = puestos.find(puesto => puesto.ultimo);
  if (puestos.length === 1) return {titular: `${ganadores[0]} llega a ${puestos[0].total} puntos`, detalle: `En ${enRondas(ronda)}. El gato se queda sin torre.`};
  return {
    titular: ganadores.length === 1 ? `${ganadores[0]} gana la partida` : `Empate entre ${enLista(ganadores)}`,
    detalle: ultimo && `Y a ${ultimo.nombre} le ha tocado el gato.`,
  };
}

export function textoEstado(jugador, {fase, tieneTurno, esAjeno}) {
  const puntos = puntosDeRonda(jugador);
  if (jugador.estado === ESTADOS.PERDIDA) return 'Ha repetido: 0 puntos esta ronda';
  if (jugador.estado === ESTADOS.PLANTADO) return `Se ha plantado: +${puntos}`;
  if (jugador.estado === ESTADOS.SIETE) return `Siete distintas: gana la partida (+${puntos})`;
  if (fase === FASES.FINAL) return 'La partida acaba sin sumar esta ronda';
  return `${tieneTurno ? esAjeno ? 'Le toca. ' : 'Te toca. ' : ''}En juego: ${enPuntos(puntos)}`;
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

// Partidas en línea

export const nombreDe = ({jugadores}, indice) => jugadores[indice].nombre;

const ERRORES_DE_SALA = {
  [ERRORES.NO_EXISTE]: 'No hay ninguna sala con ese código. Puede que haya caducado.',
  [ERRORES.LLENA]: 'La sala está llena.',
  [ERRORES.EMPEZADA]: 'La partida ya ha empezado. Podrás entrar cuando termine, si vuelven a la sala.',
  [ERRORES.OTRA_VENTANA]: 'Estás jugando esta partida en otra ventana.',
};

export const textoErrorDeSala = motivo => ERRORES_DE_SALA[motivo] ?? 'No se ha podido conectar con las salas. Prueba otra vez en un momento.';

const nombreDelAnfitrion = ({asientos, anfitrion}) => asientos[anfitrion]?.nombre;

export function textoEspera({asientos, tu, anfitrion}) {
  if (asientos.length < MIN_EN_LINEA) return 'Manda el código a los demás: hacen falta al menos dos.';
  if (tu === anfitrion) return 'Quien falte puede entrar hasta que repartas.';
  return `${nombreDelAnfitrion({asientos, anfitrion})} repartirá cuando estéis todos.`;
}

export const textoRevanchaAjena = sala => sala.anfitrion < 0 ? 'Esperando a los demás' : `${nombreDelAnfitrion(sala)} puede dar la revancha`;
