import {vi} from 'vitest';
import {asientoDe, atender, crearSala, desconectar, entrar, vencer, vistaPara} from '../../servidor/sala.js';
import {PIDE, RESPONDE} from '../../src/red/protocolo.js';

// Una sala de verdad sin servidor: el WebSocket del navegador habla directamente con servidor/sala.js.
// Los rivales se manejan desde la prueba con rival() y pide()
export function ponerSala(codigo = 'GAFE7') {
  const sala = crearSala(codigo, Date.now()), conexiones = new Set();
  let fichas = 0, caida = false;

  const responder = (conexion, mensaje) => conexion.onmessage?.({data: JSON.stringify(mensaje)});

  function publicar(sucesos) {
    conexiones.forEach(conexion => {
      if (conexion.ficha && asientoDe(sala, conexion.ficha) >= 0) responder(conexion, vistaPara(sala, conexion.ficha, sucesos, Date.now()));
    });
  }

  function pide(ficha, mensaje) {
    const sucesos = atender(sala, ficha, mensaje, Date.now());
    if (sucesos !== undefined) publicar(sucesos);
  }

  class Conexion {
    static OPEN = 1;

    constructor(direccion) {
      this.direccion = direccion;
      this.readyState = 0;
      setTimeout(() => {
        if (caida) return this.onclose?.({});
        this.readyState = 1;
        conexiones.add(this);
        this.onopen?.({});
      });
    }

    send(texto) {
      if (texto === 'ping') return;
      const mensaje = JSON.parse(texto);
      if (this.ficha) return pide(this.ficha, mensaje);
      if (mensaje.tipo !== PIDE.ENTRAR) return;
      const {ficha, error} = this.direccion.endsWith(codigo) ? entrar(sala, mensaje, `ficha-${fichas++}`, Date.now()) : {error: 'no-existe'};
      if (error) return responder(this, {tipo: RESPONDE.ERROR, motivo: error});
      this.ficha = ficha;
      publicar(null);
    }

    close() {
      this.readyState = 3;
      if (!conexiones.delete(this) || !this.ficha) return;
      desconectar(sala, this.ficha, Date.now());
      publicar(null);
    }
  }

  vi.stubGlobal('WebSocket', Conexion);
  vi.stubGlobal('fetch', vi.fn(async () => ({ok: !caida, json: async () => ({codigo})})));

  return {
    sala,
    rival(nombre) {
      entrar(sala, {nombre}, nombre, Date.now());
      publicar(null);
    },
    pide,
    juega: (ficha, accion, datos) => pide(ficha, {tipo: PIDE.JUGAR, jugada: sala.jugada, accion, ...datos}),
    vence: () => publicar(vencer(sala, sala.vence)),
    publicar,
    cortar(sinVuelta) {
      caida = sinVuelta;
      [...conexiones].forEach(conexion => {
        conexion.close();
        conexion.onclose?.({});
      });
    },
    rechazar: motivo => conexiones.forEach(conexion => responder(conexion, {tipo: RESPONDE.ERROR, motivo})),
    levantar() { caida = false; },
  };
}
