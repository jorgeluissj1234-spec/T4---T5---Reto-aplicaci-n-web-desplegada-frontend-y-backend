import { NgIf } from '@angular/common';
import { Component, computed, inject, Input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { Producto } from '../../modelos/producto';
import { FavoritosService } from '../../servicios/favoritos';

@Component({
  selector: 'app-tarjeta-producto',
  standalone: true,
  imports: [NgIf, RouterLink, ButtonModule, CardModule, TagModule],
  templateUrl: './tarjeta-producto.html',
  styleUrl: './tarjeta-producto.css'
})
export class TarjetaProducto {
  @Input({ required: true }) producto!: Producto;
  @Input() categoriaNombre?: string | null;
  readonly favoritoSeleccionado = output<Producto>();

  private readonly favoritosService = inject(FavoritosService);

  readonly esFavorito = computed(() => this.favoritosService.esFavorito(this.producto.id));

  agregarAFavoritos(): void {
    if (this.esFavorito()) {
      this.favoritosService.quitar(this.producto.id);
      return;
    }

    this.favoritosService.agregar(this.producto);
    this.favoritoSeleccionado.emit(this.producto);
  }
}
