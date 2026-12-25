import {LATON, circulo, indice, rojoONegro} from './dibujo.js';

// Dónde va cada ficha: tantas como vale la carta, que son también las copias que hay en la baraja
const I = 31, C = 50, D = 69;
const SITIOS = {
  1: [[C, 71]],
  2: [[C, 42], [C, 100]],
  3: [[C, 39], [C, 71], [C, 103]],
  4: [[I, 42], [D, 42], [I, 100], [D, 100]],
  5: [[I, 42], [D, 42], [C, 71], [I, 100], [D, 100]],
  6: [[I, 39], [D, 39], [I, 71], [D, 71], [I, 103], [D, 103]],
  7: [[I, 39], [D, 39], [C, 55], [I, 71], [D, 71], [I, 103], [D, 103]],
  8: [[I, 39], [D, 39], [C, 55], [I, 71], [D, 71], [C, 87], [I, 103], [D, 103]],
  9: [[I, 38], [D, 38], [I, 60], [D, 60], [C, 71], [I, 82], [D, 82], [I, 104], [D, 104]],
  10: [[I, 38], [D, 38], [C, 49], [I, 60], [D, 60], [I, 82], [D, 82], [C, 93], [I, 104], [D, 104]],
};

const radioDe = valor => valor === 1 ? 20 : valor < 4 ? 12.5 : valor < 7 ? 9.5 : 8.5;

export function fichas(valor, grande) {
  const color = rojoONegro(valor), radio = radioDe(valor);
  const esquina = indice(valor, {x: 6, letra: grande ? 25 : 32, color});
  if (grande) return esquina + `<g transform="rotate(180 50 71)">${esquina}</g>` + SITIOS[valor].map(([x, y]) => ficha(x, y, radio, color)).join('');
  // en pequeño, lisas y apartadas del número de la esquina
  return esquina + SITIOS[valor].map(([x, y]) => circulo(x + 9, y * .92 + 20, radio, color)).join('');
}

const ficha = (x, y, radio, color) => circulo(x, y, radio, color)
  + `<circle cx="${x}" cy="${y}" r="${radio * .8}" fill="none" stroke="${LATON}" stroke-width="${radio * .3}" stroke-dasharray="${radio * .8 * Math.PI / 6}"/>`;
