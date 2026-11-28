import type { ReactNode } from 'react';
import { CambiaElJuego } from './CambiaElJuego';

/** El componente de cada actividad, por su identificador. */
export const VISTAS: Record<string, () => ReactNode> = {
  juego: () => <CambiaElJuego />,
};
