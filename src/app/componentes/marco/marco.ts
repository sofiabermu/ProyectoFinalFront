import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Menu } from '../menu/menu';
import { Pie } from '../pie/pie';

/** Marco de postal compartido: franja, menú, página (router-outlet) y pie. */
@Component({
  selector: 'app-marco',
  imports: [RouterOutlet, Menu, Pie],
  templateUrl: './marco.html',
  styleUrl: './marco.css',
})
export class Marco {}
