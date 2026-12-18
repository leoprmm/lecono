// ===== mascotas.js: catálogo de MASCOTAS (ilustraciones SVG estilo anime clásico tipo Dragon Ball) =====
// Dirección de arte: lineart limpio en tinta oscura, cel-shading en 2 tonos con luz y sombra definidas,
// siluetas legibles sobre fondo oscuro y miradas con carácter/actitud (CERO ojos kawaii ni rubor infantil).
// Cada mascota tiene poses ("tumbado", "dormido", "asomado") y pertenece a un PAQUETE (ej. "animales").
// También soporta mascotas exclusivas integradas en temas especiales (ej. Shai-Hulud en Dune, Osito en Graduation).
import { TEMAS_TIENDA, buscarTema } from "./temas.js";

// ---- Trazo anime clásico (grosor consistente en toda la colección Animales) ----
const TINTA = "#14121b";
const S = 'stroke="' + TINTA + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
const SD = 'stroke="' + TINTA + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"';
const SF = 'stroke="' + TINTA + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';

// Envoltura SVG común: normal (140×124) y asomado sobre un cuadro (120×76)
function svgNormal(c) {
  return '<svg viewBox="0 0 140 124" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + c + '</svg>';
}
function svgAsomado(c) {
  return '<svg viewBox="0 0 120 76" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + c + '</svg>';
}

function sombra(cx, cy, rx) {
  return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="5.5" fill="#000" opacity=".32"/>';
}

// Ojos cerrados estilo anime (líneas firmes y limpias, sin curvas infantiles)
function ojosDormidos(x1, x2, y, col) {
  const c = col || TINTA;
  return '<path d="M' + (x1 - 7) + ' ' + y + 'L' + (x1 - 1) + ' ' + (y + 2.2) + 'L' + (x1 + 5.5) + ' ' + (y + 0.5) +
    'M' + (x2 - 5.5) + ' ' + (y + 0.5) + 'L' + (x2 + 1) + ' ' + (y + 2.2) + 'L' + (x2 + 7) + ' ' + y +
    '" fill="none" stroke="' + c + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
}
function zzz(x, y) {
  return '<path d="M' + x + ' ' + (y + 10) + 'h8l-8 8.5h8M' + (x + 11) + ' ' + y + 'h6l-6 6.5h6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>';
}

// =========================================================================
// 1) TUMBADITO — Perezoso chill estilo anime clásico (diseño intacto + animación chill fluida)
// =========================================================================
function caraTumbadito(cx, cy, dormido) {
  // Máscara facial estructurada con plano de sombra cel-shading
  const mascara = '<path d="M' + (cx - 25) + ' ' + (cy - 1) +
    'L' + (cx - 20) + ' ' + (cy - 12) + 'L' + (cx - 7) + ' ' + (cy - 12) + 'L' + cx + ' ' + (cy - 8) +
    'L' + (cx + 7) + ' ' + (cy - 12) + 'L' + (cx + 20) + ' ' + (cy - 12) + 'L' + (cx + 25) + ' ' + (cy - 1) +
    'L' + (cx + 21) + ' ' + (cy + 14) + 'L' + cx + ' ' + (cy + 20) + 'L' + (cx - 21) + ' ' + (cy + 14) + 'Z" fill="#f3e5cf" ' + SF + '/>' +
    '<path d="M' + (cx + 12) + ' ' + (cy - 11) + 'L' + (cx + 20) + ' ' + (cy - 12) + 'L' + (cx + 25) + ' ' + (cy - 1) +
    'L' + (cx + 21) + ' ' + (cy + 14) + 'L' + cx + ' ' + (cy + 20) + 'L' + (cx + 13) + ' ' + (cy + 11) + 'Z" fill="#d9c3a3"/>';
  // Parches oscuros angulares (vibra shonen)
  const parches = '<path d="M' + (cx - 23) + ' ' + (cy - 4) + 'L' + (cx - 6) + ' ' + (cy - 1.5) + 'L' + (cx - 8) + ' ' + (cy + 6.5) + 'L' + (cx - 22) + ' ' + (cy + 4.5) + 'Z" fill="#462b20"/>' +
    '<path d="M' + (cx + 23) + ' ' + (cy - 4) + 'L' + (cx + 6) + ' ' + (cy - 1.5) + 'L' + (cx + 8) + ' ' + (cy + 6.5) + 'L' + (cx + 22) + ' ' + (cy + 4.5) + 'Z" fill="#462b20"/>';
  // Ojos horizontales entrecerrados súper chill (sin brillo kawaii)
  const ojos = dormido
    ? ojosDormidos(cx - 14, cx + 14, cy + 1, "#f3e5cf")
    : '<g class="pet-tumbadito-eyes">' +
        '<path d="M' + (cx - 20) + ' ' + (cy - 1) + 'L' + (cx - 8) + ' ' + (cy - 0.5) + 'L' + (cx - 9.5) + ' ' + (cy + 4.2) + 'L' + (cx - 19) + ' ' + (cy + 3.5) + 'Z" fill="#fffdf7" stroke="' + TINTA + '" stroke-width="1.8"/>' +
        '<path d="M' + (cx + 20) + ' ' + (cy - 1) + 'L' + (cx + 8) + ' ' + (cy - 0.5) + 'L' + (cx + 9.5) + ' ' + (cy + 4.2) + 'L' + (cx + 19) + ' ' + (cy + 3.5) + 'Z" fill="#fffdf7" stroke="' + TINTA + '" stroke-width="1.8"/>' +
        '<rect x="' + (cx - 16) + '" y="' + (cy - 0.2) + '" width="4.2" height="4.1" fill="#d97706"/>' +
        '<rect x="' + (cx + 11.8) + '" y="' + (cy - 0.2) + '" width="4.2" height="4.1" fill="#d97706"/>' +
        '<rect x="' + (cx - 14.8) + '" y="' + (cy + 0.8) + '" width="2" height="2.2" fill="' + TINTA + '"/>' +
        '<rect x="' + (cx + 12.8) + '" y="' + (cy + 0.8) + '" width="2" height="2.2" fill="' + TINTA + '"/>' +
        '<path d="M' + (cx - 21) + ' ' + (cy - 1.5) + 'L' + (cx - 7.5) + ' ' + (cy - 0.8) + 'M' + (cx + 7.5) + ' ' + (cy - 0.8) + 'L' + (cx + 21) + ' ' + (cy - 1.5) + '" stroke="' + TINTA + '" stroke-width="2.9" stroke-linecap="round"/>' +
      '</g>';
  const boca = '<path d="M' + (cx - 4) + ' ' + (cy + 6.5) + 'L' + cx + ' ' + (cy + 4.8) + 'L' + (cx + 4) + ' ' + (cy + 6.5) + 'L' + cx + ' ' + (cy + 9.2) + 'Z" fill="#321d16"/>' +
    '<path d="M' + (cx - 5) + ' ' + (cy + 13) + 'L' + (cx + 2) + ' ' + (cy + 13.5) + 'L' + (cx + 8) + ' ' + (cy + 10.5) + '" fill="none" ' + SD + '/>';
  return mascara + parches + ojos + boca;
}
function tumbadito(dormido) {
  return '<svg class="pet-svg pet-tumbadito" viewBox="0 0 140 124" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    sombra(70, 115, 35) +
    '<g class="pet-tumbadito-body">' +
      // Cuerpo con postura relajada y cel-shading en 2 tonos
      '<path d="M40 77L37 101L48 111H92L103 101L100 77L88 68H52Z" fill="#a8734f" ' + S + '/>' +
      '<path d="M84 70L98 78L101 100L91 109H78L86 96Z" fill="#7d4f33"/>' +
      '<path d="M54 81H86L83 106H57Z" fill="#e6d0b4" ' + SF + '/>' +
      // Patas con garras firmes
      '<path d="M40 105L46 101H61L59 112H42Z" fill="#7d4f33" ' + S + '/>' +
      '<path d="M100 105L94 101H79L81 112H98Z" fill="#7d4f33" ' + S + '/>' +
      // Brazos cruzados/descansando con garras afiladas
      '<g class="pet-tumbadito-arms">' +
        '<path d="M41 79L30 88L37 97L53 95L55 86Z" fill="#8f5d3e" ' + S + '/>' +
        '<path d="M99 79L110 88L103 97L87 95L85 86Z" fill="#8f5d3e" ' + S + '/>' +
        '<path d="M49 91l3 5M53 89l2 5M91 91l-3 5M87 89l-2 5" stroke="#fff6e8" stroke-width="2.2" stroke-linecap="round"/>' +
      '</g>' +
      // Cabeza angulosa + mechón spiky estilo Dragon Ball
      '<g class="pet-tumbadito-head">' +
        '<path d="M38 52L43 32L56 24L63 14L69 22L78 15L80 25L97 33L102 52L95 72L70 79L45 72Z" fill="#a8734f" ' + S + '/>' +
        // Cel-shading derecho + brillo izquierdo
        '<path d="M86 30L96 35L100 52L93 70L76 76L88 63L91 45Z" fill="#7d4f33"/>' +
        '<path d="M44 38L52 28L62 25L50 37Z" fill="#d4a37d" opacity=".65"/>' +
        caraTumbadito(70, 53, dormido) +
      '</g>' +
    '</g>' +
    (dormido ? '<g class="pet-tumbadito-zzz">' + zzz(105, 16) + '</g>' : "") +
  '</svg>';
}
function tumbaditoAsomado() {
  return '<svg class="pet-svg pet-tumbadito" viewBox="0 0 120 76" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<g class="pet-tumbadito-body">' +
      '<g class="pet-tumbadito-head">' +
        '<path d="M31 44L36 27L48 20L54 11L60 18L68 12L70 21L84 28L89 44L83 62L60 68L37 62Z" fill="#a8734f" ' + S + '/>' +
        '<path d="M75 26L83 30L87 44L81 60L67 65L77 54L79 39Z" fill="#7d4f33"/>' +
        caraTumbadito(60, 45, false) +
      '</g>' +
      '<path d="M16 64L22 59H36L35 70H18Z" fill="#7d4f33" ' + S + '/>' +
      '<path d="M104 64L98 59H84L85 70H102Z" fill="#7d4f33" ' + S + '/>' +
      '<path d="M21 67v5M26 67v5M31 67v5M89 67v5M94 67v5M99 67v5" stroke="#fff6e8" stroke-width="2.1" stroke-linecap="round"/>' +
    '</g>' +
  '</svg>';
}

