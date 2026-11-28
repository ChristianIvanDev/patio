import { useMemo, useState } from 'react';
import { cuandoMeAlcanza, fechaEn, repartir, TAREAS_EJEMPLO, type Tarea } from '../motor/vida';

const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
const fecha = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

function Numero({ etiqueta, valor, onCambio, paso = 50 }: { etiqueta: string; valor: number; onCambio(v: number): void; paso?: number }) {
  return (
    <label className="campo">
      <span>{etiqueta}</span>
      <input type="number" inputMode="numeric" min={0} step={paso} value={Number.isFinite(valor) ? valor : ''} onChange={(e) => onCambio(Math.max(0, Number(e.target.value) || 0))} />
    </label>
  );
}

function Grafica({ avance, precio }: { avance: number[]; precio: number }) {
  const ancho = 360;
  const alto = 150;
  const tope = Math.max(precio, ...avance) * 1.08 || 1;
  // Con muchas semanas las barras serían hilos: se muestran a lo más 52.
  const barras = avance.slice(0, 53);
  const w = ancho / barras.length;
  const y = (v: number) => alto - (v / tope) * alto;
  return (
    <svg className="v-grafica" viewBox={`0 -18 ${ancho} ${alto + 36}`} role="img" aria-label={`Ahorro semana por semana hasta ${pesos.format(precio)}`}>
      {barras.map((v, i) => (
        <rect key={i} x={i * w + w * 0.15} y={y(v)} width={w * 0.7} height={alto - y(v)} rx={Math.min(3, w * 0.2)} className={v >= precio ? 'v-barra lista' : 'v-barra'} />
      ))}
      <line x1={0} x2={ancho} y1={y(precio)} y2={y(precio)} className="v-meta" />
      <text x={ancho - 4} y={y(precio) - 5} textAnchor="end" className="v-texto">
        meta {pesos.format(precio)}
      </text>
      <text x={0} y={alto + 14} className="v-texto">
        hoy
      </text>
      <text x={ancho} y={alto + 14} textAnchor="end" className="v-texto">
        semana {barras.length - 1}
      </text>
    </svg>
  );
}

function CuandoMeAlcanza() {
  const [cosa, setCosa] = useState('unos tenis');
  const [precio, setPrecio] = useState(1500);
  const [tengo, setTengo] = useState(200);
  const [porSemana, setPorSemana] = useState(100);
  const r = useMemo(() => cuandoMeAlcanza(precio, tengo, porSemana), [precio, tengo, porSemana]);
  const hoy = new Date();

  return (
    <section className="tarjeta v-herramienta" aria-labelledby="t-ahorro">
      <h2 id="t-ahorro">💰 ¿Cuándo me alcanza?</h2>
      <p className="muted">Para lo que quieres comprar: con lo que ahorras cada semana, ¿cuándo llegas?</p>
      <div className="v-campos">
        <label className="campo ancho">
          <span>Lo que quiero</span>
          <input value={cosa} maxLength={40} onChange={(e) => setCosa(e.target.value)} />
        </label>
        <Numero etiqueta="Cuesta" valor={precio} onCambio={setPrecio} />
        <Numero etiqueta="Ya tengo" valor={tengo} onCambio={setTengo} />
        <Numero etiqueta="Ahorro por semana" valor={porSemana} onCambio={setPorSemana} paso={10} />
      </div>

      <p className="v-respuesta" role="status">
        {r.semanas === null
          ? porSemana <= 0
            ? 'Sin ahorrar cada semana nunca vas a llegar. Prueba con un poquito.'
            : 'Así tardarías más de diez años. Prueba ahorrando un poco más.'
          : r.semanas === 0
            ? `¡Ya te alcanza para ${cosa || 'eso'}!`
            : `Te alcanza para ${cosa || 'eso'} en ${r.semanas} ${r.semanas === 1 ? 'semana' : 'semanas'}: el ${fecha.format(fechaEn(r.semanas, hoy))}.`}
      </p>
      {r.semanas !== null && r.semanas > 0 && <Grafica avance={r.avance} precio={precio} />}

      <h3 className="codigo-titulo">El programa que hizo la cuenta</h3>
      <pre className="codigo-vivo">
        {`precio = ${precio}
ahorro = ${tengo}
por_semana = ${porSemana}
semanas = 0

while ahorro < precio:
    ahorro = ahorro + por_semana
    semanas = semanas + 1

print("Te alcanza en", semanas, "semanas")`}
      </pre>
      <p className="muted small">Un ciclo «mientras» que suma semana por semana. La computadora lo hace en un instante, aunque fueran 500 semanas.</p>
    </section>
  );
}

