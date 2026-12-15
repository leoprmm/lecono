// ===== weekl.js: hábitos de la semana con contador (Firestore) =====

import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, doc, deleteDoc, updateDoc, query, orderBy, serverTimestamp
} from "./firebase.js";
import { diasHasta } from "./fechas.js"; // días que faltan para una fecha "AAAA-MM-DD"

// ===== AJUSTES (cámbialos aquí y listo) =====
const DIAS_SEMANA = 7;       // duración de cada ciclo
const BASE_POR_DIA = 0.5;    // clics esperados por día en un hábito recién nacido
const CRECE_POR_DIA = 0.05;  // cuánto sube esa expectativa por cada día activo
const MAXIMO_POR_DIA = 3;    // tope para que no crezca infinito

// Copia local de los hábitos. En C++: struct Habito con
// { id, nombre, conteo, esperado, fechaInicio, fechaCierre }
let habitos = [];

// ===== ELEMENTOS DEL HTML =====
const formulario = document.getElementById("formulario-habito");
const campoNombre = document.getElementById("nombre-habito");
const infoSemana = document.getElementById("info-semana");
const botonNuevaSemana = document.getElementById("boton-nueva-semana");
const lista = document.getElementById("lista-habitos");

// ===== FECHAS Y ALEATORIO =====

// Fecha de dentro de "n" días como texto "AAAA-MM-DD" (n = 0 es hoy). Usa hora local.
function fechaEnDias(n) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + n); // setDate maneja solo el cambio de mes/año
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return anio + "-" + mes + "-" + dia;
}

// El número "esperado" (secreto) de clics para la semana.
// Entre más días activo lleva el hábito, más alto sale. Math.random() = rand() de C++,
// pero da un decimal entre 0 y 1.
function generarEsperado(diasActivo, diasDeLaSemana) {
  let porDia = BASE_POR_DIA + diasActivo * CRECE_POR_DIA;
  if (porDia > MAXIMO_POR_DIA) {
    porDia = MAXIMO_POR_DIA;
  }
  const azar = 0.7 + Math.random() * 0.6; // un factor entre 0.7 y 1.3
  const esperado = Math.round(diasDeLaSemana * porDia * azar);
  return Math.max(1, esperado); // mínimo 1
}

// La fecha de cierre MÁS CERCANA entre todos los botones ("" si no hay botones).
// Los textos "AAAA-MM-DD" se pueden comparar con < y > como si fueran fechas.
function cierreMasCercano() {
  if (habitos.length === 0) {
    return "";
  }
  let menor = habitos[0].fechaCierre;
  for (let i = 1; i < habitos.length; i++) {
    if (habitos[i].fechaCierre < menor) {
      menor = habitos[i].fechaCierre;
    }
  }
  return menor;
}

// ===== SESIÓN =====
onAuthStateChanged(auth, async function (usuario) {
  if (!usuario) {
    window.location.href = "index.html";
    return;
  }
  await actualizar();
});

// ===== LEER DE LA NUBE =====
async function cargarHabitos() {
  try {
    const consulta = query(collection(db, "habitos"), orderBy("creada", "asc"));
    const resultado = await getDocs(consulta);

    habitos = [];
    for (let i = 0; i < resultado.docs.length; i++) {
      const d = resultado.docs[i];
      const datos = d.data();
      habitos.push({
        id: d.id,
        nombre: datos.nombre,
        conteo: datos.conteo,
        esperado: datos.esperado,
        fechaInicio: datos.fechaInicio,
        fechaCierre: datos.fechaCierre
      });
    }
  } catch (error) {
    alert("No se pudieron cargar los hábitos: " + error.code);
  }
}

async function actualizar() {
  await cargarHabitos();
  mostrarHabitos();
}

