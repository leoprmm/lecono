// ===== blog.js: BLOGS con entradas fechadas (Firestore) =====
// Estructura en la nube (como carpetas y archivos):
//   blogs/{idBlog}                  -> { titulo, numEntradas, creada, ultima }
//   blogs/{idBlog}/entradas/{id}    -> { texto, creada, editada }
// Cada blog es un "documento" y sus entradas viven en una "subcolección" dentro de él.
// Una sola página sirve para las dos vistas: blog.html (lista) y blog.html?id=XXXX (un blog abierto).

import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, getDoc, doc, updateDoc, deleteDoc, serverTimestamp
} from "./firebase.js";
import { darXP, XP, leerPerfil, pintarBarraXP, aviso } from "./perfil.js";
import { marcarBorrar, marcarEditar, marcarXP } from "./ui.js";

// ===== QUÉ VISTA MOSTRAR =====

// URLSearchParams lee la parte de la dirección que va después del "?".
// En "blog.html?id=abc123", .get("id") devuelve "abc123". Si no hay "?id=", devuelve null.
const blogId = new URLSearchParams(window.location.search).get("id");

// ===== DATOS =====

let blogs = [];          // lista de blogs: { id, titulo, numEntradas, creada, ultima }
let blogActual = null;   // el blog abierto (uno de la lista de arriba), o null
let entradas = [];       // entradas del blog abierto: { id, texto, creada, editada }
let editandoId = null;
let nuevaId = null;       // la entrada recién agregada (para animarla)   // id de la entrada que se está editando (null = ninguna)

// ===== ELEMENTOS DEL HTML =====

const vistaLista = document.getElementById("vista-lista");
const vistaBlog = document.getElementById("vista-blog");

// Vista 1
const formularioBlog = document.getElementById("formulario-blog");
const campoTituloBlog = document.getElementById("titulo-blog");
const listaBlogs = document.getElementById("lista-blogs");

// Vista 2
const barraXP = document.getElementById("barra-xp");
const tituloAbierto = document.getElementById("titulo-abierto");
const resumenAbierto = document.getElementById("resumen-abierto");
const botonVaciarBlog = document.getElementById("boton-vaciar-blog");
const botonRenombrar = document.getElementById("boton-renombrar");
const botonBorrarBlog = document.getElementById("boton-borrar-blog");
const formularioEntrada = document.getElementById("formulario-entrada");
const campoEntrada = document.getElementById("texto-entrada");
const buscador = document.getElementById("buscar-entradas");
const listaEntradas = document.getElementById("lista-entradas");

// ===== AUXILIARES =====

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
               "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

// Convierte la hora de Firestore (un objeto "Timestamp") en milisegundos (un número).
// Si todavía no tiene hora, devuelve 0.
// Acepta Timestamp de Firestore, {seconds}, número, Date o texto de fecha (antes solo aceptaba Timestamp y lo demás salía "Sin fecha")
function aMilisegundos(marca) {
  if (!marca) { return 0; }
  if (typeof marca === "number") { return marca; }
  if (typeof marca.toMillis === "function") { return marca.toMillis(); }
  if (typeof marca.seconds === "number") { return marca.seconds * 1000 + Math.floor((marca.nanoseconds || 0) / 1e6); }
  if (marca instanceof Date) { return marca.getTime(); }
  const t = Date.parse(marca);
  return isNaN(t) ? 0 : t;
}

// "martes 15 de diciembre de 2026" (con la primera letra en mayúscula)
function tituloDelDia(ms) {
  if (ms === 0) {
    return "Sin fecha";
  }
  const f = new Date(ms);
  const texto = DIAS[f.getDay()] + " " + f.getDate() + " de " + MESES[f.getMonth()] + " de " + f.getFullYear();
  return texto.charAt(0).toUpperCase() + texto.slice(1); // charAt(0) = primera letra; slice(1) = el resto
}

// "04:55"
function hora(ms) {
  if (ms === 0) {
    return "";
  }
  const f = new Date(ms);
  return String(f.getHours()).padStart(2, "0") + ":" + String(f.getMinutes()).padStart(2, "0");
}

