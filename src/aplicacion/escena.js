import * as reglas from '../nucleo/partida.js';
import {crearSucesos} from '../nucleo/sucesos.js';
import {BURLA, CAMBIO_DE_RONDA, CELEBRACION, LLEGADA_SEPTIMA_CARTA, PAUSA_ENTRE_ACCIONES, VER_RESULTADO, movimientoReducido, retrasoPorEfecto} from '../ritmo.js';
import {sonar} from '../sonido/motor.js';
import {sonarMezcla} from '../sonido/naipes.js';
import {cargarBaraja, guardarBaraja} from './almacen.js';

const NINGUNA = -1;

// Lo que el jugador abre o elige antes de jugar; cualquier jugada lo cierra
const NADA_A_MEDIAS = {
  elegida: NINGUNA,       // especial que se está a punto de usar
  montonAbierto: false,   // si se ven las especiales de quien tiene el turno
  mirada: null,           // {jugador, indice} de la especial que el crupier explica
};

// Lo que se ve, sea la partida de este dispositivo (juego.js) o una en línea (juegoEnLinea.js): el estado que leen
// los componentes y los relojes del telón y del final. No decide jugadas: recibe la partida ya jugada y la muestra.
// Cada cambio publica un estado nuevo; los anteriores no se modifican nunca.
export function crearEscena({partida = reglas.crearPartida(), enLinea = null, alCambiarPartida = () => {}}) {
  let estado = {
    partida,
    sucesos: crearSucesos(),   // lo que acaba de pasar: un objeto nuevo en cada jugada
    ...NADA_A_MEDIAS,
    enLinea,                   // la sala, si se juega en línea: ver juegoEnLinea.js
    baraja: cargarBaraja(),    // con qué dibujos se ven los números
    cambiandoJugadores: false, // si se ha dejado la mesa para sentar a otros
    reparto: 0,                // cuántas veces se ha repartido, para estrenar los paneles en cada ronda
    cambiandoRonda: false,
    telon: null,               // partida que resume el telón entre rondas
    burla: null,               // {jugador, valor, puntos, retraso} de quien acaba de repetir
    celebracion: null,         // jugador que ha reunido las siete cartas
    podio: false,              // si se ve la pantalla de quien gana por puntos
    foco: null,                // un objeto nuevo pide llevar el foco a los mandos
    subida: null,              // un objeto nuevo pide volver al principio de la página
  };
  const oyentes = new Set();
  let ultimaAccion = 0;
  let finalBloqueadoHasta = 0;   // que nadie pida la revancha antes de ver quién ha ganado
  let relojRonda;
  let relojFinal;

  const leer = () => estado;

  function suscribir(oyente) {
    oyentes.add(oyente);
    return () => oyentes.delete(oyente);
  }

  function publicar(cambios) {
    estado = {...estado, ...cambios};
    if (cambios.partida) alCambiarPartida(estado.partida);
    oyentes.forEach(oyente => oyente());
  }

  // Enseña una jugada y devuelve lo que tarda en verse la especial que lleve
  function mostrar(partida, sucesos, cambios = {}) {
    const {perdida, ganador} = sucesos, retraso = retrasoPorEfecto(sucesos);
    publicar({partida, sucesos, ...NADA_A_MEDIAS, ...cambios, ...(perdida && {burla: {...perdida, retraso}})});
    if (ganador !== null) celebrar(partida.jugadores[ganador], retraso + LLEGADA_SEPTIMA_CARTA);
    return retraso;
  }

  function mostrarReparto(partida, sucesos) {
    cerrarFinal();
    pararRonda();
    mostrar(partida, sucesos, {cambiandoRonda: false, reparto: estado.reparto + 1, foco: {}});
    sonar(sonarMezcla);
  }

  // Pausa mínima entre una acción y otra

  const desdeUltimaAccion = () => Date.now() - ultimaAccion;
  const demasiadoPronto = () => desdeUltimaAccion() < PAUSA_ENTRE_ACCIONES;
  const anotarAccion = (espera = 0) => { ultimaAccion = Date.now() + espera; };

  // Con el teclado, la primera pulsación cierra la burla en vez de jugar
  function burlaDelante() {
    if (!estado.burla) return false;
    if (desdeUltimaAccion() > PAUSA_ENTRE_ACCIONES * 2) cerrarBurla();
    return true;
  }

  // Cambio de ronda: el crupier recoge las cartas, cae el telón y se levanta con la ronda nueva ya repartiéndose

  function programarRonda(accion, ms) {
    clearTimeout(relojRonda);
    relojRonda = setTimeout(accion, ms);
  }

  const pararRonda = () => clearTimeout(relojRonda);

  function pasarTelon(repartir) {
    pararRonda();
    if (movimientoReducido()) return repartir();
    publicar({cambiandoRonda: true});
    programarRonda(() => {
      publicar({telon: estado.partida});
      programarRonda(repartir, CAMBIO_DE_RONDA.repartir);
    }, CAMBIO_DE_RONDA.recoger);
  }

  const quitarTelon = () => publicar({telon: null});
  const cerrarBurla = () => publicar({burla: null});

  // Final de la partida: celebración de las siete cartas o podio de quien gana por puntos

  function celebrar(jugador, espera) {
    cerrarFinal();
    const sinAnimar = movimientoReducido();
    if (!sinAnimar) finalBloqueadoHasta = Date.now() + espera + CELEBRACION.botones;
    relojFinal = setTimeout(() => publicar({celebracion: jugador}), sinAnimar ? 0 : espera);
  }

  function programarPodio(ms = VER_RESULTADO) {
    finalBloqueadoHasta = Infinity;
    relojFinal = setTimeout(() => {
      if (estado.burla) return programarPodio(BURLA.reintento);   // primero termina la burla
      finalBloqueadoHasta = 0;
      publicar({podio: true});
    }, ms);
  }

  const finalBloqueado = () => Date.now() < finalBloqueadoHasta;

  function cerrarFinal() {
    clearTimeout(relojFinal);
    finalBloqueadoHasta = 0;
    if (estado.celebracion || estado.podio) publicar({celebracion: null, podio: false});
  }

  function volverALaMesa() {
    cerrarFinal();
    enfocarMandos();
  }

  const enfocarMandos = () => publicar({foco: {}});

  // Deja la mesa para ir a otra pantalla
  function dejarLaMesa(partida, cambios) {
    pararRonda();
    cerrarFinal();
    mostrar(partida, crearSucesos(), {cambiandoRonda: false, telon: null, burla: null, subida: {}, ...cambios});
  }

  // Cartas especiales

  // Cambia lo que el jugador tiene a medias; lo último que pasó deja de ser reciente
  const cambiarInteraccion = cambios => publicar({sucesos: crearSucesos(), ...cambios});

  const alternarMonton = () => publicar({montonAbierto: !estado.montonAbierto, mirada: null});

  // Pide al crupier que explique una especial de cualquier jugador; la segunda vez, que lo deje
  function mirarEspecial(jugador, indice) {
    const {mirada} = estado, yaMirada = mirada?.jugador === jugador && mirada.indice === indice;
    publicar({mirada: yaMirada ? null : {jugador, indice}});
  }

  function elegirEspecial(indice) {
    if (estado.burla || estado.partida.defensa || demasiadoPronto()) return;
    cambiarInteraccion({...NADA_A_MEDIAS, elegida: indice, foco: {}});
  }

  const cancelarEspecial = () => cambiarInteraccion({...NADA_A_MEDIAS, foco: {}});

  function cambiarBaraja(baraja) {
    guardarBaraja(baraja);
    publicar({baraja});
  }

  return {
    leer, suscribir, publicar, mostrar, mostrarReparto, dejarLaMesa, enfocarMandos,
    demasiadoPronto, anotarAccion, burlaDelante,
    programarRonda, pararRonda, pasarTelon, programarPodio, finalBloqueado, cerrarFinal,
    // lo que los componentes piden igual en los dos modos
    acciones: {alternarMonton, mirarEspecial, elegirEspecial, cancelarEspecial, cambiarBaraja, cerrarBurla, quitarTelon, volverALaMesa},
  };
}
