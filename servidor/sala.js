import {esEspecial} from '../src/nucleo/especiales.js';
import {objetivosDe} from '../src/nucleo/efectos.js';
import * as reglas from '../src/nucleo/partida.js';
import {FASES, LARGO_NOMBRE, MAX_JUGADORES, MIN_EN_LINEA} from '../src/nucleo/reglas.js';
import {ACCIONES, ERRORES, PIDE, RESPONDE, empaquetarSucesos} from '../src/red/protocolo.js';
import {BURLA, CAMBIO_DE_RONDA, PLAZO_TURNO, REPARTO, VER_RESULTADO} from '../src/ritmo.js';

// Una sala: quién se sienta, la partida y cuándo se acaba el tiempo. Es un objeto serializable que estas funciones
// modifican. No sabe de conexiones ni de relojes: quien la usa le dice la hora y manda a cada jugador su vista.

const MINUTO = 60_000;

export const PLAZOS = Object.freeze({
  turno: PLAZO_TURNO,
  ausente: 5000,             // para quien sigue sin conexión después de agotar un turno
  fuera: 1500,               // para quien ha salido de la partida
  sinEstrenar: 10 * MINUTO,  // sala en la que no ha entrado nadie
  olvidada: 24 * 60 * MINUTO,
});

const GUARDAR_ASIENTO = MINUTO;   // en la sala de espera, lo que se espera a quien pierde la conexión

export function crearSala(codigo, ahora) {
  return {
    codigo,
    asientos: [],      // {nombre, ficha, desconectado, agotado, fuera}. Durante la partida, en el orden de los jugadores
    partida: null,     // null en la sala de espera
    jugada: 0,         // cuenta los cambios de la partida, para descartar lo que llegue tarde
    vence: null,       // cuándo juega la sala por quien no lo hace, o empieza la ronda siguiente
    actividad: ahora,
  };
}

const crearAsiento = (nombre, ficha) => ({
  nombre,
  ficha,                // secreto con el que un navegador demuestra que el asiento es suyo
  desconectado: null,   // desde cuándo
  agotado: false,       // si dejó pasar su último turno
  fuera: false,         // si ha salido con la partida empezada
});

export const asientoDe = (sala, ficha) => sala.asientos.findIndex(asiento => asiento.ficha === ficha && !asiento.fuera);

const conectado = asiento => !asiento.fuera && asiento.desconectado === null;

// Reparte y da la revancha el primero que esté conectado: si se va, le toca al siguiente
export const anfitrionDe = sala => sala.asientos.findIndex(conectado);

// Entrar y salir

// Devuelve {ficha} o {error}. Con una ficha conocida se vuelve al mismo asiento, aunque la partida haya empezado
export function entrar(sala, {nombre, ficha}, fichaNueva, ahora) {
  sala.actividad = ahora;
  const conocido = asientoDe(sala, ficha);
  if (conocido >= 0) {
    volver(sala, conocido, ahora);
    return {ficha};
  }
  if (sala.partida) return {error: ERRORES.EMPEZADA};
  if (sala.asientos.length >= MAX_JUGADORES) quitarAusentes(sala, ahora);
  if (sala.asientos.length >= MAX_JUGADORES) return {error: ERRORES.LLENA};
  sala.asientos.push(crearAsiento(nombreLibre(sala, nombre), fichaNueva));
  return {ficha: fichaNueva};
}

function volver(sala, indice, ahora) {
  const nadie = !sala.asientos.some(conectado);
  Object.assign(sala.asientos[indice], {desconectado: null, agotado: false});
  if (!sala.partida) return;
  if (nadie || reglas.aQuienLeToca(sala.partida) === indice) ponerPlazo(sala, ahora);   // la partida estaba parada, o tenía el plazo corto
}

export function desconectar(sala, ficha, ahora) {
  const asiento = sala.asientos[asientoDe(sala, ficha)];
  if (!asiento) return;
  asiento.desconectado = ahora;
  if (!sala.asientos.some(conectado)) sala.vence = null;   // sin nadie mirando, la partida espera
}

