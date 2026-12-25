import {porId} from '../dom.js';

const capa = () => porId('efectos');

export const limpiarCapa = () => capa().replaceChildren();

// Coloca un elemento en la capa de efectos, en coordenadas de la ventana
export function colocar(clase, html, x, y, estilo = '') {
  capa().insertAdjacentHTML('beforeend', `<div class="${clase}" style="left:${x}px;top:${y}px;${estilo}">${html}</div>`);
  return capa().lastElementChild;
}

// Anima y, si es un elemento de la capa de efectos, lo retira al terminar
export function mover(elemento, fotogramas, duration, delay = 0, easing = 'ease-in-out') {
  const animacion = elemento.animate(fotogramas, {duration, delay, easing, fill: 'both'});
  animacion.onfinish = () => {
    animacion.cancel();
    if (elemento.parentNode === capa()) elemento.remove();
  };
}
