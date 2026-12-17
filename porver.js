// ===== porver.js: lista "Por ver" dentro de Películas =====
// Se carga como un script aparte en peliculas.html (no hay que tocar peliculas.js).
// En la nube: porver/{id} -> { titulo, creada }
import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, doc, deleteDoc, serverTimestamp
} from "./firebase.js";
import { marcarBorrar } from "./ui.js";

const formulario = document.getElementById("formulario-porver");
const campo = document.getElementById("titulo-porver");
const lista = document.getElementById("lista-porver");
const contador = document.getElementById("contador-porver");
let items = []; // { id, titulo }

onAuthStateChanged(auth, function (usuario) {
  if (usuario) { cargar(); }
});

async function cargar() {
  try {
    const res = await getDocs(collection(db, "porver"));
    items = res.docs.map(function (d) {
      const x = d.data();
      return { id: d.id, titulo: x.titulo || "", creada: x.creada && x.creada.toMillis ? x.creada.toMillis() : 0 };
    });
    items.sort(function (a, b) { return a.creada - b.creada; }); // la más vieja primero (la que lleva más esperando)
    dibujar();
  } catch (error) {
    alert("No se pudo cargar «Por ver»: " + error.code);
  }
}

function dibujar() {
  contador.textContent = items.length; // numerito en el título del desplegable
  lista.innerHTML = "";
  items.forEach(function (it) {
    const li = document.createElement("li");
    const t = document.createElement("strong");
    t.textContent = it.titulo;
    li.appendChild(t);

    // "Ya la vi": copia el título al formulario de abajo para que solo pongas calificación
    const ya = document.createElement("button");
    ya.type = "button";
    ya.textContent = "Ya la vi";
    ya.addEventListener("click", function () {
      document.getElementById("titulo").value = it.titulo;
      document.getElementById("titulo").scrollIntoView({ behavior: "smooth", block: "center" });
      document.getElementById("calificacion").focus();
    });
    li.appendChild(ya);

    const borrar = document.createElement("button");
    borrar.type = "button";
    marcarBorrar(borrar, "Quitar de la lista");
    borrar.addEventListener("click", async function () {
      try { await deleteDoc(doc(db, "porver", it.id)); await cargar(); }
      catch (error) { alert("No se pudo: " + error.code); }
    });
    li.appendChild(borrar);
    lista.appendChild(li);
  });
  if (items.length === 0) {
    const v = document.createElement("li");
    v.classList.add("vacio");
    v.textContent = "Nada por ver todavía.";
    lista.appendChild(v);
  }
}

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  const titulo = campo.value.trim();
  if (titulo === "") { return; }
  try {
    await addDoc(collection(db, "porver"), { titulo: titulo, creada: serverTimestamp() });
    formulario.reset();
    await cargar();
  } catch (error) { alert("No se pudo guardar: " + error.code); }
});

// Cuando guardas una película (formulario de abajo) con el mismo título que una de "Por ver",
// esa se quita sola de la lista. Esperamos 1.5 s para dejar que peliculas.js termine de guardar.
document.getElementById("formulario-pelicula").addEventListener("submit", function () {
  const titulo = document.getElementById("titulo").value.trim().toLowerCase();
  const coincide = items.filter(function (it) { return it.titulo.trim().toLowerCase() === titulo; });
  if (coincide.length === 0) { return; }
  setTimeout(async function () {
    for (let i = 0; i < coincide.length; i++) {
      try { await deleteDoc(doc(db, "porver", coincide[i].id)); } catch (e) { /* no pasa nada */ }
    }
    cargar();
  }, 1500);
});

// Refrescar al volver a la página (y cuando la nube trae algo nuevo)
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && auth.currentUser) { cargar(); }
});
