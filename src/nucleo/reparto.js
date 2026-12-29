import {CARTAS_PARA_GANAR, ESTADOS, FASES} from './reglas.js';
import {ESPECIALES, esEspecial} from './especiales.js';
import {conservarSoloEscudos, gastarEfecto, puntosDeRonda, tieneEfecto} from './jugador.js';
import {enPuntos} from './textos.js';

export function plantar(jugador) {
  jugador.estado = ESTADOS.PLANTADO;
  jugador.total += puntosDeRonda(jugador);
  conservarSoloEscudos(jugador);
}

// Con siete números distintos se gana la partida en el acto
export function anadirNumero(partida, sucesos, jugador, valor) {
  const indice = partida.jugadores.indexOf(jugador);
  jugador.mano.push(valor);
  sucesos.repartos.set(indice, false);
  if (jugador.mano.length < CARTAS_PARA_GANAR) return;
  plantar(jugador);
  jugador.especiales = [];
  jugador.estado = ESTADOS.SIETE;
  partida.fase = FASES.FINAL;
  sucesos.ganador = indice;
}

export function recibirCarta(partida, sucesos, jugador) {
  const carta = partida.mazo.pop();
  if (esEspecial(carta)) recibirEspecial(partida, sucesos, jugador, carta);
  else if (!jugador.mano.includes(carta)) {
    partida.mensaje += ` ${jugador.nombre} saca un ${carta}.`;
    anadirNumero(partida, sucesos, jugador, carta);
  } else if (tieneEfecto(jugador, 'escudo')) salvarConEscudo(partida, sucesos, jugador, carta);
  else perderRonda(partida, sucesos, jugador, carta);
}

function recibirEspecial(partida, sucesos, jugador, id) {
  jugador.especiales.push(id);
  sucesos.repartos.set(partida.jugadores.indexOf(jugador), true);
  partida.mensaje += ` ¡Carta especial para ${jugador.nombre}: ${ESPECIALES[id].nombre}!`;
}

function salvarConEscudo(partida, sucesos, jugador, repetida) {
  const indice = partida.jugadores.indexOf(jugador);
  gastarEfecto(jugador, 'escudo');
  sucesos.efecto ??= {id: 'escudo', autor: indice, objetivo: indice, valor: repetida};
  partida.mensaje += ` ${jugador.nombre} saca otro ${repetida}, pero gasta el Escudo y no pierde nada.`;
}

function perderRonda(partida, sucesos, jugador, repetida) {
  const indice = partida.jugadores.indexOf(jugador), puntos = puntosDeRonda(jugador);
  jugador.mano.push(repetida);
  jugador.estado = ESTADOS.PERDIDA;
  jugador.especiales = [];
  sucesos.repartos.set(indice, false);
  sucesos.perdida = {jugador: indice, valor: repetida, puntos};
  partida.mensaje += ` ¡Otro ${repetida}! ${jugador.nombre} pierde ${enPuntos(puntos)}.`;
}
