// ===== rank.js: RANK — califica lo que sea con rangos (como una tier list) =====
// Cada cosa se guarda en la nube en la colección "rank":
//   rank/{id} -> { titulo, tipo, tier ("S".."F" o "" si está POR VER), fecha, resena, creada,
//                  portada (url), creador (director/creador/autor/cantante), anio, extra (álbum, cadena...) }
// También lee lo VIEJO (colecciones "peliculas" y "porver") para que no se pierda nada:
//   peliculas: calificacion 5,4,3,2,1  ->  S,A,B,C,D        porver: título  ->  "Película", por ver
// Categorías: 4 base (Películas, Series, Libros, Canciones) con búsqueda automática por API pública,
// más las PERSONALIZADAS que creas con el botón + (se guardan en tu perfil: perfil.rankCategorias).
// En las personalizadas la búsqueda automática se oculta: todo es manual.
import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, serverTimestamp
} from "./firebase.js";
import { darXP, leerPerfil } from "./perfil.js";
import { marcarBorrar } from "./ui.js";
import { fechaDeHoy, formatearFecha } from "./fechas.js";
import { fuenteDe } from "./rank-apis.js";

// ===== AJUSTES =====
const TIPOS_BASE = ["Películas", "Series", "Libros", "Canciones"];          // categorías fijas (con búsqueda por API)
const TIERS = ["S", "A", "B", "C", "D", "E", "F"];                         // de mejor a peor
const CLAVE_CACHE = "lecono-rank";
const CLAVE_CATS = "lecono-rank-categorias";
const ESPERA_BUSQUEDA = 400;                                               // debounce del buscador (ms)
const NUEVA_CAT = "__nueva__";

// ===== DATOS =====
// Cada elemento: { id, col (en qué colección vive), titulo, tipo, tier, fecha, resena, creada, portada, creador, anio, extra }
let items = [];
let categorias = [];      // categorías personalizadas (texto), ej. ["Anime", "Videojuegos"]
let filtroTipo = "";      // "" = todos
let filtroTier = "";      // "" = todos, "S".."F", o "porver"
let tierForm = "";        // rango elegido en el formulario ("" = Por ver)
let abierto = null;       // id del elemento cuyo selector de rango está desplegado
let itemsOk = false;      // ya leímos rank de la nube (para migrar categorías viejas sin riesgo)
let catsOk = false;       // ya leímos las categorías del perfil
let portadaSel = "";      // portada elegida en el formulario
let extraSel = "";        // dato extra del resultado elegido (álbum, cadena...)
let sugerencias = [];     // resultados actuales del buscador
let activa = -1;          // sugerencia resaltada con el teclado
let turnoBusqueda = 0;    // para ignorar respuestas viejas si escribes rápido
let relojBusqueda = null;

// ===== ELEMENTOS =====
const formulario = document.getElementById("formulario-rank");
const campoTitulo = document.getElementById("rank-titulo");
const campoTipo = document.getElementById("rank-tipo");
const campoCreador = document.getElementById("rank-creador");
const campoAnio = document.getElementById("rank-anio");
const vistaPortada = document.getElementById("rank-portada-vista");
const botonQuitarPortada = document.getElementById("rank-quitar-portada");
const cajaBusqueda = document.getElementById("rank-busqueda");
const campoApi = document.getElementById("rank-api-buscar");
const listaSug = document.getElementById("rank-sugerencias");
const estadoApi = document.getElementById("rank-api-estado");
const cajaTiers = document.getElementById("rank-tiers");
const campoFecha = document.getElementById("rank-fecha");
const campoResena = document.getElementById("rank-resena");
const campoBuscar = document.getElementById("rank-buscar");
const barraTipo = document.getElementById("rank-filtro-tipo");
const barraTier = document.getElementById("rank-filtro-tier");
const lista = document.getElementById("rank-lista");
const dialogo = document.getElementById("rank-dialogo-cat");
const campoCatNombre = document.getElementById("rank-cat-nombre");
const botonCatCrear = document.getElementById("rank-cat-crear");
const avisoCat = document.getElementById("rank-cat-aviso");
const listaCats = document.getElementById("rank-cat-lista");
const botonCatCerrar = document.getElementById("rank-cat-cerrar");

