import '../estilos/base.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { motor, ProveedorMovimiento } from '../obsidiana';
import { App } from './App';
import { HOY } from './datos';

// La muestra vive en el día de sus datos: los calendarios y el cronograma marcan ese como hoy
motor.config.hoy = HOY;

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('No se encontró el elemento #raiz');

createRoot(raiz).render(
  <StrictMode>
    {/* Recuerda si la persona pidió menos movimiento en esta herramienta, además de lo que diga su equipo */}
    <ProveedorMovimiento>
      <App />
    </ProveedorMovimiento>
  </StrictMode>,
);
