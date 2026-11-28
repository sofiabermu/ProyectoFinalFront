import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Datos } from '../../datos';
import { Candidato } from '../../modelos';
import { FotoSello } from '../../componentes/foto-sello/foto-sello';
import { VentanaPerfil } from '../../componentes/ventana-perfil/ventana-perfil';

@Component({
  selector: 'app-matches',
  imports: [RouterLink, FotoSello, VentanaPerfil],
  templateUrl: './matches.html',
  styleUrl: './matches.css',
})
export class Matches {
  protected datos = inject(Datos);
  /** Para no llenar la página, se muestran 4 avisos a la vez. */
  protected visibles = computed(() => this.datos.leDieronMeGusta().slice(0, 4));
  protected perfilAbierto = signal<Candidato | null>(null);
  protected aviso = signal('');

  protected meGusta(c: Candidato) {
    this.datos.darMeGusta(c);
    this.perfilAbierto.set(null);
    this.aviso.set(`¡Es un match con ${c.nombre}! Ya puedes escribirle.`);
  }

  protected pasar(c: Candidato) {
    this.datos.marcarVisto(c.id);
    this.perfilAbierto.set(null);
    this.aviso.set('');
  }
}
