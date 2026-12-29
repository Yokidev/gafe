import {beforeEach, expect, test} from 'vitest';
import {ESPECIALES} from '../../src/nucleo/especiales.js';
import {objetivosDe} from '../../src/nucleo/efectos.js';
import {ESTADOS, FASES, MAX_JUGADORES} from '../../src/nucleo/reglas.js';
import {ACCIONES, ERRORES, PIDE, desempaquetarSucesos} from '../../src/red/protocolo.js';
import {PLAZOS, anfitrionDe, atender, caducaEn, crearSala, desconectar, entrar, vencer, vistaPara} from '../../servidor/sala.js';
import {partidaCon} from '../ayudas.js';

const MINUTO = 60_000;
let sala, ahora;

const sentar = (...nombres) => nombres.forEach(nombre => entrar(sala, {nombre}, `ficha-${nombre}`, ahora));
const pedir = (nombre, tipo, datos) => atender(sala, `ficha-${nombre}`, {tipo, ...datos}, ahora);
const jugar = (nombre, accion, datos) => pedir(nombre, PIDE.JUGAR, {jugada: sala.jugada, accion, ...datos});
const vista = (nombre, sucesos = null) => vistaPara(sala, `ficha-${nombre}`, sucesos, ahora);

// Sala con una partida en una situación concreta. Los asientos se llaman como sus jugadores: J1, J2…
function salaCon(situacion) {
  sentar(...situacion.jugadores.map((_, i) => `J${i + 1}`));
  pedir('J1', PIDE.EMPEZAR);
  sala.partida = partidaCon(situacion);
}

beforeEach(() => {
  ahora = 1000;
  sala = crearSala('GAFE7', ahora);
});

test('sala: se entra con nombre, y los repetidos o vacíos se distinguen', () => {
  sentar('Ana', 'x');
  entrar(sala, {nombre: ' ana '}, 'c', ahora);
  entrar(sala, {nombre: 7}, 'd', ahora);
  entrar(sala, {nombre: 'María de los Ángeles y más'}, 'e', ahora);
  entrar(sala, {nombre: 'María de los Ángeles'}, 'f', ahora);
  expect(sala.asientos.map(asiento => asiento.nombre)).toEqual(['Ana', 'x', 'ana 2', 'Jugador 4', 'María de los Ángeles', 'María de los Ángel 2']);
});

test('sala: llena o empezada no admite a nadie, pero sí a quien vuelve', () => {
  sentar(...Array.from({length: MAX_JUGADORES}, (_, i) => `J${i}`));
  expect(entrar(sala, {nombre: 'Eva'}, 'eva', ahora)).toEqual({error: ERRORES.LLENA});
  pedir('J5', PIDE.SALIR);
  pedir('J0', PIDE.EMPEZAR);
  expect(entrar(sala, {nombre: 'Eva'}, 'eva', ahora)).toEqual({error: ERRORES.EMPEZADA});
  desconectar(sala, 'ficha-J2', ahora);
  expect(vista('J0').asientos[2].conectado).toBe(false);
  expect(entrar(sala, {nombre: 'otro', ficha: 'ficha-J2'}, 'nueva', ahora)).toEqual({ficha: 'ficha-J2'});
  expect(vista('J2')).toMatchObject({tu: 2, asientos: {2: {nombre: 'J2', conectado: true}}});
});

test('sala: solo reparte el anfitrión, y hacen falta dos', () => {
  sentar('Ana');
  expect(pedir('Ana', PIDE.EMPEZAR)).toBe(undefined);
  sentar('Luis');
  expect(pedir('Luis', PIDE.EMPEZAR)).toBe(undefined);
  expect(pedir('Ana', PIDE.EMPEZAR).repartos.size).toBeGreaterThan(0);
  expect(sala.partida).toMatchObject({fase: FASES.JUGANDO, ronda: 1, nombres: ['Ana', 'Luis']});
  expect(pedir('Ana', PIDE.EMPEZAR)).toBe(undefined);
});

