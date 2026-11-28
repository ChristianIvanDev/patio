import { useEffect, useMemo, useRef, useState } from 'react';
import { agregar, cambiar, existe, mover, nuevoBloque, quitar, RAIZ, type Destino } from '../motor/programa';
import { aPython, contarBloques, ejecutar, leerMapa, type Bloque, type Condicion, type Corrida, type Foto, type TipoBloque } from '../motor/robot';
import { NIVELES_ROBOT } from './niveles-robot';

const NOMBRES: Record<TipoBloque, string> = {
  avanzar: 'Avanzar',
  izquierda: 'Girar a la izquierda',
  derecha: 'Girar a la derecha',
  repetir: 'Repetir',
  mientras: 'Mientras',
  si: 'Si',
};

const ICONOS: Record<TipoBloque, string> = { avanzar: '⬆', izquierda: '↶', derecha: '↷', repetir: '🔁', mientras: '⏳', si: '❓' };

const CONDICIONES: Record<Condicion, string> = {
  hay_pared: 'hay pared enfrente',
  camino_libre: 'el camino está libre',
  quedan_estrellas: 'quedan estrellas',
};

const MENSAJES: Record<Corrida['resultado'], string> = {
  ganaste: '¡Juntaste todas las estrellas!',
  faltan: 'El programa terminó, pero faltan estrellas.',
  choque: '¡Pum! El robot chocó con una pared.',
  sin_fin: 'El programa daba vueltas sin terminar. Revisa tu «mientras».',
};

const CLAVE_PROGRESO = 'patio.robot.v1';

function leerProgreso(): Record<number, number> {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_PROGRESO) ?? '{}');
  } catch {
    return {};
  }
}

function Tablero({ filas, foto, ancho }: { filas: string[]; foto: Foto; ancho: number }) {
  const mapa = useMemo(() => leerMapa(filas), [filas]);
  const t = 40;
  const quedan = new Set(foto.estrellas);
  const celdas = [];
  for (let y = 0; y < mapa.alto; y++) {
    for (let x = 0; x < mapa.ancho; x++) {
      const i = y * mapa.ancho + x;
      if (mapa.paredes.has(i)) celdas.push(<rect key={i} x={x * t} y={y * t} width={t} height={t} className="r-pared" />);
      else {
        celdas.push(<rect key={i} x={x * t + 1} y={y * t + 1} width={t - 2} height={t - 2} rx={6} className="r-piso" />);
        if (quedan.has(i)) celdas.push(<text key={`e${i}`} x={x * t + t / 2} y={y * t + t / 2 + 7} textAnchor="middle" fontSize={22}>⭐</text>);
      }
    }
  }
  return (
    <svg className="r-tablero" viewBox={`0 0 ${mapa.ancho * t} ${mapa.alto * t}`} style={{ maxWidth: ancho }} role="img" aria-label={`Robot en la columna ${foto.x}, fila ${foto.y}. Quedan ${foto.estrellas.length} estrellas.`}>
      {celdas}
      <g className="r-robot" style={{ transform: `translate(${foto.x * t + t / 2}px, ${foto.y * t + t / 2}px) rotate(${foto.dir * 90}deg)` }}>
        <rect x={-14} y={-12} width={28} height={26} rx={7} className="r-cuerpo" />
        <circle cx={-6} cy={-2} r={3.5} fill="#fff" />
        <circle cx={6} cy={-2} r={3.5} fill="#fff" />
        <path d="M -7 -14 L 0 -22 L 7 -14 Z" className="r-nariz" />
      </g>
    </svg>
  );
}

interface EditorProps {
  bloques: Bloque[];
  padre: number | null;
  rama: Destino['rama'];
  destino: Destino;
  activo: number | null;
  onDestino(d: Destino): void;
  onCambiar(id: number, cambios: Partial<Bloque>): void;
  onQuitar(id: number): void;
  onMover(id: number, delta: -1 | 1): void;
}

function Lista(props: EditorProps) {
  const { bloques, padre, rama, destino, onDestino } = props;
  const elegido = destino.padre === padre && destino.rama === rama;
  return (
    <ol className={`r-lista ${elegido ? 'elegida' : ''}`}>
      {bloques.map((b, i) => (
        <BloqueVista key={b.id} b={b} primero={i === 0} ultimo={i === bloques.length - 1} {...props} />
      ))}
      <li>
        <button className={`r-aqui ${elegido ? 'activo' : ''}`} onClick={() => onDestino({ padre, rama })} aria-pressed={elegido}>
          {elegido ? '▸ Los bloques nuevos van aquí' : 'Agregar aquí'}
        </button>
      </li>
    </ol>
  );
}

