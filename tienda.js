// ===== tienda.js: comprar y usar banners, mascotas y temas (con apartados) =====
import { auth, onAuthStateChanged } from "./firebase.js";
import { BANNERS, BANNER_DEFAULT, buscarBanner, leerPerfil, comprarBanner, usarBanner, comprarMascota, usarMascota, comprarTema, usarTema, pintarBarraXP, iconoMoneda, aviso } from "./perfil.js";
import { BANNERS_ESPECIALES } from "./banners.js";
import { RAREZAS, buscarRareza, crearBadgeRareza, ordenarPorRareza } from "./rarezas.js";
import { MASCOTAS, MASCOTAS_ESPECIALES, mascotaDe } from "./mascotas.js";
import { TEMAS_TIENDA, claveCompraTema } from "./temas.js";

let apartado = "banners";      // cuál apartado se ve: banners | mascotas | temas
let rarezaBanner = "todos";    // filtro de rareza en Banners: todos | poor | rare | super-rare | epic | legendary | especial
let rarezaMascota = "todos";   // filtro de rareza en Mascotas: todos | poor | rare | super-rare | epic | legendary | especial
let rarezaTema = "todos";      // filtro de rareza en Temas: todos | poor | rare | super-rare | epic | legendary | especial

function irAApartado(nuevo) {
  apartado = nuevo;
  document.querySelectorAll("#apartados button").forEach(function (o) {
    o.classList.toggle("activo", o.dataset.apartado === apartado);
  });
  dibujar();
}

// Botones de los apartados (Banners / Mascotas / Temas)
document.querySelectorAll("#apartados button").forEach(function (b) {
  b.addEventListener("click", function () {
    irAApartado(b.dataset.apartado);
  });
});

const vitrina = document.getElementById("vitrina");
const barra = document.getElementById("barra-xp");

onAuthStateChanged(auth, function (usuario) {
  if (!usuario) { window.location.href = "index.html"; return; }
  dibujar();
});

// NUEVO: escribe un mensaje en la propia página. En el iPhone un alert() se pierde fácil
// y, si algo falla al cargar, antes la tienda se quedaba en blanco sin decir nada.
function mensaje(texto) {
  vitrina.innerHTML = "";
  const p = document.createElement("p");
  p.textContent = texto;
  vitrina.appendChild(p);
}

async function dibujar() {
  let perfil;
  try {
    perfil = await leerPerfil();
  } catch (error) {
    mensaje("No se pudo cargar tu perfil: " + (error.code || error.message));
    return;
  }
  pintarBarraXP(barra, perfil);
  vitrina.innerHTML = "";

  if (apartado === "mascotas") { dibujarMascotas(perfil); return; }
  if (apartado === "temas") { dibujarTemas(perfil); return; }
  dibujarBanners(perfil);
}

