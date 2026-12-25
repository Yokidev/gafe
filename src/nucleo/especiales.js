// A quién puede aplicarse una carta especial
export const OBJETIVOS = Object.freeze({YO: 'yo', RIVAL: 'rival', TODOS: 'todos'});

// afectaPlantados: también vale contra quien ya se ha plantado.
// Los ids se guardan en las partidas: no deben cambiar.
export const ESPECIALES = {
  escudo: {
    nombre: 'Escudo',
    objetivo: OBJETIVOS.YO,
    descripcion: 'La próxima vez que repitas número en esta ronda, esa carta se descarta y no pierdes nada. Si te plantas con él, te protege de una especial.',
  },
  doble: {
    nombre: 'Doble',
    objetivo: OBJETIVOS.YO,
    descripcion: 'Tus puntos de esta ronda valen el doble si no repites.',
  },
  vidente: {
    nombre: 'Vidente',
    objetivo: OBJETIVOS.YO,
    descripcion: 'Descubre cuál es la próxima carta de la baraja.',
  },
  segura: {
    nombre: 'Carta segura',
    objetivo: OBJETIVOS.YO,
    descripcion: 'Recibes de la baraja el número más bajo que te falte.',
  },
  descarte: {
    nombre: 'Descarte',
    objetivo: OBJETIVOS.TODOS,
    afectaPlantados: true,
    descripcion: 'Elimina la carta más alta de un jugador: de un rival, o tuya si te da miedo repetirla.',
  },
  robo: {
    nombre: 'Robo',
    objetivo: OBJETIVOS.RIVAL,
    afectaPlantados: true,
    descripcion: 'Le quitas a un rival su carta más alta que tú no tengas.',
  },
  forzada: {
    nombre: 'Carta forzada',
    objetivo: OBJETIVOS.RIVAL,
    afectaPlantados: true,
    descripcion: 'Un rival tiene que sacar una carta ahora mismo, con todas sus consecuencias.',
  },
  mitad: {
    nombre: 'Mitad',
    objetivo: OBJETIVOS.RIVAL,
    afectaPlantados: true,
    descripcion: 'Los puntos de un rival valen la mitad en esta ronda.',
  },
  cambio: {
    nombre: 'Cambiazo',
    objetivo: OBJETIVOS.RIVAL,
    afectaPlantados: true,
    descripcion: 'Intercambias todas tus cartas de números con las de un rival.',
  },
  siesta: {
    nombre: 'Siesta',
    objetivo: OBJETIVOS.RIVAL,
    descripcion: 'Un rival pierde su próximo turno.',
  },
};

export const IDS_ESPECIALES = Object.keys(ESPECIALES);
export const esEspecial = carta => carta in ESPECIALES;
