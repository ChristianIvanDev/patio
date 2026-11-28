/** Las seis actividades de Patio, en el orden de la portada. */
export interface InfoActividad {
  id: string;
  titulo: string;
  icono: string;
  resumen: string;
  /** Para quién es más útil: lo que verán los papás o los alumnos. */
  para: string;
}

export const ACTIVIDADES: InfoActividad[] = [
  {
    id: 'juego',
    titulo: 'Cambia el juego',
    icono: '🎮',
    resumen: 'Juega un nivel y luego cambia sus reglas: la gravedad, el salto, la velocidad. Cada control es una línea de código.',
    para: 'Un juego es código, y tú puedes cambiarlo.',
  },
  {
    id: 'robot',
    titulo: 'Programa al robot',
    icono: '🤖',
    resumen: 'Arma con bloques las instrucciones para que el robot recoja las estrellas, y mira el mismo programa en Python.',
    para: 'Pensar paso a paso, con ciclos y condiciones.',
  },
  {
    id: 'arte',
    titulo: 'Arte con código',
    icono: '🎨',
    resumen: 'Mueve unos números y mira cómo cambia el dibujo: espirales, flores y estrellas hechas con repeticiones y ángulos.',
    para: 'Programar también es crear.',
  },
  {
    id: 'obby',
    titulo: 'Arma tu obby',
    icono: '🧱',
    resumen: 'Dibuja tu nivel en una cuadrícula, pruébalo aquí mismo y llévalo a Roblox Studio con un script.',
    para: 'De la idea a un juego que se puede jugar.',
  },
  {
    id: 'vida-real',
    titulo: 'Programar para la vida real',
    icono: '🧮',
    resumen: 'Dos herramientas de la casa con su código a la vista: cuándo me alcanza para lo que quiero y un reparto justo de tareas.',
    para: 'Para qué sirve programar fuera de los juegos.',
  },
  {
    id: 'camino',
    titulo: 'El camino de un alumno',
    icono: '🗺️',
    resumen: 'Las etapas de las clases, de la lógica a las páginas web, con un ejemplo que se puede probar en cada una.',
    para: 'Qué aprende tu hijo y a dónde llega.',
  },
];

export const porId = (id: string) => ACTIVIDADES.find((a) => a.id === id);
