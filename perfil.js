// ===== perfil.js: EXPERIENCIA (XP), NIVEL, MONEDAS y BANNER =====
// Se guarda en la nube en la colección "perfil" (un solo documento):
//   { xp (total), monedas, comprados: [ids], banner: {tipo, id}, diario: {fecha, cont:{clave: veces}} }
// Los demás módulos solo llaman:   darXP("entradaBlog");

import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocsFresco as getDocs, doc, updateDoc, serverTimestamp
} from "./firebase.js";
import { fechaDeHoy } from "./fechas.js";
import { BANNERS, BANNER_DEFAULT, buscarBanner } from "./banners.js";
import { fuegosArtificiales } from "./fuegos.js";      // fuegos artificiales al subir de nivel
import { pintarMascotas, buscarMascota } from "./mascotas.js";        // mascotas en el inicio
import { buscarTema, claveCompraTema } from "./temas.js";             // temas especiales de la tienda

// ===== TABLA DE PREMIOS (puntos de experiencia por cada cosa que haces) =====
// Cámbialos a tu gusto. Lo difícil/constante vale más; lo fácil de repetir vale poco.
export const XP = {
  pendienteSinFecha: 8,     // terminar un pendiente sin fecha
  pendienteATiempo: 15,     // terminar un pendiente con fecha, a tiempo o antes
  pendienteTarde: 6,        // terminarlo tarde (sigue valiendo, pero menos)
  entradaBlog: 6,           // escribir una entrada en un blog
  tareaMoi: 8,              // cobrar el botón XP de una entrada de Moi usada como tarea (una sola vez por entrada)
  pelicula: 10,             // registrar una película
  peliculaConResena: 15,    // registrarla con reseña
  weeklDiario: 8,           // marcar un hábito de "una vez al día"
  weeklMultiple: 3,         // un +1 en un hábito de "varias veces"
  weeklSemanaGanada: 40,    // cerrar una semana ganada
  weeklPorHabito: 10,       // por cada hábito cumplido al cerrar la semana
  weeklSemanaPerdida: 10,   // cerrar una semana (aunque la hayas perdido, cuenta por el intento)
  cuentasRenglon: 2,        // agregar un renglón en Cuentas
  rank: 8,                  // calificar algo en Rank (película, serie, libro...)
  rankConResena: 12,        // calificarlo con reseña
  borrar: 1,                // borrar algo (una entrada, un pendiente...): también es terminar una acción
  visitaDiaria: 5           // abrir Lecono por primera vez en el día
};

// Máximo de veces POR DÍA que da puntos (para que no se pueda "fabricar" experiencia)
const LIMITES = { entradaBlog: 3, tareaMoi: 10, pelicula: 3, rank: 5, rankConResena: 5, borrar: 10, weeklMultiple: 10, cuentasRenglon: 5, visitaDiaria: 1 };

const MONEDAS_POR_XP = 0.4; // cada 10 XP dan 4 monedas

// ===== NIVELES =====
// Subir del nivel L al L+1 cuesta 80 + 20·(L-1) XP: nivel 1→2 = 80, 2→3 = 100, 5→6 = 160, 10→11 = 260...
export function xpParaSubir(nivel) {
  return 80 + 20 * (nivel - 1);
}

// A partir del XP total, calcula nivel, cuánto llevas en este nivel y cuánto falta para el siguiente
export function calcularNivel(xpTotal) {
  let nivel = 1;
  let resto = xpTotal;
  while (resto >= xpParaSubir(nivel)) {
    resto -= xpParaSubir(nivel);
    nivel++;
  }
  return { nivel: nivel, enNivel: resto, paraSubir: xpParaSubir(nivel) };
}

