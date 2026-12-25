import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './App.jsx';
import {JuegoContext} from './aplicacion/contexto.js';
import {crearJuego} from './aplicacion/juego.js';
import './estilos/principal.css';

const juego = crearJuego();
juego.iniciar();

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <JuegoContext value={juego}>
      <App/>
    </JuegoContext>
  </StrictMode>,
);
