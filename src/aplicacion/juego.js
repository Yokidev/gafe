import {FASES} from '../nucleo/reglas.js';
import * as reglas from '../nucleo/partida.js';
import {crearSucesos} from '../nucleo/sucesos.js';
import {BURLA, CAMBIO_DE_RONDA, PAUSA_ENTRE_ACCIONES, REPARTO, VER_RESULTADO} from '../ritmo.js';
import {silenciar, sonar} from '../sonido/motor.js';
import {sonarMezcla} from '../sonido/naipes.js';
import {enfocar, movimientoReducido, porId} from '../interfaz/dom.js';
import {pintar, retrasoPorEfecto} from '../interfaz/pantalla.js';
import {textoClasificacion} from '../interfaz/textos.js';
import {pintarNombres} from '../interfaz/vistas/inicio.js';
import {pintarBotonSonido} from '../interfaz/vistas/mandos.js';
import {burlaVisible} from '../interfaz/animaciones/burla.js';
import {pasarTelon, recogerCartas} from '../interfaz/animaciones/cambioDeRonda.js';
import {cerrarCelebracion} from '../interfaz/animaciones/celebracion.js';
import {cargarPartida, guardarPartida} from './almacen.js';

const NINGUNA = -1;

const partida = cargarPartida() ?? reglas.crearPartida();
const interaccion = {
  elegida: NINGUNA,    // especial que se está a punto de usar
  confirmando: null,   // botón que espera una segunda pulsación: reiniciar | reset
};
let ultimaAccion = 0;
let relojRonda;
let cambiandoRonda = false;

export function iniciar() {
  silenciar(partida.mudo);
  pintarBotonSonido(partida.mudo);
  actualizar();
  if (partida.fase === FASES.RONDA_TERMINADA) programarCambioDeRonda();
}

function actualizar(sucesos = crearSucesos()) {
  pintar(partida, interaccion, sucesos);
  guardarPartida(partida);
}

export const enJuego = () => partida.fase === FASES.JUGANDO;
export const desdeUltimaAccion = () => Date.now() - ultimaAccion;
const demasiadoPronto = () => desdeUltimaAccion() < PAUSA_ENTRE_ACCIONES;

export function enfocarAccion() {
  enfocar(partida.defensa ? porId('usar').querySelector('button') : porId(enJuego() ? 'pedir' : 'seguir'));
}

// Reserva el turno para una acción de la mesa; false si llega demasiado pronto
export function reservarAccion() {
  if (demasiadoPronto()) return false;
  ultimaAccion = Date.now();
  interaccion.confirmando = null;
  return true;
}

// Jugadas

export function pedirCarta() {
  actualizar(reglas.pedirCarta(partida));
  if (partida.fase === FASES.RONDA_TERMINADA) programarCambioDeRonda();
}

export function plantarse() {
  if (!reglas.jugadorActual(partida).mano.length) return;
  actualizar(reglas.plantarse(partida));
  if (partida.fase === FASES.RONDA_TERMINADA) programarCambioDeRonda();
}

export function elegirEspecial(indice) {
  if (burlaVisible() || partida.defensa || demasiadoPronto()) return;
  interaccion.elegida = interaccion.elegida === indice ? NINGUNA : indice;
  actualizar();
  enfocar(interaccion.elegida === NINGUNA ? porId('pedir') : porId('usar').querySelector('button'));
}

export function cancelarEspecial() {
  interaccion.elegida = NINGUNA;
  actualizar();
  enfocarAccion();
}

export function usarEspecial(indiceRival) {
  const {elegida} = interaccion;
  Object.assign(interaccion, {elegida: NINGUNA, confirmando: null});
  resolver(reglas.usarEspecial(partida, elegida, indiceRival));
}

export function responderDefensa(seProtege) {
  if (demasiadoPronto()) return;   // que un doble clic no responda por el rival
  resolver(reglas.responderDefensa(partida, seProtege));
}

function resolver(sucesos) {
  ultimaAccion = Date.now() + retrasoPorEfecto(sucesos);
  actualizar(sucesos);
  enfocarAccion();
}

// Rondas

export function empezarPartida() {
  repartirRonda(reglas.empezarPartida);
  enfocar(porId('pedir'));
}

function repartirRonda(empezar) {
  cerrarCelebracion();
  clearTimeout(relojRonda);
  cambiandoRonda = false;
  const sucesos = empezar(partida);
  ultimaAccion = Date.now() + REPARTO.espera + REPARTO.entreCartas * (partida.jugadores.length - 1);
  sonar(sonarMezcla);
  actualizar(sucesos);
}

// Cuando nadie puede pedir más, se deja ver el resultado y se pasa solo a la ronda siguiente
function programarCambioDeRonda(ms = VER_RESULTADO) {
  clearTimeout(relojRonda);
  relojRonda = setTimeout(() => {
    if (partida.fase !== FASES.RONDA_TERMINADA) return;
    if (burlaVisible()) programarCambioDeRonda(BURLA.reintento);   // primero termina la burla
    else cambiarRonda();
  }, ms);
}

function cambiarRonda() {
  if (movimientoReducido()) return repartirSiguiente();
  cambiandoRonda = true;
  recogerCartas();
  relojRonda = setTimeout(() => {
    if (partida.fase !== FASES.RONDA_TERMINADA) {
      cambiandoRonda = false;
      return;
    }
    pasarTelon(`Ronda ${partida.ronda + 1}`, textoClasificacion(partida, reglas.lideres(partida)));
    relojRonda = setTimeout(repartirSiguiente, CAMBIO_DE_RONDA.repartir);
  }, CAMBIO_DE_RONDA.recoger);
}

function repartirSiguiente() {
  cambiandoRonda = false;
  if (partida.fase !== FASES.RONDA_TERMINADA) return;   // han reiniciado o cambiado de jugadores
  repartirRonda(reglas.iniciarRonda);
  enfocar(porId('pedir'));
}

// Revancha al final de la partida; entre rondas, solo ahorra la espera
export function seguir() {
  if (partida.fase === FASES.FINAL) empezarPartida();
  else if (!cambiandoRonda) cambiarRonda();
}

// Partida y jugadores

export function reiniciar() {
  if (!confirmado('reiniciar')) return;
  interaccion.elegida = NINGUNA;
  empezarPartida();
  scrollTo(0, 0);
}

export function cambiarJugadores() {
  if (partida.fase !== FASES.FINAL && !confirmado('reset')) return;
  Object.assign(interaccion, {elegida: NINGUNA, confirmando: null});
  partida.fase = FASES.CONFIGURACION;
  actualizar();
  scrollTo(0, 0);
}

// La primera pulsación solo pide confirmación
function confirmado(boton) {
  const yaPedido = interaccion.confirmando === boton;
  interaccion.confirmando = yaPedido ? null : boton;
  if (!yaPedido) actualizar();
  return yaPedido;
}

export function renombrarJugador(indice, nombre) {
  partida.nombres[indice] = nombre;
  guardarPartida(partida);
}

export function anadirJugador() {
  partida.nombres.push('');
  actualizarNombres();
  porId(`nombre-${partida.nombres.length - 1}`).focus();
}

export function quitarJugador(indice) {
  partida.nombres.splice(indice, 1);
  actualizarNombres();
}

function actualizarNombres() {
  pintarNombres(partida.nombres);
  guardarPartida(partida);
}

export function alternarSonido() {
  partida.mudo = !partida.mudo;
  silenciar(partida.mudo);
  pintarBotonSonido(partida.mudo);
  guardarPartida(partida);
}
