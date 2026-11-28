import { Component, ElementRef, afterNextRender, input, output, viewChild } from '@angular/core';
import { Candidato } from '../../modelos';
import { FotoSello } from '../foto-sello/foto-sello';

/** Ventana con el perfil de una persona que te dio «me gusta»: puedes responder con corazón o X. */
@Component({
  selector: 'app-ventana-perfil',
  imports: [FotoSello],
  templateUrl: './ventana-perfil.html',
  styleUrl: './ventana-perfil.css',
  host: { '(document:keydown.escape)': 'cerrar.emit()' },
})
export class VentanaPerfil {
  candidato = input.required<Candidato>();
  cerrar = output<void>();
  meGusta = output<void>();
  pasar = output<void>();

  private botonCerrar = viewChild<ElementRef<HTMLButtonElement>>('botonCerrar');

  constructor() {
    afterNextRender(() => this.botonCerrar()?.nativeElement.focus());
  }
}
