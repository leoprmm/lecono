// ===== pendientes.js: pendientes con fecha OPCIONAL, dificultad/prioridad y FILTROS de colores (Firestore) =====
// Colecciones en la nube:
//   pendientes/{id} -> { texto, fecha ("AAAA-MM-DD" o ""), hecha (true/false), categoria (nombre o ""), dificultad, creada }
//   categorias/{id} -> { nombre, color ("#rrggbb"), creada }
// Un filtro (categoría) se crea solo al usarlo por primera vez y se borra solo cuando ningún pendiente lo usa.

import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, serverTimestamp
} from "./firebase.js";
import { fechaDeHoy, fechaEnDias, formatearFecha, diasHasta, textoPlazo } from "./fechas.js";
import { darXP, XP } from "./perfil.js"; // NUEVO: experiencia y monedas
import { marcarBorrar, marcarEditar, marcarXP } from "./ui.js";

// ===== COLORES =====
// Paleta de 12 colores que se ven bien sobre fondo gris oscuro. Al crear un filtro se elige uno al azar,
// prefiriendo los que todavía no se usan, para que no se repitan.
const PALETA = ["#ef5350", "#ff9800", "#fbc02d", "#9ccc65", "#26a69a", "#26c6da",
                "#42a5f5", "#7e57c2", "#ab47bc", "#ec407a", "#8d6e63", "#78909c"];

const NUEVO = "__nuevo__"; // valor especial de la opción "Añadir filtro nuevo..."

// ===== DIFICULTAD / PRIORIDAD (escala cálida → rojo → morado: más dificultad = más prioridad y más XP) =====
const DIFICULTADES = [
  { id: "ez",      nombre: "Ez",      mult: 0.75, peso: 1 },
  { id: "normal",  nombre: "Normal",  mult: 1,    peso: 2 },
  { id: "medio",   nombre: "Medio",   mult: 1.5,  peso: 3 },
  { id: "dificil", nombre: "Difícil", mult: 2.2,  peso: 4 },
  { id: "gg",      nombre: "GG",      mult: 3,    peso: 5 }
];
const DIF_DEFAULT = "normal";
const DIF_ALIAS = { relax: "ez", pesado: "medio", jefe: "dificil", pesadilla: "gg" };

function buscarDificultad(id) {
  const clave = DIF_ALIAS[id] || id;
  return DIFICULTADES.find(function (d) { return d.id === clave; }) || DIFICULTADES[1];
}

// ===== DATOS =====
let pendientes = [];        // { id, texto, fecha, hecha, categoria, dificultad }
let categorias = [];        // { id, nombre, color }
let filtroActivo = "";      // nombre del filtro seleccionado ("" = Todos)
let dificultadForm = DIF_DEFAULT;
let editandoId = null;      // id del pendiente que se edita (null = ninguno)
let cargaOk = false;        // true solo si la última carga salió bien (protege contra borrados por error)

