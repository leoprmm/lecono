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
// 1) TUMBADITO — Perezoso chill estilo anime clásico (mirada entrecerrada cool, mechón spiky)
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
    : '<path d="M' + (cx - 20) + ' ' + (cy - 1) + 'L' + (cx - 8) + ' ' + (cy - 0.5) + 'L' + (cx - 9.5) + ' ' + (cy + 4.2) + 'L' + (cx - 19) + ' ' + (cy + 3.5) + 'Z" fill="#fffdf7" stroke="' + TINTA + '" stroke-width="1.8"/>' +
      '<path d="M' + (cx + 20) + ' ' + (cy - 1) + 'L' + (cx + 8) + ' ' + (cy - 0.5) + 'L' + (cx + 9.5) + ' ' + (cy + 4.2) + 'L' + (cx + 19) + ' ' + (cy + 3.5) + 'Z" fill="#fffdf7" stroke="' + TINTA + '" stroke-width="1.8"/>' +
      '<rect x="' + (cx - 16) + '" y="' + (cy - 0.2) + '" width="4.2" height="4.1" fill="#d97706"/>' +
      '<rect x="' + (cx + 11.8) + '" y="' + (cy - 0.2) + '" width="4.2" height="4.1" fill="#d97706"/>' +
      '<rect x="' + (cx - 14.8) + '" y="' + (cy + 0.8) + '" width="2" height="2.2" fill="' + TINTA + '"/>' +
      '<rect x="' + (cx + 12.8) + '" y="' + (cy + 0.8) + '" width="2" height="2.2" fill="' + TINTA + '"/>' +
      '<path d="M' + (cx - 21) + ' ' + (cy - 1.5) + 'L' + (cx - 7.5) + ' ' + (cy - 0.8) + 'M' + (cx + 7.5) + ' ' + (cy - 0.8) + 'L' + (cx + 21) + ' ' + (cy - 1.5) + '" stroke="' + TINTA + '" stroke-width="2.9" stroke-linecap="round"/>';
  const boca = '<path d="M' + (cx - 4) + ' ' + (cy + 6.5) + 'L' + cx + ' ' + (cy + 4.8) + 'L' + (cx + 4) + ' ' + (cy + 6.5) + 'L' + cx + ' ' + (cy + 9.2) + 'Z" fill="#321d16"/>' +
    '<path d="M' + (cx - 5) + ' ' + (cy + 13) + 'L' + (cx + 2) + ' ' + (cy + 13.5) + 'L' + (cx + 8) + ' ' + (cy + 10.5) + '" fill="none" ' + SD + '/>';
  return mascara + parches + ojos + boca;
}
function tumbadito(dormido) {
  return svgNormal(
    sombra(70, 115, 35) +
    // Cuerpo con postura relajada y cel-shading en 2 tonos
    '<path d="M40 77L37 101L48 111H92L103 101L100 77L88 68H52Z" fill="#a8734f" ' + S + '/>' +
    '<path d="M84 70L98 78L101 100L91 109H78L86 96Z" fill="#7d4f33"/>' +
    '<path d="M54 81H86L83 106H57Z" fill="#e6d0b4" ' + SF + '/>' +
    // Patas con garras firmes
    '<path d="M40 105L46 101H61L59 112H42Z" fill="#7d4f33" ' + S + '/>' +
    '<path d="M100 105L94 101H79L81 112H98Z" fill="#7d4f33" ' + S + '/>' +
    // Brazos cruzados/descansando con garras afiladas
    '<path d="M41 79L30 88L37 97L53 95L55 86Z" fill="#8f5d3e" ' + S + '/>' +
    '<path d="M99 79L110 88L103 97L87 95L85 86Z" fill="#8f5d3e" ' + S + '/>' +
    '<path d="M49 91l3 5M53 89l2 5M91 91l-3 5M87 89l-2 5" stroke="#fff6e8" stroke-width="2.2" stroke-linecap="round"/>' +
    // Cabeza angulosa + mechón spiky estilo Dragon Ball
    '<path d="M38 52L43 32L56 24L63 14L69 22L78 15L80 25L97 33L102 52L95 72L70 79L45 72Z" fill="#a8734f" ' + S + '/>' +
    // Cel-shading derecho + brillo izquierdo
    '<path d="M86 30L96 35L100 52L93 70L76 76L88 63L91 45Z" fill="#7d4f33"/>' +
    '<path d="M44 38L52 28L62 25L50 37Z" fill="#d4a37d" opacity=".65"/>' +
    caraTumbadito(70, 53, dormido) +
    (dormido ? zzz(105, 16) : "")
  );
}
function tumbaditoAsomado() {
  return svgAsomado(
    '<path d="M31 44L36 27L48 20L54 11L60 18L68 12L70 21L84 28L89 44L83 62L60 68L37 62Z" fill="#a8734f" ' + S + '/>' +
    '<path d="M75 26L83 30L87 44L81 60L67 65L77 54L79 39Z" fill="#7d4f33"/>' +
    caraTumbadito(60, 45, false) +
    '<path d="M16 64L22 59H36L35 70H18Z" fill="#7d4f33" ' + S + '/>' +
    '<path d="M104 64L98 59H84L85 70H102Z" fill="#7d4f33" ' + S + '/>' +
    '<path d="M21 67v5M26 67v5M31 67v5M89 67v5M94 67v5M99 67v5" stroke="#fff6e8" stroke-width="2.1" stroke-linecap="round"/>'
  );
}

