import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { Producto } from '../modelos/producto';
import { environment } from '../../environments/environment';

export interface Favorito extends Producto {
  favoritoId: number;
  fechaAgregado: string;
}

@Injectable({
  providedIn: 'root'
})
export class FavoritosService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/favoritos`;
  private readonly favoritosSignal = signal<Favorito[]>([]);

  readonly favoritos = this.favoritosSignal.asReadonly();

  cargar(): void {
    this.http.get<Favorito[]>(this.url).subscribe({
      next: (favoritos) => this.favoritosSignal.set(favoritos),
      error: (error) => console.error('No fue posible cargar favoritos.', error)
    });
  }

  agregar(producto: Producto): void {
    if (this.esFavorito(producto.id)) return;

    this.http.post<Favorito>(this.url, { producto_id: producto.id }).pipe(
      tap((favorito) => this.favoritosSignal.update((lista) => [...lista, favorito]))
    ).subscribe({ error: (error) => console.error('No fue posible guardar el favorito.', error) });
  }

  quitar(productoId: number): void {
    const favorito = this.favoritosSignal().find((item) => item.id === productoId);
    if (!favorito) return;

    this.http.delete<void>(`${this.url}/${favorito.favoritoId}`).pipe(
      tap(() => this.favoritosSignal.update((lista) =>
        lista.filter((item) => item.favoritoId !== favorito.favoritoId)
      ))
    ).subscribe({ error: (error) => console.error('No fue posible eliminar el favorito.', error) });
  }

  esFavorito(id: number): boolean {
    return this.favoritosSignal().some((producto) => producto.id === id);
  }

  estaSeleccionado(id: number): boolean {
    return this.esFavorito(id);
  }

  obtenerFavoritos(): Favorito[] {
    return this.favoritosSignal();
  }

  obtenerTotalFavoritos(): number {
    return this.total();
  }

  total(): number {
    return this.favoritosSignal().length;
  }
}