// ===== ELEMENTOS =====
const formulario = document.getElementById("formulario-pendiente");
const campoTexto = document.getElementById("texto-pendiente");
const campoFecha = document.getElementById("fecha-pendiente");
const selectorDif = document.getElementById("selector-dificultad");
const infoDif = document.getElementById("info-dificultad");
const selectCategoria = document.getElementById("categoria");
const botonGuardar = document.getElementById("boton-guardar");
const botonCancelar = document.getElementById("boton-cancelar");
const barraFiltros = document.getElementById("barra-filtros");
const checkOcultar = document.getElementById("ocultar-hechos");
const lista = document.getElementById("lista-pendientes");
const dialogoCat = document.getElementById("pend-dialogo-cat");
const campoCatNombre = document.getElementById("pend-cat-nombre");
const botonCatCrear = document.getElementById("pend-cat-crear");
const avisoCat = document.getElementById("pend-cat-aviso");
const listaCats = document.getElementById("pend-cat-lista");
const botonCatCerrar = document.getElementById("pend-cat-cerrar");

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
    const resCat = await getDocs(collection(db, "categorias"));
    const resPen = await getDocs(collection(db, "pendientes"));

    categorias = resCat.docs.map(function (d) {
      const x = d.data();
      // Solo aceptamos colores con forma #rrggbb (así nadie mete texto raro en el CSS)
      const colorValido = /^#[0-9a-fA-F]{6}$/.test(x.color || "") ? x.color : "#78909c";
      return { id: d.id, nombre: x.nombre || "", color: colorValido };
    });

    pendientes = resPen.docs.map(function (d) {
      const x = d.data();
      return {
        id: d.id,
        texto: x.texto || "",
        fecha: x.fecha || "",
        hecha: x.hecha === true,
        premiado: x.premiado === true, // NUEVO: ¿ya te dio XP? (para no repetirlo al marcar/desmarcar)
        categoria: x.categoria || "",
        dificultad: buscarDificultad(x.dificultad).id
      };
    });

    // Orden: no hechos primero; por fecha (la más próxima arriba); a igual fecha, mayor dificultad primero; hechos hasta abajo
    pendientes.sort(function (a, b) {
      if (a.hecha !== b.hecha) {
        return a.hecha ? 1 : -1;
      }
      if (a.fecha !== b.fecha) {
        if (a.fecha === "") { return 1; }
        if (b.fecha === "") { return -1; }
        return a.fecha < b.fecha ? -1 : 1; // "AAAA-MM-DD" se puede comparar como texto
      }
      return buscarDificultad(b.dificultad).peso - buscarDificultad(a.dificultad).peso;
    });

    cargaOk = true;
    try { localStorage.setItem("lecono-pendientes", JSON.stringify({ pendientes: pendientes, categorias: categorias })); } catch (e) { /* sin espacio: no pasa nada */ }
  } catch (error) {
    cargaOk = false;
    alert("No se pudieron cargar los pendientes: " + error.code);
  }
}

async function actualizar() {
  await cargar();
  if (!cargaOk) {
    return;
  }
  if (filtroActivo !== "" && !buscarCategoria(filtroActivo)) {
    filtroActivo = "";
  }
  llenarSelect();
  dibujarFiltros();
  dibujarLista();
}

// ===== FILTROS (CATEGORÍAS) =====

function buscarCategoria(nombre) {
  const buscado = nombre.trim().toLowerCase(); // sin importar mayúsculas: "anatomía" = "Anatomía"
  for (let i = 0; i < categorias.length; i++) {
    if (categorias[i].nombre.toLowerCase() === buscado) {
      return categorias[i];
    }
  }
  return null;
}

// Devuelve el nombre del filtro; si no existe, lo crea con color aleatorio
async function asegurarCategoria(nombre) {
  const existente = buscarCategoria(nombre);
  if (existente) {
    return existente.nombre; // se reutiliza (y conserva su color)
  }
  // Colores libres = los de la paleta que ningún filtro usa
  let libres = PALETA.filter(function (c) {
    return !categorias.some(function (k) { return k.color === c; });
  });
  if (libres.length === 0) {
    libres = PALETA; // si ya se usaron todos, se repite alguno
  }
  const color = libres[Math.floor(Math.random() * libres.length)];
  const nombreLimpio = nombre.trim();
  const ref = await addDoc(collection(db, "categorias"), {
    nombre: nombreLimpio, color: color, creada: serverTimestamp()
  });
  categorias.push({ id: ref.id, nombre: nombreLimpio, color: color });
  try { localStorage.setItem("lecono-pendientes", JSON.stringify({ pendientes: pendientes, categorias: categorias })); } catch (e) { /* nada */ }
  return nombreLimpio;
}

function colorDe(nombre) {
  const c = buscarCategoria(nombre);
  return c ? c.color : null;
}