// =========================================================================
// 2) XOLO — Ajolote anime con branquias afiladas cel-shaded y mirada confiada
// =========================================================================
function branquiasXolo(cx, cy) {
  return '<g ' + S + '>' +
    // Izquierda (3 aletas dinámicas tipo Toriyama)
    '<path d="M' + (cx - 26) + ' ' + (cy - 10) + 'L' + (cx - 46) + ' ' + (cy - 22) + 'L' + (cx - 42) + ' ' + (cy - 8) + 'L' + (cx - 29) + ' ' + (cy - 3) + 'Z" fill="#e63973"/>' +
    '<path d="M' + (cx - 28) + ' ' + (cy - 2) + 'L' + (cx - 50) + ' ' + (cy - 4) + 'L' + (cx - 44) + ' ' + (cy + 7) + 'L' + (cx - 29) + ' ' + (cy + 5) + 'Z" fill="#ff4d88"/>' +
    '<path d="M' + (cx - 26) + ' ' + (cy + 7) + 'L' + (cx - 44) + ' ' + (cy + 14) + 'L' + (cx - 35) + ' ' + (cy + 21) + 'L' + (cx - 22) + ' ' + (cy + 13) + 'Z" fill="#c7285e"/>' +
    // Derecha
    '<path d="M' + (cx + 26) + ' ' + (cy - 10) + 'L' + (cx + 46) + ' ' + (cy - 22) + 'L' + (cx + 42) + ' ' + (cy - 8) + 'L' + (cx + 29) + ' ' + (cy - 3) + 'Z" fill="#e63973"/>' +
    '<path d="M' + (cx + 28) + ' ' + (cy - 2) + 'L' + (cx + 50) + ' ' + (cy - 4) + 'L' + (cx + 44) + ' ' + (cy + 7) + 'L' + (cx + 29) + ' ' + (cy + 5) + 'Z" fill="#ff4d88"/>' +
    '<path d="M' + (cx + 26) + ' ' + (cy + 7) + 'L' + (cx + 44) + ' ' + (cy + 14) + 'L' + (cx + 35) + ' ' + (cy + 21) + 'L' + (cx + 22) + ' ' + (cy + 13) + 'Z" fill="#c7285e"/>' +
    '</g>';
}
function caraXolo(cx, cy, dormido) {
  // Ojos rasgados confiados estilo Dragon Ball (trapezoide blanco + iris afilado, cero brillo kawaii)
  const ojos = dormido
    ? ojosDormidos(cx - 14, cx + 14, cy, TINTA)
    : '<path d="M' + (cx - 22) + ' ' + (cy - 5) + 'L' + (cx - 8) + ' ' + (cy - 1.5) + 'L' + (cx - 10) + ' ' + (cy + 4.5) + 'L' + (cx - 20) + ' ' + (cy + 3) + 'Z" fill="#fff" stroke="' + TINTA + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M' + (cx + 22) + ' ' + (cy - 5) + 'L' + (cx + 8) + ' ' + (cy - 1.5) + 'L' + (cx + 10) + ' ' + (cy + 4.5) + 'L' + (cx + 20) + ' ' + (cy + 3) + 'Z" fill="#fff" stroke="' + TINTA + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M' + (cx - 16.5) + ' ' + (cy - 2.5) + 'H' + (cx - 12.2) + 'V' + (cy + 3.2) + 'H' + (cx - 16.5) + 'Z" fill="' + TINTA + '"/>' +
      '<path d="M' + (cx + 12.2) + ' ' + (cy - 2.5) + 'H' + (cx + 16.5) + 'V' + (cy + 3.2) + 'H' + (cx + 12.2) + 'Z" fill="' + TINTA + '"/>' +
      '<path d="M' + (cx - 23.5) + ' ' + (cy - 6.2) + 'L' + (cx - 7.5) + ' ' + (cy - 1.8) + 'M' + (cx + 23.5) + ' ' + (cy - 6.2) + 'L' + (cx + 7.5) + ' ' + (cy - 1.8) + '" stroke="' + TINTA + '" stroke-width="3" stroke-linecap="round"/>';
  // Sonrisa pícara angular con colmillo limpio
  const boca = '<path d="M' + (cx - 11) + ' ' + (cy + 10) + 'L' + (cx + 1) + ' ' + (cy + 12.2) + 'L' + (cx + 12) + ' ' + (cy + 7.2) + '" fill="none" ' + SD + '/>' +
    '<path d="M' + (cx + 4.5) + ' ' + (cy + 10.6) + 'L' + (cx + 7.5) + ' ' + (cy + 15) + 'L' + (cx + 9.5) + ' ' + (cy + 8.6) + 'Z" fill="#fff" stroke="' + TINTA + '" stroke-width="1.6" stroke-linejoin="round"/>';
  return ojos + boca;
}
function xolo(dormido) {
  return svgNormal(
    sombra(70, 115, 34) +
    // Cola estilizada con aleta dorsal
    '<path d="M89 92L116 80L124 91L112 106L87 107Z" fill="#ff5d97" ' + S + '/>' +
    '<path d="M92 98L114 91L111 104L89 105Z" fill="#d93b75"/>' +
    // Cuerpo con cel-shading
    '<path d="M43 77L40 100L51 111H89L100 100L97 77L86 68H54Z" fill="#f79ec4" ' + S + '/>' +
    '<path d="M84 71L96 78L98 99L88 109H78L86 96Z" fill="#de73a0"/>' +
    '<path d="M55 82H85L82 107H58Z" fill="#ffd6e8"/>' +
    '<path d="M44 106L50 102H62L60 112H45Z" fill="#e879a8" ' + S + '/>' +
    '<path d="M96 106L90 102H78L80 112H95Z" fill="#e879a8" ' + S + '/>' +
    '<path d="M43 82L33 90L39 97L49 92Z" fill="#f79ec4" ' + S + '/>' +
    '<path d="M97 82L107 90L101 97L91 92Z" fill="#de73a0" ' + S + '/>' +
    branquiasXolo(70, 52) +
    // Cabeza anime con línea de mandíbula definida
    '<path d="M38 51L44 31L70 25L96 31L102 51L93 72L70 79L47 72Z" fill="#f79ec4" ' + S + '/>' +
    '<path d="M86 31L95 33L100 51L92 70L76 76L88 62L90 45Z" fill="#de73a0"/>' +
    '<path d="M46 37L58 30L68 29L52 38Z" fill="#ffd6e8" opacity=".8"/>' +
    caraXolo(70, 54, dormido) +
    (dormido ? zzz(105, 16) : "")
  );
}
function xoloAsomado() {
  return svgAsomado(
    branquiasXolo(60, 44) +
    '<path d="M31 44L36 26L60 21L84 26L89 44L82 62L60 68L38 62Z" fill="#f79ec4" ' + S + '/>' +
    '<path d="M74 26L82 28L87 44L80 60L67 65L77 53L79 39Z" fill="#de73a0"/>' +
    caraXolo(60, 46, false) +
    '<path d="M18 65L24 60H37L36 70H20Z" fill="#e879a8" ' + S + '/>' +
    '<path d="M102 65L96 60H83L84 70H100Z" fill="#e879a8" ' + S + '/>'
  );
}