// Tarjeta de mascota especial vinculada a un tema exclusivo (ej. Shai-Hulud en Dune)
function dibujarTarjetaEspecial(m, perfil, actual, temaActual) {
  const tarjeta = document.createElement("div");
  tarjeta.classList.add("articulo", "articulo-especial", "rar-especial");

  const vista = document.createElement("div");
  vista.classList.add("banner", "banner-mini", "mascota-vista");
  vista.innerHTML = m.poses.tumbado;
  tarjeta.appendChild(vista);

  const fila = document.createElement("div");
  fila.classList.add("articulo-fila");

  const esTemaActivo = temaActual === m.temaId;
  const tengoTema = m.precioTema === 0 || perfil.comprados.indexOf(claveCompraTema(m.temaId)) !== -1;
  const enUso = actual !== null && actual.deTema === m.temaId && actual.def.id === m.id;

  const info = document.createElement("div");
  info.classList.add("articulo-info");

  const tituloFila = document.createElement("div");
  tituloFila.classList.add("tema-titulo-fila");
  const nombre = document.createElement("strong");
  nombre.classList.add("rareza-arcoiris-txt");
  nombre.textContent = m.nombre;
  tituloFila.appendChild(nombre);
  tituloFila.appendChild(crearBadgeRareza("especial"));
  info.appendChild(tituloFila);

  const sub = document.createElement("small");
  sub.classList.add("secundario-texto");
  sub.textContent = m.especie + " · " + (m.etiqueta || ("Exclusiva de " + m.temaNombre)) + (enUso ? " · En uso" : "");
  info.appendChild(sub);
  fila.appendChild(info);

  const boton = document.createElement("button");
  boton.type = "button";
  boton.classList.add("btn-especial");
  let nota = "";

  if (enUso) {
    tarjeta.classList.add("en-uso");
    boton.textContent = "Quitar";
    boton.addEventListener("click", async function () {
      boton.disabled = true;
      try { await usarMascota({ id: "ninguna" }); await dibujar(); }
      catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
    });
  } else if (esTemaActivo) {
    boton.textContent = "Usar";
    boton.addEventListener("click", async function () {
      boton.disabled = true;
      try {
        const mascAct = perfil.mascota;
        const previoM = mascAct && mascAct.tipo === "tema" ? (mascAct.previo || null) : (mascAct || null);
        await usarMascota({ tipo: "tema", id: m.temaId, previo: previoM });
        await dibujar();
      } catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
    });
  } else if (tengoTema) {
    boton.textContent = "Activar " + m.temaNombre;
    nota = "Requiere el tema " + m.temaNombre + " activo.";
    boton.addEventListener("click", async function () {
      boton.disabled = true;
      try { await usarTema(m.temaId); await dibujar(); }
      catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
    });
  } else {
    boton.textContent = "Ver tema";
    nota = "Se desbloquea con el tema " + m.temaNombre + ".";
    boton.addEventListener("click", function () { irAApartado("temas"); });
  }

  fila.appendChild(boton);
  tarjeta.appendChild(fila);

  if (nota !== "") {
    const avisoTema = document.createElement("div");
    avisoTema.classList.add("secundario-texto");
    avisoTema.textContent = nota;
    tarjeta.appendChild(avisoTema);
  }
  vitrina.appendChild(tarjeta);
}

