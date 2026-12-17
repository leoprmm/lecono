// ===== peliculas.js: películas guardadas en la NUBE (Firestore) =====

// Traemos de firebase.js solo lo que necesitamos
import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, doc, deleteDoc, query, orderBy, serverTimestamp
} from "./firebase.js";
import { darXP } from "./perfil.js";
import { marcarBorrar } from "./ui.js";
// ===== DATOS =====

// Copia local de las películas, solo para dibujarlas.
// Cada una: { id, titulo, calificacion, fecha, resena }.
// En C++: struct Pelicula con un campo extra "id". La fecha es un texto "AAAA-MM-DD".
let peliculas = [];

// ===== ELEMENTOS DEL HTML =====

const formulario = document.getElementById("formulario-pelicula");
const campoTitulo = document.getElementById("titulo");
const campoCalificacion = document.getElementById("calificacion");
const campoFecha = document.getElementById("fecha");   // NUEVO: el calendario
const campoResena = document.getElementById("resena");
const lista = document.getElementById("lista-peliculas");

// ===== FECHAS =====

// NUEVO: devuelve la fecha de HOY como texto "AAAA-MM-DD" (el formato que usa <input type="date">).
// Usamos la hora LOCAL (de tu zona). No usamos toISOString() porque ese da la fecha en hora UTC,
// y en México, después de las 6 pm, ya daría el día siguiente.
function fechaDeHoy() {
  const ahora = new Date();                                    // fecha y hora actuales
  const anio = ahora.getFullYear();                            // 2026
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");   // los meses van de 0 a 11, por eso +1; padStart agrega un 0 a la izquierda ("5" -> "05")
  const dia = String(ahora.getDate()).padStart(2, "0");        // día del mes con 2 dígitos
  return anio + "-" + mes + "-" + dia;                         // "2026-12-14"
}

// NUEVO: convierte "2026-12-14" en "14/12/2026" para mostrarla más natural.
// split("-") corta el texto en cada guion y devuelve un arreglo (como strtok en C):
// "2026-12-14" -> ["2026", "12", "14"]
function formatearFecha(texto) {
  const partes = texto.split("-");
  return partes[2] + "/" + partes[1] + "/" + partes[0]; // día/mes/año
}

// ===== SESIÓN =====

// Si no hay sesión iniciada, te manda al menú (ahí está el login)
onAuthStateChanged(auth, async function (usuario) {
  if (!usuario) {
    window.location.href = "index.html";
    return;
  }
  await actualizar();
});

// ===== LEER DE LA NUBE =====

async function cargarPeliculas() {
  try {
    // "desc" = descendente: la película agregada más recientemente primero
    // (Se lee la colección completa y se ordena aquí: así la lectura se puede guardar en caché y abre al instante)
    const resultado = await getDocs(collection(db, "peliculas"));
    const orden = resultado.docs.slice().sort(function (a, b) {
      const ta = a.data().creada, tb = b.data().creada;
      return (tb && tb.toMillis ? tb.toMillis() : Infinity) - (ta && ta.toMillis ? ta.toMillis() : Infinity); // las que aún no tienen hora (recién guardadas) arriba
    });
    resultado.docs = orden;

    peliculas = [];
    for (let i = 0; i < resultado.docs.length; i++) {
      const d = resultado.docs[i];   // un documento (un registro)
      const datos = d.data();        // sus campos
      peliculas.push({
        id: d.id,
        titulo: datos.titulo,
        calificacion: datos.calificacion,
        // NUEVO: las películas que guardaste ANTES de esta versión no tienen fecha.
        // "datos.fecha || ''" significa: usa datos.fecha; si no existe, usa texto vacío.
        fecha: datos.fecha || "",
        resena: datos.resena
      });
    }
  } catch (error) {
    alert("No se pudieron cargar las películas: " + error.code);
  }
}

// Lee de la nube y vuelve a dibujar
async function actualizar() {
  await cargarPeliculas();
  mostrarPeliculas();
}

