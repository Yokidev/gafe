// @vitest-environment jsdom
import {afterEach, beforeEach, expect, test, vi} from 'vitest';
import {FASES} from '../../src/nucleo/reglas.js';
import {BURLA, CAMBIO_DE_RONDA, PAUSA_ENTRE_ACCIONES, VER_RESULTADO} from '../../src/ritmo.js';
import {crearJuego} from '../../src/aplicacion/juego.js';
import {partidaCon} from '../ayudas.js';
import {guardar, leerGuardada, simularNavegador} from './navegador.js';

function juegoCon(situacion) {
  guardar(partidaCon(situacion));
  const juego = crearJuego();
  juego.iniciar();
  return juego;
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  simularNavegador();
});

afterEach(() => vi.useRealTimers());

test('juego: cada jugada publica un estado nuevo, no toca el anterior y lo guarda', () => {
  const juego = juegoCon({jugadores: [{mano: [3]}, {}], mazo: [5]});
  const antes = juego.leer();
  const oyente = vi.fn();
  juego.suscribir(oyente);
  juego.pedirCarta();
  expect(antes.partida.jugadores[0].mano).toEqual([3]);
  expect(juego.leer().partida.jugadores[0].mano).toEqual([3, 5]);
  expect(leerGuardada().jugadores[0].mano).toEqual([3, 5]);
  expect(oyente).toHaveBeenCalled();
});

test('juego: un doble clic solo pide una carta', () => {
  const juego = juegoCon({jugadores: [{mano: [3]}, {mano: [4]}], mazo: [5, 6]});
  juego.pedirCarta();
  juego.pedirCarta();
  expect(juego.leer().partida.jugadores[1].mano).toEqual([4]);
  vi.advanceTimersByTime(PAUSA_ENTRE_ACCIONES);
  juego.pedirCarta();
  expect(juego.leer().partida.jugadores[1].mano).toEqual([4, 6]);
});

test('juego: con la burla en pantalla la primera pulsación solo la cierra', () => {
  const juego = juegoCon({jugadores: [{mano: [3]}, {mano: [4]}], mazo: [3, 6]});
  juego.pedirCarta();
  expect(juego.leer().burla).toMatchObject({jugador: 0, valor: 3, puntos: 3});
  vi.advanceTimersByTime(PAUSA_ENTRE_ACCIONES * 2 + 1);
  juego.pedirCarta();
  expect(juego.leer().burla).toBe(null);
  expect(juego.leer().partida.jugadores[1].mano).toEqual([4]);
});

test('juego: al acabar la ronda cae el telón y se reparte la siguiente', () => {
  const juego = juegoCon({jugadores: [{mano: [3]}, {estado: 'plantado', mano: [4], total: 4}]});
  juego.plantarse();
  expect(juego.leer().partida.fase).toBe(FASES.RONDA_TERMINADA);
  vi.advanceTimersByTime(VER_RESULTADO);
  expect(juego.leer().cambiandoRonda).toBe(true);
  vi.advanceTimersByTime(CAMBIO_DE_RONDA.recoger);
  expect(juego.leer().telon.ronda).toBe(1);
  vi.advanceTimersByTime(CAMBIO_DE_RONDA.repartir);
  expect(juego.leer()).toMatchObject({cambiandoRonda: false, partida: {ronda: 2, fase: FASES.JUGANDO}});
});

test('juego: cambiar de jugadores a mitad del cambio de ronda no reparte otra', () => {
  const juego = juegoCon({jugadores: [{mano: [3]}]});
  juego.plantarse();
  vi.advanceTimersByTime(VER_RESULTADO);
  juego.cambiarJugadores();
  vi.runAllTimers();
  expect(juego.leer().partida).toMatchObject({fase: FASES.CONFIGURACION, ronda: 1});
});

test('juego: ganar por puntos abre el podio, y hasta entonces no se puede pedir la revancha', () => {
  const juego = juegoCon({jugadores: [{mano: [3, 8], total: 190}, {estado: 'plantado', mano: [4], total: 40}]});
  juego.plantarse();
  vi.advanceTimersByTime(VER_RESULTADO - 1);
  juego.seguir();
  expect(juego.leer()).toMatchObject({podio: false, partida: {fase: FASES.FINAL}});
  vi.advanceTimersByTime(1);
  expect(juego.leer().podio).toBe(true);
  juego.volverALaMesa();
  expect(juego.leer()).toMatchObject({podio: false, partida: {fase: FASES.FINAL}});
  juego.seguir();
  expect(juego.leer().partida).toMatchObject({fase: FASES.JUGANDO, ronda: 1});
});

test('juego: si la partida acaba porque alguien repite, el podio espera a que termine la burla', () => {
  const juego = juegoCon({jugadores: [{mano: [3]}, {estado: 'plantado', mano: [4], total: 204}], mazo: [3]});
  juego.pedirCarta();
  vi.advanceTimersByTime(BURLA.dura);
  expect(juego.leer()).toMatchObject({burla: {valor: 3}, podio: false});
  juego.cerrarBurla();
  vi.advanceTimersByTime(BURLA.reintento);
  expect(juego.leer().podio).toBe(true);
});

test('juego: cambiar de jugadores antes de que salga el podio lo cancela', () => {
  const juego = juegoCon({jugadores: [{mano: [3, 8], total: 190}]});
  juego.plantarse();
  juego.cambiarJugadores();
  vi.runAllTimers();
  expect(juego.leer()).toMatchObject({podio: false, partida: {fase: FASES.CONFIGURACION}});
});

test('juego: reiniciar deja a todos a 0', () => {
  const juego = juegoCon({jugadores: [{mano: [3], total: 50}]});
  juego.reiniciar();
  expect(juego.leer().partida).toMatchObject({fase: FASES.JUGANDO, ronda: 1, jugadores: [{total: 0}]});
});

test('juego: salir a mitad del cambio de ronda termina la partida y conserva los nombres', () => {
  const juego = juegoCon({jugadores: [{mano: [3]}]});
  juego.plantarse();
  vi.advanceTimersByTime(VER_RESULTADO);
  juego.salir();
  vi.runAllTimers();
  expect(juego.leer()).toMatchObject({cambiandoRonda: false, cambiandoJugadores: false, partida: {fase: FASES.CONFIGURACION, ronda: 1}});
  expect(leerGuardada()).toMatchObject({fase: FASES.CONFIGURACION, nombres: ['J1']});
});
