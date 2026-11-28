import { describe, expect, it } from 'vitest';
import { NIVELES_ROBOT } from '../actividades/niveles-robot';
import { agregar, cambiar, mover, quitar, RAIZ } from './programa';
import { aPython, contarBloques, ejecutar, leerMapa, type Bloque } from './robot';

let n = 1000;
const A = (): Bloque => ({ id: n++, tipo: 'avanzar' });
const I = (): Bloque => ({ id: n++, tipo: 'izquierda' });
const D = (): Bloque => ({ id: n++, tipo: 'derecha' });
const rep = (veces: number, ...cuerpo: Bloque[]): Bloque => ({ id: n++, tipo: 'repetir', veces, cuerpo });

/** La solución pensada para cada nivel. Si un nivel cambia y deja de poderse, esto falla. */
const SOLUCIONES: Bloque[][] = [
  [A(), A(), A(), A()],
  [A(), A(), D(), A(), A()],
  [rep(9, A())],
  [rep(4, A(), I(), A(), D())],
  [rep(4, rep(3, A()), D())],
  [{ id: n++, tipo: 'mientras', cond: 'camino_libre', cuerpo: [A()] }],
  [{ id: n++, tipo: 'mientras', cond: 'quedan_estrellas', cuerpo: [{ id: n++, tipo: 'si', cond: 'hay_pared', cuerpo: [D()], sino: [A()] }] }],
  [{ id: n++, tipo: 'mientras', cond: 'quedan_estrellas', cuerpo: [rep(4, A()), D(), A(), D(), rep(4, A()), I(), A(), I()] }],
];

describe('niveles del robot', () => {
  NIVELES_ROBOT.forEach((nivel, i) => {
    it(`«${nivel.titulo}» se gana con la estrella dorada`, () => {
      const solucion = SOLUCIONES[i];
      expect(ejecutar(leerMapa(nivel.mapa), solucion).resultado).toBe('ganaste');
      expect(contarBloques(solucion)).toBeLessThanOrEqual(nivel.meta);
    });
  });

  it('en «Ciclo dentro de ciclo» un solo ciclo no alcanza la estrella dorada', () => {
    const sinAnidar = [rep(4, A(), A(), A(), D())];
    expect(ejecutar(leerMapa(NIVELES_ROBOT[4].mapa), sinAnidar).resultado).toBe('ganaste');
    expect(contarBloques(sinAnidar)).toBeGreaterThan(NIVELES_ROBOT[4].meta);
  });
});

describe('intérprete', () => {
  const pasillo = leerMapa(['#####', '#>.*#', '#####']);

  it('chocar con una pared detiene el programa', () => {
    const r = ejecutar(pasillo, [D(), A()]);
    expect(r.resultado).toBe('choque');
  });

  it('si no junta todo, faltan estrellas', () => {
    expect(ejecutar(pasillo, [A()]).resultado).toBe('faltan');
  });

  it('un mientras que nunca termina se corta', () => {
    const giraPorSiempre: Bloque = { id: n++, tipo: 'mientras', cond: 'quedan_estrellas', cuerpo: [D()] };
    expect(ejecutar(pasillo, [giraPorSiempre]).resultado).toBe('sin_fin');
    const vacio: Bloque = { id: n++, tipo: 'mientras', cond: 'quedan_estrellas', cuerpo: [] };
    expect(ejecutar(pasillo, [vacio]).resultado).toBe('sin_fin');
  });

  it('guarda una foto por acción, con el bloque que la causó', () => {
    const a = A();
    const r = ejecutar(pasillo, [a, A()]);
    expect(r.fotos).toHaveLength(3);
    expect(r.fotos[1]).toMatchObject({ x: 2, y: 1, bloque: a.id });
  });
});

describe('Python', () => {
  it('traduce ciclos, condiciones y sangría', () => {
    const prog: Bloque[] = [rep(2, A(), { id: n++, tipo: 'si', cond: 'hay_pared', cuerpo: [D()], sino: [] }), { id: n++, tipo: 'mientras', cond: 'quedan_estrellas', cuerpo: [] }];
    expect(aPython(prog).map((l) => l.texto)).toEqual([
      'for vez in range(2):',
      '    avanzar()',
      '    if hay_pared():',
      '        girar_derecha()',
      'while quedan_estrellas():',
      '    pass',
    ]);
  });
});

describe('editar el programa', () => {
  it('agrega adentro de un bloque, mueve, cambia y quita', () => {
    const r = rep(2);
    let p: Bloque[] = [r];
    const a = A();
    const b = D();
    p = agregar(p, { padre: r.id, rama: 'cuerpo' }, a);
    p = agregar(p, { padre: r.id, rama: 'cuerpo' }, b);
    p = mover(p, b.id, -1);
    p = cambiar(p, r.id, { veces: 5 });
    expect(p).toEqual([{ ...r, veces: 5, cuerpo: [b, a] }]);
    p = quitar(p, b.id);
    p = agregar(p, RAIZ, I());
    expect(contarBloques(p)).toBe(3);
  });
});
