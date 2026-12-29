import {crearSucesos} from '../nucleo/sucesos.js';

// Lo que se dicen el navegador y la sala. Lo usan los dos lados, así que no depende de ninguno.

// Del navegador a la sala. ENTRAR es siempre el primero de cada conexión
export const PIDE = Object.freeze({
  ENTRAR: 'entrar',         // {nombre, ficha?}: con la ficha se recupera el asiento
  EMPEZAR: 'empezar',       // reparte, y al final de la partida da la revancha
  JUGAR: 'jugar',           // {jugada, accion, ...datos de la acción}
  REUNIR: 'reunir',         // al acabar la partida, vuelve a la sala de espera
  SALIR: 'salir',
});

export const ACCIONES = Object.freeze({
  PEDIR: 'pedir',
  PLANTARSE: 'plantarse',
  ESPECIAL: 'especial',     // {indiceCarta, indiceRival}
  DEFENSA: 'defensa',       // {seProtege}
});

// De la sala al navegador: siempre todo lo que ese jugador puede ver, o por qué no puede entrar
export const RESPONDE = Object.freeze({SALA: 'sala', ERROR: 'error'});

export const ERRORES = Object.freeze({
  NO_EXISTE: 'no-existe',
  LLENA: 'llena',
  EMPEZADA: 'empezada',
  OTRA_VENTANA: 'otra-ventana',   // el mismo asiento se ha abierto en otra pestaña
});

// Para mantener viva la conexión. La sala contesta sin despertarse
export const LATIDO = {ida: 'ping', vuelta: 'pong'};

export const LARGO_CODIGO = 5;
export const LETRAS_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // sin 0, O, 1 ni I, que se confunden

export const limpiarCodigo = texto => texto.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, LARGO_CODIGO);
export const esCodigo = texto => texto.length === LARGO_CODIGO && [...texto].every(letra => LETRAS_CODIGO.includes(letra));

// Un Map no cabe en JSON
export const empaquetarSucesos = sucesos => ({...sucesos, repartos: [...sucesos.repartos]});
export const desempaquetarSucesos = sucesos => sucesos ? {...sucesos, repartos: new Map(sucesos.repartos)} : crearSucesos();
