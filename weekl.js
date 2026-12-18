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
import { darXP, XP, leerPerfil, pintarBarraXP } from "./perfil.js"; // NUEVO: experiencia, monedas y barra en vivo
import { marcarBorrar } from "./ui.js";

// ===== AJUSTES DEL JUEGO (cámbialos a tu gusto) =====
const DIAS_SEMANA = 7;
const SESGO_MIN = 0.8;      // la meta de la semana = (veces por día × 7) × un número al azar entre SESGO_MIN y SESGO_MAX
const SESGO_MAX = 1.15;     // así no esperas lo mismo cada semana (sesgo abajo o arriba)

// Mensajitos del reporte (se elige uno al azar)
const MSJ_GANAS = ["¡Es todo, we! 🔥", "Te mereces un gustito, pa 🍦", "Semana de campeón 🏆", "Eso, a este paso eres otro 😎"];
const MSJ_PIERDES = ["Na w GG, te fuiste HUEVON 💀", "Semana floja... la que sigue sí 😬", "El sillón ganó esta semana 🛋️", "Ni modo, se vale... pero ya no tanto 😅"];
const MSJ_MEDIO = ["Ahí la llevas, a apretar un poquito 💪", "A medias: ni tan mal ni tan bien 🤏"];
const GUSTITOS = ["un helado 🍦", "un capítulo sin culpa 📺", "una siesta 😴", "tu snack favorito 🍫", "una partida sin culpa 🎮"];

// ===== DATOS =====
let habitos = [];      // { id, nombre, tipo, conteo, esperado, ultimoDia, hoyConteo, maxHoy }
let semana = null;     // semana abierta { id, inicio, cierre }
let historial = [];    // semanas cerradas, la más reciente primero
let reporteVisible = false;

// ===== ELEMENTOS =====
const barraXP = document.getElementById("barra-xp");
const infoSemana = document.getElementById("info-semana");
const cuadroReporte = document.getElementById("reporte");
const botonReporte = document.getElementById("boton-reporte");
const botonNueva = document.getElementById("boton-nueva-semana");
const formulario = document.getElementById("formulario-habito");
const campoNombre = document.getElementById("nombre-habito");
const campoMeta = document.getElementById("meta-dia");   // veces al día que quieres hacerlo
const lista = document.getElementById("lista-habitos");
const listaHistorial = document.getElementById("historial");

