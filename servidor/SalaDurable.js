import {DurableObject} from 'cloudflare:workers';
import {ERRORES, LATIDO, PIDE, RESPONDE} from '../src/red/protocolo.js';
import {asientoDe, atender, caducaEn, crearSala, desconectar, entrar, vencer, vistaPara} from './sala.js';

const CLAVE = 'sala';
const MAX_CONEXIONES = 20;
const MAX_MENSAJE = 1000;   // caracteres; los del juego no pasan de cien

// Une una sala con sus conexiones. Cloudflare la duerme cuando nadie juega: lo que tiene que durar va en el almacén,
// y cada conexión recuerda la ficha de su asiento
export class SalaDurable extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(LATIDO.ida, LATIDO.vuelta));
    ctx.blockConcurrencyWhile(async () => { this.sala = await ctx.storage.get(CLAVE) ?? null; });
  }

  // false si el código ya se está usando
  async crear(codigo) {
    if (this.sala) return false;
    this.sala = crearSala(codigo, Date.now());
    await this.guardar();
    return true;
  }

  async fetch() {
    const {0: cliente, 1: servidor} = new WebSocketPair();
    this.ctx.acceptWebSocket(servidor);
    if (!this.sala) rechazar(servidor, ERRORES.NO_EXISTE);
    else if (this.ctx.getWebSockets().length > MAX_CONEXIONES) rechazar(servidor, ERRORES.LLENA);
    return new Response(null, {status: 101, webSocket: cliente});
  }

  async webSocketMessage(conexion, texto) {
    const mensaje = leer(texto);
    if (!mensaje || !this.sala) return;
    const {ficha} = conexion.deserializeAttachment() ?? {};
    if (!ficha) return mensaje.tipo === PIDE.ENTRAR ? this.sentar(conexion, mensaje) : undefined;
    const sucesos = atender(this.sala, ficha, mensaje, Date.now());
    if (sucesos !== undefined) await this.publicar(sucesos);
    if (asientoDe(this.sala, ficha) < 0) cerrar(conexion);
  }

  async sentar(conexion, mensaje) {
    const {ficha, error} = entrar(this.sala, mensaje, crypto.randomUUID(), Date.now());
    if (error) return rechazar(conexion, error);
    this.conexionesDe(ficha).forEach(anterior => {
      anterior.serializeAttachment(null);   // al cerrarse no debe marcar el asiento como desconectado
      rechazar(anterior, ERRORES.OTRA_VENTANA);
    });
    conexion.serializeAttachment({ficha});
    await this.publicar(null);
  }

  webSocketClose(conexion) {
    return this.perder(conexion);
  }

  webSocketError(conexion) {
    return this.perder(conexion);
  }

  async perder(conexion) {
    const {ficha} = conexion.deserializeAttachment() ?? {};
    if (!ficha || !this.sala || asientoDe(this.sala, ficha) < 0) return;
    conexion.serializeAttachment(null);
    desconectar(this.sala, ficha, Date.now());
    await this.publicar(null);
  }

  async alarm() {
    if (!this.sala) return;
    const ahora = Date.now();
    if (ahora >= caducaEn(this.sala)) return this.olvidar();
    const sucesos = vencer(this.sala, ahora);
    if (sucesos === undefined) await this.guardar();
    else await this.publicar(sucesos);
  }

  async olvidar() {
    this.ctx.getWebSockets().forEach(conexion => rechazar(conexion, ERRORES.NO_EXISTE));
    this.sala = null;
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  conexionesDe(buscada) {
    return this.ctx.getWebSockets().filter(conexion => conexion.deserializeAttachment()?.ficha === buscada);
  }

  // Primero se guarda: nadie debe ver una jugada que luego se pueda perder
  async publicar(sucesos) {
    await this.guardar();
    const ahora = Date.now();
    this.ctx.getWebSockets().forEach(conexion => {
      const {ficha} = conexion.deserializeAttachment() ?? {};
      if (ficha && asientoDe(this.sala, ficha) >= 0) enviar(conexion, vistaPara(this.sala, ficha, sucesos, ahora));
    });
  }

  async guardar() {
    await this.ctx.storage.put(CLAVE, this.sala);
    await this.ctx.storage.setAlarm(Math.min(this.sala.vence ?? Infinity, caducaEn(this.sala)));
  }
}

function leer(texto) {
  if (typeof texto !== 'string' || texto.length > MAX_MENSAJE) return null;
  try {
    const mensaje = JSON.parse(texto);
    return typeof mensaje?.tipo === 'string' ? mensaje : null;
  } catch {
    return null;
  }
}

function enviar(conexion, mensaje) {
  try {
    conexion.send(JSON.stringify(mensaje));
  } catch {}   // se acaba de cerrar: webSocketClose lo atiende
}

function cerrar(conexion) {
  try {
    conexion.close(1000);
  } catch {}
}

function rechazar(conexion, motivo) {
  enviar(conexion, {tipo: RESPONDE.ERROR, motivo});
  cerrar(conexion);
}
