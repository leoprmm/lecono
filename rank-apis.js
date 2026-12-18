// ===== rank-apis.js: búsqueda de portadas y creadores para RANK con APIs públicas (gratis, SIN API key) =====
// Todo funciona directo desde el navegador:
//   - Películas -> iTunes MX + iTunes US (JSONP/fetch) + catálogo público IMDb (CORS) deduplicado
//   - Series    -> TVMaze (CORS + /crew para Creador) + iTunes tvShow (MX/US) + catálogo público IMDb (CORS) deduplicado
//   - Canciones -> iTunes (JSONP/fetch) + respaldo Deezer JSONP
// Cada buscador devuelve una lista de resultados con la MISMA forma:
//   { titulo, creador, anio, portada, extra, ref }   (ref = datos extra para completar al elegir)

const LIMITE = 10;
const LIMITE_CANCIONES = 6;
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

// Portada IMDb/Amazon optimizada (~500px ancho) para cargar rápido y nítido
function portadaImdb(url) {
  if (!url) { return ""; }
  return https(String(url)).replace(/\._V1_.*\.jpg$/i, "._V1_UX500_.jpg");
}

// Fuerza https en las portadas (algunas APIs devuelven http y el navegador las bloquearía)
function https(url) {
  return url ? String(url).replace(/^http:\/\//i, "https://") : "";
}

// Clave normalizada para deduplicar resultados entre fuentes (sin acentos, signos ni mayúsculas)
function claveDedupe(titulo, anio) {
  const base = String(titulo || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return base + "|" + (anio || "");
}

// Mezcla y deduplica listas priorizando el orden de llegada y rellenando campos faltantes (portada/creador/ref)
function mezclarResultados(listas, limite) {
  const mapa = new Map();
  const sinAnio = new Map();
  listas.forEach(function (lista) {
    (lista || []).forEach(function (item) {
      if (!item || !item.titulo) { return; }
      const k = claveDedupe(item.titulo, item.anio);
      const kBase = claveDedupe(item.titulo, "");
      let prev = mapa.get(k);
      if (!prev && item.anio && sinAnio.has(kBase)) {
        prev = sinAnio.get(kBase);
        if (!prev.anio) { prev.anio = item.anio; }
      }
      if (!prev && !item.anio && sinAnio.has(kBase)) {
        prev = sinAnio.get(kBase);
      }
      if (prev) {
        if (!prev.portada && item.portada) { prev.portada = item.portada; }
        if (!prev.creador && item.creador) { prev.creador = item.creador; }
        if (!prev.extra && item.extra) { prev.extra = item.extra; }
        if (!prev.ref && item.ref) { prev.ref = item.ref; }
        return;
      }
      const copia = Object.assign({}, item);
      mapa.set(k, copia);
      if (!sinAnio.has(kBase)) { sinAnio.set(kBase, copia); }
    });
  });
  return Array.from(mapa.values()).slice(0, limite || LIMITE);
}

// ===== ENDPOINT PÚBLICO DE CATÁLOGO COMPLETO (IMDb Suggestions con CORS nativo, sin API key) =====
async function buscarImdb(q, tiposPermitidos) {
  const limpio = encodeURIComponent(String(q || "").trim());
  const datos = await fetchJson("https://v3.sg.media-imdb.com/suggestion/x/" + limpio + ".json");
  const arr = datos && Array.isArray(datos.d) ? datos.d : [];
  return arr
    .filter(function (x) { return x && x.l && tiposPermitidos.indexOf(x.qid) !== -1; })
    .map(function (x) {
      const img = x.i && x.i.imageUrl ? portadaImdb(x.i.imageUrl) : "";
      return {
        titulo: x.l || "",
        creador: x.s || "", // elenco/crédito como respaldo si no se encuentra director/creador
        anio: x.y ? String(x.y) : "",
        portada: img,
        extra: "",
        ref: { fuente: "imdb", imdbId: x.id || "" }
      };
    });
}

// ===== 1) PELÍCULAS: iTunes MX + iTunes US + IMDb público (deduplicado) =====
async function itunesPeliculasRegion(q, pais) {
  const base = "https://itunes.apple.com/search?term=" + encodeURIComponent(q) + "&country=" + pais;
  let datos = await consultarItunes(base + "&media=movie&entity=movie&limit=12");
  let lista = datos && Array.isArray(datos.results) ? datos.results : [];
  if (lista.length === 0) {
    datos = await consultarItunes(base + "&limit=25");
    lista = (datos && Array.isArray(datos.results) ? datos.results : [])
      .filter(function (r) { return r.kind === "feature-movie"; })
      .slice(0, 12);
  }
  return lista.map(function (r) {
    return {
      titulo: r.trackName || "",
      creador: r.artistName || "", // Director
      anio: anioDe(r.releaseDate),
      portada: portadaItunes(r.artworkUrl100),
      extra: r.primaryGenreName || ""
    };
  }).filter(function (r) { return r.titulo; });
}

async function buscarPeliculas(q) {
  const [resMx, resUs, resImdb] = await Promise.allSettled([
    itunesPeliculasRegion(q, "mx"),
    itunesPeliculasRegion(q, "us"),
    buscarImdb(q, ["movie", "tvMovie"])
  ]);
  const mx = resMx.status === "fulfilled" ? resMx.value : [];
  const us = resUs.status === "fulfilled" ? resUs.value : [];
  const imdb = resImdb.status === "fulfilled" ? resImdb.value : [];
  if (resMx.status === "rejected" && resUs.status === "rejected" && resImdb.status === "rejected") {
    throw resImdb.reason || resMx.reason;
  }
  // Priorizamos iTunes MX (títulos en español + director real), luego iTunes US (director real), luego IMDb (streaming/catálogo completo)
  return mezclarResultados([mx, us, imdb], LIMITE);
}

// Al elegir una película venida de IMDb, intentamos conseguir el Director real en iTunes (MX/US)
async function completarPelicula(resultado) {
  if (!resultado || !resultado.ref || resultado.ref.fuente !== "imdb") { return resultado; }
  try {
    const candidatos = await itunesPeliculasRegion(resultado.titulo, "us");
    const kObj = claveDedupe(resultado.titulo, resultado.anio);
    const kBase = claveDedupe(resultado.titulo, "");
    const match = candidatos.find(function (c) {
      return claveDedupe(c.titulo, c.anio) === kObj || claveDedupe(c.titulo, "") === kBase;
    });
    if (match && match.creador) {
      return Object.assign({}, resultado, {
        creador: match.creador,
        portada: resultado.portada || match.portada,
        anio: resultado.anio || match.anio
      });
    }
  } catch (e) { /* nos quedamos con los datos de IMDb */ }
  return resultado;
}

// ===== 2) SERIES: TVMaze + iTunes tvShow (MX/US) + IMDb público (deduplicado) =====
async function buscarSeriesTvmaze(q) {
  const datos = await fetchJson("https://api.tvmaze.com/search/shows?q=" + encodeURIComponent(q));
  return (Array.isArray(datos) ? datos : []).slice(0, LIMITE).map(function (x) {
    const s = x.show || {};
    const img = s.image ? (s.image.medium || s.image.original) : "";
    const canal = (s.network && s.network.name) || (s.webChannel && s.webChannel.name) || "";
    return {
      titulo: s.name || "",
      creador: canal,
      anio: anioDe(s.premiered),
      portada: https(img),
      extra: canal,
      ref: { fuente: "tvmaze", tvmazeId: s.id, canal: canal }
    };
  }).filter(function (r) { return r.titulo; });
}

async function itunesSeriesRegion(q, pais) {
  const url = "https://itunes.apple.com/search?term=" + encodeURIComponent(q) + "&country=" + pais + "&media=tvShow&entity=tvSeason&limit=8";
  const datos = await consultarItunes(url);
  const lista = datos && Array.isArray(datos.results) ? datos.results : [];
  return lista.map(function (r) {
    const nombre = String(r.artistName || r.collectionName || "").replace(/,?\s*(Season|Temporada)\s*\d+.*$/i, "").trim();
    return {
      titulo: nombre,
      creador: r.primaryGenreName || "",
      anio: anioDe(r.releaseDate),
      portada: portadaItunes(r.artworkUrl100),
      extra: r.primaryGenreName || ""
    };
  }).filter(function (r) { return r.titulo; });
}

async function buscarSeries(q) {
  const [resTv, resImdb, resMx, resUs] = await Promise.allSettled([
    buscarSeriesTvmaze(q),
    buscarImdb(q, ["tvSeries", "tvMiniSeries"]),
    itunesSeriesRegion(q, "mx"),
    itunesSeriesRegion(q, "us")
  ]);
  const tv = resTv.status === "fulfilled" ? resTv.value : [];
  const imdb = resImdb.status === "fulfilled" ? resImdb.value : [];
  const mx = resMx.status === "fulfilled" ? resMx.value : [];
  const us = resUs.status === "fulfilled" ? resUs.value : [];
  if (resTv.status === "rejected" && resImdb.status === "rejected" && resMx.status === "rejected" && resUs.status === "rejected") {
    throw resTv.reason || resImdb.reason;
  }
  // TVMaze primero (trae id para buscar Creator en /crew), luego IMDb (cubre español y streaming), luego iTunes MX/US
  return mezclarResultados([tv, imdb, mx, us], LIMITE);
}

// Al ELEGIR una serie: buscamos el Creador real en TVMaze (/crew). Si vino de IMDb/iTunes, primero resolvemos su id en TVMaze.
async function completarSerie(resultado) {
  let tvmazeId = resultado && resultado.ref && resultado.ref.tvmazeId ? resultado.ref.tvmazeId : null;
  let canal = (resultado && resultado.ref && resultado.ref.canal) || "";
  if (!tvmazeId && resultado && resultado.titulo) {
    try {
      const show = await fetchJson("https://api.tvmaze.com/singlesearch/shows?q=" + encodeURIComponent(resultado.titulo));
      if (show && show.id) {
        tvmazeId = show.id;
        canal = (show.network && show.network.name) || (show.webChannel && show.webChannel.name) || canal;
      }
    } catch (e) { /* sin coincidencia en TVMaze: conservamos el dato actual */ }
  }
  if (!tvmazeId) { return resultado; }
  try {
    const crew = await fetchJson("https://api.tvmaze.com/shows/" + tvmazeId + "/crew");
    const creadores = (Array.isArray(crew) ? crew : [])
      .filter(function (c) { return c.type === "Creator" && c.person && c.person.name; })
      .map(function (c) { return c.person.name; });
    if (creadores.length) {
      return Object.assign({}, resultado, { creador: creadores.slice(0, 2).join(", ") });
    }
  } catch (e) { /* sin red o sin datos: usamos la cadena o respaldo */ }
  return Object.assign({}, resultado, { creador: canal || resultado.creador });
}

// ===== 3) CANCIONES: iTunes (JSONP + respaldo fetch + respaldo Deezer JSONP) =====
async function buscarCanciones(q) {
  const base = "https://itunes.apple.com/search?term=" + encodeURIComponent(q);
  let lista = [];
  let falloItunes = null;
  try {
    let datos = await consultarItunes(base + "&media=music&entity=song&limit=" + LIMITE_CANCIONES);
    lista = (datos && Array.isArray(datos.results) ? datos.results : []);
    if (lista.length === 0) {
      datos = await consultarItunes(base + "&limit=25");
      lista = (datos && Array.isArray(datos.results) ? datos.results : []).filter(function (r) { return r.kind === "song"; }).slice(0, LIMITE_CANCIONES);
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
    const dz = await jsonp("https://api.deezer.com/search?q=" + encodeURIComponent(q) + "&limit=" + LIMITE_CANCIONES + "&output=jsonp");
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

// ===== CATÁLOGO: qué API usa cada categoría base =====
// Las categorías personalizadas (botón +) NO aparecen aquí: para ellas la búsqueda automática se oculta.
export const FUENTES = {
  "Películas": { buscar: buscarPeliculas, completar: completarPelicula, rol: "Director", fuente: "iTunes · IMDb", forma: "vertical" },
  "Series":    { buscar: buscarSeries, completar: completarSerie, rol: "Creador", fuente: "TVMaze · IMDb", forma: "vertical" },
  "Canciones": { buscar: buscarCanciones, rol: "Cantante / Artista", fuente: "iTunes", forma: "cuadrada" }
};

export function fuenteDe(tipo) {
  return FUENTES[tipo] || null;
}
