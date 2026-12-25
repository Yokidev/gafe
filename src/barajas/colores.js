import {PAPEL, aSangre, indice, numero, serie} from './dibujo.js';

// Del frío al negro: cuanto más alto el número, más fácil es repetirlo
const COLOR = {1: '#1f7a94', 2: '#2166b0', 3: '#3d49a8', 4: '#653aa0', 5: '#8f2f8c', 6: '#b32a68', 7: '#c4263b', 8: '#b4511a', 9: '#8a1717', 10: '#17171c'};

export function colores(valor, grande) {
  const [ancha, normal] = grande ? [66, 80] : [58, 66];
  return aSangre(COLOR[valor])
    + indice(valor, {...(grande ? {x: 13, y: 11, letra: 20} : {x: 8, y: 6, letra: 30}), color: PAPEL})
    + numero(valor, {y: grande ? 98 : 102, letra: valor === 10 ? ancha : normal, color: PAPEL})
    + (grande ? copias(valor) : '');
}

// Una marca por cada copia que hay en la baraja
const copias = valor => serie(valor, i => `<rect x="${51 - valor * 3.6 + i * 7.2}" y="119" width="5.2" height="9" rx="1" fill="${PAPEL}"/>`);