// ===== LEER / CREAR EL PERFIL =====
async function leerPerfil() {
  const res = await getDocs(collection(db, "perfil"));
  if (res.docs.length === 0) {
    const nuevo = { xp: 0, monedas: 0, comprados: [], banner: null, diario: { fecha: "", cont: {} }, creada: serverTimestamp() };
    const ref = await addDoc(collection(db, "perfil"), nuevo);
    return { id: ref.id, xp: 0, monedas: 0, comprados: [], banner: null, diario: { fecha: "", cont: {} } };
  }
  const d = res.docs[0];
  const x = d.data();
  return {
    id: d.id,
    xp: Number(x.xp) || 0,
    monedas: Number(x.monedas) || 0,
    comprados: Array.isArray(x.comprados) ? x.comprados : [],
    banner: x.banner || null,
    mascota: x.mascota || null,       // { id, lugares:[...] } o { id:"ninguna" }
    rankCategorias: Array.isArray(x.rankCategorias) ? x.rankCategorias : [],   // categorías personalizadas de Rank (botón +)
    diario: x.diario && x.diario.fecha ? { fecha: x.diario.fecha, cont: Object.assign({}, x.diario.cont || {}) } : { fecha: "", cont: {} }
  };
}
export { leerPerfil };

// ===== AVISO FLOTANTE (toast) =====
export function aviso(texto, grande) {
  const t = document.createElement("div");
  t.classList.add("toast");
  if (grande) { t.classList.add("toast-grande"); }
  t.textContent = texto;
  document.body.appendChild(t);
  setTimeout(function () { t.classList.add("toast-sale"); }, 2600);
  setTimeout(function () { t.remove(); }, 3200);
}

// ===== DAR EXPERIENCIA =====
// clave = qué hiciste (una llave de la tabla XP). multiplicador = para premios por cantidad.
// opciones.claveCap / opciones.limite = para llevar un tope por día distinto (ej. por hábito).
// Nunca lanza error hacia afuera: si algo falla (sin internet), simplemente no da puntos.
// Cola de promesas para que dos darXP() seguidos nunca se pisen entre sí.
let colaXP = Promise.resolve();

async function aplicarXP(clave, multiplicador, opciones) {
  try {
    if (!auth.currentUser || XP[clave] === undefined) { return null; }
    const mult = multiplicador === undefined ? 1 : multiplicador;
    const opc = opciones || {};
    const perfil = await leerPerfil(); // lectura fresca: así no pisamos cambios hechos en otro aparato

    // Tope diario
    const hoy = fechaDeHoy();
    const diario = perfil.diario && perfil.diario.fecha === hoy
      ? { fecha: hoy, cont: Object.assign({}, perfil.diario.cont || {}) }
      : { fecha: hoy, cont: {} };
    const claveCap = opc.claveCap || clave;
    const limite = opc.limite !== undefined ? opc.limite : LIMITES[clave];
    const veces = diario.cont[claveCap] || 0;
    if (limite !== undefined && veces >= limite) { return null; } // ya llegaste al tope de hoy
    if (opc.claveMax && opc.valorMax !== undefined) {
      const prevMax = Number(diario.cont[opc.claveMax]) || 0;
      if (opc.valorMax <= prevMax) { return null; } // máximo real del día ya premiado (anti-farmeo +1/-1)
      diario.cont[opc.claveMax] = opc.valorMax;
    }
    diario.cont[claveCap] = veces + 1;

    // Puntos, monedas y posible subida de nivel
    const ganado = Math.round(XP[clave] * mult);
    if (ganado <= 0) { return null; }
    const antes = calcularNivel(perfil.xp).nivel;
    const xpNuevo = perfil.xp + ganado;
    const despues = calcularNivel(xpNuevo).nivel;
    let monedas = Math.round(ganado * MONEDAS_POR_XP);
    for (let n = antes + 1; n <= despues; n++) { monedas += 20 + 5 * n; } // bono por cada nivel que subes
    const monedasNuevas = perfil.monedas + monedas;

    await updateDoc(doc(db, "perfil", perfil.id), {
      xp: xpNuevo, monedas: monedasNuevas, diario: diario
    });

    // Sincronizamos caché local y cualquier barra #barra-xp visible al instante (Inicio, Weekl, etc.)
    try { localStorage.setItem("lecono-perfil-ui", JSON.stringify({ xp: xpNuevo, monedas: monedasNuevas, banner: perfil.banner })); } catch (e) { /* nada */ }
    const elBarra = document.getElementById("barra-xp");
    if (elBarra) { pintarBarraXP(elBarra, { xp: xpNuevo, monedas: monedasNuevas }); }

    const unidad = document.documentElement.getAttribute("data-tema") === "mena" ? "♥" : "monedas";
    aviso("+" + ganado + " XP  ·  +" + monedas + " " + unidad);
    if (despues > antes) {
      fuegosArtificiales(despues);
      setTimeout(function () { aviso("¡Subiste al nivel " + despues + "!", true); }, 900);
    }
    return { ganado: ganado, monedas: monedas, nivel: despues, xp: xpNuevo, totalMonedas: monedasNuevas };
  } catch (error) {
    console.log("No se pudo dar XP:", error.code || error.message);
    return null;
  }
}

