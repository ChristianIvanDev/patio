import { useMemo, useRef, useState } from 'react';
import { Escenario } from '../components/Escenario';
import { aLuau, ALTO, ANCHO, codificar, decodificar, EJEMPLO, pintar, problemas, VACIO } from '../motor/obby';
import { leerNivel, PARAMETROS_BASE, type Casilla } from '../motor/plataformas';

const HERRAMIENTAS: { c: Casilla; nombre: string; icono: string }[] = [
  { c: '#', nombre: 'Bloque', icono: '🟪' },
  { c: '^', nombre: 'Pinchos', icono: '🔺' },
  { c: 'T', nombre: 'Trampolín', icono: '🟥' },
  { c: 'o', nombre: 'Moneda', icono: '🪙' },
  { c: 'S', nombre: 'Inicio', icono: '🙂' },
  { c: 'M', nombre: 'Meta', icono: '🏁' },
  { c: '.', nombre: 'Borrar', icono: '🧽' },
];

const CLAVE = 'patio.obby.v1';

function nivelInicial(): string[] {
  const enlace = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('n');
  const delEnlace = enlace ? decodificar(enlace) : null;
  if (delEnlace) return delEnlace;
  try {
    const guardado = localStorage.getItem(CLAVE);
    const nivel = guardado ? decodificar(guardado) : null;
    if (nivel) return nivel;
  } catch {
    /* sin almacenamiento empezamos con el ejemplo */
  }
  return EJEMPLO;
}

function guardar(filas: string[]) {
  try {
    localStorage.setItem(CLAVE, codificar(filas));
  } catch {
    /* el nivel solo dura esta visita */
  }
}

export function ArmaTuObby() {
  const [filas, setFilas] = useState(nivelInicial);
  const [herramienta, setHerramienta] = useState<Casilla>('#');
  const [modo, setModo] = useState<'editar' | 'jugar'>('editar');
  const [aviso, setAviso] = useState('');
  const pintando = useRef(false);
  const rejilla = useRef<HTMLDivElement>(null);
  const nivel = useMemo(() => leerNivel(filas), [filas]);
  const faltan = problemas(filas);
  const luau = useMemo(() => aLuau(filas), [filas]);

  const cambiar = (nuevo: string[]) => {
    setFilas(nuevo);
    guardar(nuevo);
  };

  const pintarEn = (e: React.PointerEvent) => {
    const caja = rejilla.current!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - caja.left) / caja.width) * ANCHO);
    const y = Math.floor(((e.clientY - caja.top) / caja.height) * ALTO);
    if (x < 0 || y < 0 || x >= ANCHO || y >= ALTO) return;
    setFilas((f) => {
      const nuevo = pintar(f, x, y, herramienta);
      if (nuevo !== f) guardar(nuevo);
      return nuevo;
    });
  };

  const copiar = async (texto: string, listo: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setAviso(listo);
    } catch {
      setAviso('No se pudo copiar. Selecciona el texto y cópialo a mano.');
    }
    window.setTimeout(() => setAviso(''), 3000);
  };

  const enlace = () => `${window.location.origin}${window.location.pathname}#/obby?n=${codificar(filas)}`;

  return (
    <>
      <div className="encabezado">
        <h1>🧱 Arma tu obby</h1>
        <p>Dibuja tu propio nivel de obstáculos, pruébalo aquí y, cuando te guste, llévalo a Roblox Studio con el script de abajo. Así empieza cualquier juego: con una idea en papel.</p>
      </div>

      <div className="obby-pestanas" role="tablist" aria-label="Modo">
        <button role="tab" aria-selected={modo === 'editar'} className={`boton ${modo === 'editar' ? 'boton-principal' : ''}`} onClick={() => setModo('editar')}>
          ✏️ Dibujar
        </button>
        <button role="tab" aria-selected={modo === 'jugar'} className={`boton ${modo === 'jugar' ? 'boton-principal' : ''}`} onClick={() => setModo('jugar')} disabled={faltan.length > 0}>
          ▶ Probar
        </button>
      </div>

      {modo === 'editar' ? (
        <section className="tarjeta obby-editor" aria-label="Editor del nivel">
          <div className="obby-herramientas" role="radiogroup" aria-label="Qué pintar">
            {HERRAMIENTAS.map((h) => (
              <button key={h.c} role="radio" aria-checked={herramienta === h.c} className={`obby-herramienta ${herramienta === h.c ? 'activa' : ''}`} onClick={() => setHerramienta(h.c)}>
                <span aria-hidden="true">{h.icono}</span> {h.nombre}
              </button>
            ))}
          </div>
          <div
            ref={rejilla}
            className="obby-rejilla"
            style={{ gridTemplateColumns: `repeat(${ANCHO}, 1fr)` }}
            onPointerDown={(e) => {
              pintando.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              pintarEn(e);
            }}
            onPointerMove={(e) => pintando.current && pintarEn(e)}
            onPointerUp={() => (pintando.current = false)}
            onPointerCancel={() => (pintando.current = false)}
            role="img"
            aria-label="Cuadrícula del nivel. Arrastra para pintar."
          >
            {filas.flatMap((fila, y) => [...fila].map((c, x) => <span key={`${x}-${y}`} className={`obby-celda c${'.#^MoTS'.indexOf(c)}`} />))}
          </div>
          {faltan.length > 0 && (
            <p className="aviso" role="status">
              {faltan.join(' ')}
            </p>
          )}
          <div className="obby-acciones">
            <button className="boton" onClick={() => cambiar(EJEMPLO)}>
              Cargar ejemplo
            </button>
            <button className="boton" onClick={() => cambiar(VACIO)}>
              Empezar de cero
            </button>
            <button className="boton" onClick={() => copiar(enlace(), 'Enlace copiado. Mándaselo a quien quieras para que juegue tu nivel.')}>
              🔗 Copiar enlace para compartir
            </button>
          </div>
        </section>
      ) : (
        <section className="obby-juego">
          <Escenario key={codificar(filas)} nivel={nivel} parametros={PARAMETROS_BASE} etiqueta="Tu obby" />
        </section>
      )}

      <section className="tarjeta obby-roblox" aria-labelledby="t-roblox">
        <h2 id="t-roblox">Llévalo a Roblox Studio</h2>
        <ol className="obby-pasos">
          <li>Abre Roblox Studio y crea un lugar nuevo (Baseplate).</li>
          <li>En el Explorer, sobre ServerScriptService, agrega un Script.</li>
          <li>Borra lo que trae, pega este código y presiona Play.</li>
        </ol>
        <div className="obby-copiar">
          <button className="boton boton-principal" onClick={() => copiar(luau, 'Script copiado. Pégalo en Roblox Studio.')}>
            📋 Copiar script
          </button>
        </div>
        <details>
          <summary>Ver el script ({luau.split('\n').length} líneas de Luau)</summary>
          <pre className="codigo-vivo obby-luau">{luau}</pre>
        </details>
        <p className="muted small">El mapa que dibujaste va dentro del script como texto. Un ciclo lo lee letra por letra y crea cada pieza: es lo mismo que aprendes en clase.</p>
      </section>
      <p className={`obby-toast ${aviso ? 'visible' : ''}`} role="status">
        {aviso}
      </p>
    </>
  );
}
