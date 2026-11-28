import { Injectable } from '@angular/core';

/** Punto aproximado en el mapa (coordenadas ya redondeadas). */
export interface Punto {
  lat: number;
  lng: number;
}

export interface UbicacionDetectada extends Punto {
  ciudad: string;
}

export type TipoErrorUbicacion = 'sin-geolocalizacion' | 'permiso-denegado' | 'no-disponible' | 'tiempo-agotado' | 'api' | 'sin-ciudad';

export class ErrorDeUbicacion extends Error {
  constructor(readonly tipo: TipoErrorUbicacion) {
    super(tipo);
  }
}

/** Mensaje claro para mostrar a la persona según el error. */
export const MENSAJES_UBICACION: Record<TipoErrorUbicacion, string> = {
  'sin-geolocalizacion': 'Tu navegador no permite obtener la ubicación. Escribe tu ciudad a mano.',
  'permiso-denegado': 'No diste permiso de ubicación. Puedes activarlo en el candado de la barra del navegador o escribir tu ciudad a mano.',
  'no-disponible': 'No pudimos saber dónde estás (sin señal de ubicación). Escribe tu ciudad a mano.',
  'tiempo-agotado': 'Tardamos demasiado en obtener tu ubicación. Inténtalo de nuevo o escribe tu ciudad.',
  api: 'No pudimos consultar el nombre de tu ciudad. Escríbela a mano.',
  'sin-ciudad': 'No encontramos el nombre de tu ciudad. Escríbela a mano.',
};

/** Ciudades conocidas (centro aproximado). Evita consultar la red para las más comunes. */
const CIUDADES: Record<string, Punto> = {
  manizales: { lat: 5.07, lng: -75.52 },
  pereira: { lat: 4.81, lng: -75.69 },
  armenia: { lat: 4.53, lng: -75.68 },
  bogota: { lat: 4.71, lng: -74.07 },
  medellin: { lat: 6.24, lng: -75.58 },
  cali: { lat: 3.45, lng: -76.53 },
  barranquilla: { lat: 10.96, lng: -74.78 },
  cartagena: { lat: 10.39, lng: -75.48 },
  bucaramanga: { lat: 7.12, lng: -73.12 },
  cucuta: { lat: 7.89, lng: -72.5 },
};

const quitarTildes = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
/** ≈5 km: suficiente para decir "por esta zona" sin revelar dónde vive exactamente. */
const aproximar = (n: number) => Math.round(n * 20) / 20;

/**
 * Geolocalización de la app (siempre aproximada):
 * 1. Pide permiso al navegador con navigator.geolocation.
 * 2. Consulta el nombre de la ciudad (geocodificación inversa) con coordenadas redondeadas.
 * 3. Devuelve ciudad + punto aproximado para mostrar en el mapa de OpenStreetMap.
 * Nunca se guardan las coordenadas exactas.
 */
@Injectable({ providedIn: 'root' })
export class Ubicacion {
  private cache = new Map<string, Promise<Punto | null>>();

  async detectar(): Promise<UbicacionDetectada> {
    const posicion = await this.pedirPosicion();
    const { latitude, longitude } = posicion.coords;

    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude.toFixed(2)}&longitude=${longitude.toFixed(2)}&localityLanguage=es`;
    let datos: { city?: string; locality?: string; principalSubdivision?: string };
    try {
      const respuesta = await fetch(url);
      if (!respuesta.ok) throw new ErrorDeUbicacion('api');
      datos = await respuesta.json();
    } catch (e) {
      throw e instanceof ErrorDeUbicacion ? e : new ErrorDeUbicacion('api');
    }

    const ciudad = datos.city || datos.locality;
    if (!ciudad) throw new ErrorDeUbicacion('sin-ciudad');
    return {
      ciudad: datos.principalSubdivision ? `${ciudad}, ${datos.principalSubdivision}` : ciudad,
      lat: aproximar(latitude),
      lng: aproximar(longitude),
    };
  }

  /** Centro aproximado de una ciudad escrita a mano: primero la lista local y luego OpenStreetMap (Nominatim). */
  coordenadasDe(ciudad: string): Promise<Punto | null> {
    const clave = quitarTildes(ciudad.split(',')[0]);
    if (!clave) return Promise.resolve(null);
    let promesa = this.cache.get(clave);
    if (!promesa) {
      promesa = CIUDADES[clave] ? Promise.resolve(CIUDADES[clave]) : this.buscarEnNominatim(ciudad);
      this.cache.set(clave, promesa);
    }
    return promesa;
  }

  private pedirPosicion(): Promise<GeolocationPosition> {
    return new Promise((resolver, rechazar) => {
      if (!('geolocation' in navigator)) {
        rechazar(new ErrorDeUbicacion('sin-geolocalizacion'));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolver, (e) => {
        const tipo: TipoErrorUbicacion = e.code === e.PERMISSION_DENIED ? 'permiso-denegado' : e.code === e.TIMEOUT ? 'tiempo-agotado' : 'no-disponible';
        rechazar(new ErrorDeUbicacion(tipo));
      }, { timeout: 10000, maximumAge: 600000 });
    });
  }

  private async buscarEnNominatim(ciudad: string): Promise<Punto | null> {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(ciudad)}`);
      if (!r.ok) return null;
      const lista: { lat: string; lon: string }[] = await r.json();
      return lista.length ? { lat: aproximar(Number(lista[0].lat)), lng: aproximar(Number(lista[0].lon)) } : null;
    } catch {
      return null;
    }
  }
}

/** Convierte cualquier error en un mensaje para la persona. */
export function mensajeDeUbicacion(e: unknown): string {
  return e instanceof ErrorDeUbicacion ? MENSAJES_UBICACION[e.tipo] : MENSAJES_UBICACION.api;
}