function RepartoJusto() {
  const [personas, setPersonas] = useState(['Ana', 'Beto', 'Caro']);
  const [nueva, setNueva] = useState('');
  const [tareas, setTareas] = useState<Tarea[]>(TAREAS_EJEMPLO);
  const reparto = useMemo(() => repartir(personas, tareas), [personas, tareas]);

  const agregarPersona = () => {
    const n = nueva.trim();
    if (n && !personas.includes(n) && personas.length < 8) setPersonas([...personas, n]);
    setNueva('');
  };

  return (
    <section className="tarjeta v-herramienta" aria-labelledby="t-reparto">
      <h2 id="t-reparto">🧹 Reparto justo de tareas</h2>
      <p className="muted">Cada tarea pesa distinto. El programa reparte para que a nadie le toque mucho más que a los demás.</p>

      <div className="v-personas" aria-label="Personas">
        {personas.map((p) => (
          <span key={p} className="v-chip">
            {p}
            <button onClick={() => setPersonas(personas.filter((x) => x !== p))} aria-label={`Quitar a ${p}`}>
              ✕
            </button>
          </span>
        ))}
        <form
          className="v-agregar"
          onSubmit={(e) => {
            e.preventDefault();
            agregarPersona();
          }}
        >
          <input value={nueva} maxLength={20} placeholder="Otro nombre" aria-label="Nombre de otra persona" onChange={(e) => setNueva(e.target.value)} />
          <button className="boton" type="submit">
            Agregar
          </button>
        </form>
      </div>

      <ul className="v-tareas" aria-label="Tareas">
        {tareas.map((t, i) => (
          <li key={i}>
            <input value={t.nombre} maxLength={40} aria-label="Tarea" onChange={(e) => setTareas(tareas.map((x, j) => (j === i ? { ...x, nombre: e.target.value } : x)))} />
            <select value={t.esfuerzo} aria-label="Qué tan pesada" onChange={(e) => setTareas(tareas.map((x, j) => (j === i ? { ...x, esfuerzo: Number(e.target.value) } : x)))}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {'●'.repeat(n)}
                </option>
              ))}
            </select>
            <button className="v-quitar" onClick={() => setTareas(tareas.filter((_, j) => j !== i))} aria-label={`Quitar ${t.nombre}`}>
              ✕
            </button>
          </li>
        ))}
      </ul>
      <button className="boton" onClick={() => setTareas([...tareas, { nombre: 'Nueva tarea', esfuerzo: 2 }])} disabled={tareas.length >= 15}>
        + Otra tarea
      </button>

      <div className="v-resultado" aria-live="polite">
        {reparto.length === 0 ? (
          <p className="aviso">Agrega al menos a una persona.</p>
        ) : (
          reparto.map((p) => (
            <div key={p.persona} className="v-persona">
              <strong>{p.persona}</strong>
              <span className="muted small">{p.total} puntos</span>
              <ul>
                {p.tareas.map((t, i) => (
                  <li key={i}>{t.nombre}</li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      <h3 className="codigo-titulo">Cómo decide el programa</h3>
      <pre className="codigo-vivo">
        {`personas = {${personas.map((p) => `"${p}": 0`).join(', ')}}

# Primero las tareas más pesadas
tareas.sort(key=lambda t: t.esfuerzo, reverse=True)

for tarea in tareas:
    # Le toca a quien lleva menos esfuerzo
    quien = min(personas, key=personas.get)
    personas[quien] += tarea.esfuerzo
    print(quien, "->", tarea.nombre)`}
      </pre>
      <p className="muted small">A esto se le llama algoritmo: una receta clara que siempre da un resultado justo, sin pelear.</p>
    </section>
  );
}

export function VidaReal() {
  return (
    <>
      <div className="encabezado">
        <h1>🧮 Programar para la vida real</h1>
        <p>Programar no es solo para juegos. Estos dos programas resuelven cosas de todos los días, y abajo de cada uno está el código que hace la cuenta.</p>
      </div>
      <div className="v-rejilla">
        <CuandoMeAlcanza />
        <RepartoJusto />
      </div>
    </>
  );
}
