// ===== rank.js: RANK — califica lo que sea con rangos (como una tier list) =====
// Cada cosa se guarda en la nube en la colección "rank":
//   rank/{id} -> { titulo, tipo, tier ("S".."F" o "" si está POR VER), fecha, resena, creada }
// También lee lo VIEJO (colecciones "peliculas" y "porver") para que no se pierda nada:
//   peliculas: calificacion 5,4,3,2,1  ->  S,A,B,C,D        porver: título  ->  "Película", por ver
import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, serverTimestamp
} from "./firebase.js";
import { darXP } from "./perfil.js";
import { marcarBorrar } from "./ui.js";

// ===== AJUSTES =====
const TIPOS = ["Películas", "Series", "Libros", "Otros"];                 // agrega los que quieras
const TIERS = ["S", "A", "B", "C", "D", "E", "F"];                         // de mejor a peor
const CLAVE_CACHE = "lecono-rank";

// ===== DATOS =====
// Cada elemento: { id, col (en qué colección vive), titulo, tipo, tier, fecha, resena, creada }
let items = [];
let filtroTipo = "";      // "" = todos
let filtroTier = "";      // "" = todos, "S".."F", o "porver"
let tierForm = "";        // rango elegido en el formulario ("" = Por ver)
let abierto = null;       // id del elemento cuyo selector de rango está desplegado

// ===== ELEMENTOS =====
const formulario = document.getElementById("formulario-rank");
const campoTitulo = document.getElementById("rank-titulo");
const campoTipo = document.getElementById("rank-tipo");
const cajaTiers = document.getElementById("rank-tiers");
const campoFecha = document.getElementById("rank-fecha");
const campoResena = document.getElementById("rank-resena");
const campoBuscar = document.getElementById("rank-buscar");
const barraTipo = document.getElementById("rank-filtro-tipo");
const barraTier = document.getElementById("rank-filtro-tier");
const lista = document.getElementById("rank-lista");

// ===== FECHAS =====
function fechaDeHoy() {
  const a = new Date();
  return a.getFullYear() + "-" + String(a.getMonth() + 1).padStart(2, "0") + "-" + String(a.getDate()).padStart(2, "0");
}
function formatearFecha(t) {
  const p = (t || "").split("-");
  return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : "";
}
function aMs(m) { return m && m.toMillis ? m.toMillis() : 0; }

// ===== BOTÓN DE RANGO (cuadrito de color, como la tier list) =====
function botonTier(letra, alPulsar, activo) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = letra;
  b.classList.add("tier", "tier-" + letra);
  if (activo) { b.classList.add("elegido"); }
  b.addEventListener("click", alPulsar);
  return b;
}

// ===== SESIÓN =====
onAuthStateChanged(auth, async function (usuario) {
  if (!usuario) { window.location.href = "index.html"; return; }
  await actualizar();
});

// ===== LEER DE LA NUBE (rank + lo viejo) =====
async function leerCol(nombre) {
  try { return (await getDocs(collection(db, nombre))).docs; } catch (e) { return []; }
}

async function actualizar() {
  try {
    const [nuevos, viejas, porver] = await Promise.all([leerCol("rank"), leerCol("peliculas"), leerCol("porver")]);
    const lote = [];
    nuevos.forEach(function (d) {
      const x = d.data();
      lote.push({ id: d.id, col: "rank", titulo: x.titulo || "", tipo: x.tipo || "Otros", tier: TIERS.indexOf(x.tier) !== -1 ? x.tier : "",
                  fecha: x.fecha || "", resena: x.resena || "", creada: aMs(x.creada) || Date.now() });
    });
    viejas.forEach(function (d) {                       // películas de antes: estrellas -> rango
      const x = d.data();
      const t = TIERS[5 - Math.max(1, Math.min(5, Number(x.calificacion) || 3))] || "C"; // 5->S(0) ... 1->D(4)
      lote.push({ id: d.id, col: "peliculas", titulo: x.titulo || "", tipo: "Películas", tier: t,
                  fecha: x.fecha || "", resena: x.resena || "", creada: aMs(x.creada) });
    });
    porver.forEach(function (d) {                       // "Por ver" de antes
      const x = d.data();
      lote.push({ id: d.id, col: "porver", titulo: x.titulo || "", tipo: "Películas", tier: "", fecha: "", resena: "", creada: aMs(x.creada) });
    });
    items = lote;
    guardarCache();
    dibujar();
  } catch (error) {
    alert("No se pudo cargar Rank: " + (error.code || error.message));
  }
}

