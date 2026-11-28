import { useState } from 'react';
import { escaparHtml, pasosCorrectos, PASOS_SANDWICH, revolver, saludar } from '../motor/camino';

function DemoLogica() {
  const [opciones, setOpciones] = useState(() => revolver(PASOS_SANDWICH));
  const [elegidos, setElegidos] = useState<string[]>([]);
  const bien = pasosCorrectos(elegidos);
  const listo = elegidos.length === PASOS_SANDWICH.length;
  const reiniciar = () => {
    setOpciones(revolver(PASOS_SANDWICH));
    setElegidos([]);
  };
  return (
    <div className="demo">
      <p className="demo-instruccion">Una computadora necesita los pasos en orden. Toca los pasos para hacer un sándwich, del primero al último.</p>
      <div className="demo-opciones">
        {opciones.map((p) => (
          <button key={p} className="boton" disabled={elegidos.includes(p)} onClick={() => setElegidos((e) => (e.includes(p) ? e : [...e, p]))}>
            {p}
          </button>
        ))}
      </div>
      <ol className="demo-orden">
        {elegidos.map((p, i) => (
          <li key={p} className={i < bien ? 'bien' : 'mal'}>
            {p}
          </li>
        ))}
      </ol>
      {listo && (
        <p className={`aviso ${bien === PASOS_SANDWICH.length ? 'exito' : ''}`} role="status">
          {bien === PASOS_SANDWICH.length ? '¡Perfecto! Eso es un algoritmo: pasos claros en el orden correcto.' : `Los primeros ${bien} están bien, pero luego algo no tiene sentido. ¿Untarías la mayonesa sin pan?`}
        </p>
      )}
      {elegidos.length > 0 && (
        <button className="boton demo-otra" onClick={reiniciar}>
          Otra vez
        </button>
      )}
    </div>
  );
}

