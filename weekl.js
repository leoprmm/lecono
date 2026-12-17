// ===== weekl.js: hábitos como JUEGO con meta oculta (Firestore) =====
// Cómo se juega:
//  - Cada hábito tiene un botón. "diario" = una vez al día. "multiple" = las veces que quieras.
//  - Cada hábito tiene una META OCULTA ("esperado"). No la ves hasta el día de reporte (7 días después).
//  - El día de reporte se compara lo que hiciste contra lo esperado: ✅ si lo igualaste o superaste, ❌ si no.
//  - Al empezar la siguiente semana, la meta se recalcula según cómo te fue en las semanas pasadas.
//
// En la nube:
//   habitos/{id} -> { nombre, tipo, conteo, esperado, ultimoDia, creada }
//   semanas/{id} -> { inicio, cierre, abierta, creada, (al cerrar:) resultados[], ganadas, total }

import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, serverTimestamp
} from "./firebase.js";
import { fechaDeHoy, fechaEnDias, formatearFecha, diasHasta } from "./fechas.js";
import { darXP, XP } from "./perfil.js"; // NUEVO: experiencia y monedas
import { marcarBorrar } from "./ui.js";

// ===== AJUSTES DEL JUEGO (cámbialos a tu gusto) =====
const DIAS_SEMANA = 7;
const BASE_DIARIO = 3;      // meta de arranque (veces en la semana) para hábitos de 1 vez al día
const BASE_MULTIPLE = 5;    // meta de arranque para hábitos de varias veces
const CRECE_DIARIO = 1.15;  // si superaste la meta, la próxima crece 15%... (pero máx. 7 por semana)
const CRECE_MULTIPLE = 1.3; // ...en los "multiple" crece 30%, porque no tienen tope

// Mensajitos del reporte (se elige uno al azar)
const MSJ_GANAS = ["¡Es todo, we! 🔥", "Te mereces un gustito, pa 🍦", "Semana de campeón 🏆", "Eso, a este paso eres otro 😎"];
const MSJ_PIERDES = ["Na w GG, te fuiste HUEVON 💀", "Semana floja... la que sigue sí 😬", "El sillón ganó esta semana 🛋️", "Ni modo, se vale... pero ya no tanto 😅"];
const MSJ_MEDIO = ["Ahí la llevas, a apretar un poquito 💪", "A medias: ni tan mal ni tan bien 🤏"];
const GUSTITOS = ["un helado 🍦", "un capítulo sin culpa 📺", "una siesta 😴", "tu snack favorito 🍫", "una partida sin culpa 🎮"];

// ===== DATOS =====
let habitos = [];      // { id, nombre, tipo, conteo, esperado, ultimoDia }
let semana = null;     // semana abierta { id, inicio, cierre }
let historial = [];    // semanas cerradas, la más reciente primero
let reporteVisible = false;

// ===== ELEMENTOS =====
const infoSemana = document.getElementById("info-semana");
const cuadroReporte = document.getElementById("reporte");
const botonReporte = document.getElementById("boton-reporte");
const botonNueva = document.getElementById("boton-nueva-semana");
const formulario = document.getElementById("formulario-habito");
const campoNombre = document.getElementById("nombre-habito");
const campoTipo = document.getElementById("tipo-habito");
const lista = document.getElementById("lista-habitos");
const listaHistorial = document.getElementById("historial");