// ===== AUXILIARES =====
function aMs(m) { return m && m.toMillis ? m.toMillis() : 0; }
function texto(v) { return typeof v === "string" ? v : (v === undefined || v === null ? "" : String(v)); }
function esBase(tipo) { return TIPOS_BASE.indexOf(tipo) !== -1; }
function todasLasCategorias() { return TIPOS_BASE.concat(categorias); }
function mismaCat(a, b) { return a.toLowerCase() === b.toLowerCase(); }
function existeCat(nombre) { return todasLasCategorias().some(function (c) { return mismaCat(c, nombre); }); }
function formaDe(tipo) { const f = fuenteDe(tipo); return f && f.forma === "cuadrada" ? "cuadrada" : "vertical"; }
function rolDe(tipo) { const f = fuenteDe(tipo); return f ? f.rol : "Detalle / creador"; }

// Solo aceptamos portadas https (evita contenido mixto y URLs raras)
function portadaSegura(url) { return /^https:\/\//i.test(texto(url)) ? texto(url) : ""; }

// Íconos de línea para el placeholder (se pintan con el color del tema)
const ICONOS = {
  "Películas": '<path d="M4 6h16v12H4z"/><path d="M8 6v12M16 6v12M4 10h4M4 14h4M16 10h4M16 14h4"/>',
  "Series": '<rect x="3.5" y="6" width="17" height="11.5" rx="2"/><path d="M9 20.5h6M8.5 3l3.5 3 3.5-3"/>',
  "Libros": '<path d="M5 4.5h9.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h9.5"/>',
  "Canciones": '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  otro: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'
};
function placeholder(tipo, titulo) {
  const d = document.createElement("div");
  d.classList.add("rank-portada-vacia");
  const inicial = texto(titulo).trim().charAt(0).toUpperCase();
  d.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONOS[tipo] || ICONOS.otro) + '</svg>';
  if (inicial) {
    const s = document.createElement("span");
    s.textContent = inicial;
    d.appendChild(s);
  }
  return d;
}

// Rellena un contenedor de portada: imagen si hay (y si falla, placeholder) o placeholder directo
function pintarPortada(caja, url, tipo, titulo) {
  caja.innerHTML = "";
  caja.classList.toggle("forma-cuadrada", formaDe(tipo) === "cuadrada");
  const src = portadaSegura(url);
  if (!src) { caja.appendChild(placeholder(tipo, titulo)); return; }
  const img = document.createElement("img");
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  img.referrerPolicy = "no-referrer";
  img.src = src;
  img.addEventListener("error", function () { caja.innerHTML = ""; caja.appendChild(placeholder(tipo, titulo)); });
  caja.appendChild(img);
}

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
  await Promise.all([actualizar(), cargarCategorias()]);
  migrarCategoriasViejas();
});

// ===== LEER DE LA NUBE (rank + lo viejo) =====
async function leerCol(nombre) {
  try { return (await getDocs(collection(db, nombre))).docs; } catch (e) { return []; }
}

function normalizar(id, col, x) {
  return {
    id: id, col: col,
    titulo: texto(x.titulo), tipo: texto(x.tipo) || "Otros",
    tier: TIERS.indexOf(x.tier) !== -1 ? x.tier : "",
    fecha: texto(x.fecha), resena: texto(x.resena), creada: aMs(x.creada) || Date.now(),
    portada: portadaSegura(x.portada), creador: texto(x.creador), anio: texto(x.anio), extra: texto(x.extra)
  };
}

async function actualizar() {
  try {
    const [nuevos, viejas, porver] = await Promise.all([leerCol("rank"), leerCol("peliculas"), leerCol("porver")]);
    const lote = [];
    nuevos.forEach(function (d) { lote.push(normalizar(d.id, "rank", d.data())); });
    viejas.forEach(function (d) {                       // películas de antes: estrellas -> rango
      const x = d.data();
      const t = TIERS[5 - Math.max(1, Math.min(5, Number(x.calificacion) || 3))] || "C"; // 5->S(0) ... 1->D(4)
      const it = normalizar(d.id, "peliculas", { titulo: x.titulo, tipo: "Películas", tier: t, fecha: x.fecha, resena: x.resena, creada: x.creada });
      it.creada = aMs(x.creada);
      lote.push(it);
    });
    porver.forEach(function (d) {                       // "Por ver" de antes
      const x = d.data();
      const it = normalizar(d.id, "porver", { titulo: x.titulo, tipo: "Películas", tier: "", creada: x.creada });
      it.creada = aMs(x.creada);
      lote.push(it);
    });
    items = lote;
    itemsOk = true;
    guardarCache();
    dibujar();
  } catch (error) {
    alert("No se pudo cargar Rank: " + (error.code || error.message));
  }
}

