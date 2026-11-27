import { Injectable, WritableSignal, computed, effect, signal } from '@angular/core';
import { escribir, leer } from './almacen';
import { Amigo, Candidato, Conversacion, FotoBanco, Match, Perfil } from './modelos';

/**
 * Guarda los datos de ejemplo de toda la app con signals.
 * Es un servicio: una clase que Angular crea una sola vez y que cualquier
 * componente puede pedir con inject(Datos). (Tema de la próxima clase.)
 * Más adelante estos datos se reemplazan por llamadas a una API.
 */
@Injectable({ providedIn: 'root' })
export class Datos {
  readonly perfil = this.persistente<Perfil>('perfil', {
    nombre: 'Isabella Torres',
    genero: 'mujer',
    interesadoEn: 'mujeres',
    usuario: 'isa.torres',
    edad: 25,
    ciudad: 'Manizales, Caldas',
    bio: 'Estudio comunicación social. Me gustan el cine, el café y las caminatas.',
    intereses: ['Cine', 'Café', 'Senderismo', 'Música'],
  });

  readonly amigos = this.persistente<Amigo[]>('amigos', [
    { id: 'laura', nombre: 'Laura Gómez', usuario: 'lauragomez', ciudad: 'Manizales', bio: 'Fotógrafa y fanática de las montañas. Siempre tiene plan.', gustos: 'Fotografía · Senderismo · Cine', desde: '2019' },
    { id: 'camilo', nombre: 'Camilo Restrepo', usuario: 'camilo.r', ciudad: 'Pereira', bio: 'Ingeniero de sistemas. Toca guitarra los domingos.', gustos: 'Música · Videojuegos · Café', desde: '2020' },
    { id: 'andrea', nombre: 'Andrea Ríos', usuario: 'andrearios', ciudad: 'Manizales', bio: 'Estudia medicina y cocina para despejarse.', gustos: 'Cocina · Yoga · Viajes', desde: '2021' },
    { id: 'sebastian', nombre: 'Sebastián Mejía', usuario: 'sebas.mejia', ciudad: 'Medellín', bio: 'Diseñador gráfico. Colecciona vinilos.', gustos: 'Diseño · Vinilos · Ciclismo', desde: '2018' },
    { id: 'juliana', nombre: 'Juliana Cárdenas', usuario: 'juli_card', ciudad: 'Bogotá', bio: 'Lee de todo y encuentra la mejor librería de cada ciudad.', gustos: 'Libros · Teatro · Cine', desde: '2022' },
    { id: 'mateo', nombre: 'Mateo Ospina', usuario: 'mateoospina', ciudad: 'Armenia', bio: 'Barista y tostador. Hace el mejor tinto.', gustos: 'Café · Fútbol · Camping', desde: '2020' },
    { id: 'daniela', nombre: 'Daniela Franco', usuario: 'dani.franco', ciudad: 'Manizales', bio: 'Arquitecta. Dibuja en cualquier servilleta.', gustos: 'Dibujo · Arquitectura · Running', desde: '2021' },
    { id: 'santiago', nombre: 'Santiago López', usuario: 'santi.lopez', ciudad: 'Cali', bio: 'Salsero de corazón y fotógrafo aficionado.', gustos: 'Baile · Fotografía · Cocina', desde: '2019' },
  ]);

