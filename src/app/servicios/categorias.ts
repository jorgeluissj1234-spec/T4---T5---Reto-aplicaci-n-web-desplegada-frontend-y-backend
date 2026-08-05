import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Categoria, NuevaCategoria } from '../modelos/categoria';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CategoriasServicio {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/categorias`;

  obtenerCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.url);
  }

  obtenerCategoriaPorId(id: number) {
    return this.http.get<Categoria>(`${this.url}/${id}`);
  }

  crearCategoria(categoria: NuevaCategoria) {
    return this.http.post<Categoria>(this.url, categoria);
  }

  actualizarCategoria(categoria: Categoria) {
    return this.http.put<Categoria>(`${this.url}/${categoria.id}`, categoria);
  }

  eliminarCategoria(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
