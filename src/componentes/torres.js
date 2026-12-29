// Medidas en px de las torres de fichas del podio
export const PUNTOS_POR_FICHA = 10;
export const GATO = {alto: 146 / 120, hundido: .19, luna: 1.75};   // en proporción a su ancho
const ANCHO_DE_ESCRITORIO = 600;

// Una ficha por cada diez puntos; quien ha puntuado algo tiene al menos una
export const fichasDe = total => total ? Math.max(1, Math.round(total / PUNTOS_POR_FICHA)) : 0;

export const altoDeElipse = ancho => ancho * .13;
export const altoDeTorre = (fichas, ancho, grosor = 0) => fichas * grosor + 2 * altoDeElipse(ancho) + 4;

// Reparte la zona entre los puestos. Las fichas adelgazan para todos si alguna torre, con lo que lleva encima, no cabe
export function medirTorres(puestos, {ancho, alto}) {
  const enEscritorio = ancho > ANCHO_DE_ESCRITORIO, solo = puestos.length === 1;
  const columna = solo ? Math.min(ancho / 2, 220) : ancho / puestos.length;
  const rotulo = enEscritorio ? 90 : 70;
  const ficha = Math.min(158, ancho * (solo ? .33 : .2), (alto - rotulo) * .36, columna - Math.min(30, Math.max(14, columna * .2)));
  const gato = solo ? Math.min(150, ancho * .3, alto * .4) : Math.max(Math.min(110, ancho * .168, alto * .25), ficha * .87);
  const corona = Math.max(34, ficha * .58);

  const encima = ({gana, ultimo}) => {
    if (gana) return corona * .75;
    return ultimo ? gato * (GATO.alto + .14) : 0;   // la luna asoma por encima del gato
  };
  const cabe = puesto => (alto - rotulo - encima(puesto) - altoDeTorre(0, ficha)) / Math.max(1, fichasDe(puesto.total));
  const grosor = Math.max(3, Math.min(enEscritorio ? 17 : 13, ...puestos.map(cabe)));
  return {columna, ficha, grosor, gato, corona};
}