// "15/12/2026"
function fechaCorta(ms) {
  if (ms === 0) {
    return "";
  }
  const f = new Date(ms);
  return String(f.getDate()).padStart(2, "0") + "/" + String(f.getMonth() + 1).padStart(2, "0") + "/" + f.getFullYear();
}

// Crea un botón que ejecuta "accion" al hacer clic. Si algo falla, avisa con el código del error.
function crearBoton(texto, accion) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = texto;
  boton.addEventListener("click", async function () {
    try {
      await accion();
    } catch (error) {
      alert("No se pudo: " + (error.code || error.message));
    }
  });
  return boton;
}

// ===== CACHÉ LOCAL (para que todo aparezca al instante) =====
// Guardamos en el teléfono la última copia de tus blogs. Al abrir la página se dibuja esa copia
// de inmediato y la nube se lee por detrás; si hay algo nuevo, se actualiza solita.
function cacheLeer(clave) {
  try { return JSON.parse(localStorage.getItem(clave)); } catch (e) { return null; }
}
function cacheGuardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* lleno o bloqueado: no pasa nada */ }
}
const CLAVE_LISTA = "lecono-moi-lista";
const CLAVE_BLOG = "lecono-moi-" + blogId;

// ===== ENVIAR A CLAUDE =====
// Arma un archivo .md con las entradas y abre la hoja de compartir del teléfono (ahí eliges Claude, Archivos, etc.).
// Si el navegador no puede compartir archivos, lo descarga.
function armarMarkdown(tituloBlog, lista) {
  let md = "# " + tituloBlog + "\n\n";
  md += "_Ideas exportadas de Moi (Lecono) el " + fechaCorta(Date.now()) + "_\n\n";
  lista.slice().sort(function (a, b) { return a.creada - b.creada; }).forEach(function (e) {
    md += "## " + tituloDelDia(e.creada) + (e.creada ? " · " + hora(e.creada) : "") + "\n\n" + e.texto + "\n\n";
  });
  return md;
}

async function enviarArchivo(tituloBlog, lista) {
  const limpio = tituloBlog.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/ +/g, "-") || "moi";
  const nombre = "moi-" + limpio + ".md";
  const texto = armarMarkdown(tituloBlog, lista);
  const archivo = new File([texto], nombre, { type: "text/plain" });
  if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo], title: "Moi · " + tituloBlog });
    } catch (error) {
      if (error.name !== "AbortError") { throw error; } // AbortError = cerraste la hoja: no es un error
    }
    return;
  }
  const url = URL.createObjectURL(archivo);
  const a = document.createElement("a");
  a.href = url; a.download = nombre;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
}

// Logo de chispa (rayos) para los botones de Claude
const ICONO_CLAUDE = '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 2.5v6M12 15.5v6M2.5 12h6M15.5 12h6M5.3 5.3l4 4M14.7 14.7l4 4M18.7 5.3l-4 4M9.3 14.7l-4 4"/></g></svg>';

// ===== SESIÓN =====

async function refrescarBarraXP() {
  if (!barraXP || !auth.currentUser) { return; }
  try {
    const perfil = await leerPerfil();
    pintarBarraXP(barraXP, perfil);
    try { localStorage.setItem("lecono-perfil-ui", JSON.stringify({ xp: perfil.xp, monedas: perfil.monedas, banner: perfil.banner })); } catch (e) { /* nada */ }
  } catch (e) { /* sin internet: queda la copia local */ }
}

// Dibujo inmediato con la copia guardada (antes de que Firebase termine de comprobar la sesión)
(function pintarDeCache() {
  try {
    const p = JSON.parse(localStorage.getItem("lecono-perfil-ui"));
    if (barraXP && p && typeof p.xp === "number") { pintarBarraXP(barraXP, p); }
  } catch (e) { /* nada */ }
  if (blogId === null) {
    const c = cacheLeer(CLAVE_LISTA);
    if (c) { blogs = c; vistaLista.hidden = false; mostrarBlogs(); }
  } else {
    const c = cacheLeer(CLAVE_BLOG);
    if (c && c.blog) {
      blogActual = c.blog; entradas = (c.entradas || []).map(function (x) { x.creada = x.creada || 0; return x; });
      vistaBlog.hidden = false; mostrarEncabezado(); mostrarEntradas();
    }
  }
})();

