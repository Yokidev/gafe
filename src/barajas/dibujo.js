// Piezas con las que se dibujan los números. Todas devuelven SVG en texto sobre un naipe de 100×142

export const PAPEL = '#fbfaf6', LATON = '#e3c27a';
const ROJO = '#a3182b', NEGRO = '#16201c';

export const serie = (cuantos, f) => Array.from({length: cuantos}, (_, i) => f(i)).join('');

const redondo = x => Math.round(x * 10) / 10;

// Rojo los impares y negro los pares, como en una baraja de siempre
export const rojoONegro = valor => valor % 2 ? ROJO : NEGRO;

export function mezclar(color, otro, cuanto) {
  const canal = (c, i) => parseInt(c.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map(i => Math.round(canal(color, i) * (1 - cuanto) + canal(otro, i) * cuanto).toString(16).padStart(2, '0')).join('');
}

export const numero = (valor, {x = 50, y, letra, color}) =>
  `<text x="${x}" y="${y}" font-size="${letra}" fill="${color}" text-anchor="middle">${valor}</text>`;

// El número de la esquina se lee aunque la siguiente carta tape esta; el 10 se estrecha para que quepa
export function indice(valor, {x = 7, y = 5, letra, color}) {
  const estrecho = valor === 10 ? ` textLength="${redondo(letra * .92)}" lengthAdjust="spacingAndGlyphs"` : '';
  return `<text x="${x}" y="${redondo(letra * .8 + y)}" font-size="${letra}" fill="${color}"${estrecho}>${valor}</text>`;
}

export const circulo = (x, y, radio, color) => `<circle cx="${redondo(x)}" cy="${redondo(y)}" r="${redondo(radio)}" fill="${color}"/>`;

export const marco = color => `<rect x="5" y="5" width="90" height="132" rx="5" fill="none" stroke="${color}" stroke-width="1.6"/>`;

// Rayo de sol: un trozo de corona circular. Los ángulos van en radianes; -PI es la izquierda y 0 la derecha
export function rayo({x, y, desde, hasta, dentro, fuera, color}) {
  const punto = (angulo, radio) => `${redondo(x + Math.cos(angulo) * radio)} ${redondo(y + Math.sin(angulo) * radio)}`;
  return `<path fill="${color}" d="M${punto(desde, dentro)}L${punto(desde, fuera)}A${fuera} ${fuera} 0 0 1 ${punto(hasta, fuera)}L${punto(hasta, dentro)}A${dentro} ${dentro} 0 0 0 ${punto(desde, dentro)}Z"/>`;
}

// Fondo de color hasta un borde de papel, que recorta lo que se salga del dibujo
export const aSangre = (color, dibujo = '') =>
  `<svg x="4" y="4" width="92" height="134" viewBox="4 4 92 134"><rect x="4" y="4" width="92" height="134" fill="${color}"/>${dibujo}</svg><rect class="filo" x="3.5" y="3.5" width="93" height="135" rx="7.5" fill="none" stroke="${PAPEL}" stroke-width="5"/>`;

// El naipe entero. "papel" y "filo" cambian de color cuando la carta se repite (cartas.css)
export const naipe = dibujo =>
  `<svg viewBox="0 0 100 142" aria-hidden="true"><rect class="papel" x=".75" y=".75" width="98.5" height="140.5" rx="9" fill="${PAPEL}" stroke="#b9b2a0" stroke-width="1.5"/>${dibujo}</svg>`;
