import type { TipoBloque } from '../motor/robot';

export interface NivelRobot {
  titulo: string;
  /** Lo que se aprende, dicho para un alumno. */
  idea: string;
  mapa: string[];
  bloques: TipoBloque[];
  /** Con cuántos bloques o menos se gana la estrella dorada. */
  meta: number;
}

const BASICOS: TipoBloque[] = ['avanzar', 'izquierda', 'derecha'];

export const NIVELES_ROBOT: NivelRobot[] = [
  {
    titulo: 'Primeros pasos',
    idea: 'Una computadora hace exactamente lo que le dices, en orden. Junta las dos estrellas.',
    mapa: ['#######', '#>.*.*#', '#######'],
    bloques: ['avanzar'],
    meta: 4,
  },
  {
    titulo: 'Dar la vuelta',
    idea: 'El robot gira sobre su lugar. Piensa hacia dónde mira antes de avanzar.',
    mapa: ['######', '#>..##', '###.##', '###*##', '######'],
    bloques: BASICOS,
    meta: 5,
  },
  {
    titulo: 'Repetir',
    idea: 'Nueve estrellas y solo dos bloques. Un ciclo repite lo de adentro las veces que digas.',
    mapa: ['############', '#>*********#', '############'],
    bloques: [...BASICOS, 'repetir'],
    meta: 2,
  },
  {
    titulo: 'La escalera',
    idea: 'Busca el pedazo que se repite: un escalón. Mételo en un ciclo.',
    mapa: ['#######', '#####*#', '####*.#', '###*.##', '##*.###', '#>.####', '#######'],
    bloques: [...BASICOS, 'repetir'],
    meta: 5,
  },
  {
    titulo: 'Ciclo dentro de ciclo',
    idea: 'Cada lado del cuadrado es un ciclo, y los cuatro lados son otro ciclo.',
    mapa: ['######', '#>***#', '#*##*#', '#*##*#', '#****#', '######'],
    bloques: [...BASICOS, 'repetir'],
    meta: 4,
  },
  {
    titulo: 'Mientras se pueda',
    idea: '¿Y si no sabes cuántas veces? «Mientras» repite hasta que la condición deja de cumplirse.',
    mapa: ['##########', '#>.*..*.*#', '##########'],
    bloques: ['avanzar', 'mientras'],
    meta: 2,
  },
  {
    titulo: 'El caracol',
    idea: 'Una decisión: si hay pared, gira; si no, avanza. Así un robot aspiradora recorre tu casa.',
    mapa: ['#######', '#>.*..#', '#####.#', '#*.*#*#', '#.###.#', '#..*..#', '#######'],
    bloques: [...BASICOS, 'mientras', 'si'],
    meta: 4,
  },
  {
    titulo: 'Cortar el pasto',
    idea: 'Ida y vuelta, fila por fila. Junta todo lo que aprendiste.',
    mapa: ['#######', '#>****#', '#*****#', '#*****#', '#*****#', '#######'],
    bloques: [...BASICOS, 'repetir', 'mientras', 'si'],
    meta: 11,
  },
];
