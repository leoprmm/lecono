// ===== mascotas.js: catálogo de MASCOTAS (dibujos originales en SVG) y cómo se colocan en el inicio =====
// Cada mascota tiene varias POSES (dibujos distintos) y cada lugar del inicio usa una pose.
// Para agregar una mascota nueva: copia el elemento de MASCOTAS, cambia id/nombre/precio y dibuja sus poses.
// Las mascotas se colocan con CSS (ver "MASCOTAS" en style.css); aquí solo se crean y se enganchan a su lugar.

// ---- Colores del perezoso ----
const PELO = "#9b6b4f", PELO_OSC = "#6e4636", CREMA = "#efe0c8", ANTIFAZ = "#3d2a22", GARRA = "#f4ecdc";

// Cara del perezoso centrada en (x, y) con escala s. cerrados = ojos cerrados (dormido)
function cara(x, y, s, cerrados) {
  const ojos = cerrados
    ? '<path d="M-10 -1q4 4 8 0M2 -1q4 4 8 0" fill="none" stroke="' + ANTIFAZ + '" stroke-width="1.8" stroke-linecap="round"/>'
    : '<ellipse cx="-6" cy="-1" rx="5.5" ry="3.2" transform="rotate(-25 -6 -1)" fill="' + ANTIFAZ + '"/><ellipse cx="6" cy="-1" rx="5.5" ry="3.2" transform="rotate(25 6 -1)" fill="' + ANTIFAZ + '"/>' +
      '<circle cx="-6" cy="-1" r="1.5" fill="#fff"/><circle cx="6" cy="-1" r="1.5" fill="#fff"/>';
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
    '<ellipse cx="0" cy="2" rx="15" ry="13" fill="' + CREMA + '"/>' + ojos +
    '<ellipse cx="0" cy="5" rx="3.2" ry="2.2" fill="' + ANTIFAZ + '"/>' +
    '<path d="M-5 9q5 4 10 0" fill="none" stroke="' + ANTIFAZ + '" stroke-width="1.6" stroke-linecap="round"/></g>';
}

// Tres garritas curvas que terminan en (x, y); dir = 1 apunta a la derecha, -1 a la izquierda
function garras(x, y, dir) {
  let d = "";
  for (let i = -1; i <= 1; i++) { d += "M" + (x + dir * 1) + " " + (y + i * 4) + "q" + dir * 6 + " " + 1 + " " + dir * 8 + " " + 5; }
  return '<path d="' + d + '" fill="none" stroke="' + GARRA + '" stroke-width="2.4" stroke-linecap="round"/>';
}

// Mechones de pelo en el lomo (rayitas oscuras)
function pelitos(x, y, n) {
  let d = "";
  for (let i = 0; i < n; i++) { d += "M" + (x + i * 11) + " " + (y + (i % 2) * 5) + "l3 5"; }
  return '<path d="' + d + '" stroke="' + PELO_OSC + '" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>';
}

// POSE "tumbado": acostado de panza sobre una superficie, cabeza apoyada en el brazo (ocupa 200 × 74)
function tumbado(dormido) {
  return '<svg viewBox="0 0 200 74" aria-hidden="true">' +
    '<ellipse cx="38" cy="61" rx="21" ry="11" fill="' + PELO_OSC + '"/>' + garras(22, 63, -1) +
    '<ellipse cx="92" cy="47" rx="57" ry="23" fill="' + PELO + '"/>' + pelitos(52, 32, 7) +
    '<ellipse cx="150" cy="63" rx="27" ry="9" fill="' + PELO_OSC + '"/>' + garras(172, 62, 1) +
    '<circle cx="148" cy="44" r="22" fill="' + PELO + '"/>' +
    '<path d="M133 27l4 6M141 24l2 7M150 23l-1 7" stroke="' + PELO_OSC + '" stroke-width="1.8" stroke-linecap="round"/>' +
    cara(149, 45, 1.05, dormido) +
    (dormido ? '<path d="M176 22h7l-7 8h7M188 10h5l-5 6h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>' : '') +
    '</svg>';
}

