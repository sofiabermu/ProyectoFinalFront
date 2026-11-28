import { Component, DestroyRef, ElementRef, afterNextRender, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { Ubicacion } from '../../ubicacion';

/**
 * Mapa de OpenStreetMap (Leaflet) con la ZONA aproximada donde vive o está una persona.
 * Dibuja un círculo, no un pin exacto. Si no recibe coordenadas, las busca por el nombre de la ciudad.
 */
@Component({
  selector: 'app-mapa',
  templateUrl: './mapa.html',
  styleUrl: './mapa.css',
})
export class Mapa {
  private ubicacion = inject(Ubicacion);
  private contenedor = viewChild.required<ElementRef<HTMLDivElement>>('contenedor');

  ciudad = input.required<string>();
  lat = input<number | null>(null);
  lng = input<number | null>(null);
  /** Radio del círculo en metros. */
  radio = input(4000);
  altura = input(260);

  protected estado = signal<'cargando' | 'listo' | 'sin-ubicacion'>('cargando');
  private mapa?: L.Map;
  private capa = L.layerGroup();
  private listo = signal(false);
  private peticion = 0;

  constructor() {
    afterNextRender(() => {
      this.mapa = L.map(this.contenedor().nativeElement, {
        scrollWheelZoom: false,
        // En el celular un dedo mueve la página, no el mapa (se acerca con los botones + / −).
        dragging: !L.Browser.mobile,
        attributionControl: true,
      });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      }).addTo(this.mapa);
      this.capa.addTo(this.mapa);
      this.mapa.setView([4.6, -74.1], 5);
      this.listo.set(true);
    });

    effect(() => {
      if (!this.listo()) return;
      const ciudad = this.ciudad();
      const lat = this.lat();
      const lng = this.lng();
      untracked(() => this.mostrar(ciudad, lat, lng));
    });

    inject(DestroyRef).onDestroy(() => this.mapa?.remove());
  }

  private async mostrar(ciudad: string, lat: number | null, lng: number | null) {
    const numero = ++this.peticion;
    this.estado.set('cargando');
    const punto = lat !== null && lng !== null ? { lat, lng } : await this.ubicacion.coordenadasDe(ciudad);
    if (numero !== this.peticion || !this.mapa) return; // llegó una petición más nueva

    this.capa.clearLayers();
    if (!punto) {
      this.estado.set('sin-ubicacion');
      return;
    }
    L.circle([punto.lat, punto.lng], { radius: this.radio(), color: '#8E2A22', weight: 2, fillColor: '#E8685F', fillOpacity: 0.3 }).addTo(this.capa);
    this.mapa.invalidateSize();
    this.mapa.setView([punto.lat, punto.lng], 11);
    this.estado.set('listo');
  }
}