// =========================================================================
// 2) XOLO — Ajolote estilo Minecraft (voxel pixelado + animación retro en bloques)
// =========================================================================
function xoloPixelBranquias(ox, oy) {
  return '<g class="pet-xolo-gills">' +
    // Branquias izquierda (bloques pixelados magenta Minecraft)
    '<rect x="' + (ox - 16) + '" y="' + (oy + 4) + '" width="8" height="6" fill="#d62872"/>' +
    '<rect x="' + (ox - 10) + '" y="' + (oy + 10) + '" width="10" height="6" fill="#ff5498"/>' +
    '<rect x="' + (ox - 18) + '" y="' + (oy + 18) + '" width="18" height="6" fill="#e63780"/>' +
    '<rect x="' + (ox - 12) + '" y="' + (oy + 24) + '" width="12" height="6" fill="#b81d60"/>' +
    '<rect x="' + (ox - 16) + '" y="' + (oy + 32) + '" width="16" height="6" fill="#d62872"/>' +
    // Branquias derecha
    '<rect x="' + (ox + 60) + '" y="' + (oy + 4) + '" width="8" height="6" fill="#d62872"/>' +
    '<rect x="' + (ox + 52) + '" y="' + (oy + 10) + '" width="10" height="6" fill="#ff5498"/>' +
    '<rect x="' + (ox + 52) + '" y="' + (oy + 18) + '" width="18" height="6" fill="#e63780"/>' +
    '<rect x="' + (ox + 52) + '" y="' + (oy + 24) + '" width="12" height="6" fill="#b81d60"/>' +
    '<rect x="' + (ox + 52) + '" y="' + (oy + 32) + '" width="16" height="6" fill="#d62872"/>' +
    // Detalle oscuro pixel
    '<rect x="' + (ox - 16) + '" y="' + (oy + 4) + '" width="4" height="4" fill="#8f1448"/>' +
    '<rect x="' + (ox + 64) + '" y="' + (oy + 4) + '" width="4" height="4" fill="#8f1448"/>' +
  '</g>';
}
function xoloPixelCara(ox, oy, dormido) {
  // Ojos Minecraft auténticos: bloques sólidos oscuros sin brillos kawaii
  const ojos = dormido
    ? '<rect x="' + (ox + 8) + '" y="' + (oy + 18) + '" width="10" height="4" fill="#211226"/>' +
      '<rect x="' + (ox + 34) + '" y="' + (oy + 18) + '" width="10" height="4" fill="#211226"/>'
    : '<rect x="' + (ox + 8) + '" y="' + (oy + 14) + '" width="8" height="10" fill="#1b0e20"/>' +
      '<rect x="' + (ox + 36) + '" y="' + (oy + 14) + '" width="8" height="10" fill="#1b0e20"/>' +
      '<rect x="' + (ox + 8) + '" y="' + (oy + 14) + '" width="4" height="4" fill="#3a2342"/>' +
      '<rect x="' + (ox + 36) + '" y="' + (oy + 14) + '" width="4" height="4" fill="#3a2342"/>';
  // Boca recta pixelada estilo mob Minecraft
  const boca = '<rect x="' + (ox + 16) + '" y="' + (oy + 28) + '" width="20" height="4" fill="#9c2c5e"/>' +
    '<rect x="' + (ox + 18) + '" y="' + (oy + 32) + '" width="16" height="4" fill="#d96b99"/>';
  return ojos + boca;
}
function xolo(dormido) {
  const ox = 44, oy = 24;
  return '<svg class="pet-svg pet-xolo" viewBox="0 0 140 124" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges" aria-hidden="true">' +
    // Sombra cuadrada retro
    '<rect x="36" y="110" width="68" height="8" fill="#000" opacity=".32"/>' +
    '<g class="pet-xolo-body">' +
      // Cola pixelada con aleta dorsal
      '<g class="pet-xolo-tail">' +
        '<rect x="94" y="84" width="14" height="16" fill="#e65390"/>' +
        '<rect x="106" y="78" width="14" height="18" fill="#ff6aa8"/>' +
        '<rect x="116" y="72" width="10" height="16" fill="#d62872"/>' +
        '<rect x="108" y="86" width="10" height="8" fill="#b81d60"/>' +
      '</g>' +
      // Cuerpo cúbico Minecraft con textura de píxeles
      '<rect x="40" y="68" width="60" height="36" fill="#6b2042"/>' +
      '<rect x="44" y="72" width="52" height="28" fill="#f598c0"/>' +
      '<rect x="44" y="72" width="52" height="6" fill="#f9bed8"/>' +
      '<rect x="84" y="72" width="12" height="28" fill="#d96c9a"/>' +
      '<rect x="54" y="80" width="32" height="20" fill="#ffd9ea"/>' +
      // Patitas cúbicas
      '<rect x="42" y="100" width="14" height="12" fill="#6b2042"/>' +
      '<rect x="44" y="102" width="10" height="8" fill="#e67ba8"/>' +
      '<rect x="84" y="100" width="14" height="12" fill="#6b2042"/>' +
      '<rect x="86" y="102" width="10" height="8" fill="#c75987"/>' +
      '<rect x="30" y="78" width="14" height="12" fill="#6b2042"/>' +
      '<rect x="32" y="80" width="10" height="8" fill="#f598c0"/>' +
      '<rect x="96" y="78" width="14" height="12" fill="#6b2042"/>' +
      '<rect x="98" y="80" width="10" height="8" fill="#d96c9a"/>' +
      // Branquias + Cabeza cúbica (borde oscuro + textura voxel)
      xoloPixelBranquias(ox, oy) +
      '<rect x="' + (ox - 4) + '" y="' + (oy - 4) + '" width="60" height="52" fill="#6b2042"/>' +
      '<rect x="' + ox + '" y="' + oy + '" width="52" height="44" fill="#f7a1c6"/>' +
      '<rect x="' + ox + '" y="' + oy + '" width="52" height="8" fill="#ffc8e0"/>' +
      '<rect x="' + (ox + 42) + '" y="' + oy + '" width="10" height="44" fill="#de73a0"/>' +
      '<rect x="' + (ox + 10) + '" y="' + (oy + 8) + '" width="8" height="4" fill="#ffd9ea"/>' +
      '<rect x="' + (ox + 30) + '" y="' + (oy + 6) + '" width="6" height="6" fill="#e882ae"/>' +
      xoloPixelCara(ox, oy, dormido) +
    '</g>' +
    (dormido ? '<g fill="currentColor" opacity=".88"><rect x="104" y="20" width="10" height="3"/><rect x="108" y="23" width="3" height="3"/><rect x="104" y="26" width="10" height="3"/><rect x="116" y="10" width="8" height="2.5"/><rect x="119" y="12.5" width="2.5" height="2.5"/><rect x="116" y="15" width="8" height="2.5"/></g>' : '') +
  '</svg>';
}
function xoloAsomado() {
  const ox = 34, oy = 18;
  return '<svg class="pet-svg pet-xolo" viewBox="0 0 120 76" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges" aria-hidden="true">' +
    '<g class="pet-xolo-body">' +
      xoloPixelBranquias(ox, oy) +
      '<rect x="' + (ox - 4) + '" y="' + (oy - 4) + '" width="60" height="52" fill="#6b2042"/>' +
      '<rect x="' + ox + '" y="' + oy + '" width="52" height="44" fill="#f7a1c6"/>' +
      '<rect x="' + ox + '" y="' + oy + '" width="52" height="8" fill="#ffc8e0"/>' +
      '<rect x="' + (ox + 42) + '" y="' + oy + '" width="10" height="44" fill="#de73a0"/>' +
      xoloPixelCara(ox, oy, false) +
      '<rect x="14" y="58" width="18" height="14" fill="#6b2042"/>' +
      '<rect x="16" y="60" width="14" height="10" fill="#e67ba8"/>' +
      '<rect x="88" y="58" width="18" height="14" fill="#6b2042"/>' +
      '<rect x="90" y="60" width="14" height="10" fill="#c75987"/>' +
    '</g>' +
  '</svg>';
}

