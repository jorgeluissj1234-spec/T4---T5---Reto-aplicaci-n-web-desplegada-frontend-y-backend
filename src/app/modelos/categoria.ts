export interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string;
}

export type NuevaCategoria = Omit<Categoria, 'id'>;
