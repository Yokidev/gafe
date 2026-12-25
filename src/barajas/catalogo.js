import {amanecer} from './amanecer.js';
import {clasica} from './clasica.js';
import {colores} from './colores.js';
import {naipe} from './dibujo.js';
import {fichas} from './fichas.js';
import {solBicolor, solDeco} from './soles.js';
import {supersticiones} from './supersticiones.js';

// Las barajas que se pueden elegir. Solo cambian el dibujo de los números, nunca las reglas.
// "cara" dibuja un valor; en grande admite detalles que en la mano no se verían.
// El identificador se guarda en el navegador: no se debe cambiar
export const BARAJAS = {
  solDeco: {nombre: 'Sol déco', cara: solDeco},
  amanecer: {nombre: 'Amanecer', cara: amanecer},
  solBicolor: {nombre: 'Sol bicolor', cara: solBicolor},
  fichas: {nombre: 'Fichas', cara: fichas},
  colores: {nombre: 'Colores', cara: colores},
  supersticiones: {nombre: 'Supersticiones', cara: supersticiones},
  clasica: {nombre: 'Clásica', cara: clasica},
};

export const IDS_BARAJAS = Object.keys(BARAJAS);
export const BARAJA_INICIAL = IDS_BARAJAS[0];

const dibujadas = new Map();   // los trazados no cambian: basta con calcularlos una vez

export function dibujarCarta(baraja, valor, grande = false) {
  const clave = `${baraja}-${valor}-${grande}`;
  if (!dibujadas.has(clave)) dibujadas.set(clave, naipe(BARAJAS[baraja].cara(valor, grande)));
  return dibujadas.get(clave);
}