onAuthStateChanged(auth, async function (usuario) {
  if (!usuario) {
    window.location.href = "index.html"; // sin sesión: te manda al menú (ahí está el login)
    return;
  }

  if (blogId === null) {
    vistaLista.hidden = false;  // sin "?id=": mostramos la lista de blogs
    await actualizarLista();
  } else {
    vistaBlog.hidden = false;   // con "?id=": mostramos ese blog
    await Promise.all([actualizarBlog(), refrescarBarraXP()]);
  }
});

// ================================================================
// VISTA 1: LISTA DE BLOGS
// ================================================================

async function cargarBlogs() {
  try {
    const resultado = await getDocs(collection(db, "blogs"));
    const nuevos = [];
    for (let i = 0; i < resultado.docs.length; i++) {
      const d = resultado.docs[i];
      const datos = d.data();
      nuevos.push({
        id: d.id,
        titulo: datos.titulo || "(sin título)",
        numEntradas: datos.numEntradas || 0,
        creada: aMilisegundos(datos.creada),
        ultima: aMilisegundos(datos.ultima)
      });
    }
    nuevos.sort(function (a, b) { return (b.ultima || b.creada) - (a.ultima || a.creada); });
    blogs = nuevos;
    mostrarBlogs();            // primer dibujo ya con lo que dice la nube; los conteos reales llegan enseguida
    // CONTEO REAL: en vez de fiarnos del número guardado en cada blog (que se podía quedar viejo),
    // contamos las entradas de verdad en la nube. Así la lista siempre dice la cantidad correcta.
    const lecturas = await Promise.all(nuevos.map(function (b) {
      return getDocs(collection(db, "blogs", b.id, "entradas")).catch(function () { return null; });
    }));
    lecturas.forEach(function (res, i) {
      if (res === null) { return; } // si esa lectura falló, nos quedamos con el número guardado
      nuevos[i].numEntradas = res.docs.length;
      let masReciente = 0; // fecha de la última entrada (para ordenar la lista por actividad)
      res.docs.forEach(function (d) {
        const t = aMilisegundos(d.data().creada);
        if (t > masReciente) { masReciente = t; }
      });
      if (masReciente > 0) { nuevos[i].ultima = masReciente; }
    });
    // El blog con la actividad más reciente va arriba
    nuevos.sort(function (a, b) {
      return (b.ultima || b.creada) - (a.ultima || a.creada);
    });
    blogs = nuevos;
    cacheGuardar(CLAVE_LISTA, blogs);
  } catch (error) {
    if (blogs.length === 0) { alert("No se pudieron cargar los blogs: " + error.code); }
  }
}

async function actualizarLista() {
  await cargarBlogs();
  mostrarBlogs();
}

function mostrarBlogs() {
  listaBlogs.innerHTML = "";

  for (let i = 0; i < blogs.length; i++) {
    const b = blogs[i];

    const li = document.createElement("li");

    // Cada tarjeta es un ENLACE a "blog.html?id=...". encodeURIComponent protege caracteres raros del id.
    const enlace = document.createElement("a");
    enlace.href = "blog.html?id=" + encodeURIComponent(b.id);

    const titulo = document.createElement("strong");
    titulo.textContent = b.titulo;

    const resumen = document.createElement("span");
    resumen.classList.add("blog-resumen");
    const cuantas = b.numEntradas + (b.numEntradas === 1 ? " entrada" : " entradas");
    const cuando = b.ultima || b.creada;
    resumen.textContent = cuantas + (cuando ? " · " + fechaCorta(cuando) : "");

    enlace.appendChild(titulo);
    enlace.appendChild(resumen);
    li.appendChild(enlace);
    listaBlogs.appendChild(li);
  }

  if (blogs.length === 0) {
    const vacio = document.createElement("li");
    vacio.classList.add("vacio");
    vacio.textContent = "Todavía no tienes blogs. Crea el primero arriba.";
    listaBlogs.appendChild(vacio);
  }
}

