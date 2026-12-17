// ===== perfil.js: EXPERIENCIA (XP), NIVEL, MONEDAS y BANNER =====
// Se guarda en la nube en la colección "perfil" (un solo documento):
//   { xp (total), monedas, comprados: [ids], banner: {tipo, id, fotoV, posY}, diario: {fecha, cont:{clave: veces}} }
// Y la foto del banner (si subes una) en la colección "fotos" (un solo documento): { dataUrl }
// Los demás módulos solo llaman:   darXP("entradaBlog");

import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, doc, updateDoc, serverTimestamp
} from "./firebase.js";
import { fechaDeHoy } from "./fechas.js";
import { BANNERS, buscarBanner } from "./banners.js";

// ===== TABLA DE PREMIOS (puntos de experiencia por cada cosa que haces) =====
// Cámbialos a tu gusto. Lo difícil/constante vale más; lo fácil de repetir vale poco.
export const XP = {
  pendienteSinFecha: 8,     // terminar un pendiente sin fecha
  pendienteATiempo: 15,     // terminar un pendiente con fecha, a tiempo o antes
  pendienteTarde: 6,        // terminarlo tarde (sigue valiendo, pero menos)
  entradaBlog: 6,           // escribir una entrada en un blog
  pelicula: 10,             // registrar una película
  peliculaConResena: 15,    // registrarla con reseña
  weeklDiario: 8,           // marcar un hábito de "una vez al día"
  weeklMultiple: 3,         // un +1 en un hábito de "varias veces"
  weeklSemanaGanada: 40,    // cerrar una semana ganada
  weeklPorHabito: 10,       // por cada hábito cumplido al cerrar la semana
  weeklSemanaPerdida: 10,   // cerrar una semana (aunque la hayas perdido, cuenta por el intento)
  cuentasRenglon: 2,        // agregar un renglón en Cuentas
  visitaDiaria: 5           // abrir Lecono por primera vez en el día
};