// =========================================================================
// 3) PUERCOARAÑA — Cerdito héroe estilo anime (lentes angulares afilados + cel-shading rojo)
// =========================================================================
function caraPuercoarana(cx, cy, dormido) {
  const antifaz = '<path d="M' + (cx - 31) + ' ' + (cy - 5) + 'L' + (cx - 24) + ' ' + (cy - 17) + 'L' + cx + ' ' + (cy - 11) +
    'L' + (cx + 24) + ' ' + (cy - 17) + 'L' + (cx + 31) + ' ' + (cy - 5) + 'L' + (cx + 25) + ' ' + (cy + 7) +
    'L' + cx + ' ' + (cy + 3) + 'L' + (cx - 25) + ' ' + (cy + 7) + 'Z" fill="#dc2638" ' + S + '/>' +
    '<path d="M' + (cx + 12) + ' ' + (cy - 13) + 'L' + (cx + 24) + ' ' + (cy - 16) + 'L' + (cx + 30) + ' ' + (cy - 5) + 'L' + (cx + 24) + ' ' + (cy + 6) + 'L' + (cx + 14) + ' ' + (cy + 4) + 'Z" fill="#a61726"/>';
  const red = '<path d="M' + cx + ' ' + (cy - 11) + 'V' + (cy + 3) +
    'M' + cx + ' ' + (cy - 4) + 'L' + (cx - 27) + ' ' + (cy - 9) +
    'M' + cx + ' ' + (cy - 4) + 'L' + (cx + 27) + ' ' + (cy - 9) + '" stroke="' + TINTA + '" stroke-width="1.5" opacity=".5"/>';
  // Lentes blancos angulares súper afilados (estilo anime acción, cero círculos)
  const lentes = dormido
    ? ojosDormidos(cx - 15, cx + 15, cy - 2, "#fff")
    : '<path d="M' + (cx - 24) + ' ' + (cy - 9) + 'L' + (cx - 7.5) + ' ' + (cy - 3) + 'L' + (cx - 9.5) + ' ' + (cy + 3) + 'L' + (cx - 21) + ' ' + (cy + 1) + 'Z" fill="#ffffff" stroke="' + TINTA + '" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M' + (cx + 24) + ' ' + (cy - 9) + 'L' + (cx + 7.5) + ' ' + (cy - 3) + 'L' + (cx + 9.5) + ' ' + (cy + 3) + 'L' + (cx + 21) + ' ' + (cy + 1) + 'Z" fill="#ffffff" stroke="' + TINTA + '" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M' + (cx - 21) + ' ' + (cy - 6.5) + 'L' + (cx - 11) + ' ' + (cy - 2.8) + 'M' + (cx + 21) + ' ' + (cy - 6.5) + 'L' + (cx + 11) + ' ' + (cy - 2.8) + '" stroke="#cbd5e1" stroke-width="1.3"/>';
  const trompa = '<path d="M' + (cx - 12) + ' ' + (cy + 9) + 'L' + (cx - 8) + ' ' + (cy + 4.5) + 'H' + (cx + 8) + 'L' + (cx + 12) + ' ' + (cy + 9) + 'L' + (cx + 9) + ' ' + (cy + 17) + 'H' + (cx - 9) + 'Z" fill="#f47299" stroke="' + TINTA + '" stroke-width="2.8" stroke-linejoin="round"/>' +
    '<path d="M' + (cx - 5) + ' ' + (cy + 8.5) + 'V' + (cy + 13.5) + 'M' + (cx + 5) + ' ' + (cy + 8.5) + 'V' + (cy + 13.5) + '" stroke="' + TINTA + '" stroke-width="2.8" stroke-linecap="round"/>';
  return antifaz + red + lentes + trompa;
}
function orejasCerdo(cx, cy) {
  return '<path d="M' + (cx - 26) + ' ' + (cy - 15) + 'L' + (cx - 33) + ' ' + (cy - 34) + 'L' + (cx - 11) + ' ' + (cy - 24) + 'Z" fill="#f59ab4" ' + S + '/>' +
    '<path d="M' + (cx + 26) + ' ' + (cy - 15) + 'L' + (cx + 33) + ' ' + (cy - 34) + 'L' + (cx + 11) + ' ' + (cy - 24) + 'Z" fill="#d97694" ' + S + '/>';
}
function puercoarana(dormido) {
  return svgNormal(
    sombra(70, 115, 34) +
    '<path d="M98 96C109 94 114 83 106 83C99 83 102 92 110 90" fill="none" stroke="' + TINTA + '" stroke-width="7.2" stroke-linecap="round"/>' +
    '<path d="M98 96C109 94 114 83 106 83C99 83 102 92 110 90" fill="none" stroke="#f59ab4" stroke-width="3.2" stroke-linecap="round"/>' +
    '<path d="M40 77L37 100L48 111H92L103 100L100 77L88 68H52Z" fill="#1d4ed8" ' + S + '/>' +
    '<path d="M51 74H89L84 103H56Z" fill="#dc2638" stroke="' + TINTA + '" stroke-width="2.8" stroke-linejoin="round"/>' +
    '<path d="M74 75H88L84 102H74Z" fill="#a61726"/>' +
    '<circle cx="70" cy="89" r="3" fill="' + TINTA + '"/><path d="M62 86l5 2.5M62 92l5-2.5M78 86l-5 2.5M78 92l-5-2.5" stroke="' + TINTA + '" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M42 106L48 102H61L59 112H43Z" fill="#dc2638" ' + S + '/>' +
    '<path d="M98 106L92 102H79L81 112H97Z" fill="#a61726" ' + S + '/>' +
    '<path d="M41 80L31 89L37 97L48 92Z" fill="#dc2638" ' + S + '/>' +
    '<path d="M99 80L109 89L103 97L92 92Z" fill="#a61726" ' + S + '/>' +
    orejasCerdo(70, 52) +
    '<path d="M38 51L44 30L70 24L96 30L102 51L93 73L70 79L47 73Z" fill="#f59ab4" ' + S + '/>' +
    '<path d="M86 30L95 32L100 51L92 71L76 76L88 63Z" fill="#d97694"/>' +
    caraPuercoarana(70, 54, dormido) +
    (dormido ? zzz(105, 16) : "")
  );
}
function puercoaranaAsomado() {
  return svgAsomado(
    orejasCerdo(60, 44) +
    '<path d="M31 44L36 25L60 20L84 25L89 44L82 62L60 68L38 62Z" fill="#f59ab4" ' + S + '/>' +
    '<path d="M74 26L82 28L87 44L80 60L67 65L77 53Z" fill="#d97694"/>' +
    caraPuercoarana(60, 45, false) +
    '<path d="M17 65L23 60H36L35 70H19Z" fill="#dc2638" ' + S + '/>' +
    '<path d="M103 65L97 60H84L85 70H101Z" fill="#a61726" ' + S + '/>'
  );
}

