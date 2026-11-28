import { Component, ElementRef, afterNextRender, input, output, viewChild } from '@angular/core';
import { Candidato } from '../../modelos';

/** Ventana emergente: muestra cómo llegaste hasta la persona (Tú → amigo → persona). */
@Component({
  selector: 'app-ventana-conexion',
  templateUrl: './ventana-conexion.html',
  styleUrl: './ventana-conexion.css',
  host: { '(document:keydown.escape)': 'cerrar.emit()' },
})
export class VentanaConexion {
  candidato = input.required<Candidato>();
  /** output(): el componente avisa al padre que se quiere cerrar. */
  cerrar = output<void>();

  private botonCerrar = viewChild<ElementRef<HTMLButtonElement>>('botonCerrar');

  constructor() {
    // Al abrir la ventana, el foco pasa al botón de cerrar (accesibilidad con teclado).
    afterNextRender(() => this.botonCerrar()?.nativeElement.focus());
  }
}
