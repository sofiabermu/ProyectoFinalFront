import { Component, ElementRef, afterNextRender, input, output, viewChild } from '@angular/core';
import { Mapa } from '../mapa/mapa';

/** Ventana emergente con el mapa de dónde vive una persona. */
@Component({
  selector: 'app-ventana-mapa',
  imports: [Mapa],
  templateUrl: './ventana-mapa.html',
  styleUrl: './ventana-mapa.css',
  host: { '(document:keydown.escape)': 'cerrar.emit()' },
})
export class VentanaMapa {
  nombre = input.required<string>();
  ciudad = input.required<string>();
  cerrar = output<void>();

  private botonCerrar = viewChild<ElementRef<HTMLButtonElement>>('botonCerrar');

  constructor() {
    afterNextRender(() => this.botonCerrar()?.nativeElement.focus());
  }
}
