import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { forkJoin } from 'rxjs';
import { Categoria, NuevaCategoria } from '../../modelos/categoria';
import { CategoriasServicio } from '../../servicios/categorias';
import { Producto } from '../../modelos/producto';
import { ProductosServicio } from '../../servicios/productos';
import { FavoritosService } from '../../servicios/favoritos';
import { TarjetaProducto } from '../../compartidos/tarjeta-producto/tarjeta-producto';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    InputTextModule,
    TableModule,
    DialogModule,
    TarjetaProducto
  ],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css'
})
export class Categorias implements OnInit {
  private readonly servicio = inject(CategoriasServicio);
  private readonly productosServicio = inject(ProductosServicio);
  private readonly favoritosServicio = inject(FavoritosService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  categorias: Categoria[] = [];
  productos: Producto[] = [];
  categoriaSeleccionadaId: number | null = null;
  productoParaAsignarId: number | null = null;
  productosNuevaCategoriaIds: number[] = [];
  mostrarDialogoCategoria = false;
  cargando = false;
  mensajeError = '';

  editandoId: number | null = null;

  formulario: NuevaCategoria = {
    nombre: '',
    descripcion: ''
  };

  ngOnInit(): void {
    this.cargarCategorias();
    this.cargarProductos();
    this.favoritosServicio.cargar();
  }

  cargarProductos(): void {
    this.productosServicio.obtenerProductos().subscribe({
      next: (productos) => this.productos = productos,
      error: () => this.mensajeError = 'No fue posible cargar los productos.'
    });
  }

  get productosFiltrados(): Producto[] {
    if (this.categoriaSeleccionadaId === null) return this.productos;
    return this.productos.filter(
      (producto) => producto.categoriaId === this.categoriaSeleccionadaId
    );
  }

  get categoriaSeleccionada(): Categoria | null {
    return this.categorias.find(
      (categoria) => categoria.id === this.categoriaSeleccionadaId
    ) ?? null;
  }

  get productosDisponiblesParaAsignar(): Producto[] {
    if (this.categoriaSeleccionadaId === null) return [];

    return this.productos.filter(
      (producto) => producto.categoriaId !== this.categoriaSeleccionadaId
    );
  }

  seleccionarCategoria(id: number | null): void {
    this.categoriaSeleccionadaId = id;
    this.productoParaAsignarId = null;
  }

  administrarCategoria(categoria: Categoria): void {
    this.seleccionarCategoria(categoria.id);
  }

  abrirNuevaCategoria(): void {
    this.editandoId = null;
    this.formulario = { nombre: '', descripcion: '' };
    this.productosNuevaCategoriaIds = [];
    this.mostrarDialogoCategoria = true;
  }

  asignarProducto(): void {
    const categoriaId = this.categoriaSeleccionadaId;
    const producto = this.productos.find(
      (item) => item.id === this.productoParaAsignarId
    );

    if (!categoriaId || !producto) return;

    this.productosServicio.actualizarProducto({ ...producto, categoriaId }).subscribe({
      next: () => {
        this.productoParaAsignarId = null;
        this.cargarProductos();
      },
      error: () => this.mensajeError = 'No fue posible asignar el producto a la categoría.'
    });
  }

  quitarProductoDeCategoria(producto: Producto): void {
    this.productosServicio.actualizarProducto({ ...producto, categoriaId: null }).subscribe({
      next: () => this.cargarProductos(),
      error: () => this.mensajeError = 'No fue posible quitar el producto de la categoría.'
    });
  }

  cargarCategorias(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.servicio.obtenerCategorias().subscribe({
      next: (cats) => {
        this.categorias = cats;
        this.cargando = false;
        this.changeDetectorRef.markForCheck();
        this.changeDetectorRef.detectChanges();
      },
      error: () => {
        this.mensajeError = 'No fue posible cargar las categorías.';
        this.cargando = false;
      }
    });
  }

  guardarCategoria(): void {
    if (this.editandoId !== null) {
      const cat = { id: this.editandoId, ...this.formulario } as Categoria;
      this.servicio.actualizarCategoria(cat).subscribe({
        next: () => {
          this.seleccionarCategoria(cat.id);
          this.finalizarOperacion();
        },
        error: () => (this.mensajeError = 'No fue posible actualizar la categoría.')
      });
      return;
    }

    this.servicio.crearCategoria(this.formulario).subscribe({
      next: (categoria) => this.asignarProductosNuevaCategoria(categoria),
      error: () => (this.mensajeError = 'No fue posible crear la categoría.')
    });
  }

  private asignarProductosNuevaCategoria(categoria: Categoria): void {
    const productos = this.productos.filter((producto) =>
      this.productosNuevaCategoriaIds.includes(producto.id)
    );

    if (productos.length === 0) {
      this.seleccionarCategoria(categoria.id);
      this.finalizarOperacion();
      return;
    }

    forkJoin(
      productos.map((producto) =>
        this.productosServicio.actualizarProducto({
          ...producto,
          categoriaId: categoria.id
        })
      )
    ).subscribe({
      next: () => {
        this.seleccionarCategoria(categoria.id);
        this.finalizarOperacion();
      },
      error: () => {
        this.mensajeError =
          'La categoría fue creada, pero no fue posible asignar todos sus productos.';
      }
    });
  }

  editarCategoria(cat: Categoria): void {
    this.editandoId = cat.id;
    this.formulario = { nombre: cat.nombre, descripcion: cat.descripcion };
    this.productosNuevaCategoriaIds = [];
    this.mostrarDialogoCategoria = true;
  }

  eliminarCategoria(id: number): void {
    if (!confirm('¿Deseas eliminar esta categoría?')) {
      return;
    }

    this.servicio.eliminarCategoria(id).subscribe({
      next: () => {
        if (this.categoriaSeleccionadaId === id) {
          this.categoriaSeleccionadaId = null;
        }
        this.finalizarOperacion();
      },
      error: () => (this.mensajeError = 'No fue posible eliminar la categoría.')
    });
  }

  finalizarOperacion(): void {
    this.cancelarEdicion();
    this.cargarCategorias();
    this.cargarProductos();
    this.changeDetectorRef.markForCheck();
    this.changeDetectorRef.detectChanges();
  }

  cancelarEdicion(): void {
    this.editandoId = null;
    this.formulario = { nombre: '', descripcion: '' };
    this.productosNuevaCategoriaIds = [];
    this.mostrarDialogoCategoria = false;
  }
}