function guardarCache() {
  try { localStorage.setItem(CLAVE_CACHE, JSON.stringify(items)); } catch (e) { /* sin espacio */ }
}

// ===== CATEGORÍAS PERSONALIZADAS (botón +) =====
function limpiarLista(arr) {
  const fuera = [];
  (Array.isArray(arr) ? arr : []).forEach(function (c) {
    const n = texto(c).trim().slice(0, 24);
    if (n && !esBase(n) && !fuera.some(function (x) { return mismaCat(x, n); })) { fuera.push(n); }
  });
  return fuera;
}

function guardarCacheCats() {
  try { localStorage.setItem(CLAVE_CATS, JSON.stringify(categorias)); } catch (e) { /* nada */ }
}

async function cargarCategorias() {
  try {
    const perfil = await leerPerfil();
    categorias = limpiarLista(perfil.rankCategorias);
    catsOk = true;
    guardarCacheCats();
    llenarSelect();
    dibujar();
  } catch (error) {
    console.log("No se pudieron leer las categorías de Rank:", error.code || error.message);
  }
}

// Guarda la lista en el perfil. Se lee el perfil fresco y se aplica el cambio, así no pisamos otro aparato.
async function guardarCategorias(cambio) {
  const perfil = await leerPerfil();
  const nueva = limpiarLista(cambio(limpiarLista(perfil.rankCategorias)));
  await updateDoc(doc(db, "perfil", perfil.id), { rankCategorias: nueva });
  categorias = nueva;
  guardarCacheCats();
}

// Registros viejos guardados en "Otro"/"Otros" (o cualquier categoría que ya no exista) se convierten
// en categorías personalizadas: siguen visibles, filtrables y los puedes borrar cuando quieras.
async function migrarCategoriasViejas() {
  if (!itemsOk || !catsOk) { return; }
  const huerfanas = [];
  items.forEach(function (it) {
    if (!existeCat(it.tipo) && !huerfanas.some(function (h) { return mismaCat(h, it.tipo); })) { huerfanas.push(it.tipo); }
  });
  if (huerfanas.length === 0) { return; }
  try {
    await guardarCategorias(function (actual) { return actual.concat(huerfanas); });
    llenarSelect(); dibujar();
  } catch (error) {
    console.log("No se pudieron migrar categorías viejas:", error.code || error.message);
  }
}

async function crearCategoria() {
  const nombre = campoCatNombre.value.trim().replace(/\s+/g, " ").slice(0, 24);
  avisoCat.textContent = "";
  if (nombre === "") { avisoCat.textContent = "Escribe un nombre."; campoCatNombre.focus(); return; }
  if (existeCat(nombre)) { avisoCat.textContent = "«" + nombre + "» ya existe."; return; }
  botonCatCrear.disabled = true;
  try {
    await guardarCategorias(function (actual) { return actual.concat([nombre]); });
    campoCatNombre.value = "";
    avisoCat.textContent = "Listo: «" + nombre + "» creada.";
    // la dejamos elegida en el formulario y como filtro activo
    llenarSelect();
    campoTipo.value = nombre;
    cambiarTipo();
    filtroTipo = nombre;
    dibujar(); dibujarCatsDialogo();
  } catch (error) {
    avisoCat.textContent = "No se pudo guardar: " + (error.code || error.message);
  } finally {
    botonCatCrear.disabled = false;
  }
}

