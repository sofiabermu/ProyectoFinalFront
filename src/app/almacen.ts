// Pequeñas funciones para guardar en localStorage (así no se pierde nada al recargar).
const PREFIJO = 'amigos.v2.';
let bloqueado = false;

export function leer<T>(clave: string, inicial: T): T {
  try {
    const v = localStorage.getItem(PREFIJO + clave);
    return v === null ? inicial : (JSON.parse(v) as T);
  } catch {
    return inicial;
  }
}

export function escribir(clave: string, valor: unknown) {
  if (bloqueado) return;
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
  } catch {
    /* almacenamiento lleno o bloqueado: la app sigue funcionando sin guardar */
  }
}

/** Borra todo lo de la app y evita que se vuelva a escribir (se usa al eliminar la cuenta). */
export function borrarTodo() {
  bloqueado = true;
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('amigos.'))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* nada */
  }
}
