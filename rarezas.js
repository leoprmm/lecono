// ===== rarezas.js: sistema escalable de RAREZAS reutilizable en toda la Tienda =====
// Escala de menor a mayor exclusividad (disponible para Banners, Mascotas u otros apartados):
//   1) poor       -> gris      (gratis / por defecto)
//   2) rare       -> verde
//   3) super-rare -> azul
//   4) epic       -> morado
//   5) legendary  -> dorado
//   6) especial   -> arcoíris  (exclusivo de temas especiales como Dune y Graduation)

export const RAREZAS = [
  { id: "poor",       nombre: "Poor",       orden: 0, clase: "rar-poor" },
  { id: "rare",       nombre: "Rare",       orden: 1, clase: "rar-rare" },
  { id: "super-rare", nombre: "Super Rare", orden: 2, clase: "rar-super-rare" },
  { id: "epic",       nombre: "Epic",       orden: 3, clase: "rar-epic" },
  { id: "legendary",  nombre: "Legendary",  orden: 4, clase: "rar-legendary" },
  { id: "especial",   nombre: "Especial",   orden: 5, clase: "rar-especial" }
];

export function buscarRareza(id) {
  return RAREZAS.find(function (r) { return r.id === id; }) || RAREZAS[0];
}

// Crea la etiqueta visual (badge) de rareza; en "especial" envuelve el texto para degradado arcoíris
export function crearBadgeRareza(id) {
  const r = buscarRareza(id);
  const badge = document.createElement("span");
  badge.classList.add("rareza-badge", r.clase);
  if (r.id === "especial") {
    const txt = document.createElement("span");
    txt.classList.add("rareza-arcoiris-txt");
    txt.textContent = r.nombre;
    badge.appendChild(txt);
  } else {
    badge.textContent = r.nombre;
  }
  return badge;
}

// Ordena una lista de artículos de menor a mayor rareza y, dentro de la misma rareza, por precio ascendente
export function ordenarPorRareza(lista) {
  return lista.slice().sort(function (a, b) {
    const dif = buscarRareza(a.rareza).orden - buscarRareza(b.rareza).orden;
    if (dif !== 0) { return dif; }
    return (Number(a.precio) || 0) - (Number(b.precio) || 0);
  });
}