// =========================================================================
// 3) PUERCOARAÑA — Estilo cómic Marvel (entintado marcado, trama Ben-Day y pose dinámica)
// =========================================================================
const CM_TINTA = "#0b0912";
const CM_S = 'stroke="' + CM_TINTA + '" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"';

function caraPuercoComic(cx, cy, dormido, patId) {
  // Antifaz rojo con tinta negra pesada y trama de puntos cómic
  const antifaz = '<path d="M' + (cx - 32) + ' ' + (cy - 4) + 'L' + (cx - 25) + ' ' + (cy - 18) + 'L' + cx + ' ' + (cy - 11) +
    'L' + (cx + 25) + ' ' + (cy - 18) + 'L' + (cx + 32) + ' ' + (cy - 4) + 'L' + (cx + 25) + ' ' + (cy + 8) +
    'L' + cx + ' ' + (cy + 4) + 'L' + (cx - 25) + ' ' + (cy + 8) + 'Z" fill="#e11d32" ' + CM_S + '/>' +
    '<path d="M' + (cx + 6) + ' ' + (cy - 13) + 'L' + (cx + 25) + ' ' + (cy - 17) + 'L' + (cx + 31) + ' ' + (cy - 4) + 'L' + (cx + 24) + ' ' + (cy + 7) + 'L' + (cx + 8) + ' ' + (cy + 4) + 'Z" fill="url(#' + patId + ')" opacity=".6"/>' +
    '<path d="M' + (cx + 16) + ' ' + (cy - 15) + 'L' + (cx + 25) + ' ' + (cy - 17) + 'L' + (cx + 31) + ' ' + (cy - 4) + 'L' + (cx + 24) + ' ' + (cy + 7) + 'L' + (cx + 18) + ' ' + (cy + 5) + 'Z" fill="' + CM_TINTA + '" opacity=".55"/>';
  // Telaraña entintada de cómic
  const red = '<path d="M' + cx + ' ' + (cy - 11) + 'V' + (cy + 4) +
    'M' + cx + ' ' + (cy - 4) + 'L' + (cx - 28) + ' ' + (cy - 10) +
    'M' + cx + ' ' + (cy - 4) + 'L' + (cx + 28) + ' ' + (cy - 10) +
    'M' + (cx - 12) + ' ' + (cy - 14) + 'Q' + (cx - 18) + ' ' + (cy - 6) + ' ' + (cx - 14) + ' ' + (cy + 5) +
    'M' + (cx + 12) + ' ' + (cy - 14) + 'Q' + (cx + 18) + ' ' + (cy - 6) + ' ' + (cx + 14) + ' ' + (cy + 5) +
    '" fill="none" stroke="' + CM_TINTA + '" stroke-width="1.6" opacity=".82"/>';
  // Lentes Marvel súper afilados con contorno grueso negro
  const lentes = dormido
    ? ojosDormidos(cx - 15, cx + 15, cy - 2, "#fff")
    : '<path d="M' + (cx - 26) + ' ' + (cy - 10) + 'L' + (cx - 6.5) + ' ' + (cy - 2.5) + 'L' + (cx - 9) + ' ' + (cy + 4.5) + 'L' + (cx - 22) + ' ' + (cy + 1.5) + 'Z" fill="#ffffff" stroke="' + CM_TINTA + '" stroke-width="3.6" stroke-linejoin="round"/>' +
      '<path d="M' + (cx + 26) + ' ' + (cy - 10) + 'L' + (cx + 6.5) + ' ' + (cy - 2.5) + 'L' + (cx + 9) + ' ' + (cy + 4.5) + 'L' + (cx + 22) + ' ' + (cy + 1.5) + 'Z" fill="#ffffff" stroke="' + CM_TINTA + '" stroke-width="3.6" stroke-linejoin="round"/>' +
      '<path d="M' + (cx - 21) + ' ' + (cy - 6.8) + 'L' + (cx - 11) + ' ' + (cy - 2.8) + 'M' + (cx + 21) + ' ' + (cy - 6.8) + 'L' + (cx + 11) + ' ' + (cy - 2.8) + '" stroke="#94a3b8" stroke-width="1.5"/>';
  // Trompa de cerdito entintada con sombra dura
  const trompa = '<path d="M' + (cx - 12.5) + ' ' + (cy + 9.5) + 'L' + (cx - 8) + ' ' + (cy + 4.5) + 'H' + (cx + 8) + 'L' + (cx + 12.5) + ' ' + (cy + 9.5) + 'L' + (cx + 9.5) + ' ' + (cy + 18) + 'H' + (cx - 9.5) + 'Z" fill="#f97aa0" stroke="' + CM_TINTA + '" stroke-width="3.2" stroke-linejoin="round"/>' +
    '<path d="M' + (cx + 3) + ' ' + (cy + 5.5) + 'H' + (cx + 8) + 'L' + (cx + 11.5) + ' ' + (cy + 9.5) + 'L' + (cx + 9) + ' ' + (cy + 17) + 'H' + (cx + 3) + 'Z" fill="#c94b74" opacity=".55"/>' +
    '<path d="M' + (cx - 5) + ' ' + (cy + 8.5) + 'V' + (cy + 14) + 'M' + (cx + 5) + ' ' + (cy + 8.5) + 'V' + (cy + 14) + '" stroke="' + CM_TINTA + '" stroke-width="3.2" stroke-linecap="round"/>';
  return antifaz + red + lentes + trompa;
}
function puercoarana(dormido) {
  const pid = dormido ? "pa-ht-d" : "pa-ht-n";
  return '<svg class="pet-svg pet-puerco" viewBox="0 0 140 124" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<defs>' +
      '<pattern id="' + pid + '" width="5" height="5" patternUnits="userSpaceOnUse">' +
        '<circle cx="2" cy="2" r="1.25" fill="#0b0912"/>' +
      '</pattern>' +
    '</defs>' +
    // Destello gráfico cómic amarillo/cian al fondo + líneas de velocidad
    '<g class="pet-puerco-fx">' +
      '<polygon points="70,12 83,30 107,21 97,44 124,52 102,68 118,90 92,89 82,112 66,94 42,108 44,84 18,80 36,61 18,40 44,41 48,18 66,31" fill="#facc15" stroke="' + CM_TINTA + '" stroke-width="2.2" opacity=".9"/>' +
      '<polygon points="70,18 81,33 102,26 94,45 117,52 98,66 111,84 89,83 80,104 66,89 46,100 48,80 26,77 41,61 26,43 47,44 51,24 66,35" fill="url(#' + pid + ')" opacity=".22"/>' +
      // Hilo de telaraña lanzado en diagonal
      '<path class="pet-puerco-web" d="M107 62L134 18" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path class="pet-puerco-web" d="M107 62L134 18" stroke="' + CM_TINTA + '" stroke-width="1.2" stroke-dasharray="4 4"/>' +
    '</g>' +
    sombra(68, 116, 34) +
    '<g class="pet-puerco-body">' +
      // Colita rizada de cerdito
      '<path d="M40 94C27 92 24 81 32 81C39 81 36 90 28 88" fill="none" stroke="' + CM_TINTA + '" stroke-width="7.4" stroke-linecap="round"/>' +
      '<path d="M40 94C27 92 24 81 32 81C39 81 36 90 28 88" fill="none" stroke="#f798b4" stroke-width="3.2" stroke-linecap="round"/>' +
      // Pose dinámica agachada de superhéroe cómic (inclinada hacia la acción)
      '<g transform="rotate(-6 70 72)">' +
        '<path d="M40 77L36 100L49 111H91L103 99L99 76L86 67H53Z" fill="#1d4ed8" ' + CM_S + '/>' +
        '<path d="M76 68L98 76L102 99L90 110H75Z" fill="url(#' + pid + ')" opacity=".45"/>' +
        '<path d="M51 73H89L84 103H56Z" fill="#e11d32" stroke="' + CM_TINTA + '" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<path d="M72 74H88L84 102H72Z" fill="' + CM_TINTA + '" opacity=".35"/>' +
        // Araña cómic en el pecho
        '<circle cx="70" cy="88" r="3.4" fill="' + CM_TINTA + '"/>' +
        '<path d="M60 84l7 3M60 92l7-3M80 84l-7 3M80 92l-7-3M63 81l5 4M77 81l-5 4" stroke="' + CM_TINTA + '" stroke-width="2.1" stroke-linecap="round"/>' +
        // Botas rojas en pose de salto/aterrizaje
        '<path d="M38 104L46 99H62L60 112H40Z" fill="#e11d32" ' + CM_S + '/>' +
        '<path d="M98 105L91 100H78L80 112H99Z" fill="#b91c2c" ' + CM_S + '/>' +
        // Brazo izquierdo apoyado + brazo derecho disparando telaraña
        '<path d="M41 80L27 91L34 100L49 92Z" fill="#e11d32" ' + CM_S + '/>' +
        '<path d="M95 76L113 62L108 54L89 67Z" fill="#e11d32" ' + CM_S + '/>' +
        // Orejas + Cabeza con sombreado de tinta dura
        '<path d="M43 37L36 17L58 27Z" fill="#f798b4" ' + CM_S + '/>' +
        '<path d="M97 37L104 17L82 27Z" fill="#d97292" ' + CM_S + '/>' +
        '<path d="M38 51L44 29L70 23L96 29L102 51L93 73L70 79L47 73Z" fill="#f798b4" ' + CM_S + '/>' +
        '<path d="M82 27L95 30L100 51L92 71L74 77L86 63Z" fill="url(#' + pid + ')" opacity=".35"/>' +
        '<path d="M88 30L95 32L100 51L92 71L82 74L90 60Z" fill="' + CM_TINTA + '" opacity=".35"/>' +
        caraPuercoComic(70, 54, dormido, pid) +
      '</g>' +
    '</g>' +
    (dormido ? zzz(106, 16) : '') +
  '</svg>';
}
function puercoaranaAsomado() {
  const pid = "pa-ht-a";
  return '<svg class="pet-svg pet-puerco" viewBox="0 0 120 76" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<defs><pattern id="' + pid + '" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#0b0912"/></pattern></defs>' +
    '<g class="pet-puerco-body">' +
      '<path d="M34 30L27 12L48 22Z" fill="#f798b4" ' + CM_S + '/>' +
      '<path d="M86 30L93 12L72 22Z" fill="#d97292" ' + CM_S + '/>' +
      '<path d="M31 44L36 25L60 20L84 25L89 44L82 62L60 68L38 62Z" fill="#f798b4" ' + CM_S + '/>' +
      '<path d="M74 26L82 28L87 44L80 60L67 65L77 53Z" fill="url(#' + pid + ')" opacity=".32"/>' +
      caraPuercoComic(60, 45, false, pid) +
      '<path d="M16 65L22 59H36L35 70H18Z" fill="#e11d32" ' + CM_S + '/>' +
      '<path d="M104 65L98 59H84L85 70H102Z" fill="#b91c2c" ' + CM_S + '/>' +
    '</g>' +
  '</svg>';
}