// ----- Apartado: MASCOTAS (estructura por rarezas lista + animales actuales visibles sin reclasificar aún) -----
function dibujarMascotas(perfil) {
  const actual = mascotaDe(perfil);                    // { def, lugares } o null si la quitaste
  const temaActual = window.LeconoTema ? window.LeconoTema.actual() : (document.documentElement.getAttribute("data-tema") || "negro");

  const pista = rarezaMascota === "especial"
    ? "Mascotas exclusivas vinculadas a temas especiales de la tienda."
    : "Cada vez que abres el inicio, tu mascota aparece en un lugar al azar.";

  vitrina.appendChild(crearBarraRarezas(rarezaMascota, function (nueva) {
    rarezaMascota = nueva;
    dibujar();
  }, pista));

  // Si un animal ya tiene rareza asignada se filtra y ordena por ella; si aún no está clasificado, se muestra primero en "Todos"
  const sinClasificar = MASCOTAS.filter(function (m) { return !m.rareza; });
  const clasificados = ordenarPorRareza(MASCOTAS.filter(function (m) { return !!m.rareza; }));
  const visibles = (rarezaMascota === "todos" ? sinClasificar.concat(clasificados) : clasificados).filter(function (m) {
    if (rarezaMascota === "todos") { return true; }
    return m.rareza === rarezaMascota;
  });

  visibles.forEach(function (m) {
    const rar = m.rareza ? buscarRareza(m.rareza) : null;
    const tarjeta = document.createElement("div");
    tarjeta.classList.add("articulo");
    if (rar) { tarjeta.classList.add(rar.clase); }

    const vista = document.createElement("div");       // vista previa de la mascota
    vista.classList.add("banner", "banner-mini", "mascota-vista");
    vista.innerHTML = m.poses.tumbado;
    tarjeta.appendChild(vista);

    const fila = document.createElement("div");
    fila.classList.add("articulo-fila");

    const tengo = m.precio === 0 || perfil.comprados.indexOf(m.id) !== -1;
    const enUso = actual !== null && !actual.deTema && actual.def.id === m.id;

    const info = document.createElement("div");
    info.classList.add("articulo-info");
    const tituloFila = document.createElement("div");
    tituloFila.classList.add("tema-titulo-fila");
    const nombre = document.createElement("strong");
    nombre.textContent = m.nombre;
    tituloFila.appendChild(nombre);
    if (rar) { tituloFila.appendChild(crearBadgeRareza(m.rareza)); }
    info.appendChild(tituloFila);

    const sub = document.createElement("small");
    sub.classList.add("secundario-texto");
    sub.textContent = m.especie + (enUso ? " · En uso" : "");
    info.appendChild(sub);
    fila.appendChild(info);

    const boton = document.createElement("button");
    boton.type = "button";
    let textoFaltan = "";
    if (enUso) {
      tarjeta.classList.add("en-uso");
      boton.textContent = "Quitar";
      boton.addEventListener("click", async function () {
        boton.disabled = true;
        try { await usarMascota({ id: "ninguna" }); await dibujar(); } catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
      });
    } else if (tengo) {
      boton.textContent = "Usar";
      boton.addEventListener("click", async function () {
        boton.disabled = true;
        try { await usarMascota({ id: m.id }); await dibujar(); } catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
      });
    } else {
      boton.innerHTML = '<span class="precio-btn">' + iconoMoneda() + ' ' + m.precio + '</span>';
      if (perfil.monedas < m.precio) {
        boton.disabled = true;
        textoFaltan = "Te faltan " + (m.precio - perfil.monedas) + " monedas";
      }
      boton.addEventListener("click", async function () {
        if (!confirm("¿Comprar a " + m.nombre + " por " + m.precio + " monedas?")) { return; }
        boton.disabled = true;
        try { await comprarMascota(m.id); await usarMascota({ id: m.id }); aviso("¡Mascota «" + m.nombre + "» desbloqueada!", true); await dibujar(); }
        catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
      });
    }
    fila.appendChild(boton);
    tarjeta.appendChild(fila);

    if (textoFaltan !== "") {
      const faltan = document.createElement("div");
      faltan.classList.add("secundario-texto");
      faltan.textContent = textoFaltan;
      tarjeta.appendChild(faltan);
    }
    vitrina.appendChild(tarjeta);
  });

  // Mascotas especiales (ej. Shai-Hulud en Dune, Graduation Bear): solo en "Especial" o "Todos"
  const mostrarEspeciales = rarezaMascota === "especial" || rarezaMascota === "todos";
  if (mostrarEspeciales) {
    MASCOTAS_ESPECIALES.forEach(function (m) {
      dibujarTarjetaEspecial(m, perfil, actual, temaActual);
    });
  }

  // Estado limpio para apartados de rareza listos para clasificar mascotas
  if (visibles.length === 0 && (!mostrarEspeciales || MASCOTAS_ESPECIALES.length === 0)) {
    const rar = buscarRareza(rarezaMascota);
    const vacio = document.createElement("div");
    vacio.classList.add("rareza-vacio", rar.clase);
    vacio.textContent = "Apartado " + rar.nombre + " listo · Próximamente clasificaremos las mascotas de esta rareza aquí.";
    vitrina.appendChild(vacio);
  }
}