test('sala: si el anfitrión se va o pierde la conexión, lo es el siguiente', () => {
  sentar('Ana', 'Luis', 'Marta');
  desconectar(sala, 'ficha-Ana', ahora);
  expect(vista('Luis').anfitrion).toBe(1);
  entrar(sala, {ficha: 'ficha-Ana'}, 'x', ahora);
  expect(vista('Luis').anfitrion).toBe(0);
  pedir('Ana', PIDE.SALIR);
  expect(vista('Luis')).toMatchObject({tu: 0, anfitrion: 0});
});

test('sala: no juega quien no tiene el turno, ni lo que llega tarde', () => {
  salaCon({jugadores: [{mano: [3]}, {mano: [4]}], mazo: [5, 6]});
  const {jugada} = sala;
  expect(jugar('J2', ACCIONES.PEDIR)).toBe(undefined);
  expect(jugar('J1', ACCIONES.PEDIR)).toBeTruthy();
  expect(atender(sala, 'ficha-J1', {tipo: PIDE.JUGAR, jugada, accion: ACCIONES.PEDIR}, ahora)).toBe(undefined);
  expect(atender(sala, 'inventada', {tipo: PIDE.JUGAR, jugada: sala.jugada, accion: ACCIONES.PEDIR}, ahora)).toBe(undefined);
  expect(sala.partida.jugadores.map(jugador => jugador.mano)).toEqual([[3, 5], [4]]);
});

test.each([
  [ACCIONES.PLANTARSE, {}],
  [ACCIONES.DEFENSA, {seProtege: true}],
  [ACCIONES.ESPECIAL, {}],
  [ACCIONES.ESPECIAL, {indiceCarta: 5, indiceRival: 1}],
  [ACCIONES.ESPECIAL, {indiceCarta: 0, indiceRival: 0}],
  [ACCIONES.ESPECIAL, {indiceCarta: 0, indiceRival: 9}],
  [ACCIONES.ESPECIAL, {indiceCarta: 'length', indiceRival: '1'}],
  ['constructor', {}],
])('sala: rechaza una jugada que no se puede hacer: %s %j', (accion, datos) => {
  salaCon({jugadores: [{especiales: ['robo']}, {mano: [4]}], mazo: [5]});
  const antes = structuredClone(sala);
  expect(jugar('J1', accion, datos)).toBe(undefined);
  expect(sala).toEqual(antes);
});

test('sala: solo quien recibe el ataque decide si gasta su Escudo', () => {
  salaCon({jugadores: [{mano: [3], especiales: ['mitad']}, {estado: ESTADOS.PLANTADO, mano: [10], total: 10, especiales: ['escudo']}, {}], mazo: [5]});
  jugar('J1', ACCIONES.ESPECIAL, {indiceCarta: 0, indiceRival: 1});
  expect(jugar('J1', ACCIONES.DEFENSA, {seProtege: false})).toBe(undefined);
  expect(jugar('J3', ACCIONES.DEFENSA, {seProtege: false})).toBe(undefined);
  expect(jugar('J1', ACCIONES.PEDIR)).toBe(undefined);
  expect(jugar('J2', ACCIONES.DEFENSA, {seProtege: true})).toBeTruthy();
  expect(sala.partida).toMatchObject({defensa: null, jugadores: {1: {total: 10, especiales: []}}});
});

test('sala: nadie recibe el orden del mazo ni las fichas de los demás', () => {
  salaCon({jugadores: [{mano: [3]}, {mano: [4]}], mazo: ['robo', 9, 10, 2, 'doble', 9]});
  expect(vista('J2').partida.mazo).toEqual([2, 9, 9, 10, 'doble', 'robo']);
  expect(sala.partida.mazo.at(-1)).toBe('robo');
  expect(JSON.stringify(vista('J2'))).not.toContain('ficha-J1');
});

test('sala: Vidente solo enseña la carta a quien la usa', () => {
  salaCon({jugadores: [{mano: [3], especiales: ['vidente']}, {mano: [4]}], mazo: [9, 1]});
  const sucesos = jugar('J1', ACCIONES.ESPECIAL, {indiceCarta: 0, indiceRival: 0});
  expect(vista('J1', sucesos)).toMatchObject({partida: {revelacion: ' La próxima carta es un 9.'}, sucesos: {efecto: {id: 'vidente', valor: 9}}});
  const ajena = vista('J2', sucesos);
  expect([ajena.partida.revelacion, ajena.sucesos.efecto.valor, ajena.partida.mensaje]).toEqual(['', undefined, 'J1 usa Vidente.']);
});