// =========================================================================
// 4) PO — Guerrero Dragón estilo Kung Fu Panda (postura marcial + cinta roja ondeante)
// =========================================================================
function caraPoKungFu(cx, cy, dormido) {
  // Parches inclinados expresivos de panda guerrero
  const parches = '<path d="M' + (cx - 25) + ' ' + (cy - 5) + 'Q' + (cx - 16) + ' ' + (cy - 10) + ' ' + (cx - 6.5) + ' ' + (cy - 2) +
    'Q' + (cx - 7) + ' ' + (cy + 8) + ' ' + (cx - 17) + ' ' + (cy + 9) + 'Q' + (cx - 25) + ' ' + (cy + 6) + ' ' + (cx - 25) + ' ' + (cy - 5) + 'Z" fill="#1e1b24"/>' +
    '<path d="M' + (cx + 25) + ' ' + (cy - 5) + 'Q' + (cx + 16) + ' ' + (cy - 10) + ' ' + (cx + 6.5) + ' ' + (cy - 2) +
    'Q' + (cx + 7) + ' ' + (cy + 8) + ' ' + (cx + 17) + ' ' + (cy + 9) + 'Q' + (cx + 25) + ' ' + (cy + 6) + ' ' + (cx + 25) + ' ' + (cy - 5) + 'Z" fill="#1e1b24"/>';
  // Ojos verde jade enfocados con ceja marcial (cero ojos kawaii)
  const ojos = dormido
    ? ojosDormidos(cx - 15, cx + 15, cy + 1, "#faf6ee")
    : '<path d="M' + (cx - 21) + ' ' + (cy - 3) + 'L' + (cx - 8) + ' ' + (cy + 0.5) + 'L' + (cx - 10) + ' ' + (cy + 5.5) + 'L' + (cx - 20) + ' ' + (cy + 4) + 'Z" fill="#fefcf6" stroke="' + TINTA + '" stroke-width="1.6"/>' +
      '<path d="M' + (cx + 21) + ' ' + (cy - 3) + 'L' + (cx + 8) + ' ' + (cy + 0.5) + 'L' + (cx + 10) + ' ' + (cy + 5.5) + 'L' + (cx + 20) + ' ' + (cy + 4) + 'Z" fill="#fefcf6" stroke="' + TINTA + '" stroke-width="1.6"/>' +
      '<circle cx="' + (cx - 14.5) + '" cy="' + (cy + 2.2) + '" r="3" fill="#16a34a"/>' +
      '<circle cx="' + (cx + 14.5) + '" cy="' + (cy + 2.2) + '" r="3" fill="#16a34a"/>' +
      '<circle cx="' + (cx - 14.5) + '" cy="' + (cy + 2.2) + '" r="1.4" fill="' + TINTA + '"/>' +
      '<circle cx="' + (cx + 14.5) + '" cy="' + (cy + 2.2) + '" r="1.4" fill="' + TINTA + '"/>' +
      '<path d="M' + (cx - 23) + ' ' + (cy - 4.8) + 'L' + (cx - 7.5) + ' ' + (cy + 0.2) + 'M' + (cx + 23) + ' ' + (cy - 4.8) + 'L' + (cx + 7.5) + ' ' + (cy + 0.2) + '" stroke="#faf6ee" stroke-width="2.4" stroke-linecap="round"/>';
  // Hocico ancho de panda + sonrisa segura de guerrero ("Skadoosh")
  const boca = '<ellipse cx="' + cx + '" cy="' + (cy + 12) + '" rx="12" ry="7.5" fill="#fffdf8"/>' +
    '<path d="M' + (cx - 5.5) + ' ' + (cy + 7.2) + 'Q' + cx + ' ' + (cy + 4.8) + ' ' + (cx + 5.5) + ' ' + (cy + 7.2) + 'L' + cx + ' ' + (cy + 10.6) + 'Z" fill="' + TINTA + '"/>' +
    '<path d="M' + (cx - 7.5) + ' ' + (cy + 14) + 'Q' + cx + ' ' + (cy + 16.5) + ' ' + (cx + 9) + ' ' + (cy + 11.5) + '" fill="none" ' + SD + '/>';
  return parches + ojos + boca;
}
function po(dormido) {
  return '<svg class="pet-svg pet-po" viewBox="0 0 140 124" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    // Halo sutil dorado de chi marcial
    '<path class="pet-po-chi" d="M22 86Q14 62 28 40M118 86Q126 62 112 40" fill="none" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>' +
    sombra(70, 116, 38) +
    '<g class="pet-po-body">' +
      // Puntas de la faja roja-dorada ondeando con energía
      '<g class="pet-po-sash">' +
        '<path d="M88 94L116 86L119 95L90 101Z" fill="#b91c1c" stroke="' + TINTA + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M90 97L113 102L109 109L87 103Z" fill="#dc2626" stroke="' + TINTA + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M94 94L114 89" stroke="#facc15" stroke-width="1.6"/>' +
      '</g>' +
      // Torso robusto de Kung Fu Panda + pantalón parcheado de artes marciales
      '<path d="M36 75Q32 95 44 108H96Q108 95 104 75Q92 65 70 65Q48 65 36 75Z" fill="#faf6ee" ' + S + '/>' +
      '<path d="M82 68Q100 72 103 94Q98 106 82 107L88 92Z" fill="#dbd3c3"/>' +
      // Franja negra de hombros característica de panda
      '<path d="M37 75Q50 65 70 65Q90 65 103 75L101 85Q70 79 39 85Z" fill="#1e1b24" ' + S + '/>' +
      // Pantalón marcial marrón parcheado + faja roja con rayas doradas
      '<path d="M40 97H100L97 110H43Z" fill="#8f6239" stroke="' + TINTA + '" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M52 100H62V107H52Z" fill="#a87648" stroke="' + TINTA + '" stroke-width="1.4"/>' +
      '<path d="M38 90H102V99H38Z" fill="#dc2626" stroke="' + TINTA + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M40 93H100M40 96.5H100" stroke="#facc15" stroke-width="1.5" stroke-dasharray="7 5"/>' +
      // Postura de pies firme en guardia kung fu
      '<path d="M36 108L44 102H62L60 114H38Z" fill="#1e1b24" ' + S + '/>' +
      '<path d="M104 108L96 102H78L80 114H102Z" fill="#1e1b24" ' + S + '/>' +
      // Brazo izquierdo en guardia abierta (palma marcial) + brazo derecho con puño en cadera
      '<path d="M39 78L20 68L26 59L45 71Z" fill="#1e1b24" ' + S + '/>' +
      '<circle cx="22" cy="62" r="6" fill="#1e1b24" ' + S + '/>' +
      '<path d="M101 79L114 89L105 97L91 90Z" fill="#1e1b24" ' + S + '/>' +
      // Orejas redondas de panda + cabeza ancha expresiva con mechoncito
      '<circle cx="43" cy="29" r="10" fill="#1e1b24" ' + S + '/>' +
      '<circle cx="97" cy="29" r="10" fill="#1e1b24" ' + S + '/>' +
      '<path d="M37 52Q38 28 70 24Q102 28 103 52Q102 74 70 78Q38 74 37 52Z" fill="#faf6ee" ' + S + '/>' +
      '<path d="M84 27Q99 32 101 52Q99 71 76 76Q90 64 91 45Z" fill="#dbd3c3"/>' +
      '<path d="M66 25L70 18L75 24" fill="none" ' + SD + '/>' +
      caraPoKungFu(70, 53, dormido) +
    '</g>' +
    (dormido ? zzz(106, 16) : '') +
  '</svg>';
}
function poAsomado() {
  return '<svg class="pet-svg pet-po" viewBox="0 0 120 76" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<g class="pet-po-body">' +
      '<circle cx="35" cy="24" r="9" fill="#1e1b24" ' + S + '/>' +
      '<circle cx="85" cy="24" r="9" fill="#1e1b24" ' + S + '/>' +
      '<path d="M30 45Q31 23 60 20Q89 23 90 45Q89 65 60 68Q31 65 30 45Z" fill="#faf6ee" ' + S + '/>' +
      '<path d="M74 23Q86 28 88 45Q86 62 67 66Q78 55 79 39Z" fill="#dbd3c3"/>' +
      caraPoKungFu(60, 45, false) +
      '<path d="M16 65L22 59H36L35 70H18Z" fill="#1e1b24" ' + S + '/>' +
      '<path d="M104 65L98 59H84L85 70H102Z" fill="#1e1b24" ' + S + '/>' +
    '</g>' +
  '</svg>';
}

