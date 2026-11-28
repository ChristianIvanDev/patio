import { describe, expect, it } from 'vitest';
import { aLuau, ALTO, ANCHO, codificar, decodificar, EJEMPLO, pintar, problemas, VACIO } from './obby';

describe('obby', () => {
  it('las plantillas tienen el tamaño del editor y no tienen problemas', () => {
    for (const p of [VACIO, EJEMPLO]) {
      expect(p).toHaveLength(ALTO);
      p.forEach((f) => expect(f).toHaveLength(ANCHO));
      expect(problemas(p)).toEqual([]);
    }
  });

  it('pintar cambia una casilla y no toca el original', () => {
    const nuevo = pintar(VACIO, 3, 2, '#');
    expect(nuevo[2][3]).toBe('#');
    expect(VACIO[2][3]).toBe('.');
  });

  it('solo hay un inicio', () => {
    const nuevo = pintar(VACIO, 10, 1, 'S');
    expect(nuevo.join('').split('S')).toHaveLength(2);
    expect(nuevo[1][10]).toBe('S');
  });

  it('avisa si falta inicio o meta', () => {
    const sinNada = VACIO.map((f) => f.replace(/[SM]/g, '.'));
    expect(problemas(sinNada)).toHaveLength(2);
  });

  it('el enlace comprimido regresa el mismo nivel', () => {
    const texto = codificar(EJEMPLO);
    expect(texto.length).toBeLessThan(EJEMPLO.join('').length / 2);
    expect(decodificar(texto)).toEqual(EJEMPLO);
  });

  it('un enlace roto no se acepta', () => {
    expect(decodificar('#5')).toBeNull();
    expect(decodificar('x264')).toBeNull();
    expect(decodificar('')).toBeNull();
  });

  it('el script de Roblox lleva el mapa adentro y crea cada tipo de pieza', () => {
    const luau = aLuau(EJEMPLO);
    EJEMPLO.forEach((f) => expect(luau).toContain(`"${f}",`));
    for (const pieza of ['"Bloque"', '"Pincho"', '"Trampolin"', '"Moneda"', '"Meta"', 'SpawnLocation']) expect(luau).toContain(pieza);
    // Las llaves y los bloques de Luau quedan balanceados.
    expect(luau.split('{').length).toBe(luau.split('}').length);
    const abre = (luau.match(/\b(function|then|do)\b/g) ?? []).length - (luau.match(/\belseif\b/g) ?? []).length;
    expect((luau.match(/\bend\b/g) ?? []).length).toBe(abre);
  });
});
