import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Datos } from '../../datos';
import { INTERES, InteresadoEn } from '../../modelos';

/** Filtro que aparece justo después del registro: ¿mujeres u hombres? */
@Component({
  selector: 'app-preferencias',
  imports: [ReactiveFormsModule],
  templateUrl: './preferencias.html',
  styleUrl: './preferencias.css',
})
export class Preferencias {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private datos = inject(Datos);

  protected interes = INTERES;

  // Empieza vacío para que la persona tenga que elegir.
  protected form = this.fb.nonNullable.group({
    interesadoEn: ['' as InteresadoEn | '', [Validators.required]],
  });

  protected continuar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.datos.actualizarPerfil({ interesadoEn: this.form.getRawValue().interesadoEn as InteresadoEn });
    this.router.navigate(['/hacer-match']);
  }
}