// =========================================================================
// 5) CTHULHU — Horror cósmico oscuro (criatura marina tenebrosa, tentáculos y aura siniestra)
// =========================================================================
const CT_TINTA = "#060b0c";
const CT_S = 'stroke="' + CT_TINTA + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';

function caraCthulhuHorror(cx, cy, dormido) {
  // 6 ojos abisales inquietantes (2 principales rasgados + 4 secundarios en las sienes, CERO kawaii)
  const ojos = dormido
    ? ojosDormidos(cx - 14, cx + 14, cy, "#2dd4bf")
    : '<g class="pet-cthulhu-eyes">' +
        // Ojos principales
        '<path d="M' + (cx - 24) + ' ' + (cy - 5) + 'L' + (cx - 7) + ' ' + (cy + 1) + 'L' + (cx - 11) + ' ' + (cy + 5.5) + 'L' + (cx - 22) + ' ' + (cy + 1.5) + 'Z" fill="#34f5c5" stroke="' + CT_TINTA + '" stroke-width="2"/>' +
        '<path d="M' + (cx + 24) + ' ' + (cy - 5) + 'L' + (cx + 7) + ' ' + (cy + 1) + 'L' + (cx + 11) + ' ' + (cy + 5.5) + 'L' + (cx + 22) + ' ' + (cy + 1.5) + 'Z" fill="#34f5c5" stroke="' + CT_TINTA + '" stroke-width="2"/>' +
        '<path d="M' + (cx - 15.5) + ' ' + (cy - 1.8) + 'V' + (cy + 3.6) + 'M' + (cx + 15.5) + ' ' + (cy - 1.8) + 'V' + (cy + 3.6) + '" stroke="' + CT_TINTA + '" stroke-width="2"/>' +
        // 4 ojos secundarios abisales
        '<ellipse cx="' + (cx - 19) + '" cy="' + (cy - 10) + '" rx="3.4" ry="1.8" transform="rotate(18 ' + (cx - 19) + ' ' + (cy - 10) + ')" fill="#ef4444"/>' +
        '<ellipse cx="' + (cx + 19) + '" cy="' + (cy - 10) + '" rx="3.4" ry="1.8" transform="rotate(-18 ' + (cx + 19) + ' ' + (cy - 10) + ')" fill="#ef4444"/>' +
        '<ellipse cx="' + (cx - 10) + '" cy="' + (cy - 13) + '" rx="2.3" ry="1.2" transform="rotate(14 ' + (cx - 10) + ' ' + (cy - 13) + ')" fill="#34f5c5"/>' +
        '<ellipse cx="' + (cx + 10) + '" cy="' + (cy - 13) + '" rx="2.3" ry="1.2" transform="rotate(-14 ' + (cx + 10) + ' ' + (cy - 13) + ')" fill="#34f5c5"/>' +
      '</g>';
  // Barba densa de tentáculos retorcidos de horror cósmico
  const barba = '<g class="pet-cthulhu-beard" stroke="' + CT_TINTA + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M' + (cx - 18) + ' ' + (cy + 8) + 'C' + (cx - 24) + ' ' + (cy + 18) + ' ' + (cx - 22) + ' ' + (cy + 28) + ' ' + (cx - 14) + ' ' + (cy + 32) + 'C' + (cx - 15) + ' ' + (cy + 23) + ' ' + (cx - 11) + ' ' + (cy + 16) + ' ' + (cx - 10) + ' ' + (cy + 9) + 'Z" fill="#0f332e"/>' +
    '<path d="M' + (cx + 18) + ' ' + (cy + 8) + 'C' + (cx + 24) + ' ' + (cy + 18) + ' ' + (cx + 22) + ' ' + (cy + 28) + ' ' + (cx + 14) + ' ' + (cy + 32) + 'C' + (cx + 15) + ' ' + (cy + 23) + ' ' + (cx + 11) + ' ' + (cy + 16) + ' ' + (cx + 10) + ' ' + (cy + 9) + 'Z" fill="#0b2623"/>' +
    '<path d="M' + (cx - 10) + ' ' + (cy + 9) + 'C' + (cx - 12) + ' ' + (cy + 20) + ' ' + (cx - 8) + ' ' + (cy + 30) + ' ' + (cx - 3) + ' ' + (cy + 36) + 'C' + (cx - 2) + ' ' + (cy + 25) + ' ' + (cx - 3) + ' ' + (cy + 16) + ' ' + (cx - 2) + ' ' + (cy + 9) + 'Z" fill="#174a42"/>' +
    '<path d="M' + (cx + 10) + ' ' + (cy + 9) + 'C' + (cx + 12) + ' ' + (cy + 20) + ' ' + (cx + 8) + ' ' + (cy + 30) + ' ' + (cx + 3) + ' ' + (cy + 36) + 'C' + (cx + 2) + ' ' + (cy + 25) + ' ' + (cx + 3) + ' ' + (cy + 16) + ' ' + (cx + 2) + ' ' + (cy + 9) + 'Z" fill="#113832"/>' +
    '<path d="M' + (cx - 3) + ' ' + (cy + 10) + 'Q' + cx + ' ' + (cy + 26) + ' ' + cx + ' ' + (cy + 39) + 'Q' + (cx + 3) + ' ' + (cy + 25) + ' ' + (cx + 3) + ' ' + (cy + 10) + 'Z" fill="#1c594f"/>' +
  '</g>';
  return ojos + barba;
}
function cthulhu(dormido) {
  const gid = dormido ? "ct-aura-d" : "ct-aura-n";
  return '<svg class="pet-svg pet-cthulhu" viewBox="0 0 140 124" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<defs>' +
      '<radialGradient id="' + gid + '" cx="50%" cy="48%" r="50%">' +
        '<stop offset="0%" stop-color="#2dd4bf" stop-opacity=".42"/>' +
        '<stop offset="52%" stop-color="#4c1d95" stop-opacity=".28"/>' +
        '<stop offset="100%" stop-color="#05080b" stop-opacity="0"/>' +
      '</radialGradient>' +
    '</defs>' +
    // Aura siniestra abisal + destellos cósmicos
    '<g class="pet-cthulhu-aura">' +
      '<circle cx="70" cy="60" r="56" fill="url(#' + gid + ')"/>' +
      '<circle cx="24" cy="30" r="1.8" fill="#34f5c5" opacity=".75"/>' +
      '<circle cx="116" cy="28" r="1.6" fill="#a855f7" opacity=".75"/>' +
      '<circle cx="16" cy="76" r="1.5" fill="#34f5c5" opacity=".6"/>' +
      '<circle cx="122" cy="72" r="1.8" fill="#ef4444" opacity=".6"/>' +
    '</g>' +
    '<ellipse cx="70" cy="116" rx="42" ry="5" fill="#000" opacity=".45"/>' +
    '<g class="pet-cthulhu-body">' +
      // Alas membranosas oscuras desgarradas
      '<path d="M40 60L10 34L17 58L8 74L26 78L42 74Z" fill="#0d2926" ' + CT_S + '/>' +
      '<path d="M100 60L130 34L123 58L132 74L114 78L98 74Z" fill="#081c1a" ' + CT_S + '/>' +
      '<path d="M14 40L36 62M15 68L38 69M126 40L104 62M125 68L102 69" stroke="#2dd4bf" stroke-width="1.2" opacity=".32"/>' +
      // Tentáculos inferiores retorcidos con ventosas
      '<g class="pet-cthulhu-tentacles" ' + CT_S + '>' +
        '<path d="M44 82C26 85 16 98 22 110C30 112 40 104 49 94Z" fill="#123a35"/>' +
        '<path d="M96 82C114 85 124 98 118 110C110 112 100 104 91 94Z" fill="#0b2623"/>' +
        '<path d="M52 88C42 100 38 111 48 116C57 114 61 103 63 91Z" fill="#174a42"/>' +
        '<path d="M88 88C98 100 102 111 92 116C83 114 79 103 77 91Z" fill="#0f332e"/>' +
        '<path d="M62 92C60 104 64 114 70 118C76 114 80 104 78 92Z" fill="#1b544b"/>' +
        '<circle cx="28" cy="103" r="1.6" fill="#2dd4bf" stroke="none" opacity=".55"/>' +
        '<circle cx="112" cy="103" r="1.6" fill="#2dd4bf" stroke="none" opacity=".55"/>' +
        '<circle cx="48" cy="108" r="1.5" fill="#2dd4bf" stroke="none" opacity=".5"/>' +
        '<circle cx="92" cy="108" r="1.5" fill="#2dd4bf" stroke="none" opacity=".5"/>' +
      '</g>' +
      // Cráneo abisal bulboso con crestas y venas bioluminiscentes
      '<path d="M36 60C35 30 49 16 70 16C91 16 105 30 104 60C102 78 88 89 70 92C52 89 38 78 36 60Z" fill="#16423c" ' + CT_S + '/>' +
      '<path d="M74 17C93 19 104 33 103 60C101 77 88 88 71 91C84 78 89 58 88 38C87 28 82 21 74 17Z" fill="#0a221f"/>' +
      '<path d="M56 24Q52 38 58 46M84 24Q88 38 82 46M70 20V38" fill="none" stroke="#2dd4bf" stroke-width="1.5" stroke-linecap="round" opacity=".36"/>' +
      caraCthulhuHorror(70, 58, dormido) +
    '</g>' +
    (dormido ? zzz(106, 16) : '') +
  '</svg>';
}
function cthulhuAsomado() {
  return '<svg class="pet-svg pet-cthulhu" viewBox="0 0 120 76" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<g class="pet-cthulhu-body">' +
      '<path d="M29 52C28 26 41 14 60 14C79 14 92 26 91 52C89 65 77 71 60 72C43 71 31 65 29 52Z" fill="#16423c" ' + CT_S + '/>' +
      '<path d="M64 15C81 17 91 29 90 52C88 64 76 70 61 71C73 60 77 45 76 31Z" fill="#0a221f"/>' +
      '<path d="M48 21Q45 31 50 37M72 21Q75 31 70 37" fill="none" stroke="#2dd4bf" stroke-width="1.3" opacity=".36"/>' +
      caraCthulhuHorror(60, 42, false) +
      '<path d="M28 57C16 59 12 66 18 72C26 72 33 68 35 61Z" fill="#123a35" ' + CT_S + '/>' +
      '<path d="M92 57C104 59 108 66 102 72C94 72 87 68 85 61Z" fill="#0b2623" ' + CT_S + '/>' +
    '</g>' +
  '</svg>';
}

