import { Injectable, computed, effect, signal } from '@angular/core';
import { borrarTodo, escribir, leer } from './almacen';
import { sha256 } from './sha256';

interface DatosCuenta {
  correo: string;
  sal: string;
  hash: string;
}

const aHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
const deHex = (h: string) => new Uint8Array((h.match(/../g) ?? []).map((x) => parseInt(x, 16)));

async function derivar(clave: string, sal: Uint8Array): Promise<string> {
  const texto = new TextEncoder().encode(clave);
  if (globalThis.crypto?.subtle) {
    const material = await crypto.subtle.importKey('raw', texto, 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: sal as BufferSource, iterations: 100_000, hash: 'SHA-256' }, material, 256);
    return aHex(new Uint8Array(bits));
  }
  // Sin crypto.subtle (p. ej. http://192.168.x.x desde el celular): SHA-256 repetido con sal.
  const unir = (a: Uint8Array, b: Uint8Array) => Uint8Array.from([...a, ...b]);
  let h = sha256(unir(sal, texto));
  for (let i = 0; i < 20_000; i++) h = sha256(unir(h, sal));
  return aHex(h);
}

/**
 * Cuenta y sesión de la persona.
 * IMPORTANTE: esto vive en el navegador (localStorage) y sirve para la demo.
 * La contraseña se guarda con hash y sal, pero en una app real la autenticación
 * debe hacerse en un servidor.
 */
@Injectable({ providedIn: 'root' })
export class Cuenta {
  readonly datos = signal<DatosCuenta | null>(leer<DatosCuenta | null>('cuenta', null));
  readonly sesion = signal<boolean>(leer('sesion', false));

  readonly correo = computed(() => this.datos()?.correo ?? '');
  /** Hay una cuenta y la sesión está iniciada. */
  readonly activa = computed(() => this.sesion() && !!this.datos());

  constructor() {
    effect(() => escribir('cuenta', this.datos()));
    effect(() => escribir('sesion', this.sesion()));
  }

  private limpio(correo: string) {
    return correo.trim().toLowerCase();
  }

  async registrar(correo: string, clave: string): Promise<'ok' | 'existe'> {
    const c = this.limpio(correo);
    if (this.datos()?.correo === c) return 'existe';
    const sal = crypto.getRandomValues(new Uint8Array(16));
    this.datos.set({ correo: c, sal: aHex(sal), hash: await derivar(clave, sal) });
    this.sesion.set(true);
    return 'ok';
  }

  async iniciarSesion(correo: string, clave: string): Promise<'ok' | 'no-existe' | 'clave'> {
    const d = this.datos();
    if (!d || d.correo !== this.limpio(correo)) return 'no-existe';
    if ((await derivar(clave, deHex(d.sal))) !== d.hash) return 'clave';
    this.sesion.set(true);
    return 'ok';
  }

  async comprobarClave(clave: string): Promise<boolean> {
    const d = this.datos();
    return !!d && (await derivar(clave, deHex(d.sal))) === d.hash;
  }

  async cambiarClave(actual: string, nueva: string): Promise<'ok' | 'actual-incorrecta'> {
    const d = this.datos();
    if (!d || !(await this.comprobarClave(actual))) return 'actual-incorrecta';
    const sal = crypto.getRandomValues(new Uint8Array(16));
    this.datos.set({ ...d, sal: aHex(sal), hash: await derivar(nueva, sal) });
    return 'ok';
  }

  cerrarSesion() {
    this.sesion.set(false);
  }

  /** Borra todo lo guardado y recarga la app desde cero. */
  eliminar() {
    borrarTodo();
    window.location.assign('/');
  }
}