// Llena el <select> del formulario, conservando lo que estaba elegido
function llenarSelect() {
  const anterior = selectCategoria.value;
  selectCategoria.innerHTML = "";

  function opcion(valor, texto) {
    const o = document.createElement("option");
    o.value = valor;
    o.textContent = texto;
    selectCategoria.appendChild(o);
  }
  opcion("", "Sin filtro");
  categorias.slice().sort(function (a, b) { return a.nombre.localeCompare(b.nombre); })
    .forEach(function (c) { opcion(c.nombre, c.nombre); });
  opcion(NUEVO, "➕ Nuevo filtro...");

  selectCategoria.value = anterior;
  if (selectCategoria.value !== anterior || selectCategoria.value === NUEVO) {
    selectCategoria.value = ""; // lo que estaba elegido ya no existe
  }
}

// Ventana unificada de filtros (exactamente la misma estructura, estilos y comportamiento que en Rank)
function dibujarCatsDialogo() {
  listaCats.innerHTML = "";
  if (categorias.length === 0) {
    const v = document.createElement("li");
    v.classList.add("rank-cat-vacia");
    v.textContent = "Aún no tienes filtros creados.";
    listaCats.appendChild(v);
    return;
  }
  categorias.slice().sort(function (a, b) { return a.nombre.localeCompare(b.nombre); }).forEach(function (c) {
    const li = document.createElement("li");
    li.classList.add("rank-cat-item");
    const nombre = document.createElement("span");
    nombre.classList.add("pend-cat-etiqueta");
    const punto = document.createElement("span");
    punto.classList.add("punto");
    punto.style.background = c.color;
    nombre.appendChild(punto);
    const cuantos = pendientes.filter(function (p) { return p.categoria.toLowerCase() === c.nombre.toLowerCase(); }).length;
    nombre.appendChild(document.createTextNode(c.nombre + " (" + cuantos + ")"));
    li.appendChild(nombre);
    const borrar = document.createElement("button");
    borrar.type = "button";
    marcarBorrar(borrar, "Borrar filtro " + c.nombre);
    borrar.addEventListener("click", function () { borrarFiltro(c); });
    li.appendChild(borrar);
    listaCats.appendChild(li);
  });
}

async function crearFiltroDesdeModal() {
  const nombre = campoCatNombre.value.trim().replace(/\s+/g, " ").slice(0, 30);
  avisoCat.textContent = "";
  if (nombre === "") { avisoCat.textContent = "Escribe un nombre."; campoCatNombre.focus(); return; }
  if (buscarCategoria(nombre)) { avisoCat.textContent = "«" + nombre + "» ya existe."; return; }
  botonCatCrear.disabled = true;
  try {
    const creado = await asegurarCategoria(nombre);
    campoCatNombre.value = "";
    avisoCat.textContent = "Listo: «" + creado + "» creado.";
    llenarSelect();
    selectCategoria.value = creado;
    dibujarFiltros();
    dibujarCatsDialogo();
  } catch (error) {
    avisoCat.textContent = "No se pudo guardar: " + (error.code || error.message);
  } finally {
    botonCatCrear.disabled = false;
  }
}

async function borrarFiltro(cat) {
  const suyos = pendientes.filter(function (p) { return p.categoria.toLowerCase() === cat.nombre.toLowerCase(); });
  const pregunta = suyos.length
    ? "¿Borrar el filtro «" + cat.nombre + "»? Los " + suyos.length + (suyos.length === 1 ? " pendiente quedará" : " pendientes quedarán") + " sin filtro."
    : "¿Borrar el filtro «" + cat.nombre + "»?";
  if (!confirm(pregunta)) { return; }
  try {
    for (let i = 0; i < suyos.length; i++) {
      await updateDoc(doc(db, "pendientes", suyos[i].id), { categoria: "" });
      suyos[i].categoria = "";
    }
    await deleteDoc(doc(db, "categorias", cat.id));
    categorias = categorias.filter(function (x) { return x.id !== cat.id; });
    if (filtroActivo.toLowerCase() === cat.nombre.toLowerCase()) { filtroActivo = ""; }
    try { localStorage.setItem("lecono-pendientes", JSON.stringify({ pendientes: pendientes, categorias: categorias })); } catch (e) { /* nada */ }
    llenarSelect(); dibujarFiltros(); dibujarLista(); dibujarCatsDialogo();
    avisoCat.textContent = "«" + cat.nombre + "» borrado.";
  } catch (error) {
    alert("No se pudo borrar el filtro: " + (error.code || error.message));
    actualizar();
  }
}

