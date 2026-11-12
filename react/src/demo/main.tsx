import '../estilos/base.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ProveedorMovimiento } from '../obsidiana';
import { App } from './App';

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('No se encontró el elemento #raiz');

createRoot(raiz).render(
  <StrictMode>
    {/*
      Movimiento reducido: sigue la preferencia del sistema y el interruptor propio de la
      herramienta (página Sistema › Movimiento). Equivale a <MotionConfig reducedMotion="user">
      más ese interruptor.
    */}
    <ProveedorMovimiento>
      <App />
    </ProveedorMovimiento>
  </StrictMode>,
);
