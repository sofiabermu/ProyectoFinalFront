import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Cuenta solo los caracteres que no son espacios al inicio o al final. "   " no cuenta. */
export function textoMin(min: number): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const v = String(c.value ?? '').trim();
    return v.length >= min ? null : { textoMin: { min } };
  };
}

/** Solo letras (con tildes y ñ), separadas por un espacio, guion o apóstrofe: "María José", "O'Brien". */
export const soloLetras: ValidatorFn = (c) => {
  const v = String(c.value ?? '').trim();
  if (!v) return null;
  return /^\p{L}+(?:[ '’-]\p{L}+)*$/u.test(v) ? null : { soloLetras: true };
};

/**
 * Correo con formato real: texto@dominio.extensión.
 * No permite espacios, puntos seguidos, guiones al borde ni extensiones de una letra.
 * (Solo revisa el formato: sin enviar un correo no se puede saber si la bandeja existe.)
 */
const FORMATO_CORREO = /^[A-Za-z0-9](?:[A-Za-z0-9._%+-]{0,62}[A-Za-z0-9])?@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
export const correoCompleto: ValidatorFn = (c) => {
  const v = String(c.value ?? '').trim();
  if (!v) return null;
  return FORMATO_CORREO.test(v) && !v.includes('..') ? null : { correo: true };
};

const DOMINIOS_COMUNES = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'icloud.com', 'live.com', 'hotmail.es', 'outlook.es', 'yahoo.es'];

function distancia(a: string, b: string): number {
  const fila = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let anterior = fila[0];
    fila[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = fila[j];
      fila[j] = Math.min(fila[j] + 1, fila[j - 1] + 1, anterior + (a[i - 1] === b[j - 1] ? 0 : 1));
      anterior = temp;
    }
  }
  return fila[b.length];
}

/** Si el dominio parece un error de tipeo de uno conocido (gmial.com), devuelve el correo corregido. */
export function sugerirCorreo(correo: string): string | null {
  const [usuario, dominio] = correo.trim().toLowerCase().split('@');
  if (!usuario || !dominio || DOMINIOS_COMUNES.includes(dominio)) return null;
  const cercano = DOMINIOS_COMUNES.find((d) => distancia(dominio, d) <= 2);
  return cercano ? `${usuario}@${cercano}` : null;
}

/** Solo números enteros (18.5 no pasa). */
export const entero: ValidatorFn = (c) => {
  if (c.value === null || c.value === '') return null;
  return Number.isInteger(Number(c.value)) ? null : { entero: true };
};

/** Usuario: se quita la @ antes de contar. Empieza por una letra; 3 a 30 letras, números, punto o guion bajo. */
export const usuarioValido: ValidatorFn = (c) => {
  const v = String(c.value ?? '').trim().replace(/^@/, '');
  if (!v) return null;
  if (v.length < 3) return { usuarioCorto: true };
  if (!/^[a-zA-Z]/.test(v)) return { usuarioInicio: true };
  if (v.length > 30 || !/^[a-zA-Z0-9._]+$/.test(v)) return { usuarioInvalido: true };
  return null;
};
