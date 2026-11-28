import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Cuenta } from './cuenta';

/** Páginas privadas: hace falta haber iniciado sesión. */
export const soloConSesion: CanActivateFn = () => (inject(Cuenta).activa() ? true : inject(Router).createUrlTree(['/']));
