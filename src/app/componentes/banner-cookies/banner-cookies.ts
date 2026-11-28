import { Component, inject } from '@angular/core';
import { Cookies } from '../../cookies';

/** Banner para aceptar o rechazar las cookies de preferencias. */
@Component({
  selector: 'app-banner-cookies',
  templateUrl: './banner-cookies.html',
  styleUrl: './banner-cookies.css',
})
export class BannerCookies {
  protected cookies = inject(Cookies);
}