// ===== DIBUJAR LA LISTA =====

function mostrarPeliculas() {
  lista.innerHTML = ""; // vacía la lista en pantalla

  for (let i = 0; i < peliculas.length; i++) {
    const p = peliculas[i]; // atajo a la película actual
    const li = document.createElement("li");

    // --- Renglón de arriba: título a la izquierda, estrellas a la derecha ---
    const cabecera = document.createElement("div");
    cabecera.classList.add("pelicula-cabecera");

    const titulo = document.createElement("strong");
    titulo.textContent = p.titulo; // textContent (y no innerHTML) = seguro: el texto nunca se ejecuta como código

    const estrellas = document.createElement("span");
    estrellas.classList.add("estrellas");
    // "★".repeat(4) = "★★★★"; rellenamos con vacías hasta completar 5
    estrellas.textContent = "★".repeat(p.calificacion) + "☆".repeat(5 - p.calificacion);

    cabecera.appendChild(titulo);
    cabecera.appendChild(estrellas);
    li.appendChild(cabecera);

    // --- NUEVO: fecha en que la viste (solo si la película tiene fecha guardada) ---
    if (p.fecha !== "") {
      const fecha = document.createElement("span");
      fecha.classList.add("fecha");
      fecha.textContent = "Vista el " + formatearFecha(p.fecha);
      li.appendChild(fecha);
    }

    // --- Reseña: solo se dibuja si se escribió algo ---
    if (p.resena !== "") {
      const resena = document.createElement("p");
      resena.classList.add("resena");
      resena.textContent = p.resena;
      li.appendChild(resena);
    }

    // --- Botón de borrar ---
    const botonBorrar = document.createElement("button");
    marcarBorrar(botonBorrar, "Borrar película");
    botonBorrar.addEventListener("click", async function () {
      try {
        await deleteDoc(doc(db, "peliculas", p.id)); // borra el documento de la nube
        await actualizar();
      } catch (error) {
        alert("No se pudo borrar: " + error.code);
      }
    });
    li.appendChild(botonBorrar);

    lista.appendChild(li);
  }
}

// ===== AGREGAR PELÍCULAS =====

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault(); // evita que el formulario recargue la página

  const titulo = campoTitulo.value.trim();
  const calificacion = Number(campoCalificacion.value); // el <select> da texto ("4"); Number() lo vuelve número
  const resena = campoResena.value.trim();              // puede quedar vacía (""): la reseña es opcional

  // NUEVO: si borraste la fecha del calendario, usamos la de hoy para que toda película tenga fecha.
  // "a || b" = usa a; si a está vacío, usa b.
  const fecha = campoFecha.value || fechaDeHoy();

  if (titulo === "" || calificacion < 1 || calificacion > 5) {
    return; // datos inválidos: no guarda nada
  }

  try {
    // addDoc crea un documento NUEVO en la colección "peliculas"
    await addDoc(collection(db, "peliculas"), {
      titulo: titulo,
      calificacion: calificacion,
      fecha: fecha,              // NUEVO: la fecha en que la viste (texto "AAAA-MM-DD")
      resena: resena,
      creada: serverTimestamp()  // hora del servidor (cuándo la agregaste); sirve para ordenar
    });
    darXP(resena ? "peliculaConResena" : "pelicula");
    formulario.reset();                  // limpia todos los campos...
    campoFecha.value = fechaDeHoy();     // NUEVO: ...y reset() también borra la fecha, así que la volvemos a poner
    await actualizar();
  } catch (error) {
    alert("No se pudo agregar: " + error.code);
  }
});

// ===== ARRANQUE =====
// NUEVO: al abrir la página, el calendario ya trae la fecha de hoy
campoFecha.value = fechaDeHoy();

// Refrescar al volver a la página (y cuando la nube trae algo nuevo)
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && auth.currentUser) { actualizar(); }
});
