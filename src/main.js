import {conectarEventos} from './aplicacion/eventos.js';
import {iniciar} from './aplicacion/juego.js';
import {cargarFotoEscudo} from './interfaz/animaciones/burla.js';
import {pintarGuia} from './interfaz/vistas/inicio.js';

pintarGuia();
conectarEventos();
cargarFotoEscudo();
iniciar();
