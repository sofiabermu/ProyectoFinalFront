import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Datos } from '../../datos';

@Component({
  selector: 'app-menu',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
  host: { '(document:keydown.escape)': 'cerrar()' },
})
export class Menu {
  // Pedimos el servicio con inject(), igual que FormBuilder en el taller.
  protected datos = inject(Datos);
  /** En el celular el menú se despliega con el botón de hamburguesa. */
  protected abierto = signal(false);

  protected alternar() {
    this.abierto.update((a) => !a);
  }

  protected cerrar() {
    this.abierto.set(false);
  }
}
