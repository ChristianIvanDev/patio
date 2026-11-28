import { describe, expect, it } from 'vitest';
import { escaparHtml, pasosCorrectos, PASOS_SANDWICH, revolver, saludar } from './camino';

describe('camino', () => {
  it('cuenta los pasos bien puestos desde el inicio', () => {
    expect(pasosCorrectos(PASOS_SANDWICH)).toBe(5);
    expect(pasosCorrectos([PASOS_SANDWICH[0], PASOS_SANDWICH[2]])).toBe(1);
    expect(pasosCorrectos([])).toBe(0);
  });

  it('revolver nunca deja el orden correcto', () => {
    let s = 1;
    const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 50; i++) {
      const r = revolver(PASOS_SANDWICH, azar);
      expect(r).not.toEqual(PASOS_SANDWICH);
      expect([...r].sort()).toEqual([...PASOS_SANDWICH].sort());
    }
  });

  it('saludar imprime lo que diría el for', () => {
    expect(saludar('Sofi', 2)).toEqual(['Hola Sofi, vuelta 1', 'Hola Sofi, vuelta 2']);
    expect(saludar('x', 99)).toHaveLength(10);
  });

  it('escapa HTML', () => {
    expect(escaparHtml('<b>"Tom & Jerry"</b>')).toBe('&lt;b&gt;&quot;Tom &amp; Jerry&quot;&lt;/b&gt;');
  });
});