function salir(sala, indice, ahora) {
  if (!sala.partida) sala.asientos.splice(indice, 1);
  else {
    sala.asientos[indice].fuera = true;
    if (!sala.asientos.some(conectado)) sala.vence = null;
    else if (reglas.aQuienLeToca(sala.partida) === indice) ponerPlazo(sala, ahora);
  }
}

// Dos jugadores con el mismo nombre no se distinguirían en la mesa
function nombreLibre({asientos}, pedido) {
  const limpio = typeof pedido === 'string' ? pedido.replace(/\s+/g, ' ').trim().slice(0, LARGO_NOMBRE) : '';
  const nombre = limpio || `Jugador ${asientos.length + 1}`;
  const ocupado = candidato => asientos.some(asiento => asiento.nombre.toLowerCase() === candidato.toLowerCase());
  let candidato = nombre;
  for (let n = 2; ocupado(candidato); n++) candidato = `${nombre.slice(0, LARGO_NOMBRE - 2)} ${n}`;
  return candidato;
}

function quitarAusentes(sala, ahora) {
  sala.asientos = sala.asientos.filter(({fuera, desconectado}) => !fuera && (desconectado === null || ahora - desconectado < GUARDAR_ASIENTO));
}

// Lo que pide un jugador. Devuelve los sucesos de la jugada, null si solo ha cambiado la sala
// y undefined si no ha cambiado nada: lo que no toca, llega tarde o no está permitido se ignora

export function atender(sala, ficha, mensaje, ahora) {
  const indice = asientoDe(sala, ficha);
  if (indice < 0) return undefined;
  sala.actividad = ahora;
  if (mensaje.tipo === PIDE.JUGAR) return jugar(sala, indice, mensaje, ahora);
  if (mensaje.tipo === PIDE.SALIR) {
    salir(sala, indice, ahora);
    return null;
  }
  if (indice !== anfitrionDe(sala) || (sala.partida && sala.partida.fase !== FASES.FINAL)) return undefined;
  if (mensaje.tipo === PIDE.EMPEZAR) return empezar(sala, ahora);
  if (mensaje.tipo === PIDE.REUNIR && sala.partida) {
    reunir(sala, ahora);
    return null;
  }
  return undefined;
}

function reunir(sala, ahora) {
  quitarAusentes(sala, ahora);
  Object.assign(sala, {partida: null, vence: null});
}

function empezar(sala, ahora) {
  const habia = sala.partida;
  reunir(sala, ahora);
  if (sala.asientos.length < MIN_EN_LINEA) return habia ? null : undefined;
  sala.asientos.forEach(asiento => { asiento.agotado = false; });
  sala.partida = {...reglas.crearPartida(), nombres: sala.asientos.map(asiento => asiento.nombre)};
  return aplicar(sala, reglas.empezarPartida, ahora);
}

function jugar(sala, indice, {jugada, ...peticion}, ahora) {
  if (jugada !== sala.jugada || reglas.aQuienLeToca(sala.partida) !== indice) return undefined;
  const regla = reglaDe(sala.partida, peticion);
  if (!regla) return undefined;
  sala.asientos[indice].agotado = false;
  return aplicar(sala, regla, ahora);
}

// La regla que corresponde a una acción, si en este momento se puede hacer
function reglaDe(partida, {accion, indiceCarta, indiceRival, seProtege}) {
  if (partida.defensa) return accion === ACCIONES.DEFENSA && (() => reglas.responderDefensa(partida, seProtege === true));
  const yo = reglas.jugadorActual(partida);
  if (accion === ACCIONES.PEDIR) return reglas.pedirCarta;
  if (accion === ACCIONES.PLANTARSE) return yo.mano.length > 0 && reglas.plantarse;
  if (accion !== ACCIONES.ESPECIAL || !Number.isInteger(indiceCarta) || !Number.isInteger(indiceRival)) return null;
  const id = yo.especiales[indiceCarta], rival = partida.jugadores[indiceRival];
  return id && rival && objetivosDe(partida, id).includes(rival) && (() => reglas.usarEspecial(partida, indiceCarta, indiceRival));
}