// Crear un blog nuevo
formularioBlog.addEventListener("submit", async function (evento) {
  evento.preventDefault(); // evita que el formulario recargue la página

  const titulo = campoTituloBlog.value.trim();
  if (titulo === "") {
    return;
  }

  try {
    const referencia = await addDoc(collection(db, "blogs"), {
      titulo: titulo,
      numEntradas: 0,
      creada: serverTimestamp(),
      ultima: serverTimestamp()
    });
    // Te lleva directo al blog nuevo para empezar a escribir (referencia.id = su identificador)
    window.location.href = "blog.html?id=" + encodeURIComponent(referencia.id);
  } catch (error) {
    alert("No se pudo crear el blog: " + error.code);
  }
});

// ================================================================
// VISTA 2: UN BLOG ABIERTO
// ================================================================

// Carga el blog y sus entradas desde la nube
async function cargarBlogAbierto() {
  try {
    // Blog y entradas se piden al mismo tiempo (antes eran dos esperas seguidas y se leían TODOS los blogs)
    const [docBlog, resEntradas] = await Promise.all([
      getDoc(doc(db, "blogs", blogId)),
      getDocs(collection(db, "blogs", blogId, "entradas"))
    ]);
    if (!docBlog.exists()) {
      return false; // ese blog no existe (¿lo borraste?)
    }
    const datosBlog = docBlog.data();
    const encontrado = {
      id: blogId,
      titulo: datosBlog.titulo || "(sin título)",
      creada: aMilisegundos(datosBlog.creada),
      ultima: aMilisegundos(datosBlog.ultima)
    };
    const nuevas = [];
    for (let i = 0; i < resEntradas.docs.length; i++) {
      const d = resEntradas.docs[i];
      const datos = d.data();
      const previa = entradas.filter(function (x) { return x.id === d.id; })[0];
      nuevas.push({
        id: d.id,
        texto: datos.texto || "",
        // si la hora del servidor aún no llega (null), usamos la que ya teníamos en pantalla o, en último caso, ahora
        creada: aMilisegundos(datos.creada) || (previa && previa.creada) || Date.now(),
        editada: datos.editada === true,
        premiado: datos.premiado === true   // ya se cobró su XP (botón morado): no se puede volver a cobrar
      });
    }
    nuevas.sort(function (a, b) {
      return b.creada - a.creada; // la más reciente arriba
    });

    blogActual = encontrado;
    entradas = nuevas;
    cacheGuardar(CLAVE_BLOG, { blog: blogActual, entradas: entradas });
    return true;
  } catch (error) {
    if (!blogActual) { alert("No se pudo cargar el blog: " + error.code); }
    return null; // null = falló la conexión (distinto de false = no existe)
  }
}

async function actualizarBlog() {
  const resultado = await cargarBlogAbierto();
  if (resultado === false) {
    tituloAbierto.textContent = "Este blog no existe";
    resumenAbierto.textContent = "Puede que lo hayas borrado desde otro dispositivo.";
    formularioEntrada.hidden = true;
    buscador.hidden = true;
    if (botonVaciarBlog) { botonVaciarBlog.hidden = true; }
    botonRenombrar.hidden = true;
    botonBorrarBlog.hidden = true;
    return;
  }
  if (resultado === null) {
    return; // sin conexión: ya se avisó con alert
  }
  if (editandoId === null) { mostrarEntradas(); } // no pisamos lo que estás editando
  mostrarEncabezado();
}

function guardarCacheBlog() { cacheGuardar(CLAVE_BLOG, { blog: blogActual, entradas: entradas }); }

function mostrarEncabezado() {
  tituloAbierto.textContent = blogActual.titulo;
  document.title = "Lecono - " + blogActual.titulo; // el título de la pestaña
  const cuantas = entradas.length + (entradas.length === 1 ? " entrada" : " entradas");
  resumenAbierto.textContent = cuantas + " · creado el " + fechaCorta(blogActual.creada);
  if (botonVaciarBlog) { botonVaciarBlog.disabled = entradas.length === 0; }
}

