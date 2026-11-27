import { Component, computed, input } from '@angular/core';

let contador = 0;

/** Matasellos rectangular desgastado: sirve para la ciudad ("• MANIZALES •"). */
@Component({
  selector: 'app-matasellos',
  templateUrl: './matasellos.html',
  styleUrl: './matasellos.css',
})
export class Matasellos {
  ciudad = input.required<string>();
  detalle = input('');
  ancho = input(230);
  rotacion = input(-3);

  protected readonly uid = `marca${contador++}`;

  // Reduce la letra si el nombre de la ciudad es largo, para que quepa en el sello.
  protected tamanoLetra = computed(() => {
    const letras = this.ciudad().length + 4;
    return Math.min(21, Math.floor((200 - letras * 2) / (letras * 0.68)));
  });
}
