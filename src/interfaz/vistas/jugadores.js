import {ESTADOS} from '../../nucleo/reglas.js';
import {ESPECIALES} from '../../nucleo/especiales.js';
import {efectosVisibles} from '../../nucleo/jugador.js';
import {escaparHtml, porId} from '../dom.js';
import {CORONA, colorDeEspecial, colorDeNumero, icono} from '../iconos.js';
import {EFECTOS_ACTIVOS, textoEstado} from '../textos.js';

// La clase "nueva" marca la carta recién recibida, que se anima después
export function pintarJugadores(partida, {actual, cabeza, elegida, repartos}) {
  const defensor = partida.defensa && partida.jugadores[partida.defensa.indiceRival];
  porId('jugadores').innerHTML = partida.jugadores.map((jugador, i) => panel(jugador, {
    fase: partida.fase,
    tieneTurno: jugador === actual,
    vaGanando: cabeza.includes(jugador),
    defiende: jugador === defensor,
    elegida,
    recibeNumero: repartos.get(i) === false,
    recibeEspecial: repartos.get(i) === true,
  })).join('');
}

function panel(jugador, vista) {
  const efectos = efectosVisibles(jugador);
  const tiene = id => efectos.some(efecto => efecto.id === id);
  const clases = [
    jugador.estado,
    vista.tieneTurno && 'activo',
    vista.vaGanando && 'lider',
    vista.defiende && 'defiende',
    tiene('escudo') && 'escudado',
    tiene('siesta') && 'dormido',
  ].filter(Boolean).join(' ');
  return `<li class="${clases}">
        <div class="cab"><h2>${escaparHtml(jugador.nombre)}</h2><span class="num" aria-label="Total: ${jugador.total}">${vista.vaGanando ? CORONA : ''}${jugador.total}</span></div>
        <p class="est">${textoEstado(jugador, vista)}</p>
        <div class="fx">${efectos.map(distintivo).join('')}</div>
        <div class="mano">${numeros(jugador, vista)}</div>
        <div class="esp">${especiales(jugador, vista)}</div></li>`;
}

const distintivo = ({id, de}) =>
  `<span style="--e:${colorDeEspecial(id)}">${icono(id)}${EFECTOS_ACTIVOS[id]}${de ? `, por ${escaparHtml(de)}` : ''}</span>`;

function numeros({mano, estado}, {recibeNumero}) {
  const repetida = estado === ESTADOS.PERDIDA ? mano.at(-1) : null;
  return mano.map((valor, i) => {
    const mala = valor === repetida ? ' mala' : '';
    const nueva = recibeNumero && i === mano.length - 1 ? ' nueva' : '';
    return `<span class="carta${mala}${nueva}" style="--c:${colorDeNumero(valor)}">${valor}</span>`;
  }).join('');
}

function especiales({especiales: ids}, {tieneTurno, elegida, recibeEspecial}) {
  return ids.map((id, i) => {
    const clase = recibeEspecial && i === ids.length - 1 ? ' class="nueva"' : '';
    const contenido = icono(id) + ESPECIALES[id].nombre, color = `style="--e:${colorDeEspecial(id)}"`;
    return tieneTurno
      ? `<button data-esp="${i}" ${color} aria-pressed="${i === elegida}"${clase}>${contenido}</button>`
      : `<span ${color}${clase}>${contenido}</span>`;
  }).join('');
}