// ----- Apartado: TEMAS (organizados por rareza: Poor · Super Rare · Legendary · Especial) -----
function dibujarTemas(perfil) {
  const actual = window.LeconoTema ? window.LeconoTema.actual() : (document.documentElement.getAttribute("data-tema") || "negro");
  try { localStorage.setItem("lecono-temas-comprados", JSON.stringify(perfil.comprados)); } catch (e) { /* nada */ }

  const pista = rarezaTema === "especial"
    ? "Paquetes completos: transforman la UI e incluyen banner y mascota exclusiva."
    : (rarezaTema === "poor"
      ? "Temas gratuitos incluidos por defecto."
      : "Ordenados por rareza: Poor · Rare · Super Rare · Epic · Legendary · Especial.");

  vitrina.appendChild(crearBarraRarezas(rarezaTema, function (nueva) {
    rarezaTema = nueva;
    dibujar();
  }, pista));

  const ordenados = ordenarPorRareza(TEMAS_TIENDA).filter(function (t) {
    return rarezaTema === "todos" || t.rareza === rarezaTema;
  });

  ordenados.forEach(function (t) {
    const rar = buscarRareza(t.rareza);
    const esEspecial = t.rareza === "especial";
    const tarjeta = document.createElement("div");
    tarjeta.classList.add("articulo", "articulo-tema", rar.clase);
    if (esEspecial) { tarjeta.classList.add("articulo-especial"); }

    const vista = document.createElement("div");
    vista.classList.add("banner", "banner-mini", "tema-vista");
    vista.innerHTML = t.preview;
    tarjeta.appendChild(vista);

    const fila = document.createElement("div");
    fila.classList.add("articulo-fila");

    const tengo = t.precio === 0 || perfil.comprados.indexOf(claveCompraTema(t.id)) !== -1;
    const enUso = actual === t.id;

    const info = document.createElement("div");
    info.classList.add("articulo-info");
    const tituloFila = document.createElement("div");
    tituloFila.classList.add("tema-titulo-fila");
    const nombre = document.createElement("strong");
    if (esEspecial) { nombre.classList.add("rareza-arcoiris-txt"); }
    nombre.textContent = t.nombre;
    tituloFila.appendChild(nombre);
    tituloFila.appendChild(crearBadgeRareza(t.rareza));
    if (t.etiqueta) {
      const et = document.createElement("span");
      et.classList.add("tema-badge");
      et.textContent = t.etiqueta;
      tituloFila.appendChild(et);
    }
    info.appendChild(tituloFila);
    const desc = document.createElement("small");
    desc.classList.add("secundario-texto");
    desc.textContent = t.descripcion;
    info.appendChild(desc);
    fila.appendChild(info);

    const boton = document.createElement("button");
    boton.type = "button";
    if (esEspecial) { boton.classList.add("btn-especial"); }
    let textoFaltan = "";
    if (enUso) {
      tarjeta.classList.add("en-uso");
      boton.textContent = "En uso ✓";
      boton.disabled = true;
    } else if (tengo) {
      boton.textContent = "Usar";
      boton.addEventListener("click", async function () {
        boton.disabled = true;
        await usarTema(t.id);
        await dibujar();
      });
    } else {
      boton.innerHTML = '<span class="precio-btn">' + iconoMoneda() + ' ' + t.precio + '</span>';
      if (perfil.monedas < t.precio) {
        boton.disabled = true;
        textoFaltan = "Te faltan " + (t.precio - perfil.monedas) + " monedas";
      }
      boton.addEventListener("click", async function () {
        if (!confirm("¿Comprar el tema «" + t.nombre + "» por " + t.precio + " monedas?")) { return; }
        boton.disabled = true;
        try {
          await comprarTema(t.id);
          await usarTema(t.id);
          aviso("¡Tema «" + t.nombre + "» desbloqueado!", true);
          await dibujar();
        } catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
      });
    }
    fila.appendChild(boton);
    tarjeta.appendChild(fila);

    if (textoFaltan !== "") {
      const faltan = document.createElement("div");
      faltan.classList.add("secundario-texto");
      faltan.textContent = textoFaltan;
      tarjeta.appendChild(faltan);
    }
    vitrina.appendChild(tarjeta);
  });

  if (ordenados.length === 0) {
    const rar = buscarRareza(rarezaTema);
    const vacio = document.createElement("div");
    vacio.classList.add("rareza-vacio", rar.clase);
    vacio.textContent = "Apartado " + rar.nombre + " listo · Próximamente llegarán temas de esta rareza aquí.";
    vitrina.appendChild(vacio);
  }
}

// Barra reutilizable de filtros por rareza (escalable para cualquier apartado de la Tienda)
function crearBarraRarezas(activa, alElegir, textoPista) {
  const cont = document.createElement("div");
  cont.classList.add("tienda-paquetes", "tienda-rarezas");

  const lista = document.createElement("div");
  lista.classList.add("tienda-paquetes-lista", "rarezas-lista");

  const opciones = [{ id: "todos", nombre: "Todos", clase: "" }].concat(RAREZAS);
  opciones.forEach(function (r) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.classList.add("paquete-chip", "rareza-chip");
    if (r.clase) { chip.classList.add(r.clase); }
    if (activa === r.id) { chip.classList.add("activo"); }
    if (r.id === "especial") {
      const txt = document.createElement("span");
      txt.classList.add("rareza-arcoiris-txt");
      txt.textContent = r.nombre;
      chip.appendChild(txt);
    } else {
      chip.textContent = r.nombre;
    }
    chip.addEventListener("click", function () {
      if (activa === r.id) { return; }
      alElegir(r.id);
    });
    lista.appendChild(chip);
  });
  cont.appendChild(lista);

  if (textoPista) {
    const pista = document.createElement("p");
    pista.classList.add("tienda-pista");
    pista.textContent = textoPista;
    cont.appendChild(pista);
  }
  return cont;
}

