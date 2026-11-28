import { describe, expect, it } from 'vitest';
import { alturaSalto, PARAMETROS_BASE } from '../motor/plataformas';

describe('Cambia el juego: el reto', () => {
  it('con las reglas normales el salto no alcanza un escalón de 3 casillas', () => {
    expect(alturaSalto(PARAMETROS_BASE)).toBeLessThan(3);
  });

  it('con el modo canguro (o subiendo el salto) sí se puede', () => {
    expect(alturaSalto({ ...PARAMETROS_BASE, salto: 22 })).toBeGreaterThan(6);
    expect(alturaSalto({ ...PARAMETROS_BASE, gravedad: 10, salto: 7 })).toBeGreaterThan(2.4);
  });
});