function BloqueVista({ b, primero, ultimo, ...props }: EditorProps & { b: Bloque; primero: boolean; ultimo: boolean }) {
  const { activo, onCambiar, onQuitar, onMover } = props;
  const familia = b.tipo === 'repetir' ? 'ciclo' : b.tipo === 'mientras' ? 'mientras' : b.tipo === 'si' ? 'decision' : 'accion';
  const selectorCond = (cond: Condicion) => (
    <select value={cond} onChange={(e) => onCambiar(b.id, { cond: e.target.value as Condicion })} aria-label="Condición">
      {(Object.keys(CONDICIONES) as Condicion[]).map((c) => (
        <option key={c} value={c}>
          {CONDICIONES[c]}
        </option>
      ))}
    </select>
  );
  return (
    <li className={`r-bloque ${familia} ${activo === b.id ? 'corriendo' : ''}`}>
      <div className="r-fila">
        <span aria-hidden="true">{ICONOS[b.tipo]}</span>
        <span className="r-nombre">{NOMBRES[b.tipo]}</span>
        {b.tipo === 'repetir' && (
          <span className="r-veces">
            <button onClick={() => onCambiar(b.id, { veces: Math.max(1, b.veces - 1) })} aria-label="Una vez menos">
              −
            </button>
            <output>{b.veces}</output>
            <button onClick={() => onCambiar(b.id, { veces: Math.min(20, b.veces + 1) })} aria-label="Una vez más">
              +
            </button>
            veces
          </span>
        )}
        {(b.tipo === 'mientras' || b.tipo === 'si') && selectorCond(b.cond)}
        <span className="r-acciones">
          <button onClick={() => onMover(b.id, -1)} disabled={primero} aria-label="Subir">
            ↑
          </button>
          <button onClick={() => onMover(b.id, 1)} disabled={ultimo} aria-label="Bajar">
            ↓
          </button>
          <button onClick={() => onQuitar(b.id)} aria-label={`Quitar ${NOMBRES[b.tipo]}`}>
            ✕
          </button>
        </span>
      </div>
      {'cuerpo' in b && <Lista {...props} bloques={b.cuerpo} padre={b.id} rama="cuerpo" />}
      {b.tipo === 'si' && (
        <>
          <div className="r-sino">si no:</div>
          <Lista {...props} bloques={b.sino} padre={b.id} rama="sino" />
        </>
      )}
    </li>
  );
}

