import {FASES} from '../nucleo/reglas.js';
import {aQuienLeToca, crearPartida, jugadorActual} from '../nucleo/partida.js';
import {ACCIONES, PIDE, RESPONDE, desempaquetarSucesos} from '../red/protocolo.js';
import {SIN_SERVIDOR, crearConexion} from '../red/conexion.js';
import {ENTRE_JUGADAS, REPARTO, VER_RESULTADO} from '../ritmo.js';
import {silenciar} from '../sonido/motor.js';
import {crearEscena} from './escena.js';

const MAX_ATRASADAS = 4;   // con más jugadas por ver (la pestaña estaba oculta) se salta a la última

// Partida en una sala. Tiene la misma forma que crearJuego(), así que los componentes no notan la diferencia:
// las acciones se piden a la sala y lo que ella contesta se va enseñando, jugada a jugada.
// En el estado, "enLinea" es {codigo, tu, anfitrion, asientos, conectado, vence, error}.
export function crearJuegoEnLinea({codigo, nombre, ficha, mudo, alEntrar, alSalir}) {
  const escena = crearEscena({
    partida: enEspera(),
    enLinea: {codigo, tu: -1, anfitrion: -1, asientos: [], conectado: false, vence: null, error: null},
  });
  const {leer, publicar} = escena;
  const porVer = [];         // vistas que esperan a que termine lo que hay en pantalla
  let vista = null;          // la que se está enseñando
  let ultima = null;         // la última recibida
  let ocupado = false;
  let relojCola;
  let presentacion = {tipo: PIDE.ENTRAR, nombre, ficha};

  const conexion = crearConexion(codigo, {
    alAbrir: () => conexion.enviar(presentacion),
    alRecibir: recibir,
    alCortarse,
  });

  function enEspera() {
    return {...crearPartida(), mudo};
  }

  const cambiarSala = cambios => publicar({enLinea: {...leer().enLinea, ...cambios}});

  // Una vez dentro se intenta volver; si ni siquiera se ha llegado a entrar, se avisa
  function alCortarse() {
    if (ultima) return cambiarSala({conectado: false});
    conexion.cerrar();
    alEntrar({error: SIN_SERVIDOR});
  }

  // Lo que manda la sala

  function recibir(mensaje) {
    if (mensaje.tipo === RESPONDE.ERROR) {
      cambiarSala({conectado: false, error: mensaje.motivo});
      return alEntrar({error: mensaje.motivo});
    }
    const {tu, anfitrion, asientos, restante} = mensaje, primera = !ultima;
    presentacion = {...presentacion, ficha: mensaje.ficha};
    cambiarSala({tu, anfitrion, asientos, conectado: true, vence: restante === null ? null : Date.now() + restante});
    if (primera || mensaje.jugada !== ultima.jugada || !mensaje.partida !== !ultima.partida) porVer.push(mensaje);
    ultima = mensaje;
    if (primera) alEntrar({ficha: mensaje.ficha});
    verSiguiente();
  }

  // Enseña una vista cada vez, y espera a que se vea antes de pasar a la siguiente
  function verSiguiente() {
    if (ocupado || leer().burla || !porVer.length) return;
    if (porVer.length > MAX_ATRASADAS) porVer.splice(0, porVer.length - 1);
    const anterior = vista, atrasada = vista && porVer[0].jugada > vista.jugada + 1;
    vista = porVer.shift();
    const partida = vista.partida && {...vista.partida, mudo};
    if (!partida) escena.dejarLaMesa(enEspera(), {});
    else if (!vista.sucesos || atrasada || !anterior) ponerAlDia(partida, anterior);
    else if (!anterior.partida || anterior.partida.fase === FASES.FINAL) repartir(partida);
    else if (partida.ronda !== anterior.partida.ronda) {
      esperar();   // hasta que caiga el telón
      escena.pasarTelon(() => repartir(partida));
    }
    else jugada(partida);
  }

  function esperar(ms) {
    ocupado = true;
    clearTimeout(relojCola);
    if (ms !== undefined) relojCola = setTimeout(seguirViendo, ms);
  }

  function seguirViendo() {
    ocupado = false;
    verSiguiente();
  }

  // Sin jugada que representar: se acaba de entrar, se ha recargado o se ha perdido alguna por el camino
  function ponerAlDia(partida, anterior) {
    escena.cerrarFinal();
    escena.pararRonda();
    const otroReparto = anterior?.partida?.ronda !== partida.ronda;
    publicar({cambiandoRonda: false, reparto: leer().reparto + (otroReparto ? 1 : 0)});
    escena.mostrar(partida, desempaquetarSucesos(null), enfoque(partida));
  }

  function repartir(partida) {
    esperar(REPARTO.espera + REPARTO.entreCartas * partida.jugadores.length);
    escena.mostrarReparto(partida, desempaquetarSucesos(vista.sucesos));
  }

  function jugada(partida) {
    const sucesos = desempaquetarSucesos(vista.sucesos);
    const retraso = escena.mostrar(partida, sucesos, enfoque(partida));
    escena.anotarAccion(retraso);
    if (partida.fase === FASES.FINAL && sucesos.ganador === null) escena.programarPodio();
    esperar(partida.fase === FASES.RONDA_TERMINADA ? VER_RESULTADO : retraso + ENTRE_JUGADAS);
  }

  const enfoque = partida => aQuienLeToca(partida) === leer().enLinea.tu ? {foco: {}} : {};

  function cerrarBurla() {
    escena.acciones.cerrarBurla();
    verSiguiente();
  }

  // Lo que pide el jugador. La sala decide: aquí solo se evita pedir lo que no toca

  function jugar(accion, datos) {
    if (escena.burlaDelante()) return verSiguiente();
    if (porVer.length || escena.demasiadoPronto()) return;
    const {partida, enLinea} = leer();
    if (aQuienLeToca(partida) !== enLinea.tu) return;
    escena.anotarAccion();
    conexion.enviar({tipo: PIDE.JUGAR, jugada: vista.jugada, accion, ...datos});
  }

  const pedirCarta = () => jugar(ACCIONES.PEDIR);
  const plantarse = () => { if (jugadorActual(leer().partida).mano.length) jugar(ACCIONES.PLANTARSE); };
  const usarEspecial = indiceRival => jugar(ACCIONES.ESPECIAL, {indiceCarta: leer().elegida, indiceRival});
  const responderDefensa = seProtege => jugar(ACCIONES.DEFENSA, {seProtege});

  function empezarPartida() {
    if (!escena.finalBloqueado()) conexion.enviar({tipo: PIDE.EMPEZAR});
  }

  // Al acabar una partida, volver a la sala de espera deja entrar a más gente
  const cambiarJugadores = () => conexion.enviar({tipo: PIDE.REUNIR});

  function salir() {
    conexion.enviar({tipo: PIDE.SALIR});
    cerrar();
    alSalir();
  }

  function cerrar() {
    clearTimeout(relojCola);
    escena.pararRonda();
    escena.cerrarFinal();
    conexion.cerrar();
  }

  function alternarSonido() {
    mudo = !mudo;
    silenciar(mudo);
    publicar({partida: {...leer().partida, mudo}});
  }

  return {
    leer, suscribir: escena.suscribir, cerrar, ...escena.acciones, cerrarBurla,
    pedirCarta, plantarse, usarEspecial, responderDefensa,
    seguir: empezarPartida, empezarPartida, cambiarJugadores, salir, alternarSonido,
  };
}
