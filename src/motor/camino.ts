/** Datos y lógica de las mini demos de «El camino de un alumno». */

export const PASOS_SANDWICH = ['Sacar dos panes', 'Untar mayonesa', 'Poner el jamón', 'Poner el queso', 'Tapar con el otro pan'];

/** Revisa el orden que eligió el alumno: cuántos pasos van bien desde el principio. */
export function pasosCorrectos(elegidos: string[], correcto: string[] = PASOS_SANDWICH): number {
  let n = 0;
  while (n < elegidos.length && elegidos[n] === correcto[n]) n++;
  return n;
}

/** Revuelve sin que quede en el orden correcto. Recibe un azar para poder probarlo. */
export function revolver<T>(lista: T[], azar: () => number = Math.random): T[] {
  if (lista.length < 2) return [...lista];
  for (;;) {
    const r = [...lista];
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    if (r.some((x, i) => x !== lista[i])) return r;
  }
}

/** Lo que imprimiría el programa de Python de la etapa 2. */
export function saludar(nombre: string, veces: number): string[] {
  const n = Math.max(0, Math.min(10, Math.floor(veces)));
  return Array.from({ length: n }, (_, i) => `Hola ${nombre}, vuelta ${i + 1}`);
}

/** Los caracteres especiales de HTML, escapados para mostrar el código tal cual. */
export const escaparHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