// Guarda en el blog cuántas entradas tiene (para mostrarlo en la lista) y cuándo se escribió la última
async function guardarResumen(huboEntradaNueva) {
  const cambios = { numEntradas: entradas.length };
  if (huboEntradaNueva) {
    cambios.ultima = serverTimestamp();
  }
  try {
    await updateDoc(doc(db, "blogs", blogId), cambios);
  } catch (error) {
    console.log("No se pudo guardar el resumen:", error.code); // no es grave: no molestamos con alert
  }
}

function mostrarEntradas() {
  listaEntradas.innerHTML = "";

  const busqueda = buscador.value.trim().toLowerCase();
  let diaAnterior = null; // para saber cuándo cambia el día y poner un encabezado nuevo
  let mostradas = 0;

  for (let i = 0; i < entradas.length; i++) {
    const e = entradas[i];

    if (busqueda !== "" && e.texto.toLowerCase().indexOf(busqueda) === -1) {
      continue; // no coincide con la búsqueda
    }
    mostradas++;

    // Encabezado del día: solo cuando el día cambia respecto a la entrada anterior
    const dia = tituloDelDia(e.creada);
    if (dia !== diaAnterior) {
      const encabezado = document.createElement("li");
      encabezado.classList.add("dia-titulo");
      encabezado.textContent = dia;
      listaEntradas.appendChild(encabezado);
      diaAnterior = dia;
    }

    const li = document.createElement("li");

    if (e.id === editandoId) {
      // --- MODO EDICIÓN ---
      const editor = document.createElement("textarea");
      editor.value = e.texto;
      li.appendChild(editor);

      const botones = document.createElement("div");
      botones.classList.add("nota-botones");
      botones.appendChild(crearBoton("Guardar", async function () {
        const nuevoTexto = editor.value.trim();
        if (nuevoTexto === "") {
          return; // no dejamos guardar una entrada vacía
        }
        const idEdit = e.id;
        e.texto = nuevoTexto; e.editada = true; editandoId = null;
        mostrarEntradas(); guardarCacheBlog();   // se ve al instante; la nube se actualiza por detrás
        await updateDoc(doc(db, "blogs", blogId, "entradas", idEdit), { texto: nuevoTexto, editada: true });
      }));
      botones.appendChild(crearBoton("Cancelar", async function () {
        editandoId = null;
        mostrarEntradas();
      }));
      li.appendChild(botones);
    } else {
      // --- MODO NORMAL ---
      const texto = document.createElement("p");
      texto.classList.add("nota-texto");
      texto.textContent = e.texto; // textContent: el texto nunca se ejecuta como código
      li.appendChild(texto);

      const pie = document.createElement("div");
      pie.classList.add("nota-pie");

      const info = document.createElement("span");
      info.classList.add("nota-fecha");
      info.textContent = hora(e.creada) + (e.editada ? " · editada" : "") + (e.premiado ? " · ✓ XP cobrado" : "");
      pie.appendChild(info);
      if (e.premiado) { li.classList.add("entrada-premiada"); }

      const botones = document.createElement("div");
      botones.classList.add("nota-botones");
      const botonClaude = crearBoton("", async function () {
        await enviarArchivo(blogActual.titulo + " - " + fechaCorta(e.creada), [e]);
      });
      botonClaude.classList.add("btn-claude", "chico");
      botonClaude.innerHTML = ICONO_CLAUDE + "<span>Claude</span>";
      botonClaude.title = "Guardar esta entrada como archivo para mandársela a Claude";
      botones.appendChild(botonClaude);
      // Botón morado XP: cobra los puntos de la entrada usada como tarea. Solo UNA vez por entrada
      // (doble candado: "premiado: true" en la entrada + claveCap por entrada en perfil.js). Borrar nunca da XP.
      const botonXP = marcarXP(crearBoton("XP", async function () {
        if (e.premiado || e._cobrando) { return; }
        if (String(e.id).indexOf("tmp") === 0) {
          aviso("Guardando entrada, intenta en un segundo...");
          return;
        }
        e._cobrando = true;
        botonXP.disabled = true;
        e.premiado = true;
        mostrarEntradas(); guardarCacheBlog();   // se ve cobrado al instante
        try {
          await updateDoc(doc(db, "blogs", blogId, "entradas", e.id), { premiado: true });
          await darXP("tareaMoi", 1, { claveCap: "moi_" + e.id, limite: 1 });
          await refrescarBarraXP();
        } catch (error) {
          e.premiado = false;
          mostrarEntradas(); guardarCacheBlog();
          throw error;
        } finally {
          e._cobrando = false;
        }
      }), e.premiado ? "XP ya cobrado" : "Completar y cobrar XP (+" + XP.tareaMoi + ")", e.premiado);
      botones.appendChild(botonXP);
      botones.appendChild(marcarEditar(crearBoton("Editar", async function () {
        editandoId = e.id;
        mostrarEntradas();
      }), "Editar entrada"));
      botones.appendChild(marcarBorrar(crearBoton("Borrar", async function () {
        const idBorrar = e.id;
        const li = botones.closest("li");
        if (li) { li.classList.add("sale-item"); await new Promise(function (r) { setTimeout(r, 180); }); }
        entradas = entradas.filter(function (x) { return x.id !== idBorrar; });
        mostrarEncabezado(); mostrarEntradas(); guardarCacheBlog();
        try {
          await deleteDoc(doc(db, "blogs", blogId, "entradas", idBorrar));
          await guardarResumen(false);
        } catch (error) {
          alert("No se pudo borrar en la nube: " + (error.code || error.message));
          actualizarBlog(); // volvemos a leer la nube para que la pantalla diga la verdad
        }
      }), "Borrar entrada"));
      pie.appendChild(botones);

      li.appendChild(pie);
    }

    if (e.id === nuevaId) { li.classList.add("entra-item"); }
    listaEntradas.appendChild(li);
  }
  nuevaId = null;

  if (mostradas === 0) {
    const vacio = document.createElement("li");
    vacio.classList.add("vacio");
    vacio.textContent = entradas.length === 0 ? "Todavía no hay entradas. Escribe la primera arriba." : "Ninguna entrada coincide con la búsqueda.";
    listaEntradas.appendChild(vacio);
  }
}

