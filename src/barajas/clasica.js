import {indice, numero, rojoONegro} from './dibujo.js';

export function clasica(valor, grande) {
  const color = rojoONegro(valor);
  return indice(valor, {letra: grande ? 14 : 28, color}) + numero(valor, {y: 90, letra: 60, color});
}
