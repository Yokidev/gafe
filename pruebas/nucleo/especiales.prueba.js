import {expect, test} from 'vitest';
import {objetivosDe} from '../../src/nucleo/efectos.js';
import {tieneEfecto} from '../../src/nucleo/jugador.js';
import {pedirCarta, plantarse, responderDefensa, usarEspecial} from '../../src/nucleo/partida.js';
import {partidaCon} from '../ayudas.js';

const plantado = cambios => ({estado: 'plantado', ...cambios});

test('especiales: sacar una la guarda y termina el turno', () => {
  const partida = partidaCon({jugadores: [{}, {}], mazo: ['robo']});
  pedirCarta(partida);
  expect([partida.jugadores[0].especiales, partida.turno]).toEqual([['robo'], 1]);
});

test('escudo: salva de repetir una sola vez', () => {
  const partida = partidaCon({jugadores: [{mano: [5], especiales: ['escudo']}], mazo: [5, 5]});
  usarEspecial(partida, 0, 0);
  pedirCarta(partida);
  expect([partida.jugadores[0].estado, partida.jugadores[0].mano]).toEqual(['juega', [5]]);
  pedirCarta(partida);
  expect(partida.jugadores[0].estado).toEqual('perdida');
});

test('doble: multiplica los puntos al plantarse', () => {
  const partida = partidaCon({jugadores: [{mano: [4], especiales: ['doble']}, {}]});
  usarEspecial(partida, 0, 0);
  plantarse(partida);
  expect(partida.jugadores[0].total).toEqual(8);
});

test('vidente: anuncia la próxima carta sin sacarla', () => {
  const partida = partidaCon({jugadores: [{especiales: ['vidente']}], mazo: [9, 1]});
  expect(usarEspecial(partida, 0, 0).efecto.valor).toEqual(9);
  expect([partida.mensaje, partida.revelacion]).toEqual(['J1 usa Vidente.', ' La próxima carta es un 9.']);
  expect(partida.mazo.length).toEqual(2);
});

test('segura: da el número más bajo que falta', () => {
  const partida = partidaCon({jugadores: [{mano: [1], especiales: ['segura']}], mazo: [9, 4, 1]});
  usarEspecial(partida, 0, 0);
  expect([partida.jugadores[0].mano, partida.mazo.length]).toEqual([[1, 4], 2]);
});

test('descarte: quita la más alta y recuenta a quien se plantó', () => {
  const partida = partidaCon({jugadores: [{especiales: ['descarte']}, plantado({mano: [2, 9, 3], total: 64})]});
  const {efecto} = usarEspecial(partida, 0, 1);
  expect([partida.jugadores[1].mano, partida.jugadores[1].total]).toEqual([[2, 3], 55]);
  expect([efecto.valor, efecto.indiceCarta]).toEqual([9, 1]);
});

test('robo: se lleva la más alta que no se tiene', () => {
  const partida = partidaCon({jugadores: [{mano: [9], especiales: ['robo']}, {mano: [9, 6, 2]}]});
  expect(usarEspecial(partida, 0, 1).victimaDeRobo).toEqual(1);
  expect(partida.jugadores.map(j => j.mano)).toEqual([[9, 6], [9, 2]]);
});

test('robo: puede completar las siete cartas', () => {
  const partida = partidaCon({jugadores: [{mano: [1, 2, 3, 4, 5, 6], especiales: ['robo']}, plantado({mano: [8], total: 8})]});
  expect(usarEspecial(partida, 0, 1).ganador).toEqual(0);
  expect(partida.jugadores.map(j => j.total)).toEqual([29, 0]);
});

test('forzada: quien se plantó pierde lo sumado si repite', () => {
  const partida = partidaCon({jugadores: [{especiales: ['forzada']}, plantado({mano: [8], total: 28})], mazo: [8]});
  usarEspecial(partida, 0, 1);
  expect([partida.jugadores[1].estado, partida.jugadores[1].total, partida.turno]).toEqual(['perdida', 20, 0]);
});

test('mitad: redondea hacia abajo', () => {
  const partida = partidaCon({jugadores: [{especiales: ['mitad']}, plantado({mano: [7], total: 7})]});
  usarEspecial(partida, 0, 1);
  expect([partida.jugadores[1].total, partida.jugadores[1].efectos]).toEqual([3, [{id: 'mitad', de: 'J1'}]]);
});

test('cambio: intercambia las manos', () => {
  const partida = partidaCon({jugadores: [{mano: [1], especiales: ['cambio']}, {mano: [8, 9]}]});
  usarEspecial(partida, 0, 1);
  expect(partida.jugadores.map(j => j.mano)).toEqual([[8, 9], [1]]);
});

test('siesta: el rival pierde un turno', () => {
  const partida = partidaCon({jugadores: [{especiales: ['siesta']}, {}, {}], mazo: [4]});
  usarEspecial(partida, 0, 1);
  pedirCarta(partida);
  expect([partida.turno, tieneEfecto(partida.jugadores[1], 'siesta')]).toEqual([2, false]);
});

test('defensa: quien se plantó decide si gasta su escudo', () => {
  const crear = () => partidaCon({jugadores: [{especiales: ['mitad']}, plantado({mano: [8], total: 8, especiales: ['escudo']})]});
  const protegida = crear(), encajada = crear();
  usarEspecial(protegida, 0, 1);
  expect(protegida.jugadores[0].especiales).toEqual(['mitad']);
  responderDefensa(protegida, true);
  expect([protegida.jugadores[1].total, protegida.jugadores[1].especiales, protegida.jugadores[0].especiales]).toEqual([8, [], []]);
  usarEspecial(encajada, 0, 1);
  responderDefensa(encajada, false);
  expect([encajada.jugadores[1].total, encajada.jugadores[1].especiales]).toEqual([4, ['escudo']]);
});

test('objetivos: según la carta y la situación de cada rival', () => {
  const partida = partidaCon({jugadores: [{mano: [2]}, {mano: [2]}, plantado({mano: [5]}), {estado: 'perdida', mano: [6, 6]}]});
  const nombres = id => objetivosDe(partida, id).map(j => j.nombre);
  expect(nombres('escudo')).toEqual(['J1']);
  expect(nombres('robo')).toEqual(['J3']);
  expect(nombres('siesta')).toEqual(['J2']);
  expect(nombres('descarte')).toEqual(['J1', 'J2', 'J3']);
});
