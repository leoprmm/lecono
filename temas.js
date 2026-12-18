// ===== temas.js: catálogo escalable de TEMAS ESPECIALES (Paquete Completo) para la Tienda =====
// Cada tema especial puede incluir:
//   - UI propia en style.css (html[data-tema="<id>"])
//   - banner integrado (campo "banner: { svg, foco }")
//   - mascota exclusiva integrada (campo "mascota: { id, nombre, especie, poses, usa }")
// Al equipar el tema se activan automáticamente; si el usuario elige otro banner o mascota, se respeta.

export function claveCompraTema(id) {
  return "tema-" + id;
}

// =========================================================================
// BANNER INTEGRADO DE DUNE (1200×300, dunas dramáticas ocre/negro,
// soles gemelos, viajero con capa ondeando, gusano lejano y especia cian)
// =========================================================================
const BANNER_DUNE =
  '<svg viewBox="0 0 1200 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="dn-cielo" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#140b06"/><stop offset="48%" stop-color="#3c1b09"/><stop offset="100%" stop-color="#8f3c11"/>' +
      '</linearGradient>' +
      '<linearGradient id="dn-sol" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#ff9f3a"/><stop offset="100%" stop-color="#d85712"/>' +
      '</linearGradient>' +
      '<linearGradient id="dn-duna-luz" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#f79628"/><stop offset="65%" stop-color="#d96014"/><stop offset="100%" stop-color="#8b3309"/>' +
      '</linearGradient>' +
      '<radialGradient id="dn-halo-especia" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#2fe4ee" stop-opacity=".34"/><stop offset="100%" stop-color="#2fe4ee" stop-opacity="0"/>' +
      '</radialGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#dn-cielo)"/>' +
    '<circle cx="120" cy="48" r="1.4" fill="#f7ead4" opacity=".45"/><circle cx="240" cy="30" r="1.1" fill="#f7ead4" opacity=".4"/>' +
    '<circle cx="380" cy="64" r="1.3" fill="#2fe4ee" opacity=".55"/><circle cx="520" cy="36" r="1.2" fill="#f7ead4" opacity=".4"/>' +
    '<circle cx="670" cy="52" r="1.5" fill="#2fe4ee" opacity=".5"/><circle cx="1095" cy="44" r="1.2" fill="#f7ead4" opacity=".5"/>' +
    '<circle cx="885" cy="86" r="74" fill="url(#dn-halo-especia)"/>' +
    '<circle cx="885" cy="86" r="44" fill="url(#dn-sol)"/>' +
    '<circle cx="962" cy="46" r="20" fill="url(#dn-sol)" opacity=".92"/>' +
    '<g opacity=".34">' +
      '<path d="M470 232C510 156 610 152 650 232" fill="none" stroke="#120905" stroke-width="26" stroke-linecap="round"/>' +
      '<path d="M474 226C512 158 606 154 646 226" fill="none" stroke="#f09a3e" stroke-width="3" stroke-dasharray="6 10"/>' +
    '</g>' +
    '<path d="M0 244C180 202 360 226 560 198C720 176 850 205 1200 172V300H0Z" fill="#2c1307" opacity=".82"/>' +
    '<path d="M590 300L868 128C892 114 912 116 934 128L1200 226V300Z" fill="url(#dn-duna-luz)"/>' +
    '<path d="M876 125C868 164 934 214 926 254C920 278 882 292 844 300H1200V212L916 122C898 116 884 118 876 125Z" fill="#0d0805"/>' +
    '<path d="M0 290C240 272 520 264 760 236C850 225 960 242 1200 264V300H0Z" fill="#0b0704"/>' +
    '<g transform="translate(768 205)">' +
      '<circle cx="14" cy="7" r="4.2" fill="#0b0704"/>' +
      '<path d="M11 11L17 11L20 34L15 34L14 23L11 34L7 34Z" fill="#0b0704"/>' +
      '<path class="dune-capa-svg" d="M12 13C2 17 -10 21 -22 25C-11 28 -1 27 11 23Z" fill="#0b0704"/>' +
      '<circle cx="15.2" cy="6.8" r="1" fill="#2fe4ee"/>' +
    '</g>' +
    '<g class="dune-particulas" fill="#2fe4ee">' +
      '<circle cx="640" cy="182" r="2.2" opacity=".7"/><circle cx="715" cy="148" r="1.6" opacity=".6"/>' +
      '<circle cx="812" cy="172" r="2.4" opacity=".8"/><circle cx="940" cy="156" r="1.8" opacity=".65"/>' +
      '<circle cx="1028" cy="134" r="2" opacity=".7"/><circle cx="1110" cy="186" r="1.5" opacity=".55"/>' +
      '<circle cx="480" cy="166" r="1.8" opacity=".5"/><circle cx="320" cy="194" r="1.5" opacity=".4"/>' +
    '</g>' +
  '</svg>';

