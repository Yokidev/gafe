// @vitest-environment jsdom
import {StrictMode} from 'react';
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, beforeEach, expect, test, vi} from 'vitest';
import {Raiz} from '../../src/Raiz.jsx';
import {crearModos} from '../../src/aplicacion/modos.js';
import {IDS_BARAJAS, dibujarCarta} from '../../src/barajas/catalogo.js';
import {IDS_ESPECIALES} from '../../src/nucleo/especiales.js';
import {CELEBRACION, VER_RESULTADO} from '../../src/ritmo.js';
import {partidaCon} from '../ayudas.js';
import {guardar, simularNavegador} from './navegador.js';

function abrir(situacion) {
  if (situacion) guardar(partidaCon(situacion));
  const modos = crearModos();
  modos.iniciar();
  render(<StrictMode><Raiz modos={modos}/></StrictMode>);
}

const boton = name => screen.getByRole('button', {name});
const pulsar = name => fireEvent.click(boton(name));
const pasar = ms => act(() => vi.advanceTimersByTime(ms));
const cartasDe = indice => [...document.querySelectorAll('#jugadores > li')[indice].querySelectorAll('.carta')].map(carta => Number(carta.dataset.valor));

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  simularNavegador();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

test('app: se añaden jugadores, se escriben sus nombres y se empieza', () => {
  abrir();
  pulsar('Comenzar a jugar');
  expect(document.activeElement).toBe(boton(/^Local/));
  pulsar(/^Local/);
  fireEvent.click(screen.getAllByRole('button', {name: 'Sentar a otro jugador'})[0]);
  const nuevo = screen.getByLabelText('Jugador 3');
  expect(document.activeElement).toBe(nuevo);
  fireEvent.change(nuevo, {target: {value: '<b>Eva</b>'}});
  pulsar('Quitar jugador 1');
  pulsar('Repartir cartas');
  expect([...document.querySelectorAll('#jugadores h2')].map(h => h.textContent)).toEqual(['Jugador 1', '<b>Eva</b>']);
  expect(document.activeElement).toBe(boton('Pedir carta'));
});

test('app: el sonido se quita desde cualquier pantalla de antes de jugar', () => {
  const sonido = () => screen.getByRole('switch', {name: 'Sonido'});
  abrir();
  expect(sonido().getAttribute('aria-checked')).toBe('true');
  fireEvent.click(sonido());
  expect(sonido().getAttribute('aria-checked')).toBe('false');
  pulsar(/Cambiar$/);
  expect(sonido().getAttribute('aria-checked')).toBe('false');
  pulsar(/^Usar /);
  pulsar('Comenzar a jugar');
  pulsar(/^Local/);
  fireEvent.click(sonido());
  expect(sonido().getAttribute('aria-checked')).toBe('true');
});

test('app: la guía de especiales está plegada y explica la que se toca', () => {
  abrir();
  expect(screen.queryByRole('button', {name: 'Vidente'})).toBeNull();
  pulsar(/^Cartas especiales/);
  expect(boton('Vidente').getAttribute('aria-pressed')).toBe('false');
  pulsar('Vidente');
  expect(boton('Vidente').getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByText('Descubre cuál es la próxima carta de la baraja.')).toBeTruthy();
  pulsar(/^Cartas especiales/);
  expect(screen.queryByRole('button', {name: 'Vidente'})).toBeNull();
});

test('app: la portada lleva a la mesa y se puede volver a ella', () => {
  abrir();
  pulsar('Comenzar a jugar');
  pulsar(/^Local/);
  expect(document.activeElement).toBe(screen.getByRole('heading', {name: 'Gafe'}));
  expect(screen.getAllByRole('textbox')).toHaveLength(2);
  pulsar('Cómo se juega');
  expect(boton('Comenzar a jugar')).toBeTruthy();
});

test('app: la baraja se elige en la vitrina, se usa en la mesa y se recuerda', () => {
  abrir();
  pulsar('Baraja: Sol déco Cambiar');
  expect(document.activeElement).toBe(screen.getByRole('heading', {name: 'Elige tu baraja'}));
  pulsar('Amanecer');
  expect(boton('Amanecer').getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByRole('img', {name: 'Las diez cartas de Amanecer'}).children).toHaveLength(10);
  pulsar('Usar Amanecer');
  expect(boton('Baraja: Amanecer Cambiar')).toBeTruthy();
  cleanup();
  abrir();
  expect(boton('Baraja: Amanecer Cambiar')).toBeTruthy();
});