  /** Personas de ejemplo. No se guardan en localStorage para que siempre se vea la lista completa. */
  readonly candidatos = signal<Candidato[]>([
    { id: 'valentina', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/44.jpg', nombre: 'Valentina', edad: 24, ciudad: 'Manizales', bio: 'Estudio diseño. Me gustan las caminatas y el buen café.', gustos: ['Senderismo', 'Fotografía', 'Cine'], presentaPor: 'Laura', amigosEnComun: ['Laura', 'Camilo', 'Andrea', 'Sebastián'], nota: 'Es muy buena onda. Creo que se van a llevar increíble hablando de fotografía y de montaña.', leGustasTu: true },
    { id: 'tomas', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/32.jpg', nombre: 'Tomás', edad: 26, ciudad: 'Pereira', bio: 'Ingeniero civil y corredor de fines de semana. Siempre con música.', gustos: ['Running', 'Música', 'Cocina'], presentaPor: 'Camilo', amigosEnComun: ['Camilo', 'Mateo'], nota: 'Tomás organiza los mejores planes. Seguro les va bien.', leGustasTu: false },
    { id: 'luciana', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/68.jpg', nombre: 'Luciana', edad: 23, ciudad: 'Medellín', bio: 'Estudio comunicación y grabo un pódcast con amigas.', gustos: ['Pódcast', 'Cine', 'Teatro'], presentaPor: 'Sebastián', amigosEnComun: ['Sebastián', 'Juliana', 'Daniela'], nota: 'Tienen los mismos gustos de cine. Hablen de pelis y no paran.', leGustasTu: true },
    { id: 'felipe', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/46.jpg', nombre: 'Felipe', edad: 27, ciudad: 'Bogotá', bio: 'Barista y fotógrafo aficionado. Colecciono cámaras viejas.', gustos: ['Café', 'Fotografía', 'Ciclismo'], presentaPor: 'Juliana', amigosEnComun: ['Juliana'], nota: 'Es tranquilo y muy buen conversador.', leGustasTu: false },
    { id: 'natalia', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/26.jpg', nombre: 'Natalia', edad: 25, ciudad: 'Armenia', bio: 'Arquitecta. Dibujo en cualquier servilleta.', gustos: ['Dibujo', 'Viajes', 'Yoga'], presentaPor: 'Mateo', amigosEnComun: ['Mateo', 'Santiago'], nota: 'Siempre tiene una recomendación de café para cada ciudad.', leGustasTu: true },
    { id: 'sofia', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/12.jpg', nombre: 'Sofía', edad: 22, ciudad: 'Bogotá', bio: 'Estudio psicología y tengo tres gatos. Me encantan los mercados de pulgas.', gustos: ['Gatos', 'Lectura', 'Vintage'], presentaPor: 'Juliana', amigosEnComun: ['Juliana', 'Andrea'], nota: 'Sofía es dulce y muy curiosa. Con tu gusto por los libros van a tener tema de sobra.', leGustasTu: false },
    { id: 'isabella', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/33.jpg', nombre: 'Isabella', edad: 26, ciudad: 'Cali', bio: 'Salsera desde niña. Trabajo en marketing y los domingos hago brunch.', gustos: ['Baile', 'Brunch', 'Viajes'], presentaPor: 'Santiago', amigosEnComun: ['Santiago', 'Mateo'], nota: 'Baila increíble y tiene una energía contagiosa.', leGustasTu: true },
    { id: 'camila', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/47.jpg', nombre: 'Camila', edad: 24, ciudad: 'Medellín', bio: 'Bióloga marina atrapada en la montaña. Colecciono plantas.', gustos: ['Plantas', 'Senderismo', 'Buceo'], presentaPor: 'Sebastián', amigosEnComun: ['Sebastián', 'Laura'], nota: 'Si te gusta la naturaleza, ella te puede llevar a lugares que nadie conoce.', leGustasTu: false },
    { id: 'mariajose', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/21.jpg', nombre: 'María José', edad: 25, ciudad: 'Pereira', bio: 'Odontóloga y cinéfila. Tengo una lista de 200 películas pendientes.', gustos: ['Cine', 'Series', 'Pintura'], presentaPor: 'Camilo', amigosEnComun: ['Camilo', 'Andrea', 'Laura'], nota: 'Hablan de cine y se les pasa la tarde sin darse cuenta.', leGustasTu: true },
    { id: 'daniela2', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/65.jpg', nombre: 'Danna', edad: 23, ciudad: 'Manizales', bio: 'Estudio ingeniería ambiental. Los sábados salgo a rodar en bici.', gustos: ['Ciclismo', 'Café', 'Sostenibilidad'], presentaPor: 'Laura', amigosEnComun: ['Laura', 'Daniela'], nota: 'Es muy divertida y siempre tiene un plan para el fin de semana.', leGustasTu: false },
    { id: 'paula', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/8.jpg', nombre: 'Paula', edad: 27, ciudad: 'Barranquilla', bio: 'Chef pastelera. Mi mejor plan es probar restaurantes nuevos.', gustos: ['Repostería', 'Cocina', 'Música'], presentaPor: 'Mateo', amigosEnComun: ['Mateo', 'Santiago'], nota: 'Te va a cocinar el mejor postre que hayas probado.', leGustasTu: true },
    { id: 'laura2', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/52.jpg', nombre: 'Lauren', edad: 21, ciudad: 'Bucaramanga', bio: 'Estudio música y toco el violonchelo. Me gusta el café con mucha leche.', gustos: ['Música', 'Conciertos', 'Café'], presentaPor: 'Andrea', amigosEnComun: ['Andrea'], nota: 'Tiene una voz preciosa. Seguro les gusta la misma música.', leGustasTu: false },
    { id: 'juana', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/39.jpg', nombre: 'Juana', edad: 28, ciudad: 'Bogotá', bio: 'Periodista de viajes. He visitado 23 países y voy por más.', gustos: ['Viajes', 'Fotografía', 'Idiomas'], presentaPor: 'Juliana', amigosEnComun: ['Juliana', 'Sebastián'], nota: 'Tiene mil historias para contar. No te vas a aburrir.', leGustasTu: true },
    { id: 'manuela', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/76.jpg', nombre: 'Manuela', edad: 24, ciudad: 'Cartagena', bio: 'Diseñadora de modas. Amante del mar y de los atardeceres.', gustos: ['Moda', 'Playa', 'Dibujo'], presentaPor: 'Daniela', amigosEnComun: ['Daniela', 'Laura'], nota: 'Muy creativa y súper buena onda.', leGustasTu: false },
    { id: 'sara', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/17.jpg', nombre: 'Sara', edad: 26, ciudad: 'Armenia', bio: 'Veterinaria. Mi perro Bruno es mi mejor amigo.', gustos: ['Mascotas', 'Camping', 'Yoga'], presentaPor: 'Mateo', amigosEnComun: ['Mateo', 'Camilo'], nota: 'Si tienes perro o gato, ya tienen de qué hablar.', leGustasTu: true },
    { id: 'alejandra', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/58.jpg', nombre: 'Alejandra', edad: 25, ciudad: 'Medellín', bio: 'Desarrolladora de software y gamer. Los fines de semana juego de mesa.', gustos: ['Videojuegos', 'Juegos de mesa', 'Tecnología'], presentaPor: 'Sebastián', amigosEnComun: ['Sebastián', 'Camilo'], nota: 'Es muy inteligente y tiene muy buen humor.', leGustasTu: false },
    { id: 'carolina', genero: 'mujer', foto: 'https://randomuser.me/api/portraits/women/29.jpg', nombre: 'Carolina', edad: 27, ciudad: 'Cali', bio: 'Abogada de día y bailarina de noche. Me gusta caminar por la ciudad.', gustos: ['Baile', 'Teatro', 'Caminatas'], presentaPor: 'Santiago', amigosEnComun: ['Santiago'], nota: 'Es divertida, directa y muy leal con sus amigos.', leGustasTu: true },
    { id: 'andres', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/11.jpg', nombre: 'Andrés', edad: 27, ciudad: 'Medellín', bio: 'Diseñador industrial. Hago muebles en mi taller los fines de semana.', gustos: ['Diseño', 'Carpintería', 'Café'], presentaPor: 'Sebastián', amigosEnComun: ['Sebastián', 'Juliana'], nota: 'Es muy creativo y tranquilo, buen oyente.', leGustasTu: true },
    { id: 'daniel', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/75.jpg', nombre: 'Daniel', edad: 25, ciudad: 'Cali', bio: 'Profe de salsa y bailarín. Cualquier excusa es buena para bailar.', gustos: ['Baile', 'Música', 'Cocina'], presentaPor: 'Santiago', amigosEnComun: ['Santiago', 'Mateo'], nota: 'Te hace reír todo el tiempo. Ideal para salir a bailar.', leGustasTu: false },
    { id: 'david', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/22.jpg', nombre: 'David', edad: 28, ciudad: 'Bogotá', bio: 'Médico residente. Cuando tengo tiempo libre toco guitarra.', gustos: ['Guitarra', 'Medicina', 'Cine'], presentaPor: 'Andrea', amigosEnComun: ['Andrea', 'Laura'], nota: 'Muy responsable y muy buen amigo. Siempre llega a tiempo.', leGustasTu: true },
    { id: 'juanpablo', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/54.jpg', nombre: 'Juan Pablo', edad: 24, ciudad: 'Manizales', bio: 'Estudio arquitectura. Dibujo, escalo y tomo mucho tinto.', gustos: ['Escalada', 'Dibujo', 'Café'], presentaPor: 'Daniela', amigosEnComun: ['Daniela', 'Laura', 'Camilo'], nota: 'Le encanta lo mismo que a ti: planes al aire libre.', leGustasTu: false },
    { id: 'nicolas', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/36.jpg', nombre: 'Nicolás', edad: 26, ciudad: 'Pereira', bio: 'Ingeniero electrónico y fotógrafo de paisajes. Siempre con la cámara.', gustos: ['Fotografía', 'Senderismo', 'Tecnología'], presentaPor: 'Camilo', amigosEnComun: ['Camilo', 'Mateo'], nota: 'Es muy buena onda y organiza los mejores viajes.', leGustasTu: true },
    { id: 'sebastian2', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/62.jpg', nombre: 'Simón', edad: 23, ciudad: 'Bucaramanga', bio: 'Estudio economía y juego fútbol en mi universidad.', gustos: ['Fútbol', 'Lectura', 'Series'], presentaPor: 'Mateo', amigosEnComun: ['Mateo'], nota: 'Es divertido y muy sociable. Seguro se caen bien.', leGustasTu: false },
    { id: 'mauricio', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/18.jpg', nombre: 'Mauricio', edad: 29, ciudad: 'Barranquilla', bio: 'Chef y amante del Caribe. Hago el mejor sancocho de la costa.', gustos: ['Cocina', 'Playa', 'Música'], presentaPor: 'Santiago', amigosEnComun: ['Santiago', 'Juliana'], nota: 'Si te gusta comer rico, ya ganó.', leGustasTu: true },
    { id: 'jorge', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/70.jpg', nombre: 'Jorge', edad: 25, ciudad: 'Medellín', bio: 'Músico de una banda de rock. Los viernes toco en un bar.', gustos: ['Música', 'Conciertos', 'Cine'], presentaPor: 'Sebastián', amigosEnComun: ['Sebastián', 'Camilo'], nota: 'Es muy talentoso y súper humilde.', leGustasTu: false },
    { id: 'miguel', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/41.jpg', nombre: 'Miguel', edad: 26, ciudad: 'Armenia', bio: 'Guía de turismo y apasionado por el café de origen.', gustos: ['Café', 'Senderismo', 'Historia'], presentaPor: 'Mateo', amigosEnComun: ['Mateo', 'Andrea'], nota: 'Tiene mil planes y conoce todos los rincones del Eje Cafetero.', leGustasTu: true },
    { id: 'esteban2', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/27.jpg', nombre: 'Emilio', edad: 24, ciudad: 'Cartagena', bio: 'Biólogo marino. Paso más tiempo en el agua que en tierra.', gustos: ['Buceo', 'Surf', 'Viajes'], presentaPor: 'Daniela', amigosEnComun: ['Daniela', 'Santiago'], nota: 'Muy tranquilo y aventurero.', leGustasTu: false },
    { id: 'samuel', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/85.jpg', nombre: 'Samuel', edad: 27, ciudad: 'Bogotá', bio: 'Escritor y profesor de literatura. Siempre llevo un libro.', gustos: ['Lectura', 'Teatro', 'Café'], presentaPor: 'Juliana', amigosEnComun: ['Juliana', 'Andrea'], nota: 'Les encanta hablar de libros, van a tener charla para rato.', leGustasTu: true },
    { id: 'sergio', genero: 'hombre', foto: 'https://randomuser.me/api/portraits/men/64.jpg', nombre: 'Sergio', edad: 28, ciudad: 'Cali', bio: 'Entrenador personal. Corro maratones y cocino saludable.', gustos: ['Running', 'Gimnasio', 'Cocina'], presentaPor: 'Santiago', amigosEnComun: ['Santiago', 'Laura'], nota: 'Muy disciplinado y siempre te anima a ser mejor.', leGustasTu: false },
  ]);

  readonly matches = this.persistente<Match[]>('matches', [
    { id: 'esteban', nombre: 'Esteban', ciudad: 'Pereira', fecha: '6 nov', presentaPor: 'Camilo', foto: 'https://randomuser.me/api/portraits/men/5.jpg' },
    { id: 'mariana', nombre: 'Mariana', ciudad: 'Manizales', fecha: '2 nov', presentaPor: 'Andrea', foto: 'https://randomuser.me/api/portraits/women/2.jpg' },
    { id: 'julian', nombre: 'Julián', ciudad: 'Medellín', fecha: '30 oct', presentaPor: 'Sebastián', foto: 'https://randomuser.me/api/portraits/men/88.jpg' },
  ]);

  readonly conversaciones = this.persistente<Conversacion[]>('conversaciones', [
    { id: 'esteban', nombre: 'Esteban', tipo: 'Match', subtitulo: 'Pereira · Te presentó Camilo', notaInicio: 'Match · 6 nov', sinLeer: true, mensajes: [
      { de: 'otro', texto: 'Hola, vi que también te gusta el senderismo. ¿Has ido al Nevado del Ruiz?', hora: '4:12 p. m.' },
    ] },
    { id: 'laura', nombre: 'Laura', tipo: 'Amigo/a', subtitulo: 'Manizales · Amigos desde 2019', notaInicio: 'Amigos desde 2019', sinLeer: false, mensajes: [
      { de: 'otro', texto: '¿Viste que ya tienes nuevos matches?', hora: 'Ayer' },
      { de: 'yo', texto: 'Sí, gracias por presentarme gente.', hora: 'Ayer' },
    ] },
    { id: 'camilo', nombre: 'Camilo', tipo: 'Amigo/a', subtitulo: 'Pereira · Amigos desde 2020', notaInicio: 'Amigos desde 2020', sinLeer: false, mensajes: [
      { de: 'otro', texto: 'Mañana toca ensayo, ¿vienes?', hora: 'Mar.' },
      { de: 'yo', texto: 'Voy, llevo la guitarra.', hora: 'Mar.' },
    ] },
  ]);

  // ---------- Fotos ----------
  /** Banco de fotos: todas las fotos subidas. Desde aquí se arrastran al perfil. */
  readonly banco = this.persistente<FotoBanco[]>('fotos-banco', []);
  /** Id de la foto de perfil (null = silueta). */
  readonly fotoPrincipal = this.persistente<string | null>('foto-principal', null);
  /** Ids de la galería del perfil, en orden. */
  readonly galeria = this.persistente<string[]>('foto-galeria', []);
  readonly fotoPrincipalSrc = computed(() => this.banco().find((f) => f.id === this.fotoPrincipal())?.src ?? null);

  /** Personas de "Hacer Match" que ya viste (con X o corazón). */
  readonly vistos = this.persistente<string[]>('vistos', []);

  // Ajuste de privacidad (el interruptor de Mi perfil)
  readonly mostrarMapa = this.persistente('ajuste-mapa', true);

  /** Usuarios a los que ya les enviaste solicitud de amistad. */
  readonly solicitudes = this.persistente<string[]>('solicitudes', []);

  /** Tema de color: azul para hombres, rosa para el resto. Lo lee la app para cambiar los colores. */
  readonly tema = computed(() => (this.perfil().genero === 'hombre' ? 'azul' : 'rosa'));

  /** Personas del género que la persona quiere conocer. */
  readonly candidatosFiltrados = computed(() => {
    const quiere = this.perfil().interesadoEn;
    if (quiere === 'ambos') return this.candidatos();
    const genero = quiere === 'mujeres' ? 'mujer' : 'hombre';
    return this.candidatos().filter((c) => c.genero === genero);
  });

  /** Las que todavía no ha visto. */
  readonly pendientes = computed(() => this.candidatosFiltrados().filter((c) => !this.vistos().includes(c.id) && !this.matches().some((m) => m.id === c.id)));

  /** Personas a las que les diste X (las que te gustaron ya están en Matches y no vuelven a salir). */
  readonly omitidos = computed(() => this.candidatosFiltrados().filter((c) => this.vistos().includes(c.id) && !this.matches().some((m) => m.id === c.id)));

  /** Personas que ya te dieron «me gusta» y todavía no has respondido (aviso en Matches). */
  readonly leDieronMeGusta = computed(() => this.pendientes().filter((c) => c.leGustasTu));

  /** Foto actual de un match (así las guardadas de antes en el navegador también se corrigen). */
  fotoDe(m: Match): string | undefined {
    const semillas: Record<string, string> = {
      esteban: 'https://randomuser.me/api/portraits/men/5.jpg',
      julian: 'https://randomuser.me/api/portraits/men/88.jpg',
      mariana: 'https://randomuser.me/api/portraits/women/2.jpg',
    };
    return this.candidatos().find((c) => c.id === m.id)?.foto ?? semillas[m.id] ?? m.foto;
  }

  /** Corazón: la persona pasa a Matches y ya se le puede escribir. */
  darMeGusta(c: Candidato) {
    this.registrarMatch(c);
    this.marcarVisto(c.id);
  }

  /** «Volver a ver»: vuelven solo las que pasaste con X, no las que ya te gustaron. */
  volverAVer() {
    this.vistos.update((v) => v.filter((id) => this.matches().some((m) => m.id === id)));
  }

  readonly totalSinLeer = computed(() => this.conversaciones().filter((c) => c.sinLeer).length);

  /** Crea un signal que se guarda solo en localStorage cada vez que cambia. */
  private persistente<T>(clave: string, inicial: T): WritableSignal<T> {
    const s = signal<T>(leer(clave, inicial));
    effect(() => escribir(clave, s()));
    return s;
  }

  marcarVisto(id: string) {
    this.vistos.update((l) => (l.includes(id) ? l : [...l, id]));
  }

  // ---------- Perfil ----------
  actualizarPerfil(cambios: Partial<Perfil>) {
    this.perfil.update((p) => ({ ...p, ...cambios }));
  }

  // ---------- Amigos ----------
  yaEsAmigo(usuario: string): boolean {
    const u = this.limpiarUsuario(usuario);
    return this.amigos().some((a) => a.usuario.toLowerCase() === u) || this.solicitudes().includes(u);
  }

  enviarSolicitud(usuario: string): string {
    const u = this.limpiarUsuario(usuario);
    this.solicitudes.update((l) => [...l, u]);
    return `Solicitud enviada a @${u}. Aparecerá aquí cuando la acepte.`;
  }

  quitarAmigo(id: string) {
    this.amigos.update((l) => l.filter((a) => a.id !== id));
  }

  // ---------- Matches ----------
  registrarMatch(c: Candidato) {
    if (this.matches().some((m) => m.id === c.id)) return;
    const fecha = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace('.', '');
    this.matches.update((l) => [{ id: c.id, nombre: c.nombre, ciudad: c.ciudad, fecha, presentaPor: c.presentaPor, foto: c.foto }, ...l]);
  }

  // ---------- Chat ----------
  tieneSinLeer(id: string): boolean {
    return this.conversaciones().some((c) => c.id === id && c.sinLeer);
  }

  /** Abre (o crea, si no existía) la conversación con un match o un amigo. */
  asegurarChat(id: string) {
    if (this.conversaciones().some((c) => c.id === id)) {
      this.marcarLeido(id);
      return;
    }
    const m = this.matches().find((x) => x.id === id);
    const a = this.amigos().find((x) => x.id === id);
    if (m) {
      this.conversaciones.update((l) => [...l, { id, nombre: m.nombre, tipo: 'Match', subtitulo: `${m.ciudad} · Te presentó ${m.presentaPor}`, notaInicio: `Match · ${m.fecha}`, sinLeer: false, mensajes: [] }]);
    } else if (a) {
      this.conversaciones.update((l) => [...l, { id, nombre: a.nombre.split(' ')[0], tipo: 'Amigo/a', subtitulo: `${a.ciudad} · Amigos desde ${a.desde}`, notaInicio: `Amigos desde ${a.desde}`, sinLeer: false, mensajes: [] }]);
    }
  }

  marcarLeido(id: string) {
    this.conversaciones.update((l) => l.map((c) => (c.id === id && c.sinLeer ? { ...c, sinLeer: false } : c)));
  }

  enviarMensaje(id: string, texto: string) {
    const hora = new Date().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
    this.conversaciones.update((l) => l.map((c) => (c.id === id ? { ...c, mensajes: [...c.mensajes, { de: 'yo' as const, texto, hora }] } : c)));
  }

  private limpiarUsuario(usuario: string): string {
    return usuario.trim().replace(/^@/, '').toLowerCase();
  }
}