async function borrarCategoria(nombre) {
  const suyos = items.filter(function (it) { return mismaCat(it.tipo, nombre); });
  const pregunta = suyos.length
    ? "¿Borrar la categoría «" + nombre + "» y sus " + suyos.length + (suyos.length === 1 ? " elemento" : " elementos") + "? No se puede deshacer."
    : "¿Borrar la categoría «" + nombre + "»?";
  if (!confirm(pregunta)) { return; }
  try {
    for (let i = 0; i < suyos.length; i++) { await deleteDoc(doc(db, suyos[i].col, suyos[i].id)); }
    items = items.filter(function (it) { return suyos.indexOf(it) === -1; });
    guardarCache();
    await guardarCategorias(function (actual) { return actual.filter(function (c) { return !mismaCat(c, nombre); }); });
    if (mismaCat(filtroTipo, nombre)) { filtroTipo = ""; }
    llenarSelect(); cambiarTipo(); dibujar(); dibujarCatsDialogo();
    avisoCat.textContent = "«" + nombre + "» borrada.";
  } catch (error) {
    alert("No se pudo borrar: " + (error.code || error.message));
    actualizar();
  }
}

function dibujarCatsDialogo() {
  listaCats.innerHTML = "";
  if (categorias.length === 0) {
    const v = document.createElement("li");
    v.classList.add("rank-cat-vacia");
    v.textContent = "Aún no tienes categorías personalizadas.";
    listaCats.appendChild(v);
    return;
  }
  categorias.forEach(function (c) {
    const li = document.createElement("li");
    li.classList.add("rank-cat-item");
    const nombre = document.createElement("span");
    const cuantos = items.filter(function (it) { return mismaCat(it.tipo, c); }).length;
    nombre.textContent = c + " (" + cuantos + ")";
    li.appendChild(nombre);
    const borrar = document.createElement("button");
    borrar.type = "button";
    marcarBorrar(borrar, "Borrar categoría " + c);
    borrar.addEventListener("click", function () { borrarCategoria(c); });
    li.appendChild(borrar);
    listaCats.appendChild(li);
  });
}

function abrirDialogo() {
  avisoCat.textContent = "";
  dibujarCatsDialogo();
  if (typeof dialogo.showModal === "function") { dialogo.showModal(); } else { dialogo.setAttribute("open", ""); }
  setTimeout(function () { campoCatNombre.focus(); }, 30);
}
function cerrarDialogo() {
  if (typeof dialogo.close === "function") { dialogo.close(); } else { dialogo.removeAttribute("open"); }
}
botonCatCrear.addEventListener("click", crearCategoria);
campoCatNombre.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); crearCategoria(); } });
botonCatCerrar.addEventListener("click", cerrarDialogo);
dialogo.addEventListener("click", function (e) { if (e.target === dialogo) { cerrarDialogo(); } }); // clic fuera de la cajita
dialogo.addEventListener("close", function () {
  if (campoTipo.value === NUEVA_CAT) { campoTipo.value = TIPOS_BASE[0]; cambiarTipo(); }
});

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
  todasLasCategorias().forEach(function (t) {
    barraTipo.appendChild(chip(t, filtroTipo === t, function () { filtroTipo = filtroTipo === t ? "" : t; dibujar(); }, esBase(t) ? "" : "chip-personal"));
  });
  // Botón + al final: crear (o borrar) categorías personalizadas
  const mas = chip("+", false, abrirDialogo, "chip-mas");
  mas.setAttribute("aria-label", "Nueva categoría personalizada");
  mas.title = "Nueva categoría personalizada";
  barraTipo.appendChild(mas);

  barraTier.innerHTML = "";
  barraTier.appendChild(chip("Todos", filtroTier === "", function () { filtroTier = ""; dibujar(); }));
  TIERS.forEach(function (t) {
    barraTier.appendChild(chip(t, filtroTier === t, function () { filtroTier = filtroTier === t ? "" : t; dibujar(); }, "tier-" + t));
  });
  barraTier.appendChild(chip("Por ver", filtroTier === "porver", function () { filtroTier = filtroTier === "porver" ? "" : "porver"; dibujar(); }));
}

