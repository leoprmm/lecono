// ===== tienda.js: comprar y usar banners, mascotas y temas (con apartados) =====
import { auth, onAuthStateChanged } from "./firebase.js";
import { BANNERS, BANNER_DEFAULT, buscarBanner, leerPerfil, comprarBanner, usarBanner, comprarMascota, usarMascota, comprarTema, usarTema, pintarBarraXP, iconoMoneda, aviso } from "./perfil.js";
import { MASCOTAS, PAQUETES, mascotaDe } from "./mascotas.js";
import { TEMAS_TIENDA, TEMAS_GRATIS_UI, claveCompraTema } from "./temas.js";

let apartado = "banners";   // cuál apartado se ve: banners | mascotas | temas
let paquete = PAQUETES.length > 1 ? "todos" : PAQUETES[0].id; // filtro escalable de paquetes de mascotas

// Botones de los apartados (Banners / Mascotas / Temas)
document.querySelectorAll("#apartados button").forEach(function (b) {
  b.addEventListener("click", function () {
    apartado = b.dataset.apartado;
    document.querySelectorAll("#apartados button").forEach(function (o) { o.classList.toggle("activo", o === b); });
    dibujar();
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

// ----- Apartado: MASCOTAS -----
function dibujarMascotas(perfil) {
  const actual = mascotaDe(perfil);                    // { def, lugares } o null si la quitaste

  // Barra discreta de paquetes (escalable para futuras colecciones) + texto descriptivo limpio
  const barraPaq = document.createElement("div");
  barraPaq.classList.add("tienda-paquetes");

  const listaPaq = document.createElement("div");
  listaPaq.classList.add("tienda-paquetes-lista");
  const opciones = PAQUETES.length > 1 ? [{ id: "todos", nombre: "Todos" }].concat(PAQUETES) : PAQUETES;
  opciones.forEach(function (p) {
    const pill = document.createElement("button");
    pill.type = "button";
    pill.classList.add("paquete-chip");
    if (paquete === p.id) { pill.classList.add("activo"); }
    pill.textContent = p.nombre;
    pill.addEventListener("click", function () {
      if (paquete === p.id) { return; }
      paquete = p.id;
      dibujar();
    });
    listaPaq.appendChild(pill);
  });
  barraPaq.appendChild(listaPaq);

  const pista = document.createElement("p");
  pista.classList.add("tienda-pista");
  pista.textContent = "Cada vez que abres el inicio, tu mascota aparece en un lugar al azar.";
  barraPaq.appendChild(pista);
  vitrina.appendChild(barraPaq);

  // Si el tema especial activo incluye mascota exclusiva (ej. Shai-Hulud en Dune), la mostramos primero
  if (actual && actual.deTema) {
    const tarjetaEx = document.createElement("div");
    tarjetaEx.classList.add("articulo", "en-uso");
    const vistaEx = document.createElement("div");
    vistaEx.classList.add("banner", "banner-mini", "mascota-vista");
    vistaEx.innerHTML = actual.def.poses.tumbado;
    tarjetaEx.appendChild(vistaEx);
    const filaEx = document.createElement("div");
    filaEx.classList.add("articulo-fila");
    const infoEx = document.createElement("div");
    infoEx.classList.add("articulo-info");
    const nomEx = document.createElement("strong");
    nomEx.textContent = actual.def.nombre;
    infoEx.appendChild(nomEx);
    const subEx = document.createElement("small");
    subEx.classList.add("secundario-texto");
    subEx.textContent = actual.def.especie + " · Exclusiva del tema";
    infoEx.appendChild(subEx);
    filaEx.appendChild(infoEx);
    const btnEx = document.createElement("button");
    btnEx.type = "button";
    btnEx.textContent = "Quitar";
    btnEx.addEventListener("click", async function () {
      btnEx.disabled = true;
      try { await usarMascota({ id: "ninguna" }); await dibujar(); } catch (e) { btnEx.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
    });
    filaEx.appendChild(btnEx);
    tarjetaEx.appendChild(filaEx);
    vitrina.appendChild(tarjetaEx);
  }

  const visibles = MASCOTAS.filter(function (m) {
    return paquete === "todos" || m.paquete === paquete;
  });

  visibles.forEach(function (m) {
    const tarjeta = document.createElement("div");
    tarjeta.classList.add("articulo");

    const vista = document.createElement("div");       // vista previa chibi de la mascota
    vista.classList.add("banner", "banner-mini", "mascota-vista");
    vista.innerHTML = m.poses.tumbado;
    tarjeta.appendChild(vista);

    const fila = document.createElement("div");
    fila.classList.add("articulo-fila");

    const tengo = m.precio === 0 || perfil.comprados.indexOf(m.id) !== -1;
    const enUso = actual !== null && actual.def.id === m.id;

    const info = document.createElement("div");
    info.classList.add("articulo-info");
    const nombre = document.createElement("strong");
    nombre.textContent = m.nombre;
    info.appendChild(nombre);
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
}

// ----- Apartado: TEMAS (temas especiales de la tienda + cambio rápido a gratuitos) -----
function dibujarTemas(perfil) {
  const actual = window.LeconoTema ? window.LeconoTema.actual() : (document.documentElement.getAttribute("data-tema") || "negro");
  try { localStorage.setItem("lecono-temas-comprados", JSON.stringify(perfil.comprados)); } catch (e) { /* nada */ }

  const cabecera = document.createElement("div");
  cabecera.classList.add("tienda-paquetes");
  const badge = document.createElement("span");
  badge.classList.add("paquete-chip", "activo");
  badge.textContent = "Temas especiales";
  cabecera.appendChild(badge);
  const pista = document.createElement("p");
  pista.classList.add("tienda-pista");
  pista.textContent = "Transforman colores, geometría y micro-animaciones en toda la app.";
  cabecera.appendChild(pista);
  vitrina.appendChild(cabecera);

  TEMAS_TIENDA.forEach(function (t) {
    const tarjeta = document.createElement("div");
    tarjeta.classList.add("articulo", "articulo-tema");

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
    nombre.textContent = t.nombre;
    tituloFila.appendChild(nombre);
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

  // Cambio rápido a los temas gratuitos / base (Negro, OG, Dracula...)
  const bloqueGratis = document.createElement("div");
  bloqueGratis.classList.add("temas-gratis");
  const sub = document.createElement("small");
  sub.classList.add("secundario-texto");
  sub.textContent = "Temas gratuitos (base)";
  bloqueGratis.appendChild(sub);

  const filaGratis = document.createElement("div");
  filaGratis.classList.add("temas-gratis-lista");
  TEMAS_GRATIS_UI.forEach(function (g) {
    const b = document.createElement("button");
    b.type = "button";
    b.classList.add("paquete-chip");
    if (actual === g.id) { b.classList.add("activo"); }
    b.textContent = g.nombre;
    b.addEventListener("click", async function () {
      await usarTema(g.id);
      await dibujar();
    });
    filaGratis.appendChild(b);
  });
  bloqueGratis.appendChild(filaGratis);
  vitrina.appendChild(bloqueGratis);
}

// ----- Apartado: BANNERS -----
function dibujarBanners(perfil) {
  BANNERS.forEach(function (b) {
    const tarjeta = document.createElement("div");
    tarjeta.classList.add("articulo");

    const vista = document.createElement("div");   // vista previa del dibujo
    vista.classList.add("banner", "banner-mini");
    vista.innerHTML = b.svg;
    tarjeta.appendChild(vista);

    const fila = document.createElement("div");
    fila.classList.add("articulo-fila");
    const nombre = document.createElement("strong");
    nombre.textContent = b.nombre;
    fila.appendChild(nombre);

    const tengo = b.precio === 0 || perfil.comprados.indexOf(b.id) !== -1; // precio 0 = gratis, ya es tuyo
    const bannerGuardadoValido = perfil.banner && perfil.banner.tipo === "tienda" && buscarBanner(perfil.banner.id);
    const enUso = bannerGuardadoValido
      ? perfil.banner.id === b.id
      : (!perfil.banner || (perfil.banner.tipo !== "ninguno" && perfil.banner.tipo !== "tema")) && b.id === BANNER_DEFAULT;
    if (enUso) { tarjeta.classList.add("en-uso"); }
    const boton = document.createElement("button");
    boton.type = "button";
    let textoFaltan = ""; // NUEVO: aviso visible de cuántas monedas faltan (el "title" no se ve en el iPhone)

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
}