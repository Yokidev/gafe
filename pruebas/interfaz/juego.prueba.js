// @vitest-environment jsdom
import {afterEach, beforeEach, expect, test, vi} from 'vitest';
import {FASES} from '../../src/nucleo/reglas.js';
import {CAMBIO_DE_RONDA, PAUSA_ENTRE_ACCIONES, VER_RESULTADO} from '../../src/ritmo.js';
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
  expect(juego.leer().burla.texto).toContain('¡Otro 3!');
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
  juego.cambiarJugadores();
  vi.runAllTimers();
  expect(juego.leer().partida).toMatchObject({fase: FASES.CONFIGURACION, ronda: 1});
});

test('juego: reiniciar pide confirmación', () => {
  const juego = juegoCon({jugadores: [{mano: [3], total: 50}]});
  juego.reiniciar();
  expect(juego.leer()).toMatchObject({confirmando: 'reiniciar', partida: {jugadores: [{total: 50}]}});
  juego.reiniciar();
  expect(juego.leer()).toMatchObject({confirmando: null, partida: {jugadores: [{total: 0}]}});
});