// =========================================================================
// 6) CAPI — Capibara sensei estoico estilo anime (ojos rectos zen, SIN naranja)
// =========================================================================
function caraCapi(cx, cy, dormido) {
  // Hocico cuadrado estructurado de capibara con 2 tonos cel-shading
  const hocico = '<path d="M' + (cx - 17) + ' ' + (cy + 4) + 'L' + (cx - 13) + ' ' + (cy - 1) + 'H' + (cx + 13) + 'L' + (cx + 17) + ' ' + (cy + 4) +
    'L' + (cx + 15) + ' ' + (cy + 18) + 'L' + cx + ' ' + (cy + 21) + 'L' + (cx - 15) + ' ' + (cy + 18) + 'Z" fill="#8f5c36" ' + SF + '/>' +
    '<path d="M' + (cx + 5) + ' ' + cy + 'H' + (cx + 12) + 'L' + (cx + 16) + ' ' + (cy + 4) + 'L' + (cx + 14) + ' ' + (cy + 17) + 'L' + cx + ' ' + (cy + 20) + 'L' + (cx + 7) + ' ' + (cy + 13) + 'Z" fill="#6f4324"/>';
  // Ojos rectos estoicos imperturbables (línea pesada horizontal + pupila tranquila, cero kawaii)
  const ojos = dormido
    ? ojosDormidos(cx - 16, cx + 16, cy - 3, TINTA)
    : '<path d="M' + (cx - 23) + ' ' + (cy - 5) + 'H' + (cx - 9) + 'M' + (cx + 9) + ' ' + (cy - 5) + 'H' + (cx + 23) + '" stroke="' + TINTA + '" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M' + (cx - 21) + ' ' + (cy - 4) + 'H' + (cx - 11) + 'V' + (cy - 0.5) + 'H' + (cx - 21) + 'Z" fill="#fffdf7"/>' +
      '<path d="M' + (cx + 11) + ' ' + (cy - 4) + 'H' + (cx + 21) + 'V' + (cy - 0.5) + 'H' + (cx + 11) + 'Z" fill="#fffdf7"/>' +
      '<rect x="' + (cx - 17.5) + '" y="' + (cy - 4) + '" width="3.8" height="3.5" fill="' + TINTA + '"/>' +
      '<rect x="' + (cx + 13.7) + '" y="' + (cy - 4) + '" width="3.8" height="3.5" fill="' + TINTA + '"/>';
  const boca = '<path d="M' + (cx - 6) + ' ' + (cy + 6.5) + 'l2.4 2.4M' + (cx + 6) + ' ' + (cy + 6.5) + 'l-2.4 2.4M' + cx + ' ' + (cy + 9.5) + 'v5.5M' + (cx - 6.5) + ' ' + (cy + 15) + 'H' + (cx + 6.5) + '" fill="none" ' + SD + '/>';
  return hocico + ojos + boca;
}
function capi(dormido) {
  return svgNormal(
    sombra(70, 115, 36) +
    '<path d="M39 77L36 101L47 111H93L104 101L101 77L88 68H52Z" fill="#c28b57" ' + S + '/>' +
    '<path d="M84 70L99 78L102 100L92 109H78L86 96Z" fill="#946239"/>' +
    '<path d="M54 81H86L83 107H57Z" fill="#e3be96"/>' +
    '<path d="M41 106L47 102H61L59 112H42Z" fill="#82532e" ' + S + '/>' +
    '<path d="M99 106L93 102H79L81 112H98Z" fill="#82532e" ' + S + '/>' +
    '<path d="M40 81L31 89L36 97L48 92Z" fill="#82532e" ' + S + '/>' +
    '<path d="M100 81L109 89L104 97L92 92Z" fill="#6f4324" ' + S + '/>' +
    // Orejitas pequeñas barridas hacia atrás (SIN naranja ni accesorios)
    '<path d="M38 38L41 25L51 30L46 40Z" fill="#82532e" ' + S + '/>' +
    '<path d="M102 38L99 25L89 30L94 40Z" fill="#6f4324" ' + S + '/>' +
    // Cabeza rectangular-ovalada característica de capibara
    '<path d="M37 52L43 31L57 26H83L97 31L103 52L95 74L70 80L45 74Z" fill="#c28b57" ' + S + '/>' +
    '<path d="M84 28L95 32L101 52L93 72L76 77L88 64L90 45Z" fill="#946239"/>' +
    '<path d="M46 35L58 29H70L53 36Z" fill="#e6c39c" opacity=".75"/>' +
    caraCapi(70, 54, dormido) +
    (dormido ? zzz(105, 16) : "")
  );
}
function capiAsomado() {
  return svgAsomado(
    '<path d="M31 32L34 21L43 25L38 34Z" fill="#82532e" ' + S + '/>' +
    '<path d="M89 32L86 21L77 25L82 34Z" fill="#6f4324" ' + S + '/>' +
    '<path d="M30 45L35 26L48 22H72L85 26L90 45L83 63L60 69L37 63Z" fill="#c28b57" ' + S + '/>' +
    '<path d="M73 24L83 27L88 45L81 61L67 66L77 54Z" fill="#946239"/>' +
    caraCapi(60, 46, false) +
    '<path d="M17 65L23 60H36L35 70H19Z" fill="#82532e" ' + S + '/>' +
    '<path d="M103 65L97 60H84L85 70H101Z" fill="#6f4324" ' + S + '/>'
  );
}

