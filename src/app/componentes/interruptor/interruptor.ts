import { Component, input, model } from '@angular/core';

/**
 * Interruptor de encendido/apagado.
 * model() es un input que el componente también puede cambiar:
 * el padre lo usa con [(checked)]="miSignal" y se mantienen sincronizados.
 */
@Component({
  selector: 'app-interruptor',
  templateUrl: './interruptor.html',
  styleUrl: './interruptor.css',
})
export class Interruptor {
  checked = model(false);
  etiqueta = input.required<string>();

  alternar() {
    this.checked.set(!this.checked());
  }
}
