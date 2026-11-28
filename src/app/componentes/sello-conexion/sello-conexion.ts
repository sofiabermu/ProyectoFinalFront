import { Component, input } from '@angular/core';

let contador = 0;

/** Sello de tinta con el nombre del amigo que presenta a la persona. */
@Component({
  selector: 'app-sello-conexion',
  templateUrl: './sello-conexion.html',
  styleUrl: './sello-conexion.css',
})
export class SelloConexion {
  /** Nombre del amigo que hace la presentación. */
  nombre = input.required<string>();
  tamano = input(176);
  rotacion = input(-8);

  // Id único para que varios sellos en la misma página no se pisen los filtros.
  protected readonly uid = `sello${contador++}`;
}