function abrirDialogoCat() {
  avisoCat.textContent = "";
  dibujarCatsDialogo();
  if (typeof dialogoCat.showModal === "function") { dialogoCat.showModal(); } else { dialogoCat.setAttribute("open", ""); }
  setTimeout(function () { campoCatNombre.focus(); }, 30);
}
function cerrarDialogoCat() {
  if (typeof dialogoCat.close === "function") { dialogoCat.close(); } else { dialogoCat.removeAttribute("open"); }
}

botonCatCrear.addEventListener("click", crearFiltroDesdeModal);
campoCatNombre.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); crearFiltroDesdeModal(); } });
botonCatCerrar.addEventListener("click", cerrarDialogoCat);
dialogoCat.addEventListener("click", function (e) { if (e.target === dialogoCat) { cerrarDialogoCat(); } });
dialogoCat.addEventListener("close", function () {
  if (selectCategoria.value === NUEVO) { selectCategoria.value = ""; }
});

// Al elegir "➕ Nuevo filtro..." en el select, abre la misma ventana modal
selectCategoria.addEventListener("change", function () {
  if (selectCategoria.value === NUEVO) {
    abrirDialogoCat();
  }
});

// Botoncitos "Todos" + uno por filtro (con su punto de color y cuántos pendientes tiene) + botón "+" al final
function dibujarFiltros() {
  barraFiltros.innerHTML = "";

  function chip(nombre, texto, color) {
    const b = document.createElement("button");
    b.type = "button";
    b.classList.add("chip");
    if (filtroActivo === nombre) {
      b.classList.add("activo");
    }
    if (color) {
      const punto = document.createElement("span");
      punto.classList.add("punto");
      punto.style.background = color;
      b.appendChild(punto);
    }
    b.appendChild(document.createTextNode(texto));
    b.addEventListener("click", function () {
      filtroActivo = nombre;
      dibujarFiltros();
      dibujarLista();
    });
    barraFiltros.appendChild(b);
  }

  chip("", "Todos (" + pendientes.length + ")", null);
  categorias.slice().sort(function (a, b) { return a.nombre.localeCompare(b.nombre); })
    .forEach(function (c) {
      const cuantos = pendientes.filter(function (p) {
        return p.categoria.toLowerCase() === c.nombre.toLowerCase();
      }).length;
      chip(c.nombre, c.nombre + " (" + cuantos + ")", c.color);
    });

  // Botón + al final: abre exactamente la misma ventana de agregar/administrar filtros que Rank
  const mas = document.createElement("button");
  mas.type = "button";
  mas.textContent = "+";
  mas.classList.add("chip", "chip-mas");
  mas.setAttribute("aria-label", "Nuevo filtro");
  mas.title = "Nuevo filtro";
  mas.addEventListener("click", abrirDialogoCat);
  barraFiltros.appendChild(mas);
}

// ===== LISTA =====
function crearBoton(texto, accion) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = texto;
  b.addEventListener("click", async function (evento) {
    evento.stopPropagation(); // que no cuente como clic en el pendiente (marcar hecho)
    try {
      await accion();
    } catch (error) {
      alert("No se pudo: " + (error.code || error.message));
    }
  });
  return b;
}

