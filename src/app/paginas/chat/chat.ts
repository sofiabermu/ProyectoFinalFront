import { Component, computed, effect, inject, untracked, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Datos } from '../../datos';

@Component({
  selector: 'app-chat',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class Chat {
  protected datos = inject(Datos);
  private fb = inject(FormBuilder);

  // Llega desde la ruta /chat/:id gracias a withComponentInputBinding().
  id = input<string>();

  protected form = this.fb.nonNullable.group({
    texto: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(500)]],
  });

  protected actual = computed(() => {
    const lista = this.datos.conversaciones();
    return lista.find((c) => c.id === this.id()) ?? lista[0] ?? null;
  });

  // Mensajes en orden inverso: con column-reverse el scroll queda abajo siempre.
  protected mensajes = computed(() => [...(this.actual()?.mensajes ?? [])].reverse());

  constructor() {
    effect(() => {
      const id = this.id();
      // untracked: asegurarChat lee y escribe 'conversaciones'; sin esto el effect se vuelve a ejecutar sin fin y congela la página.
      if (id) untracked(() => this.datos.asegurarChat(id));
    });
  }

  protected enviar() {
    const c = this.actual();
    if (!c || this.form.invalid) return;
    this.datos.enviarMensaje(c.id, this.form.controls.texto.value.trim());
    this.form.reset();
  }
}
