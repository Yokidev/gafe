import {expect, test} from 'vitest';
import {crearBaraja, especialesPara, quitarCarta} from '../../src/nucleo/baraja.js';

test('baraja: 55 números, cada uno tantas veces como vale', () => {
  const baraja = crearBaraja();
  expect(baraja.length).toEqual(55);
  expect(baraja.filter(carta => carta === 7).length).toEqual(7);
});

test('baraja: dos copias de cada especial', () => {
  expect(especialesPara(2).length).toEqual(20);
  expect(crearBaraja(especialesPara(2)).length).toEqual(75);
});

test('baraja: en solitario no hay especiales contra rivales', () => {
  expect([...new Set(especialesPara(1))]).toEqual(['escudo', 'doble', 'vidente', 'segura', 'descarte']);
});

test('baraja: quitar una carta que no está no cambia nada', () => {
  const cartas = [1, 2, 2];
  quitarCarta(cartas, 9);
  expect(cartas).toEqual([1, 2, 2]);
  quitarCarta(cartas, 2);
  expect(cartas).toEqual([1, 2]);
});
