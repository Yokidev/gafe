import {objetivosDe} from '../src/nucleo/efectos.js';
import {tieneEfecto} from '../src/nucleo/jugador.js';
import {pedirCarta, plantarse, responderDefensa, usarEspecial} from '../src/nucleo/partida.js';
import {partidaCon} from './ayudas.js';
import {igual, prueba} from './marco.js';

const plantado = cambios => ({estado: 'plantado', ...cambios});

prueba('especiales: sacar una la guarda y termina el turno', () => {
  const partida = partidaCon({jugadores: [{}, {}], mazo: ['robo']});
  pedirCarta(partida);
  igual([partida.jugadores[0].especiales, partida.turno], [['robo'], 1]);
});

prueba('escudo: salva de repetir una sola vez', () => {
  const partida = partidaCon({jugadores: [{mano: [5], especiales: ['escudo']}], mazo: [5, 5]});
  usarEspecial(partida, 0, 0);
  pedirCarta(partida);
  igual([partida.jugadores[0].estado, partida.jugadores[0].mano], ['juega', [5]]);
  pedirCarta(partida);
  igual(partida.jugadores[0].estado, 'perdida');
});

prueba('doble: multiplica los puntos al plantarse', () => {
  const partida = partidaCon({jugadores: [{mano: [4], especiales: ['doble']}, {}]});
  usarEspecial(partida, 0, 0);
  plantarse(partida);
  igual(partida.jugadores[0].total, 8);
});

prueba('vidente: anuncia la próxima carta sin sacarla', () => {
  const partida = partidaCon({jugadores: [{especiales: ['vidente']}], mazo: [9, 1]});
  igual(usarEspecial(partida, 0, 0).efecto.valor, 9);
  igual(partida.mazo.length, 2);
});

prueba('segura: da el número más bajo que falta', () => {
  const partida = partidaCon({jugadores: [{mano: [1], especiales: ['segura']}], mazo: [9, 4, 1]});
  usarEspecial(partida, 0, 0);
  igual([partida.jugadores[0].mano, partida.mazo.length], [[1, 4], 2]);
});

prueba('descarte: quita la más alta y recuenta a quien se plantó', () => {
  const partida = partidaCon({jugadores: [{especiales: ['descarte']}, plantado({mano: [2, 9, 3], total: 64})]});
  const {efecto} = usarEspecial(partida, 0, 1);
  igual([partida.jugadores[1].mano, partida.jugadores[1].total], [[2, 3], 55]);
  igual([efecto.valor, efecto.indiceCarta], [9, 1]);
});

prueba('robo: se lleva la más alta que no se tiene', () => {
  const partida = partidaCon({jugadores: [{mano: [9], especiales: ['robo']}, {mano: [9, 6, 2]}]});
  igual(usarEspecial(partida, 0, 1).victimaDeRobo, 1);
  igual(partida.jugadores.map(j => j.mano), [[9, 6], [9, 2]]);
});

prueba('robo: puede completar las siete cartas', () => {
  const partida = partidaCon({jugadores: [{mano: [1, 2, 3, 4, 5, 6], especiales: ['robo']}, plantado({mano: [8], total: 8})]});
  igual(usarEspecial(partida, 0, 1).ganador, 0);
  igual(partida.jugadores.map(j => j.total), [29, 0]);
});

prueba('forzada: quien se plantó pierde lo sumado si repite', () => {
  const partida = partidaCon({jugadores: [{especiales: ['forzada']}, plantado({mano: [8], total: 28})], mazo: [8]});
  usarEspecial(partida, 0, 1);
  igual([partida.jugadores[1].estado, partida.jugadores[1].total, partida.turno], ['perdida', 20, 0]);
});

prueba('mitad: redondea hacia abajo', () => {
  const partida = partidaCon({jugadores: [{especiales: ['mitad']}, plantado({mano: [7], total: 7})]});
  usarEspecial(partida, 0, 1);
  igual([partida.jugadores[1].total, partida.jugadores[1].efectos], [3, [{id: 'mitad', de: 'J1'}]]);
});

prueba('cambio: intercambia las manos', () => {
  const partida = partidaCon({jugadores: [{mano: [1], especiales: ['cambio']}, {mano: [8, 9]}]});
  usarEspecial(partida, 0, 1);
  igual(partida.jugadores.map(j => j.mano), [[8, 9], [1]]);
});

prueba('siesta: el rival pierde un turno', () => {
  const partida = partidaCon({jugadores: [{especiales: ['siesta']}, {}, {}], mazo: [4]});
  usarEspecial(partida, 0, 1);
  pedirCarta(partida);
  igual([partida.turno, tieneEfecto(partida.jugadores[1], 'siesta')], [2, false]);
});

prueba('defensa: quien se plantó decide si gasta su escudo', () => {
  const crear = () => partidaCon({jugadores: [{especiales: ['mitad']}, plantado({mano: [8], total: 8, especiales: ['escudo']})]});
  const protegida = crear(), encajada = crear();
  usarEspecial(protegida, 0, 1);
  igual(protegida.jugadores[0].especiales, ['mitad']);
  responderDefensa(protegida, true);
  igual([protegida.jugadores[1].total, protegida.jugadores[1].especiales, protegida.jugadores[0].especiales], [8, [], []]);
  usarEspecial(encajada, 0, 1);
  responderDefensa(encajada, false);
  igual([encajada.jugadores[1].total, encajada.jugadores[1].especiales], [4, ['escudo']]);
});

prueba('objetivos: según la carta y la situación de cada rival', () => {
  const partida = partidaCon({jugadores: [{mano: [2]}, {mano: [2]}, plantado({mano: [5]}), {estado: 'perdida', mano: [6, 6]}]});
  const nombres = id => objetivosDe(partida, id).map(j => j.nombre);
  igual(nombres('escudo'), ['J1']);
  igual(nombres('robo'), ['J3']);
  igual(nombres('siesta'), ['J2']);
  igual(nombres('descarte'), ['J1', 'J2', 'J3']);
});