export function ProgramaAlRobot() {
  const [indice, setIndice] = useState(0);
  const nivel = NIVELES_ROBOT[indice];
  const mapa = useMemo(() => leerMapa(nivel.mapa), [nivel]);
  const [programa, setPrograma] = useState<Bloque[]>([]);
  const [destino, setDestino] = useState<Destino>(RAIZ);
  const [corrida, setCorrida] = useState<Corrida | null>(null);
  const [cuadro, setCuadro] = useState(0);
  const [velocidad, setVelocidad] = useState(3);
  const [progreso, setProgreso] = useState(leerProgreso);
  const reloj = useRef<number>();

  const inicial: Foto = { ...mapa.inicio, estrellas: [...mapa.estrellas], bloque: null };
  const foto = corrida ? corrida.fotos[Math.min(cuadro, corrida.fotos.length - 1)] : inicial;
  const termino = corrida !== null && cuadro >= corrida.fotos.length - 1;
  const usados = contarBloques(programa);
  const python = useMemo(() => aPython(programa), [programa]);

  const detener = () => window.clearInterval(reloj.current);
  useEffect(() => detener, []);

  const cambiarNivel = (i: number) => {
    detener();
    setIndice(i);
    setPrograma([]);
    setDestino(RAIZ);
    setCorrida(null);
  };

  const editar = (nuevo: Bloque[]) => {
    detener();
    setCorrida(null);
    setPrograma(nuevo);
    if (destino.padre !== null && !existe(nuevo, destino.padre)) setDestino(RAIZ);
  };

  const correr = () => {
    detener();
    const c = ejecutar(mapa, programa);
    setCorrida(c);
    setCuadro(0);
    let k = 0;
    reloj.current = window.setInterval(() => {
      k++;
      setCuadro(k);
      if (k >= c.fotos.length - 1) {
        detener();
        if (c.resultado === 'ganaste') {
          const estrellas = usados <= nivel.meta ? 2 : 1;
          setProgreso((p) => {
            const nuevo = { ...p, [indice]: Math.max(p[indice] ?? 0, estrellas) };
            try {
              localStorage.setItem(CLAVE_PROGRESO, JSON.stringify(nuevo));
            } catch {
              /* sin almacenamiento, el progreso solo dura esta visita */
            }
            return nuevo;
          });
        }
      }
    }, 700 / velocidad);
  };

  const reiniciar = () => {
    detener();
    setCorrida(null);
  };


  return (
    <>
      <div className="encabezado">
        <h1>🤖 Programa al robot</h1>
        <p>Arma un programa con bloques para que el robot junte todas las estrellas. A la derecha ves el mismo programa escrito en Python, el lenguaje que usamos en clase.</p>
      </div>

      <nav className="r-niveles" aria-label="Niveles">
        {NIVELES_ROBOT.map((n, i) => (
          <button key={n.titulo} className={`r-nivel ${i === indice ? 'actual' : ''}`} onClick={() => cambiarNivel(i)} aria-current={i === indice ? 'step' : undefined} title={n.titulo}>
            {i + 1}
            <span className="r-medalla" aria-label={progreso[i] === 2 ? 'estrella dorada' : progreso[i] === 1 ? 'resuelto' : 'sin resolver'}>
              {progreso[i] === 2 ? '★' : progreso[i] === 1 ? '✓' : ''}
            </span>
          </button>
        ))}
      </nav>

      <div className="r-rejilla">
        <section className="tarjeta r-escena" aria-labelledby="t-nivel">
          <h2 id="t-nivel">
            Nivel {indice + 1}: {nivel.titulo}
          </h2>
          <p className="r-idea">{nivel.idea}</p>
          <Tablero filas={nivel.mapa} foto={foto} ancho={mapa.ancho * 44} />
          <div className="r-botones">
            <button className="boton boton-principal" onClick={correr} disabled={programa.length === 0}>
              ▶ Correr
            </button>
            <button className="boton" onClick={reiniciar} disabled={!corrida}>
              ↺ Regresar
            </button>
            <label className="r-velocidad">
              Velocidad
              <input type="range" min={1} max={8} value={velocidad} onChange={(e) => setVelocidad(Number(e.target.value))} />
            </label>
          </div>
          {termino && corrida && (
            <p className={`aviso ${corrida.resultado === 'ganaste' ? 'exito' : ''}`} role="status">
              {MENSAJES[corrida.resultado]}{' '}
              {corrida.resultado === 'ganaste' &&
                (usados <= nivel.meta ? `★ Y con ${usados} bloques: estrella dorada.` : `Usaste ${usados} bloques. ¿Puedes con ${nivel.meta} o menos?`)}
              {corrida.resultado === 'ganaste' && indice < NIVELES_ROBOT.length - 1 && (
                <>
                  {' '}
                  <button className="boton boton-rosa r-siguiente" onClick={() => cambiarNivel(indice + 1)}>
                    Siguiente nivel →
                  </button>
                </>
              )}
            </p>
          )}
        </section>

        <section className="tarjeta" aria-labelledby="t-programa">
          <h2 id="t-programa">Tu programa</h2>
          <div className="r-paleta" role="group" aria-label="Bloques disponibles">
            {nivel.bloques.map((t) => (
              <button key={t} className={`r-pieza ${t === 'repetir' ? 'ciclo' : t === 'mientras' ? 'mientras' : t === 'si' ? 'decision' : 'accion'}`} onClick={() => editar(agregar(programa, destino, nuevoBloque(t)))}>
                <span aria-hidden="true">{ICONOS[t]}</span> {NOMBRES[t]}
              </button>
            ))}
          </div>
          <p className="muted small r-contador">
            {usados} {usados === 1 ? 'bloque' : 'bloques'} · estrella dorada con {nivel.meta} o menos
          </p>
          <Lista
            bloques={programa}
            padre={null}
            rama="cuerpo"
            destino={destino}
            activo={corrida && !termino ? foto.bloque : null}
            onDestino={setDestino}
            onCambiar={(id, c) => editar(cambiar(programa, id, c))}
            onQuitar={(id) => editar(quitar(programa, id))}
            onMover={(id, d) => editar(mover(programa, id, d))}
          />
          {programa.length > 0 && (
            <button className="boton r-borrar" onClick={() => editar([])}>
              Borrar todo
            </button>
          )}
        </section>

        <section className="tarjeta" aria-labelledby="t-python">
          <h2 id="t-python">El mismo programa en Python</h2>
          <pre className="codigo-vivo r-python">
            {python.length === 0 ? (
              <span className="comentario"># Agrega bloques y aquí aparece el código</span>
            ) : (
              python.map((l, i) => (
                <span key={i} className={corrida && !termino && l.bloque !== null && l.bloque === foto.bloque ? 'cambiado' : ''}>
                  {l.texto}
                  {'\n'}
                </span>
              ))
            )}
          </pre>
          <p className="muted small">Los bloques y el texto son la misma idea. Primero se aprende con bloques y después se escribe a mano.</p>
        </section>
      </div>
    </>
  );
}