// Agregar una entrada
formularioEntrada.addEventListener("submit", async function (evento) {
  evento.preventDefault();

  const texto = campoEntrada.value.trim();
  if (texto === "") {
    return;
  }

  try {
    // La entrada aparece AL INSTANTE con una copia local y luego se confirma con la nube
    const temporal = { id: "tmp" + Date.now(), texto: texto, creada: Date.now(), editada: false, premiado: false };
    entradas.unshift(temporal);
    nuevaId = temporal.id;
    formularioEntrada.reset();
    mostrarEncabezado(); mostrarEntradas();
    const ref = await addDoc(collection(db, "blogs", blogId, "entradas"), {
      texto: texto,
      premiado: false,
      creada: serverTimestamp() // hora del servidor: de aquí salen el día y la hora que se muestran
    });
    temporal.id = ref.id;
    guardarCacheBlog();
    await guardarResumen(true);
    await darXP("entradaBlog"); // NUEVO: XP por escribir (máx. 3 veces al día)
  } catch (error) {
    entradas = entradas.filter(function (x) { return x.id.indexOf("tmp") !== 0; });
    campoEntrada.value = texto; // te devolvemos lo que escribiste para que no se pierda
    mostrarEncabezado(); mostrarEntradas();
    alert("No se pudo guardar la entrada: " + error.code);
  }
});

// Ctrl + Enter (o Cmd + Enter en Mac) dentro del cuadro = guardar
campoEntrada.addEventListener("keydown", function (evento) {
  if ((evento.ctrlKey || evento.metaKey) && evento.key === "Enter") {
    formularioEntrada.requestSubmit();
  }
});

