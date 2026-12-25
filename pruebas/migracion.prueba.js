import {restaurarPartida} from '../src/nucleo/migracion.js';
import {empezarPartida, crearPartida} from '../src/nucleo/partida.js';
import {igual, prueba} from './marco.js';

prueba('migración: una partida actual se recupera tal cual', () => {
  const partida = crearPartida();
  empezarPartida(partida);
  const guardada = JSON.stringify(partida);
  igual(restaurarPartida(JSON.parse(guardada)), partida);
});

prueba('migración: convierte los nombres abreviados', () => {
  const partida = restaurarPartida({
    fase: 'jugando', nombres: ['Ana'], mazo: [1], ronda: 3, turno: 0, msg: 'Hola', copias: 2, defensa: {k: 1, t: 0},
    jug: [{n: 'Ana', total: 12, mano: [4], est: 'juega', esp: ['doble'], mult: 2, fx: [{id: 'doble', de: ''}], escudo: false}],
  });
  igual(partida.jugadores, [{nombre: 'Ana', total: 12, mano: [4], estado: 'juega', especiales: ['doble'], multiplicador: 2, efectos: [{id: 'doble', de: ''}]}]);
  igual([partida.mensaje, partida.defensa, partida.ronda], ['Hola', {indiceCarta: 1, indiceRival: 0}, 3]);
});

prueba('migración: completa una ronda anterior a las especiales', () => {
  const partida = restaurarPartida({fase: 'jugando', nombres: ['Ana', 'Eva'], mazo: [1, 2], ronda: 1, turno: 0, msg: '',
    jug: [{n: 'Ana', total: 0, mano: [3], est: 'juega'}, {n: 'Eva', total: 0, mano: [], est: 'juega', escudo: true}]});
  igual([partida.mazo.length, partida.jugadores[0].especiales, partida.jugadores[1].efectos], [22, [], [{id: 'escudo', de: ''}]]);
});

prueba('migración: descarta lo que no es una partida', () => {
  igual([restaurarPartida(null), restaurarPartida({}), restaurarPartida({nombres: [], mazo: []})], [null, null, null]);
});
