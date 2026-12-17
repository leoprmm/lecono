// ===== mascotas.js: catálogo de MASCOTAS (dibujos originales en SVG) y cómo se colocan en el inicio =====
// Cada mascota tiene varias POSES (dibujos distintos) y cada lugar del inicio usa una pose.
// Para agregar una mascota nueva: copia el elemento de MASCOTAS, cambia id/nombre/precio y dibuja sus poses.
// Las mascotas se colocan con CSS (ver "MASCOTAS" en style.css); aquí solo se crean y se enganchan a su lugar.

// ---- Estilo "tamagotchi suave": cuerpos redondos, ojitos de punto, cachetes y un contorno fino ----

// Cara en el círculo de la cabeza (centro cx,cy; radio r). a.ojo = color de los ojos; dormido = ojos cerrados.
function cara(a, cx, cy, r, dormido) {
  const ex = r * 0.38, ey = cy - r * 0.02, ojo = a.ojo || "#3a2c28";
  const ojos = dormido
    ? '<path d="M' + (cx - ex - r * .13) + ' ' + ey + 'q' + r * .13 + ' ' + r * .14 + ' ' + r * .26 + ' 0M' + (cx + ex - r * .13) + ' ' + ey + 'q' + r * .13 + ' ' + r * .14 + ' ' + r * .26 + ' 0" fill="none" stroke="' + ojo + '" stroke-width="1.8" stroke-linecap="round"/>'
    : '<circle cx="' + (cx - ex) + '" cy="' + ey + '" r="' + r * .11 + '" fill="' + ojo + '"/><circle cx="' + (cx + ex) + '" cy="' + ey + '" r="' + r * .11 + '" fill="' + ojo + '"/>' +
      '<circle cx="' + (cx - ex + r * .04) + '" cy="' + (ey - r * .04) + '" r="' + r * .035 + '" fill="#fff"/><circle cx="' + (cx + ex + r * .04) + '" cy="' + (ey - r * .04) + '" r="' + r * .035 + '" fill="#fff"/>';
  const cachetes = '<circle cx="' + (cx - r * .62) + '" cy="' + (cy + r * .3) + '" r="' + r * .15 + '" fill="#ff8aa0" opacity=".45"/><circle cx="' + (cx + r * .62) + '" cy="' + (cy + r * .3) + '" r="' + r * .15 + '" fill="#ff8aa0" opacity=".45"/>';
  const boca = a.sinBoca ? "" : '<path d="M' + (cx - r * .12) + ' ' + (cy + r * .3) + 'q' + r * .12 + ' ' + r * .14 + ' ' + r * .24 + ' 0" fill="none" stroke="' + ojo + '" stroke-width="1.5" stroke-linecap="round"/>';
  return ojos + cachetes + boca;
}

// Forma redondeada con contorno
function el(tipo, atrib, a) { return '<' + tipo + ' ' + atrib + ' fill="' + a.f + '" stroke="' + a.lin + '" stroke-width="1.6"/>'; }
function elipse(cx, cy, rx, ry, color, lin, rot) {
  return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + color + '" stroke="' + lin + '" stroke-width="1.6"' + (rot ? ' transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"' : '') + '/>';
}

// La cabeza completa: orejas/detalles de atrás, círculo, rasgos propios del animal, cara y hocico
function cabeza(a, cx, cy, r, dormido) {
  return (a.atras ? a.atras(cx, cy, r) : '') +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + a.cabeza + '" stroke="' + a.lin + '" stroke-width="1.6"/>' +
    (a.base ? a.base(cx, cy, r) : '') + cara(a, cx, cy, r, dormido) + (a.frente ? a.frente(cx, cy, r) : '');
}