// =========================================================================
// MASCOTA EXCLUSIVA DE DUNE: SHAI-HULUD (Gusano de arena gigante)
// Boca circular icónica llena de dientes radiales + cuerpo segmentado en ocre
// =========================================================================
const W_TINTA = "#18141a";
const W_S = 'stroke="' + W_TINTA + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"';

function bocaGusano(cx, cy, r) {
  let dientes = "";
  const n = 20;
  for (let i = 0; i < n; i++) {
    const a = i * 2 * Math.PI / n;
    const x1 = (cx + Math.cos(a) * (r * 0.86)).toFixed(1);
    const y1 = (cy + Math.sin(a) * (r * 0.86)).toFixed(1);
    const x2 = (cx + Math.cos(a) * (r * 0.34)).toFixed(1);
    const y2 = (cy + Math.sin(a) * (r * 0.34)).toFixed(1);
    dientes += "M" + x1 + " " + y1 + "L" + x2 + " " + y2;
  }
  return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#b58352" ' + W_S + '/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.84).toFixed(1) + '" fill="#6e3d1e" stroke="' + W_TINTA + '" stroke-width="2.2"/>' +
    '<path d="' + dientes + '" stroke="#f4e6cf" stroke-width="2" stroke-linecap="round"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.36).toFixed(1) + '" fill="#0d0806"/>' +
    '<circle cx="' + (cx - r * 0.25).toFixed(1) + '" cy="' + (cy - r * 0.88).toFixed(1) + '" r="2.2" fill="#e6be8c" opacity=".6"/>';
}

function shaiHuludTumbado() {
  return '<svg viewBox="0 0 140 124" aria-hidden="true">' +
    '<ellipse cx="70" cy="115" rx="44" ry="6" fill="#000" opacity=".28"/>' +
    // Cuerpo arqueado y segmentado emergiendo de la arena
    '<path d="M56 112C54 88 64 70 68 52C72 34 86 24 98 34C112 46 114 78 104 112Z" fill="#a87748" ' + W_S + '/>' +
    '<path d="M62 96Q84 88 106 96M64 80Q86 72 108 80M68 64Q88 57 107 65M74 49Q90 44 104 51" fill="none" stroke="' + W_TINTA + '" stroke-width="2.6" opacity=".65"/>' +
    '<path d="M68 92Q84 86 100 91M70 76Q86 70 101 76" fill="none" stroke="#e2b987" stroke-width="2" opacity=".45"/>' +
    // Montículo de arena al pie
    '<path d="M26 114C42 99 64 102 82 104C98 106 110 101 118 114Z" fill="#d97d32" ' + W_S + '/>' +
    // Gran boca circular de Shai-Hulud al frente
    bocaGusano(58, 48, 29) +
    // Destellos sutiles de especia cian
    '<circle cx="104" cy="24" r="2.2" fill="#2fe4ee" opacity=".85"/>' +
    '<circle cx="24" cy="40" r="1.8" fill="#2fe4ee" opacity=".75"/>' +
    '<circle cx="116" cy="48" r="1.6" fill="#2fe4ee" opacity=".65"/>' +
  '</svg>';
}

function shaiHuludDormido() {
  return '<svg viewBox="0 0 140 124" aria-hidden="true">' +
    '<ellipse cx="70" cy="115" rx="46" ry="6" fill="#000" opacity=".28"/>' +
    // Gusano enroscado descansando en la duna
    '<path d="M26 106C24 72 50 56 76 60C102 64 116 82 114 108Z" fill="#a87748" ' + W_S + '/>' +
    '<path d="M44 66Q48 86 42 106M66 60Q70 84 65 106M88 64Q90 86 86 106" fill="none" stroke="' + W_TINTA + '" stroke-width="2.6" opacity=".6"/>' +
    '<path d="M20 114C46 100 94 100 120 114Z" fill="#d97d32" ' + W_S + '/>' +
    bocaGusano(46, 86, 21) +
    '<path d="M100 38h8l-8 8.5h8M111 28h6l-6 6.5h6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>' +
  '</svg>';
}