// ===== DIBUJAR LA LISTA =====
function dibujar() {
  if (filtroTipo !== "" && !existeCat(filtroTipo)) { filtroTipo = ""; }
  dibujarFiltros();
  lista.innerHTML = "";
  const buscado = campoBuscar.value.trim().toLowerCase();

  // Orden: S primero ... F, al final los "por ver"; dentro del mismo rango, lo más nuevo arriba
  const orden = function (it) { return it.tier === "" ? 99 : TIERS.indexOf(it.tier); };
  const visibles = items.filter(function (it) {
    if (filtroTipo !== "" && !mismaCat(it.tipo, filtroTipo)) { return false; }
    if (filtroTier === "porver" && it.tier !== "") { return false; }
    if (filtroTier !== "" && filtroTier !== "porver" && it.tier !== filtroTier) { return false; }
    if (buscado !== "" && (it.titulo + " " + it.resena + " " + it.creador + " " + it.extra).toLowerCase().indexOf(buscado) === -1) { return false; }
    return true;
  }).sort(function (a, b) { return orden(a) - orden(b) || b.creada - a.creada; });

  visibles.forEach(function (it) {
    const li = document.createElement("li");
    li.classList.add("rank-item");
    if (formaDe(it.tipo) === "cuadrada") { li.classList.add("rank-item-cuadrado"); }

    // Portada protagonista (2:3 películas/series/libros · 1:1 canciones · placeholder si no hay)
    const portada = document.createElement("div");
    portada.classList.add("rank-portada");
    pintarPortada(portada, it.portada, it.tipo, it.titulo);
    li.appendChild(portada);

    const cuerpo = document.createElement("div");
    cuerpo.classList.add("rank-cuerpo");
    const titulo = document.createElement("strong");
    titulo.classList.add("rank-titulo");
    titulo.textContent = it.titulo;
    cuerpo.appendChild(titulo);

    // Subtítulo: Director / Creador / Autor / Cantante · año (· álbum en canciones)
    const partes = [];
    if (it.creador) { partes.push(it.creador); }
    if (it.anio) { partes.push(it.anio); }
    if (it.tipo === "Canciones" && it.extra) { partes.push(it.extra); }
    if (partes.length) {
      const sub = document.createElement("span");
      sub.classList.add("rank-sub");
      sub.textContent = partes.join(" · ");
      sub.title = (esBase(it.tipo) ? rolDe(it.tipo) + ": " : "") + partes.join(" · ");
      cuerpo.appendChild(sub);
    }

    const meta = document.createElement("span");
    meta.classList.add("rank-meta");
    const etiqueta = document.createElement("span");
    etiqueta.classList.add("rank-etiqueta");
    etiqueta.textContent = it.tipo;
    meta.appendChild(etiqueta);
    meta.appendChild(document.createTextNode(it.tier === "" ? "Por ver" : (it.fecha ? formatearFecha(it.fecha) : "")));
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

    // Columna derecha: rango grande (tocarlo abre el selector) + borrar
    const lado = document.createElement("div");
    lado.classList.add("rank-lado");
    const insignia = document.createElement("button");
    insignia.type = "button";
    insignia.classList.add("rank-insignia", it.tier === "" ? "tier-pv" : "tier-" + it.tier);
    insignia.textContent = it.tier === "" ? "?" : it.tier;
    insignia.title = it.tier === "" ? "Ya lo vi: elegir rango" : "Cambiar rango";
    insignia.setAttribute("aria-label", it.tier === "" ? "Por ver: elegir rango" : "Rango " + it.tier + ": cambiar");
    insignia.addEventListener("click", function () { abierto = abierto === it.id ? null : it.id; dibujar(); });
    lado.appendChild(insignia);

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
      } catch (error) { li.classList.remove("sale-item"); alert("No se pudo borrar: " + (error.code || error.message)); }
    });
    lado.appendChild(borrar);
    li.appendChild(lado);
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
      const datos = { titulo: it.titulo, tipo: it.tipo, tier: tier, fecha: it.fecha || fechaDeHoy(), resena: it.resena,
                      portada: it.portada, creador: it.creador, anio: it.anio, extra: it.extra, creada: serverTimestamp() };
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

function llenarSelect() {
  const anterior = campoTipo.value;
  campoTipo.innerHTML = "";
  function opcion(valor, txt, grupo) {
    const o = document.createElement("option");
    o.value = valor; o.textContent = txt;
    (grupo || campoTipo).appendChild(o);
  }
  TIPOS_BASE.forEach(function (t) { opcion(t, t); });
  if (categorias.length) {
    const g = document.createElement("optgroup");
    g.label = "Tus categorías";
    categorias.forEach(function (c) { opcion(c, c, g); });
    campoTipo.appendChild(g);
  }
  opcion(NUEVA_CAT, "➕ Nueva categoría...");
  campoTipo.value = existeCat(anterior) ? anterior : TIPOS_BASE[0];
}

