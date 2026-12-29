// @vitest-environment jsdom
import {StrictMode} from 'react';
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, beforeEach, expect, test, vi} from 'vitest';
import {Raiz} from '../../src/Raiz.jsx';
import {crearModos} from '../../src/aplicacion/modos.js';
import {FASES} from '../../src/nucleo/reglas.js';
import {ACCIONES, PIDE} from '../../src/red/protocolo.js';
import {BURLA, CAMBIO_DE_RONDA, ENTRE_JUGADAS, REPARTO, VER_RESULTADO} from '../../src/ritmo.js';
import {partidaCon} from '../ayudas.js';
import {guardar, leerGuardada, simularNavegador} from './navegador.js';
import {ponerSala} from './salaDePrueba.js';

const boton = name => screen.getByRole('button', {name});
const hayBoton = name => screen.queryByRole('button', {name}) !== null;
const pulsar = name => fireEvent.click(boton(name));
const escribir = (campo, value) => fireEvent.change(screen.getByLabelText(campo), {target: {value}});
const pasar = ms => act(() => vi.advanceTimersByTimeAsync(ms));
const manos = () => [...document.querySelectorAll('#jugadores > li')].map(li => [...li.querySelectorAll('.carta')].map(carta => Number(carta.dataset.valor)));
const aviso = () => document.getElementById('aviso').textContent;
const enDireccion = busqueda => history.replaceState(null, '', `/${busqueda}`);

let prueba;

function abrir() {
  const modos = crearModos();
  modos.iniciar();
  render(<StrictMode><Raiz modos={modos}/></StrictMode>);
}

async function crearSalaComo(nombre) {
  abrir();
  pulsar('Comenzar a jugar');
  pulsar(/^Multijugador en línea/);
  escribir('Tu nombre', nombre);
  pulsar('Crear sala');
  await pasar(10);
}

