import { Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Ubicacion, UbicacionDetectada, mensajeDeUbicacion } from '../../ubicacion';
import { Mapa } from '../../componentes/mapa/mapa';
import { Datos } from '../../datos';
import { Cuenta } from '../../cuenta';
import { COOKIE_CORREO, Cookies } from '../../cookies';
import { GENEROS, Genero } from '../../modelos';
import { correoCompleto, entero, soloLetras, sugerirCorreo, textoMin, usuarioValido } from '../../validadores';
import { Matasellos } from '../../componentes/matasellos/matasellos';
import { SelloConexion } from '../../componentes/sello-conexion/sello-conexion';

function mismaClave(g: AbstractControl): ValidationErrors | null {
  const a = g.get('clave')?.value;
  const b = g.get('repetir')?.value;
  return a && b && a !== b ? { noCoincide: true } : null;
}

@Component({
  selector: 'app-inicio',
  imports: [ReactiveFormsModule, RouterLink, Matasellos, SelloConexion, Mapa],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private ubicacion = inject(Ubicacion);
  private datos = inject(Datos);
  private cuenta = inject(Cuenta);
  protected cookies = inject(Cookies);
  protected errorForm = signal('');
  protected generos = GENEROS;

  protected modo = signal<'registro' | 'ingreso'>('registro');
  protected cambiarModo(m: 'registro' | 'ingreso') {
    this.errorForm.set('');
    this.modo.set(m);
  }
  protected estadoCiudad = signal('');
  protected errorCiudad = signal(false);
  protected detectada = signal<UbicacionDetectada | null>(null);

  protected pasos = [
    { n: 1, titulo: 'Conecta con tus amigos', texto: 'Agrega a tus amigos por su usuario. Ellos son tu red de confianza.' },
    { n: 2, titulo: 'Conoce a sus amigos', texto: 'Solo te mostramos amigos de tus amigos, siempre con quién te presenta.' },
    { n: 3, titulo: 'Haz match y habla', texto: 'Si los dos se dan corazón, es un match y cualquiera puede escribir primero.' },
  ];

  protected registro = this.fb.nonNullable.group(
    {
      nombre: ['', [Validators.required, textoMin(3), soloLetras, Validators.maxLength(40)]],
      usuario: ['', [Validators.required, usuarioValido]],
      correo: ['', [Validators.required, correoCompleto]],
      edad: [null as number | null, [Validators.required, Validators.min(18), Validators.max(99), entero]],
      genero: ['' as Genero | '', [Validators.required]],
      ciudad: ['', [Validators.required, textoMin(2)]],
      clave: ['', [Validators.required, Validators.minLength(8)]],
      repetir: ['', [Validators.required]],
      acepto: [false, [Validators.requiredTrue]],
    },
    { validators: mismaClave },
  );

  protected ingreso = this.fb.nonNullable.group({
    correo: [this.cookies.leer(COOKIE_CORREO) ?? '', [Validators.required, correoCompleto]],
    clave: ['', [Validators.required]],
    recordar: [this.cookies.leer(COOKIE_CORREO) !== null],
  });

  protected async enviarRegistro() {
    if (this.registro.invalid) {
      this.registro.markAllAsTouched();
      return;
    }
    const v = this.registro.getRawValue();
    const r = await this.cuenta.registrar(v.correo, v.clave);
    if (r === 'existe') {
      this.errorForm.set('Ya hay una cuenta con ese correo. Inicia sesión.');
      return;
    }
    this.errorForm.set('');
    // Empezamos un perfil nuevo con lo que escribió en el registro.
    this.datos.actualizarPerfil({
      nombre: v.nombre.trim(),
      usuario: v.usuario.trim().replace(/^@/, ''),
      edad: Number(v.edad),
      ciudad: v.ciudad.trim(),
      genero: v.genero as Genero,
      bio: '',
      intereses: [],
      lat: this.detectada()?.lat ?? null,
      lng: this.detectada()?.lng ?? null,
    });
    this.datos.vistos.set([]);
    this.router.navigate(['/preferencias']);
  }

  // Al elegir el género, el tema de color cambia al instante (azul para hombres).
  protected elegirGenero(g: Genero) {
    this.datos.actualizarPerfil({ genero: g });
  }

  // Sugerencia de corrección cuando el dominio parece un error de tipeo (gmial.com → gmail.com).
  private correoEscrito = toSignal(this.registro.controls.correo.valueChanges, { initialValue: '' });
  protected sugerencia = computed(() => sugerirCorreo(this.correoEscrito()));

  protected aplicarSugerencia() {
    const s = this.sugerencia();
    if (s) this.registro.controls.correo.setValue(s);
  }

  protected async enviarIngreso() {
    if (this.ingreso.invalid) {
      this.ingreso.markAllAsTouched();
      return;
    }
    const v = this.ingreso.getRawValue();
    const r = await this.cuenta.iniciarSesion(v.correo, v.clave);
    if (r === 'no-existe') this.errorForm.set('No encontramos una cuenta con ese correo. Regístrate primero.');
    else if (r === 'clave') this.errorForm.set('La contraseña no es correcta.');
    else {
      this.errorForm.set('');
      // "Recordarme": guarda el correo en una cookie (solo si aceptó cookies); si no, la elimina.
      if (v.recordar) this.cookies.guardarPreferencia(COOKIE_CORREO, v.correo.trim());
      else this.cookies.eliminar(COOKIE_CORREO);
      this.router.navigate(['/hacer-match']);
    }
  }

  protected async detectar() {
    this.errorCiudad.set(false);
    this.estadoCiudad.set('Buscando tu ubicación…');
    try {
      const u = await this.ubicacion.detectar();
      this.registro.controls.ciudad.setValue(u.ciudad);
      this.detectada.set(u);
      this.estadoCiudad.set('Listo. Solo guardamos la ciudad y una zona aproximada.');
    } catch (e) {
      this.detectada.set(null);
      this.errorCiudad.set(true);
      this.estadoCiudad.set(mensajeDeUbicacion(e));
    }
  }

  /** Si la persona escribe otra ciudad, olvidamos la zona detectada. */
  protected olvidarDeteccion() {
    this.detectada.set(null);
  }
}