// POSE "asomado": solo cabeza y manitas agarradas del borde de arriba de un cuadro (ocupa 110 × 70)
function asomado() {
  return '<svg viewBox="0 0 110 70" aria-hidden="true">' +
    '<circle cx="55" cy="36" r="25" fill="' + PELO + '"/>' +
    '<path d="M40 14l3 6M50 11l1 7M60 11l-1 7M70 14l-3 6" stroke="' + PELO_OSC + '" stroke-width="1.8" stroke-linecap="round"/>' +
    cara(55, 38, 1.15, false) +
    '<ellipse cx="22" cy="60" rx="13" ry="7" fill="' + PELO_OSC + '"/><ellipse cx="88" cy="60" rx="13" ry="7" fill="' + PELO_OSC + '"/>' +
    '<path d="M14 62q-1 5 1 8M21 63q0 5 1 8M28 62q1 5 3 7M80 62q-1 5-3 7M87 63q0 5-1 8M94 62q1 5 0 8" fill="none" stroke="' + GARRA + '" stroke-width="2.4" stroke-linecap="round"/>' +
    '</svg>';
}

// ===== CATÁLOGO =====
// poses: qué dibujo usa cada LUGAR. Lugares: barra (sobre el XP), titulo (sobre el nombre), banner, palabra (sobre la tarjeta),
// y "mod-..." (asomada arriba de un cuadro del menú).
export const MASCOTAS = [
  {
    id: "perezoso", nombre: "Lulu, la perezosa", precio: 0,   // GRATIS: viene incluida
    poses: { tumbado: tumbado(false), dormido: tumbado(true), asomado: asomado() },
    usa: { barra: "tumbado", titulo: "dormido", banner: "tumbado", palabra: "dormido", modulo: "asomado" }
  }
];

export function buscarMascota(id) {
  return MASCOTAS.find(function (m) { return m.id === id; });
}

// Lugares donde se puede poner (el texto es lo que ve el usuario en la Tienda)
export const LUGARES = [
  { id: "barra", texto: "Sobre el XP" },
  { id: "titulo", texto: "Sobre el nombre" },
  { id: "banner", texto: "En el banner" },
  { id: "palabra", texto: "Sobre la palabra del día" },
  { id: "mod-blog", texto: "Asomada en Moi" },
  { id: "mod-pendientes", texto: "Asomada en Pendientes" },
  { id: "mod-peliculas", texto: "Asomada en Rank" },
  { id: "mod-weekl", texto: "Asomada en Weekl" },
  { id: "mod-cuentas", texto: "Asomada en Cuentas" },
  { id: "mod-tienda", texto: "Asomada en Tienda" }
];

// Si nunca elegiste, sale Lulu sobre la barra de XP. Si le diste "Quitar" ({id:"ninguna"}), no sale nadie.
export function mascotaDe(perfil) {
  const m = perfil && perfil.mascota;
  if (m && m.id === "ninguna") { return null; }
  if (m && buscarMascota(m.id)) { return { def: buscarMascota(m.id), lugares: Array.isArray(m.lugares) && m.lugares.length > 0 ? m.lugares : ["barra"] }; }
  return { def: MASCOTAS[0], lugares: LUGARES.map(function (l) { return l.id; }) };   // sin elegir: puede salir en cualquier lugar
}

// ===== PONER LAS MASCOTAS EN EL INICIO =====
// Busca el elemento de cada lugar y le agrega una mascota (pointer-events: none por CSS = no estorba al tocar).
export function pintarMascotas(perfil) {
  document.querySelectorAll(".mascota").forEach(function (e) { e.remove(); });   // limpia las anteriores
  const m = mascotaDe(perfil);
  if (!m) { return; }
  // Solo UN lugar a la vez: cada vez que abres el inicio se escoge uno al azar entre los que tengas prendidos.
  // Si el elegido no existe en esa pantalla, se prueba con los demás.
  const barajados = m.lugares.slice().sort(function () { return Math.random() - 0.5; });
  for (let k = 0; k < barajados.length; k++) {
    const lugar = barajados[k];
    let ancla = null, pose = m.def.usa[lugar] || "tumbado";
    if (lugar === "barra") { ancla = document.getElementById("barra-xp"); }
    else if (lugar === "titulo") { ancla = document.querySelector("main > h1"); }
    else if (lugar === "banner") { ancla = document.getElementById("banner"); }
    else if (lugar === "palabra") { ancla = document.querySelector("main > .palabra-tarjeta") ? document.querySelector("main") : null; }
    else if (lugar.indexOf("mod-") === 0) {
      ancla = document.querySelector('.menu .modulo[href^="' + lugar.slice(4) + '"]');
      pose = m.def.usa.modulo;
    }
    if (!ancla || ancla.hidden) { continue; }
    const div = document.createElement("div");
    div.classList.add("mascota", "mascota-" + lugar.split("-")[0]);
    div.innerHTML = m.def.poses[pose] || m.def.poses.tumbado;
    ancla.appendChild(div);
    break;   // ya quedó puesta: una sola
  }
}
