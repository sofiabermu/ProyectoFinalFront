import { Component, computed, input, signal } from '@angular/core';

/** Foto de perfil con marco de sello postal. Sin foto (o si no carga) muestra una silueta. */
@Component({
  selector: 'app-foto-sello',
  templateUrl: './foto-sello.html',
  styleUrl: './foto-sello.css',
})
export class FotoSello {
  /** Texto alternativo para lectores de pantalla. */
  etiqueta = input('Espacio para la foto del perfil');
  tamano = input<'normal' | 'chico'>('normal');
  /** Imagen de la persona (URL o data URL). Si no hay, se muestra la silueta. */
  src = input<string | null | undefined>(null);

  /** Última imagen que no se pudo cargar (sin internet, enlace roto…). */
  private fallida = signal<string | null>(null);
  protected imagen = computed(() => {
    const s = this.src();
    return s && s !== this.fallida() ? s : null;
  });
  protected alFallar() {
    this.fallida.set(this.src() ?? null);
  }
}