// ===== DIBUJAR =====
function mostrarHabitos() {
  lista.innerHTML = "";

  // --- Mensaje general de la semana ---
  const cierre = cierreMasCercano();
  let semanaTerminada = false;

  if (cierre === "") {
    infoSemana.textContent = "Agrega tu primer botón para empezar la semana.";
  } else {
    const faltan = diasHasta(cierre);
    if (faltan <= 0) {
      semanaTerminada = true;
      infoSemana.textContent = "🏁 ¡Día de reporte! Mira cómo te fue.";
    } else {
      infoSemana.textContent = "Faltan " + faltan + (faltan === 1 ? " día" : " días") + " para el reporte.";
    }
  }
  botonNuevaSemana.hidden = !semanaTerminada; // solo se ve el día del reporte

  // --- Un <li> por hábito ---
  for (let i = 0; i < habitos.length; i++) {
    const h = habitos[i];
    const terminada = diasHasta(h.fechaCierre) <= 0;
    const diasActivo = Math.max(0, -diasHasta(h.fechaInicio)); // días desde que nació

    const li = document.createElement("li");

    // El botón-contador: cada clic suma 1
    const boton = document.createElement("button");
    boton.classList.add("habito-boton");
    boton.textContent = h.nombre + " · " + h.conteo;
    boton.disabled = terminada; // ya no se puede picar el día del reporte
    boton.addEventListener("click", async function () {
      h.conteo++;          // 1) suma en pantalla al instante...
      mostrarHabitos();
      try {
        await updateDoc(doc(db, "habitos", h.id), { conteo: h.conteo }); // 2) ...y guarda en la nube
      } catch (error) {
        h.conteo--;        // si falló, regresa el número
        mostrarHabitos();
        alert("No se pudo guardar: " + error.code);
      }
    });
    li.appendChild(boton);

    // Info chiquita: días activo
    const info = document.createElement("span");
    info.classList.add("habito-info");
    info.textContent = "Activo hace " + diasActivo + (diasActivo === 1 ? " día" : " días");
    li.appendChild(info);

    // Esperado: secreto hasta el día del reporte
    if (terminada) {
      const reporte = document.createElement("p");
      reporte.classList.add("reporte");
      if (h.conteo >= h.esperado) {
        reporte.classList.add("logrado");
        reporte.textContent = "✅ Le picaste " + h.conteo + " · esperado " + h.esperado;
      } else {
        reporte.classList.add("fallido");
        reporte.textContent = "❌ Le picaste " + h.conteo + " · esperado " + h.esperado;
      }
      li.appendChild(reporte);
    } else {
      const secreto = document.createElement("span");
      secreto.classList.add("habito-info");
      secreto.textContent = "Esperado: ???";
      li.appendChild(secreto);
    }

    // Borrar
    const botonBorrar = document.createElement("button");
    botonBorrar.classList.add("borrar");
    botonBorrar.textContent = "Borrar";
    botonBorrar.addEventListener("click", async function () {
      try {
        await deleteDoc(doc(db, "habitos", h.id));
        await actualizar();
      } catch (error) {
        alert("No se pudo borrar: " + error.code);
      }
    });
    li.appendChild(botonBorrar);

    lista.appendChild(li);
  }
}

// ===== AGREGAR UN BOTÓN =====
formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();

  const nombre = campoNombre.value.trim();
  if (nombre === "") {
    return;
  }

  // Si ya es día de reporte, primero hay que cerrar la semana
  const cierreActual = cierreMasCercano();
  if (cierreActual !== "" && diasHasta(cierreActual) <= 0) {
    alert("Es día de reporte: primero toca 'Empezar nueva semana'.");
    return;
  }

  // Si ya hay botones, el nuevo hereda la fecha del más cercano (así todos llegan al día 0 juntos).
  // Si es el primero, arranca con 7 días completos.
  let fechaCierre = fechaEnDias(DIAS_SEMANA);
  if (cierreActual !== "") {
    fechaCierre = cierreActual;
  }
  const diasDeLaSemana = diasHasta(fechaCierre); // 7 si nace hoy, menos si es a mitad de semana

  try {
    await addDoc(collection(db, "habitos"), {
      nombre: nombre,
      conteo: 0,
      esperado: generarEsperado(0, diasDeLaSemana),
      fechaInicio: fechaEnDias(0),
      fechaCierre: fechaCierre,
      creada: serverTimestamp()
    });
    formulario.reset();
    await actualizar();
  } catch (error) {
    alert("No se pudo agregar: " + error.code);
  }
});

// ===== NUEVA SEMANA =====
// Reinicia los contadores, crea un esperado nuevo (más alto si el hábito ya es viejo)
// y pone una fecha de cierre nueva, igual para todos.
botonNuevaSemana.addEventListener("click", async function () {
  const nuevoCierre = fechaEnDias(DIAS_SEMANA);
  try {
    for (let i = 0; i < habitos.length; i++) {
      const h = habitos[i];
      const diasActivo = Math.max(0, -diasHasta(h.fechaInicio));
      await updateDoc(doc(db, "habitos", h.id), {
        conteo: 0,
        esperado: generarEsperado(diasActivo, DIAS_SEMANA),
        fechaCierre: nuevoCierre
      });
    }
    await actualizar();
  } catch (error) {
    alert("No se pudo reiniciar la semana: " + error.code);
  }
});