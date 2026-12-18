// ===== temas.js: catálogo escalable de TEMAS ESPECIALES para la Tienda =====
// Cada tema especial se compra con monedas y se guarda en perfil.comprados como "tema-<id>".
// Para agregar un nuevo tema especial en el futuro:
//   1) Añádelo a TEMAS_TIENDA aquí,
//   2) Registra su [id, nombre, colorBarra] en TEMAS_ESPECIALES dentro de tema.js,
//   3) Define sus reglas CSS bajo html[data-tema="<id>"] en style.css.

export function claveCompraTema(id) {
  return "tema-" + id;
}

// Vista previa artística SVG de Dune (dunas quemadas, lunas gemelas, especia cian y tarjeta inclinada)
const PREVIEW_DUNE =
  '<svg viewBox="0 0 420 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="dune-cielo" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#0f0906"/><stop offset="65%" stop-color="#3a1808"/><stop offset="100%" stop-color="#b84a16"/>' +
      '</linearGradient>' +
      '<linearGradient id="dune-arena" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#f09a3e"/><stop offset="60%" stop-color="#d95f1e"/><stop offset="100%" stop-color="#2a1107"/>' +
      '</linearGradient>' +
    '</defs>' +
    '<rect width="420" height="130" fill="url(#dune-cielo)"/>' +
    // Franja diagonal sutil + estrellas
    '<polygon points="245,0 325,0 265,130 185,130" fill="#f09a3e" opacity=".1"/>' +
    '<circle cx="42" cy="22" r="1.1" fill="#f7ead4" opacity=".6"/><circle cx="115" cy="15" r="1.4" fill="#f7ead4" opacity=".5"/>' +
    '<circle cx="195" cy="28" r="1" fill="#2fe4ee" opacity=".75"/><circle cx="382" cy="18" r="1.2" fill="#f7ead4" opacity=".5"/>' +
    // Lunas gemelas de Arrakis (luna grande dorada + halo cian de especia)
    '<circle cx="326" cy="48" r="34" fill="#2fe4ee" opacity=".14"/>' +
    '<circle cx="326" cy="48" r="24" fill="#f0b35a" opacity=".9"/>' +
    '<circle cx="326" cy="48" r="24" fill="#0f0906" opacity=".32"/>' +
    '<circle cx="282" cy="30" r="8" fill="#f09a3e" opacity=".82"/>' +
    // Dunas monumentales en capas
    '<path d="M0 98C78 72 150 82 224 96C296 108 354 66 420 82V130H0Z" fill="url(#dune-arena)" opacity=".92"/>' +
    '<path d="M0 112C95 94 178 122 285 96C345 82 385 96 420 104V130H0Z" fill="#170c07" opacity=".88"/>' +
    // Mini silueta UI inclinada (homenaje estructural Persona 5 en paleta Dune)
    '<g transform="translate(24 30) skewX(-9)">' +
      '<rect x="4" y="4" width="142" height="44" rx="3" fill="#2fe4ee" opacity=".85"/>' +
      '<rect x="0" y="0" width="142" height="44" rx="3" fill="#1b110b" stroke="#f09a3e" stroke-width="2"/>' +
      '<rect x="0" y="0" width="6" height="44" fill="#f09a3e"/>' +
      '<rect x="16" y="12" width="76" height="6" rx="1" fill="#f7ead4"/>' +
      '<rect x="16" y="25" width="48" height="4" rx="1" fill="#c99c6b" opacity=".8"/>' +
      // Ojos azules de especia brillando como acento
      '<circle cx="116" cy="22" r="3" fill="#2fe4ee"/><circle cx="127" cy="22" r="3" fill="#2fe4ee"/>' +
    '</g>' +
  '</svg>';

export const TEMAS_TIENDA = [
  {
    id: "dune",
    nombre: "Dune",
    etiqueta: "Gratis · Animado",
    descripcion: "Desierto monumental, geometría inclinada y destellos de especia.",
    precio: 0, // gratis temporalmente para probar
    preview: PREVIEW_DUNE
  }
];

export const TEMAS_GRATIS_UI = [
  { id: "negro", nombre: "Negro" },
  { id: "og", nombre: "OG" },
  { id: "dracula", nombre: "Dracula" },
  { id: "panda", nombre: "Panda" },
  { id: "blanco", nombre: "Blanco" },
  { id: "obsidiana", nombre: "Obsidiana" },
  { id: "matrix", nombre: "Matrix" },
  { id: "mena", nombre: "Mena" }
];

export function buscarTema(id) {
  return TEMAS_TIENDA.find(function (t) { return t.id === id; });
}