function shaiHuludAsomado() {
  return '<svg viewBox="0 0 120 76" aria-hidden="true">' +
    '<path d="M36 72C34 50 44 34 60 34C76 34 86 50 84 72Z" fill="#a87748" ' + W_S + '/>' +
    bocaGusano(60, 40, 26) +
    '<path d="M18 72C24 62 34 62 40 72Z M80 72C86 62 96 62 102 72Z" fill="#d97d32" ' + W_S + '/>' +
    '<circle cx="24" cy="24" r="2" fill="#2fe4ee" opacity=".8"/><circle cx="96" cy="22" r="1.8" fill="#2fe4ee" opacity=".75"/>' +
  '</svg>';
}

const MASCOTA_DUNE = {
  id: "shai-hulud",
  nombre: "Shai-Hulud",
  especie: "Gusano de arena",
  paquete: "especiales",
  temaId: "dune",
  poses: {
    tumbado: shaiHuludTumbado(),
    dormido: shaiHuludDormido(),
    asomado: shaiHuludAsomado()
  },
  usa: { barra: "tumbado", titulo: "dormido", banner: "tumbado", palabra: "asomado", inicio: "dormido", modulo: "asomado" }
};

// Vista previa de Dune para la tienda
const PREVIEW_DUNE =
  '<svg viewBox="0 0 420 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="pd-cielo" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#140b06"/><stop offset="60%" stop-color="#471f09"/><stop offset="100%" stop-color="#a84412"/>' +
      '</linearGradient>' +
    '</defs>' +
    '<rect width="420" height="130" fill="url(#pd-cielo)"/>' +
    '<circle cx="316" cy="40" r="22" fill="#f08926"/><circle cx="356" cy="21" r="9.5" fill="#f08926" opacity=".92"/>' +
    '<path d="M180 130L302 58L420 96V130Z" fill="#ea781e"/>' +
    '<path d="M306 58C302 78 332 96 326 116L300 130H420V92L318 56Z" fill="#0d0805"/>' +
    '<path d="M0 118C120 108 240 104 340 94L420 112V130H0Z" fill="#0b0704"/>' +
    '<g transform="translate(248 80) scale(.82)">' +
      '<circle cx="14" cy="7" r="4.2" fill="#0b0704"/><path d="M11 11L17 11L20 32L14 23L9 32Z" fill="#0b0704"/>' +
      '<path d="M12 13C2 17 -10 21 -20 24C-10 27 0 26 11 22Z" fill="#0b0704"/>' +
      '<circle cx="15.2" cy="6.8" r="1.2" fill="#2fe4ee"/>' +
    '</g>' +
    '<g transform="translate(20 26) skewX(-9)">' +
      '<rect x="4" y="4" width="136" height="44" rx="2" fill="#2fe4ee" opacity=".88"/>' +
      '<rect x="0" y="0" width="136" height="44" rx="2" fill="#1b110b" stroke="#f09a3e" stroke-width="2"/>' +
      '<rect x="0" y="0" width="6" height="44" fill="#f09a3e"/>' +
      '<rect x="16" y="12" width="72" height="6" fill="#f7ead4"/><rect x="16" y="25" width="46" height="4" fill="#c99c6b"/>' +
      '<circle cx="110" cy="22" r="2.8" fill="#2fe4ee"/><circle cx="121" cy="22" r="2.8" fill="#2fe4ee"/>' +
    '</g>' +
  '</svg>';

// ===== TEMAS ESPECIALES (Paquete completo: UI + Banner + Mascota exclusiva) =====
export const TEMAS_TIENDA = [
  {
    id: "dune",
    nombre: "Dune",
    etiqueta: "Especial · Banner + Mascota",
    descripcion: "UI de Arrakis, banner animado del desierto y mascota exclusiva Shai-Hulud.",
    precio: 0, // gratis temporalmente para probar
    preview: PREVIEW_DUNE,
    banner: { svg: BANNER_DUNE, foco: "Max" },
    mascota: MASCOTA_DUNE
  }
];

// ===== TEMAS GRATUITOS / BASE =====
export const TEMAS_GRATIS_UI = [
  { id: "negro", nombre: "Negro" },
  { id: "og", nombre: "OG" },
  { id: "dracula", nombre: "Dracula" },
  { id: "pixel", nombre: "PIXEL" },
  { id: "mena", nombre: "Mena" },
  { id: "panda", nombre: "Panda" },
  { id: "blanco", nombre: "Blanco" },
  { id: "obsidiana", nombre: "Obsidiana" },
  { id: "matrix", nombre: "Matrix" }
];

export function buscarTema(id) {
  return TEMAS_TIENDA.find(function (t) { return t.id === id; });
}
