import { Component, computed, inject, signal } from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, CdkDropListGroup, moveItemInArray } from '@angular/cdk/drag-drop';
import { Datos } from '../../datos';
import { comprimirImagen } from '../../fotos';

const MAX_BANCO = 12;
const MAX_GALERIA = 6;
const MAX_MB = 15;

/**
 * Banco de fotos + foto de perfil + galería.
 * Cada foto del banco tiene un "asa" (⋮⋮) para arrastrarla a la foto de perfil o a la galería.
 * También hay botones para quien no pueda arrastrar (teclado, lector de pantalla).
 */
@Component({
  selector: 'app-mis-fotos',
  imports: [CdkDropListGroup, CdkDropList, CdkDrag, CdkDragHandle],
  templateUrl: './mis-fotos.html',
  styleUrl: './mis-fotos.css',
})
export class MisFotos {
  protected datos = inject(Datos);
  protected maxBanco = MAX_BANCO;
  protected maxGaleria = MAX_GALERIA;

  protected aviso = signal('');
  protected error = signal('');
  protected soltando = signal(false);
  protected cargando = signal(false);

  /** Las listas de CDK necesitan arreglos. */
  protected listaPrincipal = computed(() => (this.datos.fotoPrincipal() ? [this.datos.fotoPrincipal() as string] : []));
  protected galeriaFotos = computed(() => this.datos.galeria().map((id) => ({ id, src: this.src(id) })));

  /** Al banco no se suelta nada: de ahí solo se sacan fotos. */
  protected noSoltar = () => false;

  protected src(id: string) {
    return this.datos.banco().find((f) => f.id === id)?.src ?? '';
  }

  // ---------- Subir fotos ----------
  protected async elegirArchivos(e: Event) {
    const input = e.target as HTMLInputElement;
    await this.agregar(Array.from(input.files ?? []));
    input.value = '';
  }

  protected sobreZona(e: DragEvent) {
    if (e.dataTransfer?.types.includes('Files')) {
      e.preventDefault();
      this.soltando.set(true);
    }
  }

  protected soltarArchivos(e: DragEvent) {
    e.preventDefault();
    this.soltando.set(false);
    this.agregar(Array.from(e.dataTransfer?.files ?? []));
  }

  private async agregar(archivos: File[]) {
    this.error.set('');
    this.aviso.set('');
    const imagenes = archivos.filter((a) => a.type.startsWith('image/'));
    if (!imagenes.length) {
      if (archivos.length) this.error.set('Solo puedes subir imágenes (JPG, PNG, WebP…).');
      return;
    }
    this.cargando.set(true);
    let omitidas = 0;
    for (const a of imagenes) {
      if (this.datos.banco().length >= MAX_BANCO) { omitidas++; continue; }
      if (a.size > MAX_MB * 1024 * 1024) { this.error.set(`«${a.name}» pesa más de ${MAX_MB} MB.`); continue; }
      try {
        const src = await comprimirImagen(a);
        const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        this.datos.banco.update((l) => [...l, { id, src }]);
      } catch (e) {
        this.error.set((e as Error).message);
      }
    }
    this.cargando.set(false);
    if (omitidas) this.error.set(`El banco guarda máximo ${MAX_BANCO} fotos. Elimina alguna para subir más.`);
  }

  // ---------- Arrastrar y soltar ----------
  protected soltarEnPrincipal(e: CdkDragDrop<string[]>) {
    const id = e.item.data as string;
    const anterior = this.datos.fotoPrincipal();
    if (anterior === id) return;
    if (e.previousContainer.id === 'lista-galeria') {
      // La foto que estaba de perfil ocupa su lugar en la galería (intercambio).
      this.datos.galeria.update((g) => (anterior ? g.map((x) => (x === id ? anterior : x)) : g.filter((x) => x !== id)));
    }
    this.datos.fotoPrincipal.set(id);
    this.aviso.set('Listo, esa es tu foto de perfil.');
  }

  protected soltarEnGaleria(e: CdkDragDrop<string[]>) {
    const id = e.item.data as string;
    this.aviso.set('');
    this.error.set('');
    if (e.previousContainer === e.container) {
      this.datos.galeria.update((g) => {
        const c = [...g];
        moveItemInArray(c, e.previousIndex, e.currentIndex);
        return c;
      });
      return;
    }
    if (this.datos.galeria().includes(id)) { this.error.set('Esa foto ya está en tu galería.'); return; }
    if (this.datos.galeria().length >= MAX_GALERIA) { this.error.set(`La galería guarda máximo ${MAX_GALERIA} fotos.`); return; }
    this.datos.galeria.update((g) => {
      const c = [...g];
      c.splice(e.currentIndex, 0, id);
      return c;
    });
    if (e.previousContainer.id === 'lista-principal') this.datos.fotoPrincipal.set(null);
  }

  // ---------- Botones (alternativa a arrastrar) ----------
  protected usarDePerfil(id: string) {
    this.error.set('');
    this.datos.fotoPrincipal.set(id);
    this.aviso.set('Listo, esa es tu foto de perfil.');
  }

  protected alGaleria(id: string) {
    this.aviso.set('');
    if (this.datos.galeria().includes(id)) { this.error.set('Esa foto ya está en tu galería.'); return; }
    if (this.datos.galeria().length >= MAX_GALERIA) { this.error.set(`La galería guarda máximo ${MAX_GALERIA} fotos.`); return; }
    this.error.set('');
    this.datos.galeria.update((g) => [...g, id]);
  }

  protected quitarDeGaleria(id: string) {
    this.datos.galeria.update((g) => g.filter((x) => x !== id));
  }

  protected quitarPerfil() {
    this.datos.fotoPrincipal.set(null);
  }

  /** Borra la foto del banco y de todo el perfil. */
  protected eliminar(id: string) {
    this.datos.banco.update((l) => l.filter((f) => f.id !== id));
    this.datos.galeria.update((g) => g.filter((x) => x !== id));
    if (this.datos.fotoPrincipal() === id) this.datos.fotoPrincipal.set(null);
  }
}
