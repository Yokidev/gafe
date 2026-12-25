import {BURLA} from '../../ritmo.js';
import {sonarCortable} from '../../sonido/motor.js';
import {trompeta} from '../../sonido/trompeta.js';
import {porId} from '../dom.js';

const FOTO_ESCUDO = 'recursos/escudo.png';

let reloj;
let cortarTrompeta = () => {};

export const burlaVisible = () => !porId('burla').hidden;

export function mostrarBurla(texto, retraso) {
  porId('burla-quien').textContent = texto;
  porId('burla').style.setProperty('--b', `${retraso}ms`);
  porId('burla').hidden = false;
  clearTimeout(reloj);
  reloj = setTimeout(cerrarBurla, BURLA.dura + retraso);
  cortarTrompeta = sonarCortable(trompeta, BURLA.aparece + retraso);   // espera a que se vea la carta repetida
}

export function cerrarBurla() {
  clearTimeout(reloj);
  porId('burla').hidden = true;
  cortarTrompeta();
  cortarTrompeta = () => {};
}

// Si existe la foto, sustituye al escudo dibujado
export function cargarFotoEscudo() {
  const foto = new Image();
  foto.alt = '';
  foto.onload = () => porId('escudo').replaceChildren(foto);
  foto.src = FOTO_ESCUDO;
}