// =========================================================================
// 7) DUKE — Caricatura antigua años 30 estilo Mickey Mouse original / Cuphead
//    (rubber-hose, ojos pie-cut clásicos, guantes blancos vintage y rebote clásico)
// =========================================================================
const DK_TINTA = "#140f0c";
const DK_S = 'stroke="' + DK_TINTA + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"';

function orejasDukeVintage(cx, cy, ancho, largo) {
  const xIzq = cx - ancho;
  const xDer = cx + ancho;
  return '<g class="pet-duke-ears" fill="#b97d46" ' + DK_S + '>' +
    '<path d="M' + (xIzq + 4) + ' ' + (cy - 12) + 'C' + (xIzq - 14) + ' ' + (cy - 8) + ' ' + (xIzq - 18) + ' ' + (cy + largo) + ' ' + (xIzq - 5) + ' ' + (cy + largo + 6) +
      'C' + (xIzq + 4) + ' ' + (cy + largo + 6) + ' ' + (xIzq + 8) + ' ' + (cy + 8) + ' ' + (xIzq + 6) + ' ' + (cy - 4) + 'Z"/>' +
    '<path d="M' + (xDer - 4) + ' ' + (cy - 12) + 'C' + (xDer + 14) + ' ' + (cy - 8) + ' ' + (xDer + 18) + ' ' + (cy + largo) + ' ' + (xDer + 5) + ' ' + (cy + largo + 6) +
      'C' + (xDer - 4) + ' ' + (cy + largo + 6) + ' ' + (xDer - 8) + ' ' + (cy + 8) + ' ' + (xDer - 6) + ' ' + (cy - 4) + 'Z"/>' +
  '</g>';
}
function caraDukeVintage(cx, cy, dormido) {
  // Máscara/hocico crema-marfil estilo caricatura años 30 (curvas suaves rubber-hose)
  const hocico = '<path d="M' + (cx - 21) + ' ' + (cy + 4) + 'C' + (cx - 24) + ' ' + (cy - 14) + ' ' + (cx - 8) + ' ' + (cy - 19) + ' ' + cx + ' ' + (cy - 11) +
    'C' + (cx + 8) + ' ' + (cy - 19) + ' ' + (cx + 24) + ' ' + (cy - 14) + ' ' + (cx + 21) + ' ' + (cy + 4) +
    'C' + (cx + 22) + ' ' + (cy + 16) + ' ' + (cx + 12) + ' ' + (cy + 22) + ' ' + cx + ' ' + (cy + 22) +
    'C' + (cx - 12) + ' ' + (cy + 22) + ' ' + (cx - 22) + ' ' + (cy + 16) + ' ' + (cx - 21) + ' ' + (cy + 4) + 'Z" fill="#fbf4e2" stroke="' + DK_TINTA + '" stroke-width="2.2"/>';
  // Ojos PIE-CUT clásicos de Mickey Mouse 1928 / Cuphead (óvalos negros verticales con muesca triangular, CERO kawaii)
  const ojos = dormido
    ? '<path d="M' + (cx - 15) + ' ' + (cy - 3) + 'Q' + (cx - 9.5) + ' ' + (cy + 2) + ' ' + (cx - 4) + ' ' + (cy - 3) +
      'M' + (cx + 4) + ' ' + (cy - 3) + 'Q' + (cx + 9.5) + ' ' + (cy + 2) + ' ' + (cx + 15) + ' ' + (cy - 3) + '" fill="none" stroke="' + DK_TINTA + '" stroke-width="3" stroke-linecap="round"/>'
    : '<ellipse cx="' + (cx - 9) + '" cy="' + (cy - 5) + '" rx="4.4" ry="8.4" fill="' + DK_TINTA + '"/>' +
      '<polygon points="' + (cx - 9) + ',' + (cy - 5) + ' ' + (cx - 3.6) + ',' + (cy - 9) + ' ' + (cx - 3.6) + ',' + (cy - 2) + '" fill="#fbf4e2"/>' +
      '<ellipse cx="' + (cx + 9) + '" cy="' + (cy - 5) + '" rx="4.4" ry="8.4" fill="' + DK_TINTA + '"/>' +
      '<polygon points="' + (cx + 9) + ',' + (cy - 5) + ' ' + (cx + 14.4) + ',' + (cy - 9) + ' ' + (cx + 14.4) + ',' + (cy - 2) + '" fill="#fbf4e2"/>' +
      '<path d="M' + (cx - 15) + ' ' + (cy - 15.5) + 'Q' + (cx - 9) + ' ' + (cy - 18) + ' ' + (cx - 4) + ' ' + (cy - 14.5) +
        'M' + (cx + 4) + ' ' + (cy - 14.5) + 'Q' + (cx + 9) + ' ' + (cy - 18) + ' ' + (cx + 15) + ' ' + (cy - 15.5) + '" fill="none" stroke="' + DK_TINTA + '" stroke-width="2.2" stroke-linecap="round"/>';
  // Nariz negra ovalada vintage + sonrisa alegre años 30 con comisuras
  const nariz = '<ellipse cx="' + cx + '" cy="' + (cy + 5.5) + '" rx="7.6" ry="5" fill="' + DK_TINTA + '"/>' +
    '<ellipse cx="' + (cx - 2.4) + '" cy="' + (cy + 4.2) + '" rx="2.4" ry="1.2" fill="#fbf4e2" opacity=".7"/>';
  const boca = '<path d="M' + (cx - 12.5) + ' ' + (cy + 11.5) + 'Q' + cx + ' ' + (cy + 19.5) + ' ' + (cx + 12.5) + ' ' + (cy + 11.5) + '" fill="none" stroke="' + DK_TINTA + '" stroke-width="2.8" stroke-linecap="round"/>' +
    '<path d="M' + (cx - 14.5) + ' ' + (cy + 10) + 'Q' + (cx - 12) + ' ' + (cy + 11) + ' ' + (cx - 12.2) + ' ' + (cy + 13.5) +
      'M' + (cx + 14.5) + ' ' + (cy + 10) + 'Q' + (cx + 12) + ' ' + (cy + 11) + ' ' + (cx + 12.2) + ' ' + (cy + 13.5) + '" fill="none" stroke="' + DK_TINTA + '" stroke-width="2" stroke-linecap="round"/>';
  return hocico + ojos + nariz + boca;
}
function duke(dormido) {
  return '<svg class="pet-svg pet-duke" viewBox="0 0 140 124" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<ellipse cx="70" cy="116" rx="34" ry="5" fill="#000" opacity=".32"/>' +
    '<g class="pet-duke-body">' +
      // Colita curva rubber-hose con punta marfil
      '<g class="pet-duke-tail">' +
        '<path d="M93 95Q112 88 114 73Q106 72 102 82Q98 87 91 90Z" fill="#e6cfa4" ' + DK_S + '/>' +
      '</g>' +
      // Brazos tipo manguera (rubber-hose) + guantes blancos clásicos con 3 rayitas negras
      '<path d="M44 82Q26 84 26 95" fill="none" stroke="' + DK_TINTA + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M96 82Q114 84 114 95" fill="none" stroke="' + DK_TINTA + '" stroke-width="7" stroke-linecap="round"/>' +
      '<ellipse cx="26" cy="96" rx="9" ry="7" fill="#fbf4e2" ' + DK_S + '/>' +
      '<path d="M22 94v4M26 93v5M30 94v4" stroke="' + DK_TINTA + '" stroke-width="1.6" stroke-linecap="round"/>' +
      '<ellipse cx="114" cy="96" rx="9" ry="7" fill="#fbf4e2" ' + DK_S + '/>' +
      '<path d="M110 94v4M114 93v5M118 94v4" stroke="' + DK_TINTA + '" stroke-width="1.6" stroke-linecap="round"/>' +
      // Cuerpo pera clásico Cuphead en tonos crema vintage
      '<path d="M45 78C41 96 48 110 70 110C92 110 99 96 95 78C92 69 48 69 45 78Z" fill="#e6cfa4" ' + DK_S + '/>' +
      '<ellipse cx="70" cy="94" rx="16" ry="13" fill="#fbf4e2"/>' +
      // Zapatos caricatura años 30 grandes y redondeados
      '<ellipse cx="52" cy="110" rx="13" ry="6.5" fill="#d97706" ' + DK_S + '/>' +
      '<ellipse cx="88" cy="110" rx="13" ry="6.5" fill="#d97706" ' + DK_S + '/>' +
      '<path d="M46 108h8M84 108h8" stroke="#fde68a" stroke-width="2" stroke-linecap="round" opacity=".8"/>' +
      // Bandana azul vintage con puntitos amarillos
      '<path d="M45 73Q70 79 95 73L92 81L70 94L48 81Z" fill="#2352b8" stroke="' + DK_TINTA + '" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<circle cx="58" cy="79" r="1.5" fill="#fde047"/><circle cx="70" cy="85" r="1.5" fill="#fde047"/><circle cx="82" cy="79" r="1.5" fill="#fde047"/>' +
      // Cabeza redondeada vintage + orejas caídas
      '<ellipse cx="70" cy="50" rx="30" ry="25" fill="#e6cfa4" ' + DK_S + '/>' +
      orejasDukeVintage(70, 49, 28, 25) +
      caraDukeVintage(70, 52, dormido) +
    '</g>' +
    (dormido ? zzz(106, 16) : '') +
  '</svg>';
}
function dukeAsomado() {
  return '<svg class="pet-svg pet-duke" viewBox="0 0 120 76" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<g class="pet-duke-body">' +
      '<path d="M38 62Q60 66 82 62L78 71L60 74L42 71Z" fill="#2352b8" stroke="' + DK_TINTA + '" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<circle cx="51" cy="67" r="1.4" fill="#fde047"/><circle cx="60" cy="69.5" r="1.4" fill="#fde047"/><circle cx="69" cy="67" r="1.4" fill="#fde047"/>' +
      '<ellipse cx="60" cy="43" rx="28" ry="23" fill="#e6cfa4" ' + DK_S + '/>' +
      orejasDukeVintage(60, 42, 26, 20) +
      caraDukeVintage(60, 44, false) +
      // Guantes blancos clásicos asomados
      '<ellipse cx="24" cy="65" rx="10" ry="6.5" fill="#fbf4e2" ' + DK_S + '/>' +
      '<path d="M20 63v4M24 62v5M28 63v4" stroke="' + DK_TINTA + '" stroke-width="1.5" stroke-linecap="round"/>' +
      '<ellipse cx="96" cy="65" rx="10" ry="6.5" fill="#fbf4e2" ' + DK_S + '/>' +
      '<path d="M92 63v4M96 62v5M100 63v4" stroke="' + DK_TINTA + '" stroke-width="1.5" stroke-linecap="round"/>' +
    '</g>' +
  '</svg>';
}