function dibujarLista() {
  lista.innerHTML = "";
  let mostrados = 0;

  for (let i = 0; i < pendientes.length; i++) {
    const p = pendientes[i];

    if (filtroActivo !== "" && p.categoria.toLowerCase() !== filtroActivo.toLowerCase()) {
      continue;
    }
    if (checkOcultar.checked && p.hecha) {
      continue;
    }
    mostrados++;

    const li = document.createElement("li");
    li.classList.add("con-barra");
    if (p.hecha) {
      li.classList.add("hecha");
    }

    // Barra delgada a la derecha con el color del filtro
    const color = p.categoria ? colorDe(p.categoria) : null;
    if (color) {
      const barra = document.createElement("div");
      barra.classList.add("barra-categoria");
      barra.style.background = color;
      li.appendChild(barra);
    }

    const bloque = document.createElement("div");

    const dif = buscarDificultad(p.dificultad);
    const cabecera = document.createElement("div");
    cabecera.classList.add("pendiente-cabecera");
    const titulo = document.createElement("strong");
    titulo.textContent = p.texto;
    cabecera.appendChild(titulo);
    const badgeDif = document.createElement("span");
    badgeDif.classList.add("pendiente-dif", "dif-" + dif.id);
    badgeDif.textContent = dif.nombre;
    cabecera.appendChild(badgeDif);
    bloque.appendChild(cabecera);

    // Línea de abajo: "Anatomía · Vence en 3 días"
    const detalle = document.createElement("div");
    detalle.classList.add("secundario-texto");
    if (color) {
      const cat = document.createElement("span");
      cat.classList.add("pendiente-categoria");
      cat.style.color = color;
      cat.textContent = p.categoria;
      detalle.appendChild(cat);
      detalle.appendChild(document.createTextNode(" · "));
    }
    detalle.appendChild(document.createTextNode(p.fecha ? formatearFecha(p.fecha) + " · " + textoPlazo(p.fecha) : "Sin fecha"));
    bloque.appendChild(detalle);

    // Botones redondos: XP (morado) · Editar (azul clarito) · Borrar (rojo, sin dar XP)
    const acciones = document.createElement("div");
    acciones.classList.add("acciones");
    const btnXP = marcarXP(crearBoton("XP", async function () {
      if (p.premiado) { return; }
      btnXP.disabled = true;
      const premio = !p.fecha ? "pendienteSinFecha" : (diasHasta(p.fecha) >= 0 ? "pendienteATiempo" : "pendienteTarde");
      try {
        await updateDoc(doc(db, "pendientes", p.id), { hecha: true, premiado: true });
        p.hecha = true;
        p.premiado = true;
        darXP(premio, dif.mult); // XP según dificultad/prioridad solo al pulsar el botón XP
        await actualizar();
      } catch (error) {
        btnXP.disabled = false;
        throw error;
      }
    }), p.premiado ? "XP ya cobrado" : ("Completar y cobrar XP (" + dif.nombre + " · ×" + dif.mult + ")"), p.premiado);
    acciones.appendChild(btnXP);
    acciones.appendChild(marcarEditar(crearBoton("Editar", async function () { empezarEdicion(p); }), "Editar pendiente"));
    acciones.appendChild(marcarBorrar(crearBoton("Borrar", async function () {
      await deleteDoc(doc(db, "pendientes", p.id));
      await actualizar();
    }), "Borrar pendiente"));
    // Si está vencido y no hecho: reprogramar rápido
    if (!p.hecha && p.fecha && diasHasta(p.fecha) < 0) {
      [["Hoy", 0], ["Mañana", 1], ["+7 días", 7]].forEach(function (par) {
        acciones.appendChild(crearBoton(par[0], async function () {
          await updateDoc(doc(db, "pendientes", p.id), { fecha: fechaEnDias(par[1]) });
          await actualizar();
        }));
      });
    }
    bloque.appendChild(acciones);
    li.appendChild(bloque);

    // Clic en el pendiente = marcar/desmarcar hecho visualmente (el XP solo se cobra con el botón morado XP)
    li.addEventListener("click", async function () {
      try {
        await updateDoc(doc(db, "pendientes", p.id), { hecha: !p.hecha });
        await actualizar();
      } catch (error) {
        alert("No se pudo actualizar: " + error.code);
      }
    });

    lista.appendChild(li);
  }

  if (mostrados === 0) {
    const vacio = document.createElement("li");
    vacio.classList.add("vacio");
    vacio.textContent = "Nada por aquí.";
    lista.appendChild(vacio);
  }
}

