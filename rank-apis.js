// ===== rank-apis.js: búsqueda de portadas y creadores para RANK con APIs públicas (gratis, SIN API key) =====
// Todo funciona directo desde el navegador:
//   - Películas y Canciones -> iTunes Search API vía JSONP (<script> dinámico) con respaldo fetch y Deezer JSONP en Canciones
//   - Series                -> TVMaze (fetch normal: permite CORS)
//   - Libros                -> Open Library (fetch normal: permite CORS)
// Cada buscador devuelve una lista de resultados con la MISMA forma:
//   { titulo, creador, anio, portada, extra, ref }   (ref = datos extra para completar al elegir, ej. id de TVMaze)

const LIMITE = 6;
const ESPERA_MAX = 8000; // ms antes de rendirnos con una búsqueda

// ===== JSONP ligero =====
// Crea <script src="...&callback=nombre">, espera a que la API llame a window[nombre](datos) y limpia todo al terminar.
let contadorJsonp = 0;
export function jsonp(url, espera) {
  return new Promise(function (resolver, rechazar) {
    const nombre = "__leconoJsonp_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6) + "_" + (contadorJsonp++);
    const script = document.createElement("script");
    let terminado = false;
    function limpiar() {
      terminado = true;
      clearTimeout(reloj);
      try { delete window[nombre]; } catch (e) { window[nombre] = undefined; }
      if (script.parentNode) { script.parentNode.removeChild(script); }
    }
    const reloj = setTimeout(function () {
      if (terminado) { return; }
      // Si la respuesta llega tarde, el callback ya no existe: dejamos una función vacía para que no truene
      limpiar(); window[nombre] = function () { try { delete window[nombre]; } catch (e) { /* nada */ } };
      rechazar(new Error("tiempo"));
    }, espera || ESPERA_MAX);
    window[nombre] = function (datos) { if (terminado) { return; } limpiar(); resolver(datos); };
    script.onerror = function () { if (terminado) { return; } limpiar(); rechazar(new Error("red")); };
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = url + (url.indexOf("?") === -1 ? "?" : "&") + "callback=" + encodeURIComponent(nombre);
    document.head.appendChild(script);
  });
}

// fetch con tiempo máximo (para no quedarnos "Buscando..." para siempre)
async function fetchJson(url) {
  const control = typeof AbortController === "function" ? new AbortController() : null;
  const reloj = setTimeout(function () { if (control) { control.abort(); } }, ESPERA_MAX);
  try {
    const r = await fetch(url, control ? { signal: control.signal } : {});
    if (!r.ok) { throw new Error("HTTP " + r.status); }
    return await r.json();
  } finally {
    clearTimeout(reloj);
  }
}

// Pide a iTunes intentando JSONP primero y cayendo a fetch directo si JSONP es bloqueado por el navegador/red
async function consultarItunes(url) {
  try {
    return await jsonp(url);
  } catch (e) {
    return await fetchJson(url);
  }
}

function anioDe(texto) {
  const m = String(texto || "").match(/\d{4}/);
  return m ? m[0] : "";
}

// iTunes da portadas de 100x100: pedimos la versión de 600x600 (alta calidad)
function portadaItunes(url) {
  return url ? https(String(url).replace(/100x100(bb)?/i, "600x600$1")) : "";
}

