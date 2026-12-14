// ===== pendientes.js: pendientes con fecha de entrega, guardados en la NUBE (Firestore) =====

// Traemos de firebase.js lo que necesitamos
import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy, serverTimestamp
} from "./firebase.js";

// Traemos las funciones de fechas que escribimos en fechas.js
import { fechaDeHoy, formatearFecha, diasHasta, textoPlazo } from "./fechas.js";

// ===== DATOS =====

// Copia local de los pendientes, solo para dibujarlos.
// Cada uno: { id, texto, fecha, hecha }. En C++: struct Pendiente { string texto; string fecha; bool hecha; }
let pendientes = [];

// ===== ELEMENTOS DEL HTML =====

const formulario = document.getElementById("formulario-pendiente");
const campoTexto = document.getElementById("texto-pendiente");
const campoFecha = document.getElementById("fecha-entrega");
const lista = document.getElementById("lista-pendientes");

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

async function cargarPendientes() {
  try {
    // orderBy("fecha"): del que vence primero al que vence después.
    // Las fechas "AAAA-MM-DD" se ordenan bien como texto (el año va primero)
    const consulta = query(collection(db, "pendientes"), orderBy("fecha"));
    const resultado = await getDocs(consulta);

    const sinHacer = []; // los que faltan por hacer
    const hechos = [];   // los ya terminados

    for (let i = 0; i < resultado.docs.length; i++) {
      const d = resultado.docs[i];
      const datos = d.data();
      const pendiente = { id: d.id, texto: datos.texto, fecha: datos.fecha, hecha: datos.hecha };

      if (pendiente.hecha) {
        hechos.push(pendiente);
      } else {
        sinHacer.push(pendiente);
      }
    }

    // concat pega un arreglo detrás de otro: primero los pendientes, al final los terminados
    pendientes = sinHacer.concat(hechos);
  } catch (error) {
    alert("No se pudieron cargar los pendientes: " + error.code);
  }
}

// Lee de la nube y vuelve a dibujar
async function actualizar() {
  await cargarPendientes();
  mostrarPendientes();
}

// ===== DIBUJAR LA LISTA =====

function mostrarPendientes() {
  lista.innerHTML = ""; // vacía la lista en pantalla

  for (let i = 0; i < pendientes.length; i++) {
    const p = pendientes[i]; // atajo al pendiente actual

    const li = document.createElement("li");
    if (p.hecha) {
      li.classList.add("hecha"); // en CSS, la clase "hecha" tacha el texto
    }

    // Columna de la izquierda: el texto arriba y el plazo abajo
    const info = document.createElement("div");
    info.classList.add("pendiente-info");

    const texto = document.createElement("strong");
    texto.textContent = p.texto; // textContent (y no innerHTML): el texto nunca se ejecuta como código

    const plazo = document.createElement("span");
    plazo.classList.add("plazo");

    if (p.hecha) {
      plazo.textContent = "Hecho · entrega " + formatearFecha(p.fecha);
    } else {
      // Según los días que faltan, le ponemos una clase para colorearlo en CSS
      const dias = diasHasta(p.fecha);
      if (dias < 0) {
        plazo.classList.add("vencido"); // ya pasó la fecha: rojo
      } else if (dias === 0) {
        plazo.classList.add("hoy");     // vence hoy: ámbar
      }
      plazo.textContent = textoPlazo(p.fecha) + " · " + formatearFecha(p.fecha);
    }

    info.appendChild(texto);
    info.appendChild(plazo);
    li.appendChild(info);

    // Clic en el pendiente: marcar / desmarcar como hecho (se guarda en la nube)
    li.addEventListener("click", async function () {
      try {
        await updateDoc(doc(db, "pendientes", p.id), { hecha: !p.hecha });
        await actualizar();
      } catch (error) {
        alert("No se pudo actualizar: " + error.code);
      }
    });

    // Botón de borrar
    const botonBorrar = document.createElement("button");
    botonBorrar.textContent = "Borrar";
    botonBorrar.addEventListener("click", async function (evento) {
      evento.stopPropagation(); // evita que el clic cuente también como clic en el pendiente
      try {
        await deleteDoc(doc(db, "pendientes", p.id));
        await actualizar();
      } catch (error) {
        alert("No se pudo borrar: " + error.code);
      }
    });

    li.appendChild(botonBorrar);
    lista.appendChild(li);
  }
}

// ===== AGREGAR PENDIENTES =====

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault(); // evita que el formulario recargue la página

  const texto = campoTexto.value.trim();
  const fecha = campoFecha.value || fechaDeHoy(); // si la fecha quedó vacía, usa la de hoy

  if (texto === "") {
    return;
  }

  try {
    await addDoc(collection(db, "pendientes"), {
      texto: texto,
      fecha: fecha,              // fecha de entrega (texto "AAAA-MM-DD")
      hecha: false,
      creada: serverTimestamp()  // hora del servidor (cuándo lo agregaste)
    });
    formulario.reset();               // limpia los campos...
    campoFecha.value = fechaDeHoy();  // ...y reset() también borra la fecha, así que la ponemos otra vez
    await actualizar();
  } catch (error) {
    alert("No se pudo agregar: " + error.code);
  }
});

// ===== REFRESCAR AL VOLVER A LA PÁGINA =====
// Si dejas la página abierta (o el iPhone la "congela") y agregas algo desde otro dispositivo,
// al volver a esta pestaña se vuelve a leer la nube.
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && auth.currentUser) {
    actualizar();
  }
});

// ===== ARRANQUE =====
// Al abrir la página, el calendario ya trae la fecha de hoy
campoFecha.value = fechaDeHoy();