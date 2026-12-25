import {indice, marco, numero, rayo, rojoONegro, serie} from './dibujo.js';

// Sol déco: un sol en el borde de abajo con tantos rayos como vale la carta

// El color de cada hora, del alba (1) a la noche (10): el principal y el de los rayos alternos
const HORAS = {
  1: ['#3b3f94', '#9aa0dc'],
  2: ['#6f3c96', '#c79be0'],
  3: ['#b8336f', '#f2a0bd'],
  4: ['#bd4710', '#f5a35c'],
  5: ['#8f6100', '#f2c230'],
  6: ['#1f74b0', '#8ccaf0'],
  7: ['#11766f', '#79c9bd'],
  8: ['#bf2318', '#f58a5a'],
  9: ['#76204a', '#d0789c'],
  10: ['#15182c', '#e3c27a'],
};
const ORO = '#c9a04e';

export function solDeco(valor, grande) {
  const [color, claro] = HORAS[valor];
  return sol(valor, grande, {color, claro, centro: claro, borde: color});
}

export function solBicolor(valor, grande) {
  const color = rojoONegro(valor);
  return sol(valor, grande, {color, claro: ORO, centro: color, borde: ORO});
}

const SUELO = 137;

function sol(valor, grande, {color, claro, centro, borde}) {
  const paso = Math.PI / valor, hueco = valor === 1 ? .9 : Math.min(paso * .22, .12);
  const rayos = serie(valor, i => rayo({
    x: 50, y: SUELO, dentro: 17, fuera: 43, color: i % 2 ? claro : color,
    desde: -Math.PI + i * paso + hueco, hasta: -Math.PI + (i + 1) * paso - hueco,
  }));
  const disco = `<path fill="${centro}" d="M37 ${SUELO}A13 13 0 0 1 63 ${SUELO}Z"/>`;
  return grande
    ? marco(borde) + rayos + disco + indice(valor, {x: 12, y: 11, letra: 16, color}) + numero(valor, {y: 83, letra: valor === 10 ? 62 : 68, color})
    : rayos + disco + indice(valor, {letra: 28, color}) + numero(valor, {x: 56, y: 82, letra: 56, color});
}