// Fuerza https en las portadas (algunas APIs devuelven http y el navegador las bloquearía)
function https(url) {
  return url ? String(url).replace(/^http:\/\//i, "https://") : "";
}

// ===== 1) PELÍCULAS: iTunes (JSONP + respaldo) =====
async function buscarPeliculas(q) {
  const base = "https://itunes.apple.com/search?term=" + encodeURIComponent(q);
  let datos = await consultarItunes(base + "&media=movie&entity=movie&limit=" + LIMITE);
  let lista = (datos && Array.isArray(datos.results) ? datos.results : []);
  // Respaldo: a veces iTunes devuelve 0 con media=movie&entity=movie; pedimos búsqueda general y filtramos solo películas
  if (lista.length === 0) {
    datos = await consultarItunes(base + "&limit=25");
    lista = (datos && Array.isArray(datos.results) ? datos.results : []).filter(function (r) { return r.kind === "feature-movie"; }).slice(0, LIMITE);
  }
  return lista.map(function (r) {
    return { titulo: r.trackName || "", creador: r.artistName || "", anio: anioDe(r.releaseDate), portada: portadaItunes(r.artworkUrl100), extra: r.primaryGenreName || "" };
  }).filter(function (r) { return r.titulo; });
}

// ===== 2) CANCIONES: iTunes (JSONP + respaldo fetch + respaldo Deezer JSONP) =====
async function buscarCanciones(q) {
  const base = "https://itunes.apple.com/search?term=" + encodeURIComponent(q);
  let lista = [];
  let falloItunes = null;
  try {
    let datos = await consultarItunes(base + "&media=music&entity=song&limit=" + LIMITE);
    lista = (datos && Array.isArray(datos.results) ? datos.results : []);
    if (lista.length === 0) {
      datos = await consultarItunes(base + "&limit=25");
      lista = (datos && Array.isArray(datos.results) ? datos.results : []).filter(function (r) { return r.kind === "song"; }).slice(0, LIMITE);
    }
  } catch (e) {
    falloItunes = e;
  }
  if (lista.length > 0) {
    return lista.map(function (r) {
      return {
        titulo: r.trackName || "",
        creador: r.artistName || "",
        anio: anioDe(r.releaseDate),
        portada: portadaItunes(r.artworkUrl100),
        extra: r.collectionName || ""
      };
    }).filter(function (r) { return r.titulo; });
  }
  // Respaldo confiable (100% gratis, sin API key): Deezer JSONP con portada 500x500
  try {
    const dz = await jsonp("https://api.deezer.com/search?q=" + encodeURIComponent(q) + "&limit=" + LIMITE + "&output=jsonp");
    const items = dz && Array.isArray(dz.data) ? dz.data : [];
    return items.map(function (r) {
      const alb = r.album || {};
      const img = alb.cover_xl || alb.cover_big || alb.cover_medium || "";
      return {
        titulo: r.title || r.title_short || "",
        creador: (r.artist && r.artist.name) || "",
        anio: "",
        portada: https(img),
        extra: alb.title || ""
      };
    }).filter(function (r) { return r.titulo; });
  } catch (e2) {
    if (falloItunes) { throw falloItunes; }
    return [];
  }
}

// ===== 3) SERIES: TVMaze (fetch con CORS) =====
async function buscarSeries(q) {
  const datos = await fetchJson("https://api.tvmaze.com/search/shows?q=" + encodeURIComponent(q));
  return (Array.isArray(datos) ? datos : []).slice(0, LIMITE).map(function (x) {
    const s = x.show || {};
    const img = s.image ? (s.image.medium || s.image.original) : "";
    const canal = (s.network && s.network.name) || (s.webChannel && s.webChannel.name) || "";
    return { titulo: s.name || "", creador: canal, anio: anioDe(s.premiered), portada: https(img), extra: canal, ref: { tvmazeId: s.id, canal: canal } };
  }).filter(function (r) { return r.titulo; });
}

// Al ELEGIR una serie: intentamos sacar su creador real del "crew"; si no hay, se queda la cadena/plataforma
async function completarSerie(resultado) {
  if (!resultado.ref || !resultado.ref.tvmazeId) { return resultado; }
  try {
    const crew = await fetchJson("https://api.tvmaze.com/shows/" + resultado.ref.tvmazeId + "/crew");
    const creadores = (Array.isArray(crew) ? crew : []).filter(function (c) { return c.type === "Creator" && c.person && c.person.name; })
      .map(function (c) { return c.person.name; });
    if (creadores.length) {
      return Object.assign({}, resultado, { creador: creadores.slice(0, 2).join(", ") });
    }
  } catch (e) { /* sin red o sin datos: usamos la cadena como respaldo */ }
  return Object.assign({}, resultado, { creador: resultado.ref.canal || resultado.creador });
}

// ===== 4) LIBROS: Open Library (fetch con CORS) =====
async function buscarLibros(q) {
  const url = "https://openlibrary.org/search.json?q=" + encodeURIComponent(q) + "&limit=" + LIMITE + "&fields=title,author_name,first_publish_year,cover_i";
  const datos = await fetchJson(url);
  return (datos && Array.isArray(datos.docs) ? datos.docs : []).map(function (d) {
    return {
      titulo: d.title || "",
      creador: d.author_name && d.author_name[0] ? d.author_name[0] : "",
      anio: d.first_publish_year ? String(d.first_publish_year) : "",
      portada: d.cover_i ? "https://covers.openlibrary.org/b/id/" + d.cover_i + "-M.jpg" : "",
      extra: ""
    };
  }).filter(function (r) { return r.titulo; });
}

// ===== CATÁLOGO: qué API usa cada categoría base =====
// Las categorías personalizadas (botón +) NO aparecen aquí: para ellas la búsqueda automática se oculta.
export const FUENTES = {
  "Películas": { buscar: buscarPeliculas, rol: "Director", fuente: "iTunes", forma: "vertical" },
  "Series":    { buscar: buscarSeries, completar: completarSerie, rol: "Creador", fuente: "TVMaze", forma: "vertical" },
  "Libros":    { buscar: buscarLibros, rol: "Autor", fuente: "Open Library", forma: "vertical" },
  "Canciones": { buscar: buscarCanciones, rol: "Cantante / Artista", fuente: "iTunes", forma: "cuadrada" }
};

export function fuenteDe(tipo) {
  return FUENTES[tipo] || null;
}
