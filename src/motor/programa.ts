import type { Bloque, TipoBloque } from './robot';

/** Dónde se agregan los bloques nuevos: al final del programa o adentro de un bloque. */
export interface Destino {
  padre: number | null;
  rama: 'cuerpo' | 'sino';
}

export const RAIZ: Destino = { padre: null, rama: 'cuerpo' };

let siguiente = 1;
export function nuevoBloque(tipo: TipoBloque): Bloque {
  const id = siguiente++;
  switch (tipo) {
    case 'repetir':
      return { id, tipo, veces: 3, cuerpo: [] };
    case 'mientras':
      return { id, tipo, cond: 'quedan_estrellas', cuerpo: [] };
    case 'si':
      return { id, tipo, cond: 'hay_pared', cuerpo: [], sino: [] };
    default:
      return { id, tipo };
  }
}

/** Aplica `f` a cada lista de bloques del árbol y devuelve un árbol nuevo. */
function mapearListas(programa: Bloque[], f: (lista: Bloque[], padre: number | null, rama: Destino['rama']) => Bloque[], padre: number | null = null, rama: Destino['rama'] = 'cuerpo'): Bloque[] {
  return f(programa, padre, rama).map((b) => {
    if (b.tipo === 'si') return { ...b, cuerpo: mapearListas(b.cuerpo, f, b.id, 'cuerpo'), sino: mapearListas(b.sino, f, b.id, 'sino') };
    if ('cuerpo' in b) return { ...b, cuerpo: mapearListas(b.cuerpo, f, b.id, 'cuerpo') };
    return b;
  });
}

export function agregar(programa: Bloque[], destino: Destino, bloque: Bloque): Bloque[] {
  return mapearListas(programa, (lista, padre, rama) => (padre === destino.padre && rama === destino.rama ? [...lista, bloque] : lista));
}

export function quitar(programa: Bloque[], id: number): Bloque[] {
  return mapearListas(programa, (lista) => lista.filter((b) => b.id !== id));
}

export function mover(programa: Bloque[], id: number, delta: -1 | 1): Bloque[] {
  return mapearListas(programa, (lista) => {
    const i = lista.findIndex((b) => b.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= lista.length) return lista;
    const copia = [...lista];
    [copia[i], copia[j]] = [copia[j], copia[i]];
    return copia;
  });
}

export function cambiar(programa: Bloque[], id: number, cambios: Partial<Bloque>): Bloque[] {
  return mapearListas(programa, (lista) => lista.map((b) => (b.id === id ? ({ ...b, ...cambios } as Bloque) : b)));
}

/** ¿Sigue existiendo el bloque donde se iba a agregar? Si no, se vuelve a la raíz. */
export function existe(programa: Bloque[], id: number): boolean {
  return programa.some((b) => b.id === id || ('cuerpo' in b && existe(b.cuerpo, id)) || (b.tipo === 'si' && existe(b.sino, id)));
}
