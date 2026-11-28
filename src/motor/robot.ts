/**
 * El robot de cuadrícula: un mapa con paredes y estrellas, un programa hecho de bloques y un
 * intérprete que lo corre y guarda cada paso para poder animarlo.
 */

export type Direccion = 0 | 1 | 2 | 3; // norte, este, sur, oeste
export type Condicion = 'hay_pared' | 'camino_libre' | 'quedan_estrellas';

export type Bloque =
  | { id: number; tipo: 'avanzar' | 'izquierda' | 'derecha' }
  | { id: number; tipo: 'repetir'; veces: number; cuerpo: Bloque[] }
  | { id: number; tipo: 'mientras'; cond: Condicion; cuerpo: Bloque[] }
  | { id: number; tipo: 'si'; cond: Condicion; cuerpo: Bloque[]; sino: Bloque[] };

export type TipoBloque = Bloque['tipo'];

export interface Mapa {
  ancho: number;
  alto: number;
  paredes: Set<number>;
  estrellas: Set<number>;
  inicio: { x: number; y: number; dir: Direccion };
}

export interface Foto {
  x: number;
  y: number;
  dir: Direccion;
  /** Estrellas que siguen en el mapa. */
  estrellas: number[];
  /** El bloque que se acaba de ejecutar. */
  bloque: number | null;
}

export type Resultado = 'ganaste' | 'faltan' | 'choque' | 'sin_fin';

export interface Corrida {
  fotos: Foto[];
  resultado: Resultado;
}

const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];
const FLECHAS: Record<string, Direccion> = { '^': 0, '>': 1, v: 2, '<': 3 };

/** Lee un mapa de texto: # pared, * estrella, y > < ^ v donde empieza el robot. */
export function leerMapa(filas: string[]): Mapa {
  const ancho = Math.max(...filas.map((f) => f.length));
  const paredes = new Set<number>();
  const estrellas = new Set<number>();
  let inicio: Mapa['inicio'] | null = null;
  filas.forEach((fila, y) => {
    for (let x = 0; x < ancho; x++) {
      const c = fila[x] ?? '#';
      const i = y * ancho + x;
      if (c === '#') paredes.add(i);
      else if (c === '*') estrellas.add(i);
      else if (c in FLECHAS) inicio = { x, y, dir: FLECHAS[c] };
    }
  });
  if (!inicio) throw new Error('El mapa no tiene robot');
  return { ancho, alto: filas.length, paredes, estrellas, inicio };
}

/** Un límite para que un `mientras` mal hecho no congele la página. */
export const MAX_PASOS = 400;

class Fin extends Error {
  constructor(public resultado: Resultado) {
    super(resultado);
  }
}

export function ejecutar(mapa: Mapa, programa: Bloque[]): Corrida {
  let { x, y, dir } = mapa.inicio;
  const estrellas = new Set(mapa.estrellas);
  const fotos: Foto[] = [{ x, y, dir, estrellas: [...estrellas], bloque: null }];
  let vueltas = 0;

  const enfrente = () => {
    const nx = x + DX[dir];
    const ny = y + DY[dir];
    const fuera = nx < 0 || ny < 0 || nx >= mapa.ancho || ny >= mapa.alto;
    return fuera || mapa.paredes.has(ny * mapa.ancho + nx);
  };
  const cumple = (c: Condicion) => (c === 'hay_pared' ? enfrente() : c === 'camino_libre' ? !enfrente() : estrellas.size > 0);
  const contar = () => {
    if (++vueltas > MAX_PASOS) throw new Fin('sin_fin');
  };
  const foto = (bloque: number) => {
    fotos.push({ x, y, dir, estrellas: [...estrellas], bloque });
    if (estrellas.size === 0) throw new Fin('ganaste');
  };

  const correr = (bloques: Bloque[]) => {
    for (const b of bloques) {
      contar();
      switch (b.tipo) {
        case 'avanzar':
          if (enfrente()) {
            fotos.push({ x, y, dir, estrellas: [...estrellas], bloque: b.id });
            throw new Fin('choque');
          }
          x += DX[dir];
          y += DY[dir];
          estrellas.delete(y * mapa.ancho + x);
          foto(b.id);
          break;
        case 'izquierda':
          dir = ((dir + 3) % 4) as Direccion;
          foto(b.id);
          break;
        case 'derecha':
          dir = ((dir + 1) % 4) as Direccion;
          foto(b.id);
          break;
        case 'repetir':
          for (let k = 0; k < b.veces; k++) correr(b.cuerpo);
          break;
        case 'mientras':
          while (cumple(b.cond)) {
            contar();
            correr(b.cuerpo);
          }
          break;
        case 'si':
          correr(cumple(b.cond) ? b.cuerpo : b.sino);
          break;
      }
    }
  };

  try {
    correr(programa);
    return { fotos, resultado: estrellas.size === 0 ? 'ganaste' : 'faltan' };
  } catch (e) {
    if (e instanceof Fin) return { fotos, resultado: e.resultado };
    throw e;
  }
}

/** Cuántos bloques usa un programa, contando los que van adentro de otros. */
export function contarBloques(programa: Bloque[]): number {
  let n = 0;
  for (const b of programa) {
    n++;
    if ('cuerpo' in b) n += contarBloques(b.cuerpo);
    if (b.tipo === 'si') n += contarBloques(b.sino);
  }
  return n;
}

const PY_COND: Record<Condicion, string> = {
  hay_pared: 'hay_pared()',
  camino_libre: 'camino_libre()',
  quedan_estrellas: 'quedan_estrellas()',
};

/** El mismo programa escrito en Python, con un número de bloque por línea para resaltarla. */
export function aPython(programa: Bloque[]): { texto: string; bloque: number | null }[] {
  const lineas: { texto: string; bloque: number | null }[] = [];
  const escribir = (bloques: Bloque[], sangria: string) => {
    if (bloques.length === 0) lineas.push({ texto: `${sangria}pass`, bloque: null });
    for (const b of bloques) {
      switch (b.tipo) {
        case 'avanzar':
        case 'izquierda':
        case 'derecha':
          lineas.push({ texto: `${sangria}${b.tipo === 'avanzar' ? 'avanzar' : `girar_${b.tipo}`}()`, bloque: b.id });
          break;
        case 'repetir':
          lineas.push({ texto: `${sangria}for vez in range(${b.veces}):`, bloque: b.id });
          escribir(b.cuerpo, sangria + '    ');
          break;
        case 'mientras':
          lineas.push({ texto: `${sangria}while ${PY_COND[b.cond]}:`, bloque: b.id });
          escribir(b.cuerpo, sangria + '    ');
          break;
        case 'si':
          lineas.push({ texto: `${sangria}if ${PY_COND[b.cond]}:`, bloque: b.id });
          escribir(b.cuerpo, sangria + '    ');
          if (b.sino.length > 0) {
            lineas.push({ texto: `${sangria}else:`, bloque: b.id });
            escribir(b.sino, sangria + '    ');
          }
          break;
      }
    }
  };
  if (programa.length > 0) escribir(programa, '');
  return lineas;
}
