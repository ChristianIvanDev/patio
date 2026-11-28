import { useEffect, useState, type ReactNode } from 'react';
import { ACTIVIDADES, porId } from './actividades/lista';

const leerRuta = () => window.location.hash.replace(/^#\/?/, '');

/** Cada actividad registra aquí su componente; la portada no necesita conocerlos. */
const VISTAS: Record<string, () => ReactNode> = {};

export function registrar(id: string, vista: () => ReactNode) {
  VISTAS[id] = vista;
}

function Portada() {
  return (
    <section className="portada">
      <h1>¿Para qué sirve programar?</h1>
      <p>Seis actividades para descubrirlo jugando. Están pensadas para que un alumno las pruebe en un minuto y para que mamá o papá vean qué se aprende en clase.</p>
      <ul className="actividades">
        {ACTIVIDADES.map((a) => (
          <li key={a.id}>
            <a className="actividad" href={`#/${a.id}`}>
              <span className="actividad-icono" aria-hidden="true">
                {a.icono}
              </span>
              <h2>{a.titulo}</h2>
              <p>{a.resumen}</p>
              <p className="para">{a.para}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function App() {
  const [ruta, setRuta] = useState(leerRuta);

  useEffect(() => {
    const cambio = () => {
      setRuta(leerRuta());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', cambio);
    return () => window.removeEventListener('hashchange', cambio);
  }, []);

  const actividad = porId(ruta);
  const vista = actividad && VISTAS[actividad.id];

  useEffect(() => {
    document.title = actividad ? `${actividad.titulo} · Patio` : 'Patio · Juega y descubre para qué sirve programar';
  }, [actividad]);

  return (
    <div className="shell">
      <header className="topbar">
        <a className="brand" href="#/">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="34" height="34" />
          Patio
        </a>
        {actividad && (
          <a className="volver" href="#/">
            ← Todas las actividades
          </a>
        )}
      </header>
      <main className="principal">{vista ? vista() : <Portada />}</main>
    </div>
  );
}
