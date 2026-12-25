import {PAPEL, aSangre, circulo, indice, mezclar, numero, rayo, serie} from './dibujo.js';

// Cuanto más vale la carta, más grande es el sol y más claro el cielo
const CIELO = {1: '#12163a', 2: '#2c3178', 3: '#573492', 4: '#8a3590', 5: '#b32f6c', 6: '#c22f35', 7: '#c4500f', 8: '#ee9420', 9: '#f9c22b', 10: '#fff0bd'};
const PRIMERO_DE_DIA = 8;

export function amanecer(valor, grande) {
  const cielo = CIELO[valor], esDeDia = valor >= PRIMERO_DE_DIA, color = esDeDia ? '#1c1410' : PAPEL;
  const y = 142 - valor * 1.3, radio = 7 + valor * 1.9;
  const luz = mezclar(cielo, '#ffffff', esDeDia ? .5 : .07 + valor * .017);
  const paso = Math.PI / valor, abertura = Math.min(paso, 1) * .27;
  const rayos = serie(valor, i => {
    const centro = -Math.PI + (i + .5) * paso;
    return rayo({x: 50, y, dentro: 0, fuera: 170, color: luz, desde: centro - abertura, hasta: centro + abertura});
  });
  return aSangre(cielo, rayos + circulo(50, y, radio + 4, cielo) + circulo(50, y, radio, colorDelSol(valor)))
    + indice(valor, {...(grande ? {x: 11, y: 10, letra: 20} : {x: 8, y: 6, letra: 30}), color})
    + numero(valor, {x: grande ? 50 : 54, y: 87, letra: valor === 10 ? 58 : 66, color});
}

function colorDelSol(valor) {
  if (valor === 10) return '#f08a00';   // sobre un cielo casi blanco
  return valor >= PRIMERO_DE_DIA ? '#fff3c4' : mezclar('#e8663a', '#ffdf7a', valor / 7);
}