// Tarjeta exclusiva para banners de rareza Especial (vinculados a temas como Dune y Graduation)
function dibujarTarjetaBannerEspecial(b, perfil, temaActual) {
  const tarjeta = document.createElement("div");
  tarjeta.classList.add("articulo", "articulo-especial", "rar-especial");

  const vista = document.createElement("div");
  vista.classList.add("banner", "banner-mini");
  vista.innerHTML = b.svg;
  tarjeta.appendChild(vista);

  const fila = document.createElement("div");
  fila.classList.add("articulo-fila");

  const esTemaActivo = temaActual === b.temaId;
  const tengoTema = b.precioTema === 0 || perfil.comprados.indexOf(claveCompraTema(b.temaId)) !== -1;
  const enUso = esTemaActivo && (
    !perfil.banner ||
    (perfil.banner.tipo === "tema" && perfil.banner.id === b.temaId)
  );
  if (enUso) { tarjeta.classList.add("en-uso"); }

  const info = document.createElement("div");
  info.classList.add("articulo-info");
  const tituloFila = document.createElement("div");
  tituloFila.classList.add("tema-titulo-fila");
  const nombre = document.createElement("strong");
  nombre.classList.add("rareza-arcoiris-txt");
  nombre.textContent = b.nombre;
  tituloFila.appendChild(nombre);
  tituloFila.appendChild(crearBadgeRareza("especial"));
  info.appendChild(tituloFila);

  const sub = document.createElement("small");
  sub.classList.add("secundario-texto");
  sub.textContent = b.etiqueta + (enUso ? " · En uso" : "");
  info.appendChild(sub);
  fila.appendChild(info);

  const boton = document.createElement("button");
  boton.type = "button";
  boton.classList.add("btn-especial");
  let nota = "";

  if (enUso) {
    boton.textContent = "En uso ✓";
    boton.disabled = true;
  } else if (esTemaActivo) {
    boton.textContent = "Usar";
    boton.addEventListener("click", async function () {
      boton.disabled = true;
      try {
        const bAct = perfil.banner;
        const previoB = bAct && bAct.tipo === "tema" ? (bAct.previo || null) : (bAct || null);
        await usarBanner({ tipo: "tema", id: b.temaId, previo: previoB });
        await dibujar();
      } catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
    });
  } else if (tengoTema) {
    boton.textContent = "Activar " + b.temaNombre;
    nota = "Requiere el tema " + b.temaNombre + " activo.";
    boton.addEventListener("click", async function () {
      boton.disabled = true;
      try { await usarTema(b.temaId); await dibujar(); }
      catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
    });
  } else {
    boton.textContent = "Ver tema";
    nota = "Se desbloquea con el tema " + b.temaNombre + ".";
    boton.addEventListener("click", function () { irAApartado("temas"); });
  }

  fila.appendChild(boton);
  tarjeta.appendChild(fila);

  if (nota !== "") {
    const avisoTema = document.createElement("div");
    avisoTema.classList.add("secundario-texto");
    avisoTema.textContent = nota;
    tarjeta.appendChild(avisoTema);
  }
  vitrina.appendChild(tarjeta);
}

