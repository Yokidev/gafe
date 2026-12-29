import {indice, rojoONegro} from './dibujo.js';

// También la lleva el gato del podio
export const CARA_DE_GATO = '<path fill="#16201c" d="M6 3l12 8c4-1 8-1 12 0l12-8v23c0 11-8 19-18 19S6 37 6 26z"/><path fill="#ffd23f" d="M10 24c4-5 9-3 11 2-4 3-9 2-11-2zM38 24c-4-5-9-3-11 2 4 3 9 2 11-2z"/><path stroke="#16201c" stroke-width="2.2" stroke-linecap="round" d="M16 21v6M32 21v6"/><path fill="#e88a98" d="M21 32h6l-3 3.5z"/><path stroke="#fbfaf6" stroke-width="1.3" stroke-linecap="round" d="M17 34L8 32M17 37l-8 2M31 34l9-2M31 37l8 2"/>';

// Amuletos y malos augurios que esconden su número: tres cerillas, cuatro hojas, ocho patas, diez peldaños...
// (viewBox 0 0 48 48)
const AUGURIOS = {
  1: {
    nombre: 'Mal de ojo',
    dibujo: '<circle cx="24" cy="24" r="21" fill="#1d3f9b"/><circle cx="24" cy="24" r="14.5" fill="#fff"/><circle cx="24" cy="24" r="9.5" fill="#62aee6"/><circle cx="24" cy="24" r="4.8" fill="#16201c"/>',
  },
  2: {
    nombre: 'Par de unos',
    dibujo: '<g transform="rotate(-12 15 28)"><rect x="4" y="17" width="22" height="22" rx="4" fill="#a3182b"/><circle cx="15" cy="28" r="3.8" fill="#fff"/></g><g transform="rotate(14 33 18)"><rect x="22" y="7" width="22" height="22" rx="4" fill="#16201c"/><circle cx="33" cy="18" r="3.8" fill="#fff"/></g>',
  },
  3: {
    nombre: 'Tres cerillas',
    dibujo: '<path stroke="#c9a04e" stroke-width="4" stroke-linecap="round" d="M11 45L13 19M24 45V19M37 45L35 19"/><path fill="#e2701e" d="M24 1c6 7 8 11 8 15a8 8 0 0 1-16 0c0-4 5-7 8-15z"/><path fill="#ffd23f" d="M24 10c3 3 4 5 4 7a4 4 0 0 1-8 0c0-2 3-4 4-7z"/><circle cx="13" cy="17" r="4.2" fill="#a3182b"/><circle cx="35" cy="17" r="4.2" fill="#a3182b"/>',
  },
  4: {
    nombre: 'Trébol',
    dibujo: '<path fill="none" stroke="#1e5a24" stroke-width="3" stroke-linecap="round" d="M24 22C25 33 28 40 34 45"/><path transform="rotate(45 24 22)" fill="#2e7d32" d="M24 22C14 17 13 7 19 5c3-1 5 1 5 3 0-2 2-4 5-3 6 2 5 12-5 17z"/><path transform="rotate(135 24 22)" fill="#2e7d32" d="M24 22C14 17 13 7 19 5c3-1 5 1 5 3 0-2 2-4 5-3 6 2 5 12-5 17z"/><path transform="rotate(225 24 22)" fill="#2e7d32" d="M24 22C14 17 13 7 19 5c3-1 5 1 5 3 0-2 2-4 5-3 6 2 5 12-5 17z"/><path transform="rotate(315 24 22)" fill="#2e7d32" d="M24 22C14 17 13 7 19 5c3-1 5 1 5 3 0-2 2-4 5-3 6 2 5 12-5 17z"/>',
  },
  5: {
    nombre: 'Jamsa',
    dibujo: '<path fill="#1d6f8c" d="M12 25V11a3.7 3.7 0 0 1 7.4 0V6a4.6 4.6 0 0 1 9.2 0v5a3.7 3.7 0 0 1 7.4 0v14c1-5 9-6 10-1-3 1-4 4-5 8-3 9-9 14-17 14S10 41 7 32c-1-4-2-7-5-8 1-5 9-4 10 1z"/><path fill="#fff" d="M14 30c6-8 14-8 20 0-6 8-14 8-20 0z"/><circle cx="24" cy="30" r="4" fill="#16201c"/>',
  },
  6: {
    nombre: 'Herradura',
    dibujo: '<path fill="none" stroke="#59636b" stroke-width="10" stroke-linecap="round" d="M11 40C4 24 9 9 24 9s20 15 13 31"/><circle cx="9.5" cy="33" r="2" fill="#fff"/><circle cx="9" cy="22" r="2" fill="#fff"/><circle cx="16" cy="11.8" r="2" fill="#fff"/><circle cx="32" cy="11.8" r="2" fill="#fff"/><circle cx="39" cy="22" r="2" fill="#fff"/><circle cx="38.5" cy="33" r="2" fill="#fff"/>',
  },
  7: {
    nombre: 'Siete vidas',
    dibujo: CARA_DE_GATO,
  },
  8: {
    nombre: 'Araña',
    dibujo: '<path stroke="#16201c" stroke-width="1.5" d="M24 0V14"/><path fill="none" stroke="#16201c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M24 25L32 13L28 4M24 25L40 19L43 11M24 25L39 26L48 35M24 25L34 21L42 44M24 25L16 13L20 4M24 25L8 19L5 11M24 25L9 26L0 35M24 25L14 21L6 44"/><circle cx="24" cy="31" r="10" fill="#16201c"/><circle cx="24" cy="19" r="6" fill="#16201c"/><path fill="#a3182b" d="M20 27h8l-4 4.5 4 4.5h-8l4-4.5z"/>',
  },
  9: {
    nombre: 'Espejo roto',
    dibujo: '<path stroke="#a87a28" stroke-width="6" stroke-linecap="round" d="M24 38v7"/><ellipse cx="24" cy="20" rx="17" ry="20" fill="#a87a28"/><ellipse cx="24" cy="20" rx="14" ry="17" fill="#cfe3ea"/><path fill="#fff" d="M21 20L12.4 10.4A14 17 0 0 1 20.2 3.6Z"/><path fill="none" stroke="#16201c" stroke-width="1.4" stroke-linejoin="round" d="M21 20L37.6 24.2M21 20L32.2 33.8M21 20L22.9 37M21 20L14.2 32.2M21 20L10.1 21.7M21 20L12.4 10.4M21 20L20.2 3.6M21 20L29.8 4.5M21 20L36.6 12.6"/>',
  },
  10: {
    nombre: 'Escalera',
    dibujo: '<path fill="none" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round" d="M15 2L9 46M33 2l6 44"/><path stroke="#8a5a2b" stroke-width="2.2" d="M14.6 5H33.4M14 9.2H34M13.5 13.4H34.5M12.9 17.6H35.1M12.3 21.8H35.7M11.8 26H36.2M11.2 30.2H36.8M10.6 34.4H37.4M10.1 38.6H37.9M9.5 42.8H38.5"/>',
  },
};

export function supersticiones(valor, grande) {
  const {nombre, dibujo} = AUGURIOS[valor], color = rojoONegro(valor);
  return grande
    ? indice(valor, {x: 9, letra: 40, color}) + `<g transform="translate(18 48) scale(1.33)">${dibujo}</g><text class="leyenda" x="50" y="130" font-size="10.5" text-anchor="middle">${nombre}</text>`
    : indice(valor, {letra: 46, color}) + `<g transform="translate(33 71) scale(1.29)">${dibujo}</g>`;
}
