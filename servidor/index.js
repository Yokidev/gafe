import {LARGO_CODIGO, LETRAS_CODIGO, esCodigo} from '../src/red/protocolo.js';

export {SalaDurable} from './SalaDurable.js';

const RUTA = '/api/salas';
const INTENTOS = 5;

// Lo que no empieza por /api son los archivos de la web, que Cloudflare sirve sin pasar por aquí
export default {
  async fetch(peticion, _, contexto) {
    const salas = contexto.exports.SalaDurable;
    const {pathname, origin} = new URL(peticion.url);
    if (peticion.headers.has('Origin') && peticion.headers.get('Origin') !== origin) return new Response(null, {status: 403});
    if (pathname === RUTA && peticion.method === 'POST') return crearSala(salas);
    const codigo = pathname.startsWith(`${RUTA}/`) ? pathname.slice(RUTA.length + 1) : '';
    if (!esCodigo(codigo)) return new Response(null, {status: 404});
    if (peticion.headers.get('Upgrade') !== 'websocket') return new Response(null, {status: 426});
    return salas.getByName(codigo).fetch(peticion);
  },
};

async function crearSala(salas) {
  for (let i = 0; i < INTENTOS; i++) {
    const codigo = codigoAlAzar();
    if (await salas.getByName(codigo).crear(codigo)) return Response.json({codigo}, {status: 201});
  }
  return new Response(null, {status: 503});
}

// Hay 32 letras, que dividen justo los 256 valores de un byte: todas salen por igual
function codigoAlAzar() {
  return Array.from(crypto.getRandomValues(new Uint8Array(LARGO_CODIGO)), byte => LETRAS_CODIGO[byte % LETRAS_CODIGO.length]).join('');
}
