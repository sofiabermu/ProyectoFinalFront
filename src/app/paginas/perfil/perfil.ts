import { Component, inject, signal } from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Cuenta } from '../../cuenta';
import { Datos } from '../../datos';
import { Ubicacion, UbicacionDetectada, mensajeDeUbicacion } from '../../ubicacion';
import { Cookies } from '../../cookies';
import { Mapa } from '../../componentes/mapa/mapa';
import { GENEROS, Genero, INTERES, InteresadoEn } from '../../modelos';
import { entero, soloLetras, textoMin } from '../../validadores';
import { FotoSello } from '../../componentes/foto-sello/foto-sello';
import { MisFotos } from '../../componentes/mis-fotos/mis-fotos';
import { Interruptor } from '../../componentes/interruptor/interruptor';

function clavesIguales(g: AbstractControl): ValidationErrors | null {
  const a = g.get('nueva')?.value;
  const b = g.get('repetir')?.value;
  return a && b && a !== b ? { noCoincide: true } : null;
}

@Component({
  selector: 'app-perfil',
  imports: [ReactiveFormsModule, FotoSello, Interruptor, Mapa, MisFotos, CdkDropList, CdkDrag],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil {
  protected datos = inject(Datos);
  protected cuenta = inject(Cuenta);
  protected cookies = inject(Cookies);
  private fb = inject(FormBuilder);
  private ubicacion = inject(Ubicacion);
  private router = inject(Router);

  protected generos = GENEROS;
  protected interes = INTERES;
  protected editando = signal(false);
  protected intereses = signal<string[]>([]);
  protected nuevoInteres = this.fb.nonNullable.control('', [Validators.maxLength(20)]);
  protected estadoCiudad = signal('');
  protected errorCiudad = signal(false);
  protected detectada = signal<UbicacionDetectada | null>(null);
  protected guardado = signal(false);

  protected form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, textoMin(3), soloLetras, Validators.maxLength(40)]],
    edad: [18, [Validators.required, Validators.min(18), Validators.max(99), entero]],
    ciudad: ['', [Validators.required, textoMin(2)]],
    bio: ['', [Validators.maxLength(160)]],
    genero: ['mujer' as Genero, [Validators.required]],
    interesadoEn: ['mujeres' as InteresadoEn, [Validators.required]],
  });

  protected editar() {
    const p = this.datos.perfil();
    this.form.reset({ nombre: p.nombre, edad: p.edad, ciudad: p.ciudad, bio: p.bio, genero: p.genero, interesadoEn: p.interesadoEn });
    this.intereses.set([...p.intereses]);
    this.guardado.set(false);
    this.estadoCiudad.set('');
    this.detectada.set(null);
    this.editando.set(true);
  }

  protected cancelar() {
    this.editando.set(false);
  }

  protected guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const ciudad = v.ciudad.trim();
    const actual = this.datos.perfil();
    // Zona aproximada: la recién detectada, la que ya tenía (si la ciudad no cambió) o ninguna.
    const d = this.detectada();
    const punto = d && d.ciudad === ciudad ? { lat: d.lat, lng: d.lng } : ciudad === actual.ciudad ? { lat: actual.lat ?? null, lng: actual.lng ?? null } : { lat: null, lng: null };
    this.datos.actualizarPerfil({ ...v, nombre: v.nombre.trim(), ciudad, intereses: this.intereses(), ...punto });
    this.editando.set(false);
    this.guardado.set(true);
  }

  protected agregarInteres() {
    const t = this.nuevoInteres.value.trim();
    if (!t || this.nuevoInteres.invalid || this.intereses().includes(t) || this.intereses().length >= 8) return;
    this.intereses.update((l) => [...l, t]);
    this.nuevoInteres.reset();
  }

  /** Drag and drop: al soltar un interés en otro lugar, se reordena la lista. */
  protected reordenar(e: CdkDragDrop<string[]>) {
    this.intereses.update((lista) => {
      const copia = [...lista];
      moveItemInArray(copia, e.previousIndex, e.currentIndex);
      return copia;
    });
  }

  protected quitarInteres(i: string) {
    this.intereses.update((l) => l.filter((x) => x !== i));
  }

  protected async detectar() {
    this.errorCiudad.set(false);
    this.estadoCiudad.set('Buscando tu ubicación…');
    try {
      const u = await this.ubicacion.detectar();
      this.form.controls.ciudad.setValue(u.ciudad);
      this.detectada.set(u);
      this.estadoCiudad.set('Ciudad detectada. Solo guardamos la ciudad y una zona aproximada.');
    } catch (e) {
      this.detectada.set(null);
      this.errorCiudad.set(true);
      this.estadoCiudad.set(mensajeDeUbicacion(e));
    }
  }

  protected olvidarDeteccion() {
    this.detectada.set(null);
  }

  // ---------- Cuenta ----------
  protected panel = signal<'ninguno' | 'clave' | 'eliminar'>('ninguno');
  protected mensajeCuenta = signal('');
  protected errorCuenta = signal('');

  protected formClave = this.fb.nonNullable.group(
    {
      actual: ['', [Validators.required]],
      nueva: ['', [Validators.required, Validators.minLength(8)]],
      repetir: ['', [Validators.required]],
    },
    { validators: clavesIguales },
  );
  protected claveEliminar = this.fb.nonNullable.control('', [Validators.required]);

  protected abrirPanel(p: 'clave' | 'eliminar') {
    this.panel.set(this.panel() === p ? 'ninguno' : p);
    this.mensajeCuenta.set('');
    this.errorCuenta.set('');
    this.formClave.reset();
    this.claveEliminar.reset();
  }

  protected cerrarSesion() {
    this.cuenta.cerrarSesion();
    this.router.navigate(['/']);
  }

  protected async cambiarClave() {
    if (this.formClave.invalid) {
      this.formClave.markAllAsTouched();
      return;
    }
    const { actual, nueva } = this.formClave.getRawValue();
    if (actual === nueva) {
      this.errorCuenta.set('La nueva contraseña debe ser distinta a la actual.');
      return;
    }
    const r = await this.cuenta.cambiarClave(actual, nueva);
    if (r === 'actual-incorrecta') {
      this.errorCuenta.set('La contraseña actual no es correcta.');
      return;
    }
    this.errorCuenta.set('');
    this.panel.set('ninguno');
    this.mensajeCuenta.set('Contraseña cambiada.');
    this.formClave.reset();
  }

  protected async eliminarCuenta() {
    if (this.claveEliminar.invalid) {
      this.claveEliminar.markAsTouched();
      return;
    }
    if (!(await this.cuenta.comprobarClave(this.claveEliminar.value))) {
      this.errorCuenta.set('La contraseña no es correcta.');
      return;
    }
    this.cuenta.eliminar();
  }
}
