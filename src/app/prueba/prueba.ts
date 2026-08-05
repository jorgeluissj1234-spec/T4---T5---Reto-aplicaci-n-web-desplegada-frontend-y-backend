import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-prueba',
  imports: [FormsModule],
  templateUrl: './prueba.html',
  styleUrl: './prueba.css',
})
export class Prueba {


  mostrar = true
  nombre = "Jorge"
  imagen = "gatofeojejeje.jpg"
  ancho = 250
  alto = 250
  color = "blue"
  alumnos = ["Jorge","Luis","Ivan","Misael","Angel","Carlos"]
  nuevo = ""
  activar = true
  texto = ""
  guardar = true
  contenido = ""

  actualizar(event: Event){
    const input = event.target as HTMLInputElement
    this.contenido = input.value
    console.log(this.contenido)
  }
  agregarNuevo(){
    if(this.nuevo != ""){
    this.alumnos.push(this.nuevo)
    this.nuevo = ""
    }
  }

    agrandarImagen(){
      this.ancho += 100;
      this.alto += 100;
    }
    encojerImagen(){
      this.ancho -= 100
      this.alto -= 100
    }

  saludar(){
    alert("Hola " + this.nombre)



    }
    boton = "ENVIAR INFORMACION";

        cambiarTextoBoton(){
      if (this.boton == "ENVIAR INFORMACION")
        this.boton =  "CANCELAR"
    else
      this.boton = "ENVIAR INFORMACION"
  }


}