function guardarCache() {
  try { localStorage.setItem(CLAVE_CACHE, JSON.stringify(items)); } catch (e) { /* sin espacio */ }
}

// ===== FILTROS =====
function chip(texto, activo, alPulsar, claseExtra) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = texto;
  b.classList.add("chip");
  if (claseExtra) { b.classList.add(claseExtra); }
  if (activo) { b.classList.add("activo"); }
  b.addEventListener("click", alPulsar);
  return b;
}

function dibujarFiltros() {
  barraTipo.innerHTML = "";
  barraTipo.appendChild(chip("Todo", filtroTipo === "", function () { filtroTipo = ""; dibujar(); }));
  TIPOS.forEach(function (t) {
    barraTipo.appendChild(chip(t, filtroTipo === t, function () { filtroTipo = filtroTipo === t ? "" : t; dibujar(); }));
  });
  barraTier.innerHTML = "";
  barraTier.appendChild(chip("Todos", filtroTier === "", function () { filtroTier = ""; dibujar(); }));
  TIERS.forEach(function (t) {
    barraTier.appendChild(chip(t, filtroTier === t, function () { filtroTier = filtroTier === t ? "" : t; dibujar(); }, "tier-" + t));
  });
  barraTier.appendChild(chip("Por ver", filtroTier === "porver", function () { filtroTier = filtroTier === "porver" ? "" : "porver"; dibujar(); }));
}

// ===== DIBUJAR LA LISTA =====
function dibujar() {
  dibujarFiltros();
  lista.innerHTML = "";
  const buscado = campoBuscar.value.trim().toLowerCase();

  // Orden: S primero ... F, al final los "por ver"; dentro del mismo rango, lo más nuevo arriba
  const orden = function (it) { return it.tier === "" ? 99 : TIERS.indexOf(it.tier); };
  const visibles = items.filter(function (it) {
    if (filtroTipo !== "" && it.tipo !== filtroTipo) { return false; }
    if (filtroTier === "porver" && it.tier !== "") { return false; }
    if (filtroTier !== "" && filtroTier !== "porver" && it.tier !== filtroTier) { return false; }
    if (buscado !== "" && (it.titulo + " " + it.resena).toLowerCase().indexOf(buscado) === -1) { return false; }
    return true;
  }).sort(function (a, b) { return orden(a) - orden(b) || b.creada - a.creada; });

  visibles.forEach(function (it) {
    const li = document.createElement("li");
    li.classList.add("rank-item");

    // Cuadro grande del rango (tocarlo abre el selector para cambiarlo)
    const insignia = document.createElement("button");
    insignia.type = "button";
    insignia.classList.add("rank-insignia", it.tier === "" ? "tier-pv" : "tier-" + it.tier);
    insignia.textContent = it.tier === "" ? "?" : it.tier;
    insignia.title = it.tier === "" ? "Ya lo vi: elegir rango" : "Cambiar rango";
    insignia.addEventListener("click", function () { abierto = abierto === it.id ? null : it.id; dibujar(); });
    li.appendChild(insignia);

    const cuerpo = document.createElement("div");
    cuerpo.classList.add("rank-cuerpo");
    const titulo = document.createElement("strong");
    titulo.textContent = it.titulo;
    cuerpo.appendChild(titulo);
    const meta = document.createElement("span");
    meta.classList.add("fecha");
    meta.textContent = it.tipo + (it.tier === "" ? " · por ver" : (it.fecha ? " · " + formatearFecha(it.fecha) : ""));
    cuerpo.appendChild(meta);
    if (it.resena) {
      const r = document.createElement("p");
      r.classList.add("resena");
      r.textContent = it.resena;
      cuerpo.appendChild(r);
    }
    // Selector de rango desplegado
    if (abierto === it.id) {
      const fila = document.createElement("div");
      fila.classList.add("rank-selector");
      TIERS.forEach(function (t) {
        fila.appendChild(botonTier(t, function () { ponerRango(it, t); }, it.tier === t));
      });
      cuerpo.appendChild(fila);
    }
    li.appendChild(cuerpo);

    const borrar = document.createElement("button");
    borrar.type = "button";
    marcarBorrar(borrar, "Borrar");
    borrar.addEventListener("click", async function () {
      try {
        li.classList.add("sale-item");
        await new Promise(function (r) { setTimeout(r, 180); });
        await deleteDoc(doc(db, it.col, it.id));
        items = items.filter(function (x) { return x !== it; });
        guardarCache(); dibujar();
        darXP("borrar");
      } catch (error) { li.classList.remove("sale-item"); alert("No se pudo borrar: " + (error.code || error.message)); }
    });
    li.appendChild(borrar);
    lista.appendChild(li);
  });

  if (visibles.length === 0) {
    const v = document.createElement("li");
    v.classList.add("vacio");
    v.textContent = items.length === 0 ? "Aún no hay nada. Agrega lo primero arriba." : "Nada con esos filtros.";
    lista.appendChild(v);
  }
}

