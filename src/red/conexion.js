import {LATIDO, RESPONDE} from './protocolo.js';

export const SIN_SERVIDOR = 'sin-servidor';   // el motivo que no da la sala, porque no se ha llegado a ella

const RUTA = '/api/salas';
const REINTENTO = {primero: 500, maximo: 8000};
const CADA_LATIDO = 25_000;
const SIN_RESPUESTA = 8000;

// Pide una sala nueva y devuelve su código. Falla si no hay servidor de salas
export async function pedirSala() {
  const respuesta = await fetch(RUTA, {method: 'POST'});
  if (!respuesta.ok) throw new Error(`La sala no se ha creado: ${respuesta.status}`);
  return (await respuesta.json()).codigo;
}

// Conexión con una sala, que se rehace sola si se corta. Avisa cada vez que se abre, para volver a presentarse.
// Tras cerrar() o un error de la sala, que es definitivo, no lo intenta más
export function crearConexion(codigo, {alAbrir, alRecibir, alCortarse}) {
  let socket;
  let intentos = 0;
  let terminada = false;
  let relojReintento;
  let relojLatido;

  function conectar() {
    clearTimeout(relojReintento);
    const {protocol, host} = location;
    const nuevo = socket = new WebSocket(`${protocol === 'https:' ? 'wss' : 'ws'}://${host}${RUTA}/${codigo}`);
    const siSigue = accion => ev => { if (socket === nuevo) accion(ev); };   // los avisos de una conexión ya sustituida no cuentan
    nuevo.onopen = siSigue(() => {
      intentos = 0;
      latir();
      alAbrir();
    });
    nuevo.onmessage = siSigue(({data}) => {
      latir();
      if (data === LATIDO.vuelta) return;
      const mensaje = JSON.parse(data);
      if (mensaje.tipo === RESPONDE.ERROR) cerrar();
      alRecibir(mensaje);
    });
    nuevo.onclose = siSigue(reintentar);
  }

  function reintentar() {
    if (terminada) return;
    abandonar();
    alCortarse();
    clearTimeout(relojReintento);
    relojReintento = setTimeout(conectar, Math.min(REINTENTO.maximo, REINTENTO.primero * 2 ** intentos++));
  }

  // Una red móvil puede cortarse sin avisar: si no contesta al latido, se da por perdida
  function latir() {
    clearTimeout(relojLatido);
    relojLatido = setTimeout(() => {
      decir(LATIDO.ida);
      relojLatido = setTimeout(reintentar, SIN_RESPUESTA);
    }, CADA_LATIDO);
  }

  function abandonar() {
    clearTimeout(relojLatido);
    const anterior = socket;
    socket = null;
    anterior?.close();
  }

  // Al volver a la pestaña o recuperar la red no se espera al siguiente intento
  function despertar() {
    if (document.hidden || terminada) return;
    if (!socket) conectar();
    else decir(LATIDO.ida);
  }

  function decir(texto) {
    if (socket?.readyState === WebSocket.OPEN) socket.send(texto);
  }

  function cerrar() {
    terminada = true;
    clearTimeout(relojReintento);
    removeEventListener('online', despertar);
    document.removeEventListener('visibilitychange', despertar);
    abandonar();
  }

  addEventListener('online', despertar);
  document.addEventListener('visibilitychange', despertar);
  conectar();

  return {enviar: mensaje => decir(JSON.stringify(mensaje)), cerrar};
}
