// ===== DATOS =====

// Arreglo de películas. Cada una es un objeto { titulo, calificacion, resena }.
// En C++ sería: struct Pelicula { string titulo; int calificacion; string resena; };
// y el arreglo: vector<Pelicula> peliculas;
// Al arrancar CARGAMOS lo que haya guardado (si no hay nada, queda vacío).
let peliculas = cargarPeliculas();

// ===== ELEMENTOS DEL HTML =====

// getElementById busca en la página la etiqueta con ese id
const formulario = document.getElementById("formulario-pelicula");
const campoTitulo = document.getElementById("titulo");
const campoCalificacion = document.getElementById("calificacion");
const campoResena = document.getElementById("resena");
const lista = document.getElementById("lista-peliculas");

// ===== GUARDAR Y CARGAR (localStorage) =====
// Igual que en Tareas, pero con otro nombre ("peliculas") para no mezclar los datos.

// Convierte el arreglo a texto (JSON) y lo guarda en el navegador
function guardarPeliculas() {
  localStorage.setItem("peliculas", JSON.stringify(peliculas));
}

// Lee el texto guardado y lo convierte de vuelta a arreglo
function cargarPeliculas() {
  const texto = localStorage.getItem("peliculas"); // null si todavía no hay nada guardado
  if (texto === null) {
    return [];                                     // primera vez: lista vacía
  }
  return JSON.parse(texto);                        // texto -> arreglo
}

// ===== DIBUJAR LA LISTA =====

// Borra lo que haya en pantalla y dibuja todas las películas del arreglo
function mostrarPeliculas() {
  lista.innerHTML = ""; // vacía la lista en pantalla (no el arreglo)

  // Ciclo for igual que en C++
  for (let i = 0; i < peliculas.length; i++) {
    // "p" es un atajo a la película actual. En JS los objetos se manejan por referencia,
    // como una referencia en C++: Pelicula& p = peliculas[i];
    const p = peliculas[i];

    const li = document.createElement("li"); // crea un <li> nuevo para esta película

    // --- Renglón de arriba: título a la izquierda, estrellas a la derecha ---
    const cabecera = document.createElement("div");
    cabecera.classList.add("pelicula-cabecera"); // clase para darle estilo en CSS

    const titulo = document.createElement("strong"); // <strong> = texto en negritas
    // Usamos textContent (y no innerHTML): si alguien escribe código raro, se muestra como texto
    // y no se ejecuta. Es un buen hábito de seguridad.
    titulo.textContent = p.titulo;

    const estrellas = document.createElement("span");
    estrellas.classList.add("estrellas");
    // "★".repeat(4) da "★★★★". Es como un for que concatena el texto n veces.
    // Rellenamos con estrellas vacías hasta completar 5.
    estrellas.textContent = "★".repeat(p.calificacion) + "☆".repeat(5 - p.calificacion);

    cabecera.appendChild(titulo);    // mete el título dentro de la cabecera
    cabecera.appendChild(estrellas); // y las estrellas
    li.appendChild(cabecera);        // mete la cabecera dentro del <li>

    // --- Reseña: solo se dibuja si la persona escribió algo ---
    // !== es la comparación "distinto de" estricta (como != en C++)
    if (p.resena !== "") {
      const resena = document.createElement("p");
      resena.classList.add("resena");
      resena.textContent = p.resena;
      li.appendChild(resena);
    }

    // --- Botón de borrar ---
    const botonBorrar = document.createElement("button");
    botonBorrar.textContent = "Borrar";
    botonBorrar.addEventListener("click", function () {
      peliculas.splice(i, 1); // borra 1 elemento en la posición i (como erase en C++)
      guardarPeliculas();     // guarda el cambio
      mostrarPeliculas();     // vuelve a dibujar la lista
    });
    li.appendChild(botonBorrar);

    lista.appendChild(li); // mete la película completa en la lista de la página
  }
}

// ===== AGREGAR PELÍCULAS =====

// Se ejecuta al enviar el formulario (clic en el botón o tecla Enter)
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault(); // evita que el formulario recargue la página

  const titulo = campoTitulo.value.trim(); // texto sin espacios al inicio/final

  // El <select> entrega la opción como TEXTO ("4"); Number() la convierte a número (4)
  const calificacion = Number(campoCalificacion.value);

  // La reseña puede quedar vacía: en ese caso se guarda "" (texto vacío)
  const resena = campoResena.value.trim();

  // Validación extra por si el navegador dejó pasar algo raro
  if (titulo === "" || calificacion < 1 || calificacion > 5) {
    return; // sale de la función sin guardar nada
  }

  // unshift agrega al INICIO del arreglo (push agrega al final).
  // Así la película más reciente sale hasta arriba. En C++: peliculas.insert(peliculas.begin(), x)
  peliculas.unshift({ titulo: titulo, calificacion: calificacion, resena: resena });

  formulario.reset(); // limpia todos los campos del formulario de un jalón
  guardarPeliculas(); // guarda
  mostrarPeliculas(); // dibuja
});

// ===== ARRANQUE =====
// Dibuja las películas guardadas apenas se abre la página
mostrarPeliculas();