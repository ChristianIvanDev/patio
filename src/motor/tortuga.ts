/**
 * Dibujo de tortuga: una pluma que avanza y gira. Con un ciclo y dos números salen espirales,
 * flores y estrellas.
 */

export interface Receta {
  repeticiones: number;
  /** Cuánto avanza la primera vez. */
  largo: number;
  /** Cuánto más avanza en cada vuelta. */
  crece: number;
  /** Grados que gira después de avanzar. */
  angulo: number;
  grosor: number;
  colores: 'arcoiris' | 'atardecer' | 'mar' | 'uno';
}

export interface Segmento {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Qué vuelta del ciclo lo dibujó, de 0 a 1, para colorear. */
  t: number;
}

export function trazar(r: Receta): Segmento[] {
  const segmentos: Segmento[] = [];
  let x = 0;
  let y = 0;
  let rumbo = -90; // empieza mirando hacia arriba
  for (let i = 0; i < r.repeticiones; i++) {
    const largo = r.largo + i * r.crece;
    const rad = (rumbo * Math.PI) / 180;
    const nx = x + Math.cos(rad) * largo;
    const ny = y + Math.sin(rad) * largo;
    segmentos.push({ x1: x, y1: y, x2: nx, y2: ny, t: r.repeticiones > 1 ? i / (r.repeticiones - 1) : 0 });
    x = nx;
    y = ny;
    rumbo += r.angulo;
  }
  return segmentos;
}

/** La caja que contiene el dibujo, para centrarlo y escalarlo en el lienzo. */
export function caja(segmentos: Segmento[]) {
  let minX = 0;
  let minY = 0;
  let maxX = 0;
  let maxY = 0;
  for (const s of segmentos) {
    minX = Math.min(minX, s.x1, s.x2);
    maxX = Math.max(maxX, s.x1, s.x2);
    minY = Math.min(minY, s.y1, s.y2);
    maxY = Math.max(maxY, s.y1, s.y2);
  }
  return { minX, minY, ancho: maxX - minX, alto: maxY - minY };
}

/** Cada paleta es un recorrido por el círculo de colores: dónde empieza y cuánto avanza. */
export const PALETAS: Record<Exclude<Receta['colores'], 'uno'>, { inicio: number; recorrido: number }> = {
  arcoiris: { inicio: 0, recorrido: 0.83 },
  atardecer: { inicio: 0.9, recorrido: 0.22 },
  mar: { inicio: 0.45, recorrido: 0.25 },
};

/** HSV a RGB, igual que `colorsys.hsv_to_rgb` de Python. */
export function hsvARgb(h: number, s: number, v: number): [number, number, number] {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - s * f);
  const t = v * (1 - s * (1 - f));
  return ([[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]] as const)[((i % 6) + 6) % 6].slice() as [number, number, number];
}

export function color(paleta: Receta['colores'], t: number): string {
  if (paleta === 'uno') return '#6d28d9';
  const { inicio, recorrido } = PALETAS[paleta];
  const [r, g, b] = hsvARgb((inicio + t * recorrido) % 1, 0.8, 0.95);
  return `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`;
}

export const RECETAS: { nombre: string; receta: Receta }[] = [
  { nombre: 'Espiral cuadrada', receta: { repeticiones: 80, largo: 4, crece: 4, angulo: 90, grosor: 3, colores: 'arcoiris' } },
  { nombre: 'Remolino', receta: { repeticiones: 150, largo: 2, crece: 2, angulo: 91, grosor: 2, colores: 'atardecer' } },
  { nombre: 'Estrella', receta: { repeticiones: 5, largo: 200, crece: 0, angulo: 144, grosor: 5, colores: 'uno' } },
  { nombre: 'Flor', receta: { repeticiones: 36, largo: 160, crece: 0, angulo: 170, grosor: 2, colores: 'mar' } },
  { nombre: 'Caracol', receta: { repeticiones: 120, largo: 1, crece: 1.2, angulo: 59, grosor: 3, colores: 'arcoiris' } },
];

/** El programa en Python (con el módulo turtle) que dibuja lo mismo. */
export function codigoTortuga(r: Receta): string {
  const lineas = r.colores === 'uno' ? ['import turtle'] : ['import colorsys', 'import turtle'];
  lineas.push('', 't = turtle.Turtle()', 't.left(90)  # que empiece mirando hacia arriba', `t.pensize(${r.grosor})`);
  if (r.colores === 'uno') lineas.push("t.pencolor('#6d28d9')");
  lineas.push('', `for i in range(${r.repeticiones}):`);
  if (r.colores !== 'uno') {
    const { inicio, recorrido } = PALETAS[r.colores];
    const avance = `i / ${Math.max(1, r.repeticiones - 1)} * ${recorrido}`;
    lineas.push(`    tono = (${inicio} + ${avance}) % 1`, '    t.pencolor(colorsys.hsv_to_rgb(tono, 0.8, 0.95))');
  }
  lineas.push(r.crece === 0 ? `    t.forward(${r.largo})` : `    t.forward(${r.largo} + i * ${r.crece})`);
  lineas.push(`    t.right(${r.angulo})`);
  return lineas.join('\n');
}
