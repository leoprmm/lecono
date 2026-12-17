// ===== blog.js: BLOGS con entradas fechadas (Firestore) =====
// Estructura en la nube (como carpetas y archivos):
//   blogs/{idBlog}                  -> { titulo, numEntradas, creada, ultima }
//   blogs/{idBlog}/entradas/{id}    -> { texto, creada, editada }
// Cada blog es un "documento" y sus entradas viven en una "subcolección" dentro de él.
// Una sola página sirve para las dos vistas: blog.html (lista) y blog.html?id=XXXX (un blog abierto).

import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, serverTimestamp
} from "./firebase.js";
import { darXP, XP } from "./perfil.js"; // NUEVO: experiencia y monedas

// ===== QUÉ VISTA MOSTRAR =====

// URLSearchParams lee la parte de la dirección que va después del "?".
// En "blog.html?id=abc123", .get("id") devuelve "abc123". Si no hay "?id=", devuelve null.
const blogId = new URLSearchParams(window.location.search).get("id");

// ===== DATOS =====

let blogs = [];          // lista de blogs: { id, titulo, numEntradas, creada, ultima }
let blogActual = null;   // el blog abierto (uno de la lista de arriba), o null
let entradas = [];       // entradas del blog abierto: { id, texto, creada, editada }
let editandoId = null;   // id de la entrada que se está editando (null = ninguna)

// ===== ELEMENTOS DEL HTML =====

const vistaLista = document.getElementById("vista-lista");
const vistaBlog = document.getElementById("vista-blog");

// Vista 1
const formularioBlog = document.getElementById("formulario-blog");
const campoTituloBlog = document.getElementById("titulo-blog");
const listaBlogs = document.getElementById("lista-blogs");

// Vista 2
const tituloAbierto = document.getElementById("titulo-abierto");
const resumenAbierto = document.getElementById("resumen-abierto");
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
function aMilisegundos(marca) {
  return marca && marca.toMillis ? marca.toMillis() : 0;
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

// ===== SESIÓN =====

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
    await actualizarBlog();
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
  } catch (error) {
    alert("No se pudieron cargar los blogs: " + error.code);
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
    // Buscamos el blog por id dentro de la lista (son pocos, así que es lo más simple)
    const resBlogs = await getDocs(collection(db, "blogs"));
    let encontrado = null;
    for (let i = 0; i < resBlogs.docs.length; i++) {
      if (resBlogs.docs[i].id === blogId) {
        const datos = resBlogs.docs[i].data();
        encontrado = {
          id: blogId,
          titulo: datos.titulo || "(sin título)",
          creada: aMilisegundos(datos.creada),
          ultima: aMilisegundos(datos.ultima)
        };
      }
    }
    if (encontrado === null) {
      return false; // ese blog no existe (¿lo borraste?)
    }

    // Las entradas viven en la subcolección: collection(db, "blogs", idDelBlog, "entradas")
    const resEntradas = await getDocs(collection(db, "blogs", blogId, "entradas"));
    const nuevas = [];
    for (let i = 0; i < resEntradas.docs.length; i++) {
      const d = resEntradas.docs[i];
      const datos = d.data();
      nuevas.push({
        id: d.id,
        texto: datos.texto || "",
        creada: aMilisegundos(datos.creada),
        editada: datos.editada === true
      });
    }
    nuevas.sort(function (a, b) {
      return b.creada - a.creada; // la más reciente arriba
    });

    blogActual = encontrado;
    entradas = nuevas;
    return true;
  } catch (error) {
    alert("No se pudo cargar el blog: " + error.code);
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
    botonRenombrar.hidden = true;
    botonBorrarBlog.hidden = true;
    return;
  }
  if (resultado === null) {
    return; // sin conexión: ya se avisó con alert
  }
  mostrarEncabezado();
  mostrarEntradas();
}

function mostrarEncabezado() {
  tituloAbierto.textContent = blogActual.titulo;
  document.title = "Lecono - " + blogActual.titulo; // el título de la pestaña
  const cuantas = entradas.length + (entradas.length === 1 ? " entrada" : " entradas");
  resumenAbierto.textContent = cuantas + " · creado el " + fechaCorta(blogActual.creada);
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
        await updateDoc(doc(db, "blogs", blogId, "entradas", e.id), { texto: nuevoTexto, editada: true });
        editandoId = null;
        await actualizarBlog();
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
      info.textContent = hora(e.creada) + (e.editada ? " · editada" : "");
      pie.appendChild(info);

      const botones = document.createElement("div");
      botones.classList.add("nota-botones");
      botones.appendChild(crearBoton("Editar", async function () {
        editandoId = e.id;
        mostrarEntradas();
      }));
      botones.appendChild(crearBoton("Borrar", async function () {
        await deleteDoc(doc(db, "blogs", blogId, "entradas", e.id));
        await actualizarBlog();
        await guardarResumen(false);
      }));
      pie.appendChild(botones);

      li.appendChild(pie);
    }

    listaEntradas.appendChild(li);
  }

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
    await addDoc(collection(db, "blogs", blogId, "entradas"), {
      texto: texto,
      creada: serverTimestamp() // hora del servidor: de aquí salen el día y la hora que se muestran
    });
    formularioEntrada.reset();
    darXP("entradaBlog"); // NUEVO: XP por escribir (máx. 3 veces al día)
    await actualizarBlog();
    await guardarResumen(true);
  } catch (error) {
    alert("No se pudo guardar la entrada: " + error.code);
  }
});

// Ctrl + Enter (o Cmd + Enter en Mac) dentro del cuadro = guardar
campoEntrada.addEventListener("keydown", function (evento) {
  if ((evento.ctrlKey || evento.metaKey) && evento.key === "Enter") {
    formularioEntrada.requestSubmit();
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