test('sala: los sucesos llegan iguales al navegador', () => {
  salaCon({jugadores: [{mano: [3]}, {mano: [4]}], mazo: [3]});
  const sucesos = jugar('J1', ACCIONES.PEDIR);
  expect(desempaquetarSucesos(JSON.parse(JSON.stringify(vista('J2', sucesos))).sucesos)).toEqual(sucesos);
});

test('sala: al agotar el tiempo se planta, y sin números pide', () => {
  salaCon({jugadores: [{mano: [3]}, {}], mazo: [8]});
  sala.vence = ahora + PLAZOS.turno;
  expect(vista('J1').restante).toBe(PLAZOS.turno);
  ahora += PLAZOS.turno - 1;
  expect(vencer(sala, ahora)).toBe(undefined);
  ahora++;
  vencer(sala, ahora);
  expect(sala.partida.jugadores[0]).toMatchObject({estado: ESTADOS.PLANTADO, total: 3});
  ahora = sala.vence;
  vencer(sala, ahora);
  expect(sala.partida.jugadores[1].mano).toEqual([8]);
});

test('sala: al agotar el tiempo para defenderse, se protege', () => {
  salaCon({jugadores: [{mano: [3], especiales: ['mitad']}, {estado: ESTADOS.PLANTADO, mano: [10], total: 10, especiales: ['escudo']}]});
  jugar('J1', ACCIONES.ESPECIAL, {indiceCarta: 0, indiceRival: 1});
  ahora = sala.vence;
  vencer(sala, ahora);
  expect(sala.partida).toMatchObject({defensa: null, turno: 0, jugadores: {1: {total: 10}}});
});

test('sala: quien sigue sin conexión espera menos, y al volver recupera el plazo entero', () => {
  salaCon({jugadores: [{mano: [1]}, {mano: [4]}, {mano: [5]}], mazo: [2, 6, 7, 8], turno: 0});
  Object.assign(sala.asientos[1], {desconectado: ahora, agotado: true});
  jugar('J1', ACCIONES.PEDIR);
  expect(sala.vence - ahora).toBe(PLAZOS.ausente);
  entrar(sala, {ficha: 'ficha-J2'}, 'x', ahora);
  expect(sala.vence - ahora).toBe(PLAZOS.turno);
  pedir('J2', PIDE.SALIR);
  expect(sala.vence - ahora).toBe(PLAZOS.fuera);
});

test('sala: si no queda nadie conectado la partida se para hasta que alguien vuelve', () => {
  salaCon({jugadores: [{mano: [1]}, {mano: [4]}]});
  desconectar(sala, 'ficha-J1', ahora);
  expect(sala.vence).not.toBe(null);
  desconectar(sala, 'ficha-J2', ahora);
  expect(sala.vence).toBe(null);
  entrar(sala, {ficha: 'ficha-J2'}, 'x', ahora);
  expect(sala.vence).toBe(ahora + PLAZOS.turno);
});

test('sala: entre rondas espera a que se vea el resultado y reparte otra', () => {
  salaCon({jugadores: [{mano: [3]}, {estado: ESTADOS.PLANTADO, mano: [4], total: 4}]});
  jugar('J1', ACCIONES.PLANTARSE);
  expect(sala.partida.fase).toBe(FASES.RONDA_TERMINADA);
  ahora = sala.vence;
  vencer(sala, ahora);
  expect(sala.partida).toMatchObject({fase: FASES.JUGANDO, ronda: 2});
});

test('sala: en la revancha ya no están los que salieron, y sin dos se vuelve a la espera', () => {
  salaCon({jugadores: [{mano: [3]}, {mano: [4]}, {mano: [5]}]});
  pedir('J1', PIDE.SALIR);
  sala.partida.fase = FASES.FINAL;
  pedir('J2', PIDE.EMPEZAR);
  expect(sala.partida).toMatchObject({nombres: ['J2', 'J3'], ronda: 1, fase: FASES.JUGANDO});
  sala.partida.fase = FASES.FINAL;
  desconectar(sala, 'ficha-J3', ahora);
  ahora += MINUTO;
  expect(pedir('J2', PIDE.EMPEZAR)).toBe(null);
  expect(vista('J2')).toMatchObject({partida: null, asientos: [{nombre: 'J2'}]});
});