// POSE "tumbado" (acostado de panza sobre una superficie; ocupa 200 × 74). Si el animal tiene su propia pose, la usa.
function tumbado(a, dormido) {
  if (a.tumbadoPropio) { return a.tumbadoPropio(a, dormido); }
  return '<svg viewBox="0 0 200 74" aria-hidden="true">' +
    (a.cola ? a.cola(34, 52) : '') +
    elipse(40, 62, 20, 10, a.patas, a.lin) +
    elipse(92, 47, 57, 23, a.cuerpo, a.lin) + (a.lomo ? a.lomo(92, 47) : '') +
    elipse(150, 63, 27, 9, a.patas, a.lin) +
    cabeza(a, 148, 44, 22, dormido) +
    (dormido ? '<path d="M176 22h7l-7 8h7M188 10h5l-5 6h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>' : '') +
    '</svg>';
}

// POSE "asomado": cabeza y manitas agarradas del borde de un cuadro (ocupa 110 × 70)
function asomado(a) {
  return '<svg viewBox="0 0 110 70" aria-hidden="true">' +
    cabeza(a, 55, 38, 27, false) +
    elipse(22, 62, 12, 7, a.patas, a.lin) + elipse(88, 62, 12, 7, a.patas, a.lin) +
    '</svg>';
}

// Arma las 3 poses de un animal a partir de su descripción
function poses(a) { return { tumbado: tumbado(a, false), dormido: tumbado(a, true), asomado: asomado(a) }; }