function elegir(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

// ===== META OCULTA =====
// Calcula la meta de un hábito para la semana que empieza, mirando las semanas pasadas.
function calcularEsperado(nombre, tipo) {
  const buscado = nombre.toLowerCase();
  // Resultados de este hábito en semanas cerradas (de la más reciente a la más vieja)
  const previos = [];
  for (let i = 0; i < historial.length; i++) {
    const rs = historial[i].resultados || [];
    for (let j = 0; j < rs.length; j++) {
      if ((rs[j].nombre || "").toLowerCase() === buscado) {
        previos.push(rs[j]);
      }
    }
  }
  const tope = tipo === "diario" ? DIAS_SEMANA : 9999;
  let esperado;

  if (previos.length === 0) {
    esperado = tipo === "diario" ? BASE_DIARIO : BASE_MULTIPLE; // primera vez: meta base
  } else {
    // Promedio de lo que hiciste las últimas 3 semanas
    const ult = previos.slice(0, 3);
    let suma = 0;
    ult.forEach(function (r) { suma += r.conteo; });
    const promedio = suma / ult.length;
    const reciente = previos[0];
    if (reciente.conteo >= reciente.esperado) {
      // Ganaste la última: la meta SUBE (más en "multiple")
      const factor = tipo === "diario" ? CRECE_DIARIO : CRECE_MULTIPLE;
      esperado = Math.ceil(Math.max(promedio, reciente.esperado) * factor);
    } else {
      // Perdiste la última: la meta no sube; se acerca a lo que de verdad haces
      esperado = Math.round(Math.max(promedio, reciente.esperado * 0.8));
    }
  }
  // Toque de misterio: a veces ±1 para que no sea tan predecible (nunca bajo 1)
  esperado += Math.floor(Math.random() * 3) - 1;
  return Math.max(1, Math.min(tope, esperado));
}

// ===== SESIÓN =====
onAuthStateChanged(auth, async function (usuario) {
  if (!usuario) {
    window.location.href = "index.html";
    return;
  }
  await actualizar();
});

// ===== CARGAR =====
async function cargar() {
  try {
    const resH = await getDocs(collection(db, "habitos"));
    habitos = resH.docs.map(function (d) {
      const x = d.data();
      return {
        id: d.id, nombre: x.nombre || "", tipo: x.tipo === "multiple" ? "multiple" : "diario",
        conteo: Number(x.conteo) || 0, esperado: Number(x.esperado) || 1, ultimoDia: x.ultimoDia || "",
        creada: x.creada && x.creada.toMillis ? x.creada.toMillis() : 0
      };
    });
    habitos.sort(function (a, b) { return a.creada - b.creada; });

    const resS = await getDocs(collection(db, "semanas"));
    semana = null;
    historial = [];
    resS.docs.forEach(function (d) {
      const x = d.data();
      const s = { id: d.id, inicio: x.inicio || "", cierre: x.cierre || "", resultados: x.resultados || [],
                  ganadas: x.ganadas || 0, total: x.total || 0 };
      if (x.abierta === true) { semana = s; } else { historial.push(s); }
    });
    historial.sort(function (a, b) { return a.inicio < b.inicio ? 1 : -1; }); // la más reciente primero

    // Si no hay semana abierta, abrimos una desde hoy
    if (semana === null) {
      const inicio = fechaDeHoy();
      const cierre = fechaEnDias(DIAS_SEMANA);
      const ref = await addDoc(collection(db, "semanas"), { inicio: inicio, cierre: cierre, abierta: true, creada: serverTimestamp() });
      semana = { id: ref.id, inicio: inicio, cierre: cierre, resultados: [] };
    }
    return true;
  } catch (error) {
    alert("No se pudo cargar Weekl: " + error.code);
    return false;
  }
}

async function actualizar() {
  if (await cargar()) {
    dibujar();
  }
}

// ¿Ya llegó el día de reporte? (diasHasta = días que faltan para esa fecha; 0 o menos = ya es hoy o pasó)
function esDiaDeReporte() {
  return diasHasta(semana.cierre) <= 0;
}

// ===== DIBUJAR =====
function dibujar() {
  const reporte = esDiaDeReporte();
  const faltan = Math.max(0, diasHasta(semana.cierre));
  infoSemana.textContent = reporte
    ? "¡Día de reporte! Tu semana terminó el " + formatearFecha(semana.cierre)
    : "Semana del " + formatearFecha(semana.inicio) + " · faltan " + faltan + (faltan === 1 ? " día" : " días") + " para el reporte";

  botonReporte.hidden = !(reporte && habitos.length > 0 && !reporteVisible);
  botonNueva.hidden = !reporte;
  cuadroReporte.hidden = !reporteVisible;

  // ----- Hábitos -----
  lista.innerHTML = "";
  const hoy = fechaDeHoy();
  habitos.forEach(function (h) {
    const li = document.createElement("li");
    li.classList.add("renglon");

    const nombre = document.createElement("strong");
    nombre.textContent = h.nombre + (h.tipo === "diario" ? "  · 1 vez al día" : "  · varias veces");
    li.appendChild(nombre);

    const cuenta = document.createElement("div");
    cuenta.classList.add("resumen-grande");
    // Solo se ve lo que llevas. La meta sale "???" hasta el reporte.
    cuenta.textContent = h.conteo + "  / ???";
    li.appendChild(cuenta);

    const acciones = document.createElement("div");
    acciones.classList.add("acciones");

    if (h.tipo === "diario") {
      const hechoHoy = h.ultimoDia === hoy;
      acciones.appendChild(boton(hechoHoy ? "✅ Hecho hoy (deshacer)" : "Marcar hoy", async function () {
        if (hechoHoy) {
          await updateDoc(doc(db, "habitos", h.id), { conteo: Math.max(0, h.conteo - 1), ultimoDia: "" });
        } else {
          await updateDoc(doc(db, "habitos", h.id), { conteo: h.conteo + 1, ultimoDia: hoy });
          // NUEVO: XP por marcarlo; tope de 1 vez por día por cada hábito (así deshacer y volver a marcar no repite el premio)
          darXP("weeklDiario", 1, { claveCap: "diario" + h.id, limite: 1 });
        }
        await actualizar();
      }));
    } else {
      acciones.appendChild(boton("+1", async function () {
        h.conteo += 1;                 // actualiza en pantalla al instante...
        cuenta.textContent = h.conteo + "  / ???";
        await updateDoc(doc(db, "habitos", h.id), { conteo: h.conteo }); // ...y guarda en la nube
        darXP("weeklMultiple"); // NUEVO: XP chiquito (máx. 10 veces al día)
      }));
      acciones.appendChild(boton("−1", async function () {
        if (h.conteo === 0) { return; }
        h.conteo -= 1;
        cuenta.textContent = h.conteo + "  / ???";
        await updateDoc(doc(db, "habitos", h.id), { conteo: h.conteo });
      }));
    }
    acciones.appendChild(marcarBorrar(boton("Borrar", async function () {
      if (!confirm("¿Borrar el hábito «" + h.nombre + "»?")) { return; }
      await deleteDoc(doc(db, "habitos", h.id));
      await actualizar();
    }), "Borrar hábito"));
    li.appendChild(acciones);
    lista.appendChild(li);
  });
  if (habitos.length === 0) {
    const v = document.createElement("li");
    v.classList.add("vacio");
    v.textContent = "Agrega tu primer hábito arriba.";
    lista.appendChild(v);
  }

  // ----- Historial -----
  listaHistorial.innerHTML = "";
  let racha = 0, contando = true;
  historial.forEach(function (s) {
    const gano = s.total > 0 && s.ganadas * 2 >= s.total; // semana ganada = al menos la mitad de los hábitos cumplidos
    if (contando && gano) { racha++; } else { contando = false; }
    const li = document.createElement("li");
    li.classList.add("renglon");
    li.textContent = formatearFecha(s.inicio) + " → " + formatearFecha(s.cierre) + " · " + s.ganadas + "/" + s.total + (gano ? " ✅" : " ❌");
    listaHistorial.appendChild(li);
  });
  if (historial.length === 0) {
    const v = document.createElement("li");
    v.classList.add("vacio");
    v.textContent = "Aún no hay semanas cerradas.";
    listaHistorial.appendChild(v);
  } else if (racha > 0) {
    const r = document.createElement("li");
    r.classList.add("vacio");
    r.textContent = "🔥 Racha de semanas ganadas: " + racha;
    listaHistorial.insertBefore(r, listaHistorial.firstChild);
  }
}

function boton(texto, accion) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = texto;
  b.addEventListener("click", async function () {
    try { await accion(); } catch (error) { alert("No se pudo: " + (error.code || error.message)); }
  });
  return b;
}