// Botón de arriba: manda TODAS las entradas del blog en un solo archivo
const botonClaudeTodo = document.getElementById("boton-claude-todo");
botonClaudeTodo.innerHTML = ICONO_CLAUDE + "<span>Enviar a Claude</span>";
botonClaudeTodo.title = "Enviar todo el blog a Claude";
botonClaudeTodo.setAttribute("aria-label", "Enviar a Claude");
botonClaudeTodo.addEventListener("click", async function () {
  try {
    if (!blogActual || entradas.length === 0) { alert("Este blog todavía no tiene entradas."); return; }
    await enviarArchivo(blogActual.titulo, entradas);
  } catch (error) {
    alert("No se pudo crear el archivo: " + (error.message || error.code));
  }
});

// El buscador filtra en vivo, sin pedir nada a la nube
buscador.addEventListener("input", mostrarEntradas);

// Cambiar el título del blog
botonRenombrar.addEventListener("click", async function () {
  // prompt() abre una ventanita con una cajita de texto; devuelve null si la cancelas
  const nuevo = prompt("Nuevo título del blog:", blogActual.titulo);
  if (nuevo === null || nuevo.trim() === "") {
    return;
  }
  try {
    await updateDoc(doc(db, "blogs", blogId), { titulo: nuevo.trim() });
    blogActual.titulo = nuevo.trim();
    mostrarEncabezado();
  } catch (error) {
    alert("No se pudo cambiar el título: " + error.code);
  }
});

// Vaciar todas las entradas del blog SIN eliminar el blog ni otorgar XP
if (botonVaciarBlog) {
  botonVaciarBlog.addEventListener("click", async function () {
    if (!blogActual || entradas.length === 0) { return; }
    const total = entradas.length;
    const pregunta = "¿Borrar todas las " + total + (total === 1 ? " entrada" : " entradas") + " de «" + blogActual.titulo + "»? El blog se conservará.";
    if (!confirm(pregunta)) { return; }
    botonVaciarBlog.disabled = true;
    const ids = entradas.map(function (x) { return x.id; });
    try {
      for (let i = 0; i < ids.length; i++) {
        await deleteDoc(doc(db, "blogs", blogId, "entradas", ids[i]));
      }
      entradas = [];
      editandoId = null;
      await guardarResumen(false);
      guardarCacheBlog();
      mostrarEncabezado();
      mostrarEntradas();
      aviso("Entradas borradas");
    } catch (error) {
      alert("No se pudieron borrar las entradas: " + (error.code || error.message));
      await actualizarBlog();
    }
  });
}

// Borrar el blog completo. Primero hay que borrar sus entradas: Firestore NO borra
// las subcolecciones solo al borrar el documento padre (quedarían huérfanas en la nube).
botonBorrarBlog.addEventListener("click", async function () {
  const pregunta = "¿Borrar el blog «" + blogActual.titulo + "» y sus " + entradas.length + " entradas? No se puede deshacer.";
  if (!confirm(pregunta)) {
    return;
  }
  try {
    for (let i = 0; i < entradas.length; i++) {
      await deleteDoc(doc(db, "blogs", blogId, "entradas", entradas[i].id));
    }
    await deleteDoc(doc(db, "blogs", blogId));
    window.location.href = "blog.html"; // de regreso a la lista
  } catch (error) {
    alert("No se pudo borrar el blog: " + error.code);
  }
});

// ===== REFRESCAR AL VOLVER A LA PÁGINA =====
// Si la dejas abierta y escribes desde otro dispositivo, al volver se vuelve a leer la nube.
// No se refresca mientras editas una entrada, para no borrarte lo que llevas escrito.
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState !== "visible" || !auth.currentUser || editandoId !== null) {
    return;
  }
  if (blogId === null) {
    actualizarLista();
  } else {
    actualizarBlog();
  }
});

// Al volver con el botón "atrás", Safari muestra la página guardada tal como estaba (con datos viejos).
// "pageshow" con persisted = true avisa que pasó eso, y volvemos a leer la nube.
window.addEventListener("pageshow", function (evento) {
  if (evento.persisted && auth.currentUser && editandoId === null) {
    if (blogId === null) { actualizarLista(); } else { actualizarBlog(); }
  }
});