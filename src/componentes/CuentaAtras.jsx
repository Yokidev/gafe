import {useEffect, useState} from 'react';
import {PLAZO_TURNO} from '../ritmo.js';

// Segundos que quedan hasta "vence". Parte del plazo es para ver la jugada anterior: ese rato no se cuenta
export function CuentaAtras({vence}) {
  const [ahora, setAhora] = useState(Date.now);

  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 250);
    return () => clearInterval(reloj);
  }, []);

  return Math.ceil(Math.min(PLAZO_TURNO, Math.max(0, vence - ahora)) / 1000);
}
