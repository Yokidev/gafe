import {FASES} from '../nucleo/reglas.js';
import * as reglas from '../nucleo/partida.js';
import {crearSucesos} from '../nucleo/sucesos.js';
import {BURLA, CAMBIO_DE_RONDA, CELEBRACION, LLEGADA_SEPTIMA_CARTA, PAUSA_ENTRE_ACCIONES, REPARTO, VER_RESULTADO, movimientoReducido, retrasoPorEfecto} from '../ritmo.js';
import {silenciar, sonar} from '../sonido/motor.js';
import {sonarMezcla} from '../sonido/naipes.js';
import {cargarBaraja, cargarPartida, guardarBaraja, guardarPartida} from './almacen.js';

export const NINGUNA = -1;

// Lo que el jugador abre o elige antes de jugar; cualquier jugada lo cierra
const NADA_A_MEDIAS = {
  elegida: NINGUNA,       // especial que se está a punto de usar
  montonAbierto: false,   // si se ven las especiales de quien tiene el turno
  mirada: null,           // {jugador, indice} de la especial que el crupier explica
};

// Estado del juego fuera de React: la partida, lo que el jugador tiene a medias y los relojes de la ronda.
// Cada cambio publica un estado nuevo; los anteriores no se modifican nunca.
export function crearJuego() {
  let estado = {
    partida: cargarPartida() ?? reglas.crearPartida(),
    sucesos: crearSucesos(),   // lo que acaba de pasar: un objeto nuevo en cada jugada
    ...NADA_A_MEDIAS,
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
    if (cambios.partida) guardarPartida(estado.partida);
    oyentes.forEach(oyente => oyente());
  }

  // Aplica una regla a una copia de la partida y publica el resultado con sus sucesos
  function aplicar(regla, cambios = {}) {
    const partida = structuredClone(estado.partida);
    const sucesos = regla(partida) ?? crearSucesos();
    const {perdida, ganador} = sucesos, retraso = retrasoPorEfecto(sucesos);
    publicar({partida, sucesos, ...NADA_A_MEDIAS, ...cambios, ...(perdida && {burla: {...perdida, retraso}})});
    if (ganador !== null) celebrar(partida.jugadores[ganador], retraso + LLEGADA_SEPTIMA_CARTA);
    return retraso;
  }

  // Cambia lo que el jugador tiene a medias; lo último que pasó deja de ser reciente
  const cambiarInteraccion = cambios => publicar({sucesos: crearSucesos(), ...cambios});

  const enfocarMandos = () => publicar({foco: {}});

  const enFase = fase => estado.partida.fase === fase;
  const desdeUltimaAccion = () => Date.now() - ultimaAccion;
  const demasiadoPronto = () => desdeUltimaAccion() < PAUSA_ENTRE_ACCIONES;

  function iniciar() {
    silenciar(estado.partida.mudo);
    if (enFase(FASES.RONDA_TERMINADA)) programarCambioDeRonda();
  }

  // Acciones de la mesa, con una pausa mínima entre una y otra

  function actuar({jugando}, accion) {
    if (estado.burla) {   // con el teclado, la primera pulsación cierra la burla
      if (desdeUltimaAccion() > PAUSA_ENTRE_ACCIONES * 2) cerrarBurla();
      return;
    }
    if (Date.now() < finalBloqueadoHasta || enFase(FASES.JUGANDO) !== jugando || demasiadoPronto()) return;
    ultimaAccion = Date.now();
    accion();
    enfocarMandos();
  }

  function jugar(regla) {
    aplicar(regla);
    if (enFase(FASES.RONDA_TERMINADA)) programarCambioDeRonda();
    else if (enFase(FASES.FINAL) && estado.sucesos.ganador === null) programarPodio();
  }

  const pedirCarta = () => actuar({jugando: true}, () => jugar(reglas.pedirCarta));

  const plantarse = () => actuar({jugando: true}, () => {
    if (reglas.jugadorActual(estado.partida).mano.length) jugar(reglas.plantarse);
  });

  // Revancha al final de la partida; entre rondas, solo ahorra la espera
  const seguir = () => actuar({jugando: false}, () => {
    if (enFase(FASES.FINAL)) empezarPartida();
    else if (!estado.cambiandoRonda) cambiarRonda();
  });

  // Cartas especiales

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

  function usarEspecial(indiceRival) {
    const {elegida} = estado;
    resolver(partida => reglas.usarEspecial(partida, elegida, indiceRival));
  }

  function responderDefensa(seProtege) {
    if (demasiadoPronto()) return;   // que un doble clic no responda por el rival
    resolver(partida => reglas.responderDefensa(partida, seProtege));
  }

  function resolver(regla) {
    ultimaAccion = Date.now() + aplicar(regla, {foco: {}});
  }

  // Rondas

  const empezarPartida = () => repartirRonda(reglas.empezarPartida);

  function repartirRonda(empezar) {
    cerrarFinal();
    clearTimeout(relojRonda);
    ultimaAccion = Date.now() + REPARTO.espera + REPARTO.entreCartas * (estado.partida.nombres.length - 1);
    aplicar(empezar, {cambiandoRonda: false, reparto: estado.reparto + 1, foco: {}});
    sonar(sonarMezcla);
  }

  // Cuando nadie puede pedir más, se deja ver el resultado y se pasa solo a la ronda siguiente
  function programarCambioDeRonda(ms = VER_RESULTADO) {
    clearTimeout(relojRonda);
    relojRonda = setTimeout(() => {
      if (estado.burla) programarCambioDeRonda(BURLA.reintento);   // primero termina la burla
      else cambiarRonda();
    }, ms);
  }

  // El crupier recoge las cartas, cae el telón y se levanta con la ronda nueva ya repartiéndose
  function cambiarRonda() {
    clearTimeout(relojRonda);
    if (movimientoReducido()) return repartirSiguiente();
    publicar({cambiandoRonda: true});
    relojRonda = setTimeout(() => {
      publicar({telon: estado.partida});
      relojRonda = setTimeout(repartirSiguiente, CAMBIO_DE_RONDA.repartir);
    }, CAMBIO_DE_RONDA.recoger);
  }

  const repartirSiguiente = () => repartirRonda(reglas.iniciarRonda);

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

  function cerrarFinal() {
    clearTimeout(relojFinal);
    finalBloqueadoHasta = 0;
    if (estado.celebracion || estado.podio) publicar({celebracion: null, podio: false});
  }

  function volverALaMesa() {
    cerrarFinal();
    enfocarMandos();
  }

  // Partida y jugadores. Lo que hace perder la partida lo confirma antes Opciones.jsx

  function reiniciar() {
    empezarPartida();
    publicar({subida: {}});
  }

  const cambiarJugadores = () => dejarLaMesa({cambiandoJugadores: true});
  const salir = () => dejarLaMesa({cambiandoJugadores: false});   // a la portada

  function dejarLaMesa({cambiandoJugadores}) {
    clearTimeout(relojRonda);
    cerrarFinal();
    aplicar(partida => { partida.fase = FASES.CONFIGURACION; }, {cambiandoJugadores, cambiandoRonda: false, subida: {}});
  }

  const cambiarNombres = nombres => publicar({partida: {...estado.partida, nombres}});

  const renombrarJugador = (indice, nombre) => cambiarNombres(estado.partida.nombres.with(indice, nombre));
  const anadirJugador = () => cambiarNombres([...estado.partida.nombres, '']);
  const quitarJugador = indice => cambiarNombres(estado.partida.nombres.toSpliced(indice, 1));

  function cambiarBaraja(baraja) {
    guardarBaraja(baraja);
    publicar({baraja});
  }

  function alternarSonido() {
    const mudo = !estado.partida.mudo;
    silenciar(mudo);
    publicar({partida: {...estado.partida, mudo}});
  }

  return {
    leer, suscribir, iniciar,
    pedirCarta, plantarse, seguir,
    alternarMonton, mirarEspecial, elegirEspecial, cancelarEspecial, usarEspecial, responderDefensa,
    empezarPartida, reiniciar, cambiarJugadores, salir,
    renombrarJugador, anadirJugador, quitarJugador, cambiarBaraja, alternarSonido,
    cerrarBurla, quitarTelon, volverALaMesa,
  };
}
