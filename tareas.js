// ===== tareas.js: lista de tareas guardada en la NUBE (Firestore) =====

// Traemos de firebase.js solo lo que necesitamos
import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy, serverTimestamp
} from "./firebase.js";

// ===== DATOS =====

// Copia local de las tareas, solo para dibujarlas. Cada tarea: { id, texto, hecha }.
// "id" es el identificador que Firestore le da a cada documento (sirve para editarlo o borrarlo).
// OJO: la información "de verdad" ahora vive en la nube; este arreglo es lo último que leímos de allá.
let tareas = [];

// ===== ELEMENTOS DEL HTML =====

const formulario = document.getElementById("formulario");
const campo = document.getElementById("nueva-tarea");
const lista = document.getElementById("lista");

// ===== SESIÓN =====

// Esta página solo es para quien inició sesión. Firebase nos avisa si hay sesión o no.
onAuthStateChanged(auth, async function (usuario) {
  if (!usuario) {
    window.location.href = "index.html"; // sin sesión: te manda al menú (ahí está el login)
    return;
  }
  await actualizar(); // con sesión: carga las tareas de la nube y las dibuja
});

// ===== LEER DE LA NUBE =====

// "async" = función que espera cosas que tardan (internet). "await" = espera el resultado aquí.
async function cargarTareas() {
  try {
    // query = una consulta: "dame los documentos de la colección 'tareas', ordenados por 'creada'"
    const consulta = query(collection(db, "tareas"), orderBy("creada"));
    const resultado = await getDocs(consulta); // pide los documentos a Firestore

    tareas = []; // vacía la copia local
    // Recorremos los documentos con un for, igual que en C++
    for (let i = 0; i < resultado.docs.length; i++) {
      const d = resultado.docs[i];  // un documento
      // d.id = su identificador | d.data() = sus campos (como el contenido del struct)
      tareas.push({ id: d.id, texto: d.data().texto, hecha: d.data().hecha });
    }
  } catch (error) {
    // error.code dice qué pasó. "permission-denied" casi siempre = reglas de Firestore mal puestas
    alert("No se pudieron cargar las tareas: " + error.code);
  }
}

// Lee de la nube y vuelve a dibujar la pantalla
async function actualizar() {
  await cargarTareas();
  mostrarTareas();
}

// ===== DIBUJAR LA LISTA =====

function mostrarTareas() {
  lista.innerHTML = ""; // vacía la lista en pantalla

  for (let i = 0; i < tareas.length; i++) {
    const t = tareas[i]; // atajo a la tarea actual (como una referencia en C++)

    const li = document.createElement("li");
    li.textContent = t.texto;

    if (t.hecha) {
      li.classList.add("hecha"); // en CSS, la clase "hecha" tacha el texto
    }

    // Clic en la tarea: cambia hecha entre true y false EN LA NUBE
    li.addEventListener("click", async function () {
      try {
        // doc(db, "tareas", t.id) = "el documento con ese id dentro de la colección tareas"
        await updateDoc(doc(db, "tareas", t.id), { hecha: !t.hecha }); // actualiza solo ese campo
        await actualizar(); // vuelve a leer y dibujar
      } catch (error) {
        alert("No se pudo actualizar: " + error.code);
      }
    });

    // Botón de borrar
    const botonBorrar = document.createElement("button");
    botonBorrar.textContent = "Borrar";
    botonBorrar.addEventListener("click", async function (evento) {
      evento.stopPropagation(); // evita que este clic cuente también como clic en la tarea
      try {
        await deleteDoc(doc(db, "tareas", t.id)); // borra el documento de la nube
        await actualizar();
      } catch (error) {
        alert("No se pudo borrar: " + error.code);
      }
    });

    li.appendChild(botonBorrar);
    lista.appendChild(li);
  }
}

// ===== AGREGAR TAREAS =====

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault(); // evita que el formulario recargue la página

  const texto = campo.value.trim();
  if (texto === "") {
    return;
  }

  try {
    // addDoc agrega un documento NUEVO a la colección "tareas" (Firestore crea el id solo).
    // serverTimestamp() = "pon aquí la hora del servidor de Google" (sirve para ordenar por antigüedad)
    await addDoc(collection(db, "tareas"), {
      texto: texto,
      hecha: false,
      creada: serverTimestamp()
    });
    campo.value = ""; // limpia la cajita
    await actualizar();
  } catch (error) {
    alert("No se pudo agregar: " + error.code);
  }
});