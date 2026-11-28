import { useEffect, useMemo, useRef, useState } from 'react';
import { caja, codigoTortuga, color, RECETAS, trazar, type Receta } from '../motor/tortuga';

const LADO = 640;

interface Control {
  clave: 'repeticiones' | 'largo' | 'crece' | 'angulo' | 'grosor';
  nombre: string;
  min: number;
  max: number;
  paso: number;
}

const CONTROLES: Control[] = [
  { clave: 'repeticiones', nombre: 'Repeticiones', min: 1, max: 300, paso: 1 },
  { clave: 'angulo', nombre: 'Ángulo de giro', min: 1, max: 180, paso: 1 },
  { clave: 'largo', nombre: 'Largo inicial', min: 1, max: 250, paso: 1 },
  { clave: 'crece', nombre: 'Cuánto crece cada vuelta', min: 0, max: 10, paso: 0.1 },
  { clave: 'grosor', nombre: 'Grosor de la pluma', min: 1, max: 10, paso: 1 },
];

const PALETAS: { valor: Receta['colores']; nombre: string }[] = [
  { valor: 'arcoiris', nombre: 'Arcoíris' },
  { valor: 'atardecer', nombre: 'Atardecer' },
  { valor: 'mar', nombre: 'Mar' },
  { valor: 'uno', nombre: 'Morado' },
];

/** Ángulos que dan figuras cerradas, para que el alumno vea el patrón. */
const PISTAS = [
  { angulo: 120, figura: 'triángulo' },
  { angulo: 90, figura: 'cuadrado' },
  { angulo: 72, figura: 'pentágono' },
  { angulo: 60, figura: 'hexágono' },
  { angulo: 144, figura: 'estrella' },
];

export function ArteConCodigo() {
  const [r, setR] = useState<Receta>(RECETAS[0].receta);
  const [animar, setAnimar] = useState(true);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const segmentos = useMemo(() => trazar(r), [r]);

  useEffect(() => {
    const ctx = lienzo.current!.getContext('2d')!;
    const c = caja(segmentos);
    const margen = 30 + r.grosor;
    const escala = Math.min((LADO - margen * 2) / Math.max(c.ancho, 1), (LADO - margen * 2) / Math.max(c.alto, 1), 4);
    const ox = (LADO - c.ancho * escala) / 2 - c.minX * escala;
    const oy = (LADO - c.alto * escala) / 2 - c.minY * escala;
    const quieto = !animar || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duracion = Math.min(1600, segmentos.length * 18);
    const inicio = performance.now();
    let marco = 0;

    const pintar = (hasta: number) => {
      ctx.fillStyle = getComputedStyle(ctx.canvas).getPropertyValue('--fondo-lienzo').trim() || '#fff';
      ctx.fillRect(0, 0, LADO, LADO);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = r.grosor;
      for (let i = 0; i < hasta; i++) {
        const s = segmentos[i];
        ctx.strokeStyle = color(r.colores, s.t);
        ctx.beginPath();
        ctx.moveTo(ox + s.x1 * escala, oy + s.y1 * escala);
        ctx.lineTo(ox + s.x2 * escala, oy + s.y2 * escala);
        ctx.stroke();
      }
    };

    if (quieto) pintar(segmentos.length);
    else {
      const cuadro = (ahora: number) => {
        const avance = Math.min(1, (ahora - inicio) / duracion);
        pintar(Math.ceil(avance * segmentos.length));
        if (avance < 1) marco = requestAnimationFrame(cuadro);
      };
      marco = requestAnimationFrame(cuadro);
    }
    return () => cancelAnimationFrame(marco);
  }, [segmentos, r.colores, r.grosor, animar]);

  const descargar = () => {
    lienzo.current!.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mi-dibujo-con-codigo.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  };

  const pista = PISTAS.find((p) => p.angulo === r.angulo && r.crece === 0);

  return (
    <>
      <div className="encabezado">
        <h1>🎨 Arte con código</h1>
        <p>
          Una pluma que solo sabe dos cosas: avanzar y girar. Repítelo muchas veces y salen figuras que a mano tardarías horas en dibujar. Mueve los números y mira qué
          pasa.
        </p>
      </div>

      <div className="arte-rejilla">
        <div className="arte-lienzo-marco">
          <canvas ref={lienzo} width={LADO} height={LADO} className="arte-lienzo" role="img" aria-label={`Dibujo de ${r.repeticiones} líneas girando ${r.angulo} grados`} />
          <div className="arte-botones">
            <button className="boton" onClick={descargar}>
              ⬇ Guardar imagen
            </button>
            <label className="arte-animar">
              <input type="checkbox" checked={animar} onChange={(e) => setAnimar(e.target.checked)} /> Ver cómo se dibuja
            </label>
          </div>
        </div>

        <section className="tarjeta" aria-labelledby="t-arte">
          <h2 id="t-arte">Los números del dibujo</h2>
          <div className="modos" role="group" aria-label="Ejemplos">
            {RECETAS.map((x) => (
              <button key={x.nombre} className="boton" onClick={() => setR(x.receta)}>
                {x.nombre}
              </button>
            ))}
          </div>
          <div className="deslizadores">
            {CONTROLES.map((c) => (
              <label key={c.clave} className="deslizador">
                <span className="deslizador-nombre">
                  {c.nombre}
                  <output>{r[c.clave]}</output>
                </span>
                <input type="range" min={c.min} max={c.max} step={c.paso} value={r[c.clave]} onChange={(e) => setR({ ...r, [c.clave]: Number(e.target.value) })} />
              </label>
            ))}
            <div className="arte-paletas" role="radiogroup" aria-label="Colores">
              {PALETAS.map((p) => (
                <button key={p.valor} role="radio" aria-checked={r.colores === p.valor} className={`arte-paleta ${p.valor}`} onClick={() => setR({ ...r, colores: p.valor })}>
                  {p.nombre}
                </button>
              ))}
            </div>
          </div>
          <p className="aviso arte-pista">
            {pista
              ? `Con ${pista.angulo}° y sin crecer sale un ${pista.figura}. ¿Por qué? Porque ${pista.angulo} × ${Math.round(360 / (pista.angulo === 144 ? 72 : pista.angulo))} da una vuelta completa${pista.angulo === 144 ? ' dos veces' : ''}.`
              : 'Prueba: «crece» en 0 y ángulo en 120, 90, 72 o 60. ¿Qué figuras salen?'}
          </p>

          <h3 className="codigo-titulo">El mismo dibujo en Python</h3>
          <pre className="codigo-vivo">{codigoTortuga(r)}</pre>
          <p className="muted small">Copia este código en Python con la librería turtle y sale el mismo dibujo.</p>
        </section>
      </div>
    </>
  );
}
