import { describe, expect, it } from 'vitest';
import { cuandoMeAlcanza, fechaEn, repartir, TAREAS_EJEMPLO } from './vida';

describe('¿cuándo me alcanza?', () => {
  it('cuenta las semanas como el while', () => {
    // 200 + 100 × 13 = 1,500
    const r = cuandoMeAlcanza(1500, 200, 100);
    expect(r.semanas).toBe(13);
    expect(r.avance.at(-1)).toBe(1500);
    expect(r.avance).toHaveLength(14);
  });

  it('si no cae exacto, se pasa en la última semana', () => {
    expect(cuandoMeAlcanza(1000, 0, 300).semanas).toBe(4); // 1,200
  });

  it('si ya te alcanza, son cero semanas', () => {
    expect(cuandoMeAlcanza(500, 800, 50).semanas).toBe(0);
  });

  it('sin ahorrar nada nunca se llega', () => {
    expect(cuandoMeAlcanza(500, 100, 0).semanas).toBeNull();
    expect(cuandoMeAlcanza(1_000_000, 0, 1).semanas).toBeNull();
  });

  it('la fecha cae semanas después', () => {
    const d = fechaEn(2, new Date(2026, 10, 28));
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 11, 12]);
  });
});

describe('reparto justo', () => {
  it('reparte todo y nadie queda muy lejos de los demás', () => {
    const r = repartir(['Ana', 'Beto', 'Caro'], TAREAS_EJEMPLO);
    const totales = r.map((p) => p.total);
    expect(totales.reduce((a, b) => a + b)).toBe(16);
    expect(r.flatMap((p) => p.tareas)).toHaveLength(TAREAS_EJEMPLO.length);
    expect(Math.max(...totales) - Math.min(...totales)).toBeLessThanOrEqual(1);
  });

  it('la tarea más pesada va primero, a la primera persona', () => {
    const r = repartir(['Ana', 'Beto'], TAREAS_EJEMPLO);
    expect(r[0].tareas[0].nombre).toBe('Limpiar el baño');
  });

  it('sin personas no hay reparto', () => {
    expect(repartir([], TAREAS_EJEMPLO)).toEqual([]);
  });
});