function aplicar(sala, regla, ahora) {
  const {partida} = sala, ronda = partida.ronda;
  const sucesos = regla(partida);
  sala.jugada++;
  ponerPlazo(sala, ahora, loQueTarda(sucesos, partida, partida.ronda !== ronda));
  return sucesos;
}

// El tiempo

// El plazo cuenta desde que la jugada anterior ha terminado de verse
function loQueTarda({perdida}, {jugadores, ronda}, rondaNueva) {
  const reparto = rondaNueva ? REPARTO.espera + REPARTO.entreCartas * jugadores.length : 0;
  const telon = rondaNueva && ronda > 1 ? CAMBIO_DE_RONDA.recoger + CAMBIO_DE_RONDA.repartir : 0;
  return reparto + telon + (perdida ? BURLA.dura : 0);
}

function ponerPlazo(sala, ahora, animacion = 0) {
  const {partida} = sala, asiento = partida && sala.asientos[reglas.aQuienLeToca(partida)];
  if (asiento) sala.vence = ahora + animacion + plazoDe(asiento);
  else sala.vence = partida?.fase === FASES.RONDA_TERMINADA ? ahora + animacion + VER_RESULTADO : null;
}

function plazoDe({fuera, desconectado, agotado}) {
  if (fuera) return PLAZOS.fuera;
  return desconectado !== null && agotado ? PLAZOS.ausente : PLAZOS.turno;
}

// Al cumplirse el plazo, empieza la ronda siguiente o la sala juega por quien no lo ha hecho:
// se protege si puede, se planta con lo que tenga y, si aún no tiene números, pide
export function vencer(sala, ahora) {
  if (sala.vence === null || ahora < sala.vence) return undefined;
  const {partida} = sala;
  if (partida.fase === FASES.RONDA_TERMINADA) return aplicar(sala, reglas.iniciarRonda, ahora);
  sala.asientos[reglas.aQuienLeToca(sala.partida)].agotado = true;
  if (partida.defensa) return aplicar(sala, () => reglas.responderDefensa(partida, true), ahora);
  return aplicar(sala, reglas.jugadorActual(partida).mano.length ? reglas.plantarse : reglas.pedirCarta, ahora);
}

export const caducaEn = sala => sala.actividad + (sala.asientos.length ? PLAZOS.olvidada : PLAZOS.sinEstrenar);

// Lo que ve cada uno

// Todo lo que necesita un jugador para pintar la sala. Nunca incluye el orden del mazo ni las fichas de los demás
export function vistaPara(sala, ficha, sucesos, ahora) {
  const tu = asientoDe(sala, ficha);
  return {
    tipo: RESPONDE.SALA,
    codigo: sala.codigo,
    ficha,
    tu,
    anfitrion: anfitrionDe(sala),
    asientos: sala.asientos.map(asiento => ({nombre: asiento.nombre, conectado: conectado(asiento), fuera: asiento.fuera})),
    jugada: sala.jugada,
    partida: sala.partida && partidaPara(sala.partida, tu),
    sucesos: sucesos ? empaquetarSucesos(sucesosPara(sucesos, tu)) : null,
    restante: sala.vence === null ? null : Math.max(0, sala.vence - ahora),   // y no la hora, que en cada aparato es distinta
  };
}

const porValor = (a, b) => esEspecial(a) - esEspecial(b) || (a < b ? -1 : 1);

// Las cartas que quedan son públicas, pero su orden no; lo que descubre Vidente es solo para quien la usa
function partidaPara(partida, tu) {
  return {...partida, mazo: partida.mazo.toSorted(porValor), revelacion: partida.turno === tu ? partida.revelacion : ''};
}

function sucesosPara(sucesos, tu) {
  const {efecto} = sucesos;
  if (efecto?.id !== 'vidente' || efecto.autor === tu) return sucesos;
  return {...sucesos, efecto: {...efecto, valor: undefined}};
}