test.each(IDS_BARAJAS)('app: se juega con la baraja %s', id => {
  localStorage.setItem('gafe-baraja', id);
  abrir({jugadores: [{mano: [3], especiales: ['vidente']}, {mano: [5]}], mazo: [8]});
  const dibujada = valor => new DOMParser().parseFromString(dibujarCarta(id, valor), 'text/html').body.innerHTML;
  expect(document.querySelector('#jugadores .carta').innerHTML).toBe(dibujada(3));
  pulsar('Especiales: 1');
  pulsar('Vidente');
  pulsar('Usar');
  expect(document.querySelector('#efectos .carta').innerHTML).toBe(dibujada(8));
});

test('app: al cambiar de jugadores se va directo a la mesa, pero al volver a abrir sale la portada', () => {
  abrir({jugadores: [{mano: [3]}, {}]});
  pulsar('Opciones');
  pulsar('Cambiar jugadores');
  pulsar('Cambiar');
  expect(boton('Repartir cartas')).toBeTruthy();
  cleanup();
  abrir();
  expect(boton('Comenzar a jugar')).toBeTruthy();
});

test('app: salir de la partida pide confirmación y vuelve a la portada', () => {
  abrir({jugadores: [{mano: [3], total: 50}, {}]});
  pulsar('Opciones');
  pulsar('Salir de la partida');
  expect(screen.getByRole('alertdialog', {name: '¿Salir de la partida?'})).toBeTruthy();
  expect(document.activeElement).toBe(boton('Seguir jugando'));
  pulsar('Seguir jugando');
  expect(screen.queryByRole('alertdialog')).toBe(null);
  expect(document.activeElement).toBe(boton('Opciones'));
  expect(screen.getByLabelText(/^Total: 50/)).toBeTruthy();
  pulsar('Opciones');
  pulsar('Salir de la partida');
  pulsar('Salir');
  expect(boton('Comenzar a jugar')).toBeTruthy();
});

test('app: reiniciar dice quién vuelve a 0 y reparte de nuevo', () => {
  abrir({jugadores: [{mano: [3], total: 50}, {total: 20}]});
  pulsar('Opciones');
  pulsar('Reiniciar partida');
  expect(screen.getByText('J1 y J2 volverán a 0 puntos.')).toBeTruthy();
  pulsar('Reiniciar');
  expect(screen.getAllByLabelText(/^Total: 0/)).toHaveLength(2);
  expect(screen.queryByRole('alertdialog')).toBe(null);
});

test('app: las opciones se cierran con Escape o tocando fuera, y el sonido no las cierra', () => {
  abrir({jugadores: [{mano: [3]}, {}]});
  pulsar('Opciones');
  fireEvent.click(screen.getByRole('switch', {name: 'Sonido', checked: true}));
  expect(screen.getByRole('switch', {name: 'Sonido', checked: false})).toBeTruthy();
  fireEvent.keyDown(document, {key: 'Escape'});
  expect(screen.queryByRole('switch')).toBe(null);
  pulsar('Opciones');
  fireEvent.pointerDown(document.querySelector('#mesa'));
  expect(screen.queryByRole('switch')).toBe(null);
});

test('app: con la partida acabada se sale sin confirmar y no se ofrece reiniciar', () => {
  alPodio(40);
  pulsar('Ver la mesa');
  pulsar('Opciones');
  expect(screen.queryByRole('button', {name: 'Reiniciar partida'})).toBe(null);
  pulsar('Salir de la partida');
  expect(boton('Comenzar a jugar')).toBeTruthy();
});

test('app: pedir carta la muestra y pasa el turno', () => {
  abrir({jugadores: [{mano: [3]}, {}], mazo: [5]});
  pulsar('Pedir carta');
  expect(cartasDe(0)).toEqual([3, 5]);
  expect(document.querySelector('.activo h2').textContent).toBe('J2');
});

test('app: repetir número muestra la burla, que se cierra sola', () => {
  abrir({jugadores: [{mano: [3]}, {mano: [4]}], mazo: [3]});
  pulsar('Pedir carta');
  expect(screen.getByText('¡Otro 3!')).toBeTruthy();
  expect(screen.getByText('J1 pierde 3 puntos')).toBeTruthy();
  expect(document.querySelectorAll('#burla .carta')).toHaveLength(2);
  pasar(5000);
  expect(screen.queryByText('¡Otro 3!')).toBe(null);
});

test('app: el rival plantado con Escudo decide si se protege', () => {
  abrir({jugadores: [{mano: [3], especiales: ['mitad']}, {estado: 'plantado', mano: [10], total: 10, especiales: ['escudo']}]});
  pulsar('Especiales: 1');
  pulsar('Mitad');
  expect(document.activeElement).toBe(boton('Contra J2'));
  pulsar('Contra J2');
  pasar(400);
  pulsar('Protegerme');
  expect(screen.getByLabelText(/^Total: 10/)).toBeTruthy();
  expect(screen.getByRole('status').textContent).toContain('se protege con su Escudo');
});