// =========================================================================
// 4) PO — Panda guerrero estilo Dragon Ball (ceño decidido, cinta marcial, cel-shading)
// =========================================================================
function caraPo(cx, cy, dormido) {
  const parches = '<path d="M' + (cx - 24) + ' ' + (cy - 4) + 'L' + (cx - 7) + ' ' + (cy - 1) + 'L' + (cx - 9) + ' ' + (cy + 8) + 'L' + (cx - 22) + ' ' + (cy + 6) + 'Z" fill="#262330"/>' +
    '<path d="M' + (cx + 24) + ' ' + (cy - 4) + 'L' + (cx + 7) + ' ' + (cy - 1) + 'L' + (cx + 9) + ' ' + (cy + 8) + 'L' + (cx + 22) + ' ' + (cy + 6) + 'Z" fill="#262330"/>';
  // Ojos shonen tipo Goku/Piccolo: mirada decidida verde jade, cero chispas kawaii
  const ojos = dormido
    ? ojosDormidos(cx - 14.5, cx + 14.5, cy + 1, "#f5f2eb")
    : '<path d="M' + (cx - 21) + ' ' + (cy - 3.2) + 'L' + (cx - 8.5) + ' ' + (cy + 0.5) + 'L' + (cx - 10) + ' ' + (cy + 5.2) + 'L' + (cx - 20) + ' ' + (cy + 3.8) + 'Z" fill="#ffffff" stroke="' + TINTA + '" stroke-width="1.6"/>' +
      '<path d="M' + (cx + 21) + ' ' + (cy - 3.2) + 'L' + (cx + 8.5) + ' ' + (cy + 0.5) + 'L' + (cx + 10) + ' ' + (cy + 5.2) + 'L' + (cx + 20) + ' ' + (cy + 3.8) + 'Z" fill="#ffffff" stroke="' + TINTA + '" stroke-width="1.6"/>' +
      '<rect x="' + (cx - 16) + '" y="' + (cy - 0.3) + '" width="4.4" height="4.6" fill="#22c55e"/>' +
      '<rect x="' + (cx + 11.6) + '" y="' + (cy - 0.3) + '" width="4.4" height="4.6" fill="#22c55e"/>' +
      '<rect x="' + (cx - 14.8) + '" y="' + (cy + 1) + '" width="2.1" height="2.4" fill="' + TINTA + '"/>' +
      '<rect x="' + (cx + 12.7) + '" y="' + (cy + 1) + '" width="2.1" height="2.4" fill="' + TINTA + '"/>' +
      '<path d="M' + (cx - 22.5) + ' ' + (cy - 4.2) + 'L' + (cx - 7.5) + ' ' + (cy + 0.4) + 'M' + (cx + 22.5) + ' ' + (cy - 4.2) + 'L' + (cx + 7.5) + ' ' + (cy + 0.4) + '" stroke="#f5f2eb" stroke-width="2.2" stroke-linecap="round"/>';
  const boca = '<path d="M' + (cx - 4.5) + ' ' + (cy + 7.2) + 'L' + cx + ' ' + (cy + 5.2) + 'L' + (cx + 4.5) + ' ' + (cy + 7.2) + 'L' + cx + ' ' + (cy + 10) + 'Z" fill="' + TINTA + '"/>' +
    '<path d="M' + (cx - 7) + ' ' + (cy + 13.5) + 'L' + (cx + 1) + ' ' + (cy + 14.2) + 'L' + (cx + 8) + ' ' + (cy + 11.2) + '" fill="none" ' + SD + '/>';
  return parches + ojos + boca;
}
function po(dormido) {
  return svgNormal(
    sombra(70, 115, 36) +
    // Cuerpo marcial con sombra cel-shading y cinta naranja/roja tipo Dragon Ball
    '<path d="M38 76L35 101L46 112H94L105 101L102 76L88 67H52Z" fill="#f5f2eb" ' + S + '/>' +
    '<path d="M84 70L100 77L103 100L93 110H78L87 96Z" fill="#d6d0c4"/>' +
    '<path d="M40 76L52 68H88L100 76L98 86L70 82L42 86Z" fill="#262330" ' + S + '/>' +
    // Cinturón marcial estilo Toriyama
    '<path d="M40 94H100V101H40Z" fill="#e85d22" stroke="' + TINTA + '" stroke-width="2.4" stroke-linejoin="round"/>' +
    '<path d="M72 95L80 107L74 109L67 99Z" fill="#c94612" stroke="' + TINTA + '" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M39 107L46 102H61L59 113H41Z" fill="#262330" ' + S + '/>' +
    '<path d="M101 107L94 102H79L81 113H99Z" fill="#262330" ' + S + '/>' +
    '<path d="M40 80L29 88L35 97L48 92Z" fill="#262330" ' + S + '/>' +
    '<path d="M100 80L111 88L105 97L92 92Z" fill="#262330" ' + S + '/>' +
    // Orejas firmes + cabeza angulosa
    '<path d="M36 33L42 20L53 26L46 38Z" fill="#262330" ' + S + '/>' +
    '<path d="M104 33L98 20L87 26L94 38Z" fill="#262330" ' + S + '/>' +
    '<path d="M37 51L43 30L70 24L97 30L103 51L94 73L70 79L46 73Z" fill="#f5f2eb" ' + S + '/>' +
    '<path d="M86 30L96 32L101 51L93 71L77 76L88 63L91 45Z" fill="#d6d0c4"/>' +
    caraPo(70, 53, dormido) +
    (dormido ? zzz(106, 16) : "")
  );
}
function poAsomado() {
  return svgAsomado(
    '<path d="M29 27L35 16L45 21L38 32Z" fill="#262330" ' + S + '/>' +
    '<path d="M91 27L85 16L75 21L82 32Z" fill="#262330" ' + S + '/>' +
    '<path d="M30 44L35 25L60 20L85 25L90 44L82 62L60 68L38 62Z" fill="#f5f2eb" ' + S + '/>' +
    '<path d="M74 25L83 27L88 44L80 60L67 65L77 53Z" fill="#d6d0c4"/>' +
    caraPo(60, 45, false) +
    '<path d="M16 65L22 60H36L35 70H18Z" fill="#262330" ' + S + '/>' +
    '<path d="M104 65L98 60H84L85 70H102Z" fill="#262330" ' + S + '/>'
  );
}

