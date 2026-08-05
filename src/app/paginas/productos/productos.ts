import { CurrencyPipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TarjetaProducto } from '../../compartidos/tarjeta-producto/tarjeta-producto';
import { NuevoProducto, Producto } from '../../modelos/producto';
import { ProductosServicio } from '../../servicios/productos';
import { CategoriasServicio } from '../../servicios/categorias';
import { Categoria } from '../../modelos/categoria';
import { FavoritosService } from '../../servicios/favoritos';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [
    CurrencyPipe,
    FormsModule,
    RouterLink,
    ButtonModule,
    InputTextModule,
    TableModule,
    TarjetaProducto
  ],
  templateUrl: './productos.html',
  styleUrl: './productos.css'
})
export class Productos implements OnInit {
  private readonly servicio = inject(ProductosServicio);
  private readonly categoriasServicio = inject(CategoriasServicio);
  private readonly favoritosServicio = inject(FavoritosService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  productos: Producto[] = [];
  categorias: Categoria[] = [];
  categoriaMap: { [id: number]: string } = {};
  categoriaSeleccionadaId: number | null = null;
  modoVista: 'tarjetas' | 'tabla' = 'tarjetas';
  productoEditandoId: number | null = null;
  cargando = false;
  mensajeError = '';

  formulario: NuevoProducto = {
    nombre: '',
    descripcion: '',
    precio: 0
  };

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarCategorias();
    this.favoritosServicio.cargar();
  }

  cargarProductos(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.servicio.obtenerProductos().subscribe({
      next: (productos) => {
        this.productos = productos;
        this.cargando = false;
        this.changeDetectorRef.markForCheck();
        this.changeDetectorRef.detectChanges();
      },
      error: () => {
        this.mensajeError = 'No fue posible cargar los productos.';
        this.cargando = false;
      }
    });
  }

  cargarCategorias(): void {
    this.categoriasServicio.obtenerCategorias().subscribe({
      next: (cats) => {
        this.categorias = cats;
        this.construirMapaCategorias();
      },
      error: () => {
        /* silencioso */
      }
    });
  }

  private construirMapaCategorias(): void {
    this.categoriaMap = {};
    for (const c of this.categorias) {
      this.categoriaMap[c.id] = c.nombre;
    }
  }

  get productosFiltrados(): Producto[] {
    if (this.categoriaSeleccionadaId == null) return this.productos;
    return this.productos.filter(p => p.categoriaId === this.categoriaSeleccionadaId);
  }

  guardarProducto(): void {
    if (this.productoEditandoId !== null) {
      const producto = { id: this.productoEditandoId, ...this.formulario };

      this.servicio.actualizarProducto(producto).subscribe({
        next: () => this.finalizarOperacion(),
        error: () => this.mensajeError = 'No fue posible actualizar.'
      });
      return;
    }
    
    this.servicio.crearProducto(this.formulario).subscribe({
      next: () => this.finalizarOperacion(),
      error: () => this.mensajeError = 'No fue posible guardar.'
    });
  }

  editarProducto(producto: Producto): void {
    this.productoEditandoId = producto.id;
    this.formulario = {
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio
      , categoriaId: producto.categoriaId ?? null
    };
  }

  eliminarProducto(id: number): void {
    if (!confirm('¿Deseas eliminar este producto?')) {
      return;
    }

    this.servicio.eliminarProducto(id).subscribe({
      next: () => this.finalizarOperacion(),
      error: () => this.mensajeError = 'No fue posible eliminar.'
    });
  }

  finalizarOperacion(): void {
    this.cancelarEdicion();
    this.cargarProductos();
    this.changeDetectorRef.markForCheck();
    this.changeDetectorRef.detectChanges();
  }

  cancelarEdicion(): void {
    this.productoEditandoId = null;
    this.formulario = { nombre: '', descripcion: '', precio: 0 };
  }
}
