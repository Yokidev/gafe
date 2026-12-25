import {MAX_JUGADORES} from '../../nucleo/reglas.js';
import {ESPECIALES, IDS_ESPECIALES} from '../../nucleo/especiales.js';
import {escaparHtml, porId} from '../dom.js';
import {icono} from '../iconos.js';

export function pintarNombres(nombres) {
  porId('nombres').innerHTML = nombres.map((nombre, i) => `<div class="fila">
    <input id="nombre-${i}" data-i="${i}" maxlength="16" autocomplete="off" aria-label="Nombre del jugador ${i + 1}" placeholder="Jugador ${i + 1}" value="${escaparHtml(nombre)}">
    ${nombres.length > 1 ? `<button type="button" data-quitar="${i}" aria-label="Quitar jugador ${i + 1}">Quitar</button>` : ''}</div>`).join('');
  porId('anadir').disabled = nombres.length >= MAX_JUGADORES;
}

export function pintarGuia() {
  porId('guia').innerHTML = IDS_ESPECIALES.map(id => {
    const {nombre, descripcion} = ESPECIALES[id];
    return `<li>${icono(id)}<span><b>${nombre}.</b> ${descripcion}</span></li>`;
  }).join('');
}