// =========================================================================
// 5) CTHULHU — Pulpo abisal con ojos rojos estilo Shenron (ref. IMG_2628)
// =========================================================================
function caraCthulhu(cx, cy, dormido) {
  // Ojos rasgados rojo carmesí con ceño marcado estilo Shenron (cero brillo kawaii)
  const ojos = dormido
    ? ojosDormidos(cx - 14, cx + 14, cy, TINTA)
    : '<path d="M' + (cx - 24) + ' ' + (cy - 5) + 'L' + (cx - 7) + ' ' + (cy + 0.2) + 'L' + (cx - 10) + ' ' + (cy + 5) + 'L' + (cx - 21) + ' ' + (cy + 2.5) + 'Z" fill="#e11d36" stroke="' + TINTA + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M' + (cx + 24) + ' ' + (cy - 5) + 'L' + (cx + 7) + ' ' + (cy + 0.2) + 'L' + (cx + 10) + ' ' + (cy + 5) + 'L' + (cx + 21) + ' ' + (cy + 2.5) + 'Z" fill="#e11d36" stroke="' + TINTA + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      // Pupila vertical fina de dragón/entidad antigua
      '<path d="M' + (cx - 15) + ' ' + (cy - 1.5) + 'V' + (cy + 3.4) + 'M' + (cx + 15) + ' ' + (cy - 1.5) + 'V' + (cy + 3.4) + '" stroke="' + TINTA + '" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M' + (cx - 25.5) + ' ' + (cy - 6.5) + 'L' + (cx - 6.5) + ' ' + (cy - 0.5) + 'M' + (cx + 25.5) + ' ' + (cy - 6.5) + 'L' + (cx + 6.5) + ' ' + (cy - 0.5) + '" stroke="' + TINTA + '" stroke-width="3.2" stroke-linecap="round"/>';
  // Barba de tentáculos con trazos anime afilados
  const barba = '<g fill="#268f78" stroke="' + TINTA + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M' + (cx - 12) + ' ' + (cy + 9) + 'L' + (cx - 15) + ' ' + (cy + 19) + 'L' + (cx - 9) + ' ' + (cy + 23) + 'L' + (cx - 5) + ' ' + (cy + 10) + 'Z"/>' +
    '<path d="M' + (cx - 4.5) + ' ' + (cy + 9) + 'L' + cx + ' ' + (cy + 25) + 'L' + (cx + 4.5) + ' ' + (cy + 9) + 'Z"/>' +
    '<path d="M' + (cx + 5) + ' ' + (cy + 10) + 'L' + (cx + 9) + ' ' + (cy + 23) + 'L' + (cx + 15) + ' ' + (cy + 19) + 'L' + (cx + 12) + ' ' + (cy + 9) + 'Z"/>' +
    '</g>';
  return ojos + barba;
}
function cthulhu(dormido) {
  return svgNormal(
    sombra(70, 115, 40) +
    // Alas membranosas angulares estilo anime oscuro
    '<path d="M40 66L16 52L20 71L14 81L29 84L40 78Z" fill="#1e705f" ' + S + '/>' +
    '<path d="M100 66L124 52L120 71L126 81L111 84L100 78Z" fill="#155749" ' + S + '/>' +
    // Tentáculos inferiores dinámicos con sombra cel-shaded
    '<g ' + S + '>' +
      '<path d="M44 82L25 91L23 104L37 109L50 96Z" fill="#3bb59a"/>' +
      '<path d="M96 82L115 91L117 104L103 109L90 96Z" fill="#268f78"/>' +
      '<path d="M52 88L42 106L52 114L62 101V91Z" fill="#3bb59a"/>' +
      '<path d="M88 88L98 106L88 114L78 101V91Z" fill="#268f78"/>' +
      '<path d="M62 91L61 108L70 114L79 108L78 91Z" fill="#3bb59a"/>' +
    '</g>' +
    // Cúpula craneal estructurada con 2 tonos cel-shading y líneas de cresta
    '<path d="M36 62L42 32L57 20H83L98 32L104 62L93 84L70 91L47 84Z" fill="#3bb59a" ' + S + '/>' +
    '<path d="M80 22L96 33L102 61L91 82L74 88L87 72L90 46Z" fill="#268f78"/>' +
    '<path d="M45 37L57 25H69L54 36Z" fill="#86e5cf" opacity=".7"/>' +
    '<path d="M62 29V42M78 29V42" ' + SF + ' opacity=".5"/>' +
    caraCthulhu(70, 59, dormido) +
    (dormido ? zzz(106, 16) : "")
  );
}
function cthulhuAsomado() {
  return svgAsomado(
    '<path d="M29 53L34 25L48 16H72L86 25L91 53L80 68L60 72L40 68Z" fill="#3bb59a" ' + S + '/>' +
    '<path d="M70 18L84 26L89 52L79 66L65 70L76 56L78 38Z" fill="#268f78"/>' +
    caraCthulhu(60, 44, false) +
    '<path d="M27 57L15 62L18 71L32 70L35 61Z" fill="#3bb59a" ' + S + '/>' +
    '<path d="M93 57L105 62L102 71L88 70L85 61Z" fill="#268f78" ' + S + '/>'
  );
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
// 7) DUKE — Beagle estilo anime Toriyama (pelaje crema/blanco, orejas caídas y bandana azul)
// =========================================================================
function orejasDuke(cx, cy, ancho, largo) {
  const xIzq = cx - ancho;
  const xDer = cx + ancho;
  return '<g fill="#b9834e" ' + S + '>' +
    '<path d="M' + (xIzq + 5) + ' ' + (cy - 13) + 'L' + (xIzq - 9) + ' ' + (cy - 6) +
      'L' + (xIzq - 13) + ' ' + (cy + largo) + 'L' + (xIzq - 4) + ' ' + (cy + largo + 6) +
      'L' + (xIzq + 5) + ' ' + (cy + largo - 2) + 'L' + (xIzq + 7) + ' ' + (cy + 2) + 'Z"/>' +
    '<path d="M' + (xDer - 5) + ' ' + (cy - 13) + 'L' + (xDer + 9) + ' ' + (cy - 6) +
      'L' + (xDer + 13) + ' ' + (cy + largo) + 'L' + (xDer + 4) + ' ' + (cy + largo + 6) +
      'L' + (xDer - 5) + ' ' + (cy + largo - 2) + 'L' + (xDer - 7) + ' ' + (cy + 2) + 'Z"/>' +
    '</g>' +
    // Plano duro de sombra cel-shading en ambas orejas
    '<path d="M' + (xIzq - 6) + ' ' + (cy - 2) + 'L' + (xIzq - 10) + ' ' + (cy + largo - 1) + 'L' + (xIzq - 3) + ' ' + (cy + largo + 3) + 'L' + (xIzq + 1) + ' ' + (cy + 1) + 'Z" fill="#8f5d32"/>' +
    '<path d="M' + (xDer + 6) + ' ' + (cy - 2) + 'L' + (xDer + 10) + ' ' + (cy + largo - 1) + 'L' + (xDer + 3) + ' ' + (cy + largo + 3) + 'L' + (xDer - 1) + ' ' + (cy + 1) + 'Z" fill="#8f5d32"/>';
}
function caraDuke(cx, cy, dormido) {
  // Hocico blanco estructurado de beagle (puente nasal + carrillos definidos)
  const hocico = '<path d="M' + (cx - 5) + ' ' + (cy - 11) + 'H' + (cx + 5) + 'L' + (cx + 8) + ' ' + (cy - 1) +
    'L' + (cx + 17) + ' ' + (cy + 3) + 'L' + (cx + 15) + ' ' + (cy + 16) + 'L' + cx + ' ' + (cy + 21) +
    'L' + (cx - 15) + ' ' + (cy + 16) + 'L' + (cx - 17) + ' ' + (cy + 3) + 'L' + (cx - 8) + ' ' + (cy - 1) + 'Z" fill="#faf5ec" ' + SF + '/>' +
    '<path d="M' + (cx + 5) + ' ' + (cy + 2) + 'L' + (cx + 16) + ' ' + (cy + 4) + 'L' + (cx + 14) + ' ' + (cy + 15) + 'L' + cx + ' ' + (cy + 20) + 'L' + (cx + 7) + ' ' + (cy + 14) + 'Z" fill="#dfd3c0"/>';
  // Ojos anime tranquilos y amigables con actitud (trapezoide limpio + párpado firme, CERO ojos kawaii)
  const ojos = dormido
    ? ojosDormidos(cx - 14, cx + 14, cy - 2, TINTA)
    : '<path d="M' + (cx - 21) + ' ' + (cy - 5) + 'L' + (cx - 8.5) + ' ' + (cy - 3.2) + 'L' + (cx - 10) + ' ' + (cy + 2.2) + 'L' + (cx - 19.5) + ' ' + (cy + 1.4) + 'Z" fill="#ffffff" stroke="' + TINTA + '" stroke-width="1.9" stroke-linejoin="round"/>' +
      '<path d="M' + (cx + 21) + ' ' + (cy - 5) + 'L' + (cx + 8.5) + ' ' + (cy - 3.2) + 'L' + (cx + 10) + ' ' + (cy + 2.2) + 'L' + (cx + 19.5) + ' ' + (cy + 1.4) + 'Z" fill="#ffffff" stroke="' + TINTA + '" stroke-width="1.9" stroke-linejoin="round"/>' +
      '<rect x="' + (cx - 16.5) + '" y="' + (cy - 3.4) + '" width="4.5" height="4.8" fill="#3a2318"/>' +
      '<rect x="' + (cx + 12) + '" y="' + (cy - 3.4) + '" width="4.5" height="4.8" fill="#3a2318"/>' +
      '<rect x="' + (cx - 15.2) + '" y="' + (cy - 2) + '" width="2" height="2.3" fill="' + TINTA + '"/>' +
      '<rect x="' + (cx + 13.2) + '" y="' + (cy - 2) + '" width="2" height="2.3" fill="' + TINTA + '"/>' +
      '<path d="M' + (cx - 22.5) + ' ' + (cy - 5.6) + 'L' + (cx - 8) + ' ' + (cy - 3.5) + 'M' + (cx + 22.5) + ' ' + (cy - 5.6) + 'L' + (cx + 8) + ' ' + (cy - 3.5) + '" stroke="' + TINTA + '" stroke-width="3.2" stroke-linecap="round"/>';
  // Nariz negra angulosa + brillo gráfico
  const nariz = '<path d="M' + (cx - 7.5) + ' ' + (cy + 4) + 'L' + cx + ' ' + (cy + 2) + 'L' + (cx + 7.5) + ' ' + (cy + 4) +
    'L' + (cx + 5) + ' ' + (cy + 9.5) + 'L' + cx + ' ' + (cy + 11.5) + 'L' + (cx - 5) + ' ' + (cy + 9.5) + 'Z" fill="' + TINTA + '"/>' +
    '<path d="M' + (cx - 4) + ' ' + (cy + 4.6) + 'H' + (cx - 0.5) + '" stroke="#6b647a" stroke-width="1.7" stroke-linecap="round"/>';
  const boca = '<path d="M' + cx + ' ' + (cy + 11.2) + 'v3.2M' + (cx - 7) + ' ' + (cy + 15) + 'L' + (cx + 1) + ' ' + (cy + 15.5) + 'L' + (cx + 8) + ' ' + (cy + 13) + '" fill="none" ' + SD + '/>';
  return hocico + ojos + nariz + boca;
}
function duke(dormido) {
  return svgNormal(
    sombra(70, 115, 35) +
    // Colita erguida estilo anime con punta blanca
    '<path d="M94 96L113 85L114 72L104 75L96 86Z" fill="#e6cfa9" ' + S + '/>' +
    '<path d="M104 83L112 79L112 74L105 76Z" fill="#faf5ec"/>' +
    // Cuerpo en crema/beige con cel-shading 2 tonos
    '<path d="M40 78L37 100L48 111H92L103 100L100 78L88 68H52Z" fill="#e6cfa9" ' + S + '/>' +
    '<path d="M84 71L98 79L101 99L91 109H78L86 96Z" fill="#c7a272"/>' +
    '<path d="M54 84H86L83 107H57Z" fill="#faf5ec"/>' +
    '<path d="M40 106L46 102H61L59 112H42Z" fill="#faf5ec" ' + S + '/>' +
    '<path d="M100 106L94 102H79L81 112H98Z" fill="#faf5ec" ' + S + '/>' +
    '<path d="M47 106v5M53 106v5M87 106v5M93 106v5" stroke="' + TINTA + '" stroke-width="1.9" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M41 81L31 89L36 97L48 92Z" fill="#e6cfa9" ' + S + '/>' +
    '<path d="M99 81L109 89L104 97L92 92Z" fill="#c7a272" ' + S + '/>' +
    // Pañuelo/bandana azul con nudo, cel-shading y puntitos amarillos
    '<path d="M45 75L34 81L40 87L49 81Z" fill="#173885" stroke="' + TINTA + '" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<path d="M45 72L70 78L95 72L92 81L70 95L48 81Z" fill="#2352b8" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M70 78L93 73L91 80L70 93Z" fill="#173885"/>' +
    '<path d="M50 80L70 92L90 80" fill="none" stroke="#eab308" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="57" cy="79" r="1.4" fill="#fde047"/><circle cx="64.5" cy="83.5" r="1.4" fill="#fde047"/>' +
    '<circle cx="70" cy="87.5" r="1.4" fill="#fde047"/><circle cx="75.5" cy="83.5" r="1.4" fill="#fde047"/>' +
    '<circle cx="83" cy="79" r="1.4" fill="#fde047"/>' +
    // Cabeza estructurada estilo Toriyama + orejas caídas
    '<path d="M39 50L45 30L70 24L95 30L101 50L92 71L70 77L48 71Z" fill="#e6cfa9" ' + S + '/>' +
    '<path d="M84 29L94 31L99 50L91 69L76 74L87 61L89 44Z" fill="#c7a272"/>' +
    '<path d="M47 35L59 28L70 27L53 36Z" fill="#faf2e4" opacity=".8"/>' +
    orejasDuke(70, 50, 29, 25) +
    caraDuke(70, 52, dormido) +
    (dormido ? zzz(106, 16) : "")
  );
}
function dukeAsomado() {
  return svgAsomado(
    '<path d="M38 62L60 66L82 62L78 71L60 74L42 71Z" fill="#2352b8" stroke="' + TINTA + '" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<path d="M44 69L60 72.5L76 69" fill="none" stroke="#eab308" stroke-width="1.6" stroke-linecap="round"/>' +
    '<circle cx="51" cy="67" r="1.3" fill="#fde047"/><circle cx="60" cy="69" r="1.3" fill="#fde047"/><circle cx="69" cy="67" r="1.3" fill="#fde047"/>' +
    '<path d="M32 42L37 24L60 19L83 24L88 42L80 61L60 66L40 61Z" fill="#e6cfa9" ' + S + '/>' +
    '<path d="M73 24L82 26L86 42L79 59L66 64L76 52Z" fill="#c7a272"/>' +
    orejasDuke(60, 42, 27, 20) +
    caraDuke(60, 43, false) +
    '<path d="M17 65L23 60H36L35 70H19Z" fill="#faf5ec" ' + S + '/>' +
    '<path d="M103 65L97 60H84L85 70H101Z" fill="#faf5ec" ' + S + '/>'
  );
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
    id: "perezoso", nombre: "Tumbadito", especie: "Perezoso", paquete: "animales", precio: 0,   // GRATIS: viene incluida
    poses: { tumbado: tumbadito(false), dormido: tumbadito(true), asomado: tumbaditoAsomado() },
    usa: POSES_STD
  },
  {
    id: "ajolote", nombre: "Xolo", especie: "Ajolote", paquete: "animales", precio: 120,
    poses: { tumbado: xolo(false), dormido: xolo(true), asomado: xoloAsomado() },
    usa: POSES_STD
  },
  {
    id: "beagle", nombre: "Duke", especie: "Beagle", paquete: "animales", precio: 140,
    poses: { tumbado: duke(false), dormido: duke(true), asomado: dukeAsomado() },
    usa: POSES_STD
  },
  {
    id: "puercoarana", nombre: "Puercoaraña", especie: "Cerdito arácnido", paquete: "animales", precio: 160,
    poses: { tumbado: puercoarana(false), dormido: puercoarana(true), asomado: puercoaranaAsomado() },
    usa: POSES_STD
  },
  {
    id: "panda", nombre: "Po", especie: "Panda", paquete: "animales", precio: 180,
    poses: { tumbado: po(false), dormido: po(true), asomado: poAsomado() },
    usa: POSES_STD
  },
  {
    id: "pulpo", nombre: "Cthulhu", especie: "Pulpo", paquete: "animales", precio: 220,
    poses: { tumbado: cthulhu(false), dormido: cthulhu(true), asomado: cthulhuAsomado() },
    usa: POSES_STD
  },
  {
    id: "capibara", nombre: "Capi", especie: "Capibara", paquete: "animales", precio: 260,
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
