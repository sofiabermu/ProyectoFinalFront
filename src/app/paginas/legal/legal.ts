import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Términos de uso y política de privacidad. Qué texto se ve lo decide la "data" de la ruta. */
@Component({
  selector: 'app-legal',
  imports: [RouterLink],
  templateUrl: './legal.html',
  styleUrl: './legal.css',
})
export class Legal {
  tipo = input<'terminos' | 'privacidad'>('terminos');
}