// ===== REPORTE =====
botonReporte.addEventListener("click", function () {
  let ganadas = 0;
  cuadroReporte.innerHTML = "";
  habitos.forEach(function (h) {
    const ok = h.conteo >= h.esperado;
    if (ok) { ganadas++; }
    const l = document.createElement("div");
    const diferencia = h.conteo - h.esperado;
    l.textContent = (ok ? "✅ " : "❌ ") + h.nombre + ": hiciste " + h.conteo + ", se esperaba " + h.esperado +
                    (diferencia > 0 ? " (+" + diferencia + ")" : "");
    cuadroReporte.appendChild(l);
  });
  const total = habitos.length;
  const proporcion = ganadas / total;
  const mensaje = proporcion >= 0.75 ? elegir(MSJ_GANAS) : (proporcion >= 0.4 ? elegir(MSJ_MEDIO) : elegir(MSJ_PIERDES));
  const m = document.createElement("div");
  m.classList.add("resumen-grande");
  m.textContent = mensaje;
  cuadroReporte.insertBefore(m, cuadroReporte.firstChild);
  if (proporcion >= 0.75) {
    const g = document.createElement("div");
    g.textContent = "🎁 Regalo de la semana: " + elegir(GUSTITOS);
    cuadroReporte.insertBefore(g, m.nextSibling);
  }
  reporteVisible = true;
  dibujar();
});