// ----- Apartado: BANNERS (organizados por rareza) -----
function dibujarBanners(perfil) {
  const temaActual = window.LeconoTema ? window.LeconoTema.actual() : (document.documentElement.getAttribute("data-tema") || "negro");
  const pista = rarezaBanner === "especial"
    ? "Banners exclusivos vinculados a temas especiales de la tienda."
    : (rarezaBanner === "poor"
      ? "Banners gratuitos incluidos por defecto."
      : "Ordenados por rareza: Poor · Rare · Super Rare · Epic · Legendary · Especial.");

  vitrina.appendChild(crearBarraRarezas(rarezaBanner, function (nueva) {
    rarezaBanner = nueva;
    dibujar();
  }, pista));

  const ordenados = ordenarPorRareza(BANNERS).filter(function (b) {
    return rarezaBanner === "todos" || b.rareza === rarezaBanner;
  });

  ordenados.forEach(function (b) {
    const rar = buscarRareza(b.rareza);
    const tarjeta = document.createElement("div");
    tarjeta.classList.add("articulo", rar.clase);

    const vista = document.createElement("div");   // vista previa del dibujo
    vista.classList.add("banner", "banner-mini");
    vista.innerHTML = b.svg;
    tarjeta.appendChild(vista);

    const fila = document.createElement("div");
    fila.classList.add("articulo-fila");

    const info = document.createElement("div");
    info.classList.add("articulo-info");
    const tituloFila = document.createElement("div");
    tituloFila.classList.add("tema-titulo-fila");
    const nombre = document.createElement("strong");
    nombre.textContent = b.nombre;
    tituloFila.appendChild(nombre);
    tituloFila.appendChild(crearBadgeRareza(b.rareza));
    info.appendChild(tituloFila);
    fila.appendChild(info);

    const tengo = b.precio === 0 || perfil.comprados.indexOf(b.id) !== -1; // precio 0 = gratis, ya es tuyo
    const bannerGuardadoValido = perfil.banner && perfil.banner.tipo === "tienda" && buscarBanner(perfil.banner.id);
    const enUso = bannerGuardadoValido
      ? perfil.banner.id === b.id
      : (!perfil.banner || (perfil.banner.tipo !== "ninguno" && perfil.banner.tipo !== "tema")) && b.id === BANNER_DEFAULT && tengo;
    if (enUso) { tarjeta.classList.add("en-uso"); }
    const boton = document.createElement("button");
    boton.type = "button";
    let textoFaltan = ""; // aviso visible de cuántas monedas faltan (el "title" no se ve en el iPhone)

    if (enUso) {
      boton.textContent = "En uso ✓";
      boton.disabled = true;
    } else if (tengo) {
      boton.textContent = "Usar";
      boton.addEventListener("click", async function () {
        boton.disabled = true; // evita doble toque mientras guarda
        try { await usarBanner({ tipo: "tienda", id: b.id }); await dibujar(); }
        catch (error) { boton.disabled = false; alert("No se pudo: " + (error.code || error.message)); }
      });
    } else {
      boton.innerHTML = '<span class="precio-btn">' + iconoMoneda() + ' ' + b.precio + '</span>';
      if (perfil.monedas < b.precio) {
        boton.disabled = true;
        textoFaltan = "Te faltan " + (b.precio - perfil.monedas) + " monedas";
      }
      boton.addEventListener("click", async function () {
        if (!confirm("¿Comprar «" + b.nombre + "» por " + b.precio + " monedas?")) { return; }
        boton.disabled = true; // evita doble compra
        try {
          await comprarBanner(b.id);
          await usarBanner({ tipo: "tienda", id: b.id }); // al comprarlo se pone de una vez
          aviso("¡Banner «" + b.nombre + "» desbloqueado!", true);
          await dibujar();
        } catch (error) { boton.disabled = false; alert("No se pudo: " + (error.code || error.message)); }
      });
    }
    fila.appendChild(boton);
    tarjeta.appendChild(fila);

    if (textoFaltan !== "") {
      const faltan = document.createElement("div");
      faltan.classList.add("secundario-texto");
      faltan.textContent = textoFaltan;
      tarjeta.appendChild(faltan);
    }
    vitrina.appendChild(tarjeta);
  });

  // Banners exclusivos de temas especiales (Dune, Graduation...) en "Especial" o "Todos"
  if (rarezaBanner === "especial" || rarezaBanner === "todos") {
    BANNERS_ESPECIALES.forEach(function (b) {
      dibujarTarjetaBannerEspecial(b, perfil, temaActual);
    });
  }

  // Categoría Poor lista para recibir sus 6 diseños gratuitos
  if (rarezaBanner === "poor" && ordenados.length === 0) {
    const vacio = document.createElement("div");
    vacio.classList.add("rareza-vacio", "rar-poor");
    vacio.textContent = "Categoría Poor lista · Próximamente llegarán 6 banners gratuitos aquí.";
    vitrina.appendChild(vacio);
  }
}