// ===== CAMBIAR / PONER RANGO =====
// Si venía de "Por ver" (o de las colecciones viejas) lo pasamos a "rank" para dejarlo todo en un solo lugar.
async function ponerRango(it, tier) {
  try {
    const eraPorVer = it.tier === "";
    abierto = null;
    if (it.col === "rank") {
      it.tier = tier; if (eraPorVer) { it.fecha = it.fecha || fechaDeHoy(); }
      dibujar();
      await updateDoc(doc(db, "rank", it.id), { tier: tier, fecha: it.fecha });
    } else {
      const datos = { titulo: it.titulo, tipo: it.tipo, tier: tier, fecha: it.fecha || fechaDeHoy(), resena: it.resena, creada: serverTimestamp() };
      const ref = await addDoc(collection(db, "rank"), datos);
      await deleteDoc(doc(db, it.col, it.id));
      it.id = ref.id; it.col = "rank"; it.tier = tier; it.fecha = datos.fecha;
      dibujar();
    }
    guardarCache();
    if (eraPorVer) { darXP("rank"); }   // XP al calificar algo que estaba por ver (cambiar de rango no da más)
  } catch (error) { alert("No se pudo guardar: " + (error.code || error.message)); actualizar(); }
}

// ===== FORMULARIO =====
function dibujarTiersForm() {
  cajaTiers.innerHTML = "";
  TIERS.forEach(function (t) {
    cajaTiers.appendChild(botonTier(t, function () { tierForm = tierForm === t ? "" : t; dibujarTiersForm(); }, tierForm === t));
  });
  const pv = document.createElement("span");
  pv.classList.add("rank-pista");
  pv.textContent = tierForm === "" ? "Sin rango = queda en «Por ver»" : "Rango " + tierForm;
  cajaTiers.appendChild(pv);
  campoResena.hidden = tierForm === "";
}

campoTipo.innerHTML = "";
TIPOS.forEach(function (t) { const o = document.createElement("option"); o.value = t; o.textContent = t; campoTipo.appendChild(o); });

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  const titulo = campoTitulo.value.trim();
  if (titulo === "") { return; }
  const tier = tierForm;
  const resena = tier === "" ? "" : campoResena.value.trim();
  const datos = { titulo: titulo, tipo: campoTipo.value, tier: tier, fecha: tier === "" ? "" : (campoFecha.value || fechaDeHoy()), resena: resena };
  try {
    // Aparece al instante; la nube confirma por detrás
    const temporal = { id: "tmp" + Date.now(), col: "rank", titulo: datos.titulo, tipo: datos.tipo, tier: datos.tier, fecha: datos.fecha, resena: datos.resena, creada: Date.now() };
    items.unshift(temporal); dibujar();
    formulario.reset(); campoFecha.value = fechaDeHoy(); tierForm = ""; dibujarTiersForm();
    const ref = await addDoc(collection(db, "rank"), Object.assign({ creada: serverTimestamp() }, datos));
    temporal.id = ref.id; guardarCache();
    if (tier !== "") { darXP(resena ? "rankConResena" : "rank"); }
  } catch (error) {
    items = items.filter(function (x) { return String(x.id).indexOf("tmp") !== 0; }); dibujar();
    alert("No se pudo agregar: " + (error.code || error.message));
  }
});

campoBuscar.addEventListener("input", dibujar);

// ===== ARRANQUE: dibuja YA con la copia guardada, luego la nube corrige =====
campoFecha.value = fechaDeHoy();
dibujarTiersForm();
try { const c = JSON.parse(localStorage.getItem(CLAVE_CACHE)); if (Array.isArray(c)) { items = c; } } catch (e) { /* ignorar */ }
dibujar();

document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && auth.currentUser) { actualizar(); }
});
