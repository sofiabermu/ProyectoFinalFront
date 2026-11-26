import { Component, DOCUMENT, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Datos } from './datos';
import { BannerCookies } from './componentes/banner-cookies/banner-cookies';

@Component({
  imports: [RouterOutlet, BannerCookies],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private datos = inject(Datos);
  private documento = inject(DOCUMENT);

  constructor() {
    // Cada vez que cambia el tema (rosa o azul) se lo ponemos a <html>; el CSS cambia los colores.
    effect(() => this.documento.documentElement.setAttribute('data-tema', this.datos.tema()));
  }
}
