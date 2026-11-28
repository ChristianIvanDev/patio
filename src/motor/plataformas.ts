/**
 * Motor de plataformas sencillo y determinista: un nivel de casillas y un jugador que corre,
 * salta y choca. Se usa en «Cambia el juego», en el editor de obbys y en el camino del alumno.
 * Las unidades son casillas; el tiempo avanza en pasos fijos de 1/60 de segundo.
 */

export type Casilla = '.' | '#' | '^' | 'M' | 'o' | 'T' | 'S';
/**
 * . vacío · # bloque · ^ pinchos (pierdes) · M meta · o moneda · T trampolín · S salida
 */

export interface Nivel {
  ancho: number;
  alto: number;
  casillas: Casilla[];
}

export interface Parametros {
  /** Casillas por segundo al cuadrado. */
  gravedad: number;
  /** Velocidad hacia arriba al saltar, en casillas por segundo. */
  salto: number;
  /** Velocidad máxima al correr. */
  velocidad: number;
  /** Qué tanto frena al soltar las flechas (0 = hielo, 1 = frena en seco). */
  friccion: number;
  /** Tamaño del personaje, en casillas. */
  tamano: number;
  /** Saltos permitidos antes de tocar el suelo (2 = doble salto). */
  saltos: number;
}

export const PARAMETROS_BASE: Parametros = { gravedad: 40, salto: 15, velocidad: 7, friccion: 0.8, tamano: 0.8, saltos: 1 };

export interface Jugador {
  x: number;
  y: number;
  vx: number;
  vy: number;
  enSuelo: boolean;
  saltosUsados: number;
}

export interface Estado {
  jugador: Jugador;
  monedas: Set<number>;
  recogidas: number;
  resultado: 'jugando' | 'ganaste' | 'perdiste';
  /** Para no saltar sin parar mientras se mantiene la tecla. */
  saltoPresionado: boolean;
}

export interface Entrada {
  izquierda: boolean;
  derecha: boolean;
  saltar: boolean;
}

export const DT = 1 / 60;

export function leerNivel(filas: string[]): Nivel {
  const ancho = Math.max(...filas.map((f) => f.length));
  const casillas: Casilla[] = [];
  for (const f of filas) for (let x = 0; x < ancho; x++) casillas.push((f[x] ?? '.') as Casilla);
  return { ancho, alto: filas.length, casillas };
}

export function casilla(n: Nivel, x: number, y: number): Casilla {
  if (x < 0 || x >= n.ancho) return '#'; // los lados son pared
  if (y < 0) return '.'; // arriba se puede salir
  if (y >= n.alto) return '.'; // abajo es caer al vacío
  return n.casillas[y * n.ancho + x];
}

const solida = (c: Casilla) => c === '#' || c === 'T';

export function iniciar(n: Nivel): Estado {
  const k = n.casillas.indexOf('S');
  const sx = k >= 0 ? k % n.ancho : 1;
  const sy = k >= 0 ? Math.floor(k / n.ancho) : 1;
  const monedas = new Set<number>();
  n.casillas.forEach((c, i) => c === 'o' && monedas.add(i));
  return {
    // x es el centro del personaje y y sus pies.
    jugador: { x: sx + 0.5, y: sy + 1, vx: 0, vy: 0, enSuelo: false, saltosUsados: 0 },
    monedas,
    recogidas: 0,
    resultado: 'jugando',
    saltoPresionado: false,
  };
}

/** Casillas que toca una caja (izq, arriba, der, abajo) en coordenadas de casilla. */
function tocadas(x0: number, y0: number, x1: number, y1: number): [number, number][] {
  const r: [number, number][] = [];
  for (let y = Math.floor(y0); y <= Math.floor(y1 - 1e-6); y++) for (let x = Math.floor(x0); x <= Math.floor(x1 - 1e-6); x++) r.push([x, y]);
  return r;
}

/** Avanza un paso de 1/60 s. Devuelve un estado nuevo; el anterior no se modifica. */
export function paso(n: Nivel, e: Estado, entrada: Entrada, p: Parametros): Estado {
  if (e.resultado !== 'jugando') return e;
  const j = { ...e.jugador };
  const medio = p.tamano / 2;
  const alto = p.tamano;

  // Correr: acelera hacia la velocidad máxima; al soltar, frena según la fricción.
  const dir = (entrada.derecha ? 1 : 0) - (entrada.izquierda ? 1 : 0);
  if (dir) j.vx += (dir * p.velocidad - j.vx) * 0.25;
  else j.vx *= 1 - p.friccion * 0.25;
  if (Math.abs(j.vx) < 0.01) j.vx = 0;

  // Saltar: al presionar (no mientras se mantiene), si quedan saltos.
  let saltoPresionado = e.saltoPresionado;
  if (entrada.saltar && !saltoPresionado && (j.enSuelo || j.saltosUsados < p.saltos)) {
    j.vy = -p.salto;
    j.saltosUsados = j.enSuelo ? 1 : j.saltosUsados + 1;
    j.enSuelo = false;
  }
  saltoPresionado = entrada.saltar;

  j.vy = Math.min(j.vy + p.gravedad * DT, 40);

  // Movimiento horizontal y choque con paredes.
  j.x += j.vx * DT;
  for (const [cx, cy] of tocadas(j.x - medio, j.y - alto, j.x + medio, j.y)) {
    if (!solida(casilla(n, cx, cy))) continue;
    if (j.vx > 0) j.x = cx - medio - 1e-4;
    else if (j.vx < 0) j.x = cx + 1 + medio + 1e-4;
    j.vx = 0;
  }

  // Movimiento vertical: suelo, techo y trampolines.
  j.y += j.vy * DT;
  j.enSuelo = false;
  for (const [cx, cy] of tocadas(j.x - medio, j.y - alto, j.x + medio, j.y)) {
    const c = casilla(n, cx, cy);
    if (!solida(c)) continue;
    if (j.vy > 0) {
      j.y = cy - 1e-4;
      if (c === 'T') {
        j.vy = -p.salto * 1.6;
        j.saltosUsados = 1;
      } else {
        j.vy = 0;
        j.enSuelo = true;
        j.saltosUsados = 0;
      }
    } else if (j.vy < 0) {
      j.y = cy + 1 + alto + 1e-4;
      j.vy = 0;
    }
  }

  // Lo que se toca sin chocar: monedas, pinchos y la meta.
  const monedas = new Set(e.monedas);
  let recogidas = e.recogidas;
  let resultado: Estado['resultado'] = 'jugando';
  for (const [cx, cy] of tocadas(j.x - medio * 0.8, j.y - alto * 0.9, j.x + medio * 0.8, j.y - 0.05)) {
    const c = casilla(n, cx, cy);
    const i = cy * n.ancho + cx;
    if (c === 'o' && monedas.delete(i)) recogidas++;
    if (c === '^') resultado = 'perdiste';
    if (c === 'M' && resultado === 'jugando') resultado = 'ganaste';
  }
  if (j.y - alto > n.alto + 2) resultado = 'perdiste';

  return { jugador: j, monedas, recogidas, resultado, saltoPresionado };
}

/** Altura máxima de un salto en casillas: v² / 2g. Sirve para explicar los parámetros. */
export const alturaSalto = (p: Parametros) => (p.salto * p.salto) / (2 * p.gravedad);