checkOcultar.addEventListener("change", dibujarLista);

// ===== FORMULARIO (agregar / editar) =====

// Botoncitos de fecha rápida
document.querySelectorAll("[data-dias]").forEach(function (b) {
  b.addEventListener("click", function () {
    const d = b.getAttribute("data-dias");
    campoFecha.value = d === "" ? "" : fechaEnDias(Number(d));
  });
});

// Selector de dificultad (chips con color propio)
function dibujarSelectorDificultad() {
  if (!selectorDif) { return; }
  selectorDif.innerHTML = "";
  const actual = buscarDificultad(dificultadForm);
  if (infoDif) {
    infoDif.textContent = "Dificultad: " + actual.nombre + " · ×" + actual.mult + " XP";
  }
  DIFICULTADES.forEach(function (d) {
    const b = document.createElement("button");
    b.type = "button";
    b.classList.add("chip", "dif-chip", "dif-" + d.id);
    if (d.id === actual.id) { b.classList.add("activo"); }
    b.textContent = d.nombre;
    b.addEventListener("click", function () {
      dificultadForm = d.id;
      dibujarSelectorDificultad();
    });
    selectorDif.appendChild(b);
  });
}
dibujarSelectorDificultad();

function empezarEdicion(p) {
  editandoId = p.id;
  campoTexto.value = p.texto;
  campoFecha.value = p.fecha;
  dificultadForm = buscarDificultad(p.dificultad).id;
  dibujarSelectorDificultad();
  selectCategoria.value = p.categoria && buscarCategoria(p.categoria) ? buscarCategoria(p.categoria).nombre : "";
  botonGuardar.textContent = "Guardar cambios";
  botonCancelar.hidden = false;
  campoTexto.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function terminarEdicion() {
  editandoId = null;
  formulario.reset();
  dificultadForm = DIF_DEFAULT;
  dibujarSelectorDificultad();
  botonGuardar.textContent = "ADD";
  botonCancelar.hidden = true;
}

botonCancelar.addEventListener("click", terminarEdicion);

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  const texto = campoTexto.value.trim();
  if (texto === "") {
    return;
  }

  try {
    // Qué filtro le toca
    const categoria = selectCategoria.value === NUEVO ? "" : selectCategoria.value;

    const datos = { texto: texto, fecha: campoFecha.value, categoria: categoria, dificultad: dificultadForm };

    if (editandoId !== null) {
      await updateDoc(doc(db, "pendientes", editandoId), datos);
    } else {
      datos.hecha = false;
      datos.creada = serverTimestamp();
      await addDoc(collection(db, "pendientes"), datos);
    }
    terminarEdicion();
    await actualizar();
  } catch (error) {
    alert("No se pudo guardar: " + error.code);
  }
});

// Refrescar al volver a la página
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && auth.currentUser && editandoId === null) {
    actualizar();
  }
});
// ===== DIBUJO INMEDIATO CON LA COPIA GUARDADA =====
// No espera a Firebase: pinta lo último que viste y luego "actualizar()" lo corrige si algo cambió.
(function pintarDeCache() {
  try {
    const c = JSON.parse(localStorage.getItem("lecono-pendientes"));
    if (c && Array.isArray(c.pendientes)) {
      pendientes = c.pendientes; categorias = c.categorias || [];
      llenarSelect(); dibujarFiltros(); dibujarLista();
    }
  } catch (e) { /* copia dañada: se ignora */ }
})();