function elegir(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

async function refrescarBarraXP() {
  if (!barraXP || !auth.currentUser) { return; }
  try {
    const perfil = await leerPerfil();
    pintarBarraXP(barraXP, perfil);
    try { localStorage.setItem("lecono-perfil-ui", JSON.stringify({ xp: perfil.xp, monedas: perfil.monedas, banner: perfil.banner })); } catch (e) { /* nada */ }
  } catch (e) { /* sin internet: queda la copia local */ }
}

// ===== META OCULTA =====
// Meta de la SEMANA = veces por día × 7 × sesgo al azar (entre SESGO_MIN y SESGO_MAX). No se ve hasta el reporte.
function calcularEsperado(metaDia) {
  const sesgo = SESGO_MIN + Math.random() * (SESGO_MAX - SESGO_MIN);
  return Math.max(1, Math.round(metaDia * DIAS_SEMANA * sesgo));
}

// ===== SESIÓN =====
onAuthStateChanged(auth, async function (usuario) {
  if (!usuario) {
    window.location.href = "index.html";
    return;
  }
  await Promise.all([actualizar(), refrescarBarraXP()]);
});

// ===== CARGAR =====
async function cargar() {
  try {
    const resH = await getDocs(collection(db, "habitos"));
    habitos = resH.docs.map(function (d) {
      const x = d.data();
      const hoyConteo = Number(x.hoyConteo) || (x.tipo !== "multiple" && x.ultimoDia ? 1 : 0);
      return {
        id: d.id, nombre: x.nombre || "",
        // metaDia = veces que quieres hacerlo por día. Hábitos viejos: "diario" = 1, "multiple" = 3
        metaDia: Number(x.metaDia) || (x.tipo === "multiple" ? 3 : 1),
        conteo: Number(x.conteo) || 0, esperado: Number(x.esperado) || 1,
        ultimoDia: x.ultimoDia || "",                    // último día en que lo marcaste
        hoyConteo: hoyConteo,                            // veces que lo hiciste ese día
        maxHoy: Math.max(hoyConteo, Number(x.maxHoy) || 0), // máximo ya premiado hoy (anti-farmeo con +1/-1)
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
    try { localStorage.setItem("lecono-weekl", JSON.stringify({ habitos: habitos, semana: semana, historial: historial })); } catch (e) { /* sin espacio */ }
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
    nombre.textContent = h.nombre;
    li.appendChild(nombre);

    // Veces de HOY (si el último día que lo hiciste no fue hoy, hoy lleva 0)
    const deHoy = function () { return h.ultimoDia === hoy ? h.hoyConteo : 0; };
    const maxHoy = function () { return h.ultimoDia === hoy ? (Number(h.maxHoy) || 0) : 0; };

    const cuenta = document.createElement("div");
    cuenta.classList.add("resumen-grande");
    const semanal = document.createElement("small");
    semanal.classList.add("weekl-semana");
    // Grande: hoy n/n (puedes pasarte: 10/5). Chico: lo de la semana contra la meta oculta "???"
    const pintarCuenta = function () {
      cuenta.textContent = "Hoy " + deHoy() + " / " + h.metaDia;
      cuenta.classList.toggle("meta-cumplida", deHoy() >= h.metaDia);
      semanal.textContent = "Semana: " + h.conteo + " / ???";
    };
    pintarCuenta();
    li.appendChild(cuenta);
    li.appendChild(semanal);

    const acciones = document.createElement("div");
    acciones.classList.add("acciones");

    // +1: suma a hoy y a la semana. Solo da XP si supera maxHoy (evita farmear con +1 / -1).
    acciones.appendChild(boton("+1", async function () {
      const antes = deHoy();
      const maxAntes = maxHoy();
      const nuevoHoy = antes + 1;
      const nuevoMax = Math.max(maxAntes, nuevoHoy);
      const nuevoConteo = h.conteo + 1;
      const previo = { hoyConteo: h.hoyConteo, maxHoy: h.maxHoy, ultimoDia: h.ultimoDia, conteo: h.conteo };
      h.hoyConteo = nuevoHoy; h.maxHoy = nuevoMax; h.ultimoDia = hoy; h.conteo = nuevoConteo;
      pintarCuenta(); guardarCacheWeekl();
      try {
        await updateDoc(doc(db, "habitos", h.id), {
          conteo: h.conteo, hoyConteo: h.hoyConteo, maxHoy: h.maxHoy, ultimoDia: hoy
        });
      } catch (err) {
        Object.assign(h, previo);
        pintarCuenta(); guardarCacheWeekl();
        throw err;
      }
      if (nuevoHoy > maxAntes) {
        if (nuevoHoy === h.metaDia) {
          // Al completar la meta diaria: premio diario (+8 XP, 1 vez al día por hábito)
          await darXP("weeklDiario", 1, { claveCap: "diario" + h.id, limite: 1 });
        } else {
          // Progreso intermedio o extra (+3 XP, tope diario en perfil.js)
          await darXP("weeklMultiple");
        }
      }
    }));
    acciones.appendChild(boton("−1", async function () {
      if (deHoy() === 0 || h.conteo === 0) { return; }
      const previo = { hoyConteo: h.hoyConteo, conteo: h.conteo };
      h.hoyConteo = deHoy() - 1; h.conteo -= 1;
      pintarCuenta(); guardarCacheWeekl();
      try {
        await updateDoc(doc(db, "habitos", h.id), {
          conteo: h.conteo, hoyConteo: h.hoyConteo, maxHoy: maxHoy(), ultimoDia: hoy
        });
      } catch (err) {
        Object.assign(h, previo);
        pintarCuenta(); guardarCacheWeekl();
        throw err;
      }
    }));
    // Borrar hábito: NUNCA otorga XP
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
    if (b.disabled) { return; }
    b.disabled = true;
    try { await accion(); } catch (error) { alert("No se pudo: " + (error.code || error.message)); }
    finally { b.disabled = false; }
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
    l.textContent = (ok ? "✅ " : "❌ ") + h.nombre + " (" + h.metaDia + "/día): hiciste " + h.conteo + ", se esperaba " + h.esperado +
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
      return { nombre: h.nombre, metaDia: h.metaDia, conteo: h.conteo, esperado: h.esperado };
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
        conteo: 0, hoyConteo: 0, maxHoy: 0, ultimoDia: "", esperado: calcularEsperado(h.metaDia)
      });
    }
    // 4) Abre la semana nueva
    await addDoc(collection(db, "semanas"), {
      inicio: fechaDeHoy(), cierre: fechaEnDias(DIAS_SEMANA), abierta: true, creada: serverTimestamp()
    });
    reporteVisible = false;
    // Premio por cerrar la semana (esperamos a que persista antes de recargar)
    if (resultados.length > 0 && ganadas * 2 >= resultados.length) {
      await darXP("weeklSemanaGanada");
      if (ganadas > 0) { await darXP("weeklPorHabito", ganadas, { limite: 99 }); }
    } else {
      await darXP("weeklSemanaPerdida");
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
  const metaDia = Math.max(1, Math.min(99, Math.round(Number(campoMeta.value) || 1))); // veces al día (1 a 99)
  try {
    await addDoc(collection(db, "habitos"), {
      nombre: nombre, metaDia: metaDia, conteo: 0, hoyConteo: 0, maxHoy: 0, ultimoDia: "",
      esperado: calcularEsperado(metaDia), // meta oculta de la semana desde el primer día
      creada: serverTimestamp()
    });
    formulario.reset();
    campoMeta.value = 1;
    await actualizar();
  } catch (error) {
    alert("No se pudo guardar: " + error.code);
  }
});

document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && auth.currentUser) { actualizar(); refrescarBarraXP(); }
});
// Guarda en el teléfono la última copia para pintar al instante la próxima vez
function guardarCacheWeekl() {
  try { localStorage.setItem("lecono-weekl", JSON.stringify({ habitos: habitos, semana: semana, historial: historial })); } catch (e) { /* sin espacio */ }
}

// ===== DIBUJO INMEDIATO CON LA COPIA GUARDADA (sin esperar a Firebase) =====
(function pintarDeCache() {
  try {
    const p = JSON.parse(localStorage.getItem("lecono-perfil-ui"));
    if (barraXP && p && typeof p.xp === "number") { pintarBarraXP(barraXP, p); }
  } catch (e) { /* nada */ }
  try {
    const c = JSON.parse(localStorage.getItem("lecono-weekl"));
    if (c && c.semana && Array.isArray(c.habitos)) {
      habitos = c.habitos; semana = c.semana; historial = c.historial || [];
      dibujar();
    }
  } catch (e) { /* copia dañada: se ignora */ }
})();