function pintarVistaPortada() {
  pintarPortada(vistaPortada, portadaSel, campoTipo.value, campoTitulo.value);
  botonQuitarPortada.hidden = !portadaSel;
}

// Al cambiar de categoría: buscador visible solo en las base; rol del creador y forma de la portada según el tipo
function cambiarTipo() {
  const tipo = campoTipo.value;
  if (tipo === NUEVA_CAT) { abrirDialogo(); return; }
  const f = fuenteDe(tipo);
  cajaBusqueda.hidden = !f;                         // categorías personalizadas: SIN búsqueda automática
  campoApi.value = "";
  cerrarSugerencias();
  estadoApi.textContent = "";
  turnoBusqueda++;
  if (f) {
    campoApi.placeholder = "Buscar en " + f.fuente + " (" + tipo.toLowerCase() + ")... autocompleta portada y datos";
  } else {
    portadaSel = ""; extraSel = "";                 // en manual no hay portada de API
  }
  campoCreador.placeholder = rolDe(tipo) + " (opcional)";
  campoCreador.setAttribute("aria-label", rolDe(tipo));
  pintarVistaPortada();
}
campoTipo.addEventListener("change", cambiarTipo);

// ===== BUSCADOR AUTOMÁTICO (debounce ~400 ms + lista desplegable con miniatura) =====
function cerrarSugerencias() {
  sugerencias = []; activa = -1;
  listaSug.innerHTML = ""; listaSug.hidden = true;
  campoApi.setAttribute("aria-expanded", "false");
  campoApi.removeAttribute("aria-activedescendant");
}

function marcarActiva(i) {
  activa = i;
  Array.prototype.forEach.call(listaSug.children, function (li, k) {
    li.classList.toggle("activa", k === i);
    li.setAttribute("aria-selected", k === i ? "true" : "false");
    if (k === i) { campoApi.setAttribute("aria-activedescendant", li.id); li.scrollIntoView({ block: "nearest" }); }
  });
}

function mostrarSugerencias(resultados, tipo) {
  sugerencias = resultados; activa = -1;
  listaSug.innerHTML = "";
  resultados.forEach(function (r, i) {
    const li = document.createElement("li");
    li.id = "rank-sug-" + i;
    li.classList.add("rank-sug");
    li.setAttribute("role", "option");
    li.setAttribute("aria-selected", "false");
    const mini = document.createElement("div");
    mini.classList.add("rank-portada", "rank-sug-mini");
    pintarPortada(mini, r.portada, tipo, r.titulo);
    li.appendChild(mini);
    const datos = document.createElement("div");
    datos.classList.add("rank-sug-datos");
    const t = document.createElement("strong");
    t.textContent = r.titulo;
    datos.appendChild(t);
    const s = document.createElement("span");
    s.textContent = [r.creador, r.anio, tipo === "Canciones" ? r.extra : ""].filter(Boolean).join(" · ");
    datos.appendChild(s);
    li.appendChild(datos);
    // mousedown (no click) para que el input no pierda el foco antes de elegir
    li.addEventListener("mousedown", function (e) { e.preventDefault(); elegir(i); });
    listaSug.appendChild(li);
  });
  listaSug.hidden = resultados.length === 0;
  campoApi.setAttribute("aria-expanded", resultados.length ? "true" : "false");
}

async function buscarAhora() {
  const tipo = campoTipo.value;
  const f = fuenteDe(tipo);
  const q = campoApi.value.trim();
  const turno = ++turnoBusqueda;
  if (!f || q.length < 2) { cerrarSugerencias(); estadoApi.textContent = ""; return; }
  estadoApi.textContent = "Buscando…";
  estadoApi.classList.remove("error");
  try {
    const resultados = await f.buscar(q);
    if (turno !== turnoBusqueda) { return; }            // llegó tarde: ya escribiste otra cosa
    if (resultados.length === 0) {
      cerrarSugerencias();
      estadoApi.textContent = "Sin resultados para «" + q + "». Puedes llenarlo a mano.";
      return;
    }
    estadoApi.textContent = "";
    mostrarSugerencias(resultados, tipo);
  } catch (error) {
    if (turno !== turnoBusqueda) { return; }
    cerrarSugerencias();
    estadoApi.textContent = "No se pudo conectar con " + f.fuente + ". Puedes guardarlo a mano.";
    estadoApi.classList.add("error");
  }
}