test('app: sin especiales no hay montón, y sin números no hay Plantarse', () => {
  abrir({jugadores: [{}, {mano: [4], especiales: ['robo', 'doble']}], mazo: [5]});
  expect(screen.queryByRole('button', {name: /^(Especiales|Plantarse)/})).toBe(null);
  pulsar('Pedir carta');
  expect(boton('Especiales: 2')).toBeTruthy();
  expect(boton('Plantarse con 4')).toBeTruthy();
});

test('app: el crupier explica la especial elegida, y cancelar la guarda', () => {
  abrir({jugadores: [{mano: [3], especiales: ['robo']}, {mano: [5]}]});
  pulsar('Especiales: 1');
  pulsar('Robo');
  expect(screen.getByRole('status').textContent).toMatch(/^Robo, ¿contra quién\?Le quitas/);
  pulsar('Cancelar');
  expect(boton('Especiales: 1')).toBeTruthy();
});

test('app: al tocar la especial de otro jugador el crupier la explica sin gastar el turno', () => {
  abrir({jugadores: [{mano: [3]}, {mano: [5], especiales: ['siesta']}], mazo: [6]});
  pulsar('Qué hace Siesta, de J2');
  expect(screen.getByRole('status').textContent).toContain('J2 guarda Siesta');
  pulsar('Qué hace Siesta, de J2');
  expect(screen.getByRole('status').textContent).toContain('Turno de J1');
  pulsar('Qué hace Siesta, de J2');
  pulsar('Pedir carta');
  expect(screen.getByRole('status').textContent).toContain('Turno de J2');
});

test('app: siete distintas abre la celebración y sus botones llegan al final', () => {
  abrir({jugadores: [{mano: [1, 2, 3, 4, 5, 6]}, {}], mazo: [7]});
  pulsar('Pedir carta');
  pasar(700);
  expect(screen.getByRole('dialog')).toBeTruthy();
  expect(screen.queryByRole('button', {name: 'Ver la mesa'})).toBe(null);
  pasar(CELEBRACION.botones);
  expect(document.activeElement).toBe(document.getElementById('revancha'));
  fireEvent.keyDown(document, {key: 'Escape'});
  expect(screen.queryByRole('dialog')).toBe(null);
  expect(document.activeElement).toBe(document.getElementById('seguir'));
});

const alPodio = total => {
  abrir({jugadores: [{mano: [3, 8], total: 190}, {estado: 'plantado', mano: [4], total}]});
  pulsar('Plantarse con 11');
  pasar(VER_RESULTADO);
};

test('app: ganar por puntos muestra las torres, y el gato al último', () => {
  alPodio(40);
  expect(screen.getByRole('dialog', {name: 'J1 gana la partida'})).toBeTruthy();
  expect(screen.getByText('Y a J2 le ha tocado el gato.')).toBeTruthy();
  expect([...document.querySelectorAll('.torre')].map(torre => torre.querySelectorAll('g').length)).toEqual([20, 4]);
  expect(document.activeElement).toBe(document.getElementById('revancha'));
  fireEvent.keyDown(document, {key: 'Escape'});
  expect(screen.queryByRole('dialog')).toBe(null);
  expect(document.activeElement).toBe(document.getElementById('seguir'));
});

test('app: con empate no hay gato, y desde el podio se cambia de jugadores', () => {
  alPodio(201);
  expect(screen.getByRole('dialog', {name: 'Empate entre J1 y J2'})).toBeTruthy();
  expect(document.querySelector('.gato')).toBe(null);
  fireEvent.click(document.querySelector('#podio .botones button:nth-of-type(2)'));
  expect(screen.queryByRole('dialog')).toBe(null);
  expect(boton('Repartir cartas')).toBeTruthy();
});

test.each(IDS_ESPECIALES)('app: la especial %s se anima sin fallar', id => {
  abrir({jugadores: [{mano: [3], especiales: [id]}, {mano: [5]}], mazo: [6, 7, 8]});
  pulsar('Especiales: 1');
  fireEvent.click(document.querySelector('#especiales button'));
  fireEvent.click(document.querySelector('#acciones button'));
  expect(document.querySelector('#efectos .efecto')).toBeTruthy();
});

test('app: con movimiento reducido se juega sin animaciones', () => {
  simularNavegador({reducido: true});
  abrir({jugadores: [{mano: [3], especiales: ['robo']}, {mano: [5]}], mazo: [6]});
  pulsar('Especiales: 1');
  pulsar('Robo');
  pulsar('Contra J2');
  expect(cartasDe(0)).toEqual([3, 5]);
  expect(Element.prototype.animate).not.toHaveBeenCalled();
});