function DemoPython() {
  const [nombre, setNombre] = useState('Sofi');
  const [veces, setVeces] = useState(3);
  const salida = saludar(nombre, veces);
  return (
    <div className="demo">
      <p className="demo-instruccion">Cambia los valores resaltados y mira lo que imprime el programa.</p>
      <pre className="codigo-vivo demo-codigo">
        nombre = &quot;
        <input className="demo-entrada" value={nombre} maxLength={14} size={Math.max(3, nombre.length)} aria-label="Nombre" onChange={(e) => setNombre(e.target.value)} />
        &quot;{'\n'}
        {'for vuelta in range('}
        <input className="demo-entrada" type="number" min={0} max={10} value={veces} aria-label="Veces" onChange={(e) => setVeces(Number(e.target.value))} />
        {'):\n    print(f"Hola {nombre}, vuelta {vuelta + 1}")'}
      </pre>
      <div className="demo-consola" aria-live="polite">
        {salida.length === 0 ? <span className="muted">(no imprime nada: el ciclo da 0 vueltas)</span> : salida.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  );
}

const COLORES_ROBLOX = [
  { nombre: 'Bright red', rgb: [196, 40, 28] },
  { nombre: 'Bright blue', rgb: [13, 105, 172] },
  { nombre: 'Lime green', rgb: [0, 255, 0] },
  { nombre: 'New Yeller', rgb: [255, 255, 0] },
  { nombre: 'Royal purple', rgb: [98, 37, 209] },
] as const;

function Bloque3D({ ancho, alto, fondo, rgb }: { ancho: number; alto: number; fondo: number; rgb: readonly [number, number, number] }) {
  const k = 7;
  const c = Math.cos(Math.PI / 6) * k;
  const s = Math.sin(Math.PI / 6) * k;
  const p = (x: number, y: number, z: number) => `${100 + (x - z) * c},${130 + (x + z) * s - y * k - (ancho + fondo) * s}`;
  const tono = (f: number) => `rgb(${rgb.map((v) => Math.round(v * f)).join(' ')})`;
  return (
    <svg viewBox="0 0 200 150" className="demo-bloque" role="img" aria-label={`Una pieza de ${ancho} por ${alto} por ${fondo}`}>
      <polygon points={[p(0, alto, 0), p(ancho, alto, 0), p(ancho, alto, fondo), p(0, alto, fondo)].join(' ')} fill={tono(1)} />
      <polygon points={[p(0, 0, fondo), p(ancho, 0, fondo), p(ancho, alto, fondo), p(0, alto, fondo)].join(' ')} fill={tono(0.78)} />
      <polygon points={[p(ancho, 0, 0), p(ancho, 0, fondo), p(ancho, alto, fondo), p(ancho, alto, 0)].join(' ')} fill={tono(0.6)} />
    </svg>
  );
}

function DemoRoblox() {
  const [ancho, setAncho] = useState(8);
  const [alto, setAlto] = useState(4);
  const [color, setColor] = useState(0);
  const elegido = COLORES_ROBLOX[color];
  return (
    <div className="demo demo-dos">
      <div>
        <Bloque3D ancho={ancho} alto={alto} fondo={6} rgb={elegido.rgb} />
        <div className="deslizadores">
          <label className="deslizador">
            <span className="deslizador-nombre">
              Ancho<output>{ancho}</output>
            </span>
            <input type="range" min={2} max={12} value={ancho} onChange={(e) => setAncho(Number(e.target.value))} />
          </label>
          <label className="deslizador">
            <span className="deslizador-nombre">
              Alto<output>{alto}</output>
            </span>
            <input type="range" min={1} max={10} value={alto} onChange={(e) => setAlto(Number(e.target.value))} />
          </label>
          <div className="colores" role="radiogroup" aria-label="Color">
            {COLORES_ROBLOX.map((c, i) => (
              <button key={c.nombre} role="radio" aria-checked={color === i} aria-label={c.nombre} className="color" style={{ background: `rgb(${c.rgb.join(' ')})` }} onClick={() => setColor(i)} />
            ))}
          </div>
        </div>
      </div>
      <pre className="codigo-vivo demo-codigo">
        {`local parte = Instance.new("Part")
parte.Size = Vector3.new(${ancho}, ${alto}, 6)
parte.BrickColor = BrickColor.new("${elegido.nombre}")
parte.Anchored = true
parte.Parent = workspace`}
      </pre>
    </div>
  );
}

function DemoWeb() {
  const [titulo, setTitulo] = useState('Mi primera página');
  const [texto, setTexto] = useState('Aquí cuento lo que me gusta.');
  const [fondo, setFondo] = useState('#fde68a');
  return (
    <div className="demo demo-dos">
      <div className="deslizadores">
        <label className="campo">
          <span>Título</span>
          <input value={titulo} maxLength={40} onChange={(e) => setTitulo(e.target.value)} />
        </label>
        <label className="campo">
          <span>Texto</span>
          <input value={texto} maxLength={80} onChange={(e) => setTexto(e.target.value)} />
        </label>
        <label className="campo demo-fondo">
          <span>Color de fondo</span>
          <input type="color" value={fondo} onChange={(e) => setFondo(e.target.value)} />
        </label>
        <div className="demo-pagina" style={{ background: fondo }}>
          <div className="demo-barra" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <h4>{titulo}</h4>
          <p>{texto}</p>
        </div>
      </div>
      <pre className="codigo-vivo demo-codigo">
        {`<body style="background: ${fondo}">
  <h1>${escaparHtml(titulo)}</h1>
  <p>${escaparHtml(texto)}</p>
</body>`}
      </pre>
    </div>
  );
}

const ETAPAS = [
  {
    nombre: 'Lógica',
    edad: 'Desde 8 años',
    aprende: 'Pensar paso a paso, encontrar patrones y repetir con ciclos, sin escribir código todavía.',
    logra: 'Resolver retos de bloques y explicar su solución en voz alta.',
    color: 'amarillo',
    Demo: DemoLogica,
  },
  {
    nombre: 'Python',
    edad: 'Desde 10 años',
    aprende: 'Escribir programas de verdad: variables, ciclos, decisiones y funciones.',
    logra: 'Juegos de texto, calculadoras y dibujos con turtle.',
    color: 'verde',
    Demo: DemoPython,
  },
  {
    nombre: 'Roblox Studio',
    edad: 'Desde 11 años',
    aprende: 'Luau, el lenguaje de Roblox: crear piezas, moverlas y hacer que reaccionen al jugador.',
    logra: 'Su propio obby o minijuego que sus amigos pueden jugar.',
    color: 'rosa',
    Demo: DemoRoblox,
  },
  {
    nombre: 'Páginas web',
    edad: 'Desde 12 años',
    aprende: 'HTML para el contenido, CSS para el diseño y JavaScript para que la página haga cosas.',
    logra: 'Una página personal publicada en internet, con su propio enlace.',
    color: 'morado',
    Demo: DemoWeb,
  },
];

export function CaminoAlumno() {
  return (
    <>
      <div className="encabezado">
        <h1>🗺️ El camino de un alumno</h1>
        <p>Así avanza un alumno en las clases: de pensar con lógica a publicar sus propios proyectos. Cada etapa tiene un ejemplo que puedes tocar ahora mismo.</p>
      </div>
      <ol className="camino">
        {ETAPAS.map(({ Demo, ...e }, i) => (
          <li key={e.nombre} className={`etapa ${e.color}`}>
            <span className="etapa-numero" aria-hidden="true">
              {i + 1}
            </span>
            <section className="tarjeta" aria-labelledby={`etapa-${i}`}>
              <div className="etapa-cabeza">
                <h2 id={`etapa-${i}`}>{e.nombre}</h2>
                <span className="etapa-edad">{e.edad}</span>
              </div>
              <dl className="etapa-datos">
                <div>
                  <dt>Qué aprende</dt>
                  <dd>{e.aprende}</dd>
                </div>
                <div>
                  <dt>Qué logra hacer</dt>
                  <dd>{e.logra}</dd>
                </div>
              </dl>
              <Demo />
            </section>
          </li>
        ))}
      </ol>
      <p className="camino-final">
        ¿Quieres probar más? <a href="#/">Regresa a las actividades</a> y juega con el robot, el editor de obbys o el arte con código.
      </p>
    </>
  );
}