export function darXP(clave, multiplicador, opciones) {
  const siguiente = colaXP.then(function () {
    return aplicarXP(clave, multiplicador, opciones);
  });
  // Si alguna llamada falla inesperadamente, la cola sigue funcionando para las siguientes
  colaXP = siguiente.catch(function () {});
  return siguiente;
}

// ===== COMPRAR BANNER =====
export async function comprarBanner(id) {
  const b = buscarBanner(id);
  if (!b) { throw new Error("Ese banner no existe"); }
  const perfil = await leerPerfil();
  if (perfil.comprados.indexOf(id) !== -1) { return perfil; } // ya lo tienes
  if (perfil.monedas < b.precio) { throw new Error("Te faltan " + (b.precio - perfil.monedas) + " monedas"); }
  perfil.comprados.push(id);
  perfil.monedas -= b.precio;
  await updateDoc(doc(db, "perfil", perfil.id), { comprados: perfil.comprados, monedas: perfil.monedas });
  return perfil;
}

// Escoge qué banner se usa. banner = {tipo:"tienda", id} | {tipo:"ninguno"} (sin banner)
export async function usarBanner(banner) {
  const perfil = await leerPerfil();
  await updateDoc(doc(db, "perfil", perfil.id), { banner: banner });
}

// Comprar una mascota (igual que un banner: el id se guarda en "comprados"; precio 0 = gratis)
export async function comprarMascota(id) {
  const m = buscarMascota(id);
  if (!m) { throw new Error("Esa mascota no existe"); }
  const perfil = await leerPerfil();
  if (m.precio === 0 || perfil.comprados.indexOf(id) !== -1) { return perfil; }
  if (perfil.monedas < m.precio) { throw new Error("Te faltan " + (m.precio - perfil.monedas) + " monedas"); }
  perfil.comprados.push(id);
  perfil.monedas -= m.precio;
  await updateDoc(doc(db, "perfil", perfil.id), { comprados: perfil.comprados, monedas: perfil.monedas });
  return perfil;
}

// Elige tu mascota y dónde aparece. mascota = { id, lugares:[...] } | { id:"ninguna" }
export async function usarMascota(mascota) {
  const perfil = await leerPerfil();
  await updateDoc(doc(db, "perfil", perfil.id), { mascota: mascota });
}

// Comprar un tema especial de la tienda (se guarda como "tema-<id>" en perfil.comprados)
export async function comprarTema(id) {
  const t = buscarTema(id);
  if (!t) { throw new Error("Ese tema no existe"); }
  const perfil = await leerPerfil();
  const clave = claveCompraTema(id);
  if (t.precio === 0 || perfil.comprados.indexOf(clave) !== -1) { return perfil; }
  if (perfil.monedas < t.precio) { throw new Error("Te faltan " + (t.precio - perfil.monedas) + " monedas"); }
  perfil.comprados.push(clave);
  perfil.monedas -= t.precio;
  await updateDoc(doc(db, "perfil", perfil.id), { comprados: perfil.comprados, monedas: perfil.monedas });
  try { localStorage.setItem("lecono-temas-comprados", JSON.stringify(perfil.comprados)); } catch (e) { /* nada */ }
  return perfil;
}

