import { Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Datos } from '../../datos';
import { Mapa } from '../../componentes/mapa/mapa';
import { usuarioValido } from '../../validadores';

export function usuarioNuevo(datos: Datos): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    control.value && datos.yaEsAmigo(control.value) ? { yaExiste: true } : null;
}

@Component({
  selector: 'app-conexiones',
  imports: [ReactiveFormsModule, RouterLink, Mapa],
  templateUrl: './conexiones.html',
  styleUrl: './conexiones.css',
})
export class Conexiones {
  protected datos = inject(Datos);
  private fb = inject(FormBuilder);

  protected buscar = this.fb.nonNullable.control('');
  protected agregar = this.fb.nonNullable.group({
    usuario: ['', [Validators.required, usuarioValido, usuarioNuevo(this.datos)]],
  });

  private texto = toSignal(this.buscar.valueChanges, { initialValue: '' });
  protected seleccionadoId = signal<string | null>(null);
  protected mensaje = signal('');

  protected filtrados = computed(() => {
    const t = this.texto().trim().toLowerCase();
    return this.datos.amigos().filter((a) => !t || a.nombre.toLowerCase().includes(t) || a.usuario.toLowerCase().includes(t));
  });

  protected seleccionado = computed(() => this.datos.amigos().find((a) => a.id === this.seleccionadoId()) ?? null);

  protected enviar() {
    if (this.agregar.invalid) {
      this.agregar.markAllAsTouched();
      return;
    }
    this.mensaje.set(this.datos.enviarSolicitud(this.agregar.controls.usuario.value));
    this.agregar.reset();
  }

  /** En el celular el detalle queda debajo de la lista: al tocar un amigo bajamos hasta él. */
  protected elegir(id: string) {
    this.seleccionadoId.set(id);
    setTimeout(() => document.getElementById('detalle')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  protected quitar(id: string) {
    this.datos.quitarAmigo(id);
    this.seleccionadoId.set(null);
  }
}
