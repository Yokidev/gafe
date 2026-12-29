import {ERRORES, esCodigo, limpiarCodigo} from '../red/protocolo.js';
import {SIN_SERVIDOR, pedirSala} from '../red/conexion.js';
import {FASES} from '../nucleo/reglas.js';
import {cargarAsiento, guardarAsiento} from './almacen.js';
import {crearJuego} from './juego.js';
import {crearJuegoEnLinea} from './juegoEnLinea.js';

const PARAMETRO = 'sala';

// Qué partida se está jugando: la de este dispositivo, que siempre existe, o la de una sala
export function crearModos() {
  const local = crearJuego();
  let estado = {
    juego: local,
    invitacion: null,   // código del enlace con el que se ha abierto la página
    entrando: false,
    error: null,        // por qué no se ha podido entrar
  };
  const oyentes = new Set();

  const leer = () => estado;

  function suscribir(oyente) {
    oyentes.add(oyente);
    return () => oyentes.delete(oyente);
  }

  function publicar(cambios) {
    estado = {...estado, ...cambios};
    oyentes.forEach(oyente => oyente());
  }

  // Quien recarga la página o reabre el enlace vuelve a su asiento sin escribir nada
  function iniciar() {
    local.iniciar();
    const codigo = limpiarCodigo(new URLSearchParams(location.search).get(PARAMETRO) ?? '');
    if (!esCodigo(codigo)) return;
    publicar({invitacion: codigo});
    const {codigo: anterior, nombre, ficha} = cargarAsiento();
    if (anterior === codigo && ficha) conectar(codigo, nombre, ficha);
  }

  async function crearSala(nombre) {
    if (estado.entrando) return;
    publicar({entrando: true, error: null});
    try {
      conectar(await pedirSala(), nombre);
    } catch {
      publicar({entrando: false, error: SIN_SERVIDOR});
    }
  }

  function entrarEnSala(texto, nombre) {
    const codigo = limpiarCodigo(texto);
    if (estado.entrando) return;
    if (!esCodigo(codigo)) return publicar({error: ERRORES.NO_EXISTE});
    const {codigo: anterior, ficha} = cargarAsiento();
    conectar(codigo, nombre, anterior === codigo ? ficha : undefined);
  }

  // El juego en línea no se enseña hasta que la sala deja entrar
  function conectar(codigo, nombre, ficha) {
    publicar({entrando: true, error: null});
    const juego = crearJuegoEnLinea({
      codigo, nombre, ficha, mudo: local.leer().partida.mudo,
      alEntrar({error, ficha}) {
        if (estado.juego === juego) return;   // un error posterior lo enseña la propia sala
        if (error) return publicar({entrando: false, error});
        guardarAsiento({codigo, nombre, ficha});
        cambiarDireccion(codigo);
        if (local.leer().partida.fase === FASES.CONFIGURACION) local.salir();   // para volver después a la portada
        publicar({juego, invitacion: null, entrando: false});
      },
      alSalir: volver,
    });
  }

  // De la sala a este dispositivo
  function volver() {
    const {juego} = estado;
    if (juego !== local) juego.cerrar();
    guardarAsiento({nombre: cargarAsiento().nombre});
    cambiarDireccion(null);
    local.iniciar();
    publicar({juego: local, invitacion: null, error: null});
  }

  function rechazarInvitacion() {
    cambiarDireccion(null);
    publicar({invitacion: null, error: null});
  }

  const olvidarError = () => { if (estado.error) publicar({error: null}); };

  return {leer, suscribir, iniciar, crearSala, entrarEnSala, volver, rechazarInvitacion, olvidarError};
}

export function direccionDe(codigo) {
  const direccion = new URL(location.href);
  direccion.search = codigo ? `?${PARAMETRO}=${codigo}` : '';
  direccion.hash = '';
  return direccion.href;
}

const cambiarDireccion = codigo => history.replaceState(null, '', direccionDe(codigo));
