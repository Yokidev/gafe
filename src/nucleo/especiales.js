// A quién puede aplicarse una carta especial
export const OBJETIVOS = Object.freeze({YO: 'yo', RIVAL: 'rival', TODOS: 'todos'});

// afectaPlantados: también vale contra quien ya se ha plantado.
// resumen: lo que dice el crupier en la mesa, en una frase; descripcion: la regla completa, para la guía.
// Los ids se guardan en las partidas: no deben cambiar.
export const ESPECIALES = {
  escudo: {
    nombre: 'Escudo',
    objetivo: OBJETIVOS.YO,
    resumen: 'Te salva una vez si repites número.',
    descripcion: 'La próxima vez que repitas número en esta ronda, esa carta se descarta y no pierdes nada. Si te plantas con él, te protege de una especial.',
  },
  doble: {
    nombre: 'Doble',
    objetivo: OBJETIVOS.YO,
    resumen: 'Tus puntos de la ronda valen el doble.',
    descripcion: 'Tus puntos de esta ronda valen el doble si no repites.',
  },
  vidente: {
    nombre: 'Vidente',
    objetivo: OBJETIVOS.YO,
    resumen: 'Descubre la próxima carta de la baraja.',
    descripcion: 'Descubre cuál es la próxima carta de la baraja.',
  },
  segura: {
    nombre: 'Carta segura',
    objetivo: OBJETIVOS.YO,
    resumen: 'Recibes el número más bajo que te falte.',
    descripcion: 'Recibes de la baraja el número más bajo que te falte.',
  },
  descarte: {
    nombre: 'Descarte',
    objetivo: OBJETIVOS.TODOS,
    afectaPlantados: true,
    resumen: 'Elimina la carta más alta de un jugador.',
    descripcion: 'Elimina la carta más alta de un jugador: de un rival, o tuya si te da miedo repetirla.',
  },
  robo: {
    nombre: 'Robo',
    objetivo: OBJETIVOS.RIVAL,
    afectaPlantados: true,
    resumen: 'Le quitas a un rival su carta más alta que no tengas.',
    descripcion: 'Le quitas a un rival su carta más alta que tú no tengas.',
  },
  forzada: {
    nombre: 'Carta forzada',
    objetivo: OBJETIVOS.RIVAL,
    afectaPlantados: true,
    resumen: 'Un rival saca una carta ahora mismo.',
    descripcion: 'Un rival tiene que sacar una carta ahora mismo, con todas sus consecuencias.',
  },
  mitad: {
    nombre: 'Mitad',
    objetivo: OBJETIVOS.RIVAL,
    afectaPlantados: true,
    resumen: 'Los puntos de un rival valen la mitad.',
    descripcion: 'Los puntos de un rival valen la mitad en esta ronda.',
  },
  cambio: {
    nombre: 'Cambiazo',
    objetivo: OBJETIVOS.RIVAL,
    afectaPlantados: true,
    resumen: 'Cambias tus números con los de un rival.',
    descripcion: 'Intercambias todas tus cartas de números con las de un rival.',
  },
  siesta: {
    nombre: 'Siesta',
    objetivo: OBJETIVOS.RIVAL,
    resumen: 'Un rival pierde su próximo turno.',
    descripcion: 'Un rival pierde su próximo turno.',
  },
};

export const IDS_ESPECIALES = Object.keys(ESPECIALES);
export const esEspecial = carta => carta in ESPECIALES;
