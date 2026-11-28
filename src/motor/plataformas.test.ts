import { describe, expect, it } from 'vitest';
import { alturaSalto, iniciar, leerNivel, paso, PARAMETROS_BASE, type Entrada, type Estado, type Nivel, type Parametros } from './plataformas';

const nada: Entrada = { izquierda: false, derecha: false, saltar: false };
const correr = (n: Nivel, e: Estado, entrada: Entrada, pasos: number, p: Parametros = PARAMETROS_BASE) => {
  for (let i = 0; i < pasos; i++) e = paso(n, e, entrada, p);
  return e;
};

const plano = leerNivel(['..........', '.S........', '..........', '##########']);

describe('motor de plataformas', () => {
  it('cae y se queda parado sobre el suelo', () => {
    const e = correr(plano, iniciar(plano), nada, 120);
    expect(e.jugador.enSuelo).toBe(true);
    expect(e.jugador.y).toBeCloseTo(3, 2);
  });

  it('corre hacia la derecha hasta la pared sin atravesarla', () => {
    const e = correr(plano, iniciar(plano), { ...nada, derecha: true }, 300);
    expect(e.jugador.x).toBeLessThanOrEqual(10 - PARAMETROS_BASE.tamano / 2);
    expect(e.jugador.x).toBeGreaterThan(9);
  });

  it('el salto llega a la altura v² / 2g', () => {
    // Un nivel alto para que el techo no estorbe: la altura medida es la teórica (± un paso).
    const alto = leerNivel(['..........', '..........', '..........', '..........', '..........', '..........', '.S........', '##########']);
    let f = correr(alto, iniciar(alto), nada, 60);
    const base = f.jugador.y;
    let cima = base;
    f = paso(alto, f, { ...nada, saltar: true }, PARAMETROS_BASE);
    for (let i = 0; i < 80; i++) {
      f = paso(alto, f, nada, PARAMETROS_BASE);
      cima = Math.min(cima, f.jugador.y);
    }
    expect(base - cima).toBeCloseTo(alturaSalto(PARAMETROS_BASE), 0);
  });

  it('mantener presionado el salto no salta sin parar', () => {
    let e = correr(plano, iniciar(plano), nada, 60);
    e = correr(plano, e, { ...nada, saltar: true }, 120);
    expect(e.jugador.enSuelo).toBe(true);
  });

  it('con doble salto se puede saltar otra vez en el aire', () => {
    const p = { ...PARAMETROS_BASE, saltos: 2 };
    let e = correr(plano, iniciar(plano), nada, 60, p);
    e = paso(plano, e, { ...nada, saltar: true }, p);
    e = correr(plano, e, nada, 10, p);
    const antes = e.jugador.vy;
    e = paso(plano, e, { ...nada, saltar: true }, p);
    expect(e.jugador.vy).toBeLessThan(antes);
    expect(e.jugador.vy).toBeLessThan(0);
  });

  it('los pinchos hacen perder y la meta hace ganar', () => {
    const pinchos = leerNivel(['.S........', '..........', '...^......', '##########']);
    expect(correr(pinchos, iniciar(pinchos), { ...nada, derecha: true }, 200).resultado).toBe('perdiste');
    const meta = leerNivel(['.S........', '..........', '.......M..', '##########']);
    expect(correr(meta, iniciar(meta), { ...nada, derecha: true }, 200).resultado).toBe('ganaste');
  });

  it('caer al vacío hace perder', () => {
    const hueco = leerNivel(['.S...', '.....', '.....']);
    expect(correr(hueco, iniciar(hueco), nada, 200).resultado).toBe('perdiste');
  });

  it('recoge las monedas una sola vez', () => {
    const n = leerNivel(['.S........', '..........', '..o.o.o...', '##########']);
    const e = correr(n, iniciar(n), { ...nada, derecha: true }, 200);
    expect(e.recogidas).toBe(3);
    expect(e.monedas.size).toBe(0);
  });

  it('el trampolín lanza más alto que un salto normal', () => {
    const n = leerNivel(['..........', '..........', '..........', '..........', '..........', '..........', '.S........', '..........', '.T........']);
    let e = correr(n, iniciar(n), nada, 30);
    let cima = e.jugador.y;
    for (let i = 0; i < 90; i++) {
      e = paso(n, e, nada, PARAMETROS_BASE);
      cima = Math.min(cima, e.jugador.y);
    }
    expect(8 - cima).toBeGreaterThan(alturaSalto(PARAMETROS_BASE));
  });

  it('es determinista: lo mismo da lo mismo', () => {
    const jugar = () => correr(plano, iniciar(plano), { izquierda: false, derecha: true, saltar: true }, 90).jugador;
    expect(jugar()).toEqual(jugar());
  });
});
