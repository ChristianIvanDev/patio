/** Dos programas pequeños para la casa: cuándo me alcanza y cómo repartir las tareas. */

export interface Ahorro {
  /** Semanas que hacen falta, o null si nunca se llega. */
  semanas: number | null;
  /** Lo ahorrado al final de cada semana, empezando por la semana 0. */
  avance: number[];
}

/** Lo mismo que el `while` que se muestra en pantalla: suma cada semana hasta llegar al precio. */
export function cuandoMeAlcanza(precio: number, tengo: number, porSemana: number, limite = 520): Ahorro {
  const avance = [tengo];
  let ahorro = tengo;
  let semanas = 0;
  while (ahorro < precio) {
    if (porSemana <= 0 || semanas >= limite) return { semanas: null, avance };
    ahorro += porSemana;
    semanas += 1;
    avance.push(ahorro);
  }
  return { semanas, avance };
}

export function fechaEn(semanas: number, desde: Date): Date {
  const d = new Date(desde);
  d.setDate(d.getDate() + semanas * 7);
  return d;
}

export interface Tarea {
  nombre: string;
  /** Qué tan pesada es, de 1 a 5. */
  esfuerzo: number;
}

export interface Reparto {
  persona: string;
  tareas: Tarea[];
  total: number;
}

/**
 * Reparto «goloso»: las tareas más pesadas primero, y cada una a quien lleve menos esfuerzo hasta
 * ese momento. Si hay empate, gana quien va primero en la lista.
 */
export function repartir(personas: string[], tareas: Tarea[]): Reparto[] {
  const r: Reparto[] = personas.map((persona) => ({ persona, tareas: [], total: 0 }));
  if (r.length === 0) return r;
  const ordenadas = [...tareas].sort((a, b) => b.esfuerzo - a.esfuerzo);
  for (const t of ordenadas) {
    let menor = r[0];
    for (const p of r) if (p.total < menor.total) menor = p;
    menor.tareas.push(t);
    menor.total += t.esfuerzo;
  }
  return r;
}

export const TAREAS_EJEMPLO: Tarea[] = [
  { nombre: 'Lavar los trastes', esfuerzo: 3 },
  { nombre: 'Sacar la basura', esfuerzo: 1 },
  { nombre: 'Barrer la sala', esfuerzo: 2 },
  { nombre: 'Tender la ropa', esfuerzo: 3 },
  { nombre: 'Darle de comer al perro', esfuerzo: 1 },
  { nombre: 'Limpiar el baño', esfuerzo: 5 },
  { nombre: 'Poner la mesa', esfuerzo: 1 },
];
