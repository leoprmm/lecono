// Arreglo de tareas (como un vector<Tarea> en C++)
let tareas = [];

// Buscar los elementos del HTML por su id
const formulario = document.getElementById("formulario");
const campo = document.getElementById("nueva-tarea");
const lista = document.getElementById("lista");

// Dibuja todas las tareas en la pantalla
function mostrarTareas() {
  lista.innerHTML = "";

  for (let i = 0; i < tareas.length; i++) {
    const li = document.createElement("li");
    li.textContent = tareas[i].texto;

    if (tareas[i].hecha) {
      li.classList.add("hecha");
    }

    // Clic en la tarea: tachar / destachar
    li.addEventListener("click", function () {
      tareas[i].hecha = !tareas[i].hecha;
      mostrarTareas();
    });

    // Botón de borrar
    const botonBorrar = document.createElement("button");
    botonBorrar.textContent = "Borrar";
    botonBorrar.addEventListener("click", function (evento) {
      evento.stopPropagation();
      tareas.splice(i, 1);
      mostrarTareas();
    });

    li.appendChild(botonBorrar);
    lista.appendChild(li);
  }
}

// Al enviar el formulario (botón Agregar o Enter)
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const texto = campo.value.trim();
  if (texto === "") {
    return;
  }

  tareas.push({ texto: texto, hecha: false });
  campo.value = "";
  mostrarTareas();
});