test('sala: al acabar se puede volver a la espera y sentar a alguien más', () => {
  salaCon({jugadores: [{mano: [3]}, {mano: [4]}]});
  expect(pedir('J1', PIDE.REUNIR)).toBe(undefined);
  sala.partida.fase = FASES.FINAL;
  expect(pedir('J1', PIDE.REUNIR)).toBe(null);
  sentar('Eva');
  expect(vista('Eva')).toMatchObject({tu: 2, partida: null});
});

test('sala: caduca un día después de la última actividad, y mucho antes si no la estrena nadie', () => {
  expect(caducaEn(sala) - ahora).toBe(PLAZOS.sinEstrenar);
  ahora += MINUTO;
  sentar('Ana');
  expect(caducaEn(sala) - ahora).toBe(PLAZOS.olvidada);
});

// Partidas enteras al azar: siempre terminan, todos ven lo mismo y el estado aguanta el viaje por JSON
const alguno = lista => lista[Math.floor(Math.random() * lista.length)];

function jugadaAlAzar(partida) {
  if (partida.defensa) return {accion: ACCIONES.DEFENSA, seProtege: Math.random() < .5};
  const yo = partida.jugadores[partida.turno];
  const usables = yo.especiales.flatMap((id, indiceCarta) => objetivosDe(partida, id).map(rival => ({accion: ACCIONES.ESPECIAL, indiceCarta, indiceRival: partida.jugadores.indexOf(rival)})));
  if (usables.length && Math.random() < .5) return alguno(usables);
  return {accion: yo.mano.length > 3 && Math.random() < .5 ? ACCIONES.PLANTARSE : ACCIONES.PEDIR};
}

function algoPasa() {
  const {partida} = sala, asiento = alguno(sala.asientos), azar = Math.random();
  if (azar < .02) desconectar(sala, asiento.ficha, ahora);
  else if (azar < .06) entrar(sala, {ficha: asiento.ficha}, 'x', ahora);
  else if (azar < .063 && sala.asientos.filter(({fuera}) => !fuera).length > 2) atender(sala, asiento.ficha, {tipo: PIDE.SALIR}, ahora);
  else if (azar < .1 || partida.fase !== FASES.JUGANDO) {
    if (sala.vence === null) return entrar(sala, {ficha: sala.asientos.find(({fuera}) => !fuera).ficha}, 'x', ahora);
    ahora = sala.vence;
    vencer(sala, ahora);
  } else {
    const indice = partida.defensa?.indiceRival ?? partida.turno;
    atender(sala, sala.asientos[indice].ficha, {tipo: PIDE.JUGAR, jugada: sala.jugada, ...jugadaAlAzar(partida)}, ahora);
  }
}

test.each([2, 3, 4, 5, 6])('sala: cien partidas al azar de %i jugadores terminan', cuantos => {
  for (let n = 0; n < 100; n++) {
    sala = crearSala('GAFE7', ahora);
    sentar(...Array.from({length: cuantos}, (_, i) => `J${i}`));
    pedir('J0', PIDE.EMPEZAR);
    let pasos = 0;
    while (sala.partida.fase !== FASES.FINAL) {
      if (++pasos > 20_000) throw new Error('La partida no termina');
      algoPasa();
      if (pasos % 25 === 0) sala = JSON.parse(JSON.stringify(sala));
    }
    const vistas = sala.asientos.filter(({fuera}) => !fuera).map(({ficha}) => vistaPara(sala, ficha, null, ahora));
    expect(new Set(vistas.map(({partida}) => JSON.stringify(partida.jugadores))).size).toBe(1);
    expect(sala.partida.jugadores.some(({total, estado}) => total >= 200 || estado === ESTADOS.SIETE)).toBe(true);
    expect(sala.partida.mazo.every(carta => carta in ESPECIALES || carta <= 10)).toBe(true);
    expect(anfitrionDe(sala)).toBeLessThan(cuantos);
  }
});
