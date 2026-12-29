import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {Raiz} from './Raiz.jsx';
import {crearModos} from './aplicacion/modos.js';
import './estilos/principal.css';

const modos = crearModos();
modos.iniciar();

createRoot(document.getElementById('raiz')).render(<StrictMode><Raiz modos={modos}/></StrictMode>);
