import {crearBaraja, especialesPara, quitarCarta} from '../src/nucleo/baraja.js';
import {igual, prueba} from './marco.js';

prueba('baraja: 55 números, cada uno tantas veces como vale', () => {
  const baraja = crearBaraja();
  igual(baraja.length, 55);
  igual(baraja.filter(carta => carta === 7).length, 7);
});

prueba('baraja: dos copias de cada especial', () => {
  igual(especialesPara(2).length, 20);
  igual(crearBaraja(especialesPara(2)).length, 75);
});

prueba('baraja: en solitario no hay especiales contra rivales', () => {
  igual([...new Set(especialesPara(1))], ['escudo', 'doble', 'vidente', 'segura', 'descarte']);
});

prueba('baraja: quitar una carta que no está no cambia nada', () => {
  const cartas = [1, 2, 2];
  quitarCarta(cartas, 9);
  igual(cartas, [1, 2, 2]);
  quitarCarta(cartas, 2);
  igual(cartas, [1, 2]);
});
