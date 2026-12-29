import {FASES} from '../nucleo/reglas.js';
import * as reglas from '../nucleo/partida.js';
import {crearSucesos} from '../nucleo/sucesos.js';
import {BURLA, REPARTO, VER_RESULTADO} from '../ritmo.js';
import {silenciar} from '../sonido/motor.js';
import {cargarPartida, guardarPartida} from './almacen.js';
import {crearEscena} from './escena.js';

// Partida en este dispositivo, que se pasan los jugadores: aplica las reglas y cambia de ronda sola
export function crearJuego() {
  const escena = crearEscena({partida: cargarPartida() ?? undefined, alCambiarPartida: guardarPartida});
  const {leer, publicar} = escena;

  const enFase = fase => leer().partida.fase === fase;

  // Aplica una regla a una copia de la partida y enseña el resultado con sus sucesos
  function aplicar(regla, ensenar = escena.mostrar) {
    const partida = structuredClone(leer().partida);
    const sucesos = regla(partida) ?? crearSucesos();
    return ensenar(partida, sucesos);
  }

  function iniciar() {
    silenciar(leer().partida.mudo);
    if (enFase(FASES.RONDA_TERMINADA)) programarCambioDeRonda();
  }

  // Acciones de la mesa, con una pausa mínima entre una y otra

  function actuar({jugando}, accion) {
    if (escena.burlaDelante() || escena.finalBloqueado() || enFase(FASES.JUGANDO) !== jugando || escena.demasiadoPronto()) return;
    escena.anotarAccion();
    accion();
    escena.enfocarMandos();
  }

  function jugar(regla) {
    aplicar(regla);
    if (enFase(FASES.RONDA_TERMINADA)) programarCambioDeRonda();
    else if (enFase(FASES.FINAL) && leer().sucesos.ganador === null) escena.programarPodio();
  }

  const pedirCarta = () => actuar({jugando: true}, () => jugar(reglas.pedirCarta));

  const plantarse = () => actuar({jugando: true}, () => {
    if (reglas.jugadorActual(leer().partida).mano.length) jugar(reglas.plantarse);
  });

  // Revancha al final de la partida; entre rondas, solo ahorra la espera
  const seguir = () => actuar({jugando: false}, () => {
    if (enFase(FASES.FINAL)) empezarPartida();
    else if (!leer().cambiandoRonda) escena.pasarTelon(repartirSiguiente);
  });

  function usarEspecial(indiceRival) {
    const {elegida} = leer();
    resolver(partida => reglas.usarEspecial(partida, elegida, indiceRival));
  }

  function responderDefensa(seProtege) {
    if (escena.demasiadoPronto()) return;   // que un doble clic no responda por el rival
    resolver(partida => reglas.responderDefensa(partida, seProtege));
  }

  function resolver(regla) {
    escena.anotarAccion(aplicar(regla));
    escena.enfocarMandos();
  }

  // Rondas

  const empezarPartida = () => repartirRonda(reglas.empezarPartida);
  const repartirSiguiente = () => repartirRonda(reglas.iniciarRonda);

  function repartirRonda(empezar) {
    escena.anotarAccion(REPARTO.espera + REPARTO.entreCartas * (leer().partida.nombres.length - 1));
    aplicar(empezar, escena.mostrarReparto);
  }

  // Cuando nadie puede pedir más, se deja ver el resultado y se pasa solo a la ronda siguiente
  function programarCambioDeRonda(ms = VER_RESULTADO) {
    escena.programarRonda(() => {
      if (leer().burla) programarCambioDeRonda(BURLA.reintento);   // primero termina la burla
      else escena.pasarTelon(repartirSiguiente);
    }, ms);
  }

  // Partida y jugadores. Lo que hace perder la partida lo confirma antes Opciones.jsx

  function reiniciar() {
    empezarPartida();
    publicar({subida: {}});
  }

  const cambiarJugadores = () => dejarLaMesa({cambiandoJugadores: true});
  const salir = () => dejarLaMesa({cambiandoJugadores: false});   // a la portada

  const dejarLaMesa = cambios => escena.dejarLaMesa({...leer().partida, fase: FASES.CONFIGURACION}, cambios);

  const cambiarNombres = nombres => publicar({partida: {...leer().partida, nombres}});

  const renombrarJugador = (indice, nombre) => cambiarNombres(leer().partida.nombres.with(indice, nombre));
  const anadirJugador = () => cambiarNombres([...leer().partida.nombres, '']);
  const quitarJugador = indice => cambiarNombres(leer().partida.nombres.toSpliced(indice, 1));

  function alternarSonido() {
    const mudo = !leer().partida.mudo;
    silenciar(mudo);
    publicar({partida: {...leer().partida, mudo}});
  }

  return {
    leer, suscribir: escena.suscribir, iniciar, ...escena.acciones,
    pedirCarta, plantarse, seguir, usarEspecial, responderDefensa,
    empezarPartida, reiniciar, cambiarJugadores, salir,
    renombrarJugador, anadirJugador, quitarJugador, alternarSonido,
  };
}
