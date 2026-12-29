import {expect, test} from 'vitest';
import {FASES} from '../../src/nucleo/reglas.js';
import {crearPartida, empezarPartida, iniciarRonda, lideres, pedirCarta, plantarse} from '../../src/nucleo/partida.js';
import {partidaCon} from '../ayudas.js';

test('partida: al empezar cada jugador recibe una carta', () => {
  const partida = {...crearPartida(), nombres: ['Ana', ' ', 'Eva']};
  const {repartos} = empezarPartida(partida);
  expect(partida.jugadores.map(j => j.nombre)).toEqual(['Ana', 'Jugador 2', 'Eva']);
  expect(partida.jugadores.map(j => j.mano.length + j.especiales.length)).toEqual([1, 1, 1]);
  expect([repartos.size, partida.ronda, partida.turno, partida.mazo.length]).toEqual([3, 1, 0, 72]);
});

test('partida: cada ronda la abre un jugador distinto', () => {
  const partida = crearPartida();
  empezarPartida(partida);
  iniciarRonda(partida);
  expect([partida.ronda, partida.turno]).toEqual([2, 1]);
});

test('partida: pedir un número nuevo pasa el turno', () => {
  const partida = partidaCon({jugadores: [{mano: [3]}, {}], mazo: [5]});
  pedirCarta(partida);
  expect([partida.jugadores[0].mano, partida.turno]).toEqual([[3, 5], 1]);
});

test('partida: repetir pierde los puntos de la ronda', () => {
  const partida = partidaCon({jugadores: [{mano: [3, 5], total: 10}, {}], mazo: [5]});
  const {perdida} = pedirCarta(partida);
  expect([partida.jugadores[0].estado, partida.jugadores[0].total]).toEqual(['perdida', 10]);
  expect(perdida).toEqual({jugador: 0, valor: 5, puntos: 8});
  expect(partida.mensaje).toContain('¡Otro 5! J1 pierde 8 puntos.');
});

test('partida: plantarse suma y conserva solo los escudos', () => {
  const partida = partidaCon({jugadores: [{mano: [3, 5], especiales: ['robo', 'escudo']}, {}]});
  plantarse(partida);
  expect([partida.jugadores[0].total, partida.jugadores[0].especiales]).toEqual([8, ['escudo']]);
});

test('partida: siete números distintos la ganan en el acto', () => {
  const partida = partidaCon({jugadores: [{mano: [1, 2, 3, 4, 5, 6]}, {total: 150}], mazo: [7]});
  const {ganador} = pedirCarta(partida);
  expect([ganador, partida.fase, partida.jugadores[0].total]).toEqual([0, FASES.FINAL, 28]);
  expect(lideres(partida).map(j => j.nombre)).toEqual(['J1']);
});

test('partida: la ronda acaba cuando nadie puede pedir', () => {
  const partida = partidaCon({jugadores: [{mano: [3]}, {estado: 'perdida'}]});
  plantarse(partida);
  expect(partida.fase).toEqual(FASES.RONDA_TERMINADA);
});

test('partida: con 200 puntos acaba la partida', () => {
  const partida = partidaCon({jugadores: [{mano: [10], total: 190}, {estado: 'plantado', total: 50}]});
  plantarse(partida);
  expect(partida.fase).toEqual(FASES.FINAL);
});

test('partida: hay empate en cabeza, y nadie va ganando a cero', () => {
  expect(lideres(partidaCon({jugadores: [{total: 9}, {total: 9}, {total: 2}]})).length).toEqual(2);
  expect(lideres(partidaCon({jugadores: [{}, {}]}))).toEqual([]);
});
