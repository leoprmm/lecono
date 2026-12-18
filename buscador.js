// ===== buscador.js: buscador GLOBAL del menú =====
// Busca en todos tus módulos y te dice DÓNDE está cada cosa (con enlace directo).
// Lee de la nube la primera vez que tocas la cajita y guarda una copia en memoria para ir rápido.
import {
  auth, db, onAuthStateChanged, collection, getDocs
} from "./firebase.js";

const caja = document.getElementById("buscador-global");
const resultados = document.getElementById("resultados-busqueda");
let indice = null;        // lista de { modulo, texto, detalle, enlace }
let cargando = false;

// Lee una colección completa y devuelve sus documentos como [{id, ...datos}]
async function leer(...ruta) {
  try {
    const res = await getDocs(collection(db, ...ruta));
    return res.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
  } catch (error) {
    return []; // si una colección falla, seguimos con las demás
  }
}

// Construye el índice con todo lo "buscable"
async function construirIndice() {
  const lista = [];
  const [pend, peli, porver, rank, blogs, cuentas, habitos] = await Promise.all([
    leer("pendientes"), leer("peliculas"), leer("porver"), leer("rank"), leer("blogs"), leer("cuentas"), leer("habitos")
  ]);

  pend.forEach(function (p) {
    lista.push({ modulo: "⏰ Pendientes", texto: p.texto || "", detalle: p.categoria || "", enlace: "pendientes.html" });
  });
  peli.forEach(function (p) {
    lista.push({ modulo: "🎬 Películas", texto: p.titulo || "", detalle: p.resena || "", enlace: "peliculas.html" });
  });
  porver.forEach(function (p) {
    lista.push({ modulo: "📌 Por ver", texto: p.titulo || "", detalle: "", enlace: "peliculas.html" });
  });
  rank.forEach(function (r) {
    lista.push({ modulo: "🏆 Rank · " + (r.tipo || ""), texto: r.titulo || "", detalle: (r.tier ? "Rango " + r.tier + " " : "Por ver ") + (r.creador ? r.creador + " " : "") + (r.resena || ""), enlace: "peliculas.html" });
  });
  habitos.forEach(function (h) {
    lista.push({ modulo: "🎮 Weekl", texto: h.nombre || "", detalle: "", enlace: "weekl.html" });
  });

  // Subcolecciones de blogs y cuentas en paralelo (en vez de esperar una por una)
  const [entradasPorBlog, renglonesPorCuenta] = await Promise.all([
    Promise.all(blogs.map(function (b) { return leer("blogs", b.id, "entradas"); })),
    Promise.all(cuentas.map(function (c) { return leer("cuentas", c.id, "renglones"); }))
  ]);

  // Blogs: el título y también cada entrada (cada blog tiene su subcolección)
  blogs.forEach(function (b, i) {
    const enlace = "blog.html?id=" + encodeURIComponent(b.id);
    lista.push({ modulo: "📝 Moi", texto: b.titulo || "", detalle: "", enlace: enlace });
    entradasPorBlog[i].forEach(function (e) {
      lista.push({ modulo: "📝 Moi · " + (b.titulo || ""), texto: e.texto || "", detalle: "", enlace: enlace });
    });
  });
  // Cuentas: el nombre y cada renglón
  cuentas.forEach(function (c, i) {
    const enlace = "cuentas.html?id=" + encodeURIComponent(c.id);
    lista.push({ modulo: "🧮 Cuentas", texto: c.titulo || "", detalle: "", enlace: enlace });
    renglonesPorCuenta[i].forEach(function (r) {
      lista.push({ modulo: "🧮 Cuentas · " + (c.titulo || ""), texto: r.concepto || "", detalle: "", enlace: enlace });
    });
  });
  return lista;
}

// Recorta un texto largo alrededor de la palabra encontrada, para mostrar un fragmento
function fragmento(texto, buscado) {
  const pos = texto.toLowerCase().indexOf(buscado);
  if (pos === -1) { return texto.slice(0, 80); }
  const ini = Math.max(0, pos - 30);
  return (ini > 0 ? "…" : "") + texto.slice(ini, pos + buscado.length + 50) + (pos + buscado.length + 50 < texto.length ? "…" : "");
}

function buscar() {
  resultados.innerHTML = "";
  const q = caja.value.trim().toLowerCase();
  if (q.length < 2) { return; } // con 1 letra saldría todo
  if (indice === null) {
    const l = document.createElement("li");
    l.classList.add("vacio");
    l.textContent = "Cargando…";
    resultados.appendChild(l);
    return;
  }

  let n = 0;
  for (let i = 0; i < indice.length && n < 30; i++) {
    const it = indice[i];
    const enTexto = it.texto.toLowerCase().indexOf(q) !== -1;
    const enDetalle = it.detalle.toLowerCase().indexOf(q) !== -1;
    if (!enTexto && !enDetalle) { continue; }
    n++;

    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = it.enlace;
    const donde = document.createElement("span");
    donde.classList.add("blog-resumen");
    donde.textContent = it.modulo;                       // EN DÓNDE está
    const que = document.createElement("strong");
    que.textContent = fragmento(enTexto ? it.texto : it.detalle, q);
    a.appendChild(donde);
    a.appendChild(que);
    li.appendChild(a);
    resultados.appendChild(li);
  }
  if (n === 0) {
    const l = document.createElement("li");
    l.classList.add("vacio");
    l.textContent = "No encontré nada con «" + caja.value.trim() + "».";
    resultados.appendChild(l);
  }
}

// Al tocar la cajita (con sesión iniciada) se arma el índice, una vez
caja.addEventListener("focus", async function () {
  if (cargando || !auth.currentUser) { return; }
  cargando = true;
  indice = await construirIndice();
  cargando = false;
  buscar(); // por si ya habías escrito algo mientras cargaba
});
caja.addEventListener("input", buscar);

// Mostramos la caja solo con sesión iniciada. Al cerrar sesión: se oculta, se borra el índice y lo escrito
onAuthStateChanged(auth, function (usuario) {
  caja.hidden = !usuario;   // sin sesión (usuario vacío) = oculta; con sesión = visible
  if (!usuario) { indice = null; resultados.innerHTML = ""; caja.value = ""; }
});