import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { DT, iniciar, paso, type Entrada, type Estado, type Nivel, type Parametros } from '../motor/plataformas';

export interface EscenarioApi {
  reiniciar(): void;
}

interface Props {
  nivel: Nivel;
  parametros: Parametros;
  /** Color del personaje. */
  color?: string;
  onResultado?: (e: Estado) => void;
  /** Texto para lectores de pantalla. */
  etiqueta: string;
}

const COLORES = {
  cielo: ['#c7b8ff', '#fbe3f4'],
  bloque: '#6d28d9',
  bloqueBorde: '#4c1d95',
  pincho: '#dc2626',
  moneda: '#f59e0b',
  trampolin: '#ec4899',
  meta: '#16a34a',
};

function dibujar(ctx: CanvasRenderingContext2D, n: Nivel, e: Estado, p: Parametros, t: number, color: string, tiempo: number) {
  const { width: w, height: h } = ctx.canvas;
  const cielo = ctx.createLinearGradient(0, 0, 0, h);
  cielo.addColorStop(0, COLORES.cielo[0]);
  cielo.addColorStop(1, COLORES.cielo[1]);
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < n.alto; y++) {
    for (let x = 0; x < n.ancho; x++) {
      const c = n.casillas[y * n.ancho + x];
      const px = x * t;
      const py = y * t;
      if (c === '#') {
        ctx.fillStyle = COLORES.bloque;
        ctx.fillRect(px, py, t, t);
        ctx.fillStyle = COLORES.bloqueBorde;
        ctx.fillRect(px, py + t * 0.85, t, t * 0.15);
      } else if (c === '^') {
        ctx.fillStyle = COLORES.pincho;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          ctx.moveTo(px + (k * t) / 3, py + t);
          ctx.lineTo(px + ((k + 0.5) * t) / 3, py + t * 0.35);
          ctx.lineTo(px + ((k + 1) * t) / 3, py + t);
        }
        ctx.fill();
      } else if (c === 'T') {
        ctx.fillStyle = COLORES.trampolin;
        ctx.fillRect(px + t * 0.05, py + t * 0.55, t * 0.9, t * 0.45);
        ctx.fillStyle = '#fff';
        ctx.fillRect(px + t * 0.05, py + t * 0.55, t * 0.9, t * 0.1);
      } else if (c === 'M') {
        ctx.fillStyle = '#5b4a7a';
        ctx.fillRect(px + t * 0.2, py, t * 0.08, t);
        ctx.fillStyle = COLORES.meta;
        const ondea = Math.sin(tiempo * 6) * t * 0.05;
        ctx.beginPath();
        ctx.moveTo(px + t * 0.28, py + t * 0.05);
        ctx.lineTo(px + t * 0.9, py + t * 0.25 + ondea);
        ctx.lineTo(px + t * 0.28, py + t * 0.48);
        ctx.fill();
      } else if (c === 'o' && e.monedas.has(y * n.ancho + x)) {
        const ancho = Math.abs(Math.cos(tiempo * 3 + x)) * t * 0.3 + t * 0.06;
        ctx.fillStyle = COLORES.moneda;
        ctx.beginPath();
        ctx.ellipse(px + t / 2, py + t / 2, ancho, t * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // El personaje: un cuadrito con ojos que miran hacia donde corre.
  const j = e.jugador;
  const s = p.tamano * t;
  const x = j.x * t - s / 2;
  const y = j.y * t - s;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, s, s, s * 0.25);
  ctx.fill();
  const mira = j.vx > 0.1 ? 1 : j.vx < -0.1 ? -1 : 0;
  ctx.fillStyle = '#fff';
  for (const ox of [0.32, 0.68]) {
    ctx.beginPath();
    ctx.arc(x + s * ox, y + s * 0.38, s * 0.13, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#23173d';
  for (const ox of [0.32, 0.68]) {
    ctx.beginPath();
    ctx.arc(x + s * ox + mira * s * 0.05, y + s * 0.4, s * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Un nivel jugable: dibuja en canvas, corre la simulación a 60 pasos por segundo y lee el
 * teclado (flechas, WASD, espacio) y los botones táctiles.
 */
export const Escenario = forwardRef<EscenarioApi, Props>(function Escenario({ nivel, parametros, color = '#ec4899', onResultado, etiqueta }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const estado = useRef<Estado>(iniciar(nivel));
  const entrada = useRef<Entrada>({ izquierda: false, derecha: false, saltar: false });
  const props = useRef({ parametros, color, onResultado });
  props.current = { parametros, color, onResultado };
  const [resultado, setResultado] = useState<Estado['resultado']>('jugando');

  const reiniciar = () => {
    estado.current = iniciar(nivel);
    setResultado('jugando');
  };
  useImperativeHandle(ref, () => ({ reiniciar }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reiniciar, [nivel]);

  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')!;
    let anterior = performance.now();
    let acumulado = 0;
    let marco = 0;
    const cuadro = (ahora: number) => {
      acumulado += Math.min(ahora - anterior, 100) / 1000;
      anterior = ahora;
      while (acumulado >= DT) {
        const antes = estado.current.resultado;
        estado.current = paso(nivel, estado.current, entrada.current, props.current.parametros);
        acumulado -= DT;
        if (antes === 'jugando' && estado.current.resultado !== 'jugando') {
          setResultado(estado.current.resultado);
          props.current.onResultado?.(estado.current);
        }
      }
      // Cada casilla mide lo que quepa en el ancho del canvas.
      const t = ctx.canvas.width / nivel.ancho;
      dibujar(ctx, nivel, estado.current, props.current.parametros, t, props.current.color, ahora / 1000);
      marco = requestAnimationFrame(cuadro);
    };
    marco = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(marco);
  }, [nivel]);

  // Teclado. Solo cuando el foco no está en un control (para no mover el juego al escribir).
  useEffect(() => {
    const tecla = (abajo: boolean) => (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') entrada.current.izquierda = abajo;
      else if (k === 'arrowright' || k === 'd') entrada.current.derecha = abajo;
      else if (k === 'arrowup' || k === 'w' || k === ' ') entrada.current.saltar = abajo;
      else if (k === 'r' && abajo) return reiniciar();
      else return;
      e.preventDefault();
    };
    const bajar = tecla(true);
    const subir = tecla(false);
    window.addEventListener('keydown', bajar);
    window.addEventListener('keyup', subir);
    return () => {
      window.removeEventListener('keydown', bajar);
      window.removeEventListener('keyup', subir);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nivel]);

  const boton = (clave: keyof Entrada, texto: string, nombre: string) => (
    <button
      className="tactil"
      aria-label={nombre}
      onPointerDown={(e) => {
        e.preventDefault();
        entrada.current[clave] = true;
      }}
      onPointerUp={() => (entrada.current[clave] = false)}
      onPointerLeave={() => (entrada.current[clave] = false)}
      onPointerCancel={() => (entrada.current[clave] = false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {texto}
    </button>
  );

  return (
    <div className="escenario">
      <div className="lienzo-marco">
        <canvas ref={canvas} width={nivel.ancho * 48} height={nivel.alto * 48} className="lienzo" role="img" aria-label={etiqueta} />
        {resultado !== 'jugando' && (
          <div className={`cartel ${resultado}`} role="status">
            <strong>{resultado === 'ganaste' ? '¡Llegaste a la meta!' : '¡Ups! Inténtalo otra vez'}</strong>
            <button className="boton boton-principal" onClick={reiniciar}>
              {resultado === 'ganaste' ? 'Jugar otra vez' : 'Reintentar'}
            </button>
          </div>
        )}
      </div>
      <div className="controles-tactiles">
        <div>
          {boton('izquierda', '◀', 'Izquierda')}
          {boton('derecha', '▶', 'Derecha')}
        </div>
        {boton('saltar', '⤒', 'Saltar')}
      </div>
      <p className="muted small ayuda-teclas">Flechas o A y D para moverte, espacio para saltar, R para reiniciar.</p>
    </div>
  );
});
