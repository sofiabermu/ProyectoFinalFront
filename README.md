# Amigos de amigos

Una especie de "Tinder de amigos": solo te aparecen **amigos de tus amigos**, para conocer gente nueva con confianza.
Proyecto final de Programación Frontend, hecho en **Angular 22** (componentes standalone, signals, Reactive Forms).


## Integrantes

| Nombre | Usuario de Git |
|---|---|
| _Sofia Rudas Saenz_ | |
| _Juan Jose Trujillo Rendon_ | |
| _Sofia Bermudez Gonzalez_ | |

## Cómo ejecutarlo

Requisitos: Node 20 o superior y npm.

```bash
npm install
ng serve -o          # abre http://localhost:4200
ng build             # compila a dist/
```

Para probarlo en el celular (misma red wifi): `npm run movil` y abre `http://IP-DE-TU-PC:4200`.
Por `http://` el celular no ofrece ubicación; al publicar con HTTPS funciona todo.

## Mockup original

Está en [`docs/mockup/`](docs/mockup): `mockup-hacer-match.png` y `mockup-matches.png`. Las demás vistas (Conexiones, Chat, Mi perfil, Inicio) se diseñaron a partir de ese mockup en un boceto interactivo.

## Requisitos de la rúbrica y dónde está cada uno

| Requisito | Ruta / componente |
|---|---|
| **4 menús con rutas** | `componentes/menu`: `/hacer-match`, `/conexiones`, `/matches`, `/chat` (y `/perfil` con el ícono de usuario). Un componente por vista en `paginas/` |
| Navbar y footer reutilizables | `componentes/menu`, `componentes/pie`, unidos en `componentes/marco` (ruta padre con hijas) |
| Enlace activo resaltado | `routerLinkActive` + `ariaCurrentWhenActive` en `menu.html` |
| **Ruta 404** | `paginas/no-encontrado` (ruta `**` en `app.routes.ts`) |
| **Formulario de registro** | `paginas/inicio` (pestaña "Registro"), Reactive Forms. Valida obligatorios, correo completo, longitud, edad entera, contraseñas iguales y términos; mensajes por campo; botón deshabilitado si es inválido; guarda la cuenta con `cuenta.ts` |
| **Formulario de login** | `paginas/inicio` (pestaña "Iniciar sesión"). Valida contra la cuenta registrada, muestra el error y mantiene la sesión |
| Guard y cerrar sesión | `guardias.ts` (`soloConSesion`) protege todas las páginas internas; "Cerrar sesión" en `paginas/perfil` |
| **Cookies** (guardar, leer, eliminar) | `cookies.ts` (servicio), `componentes/banner-cookies` (aceptar/rechazar). Uso real: "Recordar mi correo" en el login. En Mi perfil se ven, aceptan y borran |
| **Geolocalización** | `ubicacion.ts` (servicio): pide permiso, maneja permiso denegado, tiempo agotado y errores. Muestra la **zona aproximada en un mapa de OpenStreetMap** con `componentes/mapa` (Leaflet) en el registro, Mi perfil, Conexiones y en Hacer Match (tocando el sello de la ciudad, `componentes/ventana-mapa`) |
| **Responsive** | Menú hamburguesa en `menu`, media queries en cada componente, probado a 360, 768 y 1280 px sin scroll horizontal |
| **Drag and drop** | 1) Mi perfil → Mis fotos: se arrastran fotos del banco hacia la foto de perfil o la galería, y se reordena la galería (Angular CDK `cdkDropList`/`cdkDrag`/`cdkDragHandle`). 2) Mi perfil → Editar: se reordenan los intereses (CDK). |
| Datos que no se pierden | `almacen.ts` + `datos.ts`: todo se guarda en `localStorage` |
| Eliminar cuenta / cambiar contraseña | `paginas/perfil` (sección Cuenta) |

## Buenas prácticas de programación frontend (evidencia)

1. **Servicios para la lógica**: `Datos`, `Cuenta`, `Cookies`, `Ubicacion` (los componentes solo muestran y piden).
2. **Interfaces y tipado TypeScript, sin `any`**: `modelos.ts`; tipos como `Genero`, `InteresadoEn`, `TipoErrorUbicacion`.
3. **Componentes pequeños y reutilizables** con `input()`, `output()` y `model()`: `foto-sello`, `sello-conexion`, `matasellos`, `mapa`, `interruptor`, `ventana-conexion`, `ventana-mapa`.
4. **Lazy loading**: todas las rutas usan `loadComponent` (`app.routes.ts`).
5. **Estilos sin duplicar**: variables CSS en `styles.css` (`--rojo`, `--salmon`…) y clases globales; el tema azul solo cambia las variables.
6. **HTML semántico y accesible**: `nav`, `main`, `footer`, `label` por campo, `aria-label`, `aria-current`, `role="alert"` en errores, foco en las ventanas, `prefers-reduced-motion`.
7. **Validadores reutilizables** en `validadores.ts` y nombres claros (en español, con la convención de archivos de Angular).
8. Sin `console.log` ni código muerto; `ng build` sin errores ni advertencias.

## Estructura

```
src/app/
  modelos.ts  datos.ts  cuenta.ts  cookies.ts  ubicacion.ts  almacen.ts  validadores.ts  guardias.ts  sha256.ts
  app.routes.ts  app.config.ts
  componentes/  menu marco pie banner-cookies foto-sello sello-conexion matasellos mapa
                interruptor ventana-conexion ventana-mapa
  paginas/      inicio preferencias hacer-match conexiones matches chat perfil no-encontrado
```

