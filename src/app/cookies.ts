import { Injectable, signal } from '@angular/core';

export type Consentimiento = 'aceptado' | 'rechazado';

/** Nombres de las cookies que usa la app. */
export const COOKIE_CONSENTIMIENTO = 'consentimiento';
export const COOKIE_CORREO = 'recordar_correo';

/**
 * Guardar, leer y eliminar cookies.
 * El consentimiento es la única cookie "necesaria"; las demás (preferencias)
 * solo se guardan si la persona aceptó el banner.
 */
@Injectable({ providedIn: 'root' })
export class Cookies {
  readonly consentimiento = signal<Consentimiento | null>(this.leerConsentimiento());
  /** Lista de cookies de la app, para mostrarlas en Mi perfil. */
  readonly lista = signal<{ nombre: string; valor: string }[]>(this.todas());

  guardar(nombre: string, valor: string, dias = 365) {
    const vence = new Date(Date.now() + dias * 24 * 3600 * 1000).toUTCString();
    const seguro = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${encodeURIComponent(nombre)}=${encodeURIComponent(valor)}; expires=${vence}; path=/; SameSite=Lax${seguro}`;
    this.lista.set(this.todas());
  }

  leer(nombre: string): string | null {
    const prefijo = `${encodeURIComponent(nombre)}=`;
    const par = document.cookie.split('; ').find((c) => c.startsWith(prefijo));
    return par ? decodeURIComponent(par.slice(prefijo.length)) : null;
  }

  eliminar(nombre: string) {
    const seguro = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${encodeURIComponent(nombre)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax${seguro}`;
    this.lista.set(this.todas());
  }

  /** Guarda una preferencia solo si hay consentimiento. Devuelve si se guardó. */
  guardarPreferencia(nombre: string, valor: string): boolean {
    if (this.consentimiento() !== 'aceptado') return false;
    this.guardar(nombre, valor);
    return true;
  }

  aceptar() {
    this.guardar(COOKIE_CONSENTIMIENTO, 'aceptado');
    this.consentimiento.set('aceptado');
  }

  rechazar() {
    // Al rechazar se borran las cookies de preferencias que hubiera.
    this.eliminar(COOKIE_CORREO);
    this.guardar(COOKIE_CONSENTIMIENTO, 'rechazado');
    this.consentimiento.set('rechazado');
  }

  /** Vuelve a mostrar el banner y borra todas las cookies de la app. */
  borrarTodas() {
    this.eliminar(COOKIE_CORREO);
    this.eliminar(COOKIE_CONSENTIMIENTO);
    this.consentimiento.set(null);
  }

  private leerConsentimiento(): Consentimiento | null {
    const v = this.leer(COOKIE_CONSENTIMIENTO);
    return v === 'aceptado' || v === 'rechazado' ? v : null;
  }

  private todas(): { nombre: string; valor: string }[] {
    return [COOKIE_CONSENTIMIENTO, COOKIE_CORREO]
      .map((nombre) => ({ nombre, valor: this.leer(nombre) }))
      .filter((c): c is { nombre: string; valor: string } => c.valor !== null);
  }
}
