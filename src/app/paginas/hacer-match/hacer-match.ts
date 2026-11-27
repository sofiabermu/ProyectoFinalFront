import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Datos } from '../../datos';
import { FotoSello } from '../../componentes/foto-sello/foto-sello';
import { SelloConexion } from '../../componentes/sello-conexion/sello-conexion';
import { Matasellos } from '../../componentes/matasellos/matasellos';
import { VentanaMapa } from '../../componentes/ventana-mapa/ventana-mapa';
import { VentanaConexion } from '../../componentes/ventana-conexion/ventana-conexion';

@Component({
  selector: 'app-hacer-match',
  imports: [RouterLink, FotoSello, SelloConexion, Matasellos, VentanaConexion, VentanaMapa],
  templateUrl: './hacer-match.html',
  styleUrl: './hacer-match.css',
})
export class HacerMatch {
  private datos = inject(Datos);
  protected lista = this.datos.pendientes;

  protected ventanaAbierta = signal(false);
  protected mapaAbierto = signal(false);
  protected nuevoMatch = signal<{ nombre: string; mutuo: boolean } | null>(null);

  protected actual = computed(() => this.lista()[0] ?? null);
  protected hayOmitidos = computed(() => this.datos.omitidos().length > 0);
  protected quedan = computed(() => this.lista().length);

  protected pasar() {
    const c = this.actual();
    this.nuevoMatch.set(null);
    if (c) this.datos.marcarVisto(c.id);
  }

  protected darCorazon() {
    const c = this.actual();
    if (!c) return;
    // Toda persona a la que le das corazón aparece en Matches para poder escribirle.
    // Si además ella ya te había dado corazón, es un match mutuo.
    this.datos.registrarMatch(c);
    this.nuevoMatch.set({ nombre: c.nombre, mutuo: c.leGustasTu });
    this.datos.marcarVisto(c.id);
  }

  protected reiniciar() {
    this.nuevoMatch.set(null);
    this.datos.volverAVer();
  }
}
