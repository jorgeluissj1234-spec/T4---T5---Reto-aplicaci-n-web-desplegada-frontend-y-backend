import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { NuevoProducto, Producto } from '../modelos/producto';
import { environment } from '../../environments/environment';

interface ProductoApi {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria_id?: number | null;
  categoriaId?: number | null;
}

@Injectable({
  providedIn: 'root'
})
export class ProductosServicio {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/productos`;


  obtenerProductos(): Observable<Producto[]> {
    return this.http.get<ProductoApi[]>(this.url).pipe(
      map((productos) => productos.map((producto) => this.desdeApi(producto)))
    );
  }

  obtenerProductoPorId(id: number): Observable<Producto> {
    return this.http.get<ProductoApi>(`${this.url}/${id}`).pipe(
      map((producto) => this.desdeApi(producto))
    );
  }

  crearProducto(producto: NuevoProducto): Observable<Producto> {
    return this.http.post<ProductoApi>(this.url, this.haciaApi(producto)).pipe(
      map((resultado) => this.desdeApi(resultado))
    );
  }

  actualizarProducto(producto: Producto): Observable<Producto> {
    return this.http.put<ProductoApi>(`${this.url}/${producto.id}`, this.haciaApi(producto)).pipe(
      map((resultado) => this.desdeApi(resultado))
    );
  }

  eliminarProducto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  private desdeApi(producto: ProductoApi): Producto {
    return {
      ...producto,
      categoriaId: producto.categoria_id ?? producto.categoriaId ?? null
    };
  }

  private haciaApi(producto: NuevoProducto | Producto) {
    return {
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      categoria_id: producto.categoriaId ?? null
    };
  }
}
