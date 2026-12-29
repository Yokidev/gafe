import {ESTADOS, VALORES} from './reglas.js';
import {ESPECIALES, OBJETIVOS, esEspecial} from './especiales.js';
import {proximaCarta, quitarCarta} from './baraja.js';
import {activarEfecto, cartaMasAlta, tieneEfecto} from './jugador.js';
import {anadirNumero, recibirCarta} from './reparto.js';

const numeroQueFalta = ({partida, yo}) => VALORES.find(valor => !yo.mano.includes(valor) && partida.mazo.includes(valor));
const robables = ({yo, rival}) => rival.mano.filter(valor => !yo.mano.includes(valor));

// Qué hace cada carta especial al usarla. Las funciones reciben {partida, sucesos, yo, rival};
// en las que uno usa para sí mismo, rival es también yo.
// disponible (opcional): si tiene sentido usarla contra ese jugador.
const EFECTOS = {
  escudo: {
    disponible: ({yo}) => !tieneEfecto(yo, 'escudo'),
    aplicar: ({yo}) => activarEfecto(yo, 'escudo'),
  },
  doble: {
    aplicar({yo}) {
      yo.multiplicador *= 2;
      activarEfecto(yo, 'doble');
    },
  },
  vidente: {
    aplicar({partida, sucesos}) {
      const carta = proximaCarta(partida.mazo);
      const descripcion = esEspecial(carta) ? `la especial ${ESPECIALES[carta].nombre}` : `un ${carta}`;
      sucesos.efecto.valor = carta;
      partida.revelacion = ` La próxima carta es ${descripcion}.`;
    },
  },
  segura: {
    disponible: jugada => numeroQueFalta(jugada) !== undefined,
    aplicar(jugada) {
      const {partida, sucesos, yo} = jugada;
      const valor = numeroQueFalta(jugada);
      quitarCarta(partida.mazo, valor);
      partida.mensaje += ` Recibe un ${valor}.`;
      anadirNumero(partida, sucesos, yo, valor);
    },
  },
  descarte: {
    disponible: ({rival}) => rival.mano.length > 0,
    aplicar({partida, sucesos, rival}) {
      const valor = cartaMasAlta(rival.mano);
      Object.assign(sucesos.efecto, {valor, indiceCarta: rival.mano.indexOf(valor)});
      quitarCarta(rival.mano, valor);
      partida.mensaje += ` Fuera su ${valor}.`;
    },
  },
  robo: {
    disponible: jugada => robables(jugada).length > 0,
    aplicar(jugada) {
      const {partida, sucesos, yo, rival} = jugada;
      const valor = cartaMasAlta(robables(jugada));
      quitarCarta(rival.mano, valor);
      partida.mensaje += ` Le quita un ${valor}.`;
      sucesos.victimaDeRobo = partida.jugadores.indexOf(rival);
      anadirNumero(partida, sucesos, yo, valor);
    },
  },
  forzada: {
    aplicar: ({partida, sucesos, rival}) => recibirCarta(partida, sucesos, rival),
  },
  mitad: {
    aplicar({yo, rival}) {
      rival.multiplicador /= 2;
      activarEfecto(rival, 'mitad', yo.nombre);
    },
  },
  cambio: {
    disponible: ({yo, rival}) => yo.mano.length + rival.mano.length > 0,
    aplicar({yo, rival}) {
      [yo.mano, rival.mano] = [rival.mano, yo.mano];
    },
  },
  siesta: {
    disponible: ({rival}) => !tieneEfecto(rival, 'siesta'),
    aplicar: ({yo, rival}) => activarEfecto(rival, 'siesta', yo.nombre),
  },
};

export const aplicarEfecto = (id, jugada) => EFECTOS[id].aplicar(jugada);

// Jugadores a los que quien tiene el turno puede aplicar la carta
export function objetivosDe(partida, id) {
  const yo = partida.jugadores[partida.turno];
  const {objetivo, afectaPlantados} = ESPECIALES[id];
  const {disponible = () => true} = EFECTOS[id];
  return partida.jugadores.filter(rival => {
    const enRonda = rival.estado === ESTADOS.JUEGA || (afectaPlantados && rival.estado === ESTADOS.PLANTADO);
    const permitido = objetivo === OBJETIVOS.TODOS || (rival === yo) === (objetivo === OBJETIVOS.YO);
    return enRonda && permitido && disponible({partida, yo, rival});
  });
}