// Ana (la pantalla) y Luis, con la partida en una situación concreta
async function jugarCon(situacion) {
  await crearSalaComo('Ana');
  act(() => prueba.rival('Luis'));
  pulsar('Repartir cartas');
  await pasar(2000);
  Object.assign(prueba.sala, {partida: {...partidaCon(situacion), nombres: ['Ana', 'Luis']}, jugada: prueba.sala.jugada + 1});
  prueba.sala.partida.jugadores.forEach((jugador, i) => { jugador.nombre = ['Ana', 'Luis'][i]; });
  act(() => prueba.publicar(null));
  await pasar(10);
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  enDireccion('');
  simularNavegador();
  prueba = ponerSala();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

test('en línea: se crea la sala, llega gente y reparte quien la ha creado', async () => {
  await crearSalaComo('Ana');
  expect(screen.getByText('GAFE7')).toBeTruthy();
  expect(location.search).toBe('?sala=GAFE7');
  expect(boton('Repartir cartas').disabled).toBe(true);
  act(() => prueba.rival('Luis'));
  expect(screen.getByRole('heading', {name: 'Luis'})).toBeTruthy();
  pulsar('Repartir cartas');
  await pasar(2000);
  expect(document.querySelectorAll('#jugadores > li')).toHaveLength(2);
  expect(document.querySelector('#jugadores h2').textContent).toBe('Ana (tú)');
});

test('en línea: con el enlace solo falta el nombre, y no reparte quien llega después', async () => {
  prueba.rival('Luis');
  enDireccion('?sala=gafe7');
  abrir();
  expect(screen.getByLabelText('Código de la sala').value).toBe('GAFE7');
  expect(hayBoton('Crear sala')).toBe(false);
  escribir('Tu nombre', 'Ana');
  pulsar('Entrar');
  await pasar(10);
  expect(hayBoton('Repartir cartas')).toBe(false);
  expect(screen.getByText('Luis repartirá cuando estéis todos.')).toBeTruthy();
});

test('en línea: avisa si la sala no existe, y deja volver a la portada', async () => {
  enDireccion('?sala=ABCDE');
  abrir();
  pulsar('Entrar');
  await pasar(10);
  expect(screen.getByRole('alert').textContent).toContain('No hay ninguna sala con ese código');
  pulsar('Volver');
  expect(boton('Comenzar a jugar')).toBeTruthy();
  expect(location.search).toBe('');
});

test('en línea: sin servidor de salas lo dice', async () => {
  prueba.cortar(true);
  await crearSalaComo('Ana');
  expect(screen.getByRole('alert').textContent).toContain('No se ha podido conectar');
  enDireccion('?sala=GAFE7');
  cleanup();
  abrir();
  pulsar('Entrar');
  await pasar(10);
  expect(screen.getByRole('alert').textContent).toContain('No se ha podido conectar');
});

test('en línea: solo se juega en el turno propio', async () => {
  await jugarCon({jugadores: [{mano: [3]}, {mano: [4]}], mazo: [5, 6]});
  expect(screen.getByText(/^Te quedan/)).toBeTruthy();
  pulsar('Pedir carta');
  await pasar(ENTRE_JUGADAS);
  expect(manos()).toEqual([[3, 5], [4]]);
  expect(hayBoton('Pedir carta')).toBe(false);
  expect(screen.getByText('Le toca a Luis')).toBeTruthy();
  act(() => prueba.juega('Luis', ACCIONES.PEDIR));
  await pasar(10);
  expect(manos()).toEqual([[3, 5], [4, 6]]);
  expect(document.activeElement).toBe(boton('Pedir carta'));
});

test('en línea: una especial se usa contra un rival, y él decide si se protege', async () => {
  await jugarCon({jugadores: [{mano: [3], especiales: ['mitad']}, {estado: 'plantado', mano: [10], total: 10, especiales: ['escudo']}], mazo: [5]});
  pulsar('Especiales: 1');
  pulsar('Mitad');
  pulsar('Contra Luis');
  await pasar(ENTRE_JUGADAS);
  expect(aviso()).toContain('contra Luis, que puede gastar su Escudo');
  expect(hayBoton('Protegerme')).toBe(false);
  act(() => prueba.juega('Luis', ACCIONES.DEFENSA, {seProtege: false}));
  await pasar(10);
  expect(prueba.sala.partida.jugadores[1].total).toBe(5);
  expect(aviso()).toContain('Ana usa Mitad contra Luis');
});

test('en línea: lo que pasa durante la burla se enseña después', async () => {
  await jugarCon({jugadores: [{mano: [3]}, {mano: [4]}], mazo: [3, 6, 7]});
  pulsar('Pedir carta');
  await pasar(ENTRE_JUGADAS);
  expect(screen.getByText('¡Otro 3!')).toBeTruthy();
  act(() => prueba.juega('Luis', ACCIONES.PEDIR));
  await pasar(100);
  expect(manos()[1]).toEqual([4]);
  await pasar(BURLA.dura);
  expect(manos()[1]).toEqual([4, 6]);
});

test('en línea: la ronda siguiente llega con su telón', async () => {
  await jugarCon({jugadores: [{mano: [3]}, {estado: 'plantado', mano: [4], total: 4}]});
  pulsar('Plantarse con 3');
  await pasar(VER_RESULTADO);
  expect(screen.getByText('Ahora se reparte otra ronda')).toBeTruthy();
  act(prueba.vence);
  await pasar(CAMBIO_DE_RONDA.recoger);
  expect(document.getElementById('paso')).toBeTruthy();
  await pasar(CAMBIO_DE_RONDA.repartir + REPARTO.espera);
  expect(document.getElementById('info').textContent).toContain('Ronda 2');
});

test('en línea: al recargar se vuelve al asiento sin escribir nada', async () => {
  await jugarCon({jugadores: [{mano: [3]}, {mano: [4]}], mazo: [5]});
  cleanup();
  prueba.cortar(false);
  abrir();
  await pasar(10);
  expect(manos()).toEqual([[3], [4]]);
  expect(prueba.sala.asientos).toHaveLength(2);
});

test('en línea: si se corta la conexión lo dice y vuelve sola', async () => {
  await jugarCon({jugadores: [{mano: [3]}, {mano: [4]}], mazo: [5, 6]});
  act(() => prueba.cortar(true));
  expect(screen.getByText(/^Sin conexión\. Intentando/)).toBeTruthy();
  await pasar(3000);
  prueba.levantar();
  await pasar(8000);
  expect(screen.queryByText(/^Sin conexión\. Intentando/)).toBe(null);
  pulsar('Pedir carta');
  await pasar(10);
  expect(manos()[0]).toEqual([3, 5]);
});

test('en línea: la mesa señala a quien se ha ido', async () => {
  await jugarCon({jugadores: [{mano: [3]}, {mano: [4]}], mazo: [5]});
  act(() => prueba.pide('Luis', {tipo: PIDE.SALIR}));
  expect(screen.getByText('Ha salido')).toBeTruthy();
});

test('en línea: el podio ofrece la revancha a quien reparte, o la sala de espera', async () => {
  await jugarCon({jugadores: [{mano: [3, 8], total: 190}, {estado: 'plantado', mano: [4], total: 40}]});
  pulsar('Plantarse con 11');
  await pasar(VER_RESULTADO);
  expect(screen.getByRole('dialog', {name: 'Ana gana la partida'})).toBeTruthy();
  pulsar('Volver a la sala');
  await pasar(10);
  expect(boton('Repartir cartas')).toBeTruthy();
});

test('en línea: quien no reparte espera la revancha', async () => {
  prueba.rival('Luis');
  enDireccion('?sala=GAFE7');
  abrir();
  pulsar('Entrar');
  await pasar(10);
  prueba.pide('Luis', {tipo: PIDE.EMPEZAR});
  await pasar(3000);
  prueba.sala.partida = {...partidaCon({jugadores: [{mano: [8], total: 195}, {estado: 'plantado', mano: [4], total: 40}]}), nombres: ['Luis', 'Ana']};
  act(() => prueba.juega('Luis', ACCIONES.PLANTARSE));
  await pasar(VER_RESULTADO + 10);
  expect(screen.getByRole('dialog').textContent).toContain('Luis puede dar la revancha');
  expect(hayBoton('Revancha')).toBe(false);
  expect(document.activeElement).toBe(boton('Ver la mesa'));
  act(() => prueba.pide('Luis', {tipo: PIDE.EMPEZAR}));
  await pasar(1000);
  expect(screen.queryByRole('dialog')).toBe(null);
  expect(document.getElementById('info').textContent).toContain('Ronda 1');
});

test('en línea: salir pide confirmación, vuelve a la portada y no toca la partida local', async () => {
  await jugarCon({jugadores: [{mano: [3]}, {mano: [4]}]});
  pulsar('Opciones');
  expect(hayBoton('Reiniciar partida')).toBe(false);
  pulsar('Salir de la partida');
  expect(screen.getByText(/^Los demás seguirán sin ti/)).toBeTruthy();
  pulsar('Salir');
  expect(boton('Comenzar a jugar')).toBeTruthy();
  expect(prueba.sala.asientos[0].fuera).toBe(true);
  expect(location.search).toBe('');
});

test('en línea: que llegue el turno no cierra las opciones', async () => {
  await jugarCon({jugadores: [{mano: [3]}, {mano: [5]}], turno: 1, mazo: [7, 8, 9]});
  boton('Opciones').focus();
  pulsar('Opciones');
  pulsar('Salir de la partida');
  act(() => prueba.juega('Luis', ACCIONES.PEDIR));
  await pasar(10);
  expect(hayBoton('Pedir carta')).toBe(true);
  expect(screen.getByRole('alertdialog')).toBeTruthy();
});

test('en línea: una partida local a medias espera a que se salga de la sala', async () => {
  guardar(partidaCon({jugadores: [{mano: [9]}, {mano: [8]}]}));
  enDireccion('?sala=GAFE7');
  abrir();
  pulsar('Entrar');
  await pasar(10);
  pulsar('Salir de la sala');
  expect(manos()).toEqual([[9], [8]]);
  expect(leerGuardada().fase).toBe(FASES.JUGANDO);
});

test('en línea: si el asiento se abre en otra ventana, esta lo deja', async () => {
  await jugarCon({jugadores: [{mano: [3]}, {mano: [4]}]});
  await act(async () => prueba.rechazar('otra-ventana'));
  expect(screen.getByRole('alertdialog').textContent).toContain('en otra ventana');
  pulsar('Volver al inicio');
  expect(boton('Comenzar a jugar')).toBeTruthy();
});
