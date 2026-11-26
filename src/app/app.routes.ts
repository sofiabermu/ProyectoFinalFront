import { Routes } from '@angular/router';
import { soloConSesion } from './guardias';

// Todas las páginas se cargan "perezosamente" (lazy loading): el navegador descarga
// cada una solo cuando la persona entra a esa ruta.
export const routes: Routes = [
  // La portada tiene su propio encabezado.
  { path: '', pathMatch: 'full', loadComponent: () => import('./paginas/inicio/inicio').then((m) => m.Inicio), title: 'Amigos de amigos' },
  {
    path: 'preferencias',
    loadComponent: () => import('./paginas/preferencias/preferencias').then((m) => m.Preferencias),
    canActivate: [soloConSesion],
    title: 'Tus preferencias · Amigos de amigos',
  },

  // Las demás páginas comparten el marco de postal con el menú (ruta "padre" con hijas).
  {
    path: '',
    loadComponent: () => import('./componentes/marco/marco').then((m) => m.Marco),
    canActivate: [soloConSesion],
    children: [
      { path: 'hacer-match', loadComponent: () => import('./paginas/hacer-match/hacer-match').then((m) => m.HacerMatch), title: 'Hacer Match · Amigos de amigos' },
      { path: 'conexiones', loadComponent: () => import('./paginas/conexiones/conexiones').then((m) => m.Conexiones), title: 'Conexiones · Amigos de amigos' },
      { path: 'matches', loadComponent: () => import('./paginas/matches/matches').then((m) => m.Matches), title: 'Matches · Amigos de amigos' },
      { path: 'chat', loadComponent: () => import('./paginas/chat/chat').then((m) => m.Chat), title: 'Chat · Amigos de amigos' },
      { path: 'chat/:id', loadComponent: () => import('./paginas/chat/chat').then((m) => m.Chat), title: 'Chat · Amigos de amigos' },
      { path: 'perfil', loadComponent: () => import('./paginas/perfil/perfil').then((m) => m.Perfil), title: 'Mi perfil · Amigos de amigos' },
    ],
  },

  // Textos legales (públicos): el tipo llega por la "data" de la ruta y se lee con input().
  { path: 'terminos', loadComponent: () => import('./paginas/legal/legal').then((m) => m.Legal), data: { tipo: 'terminos' }, title: 'Términos de uso · Amigos de amigos' },
  { path: 'privacidad', loadComponent: () => import('./paginas/legal/legal').then((m) => m.Legal), data: { tipo: 'privacidad' }, title: 'Política de privacidad · Amigos de amigos' },

  // Cualquier otra dirección muestra la página 404 (siempre va de última).
  { path: '**', loadComponent: () => import('./paginas/no-encontrado/no-encontrado').then((m) => m.NoEncontrado), title: 'Página no encontrada · Amigos de amigos' },
];
