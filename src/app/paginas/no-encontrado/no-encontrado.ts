import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Matasellos } from '../../componentes/matasellos/matasellos';

/** Página 404: se muestra cuando la dirección no existe. */
@Component({
  selector: 'app-no-encontrado',
  imports: [RouterLink, Matasellos],
  templateUrl: './no-encontrado.html',
  styleUrl: './no-encontrado.css',
})
export class NoEncontrado {}
