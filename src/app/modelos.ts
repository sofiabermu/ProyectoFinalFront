// Formas de los datos que usa la app (equivalente a "Producto" en Mi Tienda).

export type Genero = 'mujer' | 'hombre' | 'otro';
export type InteresadoEn = 'mujeres' | 'hombres' | 'ambos';

export const GENEROS: { valor: Genero; texto: string }[] = [
  { valor: 'mujer', texto: 'Mujer' },
  { valor: 'hombre', texto: 'Hombre' },
  { valor: 'otro', texto: 'Otro / no binario' },
];
export const INTERES: { valor: InteresadoEn; texto: string }[] = [
  { valor: 'mujeres', texto: 'Mujeres' },
  { valor: 'hombres', texto: 'Hombres' },
  { valor: 'ambos', texto: 'Ambos' },
];

export interface Perfil {
  nombre: string;
  genero: Genero;
  interesadoEn: InteresadoEn;
  /** Zona aproximada detectada con la geolocalización (opcional). */
  lat?: number | null;
  lng?: number | null;

  usuario: string;
  edad: number;
  ciudad: string;
  bio: string;
  intereses: string[];
}

/** Una foto del banco de fotos de la persona (imagen reducida, guardada como data URL). */
export interface FotoBanco {
  id: string;
  src: string;
}

/** Un amigo ya agregado por su usuario. Con ellos NO se hace match. */
export interface Amigo {
  id: string;
  nombre: string;
  usuario: string;
  ciudad: string;
  bio: string;
  gustos: string;
  desde: string;
}

/** Una persona que te aparece en "Hacer Match": amiga de tus amigos. */
export interface Candidato {
  id: string;
  nombre: string;
  genero: Genero;
  edad: number;
  ciudad: string;
  bio: string;
  gustos: string[];
  presentaPor: string;
  amigosEnComun: string[];
  nota: string;
  /** Simula que la otra persona también te dio corazón. */
  leGustasTu: boolean;
  /** Foto de ejemplo (persona ficticia). Si no carga, se muestra la silueta. */
  foto?: string;
}

export interface Match {
  id: string;
  nombre: string;
  ciudad: string;
  fecha: string;
  presentaPor: string;
  foto?: string;
}

export interface Mensaje {
  de: 'yo' | 'otro';
  texto: string;
  hora: string;
}

export interface Conversacion {
  id: string;
  nombre: string;
  tipo: 'Match' | 'Amigo/a';
  subtitulo: string;
  notaInicio: string;
  sinLeer: boolean;
  mensajes: Mensaje[];
}
