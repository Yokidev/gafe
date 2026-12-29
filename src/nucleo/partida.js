import {COPIAS_POR_ESPECIAL, ESTADOS, FASES, PUNTOS_META} from './reglas.js';
import {ESPECIALES} from './especiales.js';
import {crearBaraja, especialesPara, quitarCarta} from './baraja.js';
import {conservarSoloEscudos, crearJugador, gastarEfecto, puedeDefenderse, puntosDeRonda, situacionInicial, tieneEfecto} from './jugador.js';
import {plantar, recibirCarta} from './reparto.js';
import {aplicarEfecto} from './efectos.js';
import {crearSucesos} from './sucesos.js';
import {enPuntos} from './textos.js';

// La partida es un objeto serializable que estas funciones modifican.
// Cada jugada devuelve sus sucesos para que la interfaz los represente.

export function crearPartida() {
  return {
    fase: FASES.CONFIGURACION,
    nombres: ['', ''],
    jugadores: [],
    mazo: crearBaraja(),
    copias: COPIAS_POR_ESPECIAL,
    ronda: 1,
    turno: 0,
    mensaje: '',
    revelacion: '',  // lo que Vidente enseña a quien tiene el turno; el resto del mensaje es para todos
    defensa: null,   // {indiceCarta, indiceRival} mientras un rival decide si gasta su Escudo
    mudo: false,
  };
}

export const jugadorActual = partida => partida.jugadores[partida.turno];

// Índice de quien tiene que hacer algo ahora: quien tiene el turno o quien puede gastar su Escudo. -1 si nadie
export function aQuienLeToca({fase, defensa, turno}) {
  if (fase !== FASES.JUGANDO) return -1;
  return defensa ? defensa.indiceRival : turno;
}

// Cada jugada empieza un mensaje nuevo; lo que ocurra después se le añade
function anunciar(partida, mensaje) {
  Object.assign(partida, {mensaje, revelacion: ''});
}

export function empezarPartida(partida) {
  partida.jugadores = partida.nombres.map((nombre, i) => crearJugador(nombre.trim() || `Jugador ${i + 1}`));
  partida.ronda = 0;
  return iniciarRonda(partida);
}

export function iniciarRonda(partida) {
  const sucesos = crearSucesos(), {jugadores} = partida;
  jugadores.forEach(jugador => Object.assign(jugador, situacionInicial()));
  Object.assign(partida, {
    fase: FASES.JUGANDO,
    ronda: partida.ronda + 1,
    turno: partida.ronda % jugadores.length,   // cada ronda la abre un jugador distinto
    mazo: crearBaraja(especialesPara(jugadores.length)),
    copias: COPIAS_POR_ESPECIAL,
    defensa: null,
  });
  // primera carta para todos, empezando por quien abre la ronda
  jugadores.forEach((_, i) => recibirCarta(partida, sucesos, jugadores[(partida.turno + i) % jugadores.length]));
  anunciar(partida, 'Primera carta repartida.');
  return sucesos;
}

export function pedirCarta(partida) {
  const sucesos = crearSucesos();
  anunciar(partida, '');
  recibirCarta(partida, sucesos, jugadorActual(partida));
  if (sucesos.repartos.get(partida.turno) === true) partida.mensaje += ' Termina su turno; podrá usarla en el próximo.';
  if (partida.fase !== FASES.FINAL) pasarTurno(partida);
  return sucesos;
}

export function plantarse(partida) {
  const sucesos = crearSucesos(), jugador = jugadorActual(partida);
  sucesos.plantado = partida.turno;
  plantar(jugador);
  anunciar(partida, `${jugador.nombre} se planta con ${enPuntos(puntosDeRonda(jugador))}.`);
  pasarTurno(partida);
  return sucesos;
}

function pasarTurno(partida) {
  const {jugadores} = partida;
  if (!jugadores.some(jugador => jugador.estado === ESTADOS.JUEGA)) {
    partida.fase = jugadores.some(jugador => jugador.total >= PUNTOS_META) ? FASES.FINAL : FASES.RONDA_TERMINADA;
    return;
  }
  for (;;) {
    partida.turno = (partida.turno + 1) % jugadores.length;
    const jugador = jugadorActual(partida);
    if (jugador.estado !== ESTADOS.JUEGA) continue;
    if (!tieneEfecto(jugador, 'siesta')) return;
    gastarEfecto(jugador, 'siesta');
    partida.mensaje += ` ${jugador.nombre} duerme y pierde el turno.`;
  }
}

// Si el rival puede protegerse, la jugada queda en espera de responderDefensa()
export function usarEspecial(partida, indiceCarta, indiceRival) {
  if (puedeDefenderse(partida.jugadores[indiceRival])) {
    partida.defensa = {indiceCarta, indiceRival};
    return crearSucesos();
  }
  return resolverEspecial(partida, indiceCarta, indiceRival);
}

export function responderDefensa(partida, seProtege) {
  const {indiceCarta, indiceRival} = partida.defensa;
  partida.defensa = null;
  return seProtege ? bloquearEspecial(partida, indiceCarta, indiceRival) : resolverEspecial(partida, indiceCarta, indiceRival);
}

function bloquearEspecial(partida, indiceCarta, indiceRival) {
  const sucesos = crearSucesos(), yo = jugadorActual(partida), rival = partida.jugadores[indiceRival];
  const [id] = yo.especiales.splice(indiceCarta, 1);
  if (tieneEfecto(rival, 'escudo')) gastarEfecto(rival, 'escudo');
  else quitarCarta(rival.especiales, 'escudo');
  anunciar(partida, `${yo.nombre} usa ${ESPECIALES[id].nombre}, pero ${rival.nombre} se protege con su Escudo.`);
  sucesos.efecto = {id: 'escudo', autor: indiceRival, objetivo: indiceRival, ataque: id, atacante: partida.turno};
  return sucesos;
}

function resolverEspecial(partida, indiceCarta, indiceRival) {
  const sucesos = crearSucesos(), yo = jugadorActual(partida), rival = partida.jugadores[indiceRival];
  const [id] = yo.especiales.splice(indiceCarta, 1);
  anunciar(partida, `${yo.nombre} usa ${ESPECIALES[id].nombre}${rival === yo ? '' : ` contra ${rival.nombre}`}.`);
  sucesos.especialAplicada = true;
  sucesos.efecto = {id, autor: partida.turno, objetivo: indiceRival};
  // los puntos de quien ya se plantó se vuelven a contar tras el efecto
  if (rival.estado === ESTADOS.PLANTADO) rival.total -= puntosDeRonda(rival);
  aplicarEfecto(id, {partida, sucesos, yo, rival});
  if (rival.estado === ESTADOS.PLANTADO) {
    rival.total += puntosDeRonda(rival);
    conservarSoloEscudos(rival);
  }
  return sucesos;
}

// Quién va ganando: el mayor total, o quien haya reunido las siete distintas
export function lideres({jugadores}) {
  if (jugadores.length < 2) return [];
  const conSiete = jugadores.filter(jugador => jugador.estado === ESTADOS.SIETE);
  if (conSiete.length) return conSiete;
  const maximo = Math.max(...jugadores.map(jugador => jugador.total));
  return maximo ? jugadores.filter(jugador => jugador.total === maximo) : [];
}