// ===== LOS ANIMALES (cada uno es una descripción: colores + detalles propios) =====
const PEREZOSO = {
  cuerpo: "#b08968", patas: "#8a6a50", cabeza: "#b08968", lin: "#6b4f3a", ojo: "#fff",
  base: function (cx, cy, r) {   // carita crema con antifaz oscuro
    return '<ellipse cx="' + cx + '" cy="' + (cy + r * .06) + '" rx="' + r * .8 + '" ry="' + r * .68 + '" fill="#f1e3cc"/>' +
      '<ellipse cx="' + (cx - r * .38) + '" cy="' + (cy - r * .02) + '" rx="' + r * .25 + '" ry="' + r * .17 + '" transform="rotate(-28 ' + (cx - r * .38) + ' ' + (cy - r * .02) + ')" fill="#4a352b"/>' +
      '<ellipse cx="' + (cx + r * .38) + '" cy="' + (cy - r * .02) + '" rx="' + r * .25 + '" ry="' + r * .17 + '" transform="rotate(28 ' + (cx + r * .38) + ' ' + (cy - r * .02) + ')" fill="#4a352b"/>';
  },
  frente: function (cx, cy, r) { return '<ellipse cx="' + cx + '" cy="' + (cy + r * .2) + '" rx="' + r * .1 + '" ry="' + r * .07 + '" fill="#4a352b"/>'; },
  lomo: function (x, y) { return '<path d="M' + (x - 30) + ' ' + (y - 14) + 'l3 5M' + (x - 14) + ' ' + (y - 18) + 'l3 5M' + x + ' ' + (y - 19) + 'l3 5M' + (x + 14) + ' ' + (y - 17) + 'l3 5" stroke="#8a6a50" stroke-width="1.6" stroke-linecap="round"/>'; }
};
const AJOLOTE = {
  cuerpo: "#f8bdd0", patas: "#f1a4bd", cabeza: "#f8bdd0", lin: "#d97b9c",
  atras: function (cx, cy, r) {   // branquias: tres plumitas a cada lado
    let d = "";
    [-1, 1].forEach(function (s) {
      d += "M" + (cx + s * r * .8) + " " + (cy - r * .25) + "L" + (cx + s * r * 1.45) + " " + (cy - r * .65) +
           "M" + (cx + s * r * .85) + " " + (cy + r * .02) + "L" + (cx + s * r * 1.55) + " " + (cy - r * .12) +
           "M" + (cx + s * r * .8) + " " + (cy + r * .28) + "L" + (cx + s * r * 1.4) + " " + (cy + r * .45);
    });
    return '<path d="' + d + '" stroke="#ff7f9f" stroke-width="4" stroke-linecap="round"/>';
  },
  cola: function (x, y) { return elipse(x - 12, y + 6, 20, 9, "#f8bdd0", "#d97b9c", -8); },
  base: function (cx, cy, r) { return '<ellipse cx="' + cx + '" cy="' + (cy + r * .42) + '" rx="' + r * .5 + '" ry="' + r * .16 + '" fill="#fff" opacity=".35"/>'; }
};
const CERDITO = {
  cuerpo: "#f7b2c0", patas: "#f099ac", cabeza: "#f7b2c0", lin: "#d97a92", sinBoca: true,
  atras: function (cx, cy, r) {   // orejitas triangulares
    return '<path d="M' + (cx - r * .85) + ' ' + (cy - r * .3) + 'L' + (cx - r * .55) + ' ' + (cy - r * 1.15) + 'L' + (cx - r * .1) + ' ' + (cy - r * .8) + 'Z" fill="#f099ac" stroke="#d97a92" stroke-width="1.6" stroke-linejoin="round"/>' +
           '<path d="M' + (cx + r * .85) + ' ' + (cy - r * .3) + 'L' + (cx + r * .55) + ' ' + (cy - r * 1.15) + 'L' + (cx + r * .1) + ' ' + (cy - r * .8) + 'Z" fill="#f099ac" stroke="#d97a92" stroke-width="1.6" stroke-linejoin="round"/>';
  },
  frente: function (cx, cy, r) {   // hocico con dos narices
    return elipse(cx, cy + r * .33, r * .36, r * .24, "#f099ac", "#d97a92") +
      '<circle cx="' + (cx - r * .13) + '" cy="' + (cy + r * .33) + '" r="' + r * .045 + '" fill="#b4566f"/><circle cx="' + (cx + r * .13) + '" cy="' + (cy + r * .33) + '" r="' + r * .045 + '" fill="#b4566f"/>';
  },
  cola: function (x, y) { return '<path d="M' + (x + 4) + ' ' + (y + 2) + 'q-14 -8 -8 -16q6 -6 9 1q2 5 -4 6" fill="none" stroke="#d97a92" stroke-width="2.4" stroke-linecap="round"/>'; }
};
const PANDA = {
  cuerpo: "#fbfbfb", patas: "#33302f", cabeza: "#fbfbfb", lin: "#8d8a89", ojo: "#fff",
  atras: function (cx, cy, r) { return '<circle cx="' + (cx - r * .72) + '" cy="' + (cy - r * .78) + '" r="' + r * .3 + '" fill="#33302f"/><circle cx="' + (cx + r * .72) + '" cy="' + (cy - r * .78) + '" r="' + r * .3 + '" fill="#33302f"/>'; },
  base: function (cx, cy, r) {   // manchas de los ojos
    return '<ellipse cx="' + (cx - r * .4) + '" cy="' + (cy - r * .02) + '" rx="' + r * .24 + '" ry="' + r * .3 + '" transform="rotate(20 ' + (cx - r * .4) + ' ' + cy + ')" fill="#33302f"/>' +
           '<ellipse cx="' + (cx + r * .4) + '" cy="' + (cy - r * .02) + '" rx="' + r * .24 + '" ry="' + r * .3 + '" transform="rotate(-20 ' + (cx + r * .4) + ' ' + cy + ')" fill="#33302f"/>';
  },
  frente: function (cx, cy, r) { return '<ellipse cx="' + cx + '" cy="' + (cy + r * .22) + '" rx="' + r * .1 + '" ry="' + r * .07 + '" fill="#33302f"/>'; },
  cola: function (x, y) { return '<circle cx="' + (x - 4) + '" cy="' + (y + 4) + '" r="9" fill="#fbfbfb" stroke="#8d8a89" stroke-width="1.6"/>'; },
  lomo: function (x, y) { return '<path d="M' + (x + 20) + ' ' + (y - 22) + 'q-10 22 0 44" fill="none" stroke="#33302f" stroke-width="9" stroke-linecap="round" opacity=".9"/>'; }
};
const PERRITO = {
  cuerpo: "#ffffff", patas: "#ffffff", cabeza: "#ffffff", lin: "#9a9a9a",
  atras: function (cx, cy, r) {   // orejas caídas negras
    return elipse(cx - r * .9, cy + r * .02, r * .3, r * .58, "#3b3b3b", "#2a2a2a", 12) + elipse(cx + r * .9, cy + r * .02, r * .3, r * .58, "#3b3b3b", "#2a2a2a", -12);
  },
  frente: function (cx, cy, r) { return '<ellipse cx="' + cx + '" cy="' + (cy + r * .2) + '" rx="' + r * .13 + '" ry="' + r * .09 + '" fill="#2a2a2a"/>'; },
  lomo: function (x, y) { return '<ellipse cx="' + (x - 12) + '" cy="' + (y - 4) + '" rx="16" ry="11" fill="#3b3b3b" opacity=".9"/>'; },
  cola: function (x, y) { return '<path d="M' + (x + 2) + ' ' + (y + 2) + 'q-14 -4 -12 -16" fill="none" stroke="#9a9a9a" stroke-width="5" stroke-linecap="round"/><path d="M' + (x + 2) + ' ' + (y + 2) + 'q-14 -4 -12 -16" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'; }
};
const PULPO = {
  cuerpo: "#86cfae", patas: "#6fbd9b", cabeza: "#86cfae", lin: "#4a9a7a",
  // Pulpo: cúpula grande con los tentáculos abiertos sobre la superficie
  tumbadoPropio: function (a, dormido) {
    let tent = "";
    [[40, 62, 24], [72, 63, 14], [128, 63, 14], [160, 62, 24]].forEach(function (t) {
      const dir = t[0] < 100 ? -1 : 1;
      tent += '<path d="M' + (100 + dir * 18) + ' 58q' + (dir * (t[0] < 100 ? (100 - t[0]) * .4 : (t[0] - 100) * .4)) + ' 12 ' + (t[0] - 100 - dir * 18) + ' ' + (t[1] - 58) + 'q' + dir * 8 + ' ' + (t[2] > 20 ? -8 : 2) + ' ' + dir * 10 + ' 0" fill="none" stroke="' + a.patas + '" stroke-width="9" stroke-linecap="round"/>';
    });
    return '<svg viewBox="0 0 200 74" aria-hidden="true">' + tent +
      '<ellipse cx="100" cy="38" rx="40" ry="32" fill="' + a.cuerpo + '" stroke="' + a.lin + '" stroke-width="1.6"/>' +
      '<circle cx="86" cy="22" r="4" fill="#fff" opacity=".45"/>' + cara(a, 100, 40, 28, dormido) +
      (dormido ? '<path d="M150 22h7l-7 8h7M162 10h5l-5 6h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>' : '') + '</svg>';
  },
  cola: null
};

