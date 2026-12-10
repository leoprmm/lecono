// ===== DATOS =====

// Arreglo de tareas, como un vector<Tarea> en C++.
// Cada tarea es un objeto { texto: "...", hecha: true/false }, parecido a un struct.
// Al arrancar intentamos CARGAR lo guardado (ver más abajo); si no hay nada, empezamos vacío.
let tareas = cargarTareas();

// ===== ELEMENTOS DEL HTML =====

// getElementById busca en la página la etiqueta con ese id (el "DOM" es el árbol de etiquetas)
const formulario = document.getElementById("formulario");
const campo = document.getElementById("nueva-tarea");
const lista = document.getElementById("lista");

// ===== GUARDAR Y CARGAR (localStorage) =====
// localStorage es como un archivo pequeño del navegador: guarda SOLO texto, con un nombre ("tareas").
// Pero nuestro arreglo no es texto, así que lo convertimos:
//   JSON.stringify  -> arreglo a texto (como escribir un struct en un archivo)
//   JSON.parse      -> texto a arreglo (como leerlo del archivo)

// Guarda el arreglo actual en el navegador
function guardarTareas() {
  localStorage.setItem("tareas", JSON.stringify(tareas));
}

// Lee lo guardado y lo devuelve como arreglo (o un arreglo vacío si no hay nada)
function cargarTareas() {
  const texto = localStorage.getItem("tareas"); // devuelve null si todavía no hay nada guardado
  if (texto === null) {
    return [];                                  // primera vez: lista vacía
  }
  return JSON.parse(texto);                     // convierte el texto de vuelta a arreglo
}

// ===== DIBUJAR LA LISTA =====

// Borra lo que haya en pantalla y vuelve a dibujar todas las tareas del arreglo
function mostrarTareas() {
  lista.innerHTML = ""; // vacía la lista en pantalla (no el arreglo)

  // Ciclo for igual que en C++: recorre cada tarea por su posición i
  for (let i = 0; i < tareas.length; i++) {
    const li = document.createElement("li"); // crea una etiqueta <li> nueva
    li.textContent = tareas[i].texto;        // le pone el texto de la tarea

    // Si la tarea está hecha, le agrega la clase "hecha" (en CSS la tacha)
    if (tareas[i].hecha) {
      li.classList.add("hecha");
    }

    // Cuando se da clic en la tarea: cambia hecha entre true y false
    li.addEventListener("click", function () {
      tareas[i].hecha = !tareas[i].hecha; // el ! invierte el valor
      guardarTareas();                    // NUEVO: guarda el cambio
      mostrarTareas();                    // vuelve a dibujar para ver el cambio
    });

    // Botón de borrar
    const botonBorrar = document.createElement("button");
    botonBorrar.textContent = "Borrar";

    // Cuando se da clic en Borrar
    botonBorrar.addEventListener("click", function (evento) {
      evento.stopPropagation(); // evita que este clic cuente también como clic en la tarea (la tacharía)
      tareas.splice(i, 1);      // borra 1 elemento en la posición i (como erase en C++)
      guardarTareas();          // NUEVO: guarda el cambio
      mostrarTareas();
    });

    li.appendChild(botonBorrar); // mete el botón dentro del <li>
    lista.appendChild(li);       // mete el <li> dentro de la lista
  }
}

// ===== AGREGAR TAREAS =====

// Se ejecuta al enviar el formulario (clic en Agregar o tecla Enter)
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault(); // evita que el formulario recargue la página (lo que haría por defecto)

  const texto = campo.value.trim(); // lo escrito, sin espacios al inicio y al final
  if (texto === "") {
    return; // si está vacío, no hace nada (return sale de la función, como en C++)
  }

  tareas.push({ texto: texto, hecha: false }); // agrega la tarea al final (como push_back)
  campo.value = "";                            // limpia la cajita
  guardarTareas();                             // NUEVO: guarda el cambio
  mostrarTareas();                             // dibuja la lista actualizada
});

// ===== ARRANQUE =====
// Dibuja las tareas guardadas apenas abre la página
mostrarTareas();