import { describe, expect, it } from 'vitest';
import { caja, codigoTortuga, hsvARgb, RECETAS, trazar, type Receta } from './tortuga';

const base: Receta = { repeticiones: 4, largo: 100, crece: 0, angulo: 90, grosor: 2, colores: 'uno' };
const cerca = (a: number, b: number) => Math.abs(a - b) < 1e-9;

describe('tortuga', () => {
  it('cuatro lados con giros de 90° cierran un cuadrado', () => {
    const s = trazar(base);
    expect(s).toHaveLength(4);
    const ultimo = s[3];
    expect(cerca(ultimo.x2, 0) && cerca(ultimo.y2, 0)).toBe(true);
    const c = caja(s);
    expect(c.ancho).toBeCloseTo(100);
    expect(c.alto).toBeCloseTo(100);
  });

  it('cinco puntas a 144° también regresan al inicio', () => {
    const s = trazar({ ...base, repeticiones: 5, angulo: 144 });
    expect(cerca(s[4].x2, 0) && cerca(s[4].y2, 0)).toBe(true);
  });

  it('con «crece» cada línea es más larga que la anterior', () => {
    const s = trazar({ ...base, repeticiones: 6, largo: 10, crece: 5 });
    const largos = s.map((g) => Math.hypot(g.x2 - g.x1, g.y2 - g.y1));
    largos.slice(1).forEach((l, i) => expect(l).toBeCloseTo(largos[i] + 5));
  });

  it('la primera línea sube', () => {
    const [primera] = trazar(base);
    expect(primera.y2).toBeCloseTo(-100);
    expect(primera.x2).toBeCloseTo(0);
  });

  it('todas las recetas dibujan algo con tamaño', () => {
    for (const { receta } of RECETAS) {
      const c = caja(trazar(receta));
      expect(c.ancho).toBeGreaterThan(0);
      expect(c.alto).toBeGreaterThan(0);
    }
  });

  it('el código de Python usa los mismos números', () => {
    const codigo = codigoTortuga({ ...base, crece: 3 });
    expect(codigo).toContain('for i in range(4):');
    expect(codigo).toContain('t.forward(100 + i * 3)');
    expect(codigo).toContain('t.right(90)');
  });
});

describe('colores', () => {
  it('hsv a rgb da lo mismo que colorsys de Python', () => {
    expect(hsvARgb(0, 1, 1)).toEqual([1, 0, 0]);
    expect(hsvARgb(1 / 3, 1, 1).map((c) => Math.round(c * 1000) / 1000)).toEqual([0, 1, 0]);
    expect(hsvARgb(0.5, 0.5, 1)).toEqual([0.5, 1, 1]);
  });
});