async function elegir(i) {
  const r = sugerencias[i];
  const tipo = campoTipo.value;
  const f = fuenteDe(tipo);
  if (!r || !f) { return; }
  cerrarSugerencias();
  let final = r;
  if (f.completar) {
    const turno = ++turnoBusqueda;
    estadoApi.textContent = "Completando datos…";
    final = await f.completar(r);
    if (turno !== turnoBusqueda || campoTipo.value !== tipo) { return; }
  }
  campoTitulo.value = final.titulo.slice(0, 80);
  campoCreador.value = texto(final.creador).slice(0, 80);
  campoAnio.value = texto(final.anio).slice(0, 4);
  portadaSel = portadaSegura(final.portada);
  extraSel = texto(final.extra).slice(0, 80);
  campoApi.value = "";
  estadoApi.classList.remove("error");
  estadoApi.textContent = "✓ Datos de " + f.fuente + ". Puedes corregir lo que quieras.";
  pintarVistaPortada();
}

campoApi.addEventListener("input", function () {
  clearTimeout(relojBusqueda);
  relojBusqueda = setTimeout(buscarAhora, ESPERA_BUSQUEDA);
});
campoApi.addEventListener("keydown", function (e) {
  if (e.key === "ArrowDown" && sugerencias.length) { e.preventDefault(); marcarActiva((activa + 1) % sugerencias.length); }
  else if (e.key === "ArrowUp" && sugerencias.length) { e.preventDefault(); marcarActiva((activa - 1 + sugerencias.length) % sugerencias.length); }
  else if (e.key === "Enter") { e.preventDefault(); if (activa >= 0) { elegir(activa); } else { clearTimeout(relojBusqueda); buscarAhora(); } }
  else if (e.key === "Escape") { cerrarSugerencias(); }
});
campoApi.addEventListener("blur", function () { setTimeout(cerrarSugerencias, 120); });
campoTitulo.addEventListener("input", function () { if (!portadaSel) { pintarVistaPortada(); } }); // la inicial del placeholder sigue al título
botonQuitarPortada.addEventListener("click", function () { portadaSel = ""; extraSel = ""; pintarVistaPortada(); });

function limpiarFormulario() {
  const tipo = campoTipo.value;
  formulario.reset();
  campoTipo.value = tipo;                // la categoría elegida se queda
  campoFecha.value = fechaDeHoy();
  tierForm = ""; portadaSel = ""; extraSel = "";
  dibujarTiersForm();
  cambiarTipo();
}

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  const titulo = campoTitulo.value.trim();
  if (titulo === "" || campoTipo.value === NUEVA_CAT) { return; }
  const tier = tierForm;
  const resena = tier === "" ? "" : campoResena.value.trim();
  const anio = (campoAnio.value.match(/\d{4}/) || [""])[0];
  const datos = {
    titulo: titulo, tipo: campoTipo.value, tier: tier, fecha: tier === "" ? "" : (campoFecha.value || fechaDeHoy()), resena: resena,
    portada: portadaSel, creador: campoCreador.value.trim(), anio: anio, extra: extraSel
  };
  try {
    // Aparece al instante; la nube confirma por detrás
    const temporal = Object.assign({ id: "tmp" + Date.now(), col: "rank", creada: Date.now() }, datos);
    items.unshift(temporal); dibujar();
    limpiarFormulario();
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
try { categorias = limpiarLista(JSON.parse(localStorage.getItem(CLAVE_CATS))); } catch (e) { /* ignorar */ }
llenarSelect();
campoFecha.value = fechaDeHoy();
dibujarTiersForm();
cambiarTipo();
try {
  const c = JSON.parse(localStorage.getItem(CLAVE_CACHE));
  if (Array.isArray(c)) { items = c.map(function (x) { return Object.assign({ portada: "", creador: "", anio: "", extra: "" }, x); }); }
} catch (e) { /* ignorar */ }
dibujar();

document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && auth.currentUser) { actualizar(); }
});