// =========================================================================
// PAQUETES Y CATÁLOGO DE MASCOTAS (escalable para agregar más colecciones)
// =========================================================================
export const PAQUETES = [
  { id: "animales", nombre: "Animales" },
  { id: "especiales", nombre: "Especiales" }
];

const POSES_STD = { barra: "tumbado", titulo: "dormido", banner: "tumbado", palabra: "asomado", inicio: "dormido", modulo: "asomado" };

export const MASCOTAS = [
  {
    id: "perezoso", nombre: "Tumbadito", especie: "Perezoso", paquete: "animales", precio: 0,   // GRATIS: viene incluida (sin reclasificar por ahora)
    poses: { tumbado: tumbadito(false), dormido: tumbadito(true), asomado: tumbaditoAsomado() },
    usa: POSES_STD
  },
  {
    id: "ajolote", nombre: "Xolo", especie: "Ajolote", paquete: "animales", rareza: "epic", precio: 300,
    poses: { tumbado: xolo(false), dormido: xolo(true), asomado: xoloAsomado() },
    usa: POSES_STD
  },
  {
    id: "beagle", nombre: "Duke", especie: "Beagle", paquete: "animales", rareza: "epic", precio: 320,
    poses: { tumbado: duke(false), dormido: duke(true), asomado: dukeAsomado() },
    usa: POSES_STD
  },
  {
    id: "puercoarana", nombre: "Puercoaraña", especie: "Cerdito arácnido", paquete: "animales", rareza: "super-rare", precio: 220,
    poses: { tumbado: puercoarana(false), dormido: puercoarana(true), asomado: puercoaranaAsomado() },
    usa: POSES_STD
  },
  {
    id: "panda", nombre: "Po", especie: "Panda", paquete: "animales", rareza: "rare", precio: 140,
    poses: { tumbado: po(false), dormido: po(true), asomado: poAsomado() },
    usa: POSES_STD
  },
  {
    id: "pulpo", nombre: "Cthulhu", especie: "Pulpo", paquete: "animales", rareza: "rare", precio: 160,
    poses: { tumbado: cthulhu(false), dormido: cthulhu(true), asomado: cthulhuAsomado() },
    usa: POSES_STD
  },
  {
    id: "capibara", nombre: "Capi", especie: "Capibara", paquete: "animales", rareza: "poor", precio: 9999, // meme de colección
    poses: { tumbado: capi(false), dormido: capi(true), asomado: capiAsomado() },
    usa: POSES_STD
  }
];

// Mascotas especiales vinculadas a temas exclusivos (ej. Shai-Hulud en Dune)
export const MASCOTAS_ESPECIALES = TEMAS_TIENDA
  .filter(function (t) { return !!t.mascota; })
  .map(function (t) {
    return Object.assign({}, t.mascota, {
      paquete: "especiales",
      rareza: "especial",
      temaId: t.id,
      temaNombre: t.nombre,
      etiqueta: "Incluido con " + t.nombre,
      precioTema: t.precio
    });
  });

export function buscarMascota(id) {
  return MASCOTAS.find(function (m) { return m.id === id; });
}

// Lugares del inicio donde la mascota puede aparecer al azar
export const LUGARES = [
  { id: "barra", texto: "Sobre el XP" },
  { id: "titulo", texto: "Sobre el nombre" },
  { id: "banner", texto: "En el banner" },
  { id: "palabra", texto: "Sobre la palabra del día" },
  { id: "inicio", texto: "En el panel de Inicio" }
];

const TODOS_LUGARES = LUGARES.map(function (l) { return l.id; });

// Determina qué mascota se muestra:
//  1) {id:"ninguna"} -> ninguna.
//  2) {tipo:"tema", id, previo} -> mascota exclusiva del tema especial activo (si cambiaste de tema, vuelve a la previa).
//  3) {id} -> mascota elegida por el usuario del catálogo.
//  4) Sin elegir -> mascota del tema activo (si tiene) o Tumbadito.
export function mascotaDe(perfil) {
  const m = perfil && perfil.mascota;
  if (m && m.id === "ninguna") { return null; }

  const temaActual = document.documentElement.getAttribute("data-tema") || "negro";
  const temaObj = buscarTema(temaActual);

  if (m && m.tipo === "tema") {
    if (m.id === temaActual && temaObj && temaObj.mascota) {
      return { def: temaObj.mascota, lugares: TODOS_LUGARES, deTema: temaActual };
    }
    if (temaObj && temaObj.mascota) {
      return { def: temaObj.mascota, lugares: TODOS_LUGARES, deTema: temaActual };
    }
    if (m.previo && m.previo.id === "ninguna") { return null; }
    if (m.previo && buscarMascota(m.previo.id)) {
      return { def: buscarMascota(m.previo.id), lugares: TODOS_LUGARES };
    }
    return { def: MASCOTAS[0], lugares: TODOS_LUGARES };
  }
  if (m && buscarMascota(m.id)) {
    return { def: buscarMascota(m.id), lugares: TODOS_LUGARES };
  }
  if (temaObj && temaObj.mascota) {
    return { def: temaObj.mascota, lugares: TODOS_LUGARES, deTema: temaActual };
  }
  return { def: MASCOTAS[0], lugares: TODOS_LUGARES };
}

// ===== PONER LA MASCOTA EN EL INICIO =====
// Busca el elemento de cada lugar y le agrega la mascota (pointer-events: none por CSS = no estorba al tocar).
export function pintarMascotas(perfil) {
  document.querySelectorAll(".mascota").forEach(function (e) { e.remove(); });   // limpia las anteriores
  const m = mascotaDe(perfil);
  if (!m) { return; }
  // Solo UN lugar a la vez: cada vez que abres el inicio se escoge uno al azar.
  // Si el elegido no existe en esa pantalla, se prueba con los demás.
  const barajados = m.lugares.slice().sort(function () { return Math.random() - 0.5; });
  for (let k = 0; k < barajados.length; k++) {
    const lugar = barajados[k];
    let ancla = null, pose = m.def.usa[lugar] || "tumbado";
    if (lugar === "barra") { ancla = document.getElementById("barra-xp"); }
    else if (lugar === "titulo") { ancla = document.getElementById("titulo-app") || document.querySelector("main > h1"); }
    else if (lugar === "banner") { ancla = document.getElementById("banner"); }
    else if (lugar === "palabra") { ancla = document.getElementById("palabra-tarjeta"); }
    else if (lugar === "inicio") { ancla = document.getElementById("inicio-panel"); }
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