// ===== NUEVA SEMANA =====
// Guarda la semana en el historial y arranca otra con metas recalculadas.
botonNueva.addEventListener("click", async function () {
  if (habitos.length > 0 && !reporteVisible) {
    alert("Primero mira el resultado de la semana 😉");
    return;
  }
  try {
    const resultados = habitos.map(function (h) {
      return { nombre: h.nombre, tipo: h.tipo, conteo: h.conteo, esperado: h.esperado };
    });
    const ganadas = resultados.filter(function (r) { return r.conteo >= r.esperado; }).length;

    // 1) Cierra la semana actual (queda guardada con sus resultados)
    await updateDoc(doc(db, "semanas", semana.id), {
      abierta: false, resultados: resultados, ganadas: ganadas, total: resultados.length
    });
    // 2) Ya cerrada cuenta como historial para calcular las metas nuevas
    historial.unshift({ resultados: resultados });

    // 3) Resetea cada hábito con su nueva meta oculta
    for (let i = 0; i < habitos.length; i++) {
      const h = habitos[i];
      await updateDoc(doc(db, "habitos", h.id), {
        conteo: 0, ultimoDia: "", esperado: calcularEsperado(h.nombre, h.tipo)
      });
    }
    // 4) Abre la semana nueva
    await addDoc(collection(db, "semanas"), {
      inicio: fechaDeHoy(), cierre: fechaEnDias(DIAS_SEMANA), abierta: true, creada: serverTimestamp()
    });
    reporteVisible = false;
    // NUEVO: premio por cerrar la semana. Ganada = al menos la mitad de los hábitos cumplidos
    if (resultados.length > 0 && ganadas * 2 >= resultados.length) {
      darXP("weeklSemanaGanada");
      if (ganadas > 0) { setTimeout(function () { darXP("weeklPorHabito", ganadas, { limite: 99 }); }, 1500); }
    } else {
      darXP("weeklSemanaPerdida");
    }
    await actualizar();
  } catch (error) {
    alert("No se pudo cerrar la semana: " + error.code);
  }
});

// ===== AGREGAR HÁBITO =====
formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  const nombre = campoNombre.value.trim();
  if (nombre === "") { return; }
  const tipo = campoTipo.value;
  try {
    await addDoc(collection(db, "habitos"), {
      nombre: nombre, tipo: tipo, conteo: 0, ultimoDia: "",
      esperado: calcularEsperado(nombre, tipo), // meta oculta desde el primer día
      creada: serverTimestamp()
    });
    formulario.reset();
    await actualizar();
  } catch (error) {
    alert("No se pudo guardar: " + error.code);
  }
});

document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && auth.currentUser) { actualizar(); }
});