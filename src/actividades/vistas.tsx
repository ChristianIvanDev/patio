import type { ReactNode } from 'react';
import { ArmaTuObby } from './ArmaTuObby';
import { ArteConCodigo } from './ArteConCodigo';
import { CambiaElJuego } from './CambiaElJuego';
import { CaminoAlumno } from './CaminoAlumno';
import { ProgramaAlRobot } from './ProgramaAlRobot';
import { VidaReal } from './VidaReal';

/** El componente de cada actividad, por su identificador. */
export const VISTAS: Record<string, () => ReactNode> = {
  juego: () => <CambiaElJuego />,
  robot: () => <ProgramaAlRobot />,
  arte: () => <ArteConCodigo />,
  obby: () => <ArmaTuObby />,
  'vida-real': () => <VidaReal />,
  camino: () => <CaminoAlumno />,
};
