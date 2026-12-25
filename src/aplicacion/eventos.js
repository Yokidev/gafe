import {PAUSA_ENTRE_ACCIONES} from '../ritmo.js';
import {enfocar, porId} from '../interfaz/dom.js';
import {burlaVisible, cerrarBurla} from '../interfaz/animaciones/burla.js';
import {celebracionBloqueada, celebracionVisible, cerrarCelebracion} from '../interfaz/animaciones/celebracion.js';
import * as juego from './juego.js';

const alPulsar = (id, f) => porId(id).addEventListener('click', f);

// Botones de la mesa, con una pausa mínima entre una acción y otra
function alActuar(id, {jugando}, accion) {
  alPulsar(id, () => {
    if (burlaVisible()) {   // con el teclado, la primera pulsación cierra la burla
      if (juego.desdeUltimaAccion() > PAUSA_ENTRE_ACCIONES * 2) cerrarBurla();
      return;
    }
    if (celebracionBloqueada() || juego.enJuego() !== jugando || !juego.reservarAccion()) return;
    accion();
    juego.enfocarAccion();
  });
}

function volverALaMesa() {
  cerrarCelebracion();
  enfocar(porId('seguir'));
}

export function conectarEventos() {
  alActuar('pedir', {jugando: true}, juego.pedirCarta);
  alActuar('plantarse', {jugando: true}, juego.plantarse);
  alActuar('seguir', {jugando: false}, juego.seguir);

  // los paneles y botones se repintan: se escucha en su contenedor
  alPulsar('jugadores', ev => {
    const boton = ev.target.closest('[data-esp]');
    if (boton) juego.elegirEspecial(Number(boton.dataset.esp));
  });
  alPulsar('usar', ev => {
    const respuesta = ev.target.closest('[data-t]')?.dataset.t;
    if (respuesta === undefined) return;
    if (respuesta === 'si' || respuesta === 'pasar') juego.responderDefensa(respuesta === 'si');
    else if (respuesta === 'no') juego.cancelarEspecial();
    else juego.usarEspecial(Number(respuesta));
  });

  porId('config').addEventListener('submit', ev => {
    ev.preventDefault();
    juego.empezarPartida();
  });
  porId('nombres').addEventListener('input', ev => juego.renombrarJugador(ev.target.dataset.i, ev.target.value));
  alPulsar('nombres', ev => {
    const {quitar} = ev.target.dataset;
    if (quitar !== undefined) juego.quitarJugador(Number(quitar));
  });
  alPulsar('anadir', juego.anadirJugador);

  alPulsar('burla', cerrarBurla);
  alPulsar('gloria-revancha', juego.empezarPartida);
  alPulsar('gloria-mesa', volverALaMesa);
  addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && celebracionVisible() && !celebracionBloqueada()) volverALaMesa();
  });

  alPulsar('sonido', juego.alternarSonido);
  alPulsar('reiniciar', juego.reiniciar);
  alPulsar('reset', juego.cambiarJugadores);
}