// ===== CATÁLOGO =====
// pack = a qué colección pertenece (la Tienda lo muestra como etiqueta y se puede filtrar por él).
// usa: qué pose se usa en cada lugar del inicio (barra, titulo, banner, palabra, modulo).
const USA = { barra: "tumbado", titulo: "dormido", banner: "tumbado", palabra: "dormido", modulo: "asomado" };
export const PACKS = ["Animales"];
export const MASCOTAS = [
  { id: "perezoso", nombre: "Tumbadito", pack: "Animales", precio: 0,   poses: poses(PEREZOSO), usa: USA },   // GRATIS: viene incluido
  { id: "ajolote",  nombre: "Axo",       pack: "Animales", precio: 150, poses: poses(AJOLOTE),  usa: USA },
  { id: "cerdito",  nombre: "Trufa",     pack: "Animales", precio: 150, poses: poses(CERDITO),  usa: USA },
  { id: "pulpo",    nombre: "Tinta",     pack: "Animales", precio: 200, poses: poses(PULPO),    usa: USA },
  { id: "perrito",  nombre: "Manchas",   pack: "Animales", precio: 250, poses: poses(PERRITO),  usa: USA },
  { id: "panda",    nombre: "Bambú",     pack: "Animales", precio: 300, poses: poses(PANDA),    usa: USA }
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
  if (m && buscarMascota(m.id)) { return { def: buscarMascota(m.id), lugares: LUGARES.map(function (l) { return l.id; }) }; }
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
