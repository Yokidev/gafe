import {FASES} from '../src/nucleo/reglas.js';
import {crearPartida, empezarPartida, iniciarRonda, lideres, pedirCarta, plantarse} from '../src/nucleo/partida.js';
import {partidaCon} from './ayudas.js';
import {igual, prueba} from './marco.js';

prueba('partida: al empezar cada jugador recibe una carta', () => {
  const partida = {...crearPartida(), nombres: ['Ana', ' ', 'Eva']};
  const {repartos} = empezarPartida(partida);
  igual(partida.jugadores.map(j => j.nombre), ['Ana', 'Jugador 2', 'Eva']);
  igual(partida.jugadores.map(j => j.mano.length + j.especiales.length), [1, 1, 1]);
  igual([repartos.size, partida.ronda, partida.turno, partida.mazo.length], [3, 1, 0, 72]);
});

prueba('partida: cada ronda la abre un jugador distinto', () => {
  const partida = crearPartida();
  empezarPartida(partida);
  iniciarRonda(partida);
  igual([partida.ronda, partida.turno], [2, 1]);
});

prueba('partida: pedir un número nuevo pasa el turno', () => {
  const partida = partidaCon({jugadores: [{mano: [3]}, {}], mazo: [5]});
  pedirCarta(partida);
  igual([partida.jugadores[0].mano, partida.turno], [[3, 5], 1]);
});

prueba('partida: repetir pierde los puntos de la ronda', () => {
  const partida = partidaCon({jugadores: [{mano: [3, 5], total: 10}, {}], mazo: [5]});
  const {perdida} = pedirCarta(partida);
  igual([partida.jugadores[0].estado, partida.jugadores[0].total], ['perdida', 10]);
  igual(perdida, '¡Otro 5! J1 pierde 8 puntos.');
});

prueba('partida: plantarse suma y conserva solo los escudos', () => {
  const partida = partidaCon({jugadores: [{mano: [3, 5], especiales: ['robo', 'escudo']}, {}]});
  plantarse(partida);
  igual([partida.jugadores[0].total, partida.jugadores[0].especiales], [8, ['escudo']]);
});

prueba('partida: siete números distintos la ganan en el acto', () => {
  const partida = partidaCon({jugadores: [{mano: [1, 2, 3, 4, 5, 6]}, {total: 150}], mazo: [7]});
  const {ganador} = pedirCarta(partida);
  igual([ganador, partida.fase, partida.jugadores[0].total], [0, FASES.FINAL, 28]);
  igual(lideres(partida).map(j => j.nombre), ['J1']);
});

prueba('partida: la ronda acaba cuando nadie puede pedir', () => {
  const partida = partidaCon({jugadores: [{mano: [3]}, {estado: 'perdida'}]});
  plantarse(partida);
  igual(partida.fase, FASES.RONDA_TERMINADA);
});

prueba('partida: con 200 puntos acaba la partida', () => {
  const partida = partidaCon({jugadores: [{mano: [10], total: 190}, {estado: 'plantado', total: 50}]});
  plantarse(partida);
  igual(partida.fase, FASES.FINAL);
});

prueba('partida: hay empate en cabeza, y nadie va ganando a cero', () => {
  igual(lideres(partidaCon({jugadores: [{total: 9}, {total: 9}, {total: 2}]})).length, 2);
  igual(lideres(partidaCon({jugadores: [{}, {}]})), []);
});