// Aplica un tema (gratuito o especial) al instante y sincroniza su paquete completo (banner + mascota exclusiva).
// Si el usuario luego elige otro banner o mascota en Tienda, su elección manual se respeta.
export async function usarTema(id) {
  const aplicado = window.LeconoTema ? window.LeconoTema.aplicar(id, true) : id;
  if (!window.LeconoTema) {
    document.documentElement.setAttribute("data-tema", aplicado);
    try { localStorage.setItem("lecono-tema", aplicado); } catch (e) { /* nada */ }
  }
  if (!auth.currentUser) { return aplicado; }
  try {
    const perfil = await leerPerfil();
    const temaObj = buscarTema(aplicado);
    const cambios = {};

    // Banner integrado del tema especial
    const bannerAct = perfil.banner;
    if (temaObj && temaObj.banner) {
      const previoB = bannerAct && bannerAct.tipo === "tema" ? (bannerAct.previo || null) : (bannerAct || null);
      cambios.banner = { tipo: "tema", id: temaObj.id, previo: previoB };
    } else if (bannerAct && bannerAct.tipo === "tema") {
      cambios.banner = bannerAct.previo || { tipo: "tienda", id: BANNER_DEFAULT };
    }

    // Mascota exclusiva integrada del tema especial
    const mascAct = perfil.mascota;
    if (temaObj && temaObj.mascota) {
      const previoM = mascAct && mascAct.tipo === "tema" ? (mascAct.previo || null) : (mascAct || null);
      cambios.mascota = { tipo: "tema", id: temaObj.id, previo: previoM };
    } else if (mascAct && mascAct.tipo === "tema") {
      cambios.mascota = mascAct.previo || { id: "perezoso" };
    }

    if (cambios.banner !== undefined || cambios.mascota !== undefined) {
      await updateDoc(doc(db, "perfil", perfil.id), cambios);
      try {
        const bannerFinal = cambios.banner !== undefined ? cambios.banner : perfil.banner;
        localStorage.setItem("lecono-perfil-ui", JSON.stringify({ xp: perfil.xp, monedas: perfil.monedas, banner: bannerFinal }));
      } catch (e) { /* nada */ }
    }
  } catch (e) { /* sin internet: el tema ya quedó aplicado en el dispositivo */ }
  return aplicado;
}

// ===== PINTAR EL BANNER en un <div class="banner"> =====
// Prioridad:
//  1) {tipo:"ninguno"} -> oculto.
//  2) {tipo:"tienda", id} -> el banner que eligió el usuario en la Tienda.
//  3) {tipo:"tema", id} -> banner integrado del tema especial activo (si cambiaste de tema, usa el del nuevo tema o el previo).
//  4) Sin banner guardado -> banner integrado del tema activo (si tiene) o el banner gratis por defecto.
export async function pintarBanner(contenedor, perfil) {
  contenedor.innerHTML = "";
  const b = perfil.banner;
  if (b && b.tipo === "ninguno") { contenedor.hidden = true; document.body.classList.remove("con-banner"); return; }

  const temaActual = document.documentElement.getAttribute("data-tema") || "negro";
  const temaObjActual = buscarTema(temaActual);
  let def = null;

  if (b && b.tipo === "tema") {
    const temaDelBanner = b.id === temaActual ? temaObjActual : null;
    if (temaDelBanner && temaDelBanner.banner) {
      def = temaDelBanner.banner;
    } else if (temaObjActual && temaObjActual.banner) {
      def = temaObjActual.banner;
    } else if (b.previo && b.previo.tipo === "tienda") {
      def = buscarBanner(b.previo.id);
    }
  } else if (b && b.tipo === "tienda") {
    def = buscarBanner(b.id);
  } else if (temaObjActual && temaObjActual.banner) {
    def = temaObjActual.banner;
  }

  if (!def) { def = buscarBanner(BANNER_DEFAULT); }
  // En el inicio el banner es un fondo alto y angosto: "foco" dice qué parte del dibujo se queda a la vista (Min = izquierda, Mid = centro, Max = derecha)
  const foco = contenedor.id === "banner" ? (def.foco || "Mid") : "Mid";
  contenedor.innerHTML = def.svg.replace("xMidYMid slice", "x" + foco + "YMid slice");
  contenedor.hidden = false;
  document.body.classList.add("con-banner");
}

