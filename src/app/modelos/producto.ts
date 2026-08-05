export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoriaId?: number | null;
}

export type NuevoProducto = Omit<Producto, 'id'>;
