import { useMemo, useRef, useState } from 'react';
import { Escenario, type EscenarioApi } from '../components/Escenario';
import { alturaSalto, leerNivel, PARAMETROS_BASE, type Parametros } from '../motor/plataformas';

/**
 * Un nivel pensado para que con las reglas normales no se pueda ganar: el muro de la derecha
 * es más alto de lo que alcanza un salto. Hay que cambiar el código para llegar a la meta.
 */
const NIVEL = leerNivel([
  '....................',
  '....................',
  '.................M..',
  '...........o....###.',
  '................#...',
  '.......o........#...',
  '.S.............##...',
  '.....##.........#...',
  '..........o.....#...',
  '###########^^^###.##',
  '####################',
]);

interface Control {
  clave: keyof Parametros;
  nombre: string;
  min: number;
  max: number;
  paso: number;
  explicacion: string;
}

const CONTROLES: Control[] = [
  { clave: 'gravedad', nombre: 'gravedad', min: 8, max: 80, paso: 1, explicacion: 'Qué tan fuerte te jala hacia abajo. En la Luna sería mucho menos.' },
  { clave: 'salto', nombre: 'fuerza_salto', min: 6, max: 26, paso: 0.5, explicacion: 'Con cuánta fuerza saltas.' },
  { clave: 'velocidad', nombre: 'velocidad', min: 2, max: 16, paso: 0.5, explicacion: 'Qué tan rápido corres.' },
  { clave: 'friccion', nombre: 'friccion', min: 0.02, max: 1, paso: 0.02, explicacion: 'Qué tanto frenas al soltar. Con poca, patinas como en hielo.' },
  { clave: 'tamano', nombre: 'tamano', min: 0.4, max: 1.6, paso: 0.05, explicacion: 'El tamaño del personaje, en casillas.' },
  { clave: 'saltos', nombre: 'saltos_en_el_aire', min: 1, max: 3, paso: 1, explicacion: 'Cuántas veces puedes saltar antes de tocar el suelo.' },
];

const MODOS: { nombre: string; cambios: Partial<Parametros> }[] = [
  { nombre: 'Normal', cambios: {} },
  { nombre: '🌙 Luna', cambios: { gravedad: 10, salto: 7 } },
  { nombre: '🧊 Hielo', cambios: { friccion: 0.04 } },
  { nombre: '🦘 Canguro', cambios: { salto: 22, saltos: 2 } },
  { nombre: '🐜 Hormiga veloz', cambios: { tamano: 0.45, velocidad: 14 } },
];

const COLORES = ['#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ffffff'];

const formato = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, ''));

export function CambiaElJuego() {
  const [p, setP] = useState<Parametros>(PARAMETROS_BASE);
  const [color, setColor] = useState(COLORES[0]);
  const [victorias, setVictorias] = useState(0);
  const escenario = useRef<EscenarioApi>(null);
  const altura = alturaSalto(p);
  const cambiados = useMemo(() => new Set(CONTROLES.filter((c) => p[c.clave] !== PARAMETROS_BASE[c.clave]).map((c) => c.clave)), [p]);

  return (
    <>
      <div className="encabezado">
        <h1>🎮 Cambia el juego</h1>
        <p>
          Trata de llegar a la bandera. Con las reglas normales el muro es demasiado alto… pero las reglas son código, y el código se puede cambiar. Mueve los controles
          mientras juegas.
        </p>
      </div>
      <div className="juego-rejilla">
        <div className="juego-columna">
          <Escenario ref={escenario} nivel={NIVEL} parametros={p} color={color} etiqueta="Nivel de plataformas" onResultado={(e) => e.resultado === 'ganaste' && setVictorias((v) => v + 1)} />
          {victorias > 0 && (
            <p className="aviso exito">
              ¡Lo lograste cambiando {cambiados.size === 1 ? 'una regla' : `${cambiados.size} reglas`}! Eso es exactamente lo que hace un programador de videojuegos: ajustar
              números hasta que el juego se siente bien.
            </p>
          )}
        </div>

        <section className="tarjeta" aria-labelledby="t-reglas">
          <h2 id="t-reglas">Las reglas del juego</h2>
          <div className="modos" role="group" aria-label="Modos rápidos">
            {MODOS.map((m) => (
              <button key={m.nombre} className="boton" onClick={() => setP({ ...PARAMETROS_BASE, ...m.cambios })}>
                {m.nombre}
              </button>
            ))}
          </div>
          <div className="deslizadores">
            {CONTROLES.map((c) => (
              <label key={c.clave} className="deslizador">
                <span className="deslizador-nombre">
                  {c.explicacion}
                  <output>{formato(p[c.clave])}</output>
                </span>
                <input type="range" min={c.min} max={c.max} step={c.paso} value={p[c.clave]} onChange={(e) => setP({ ...p, [c.clave]: Number(e.target.value) })} />
              </label>
            ))}
            <div className="colores" role="radiogroup" aria-label="Color del personaje">
              {COLORES.map((c) => (
                <button key={c} role="radio" aria-checked={color === c} aria-label={`Color ${c}`} className="color" style={{ background: c }} onClick={() => setColor(c)} />
              ))}
            </div>
          </div>

          <h3 className="codigo-titulo">Así se ve en el código</h3>
          <pre className="codigo-vivo" aria-live="polite">
            {CONTROLES.map((c) => (
              <span key={c.clave} className={cambiados.has(c.clave) ? 'cambiado' : ''}>
                {c.nombre} = {formato(p[c.clave])}
                {'\n'}
              </span>
            ))}
            <span className="comentario">
              {'\n'}# Con estas reglas saltas {altura.toFixed(1)} casillas de alto{'\n'}# (fuerza_salto² ÷ (2 × gravedad))
            </span>
          </pre>
        </section>
      </div>
    </>
  );
}