// ===== BARRA DE NIVEL (una línea compacta) =====
const MONEDA_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5" opacity=".6"/></svg>';
const CORAZON_SVG = '<svg class="ico-corazon" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" stroke="none" aria-hidden="true"><path d="M12 20.5s-7.2-4.6-9.2-8.6C1.4 8.9 3 5.2 6.5 5.2c2.1 0 3.9 1.3 5.5 3 1.6-1.7 3.4-3 5.5-3 3.5 0 5.1 3.7 3.7 6.7-2 4-9.2 8.6-9.2 8.6Z"/></svg>';

// Devuelve el icono de moneda (o un corazón minimalista cuando el tema "Mena" está activo)
export function iconoMoneda() {
  return document.documentElement.getAttribute("data-tema") === "mena" ? CORAZON_SVG : MONEDA_SVG;
}

export function pintarBarraXP(contenedor, perfil) {
  const n = calcularNivel(perfil.xp);
  const pct = Math.min(100, Math.round(n.enNivel * 100 / n.paraSubir));
  contenedor.innerHTML =
    '<span class="xp-nivel">Nv ' + n.nivel + '</span>' +
    '<span class="xp-pista"><span class="xp-relleno" style="width:' + pct + '%"></span></span>' +
    '<span class="xp-num">' + n.enNivel + '/' + n.paraSubir + '</span>' +
    '<span class="xp-monedas">' + iconoMoneda() + ' ' + perfil.monedas + '</span>';
  contenedor.hidden = false;
}

// ===== INICIO: lo que hace la página principal al abrir =====
// Necesita en index.html: <div id="banner" class="banner" hidden></div> y <div id="barra-xp" class="barra-xp" hidden></div>
export function iniciarPerfil() {
  const elBanner = document.getElementById("banner");
  const elBarra = document.getElementById("barra-xp");
  const CLAVE = "lecono-perfil-ui";
  const huella = function (x) { return JSON.stringify([x.xp, x.monedas, x.banner, document.documentElement.getAttribute("data-tema")]); };

  // 1) AL INSTANTE: dibujamos el banner y la barra con lo último que supimos (guardado en el teléfono).
  //    Así no aparecen "de la nada" cuando termina de cargar Firebase.
  let pintado = null;
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    if (guardado && localStorage.getItem("lecono-sesion") === "1") {
      if (elBarra) { pintarBarraXP(elBarra, guardado); }
      if (elBanner) { pintarBanner(elBanner, guardado); }
      pintado = huella(guardado);
    }
  } catch (e) { /* sin copia: no pasa nada */ }

  onAuthStateChanged(auth, async function (usuario) {
    if (!usuario) {
      if (elBanner) { elBanner.hidden = true; }
      if (elBarra) { elBarra.hidden = true; }
      document.body.classList.remove("con-banner");
      pintado = null;
      return;
    }
    try {
      await darXP("visitaDiaria");       // +5 XP por abrir la app hoy (solo la primera vez del día)
      const perfil = await leerPerfil();  // lectura fresca (ya con la visita sumada)
      try { localStorage.setItem(CLAVE, JSON.stringify({ xp: perfil.xp, monedas: perfil.monedas, banner: perfil.banner })); } catch (e) { /* nada */ }
      if (pintado !== huella(perfil)) {   // igual que lo que ya se ve: no se redibuja (nada parpadea)
        if (elBarra) { pintarBarraXP(elBarra, perfil); }
        if (elBanner) { await pintarBanner(elBanner, perfil); }
        pintado = huella(perfil);
      }
      pintarMascotas(perfil);            // las mascotas siempre se pintan al final: ya existen la barra, el banner, etc.
    } catch (error) {
      console.log("No se pudo cargar el perfil:", error.code || error.message);
    }
  });
}

// Los demás archivos (tienda.js, config.js) piden el catálogo desde aquí
export { BANNERS, BANNER_DEFAULT, buscarBanner };
