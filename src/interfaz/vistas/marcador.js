import {ESTADOS, FASES, PUNTOS_META} from '../../nucleo/reglas.js';
import {efectosVisibles, puntosDeRonda} from '../../nucleo/jugador.js';
import {escaparHtml, movimientoReducido, porId} from '../dom.js';
import {CORONA, icono} from '../iconos.js';

const anchos = [];   // último ancho de la barra de cada jugador, para animar el cambio

export function pintarMarcador({jugadores, fase}, cabeza) {
  const filas = jugadores.map((jugador, indice) => ({
    jugador,
    indice,
    esLider: cabeza.includes(jugador),
    enJuego: jugador.estado === ESTADOS.JUEGA && fase === FASES.JUGANDO ? puntosDeRonda(jugador) : 0,
  })).sort((a, b) => b.esLider - a.esLider || b.jugador.total - a.jugador.total);
  const tope = Math.max(PUNTOS_META, ...filas.map(({jugador, enJuego}) => jugador.total + enJuego));
  const ancho = puntos => `${puntos / tope * 100}%`;
  const puesto = ({jugador}) => 1 + filas.filter(otra => otra.esLider || otra.jugador.total > jugador.total).length;

  porId('marcador').innerHTML = filas.map(fila => {
    const {jugador, esLider, enJuego} = fila;
    return `<li class="${esLider ? 'lider' : ''}">
    <span class="puesto">${esLider ? CORONA : `${puesto(fila)}.º`}</span>
    <span class="quien">${escaparHtml(jugador.nombre)} ${efectosVisibles(jugador).map(({id}) => icono(id)).join('')}</span>
    <span class="barra"><i style="width:${ancho(jugador.total)}"></i><i style="width:${ancho(enJuego)}"></i></span>
    <span class="cifra">${enJuego ? `<small>+${enJuego}</small> ` : ''}${jugador.total}</span></li>`;
  }).join('');
  animarBarras(filas.map(({jugador, indice}) => ({indice, ancho: ancho(jugador.total)})));
}

function animarBarras(filas) {
  const barras = porId('marcador').querySelectorAll('i:first-child');
  filas.forEach(({indice, ancho}, i) => {
    const anterior = anchos[indice];
    if (anterior && anterior !== ancho && !movimientoReducido()) {
      barras[i].animate([{width: anterior}, {width: ancho}], {duration: 700, easing: 'ease-out'});
    }
    anchos[indice] = ancho;
  });
}