// Máximo de veces POR DÍA que da puntos (para que no se pueda "fabricar" experiencia)
const LIMITES = { entradaBlog: 3, pelicula: 3, weeklMultiple: 10, cuentasRenglon: 5, visitaDiaria: 1 };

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
    diario: x.diario && x.diario.fecha ? x.diario : { fecha: "", cont: {} }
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
export async function darXP(clave, multiplicador, opciones) {
  try {
    if (!auth.currentUser || XP[clave] === undefined) { return null; }
    const mult = multiplicador === undefined ? 1 : multiplicador;
    const opc = opciones || {};
    const perfil = await leerPerfil(); // lectura fresca: así no pisamos cambios hechos en otro aparato

    // Tope diario
    const hoy = fechaDeHoy();
    const diario = perfil.diario.fecha === hoy ? perfil.diario : { fecha: hoy, cont: {} };
    const claveCap = opc.claveCap || clave;
    const limite = opc.limite !== undefined ? opc.limite : LIMITES[clave];
    const veces = diario.cont[claveCap] || 0;
    if (limite !== undefined && veces >= limite) { return null; } // ya llegaste al tope de hoy
    diario.cont[claveCap] = veces + 1;

    // Puntos, monedas y posible subida de nivel
    const ganado = Math.round(XP[clave] * mult);
    if (ganado <= 0) { return null; }
    const antes = calcularNivel(perfil.xp).nivel;
    const xpNuevo = perfil.xp + ganado;
    const despues = calcularNivel(xpNuevo).nivel;
    let monedas = Math.round(ganado * MONEDAS_POR_XP);
    for (let n = antes + 1; n <= despues; n++) { monedas += 20 + 5 * n; } // bono por cada nivel que subes

    await updateDoc(doc(db, "perfil", perfil.id), {
      xp: xpNuevo, monedas: perfil.monedas + monedas, diario: diario
    });

    aviso("+" + ganado + " XP  ·  +" + monedas + " monedas");
    if (despues > antes) { setTimeout(function () { aviso("¡Subiste al nivel " + despues + "!", true); }, 900); }
    return { ganado: ganado, monedas: monedas, nivel: despues };
  } catch (error) {
    console.log("No se pudo dar XP:", error.code || error.message);
    return null;
  }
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

// Escoge qué banner se usa. banner = {tipo:"tienda", id} | {tipo:"foto", fotoV, posY} | null (sin banner)
export async function usarBanner(banner) {
  const perfil = await leerPerfil();
  await updateDoc(doc(db, "perfil", perfil.id), { banner: banner });
}

// ===== FOTO PROPIA DEL BANNER =====
// Se guarda comprimida como texto (dataUrl) en la colección "fotos". Así no necesitas Firebase Storage (que pide tarjeta).
export async function guardarFoto(dataUrl) {
  const res = await getDocs(collection(db, "fotos"));
  if (res.docs.length === 0) {
    await addDoc(collection(db, "fotos"), { dataUrl: dataUrl, creada: serverTimestamp() });
  } else {
    await updateDoc(doc(db, "fotos", res.docs[0].id), { dataUrl: dataUrl });
  }
}

// Lee la foto; usa una copia en el navegador (localStorage) si es la misma versión, para no bajarla cada vez
async function leerFoto(version) {
  try {
    const guardada = JSON.parse(localStorage.getItem("lecono-foto") || "null");
    if (guardada && guardada.v === version && guardada.dataUrl) { return guardada.dataUrl; }
  } catch (e) { /* sin copia */ }
  const res = await getDocs(collection(db, "fotos"));
  if (res.docs.length === 0) { return null; }
  const dataUrl = res.docs[0].data().dataUrl || null;
  try { localStorage.setItem("lecono-foto", JSON.stringify({ v: version, dataUrl: dataUrl })); } catch (e) { /* sin espacio: no pasa nada */ }
  return dataUrl;
}

// ===== PINTAR EL BANNER en un <div class="banner"> =====
export async function pintarBanner(contenedor, perfil) {
  contenedor.innerHTML = "";
  contenedor.style.backgroundImage = "";
  const b = perfil.banner;
  if (!b) { contenedor.hidden = true; document.body.classList.remove("con-banner"); return; }

  if (b.tipo === "tienda") {
    const def = buscarBanner(b.id);
    if (!def) { contenedor.hidden = true; return; }
    contenedor.innerHTML = def.svg;        // dibujo SVG: toma el color del tema
    contenedor.classList.remove("banner-foto");
  } else if (b.tipo === "foto") {
    const dataUrl = await leerFoto(b.fotoV);
    if (!dataUrl) { contenedor.hidden = true; return; }
    contenedor.style.backgroundImage = "url(" + dataUrl + ")";
    contenedor.style.backgroundPosition = "center " + (typeof b.posY === "number" ? b.posY : 50) + "%";
    contenedor.classList.add("banner-foto");
  }
  contenedor.hidden = false;
  document.body.classList.add("con-banner"); // el CSS baja la tarjeta de la palabra para que no tape el banner
}

// ===== FOTO COMO FONDO DIFUMINADO (solo cuando el banner es una FOTO) =====
// Pinta la foto en <div id="banner-fondo">: queda detrás del título, el saludo, la palabra del día y la barra de nivel.
// El difuminado y el desvanecido de abajo los hace el CSS (ver "BANNER DE FOTO COMO FONDO" en style.css).
// Devuelve true si la pintó; false si no hay foto (entonces el fondo se oculta).
export async function pintarFondo(fondo, perfil) {
  fondo.innerHTML = "";
  const b = perfil.banner;
  if (!b || b.tipo !== "foto") {
    fondo.hidden = true;
    document.body.classList.remove("con-fondo");
    return false;
  }
  const dataUrl = await leerFoto(b.fotoV);
  if (!dataUrl) {
    fondo.hidden = true;
    document.body.classList.remove("con-fondo");
    return false;
  }
  const foto = document.createElement("div"); // la foto va en un hijo, así el difuminado no borra el degradado del padre
  foto.classList.add("foto-fondo");
  foto.style.backgroundImage = "url(" + dataUrl + ")";
  foto.style.backgroundPosition = "center " + (typeof b.posY === "number" ? b.posY : 50) + "%";
  fondo.appendChild(foto);
  fondo.hidden = false;
  document.body.classList.add("con-fondo");
  return true;
}

// ===== BARRA DE NIVEL (una línea compacta) =====
const MONEDA_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5" opacity=".6"/></svg>';

export function pintarBarraXP(contenedor, perfil) {
  const n = calcularNivel(perfil.xp);
  const pct = Math.min(100, Math.round(n.enNivel * 100 / n.paraSubir));
  contenedor.innerHTML =
    '<span class="xp-nivel">Nv ' + n.nivel + '</span>' +
    '<span class="xp-pista"><span class="xp-relleno" style="width:' + pct + '%"></span></span>' +
    '<span class="xp-num">' + n.enNivel + '/' + n.paraSubir + '</span>' +
    '<span class="xp-monedas">' + MONEDA_SVG + ' ' + perfil.monedas + '</span>';
  contenedor.hidden = false;
}

// ===== INICIO: lo que hace la página principal al abrir =====
// Necesita en index.html: <div id="banner" class="banner" hidden></div> y <div id="barra-xp" class="barra-xp" hidden></div>
export function iniciarPerfil() {
  onAuthStateChanged(auth, async function (usuario) {
    const elBanner = document.getElementById("banner");        // banner en tarjeta (dibujos de la tienda)
    const elFondo = document.getElementById("banner-fondo");   // NUEVO: foto de fondo difuminada
    const elBarra = document.getElementById("barra-xp");
    if (!usuario) {
      if (elBanner) { elBanner.hidden = true; }
      if (elFondo) { elFondo.hidden = true; }
      if (elBarra) { elBarra.hidden = true; }
      document.body.classList.remove("con-banner", "con-fondo");
      return;
    }
    try {
      await darXP("visitaDiaria");       // +5 XP por abrir la app hoy (solo la primera vez del día)
      const perfil = await leerPerfil();  // lectura fresca (ya con la visita sumada)
      if (elBarra) { pintarBarraXP(elBarra, perfil); }

      // Foto = fondo difuminado detrás del encabezado. Dibujo de la tienda = tarjeta de siempre.
      // (El tema "og" tiene la tarjeta central de color sólido: ahí la foto se queda en tarjeta.)
      const esFoto = perfil.banner && perfil.banner.tipo === "foto";
      const usarFondo = esFoto && elFondo && document.documentElement.getAttribute("data-tema") !== "og";
      if (elFondo) { await pintarFondo(elFondo, usarFondo ? perfil : { banner: null }); }
      if (elBanner) {
        if (usarFondo) {
          elBanner.hidden = true;
          elBanner.innerHTML = "";
          document.body.classList.remove("con-banner");
        } else {
          await pintarBanner(elBanner, perfil);
        }
      }
    } catch (error) {
      console.log("No se pudo cargar el perfil:", error.code || error.message);
    }
  });
}
export { BANNERS };