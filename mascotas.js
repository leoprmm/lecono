// ===== mascotas.js: catálogo de MASCOTAS (dibujos originales en SVG) y cómo se colocan en el inicio =====
// Punto medio retro-moderno tipo Tamagotchi: cuerpos compactos y amigables con contorno oscuro definido,
// pero con mirada y expresión con personalidad/actitud (sin picos agresivos ni demasiado infantiles).
// Cada mascota tiene poses ("tumbado", "dormido", "asomado") y pertenece a un PAQUETE (ej. "animales").
// También soporta mascotas exclusivas integradas en temas especiales (ej. Shai-Hulud en Dune).
import { TEMAS_TIENDA, buscarTema } from "./temas.js";

// ---- Trazo y detalles compartidos (mismo grosor y proporciones en toda la colección) ----
const TINTA = "#181620";
const S = 'stroke="' + TINTA + '" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"';
const SD = 'stroke="' + TINTA + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';

// Envoltura SVG común: normal (140×124) y asomado sobre un cuadro (120×76)
function svgNormal(c) {
  return '<svg viewBox="0 0 140 124" aria-hidden="true">' + c + '</svg>';
}
function svgAsomado(c) {
  return '<svg viewBox="0 0 120 76" aria-hidden="true">' + c + '</svg>';
}

function sombra(cx, cy, rx) {
  return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="5.5" fill="#000" opacity=".26"/>';
}
// Manchas de luz retro-Tamagotchi en la parte alta de la cabeza (como el pulpito de referencia)
function manchitas(cx, cy, color) {
  return '<circle cx="' + (cx - 12) + '" cy="' + (cy - 16) + '" r="4.5" fill="' + color + '" opacity=".55"/>' +
    '<circle cx="' + (cx - 2) + '" cy="' + (cy - 20) + '" r="2.8" fill="' + color + '" opacity=".45"/>' +
    '<circle cx="' + (cx + 12) + '" cy="' + (cy - 15) + '" r="3.2" fill="' + color + '" opacity=".4"/>';
}
// Ojos cerrados relajados (estilo Tamagotchi descansando) + zZ limpias
function ojosDormidos(x1, x2, y, col) {
  const c = col || TINTA;
  return '<path d="M' + (x1 - 5) + ' ' + y + 'Q' + x1 + ' ' + (y + 4.5) + ' ' + (x1 + 5) + ' ' + y +
    'M' + (x2 - 5) + ' ' + y + 'Q' + x2 + ' ' + (y + 4.5) + ' ' + (x2 + 5) + ' ' + y +
    '" fill="none" stroke="' + c + '" stroke-width="2.8" stroke-linecap="round"/>';
}
function zzz(x, y) {
  return '<path d="M' + x + ' ' + (y + 10) + 'h8l-8 8.5h8M' + (x + 11) + ' ' + y + 'h6l-6 6.5h6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>';
}

// =========================================================================
// 1) TUMBADITO — Perezoso compacto y relajado con mirada cool
// =========================================================================
function caraTumbadito(cx, cy, dormido) {
  const mascara = '<path d="M' + (cx - 25) + ' ' + (cy + 1) + 'C' + (cx - 25) + ' ' + (cy - 12) + ' ' + (cx - 12) + ' ' + (cy - 15) + ' ' + cx + ' ' + (cy - 10) +
    'C' + (cx + 12) + ' ' + (cy - 15) + ' ' + (cx + 25) + ' ' + (cy - 12) + ' ' + (cx + 25) + ' ' + (cy + 1) +
    'C' + (cx + 25) + ' ' + (cy + 14) + ' ' + (cx + 14) + ' ' + (cy + 21) + ' ' + cx + ' ' + (cy + 21) +
    'C' + (cx - 14) + ' ' + (cy + 21) + ' ' + (cx - 25) + ' ' + (cy + 14) + ' ' + (cx - 25) + ' ' + (cy + 1) + 'Z" fill="#f5e8d4"/>';
  const parches = '<ellipse cx="' + (cx - 14) + '" cy="' + (cy + 1) + '" rx="9.5" ry="6.2" transform="rotate(-10 ' + (cx - 14) + ' ' + (cy + 1) + ')" fill="#4d3227"/>' +
    '<ellipse cx="' + (cx + 14) + '" cy="' + (cy + 1) + '" rx="9.5" ry="6.2" transform="rotate(10 ' + (cx + 14) + ' ' + (cy + 1) + ')" fill="#4d3227"/>';
  // Ojos medio cerrados relajados (actitud cool, sin ser agresivos)
  const ojos = dormido
    ? ojosDormidos(cx - 14, cx + 14, cy + 1, "#f5e8d4")
    : '<path d="M' + (cx - 19) + ' ' + (cy - 0.5) + 'H' + (cx - 9) + 'M' + (cx + 9) + ' ' + (cy - 0.5) + 'H' + (cx + 19) + '" stroke="#f5e8d4" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="' + (cx - 14) + '" cy="' + (cy + 2.2) + '" r="2.6" fill="#ffb703"/><circle cx="' + (cx + 14) + '" cy="' + (cy + 2.2) + '" r="2.6" fill="#ffb703"/>' +
      '<circle cx="' + (cx - 14) + '" cy="' + (cy + 2.2) + '" r="1.2" fill="' + TINTA + '"/><circle cx="' + (cx + 14) + '" cy="' + (cy + 2.2) + '" r="1.2" fill="' + TINTA + '"/>';
  const boca = '<ellipse cx="' + cx + '" cy="' + (cy + 6.5) + '" rx="4" ry="2.7" fill="#3a231c"/>' +
    '<path d="M' + (cx - 5) + ' ' + (cy + 12.5) + 'Q' + (cx + 1) + ' ' + (cy + 14.5) + ' ' + (cx + 7) + ' ' + (cy + 10.5) + '" fill="none" ' + SD + '/>';
  return mascara + parches + ojos + boca;
}
function tumbadito(dormido) {
  return svgNormal(
    sombra(70, 114, 34) +
    '<path d="M41 78C38 98 48 111 70 111C92 111 102 98 99 78C95 66 45 66 41 78Z" fill="#ad7c5b" ' + S + '/>' +
    '<ellipse cx="70" cy="96" rx="17" ry="11.5" fill="#e8d4bc"/>' +
    '<ellipse cx="51" cy="108" rx="10.5" ry="6.5" fill="#82563d" ' + S + '/>' +
    '<ellipse cx="89" cy="108" rx="10.5" ry="6.5" fill="#82563d" ' + S + '/>' +
    '<path d="M43 79C33 83 34 95 46 96C52 96 55 91 52 84" fill="#926348" ' + S + '/>' +
    '<path d="M97 79C107 83 106 95 94 96C88 96 85 91 88 84" fill="#926348" ' + S + '/>' +
    '<path d="M46 92l2 4M50 91l1 4M94 92l-2 4M90 91l-1 4" stroke="#fff4e6" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M62 25Q67 16 72 24Q77 18 79 26" fill="#ad7c5b" ' + S + '/>' +
    '<ellipse cx="70" cy="53" rx="33" ry="28" fill="#ad7c5b" ' + S + '/>' +
    manchitas(70, 50, "#cfa282") +
    caraTumbadito(70, 54, dormido) +
    (dormido ? zzz(105, 18) : "")
  );
}
function tumbaditoAsomado() {
  return svgAsomado(
    '<path d="M53 20Q58 12 62 19Q66 14 68 21" fill="#ad7c5b" ' + S + '/>' +
    '<ellipse cx="60" cy="45" rx="31" ry="25" fill="#ad7c5b" ' + S + '/>' +
    manchitas(60, 42, "#cfa282") +
    caraTumbadito(60, 46, false) +
    '<ellipse cx="26" cy="65" rx="10.5" ry="6.5" fill="#82563d" ' + S + '/>' +
    '<ellipse cx="94" cy="65" rx="10.5" ry="6.5" fill="#82563d" ' + S + '/>' +
    '<path d="M21 67v4.5M26 67v4.5M31 67v4.5M89 67v4.5M94 67v4.5M99 67v4.5" stroke="#fff4e6" stroke-width="2.2" stroke-linecap="round"/>'
  );
}

// =========================================================================
// 2) XOLO — Ajolote retro-moderno con branquias redondeadas y sonrisa pícara
// =========================================================================
function branquiasXolo(cx, cy) {
  return '<g fill="#ff4f8e" ' + S + '>' +
    '<path d="M' + (cx - 28) + ' ' + (cy - 10) + 'C' + (cx - 42) + ' ' + (cy - 20) + ' ' + (cx - 48) + ' ' + (cy - 11) + ' ' + (cx - 35) + ' ' + (cy - 4) + 'Z"/>' +
    '<path d="M' + (cx - 30) + ' ' + (cy - 2) + 'C' + (cx - 48) + ' ' + (cy - 4) + ' ' + (cx - 48) + ' ' + (cy + 6) + ' ' + (cx - 31) + ' ' + (cy + 5) + 'Z"/>' +
    '<path d="M' + (cx - 28) + ' ' + (cy + 8) + 'C' + (cx - 44) + ' ' + (cy + 12) + ' ' + (cx - 40) + ' ' + (cy + 20) + ' ' + (cx - 25) + ' ' + (cy + 13) + 'Z"/>' +
    '<path d="M' + (cx + 28) + ' ' + (cy - 10) + 'C' + (cx + 42) + ' ' + (cy - 20) + ' ' + (cx + 48) + ' ' + (cy - 11) + ' ' + (cx + 35) + ' ' + (cy - 4) + 'Z"/>' +
    '<path d="M' + (cx + 30) + ' ' + (cy - 2) + 'C' + (cx + 48) + ' ' + (cy - 4) + ' ' + (cx + 48) + ' ' + (cy + 6) + ' ' + (cx + 31) + ' ' + (cy + 5) + 'Z"/>' +
    '<path d="M' + (cx + 28) + ' ' + (cy + 8) + 'C' + (cx + 44) + ' ' + (cy + 12) + ' ' + (cx + 40) + ' ' + (cy + 20) + ' ' + (cx + 25) + ' ' + (cy + 13) + 'Z"/>' +
    '</g>';
}
function caraXolo(cx, cy, dormido) {
  // Mirada confiada con ceja inclinada suave y sonrisita con mini colmillo
  const ojos = dormido
    ? ojosDormidos(cx - 15, cx + 15, cy, TINTA)
    : '<path d="M' + (cx - 20) + ' ' + (cy - 4.5) + 'L' + (cx - 10) + ' ' + (cy - 2) + 'M' + (cx + 20) + ' ' + (cy - 4.5) + 'L' + (cx + 10) + ' ' + (cy - 2) + '" ' + SD + '/>' +
      '<ellipse cx="' + (cx - 15) + '" cy="' + (cy + 1) + '" rx="3.8" ry="3.4" fill="' + TINTA + '"/><circle cx="' + (cx - 16.2) + '" cy="' + (cy - 0.2) + '" r="1.3" fill="#fff"/>' +
      '<ellipse cx="' + (cx + 15) + '" cy="' + (cy + 1) + '" rx="3.8" ry="3.4" fill="' + TINTA + '"/><circle cx="' + (cx + 13.8) + '" cy="' + (cy - 0.2) + '" r="1.3" fill="#fff"/>';
  const boca = '<path d="M' + (cx - 10) + ' ' + (cy + 8.5) + 'Q' + cx + ' ' + (cy + 13) + ' ' + (cx + 11) + ' ' + (cy + 7) + '" fill="none" ' + SD + '/>' +
    '<path d="M' + (cx + 4.5) + ' ' + (cy + 9.5) + 'L' + (cx + 7.5) + ' ' + (cy + 13.2) + 'L' + (cx + 9) + ' ' + (cy + 8.2) + 'Z" fill="#fff" stroke="' + TINTA + '" stroke-width="1.5" stroke-linejoin="round"/>';
  return ojos + boca;
}
function xolo(dormido) {
  return svgNormal(
    sombra(70, 114, 33) +
    '<path d="M90 92C110 84 121 92 116 102C111 110 96 109 86 106Z" fill="#ff73ad" ' + S + '/>' +
    '<path d="M44 78C41 98 49 111 70 111C91 111 99 98 96 78C92 66 48 66 44 78Z" fill="#ffa8ce" ' + S + '/>' +
    '<ellipse cx="70" cy="96" rx="16.5" ry="11.5" fill="#ffd9ea"/>' +
    '<ellipse cx="53" cy="109" rx="9.5" ry="6" fill="#ff8ec0" ' + S + '/>' +
    '<ellipse cx="87" cy="109" rx="9.5" ry="6" fill="#ff8ec0" ' + S + '/>' +
    '<ellipse cx="42" cy="88" rx="8" ry="5.5" transform="rotate(22 42 88)" fill="#ffa8ce" ' + S + '/>' +
    '<ellipse cx="98" cy="88" rx="8" ry="5.5" transform="rotate(-22 98 88)" fill="#ffa8ce" ' + S + '/>' +
    branquiasXolo(70, 53) +
    '<ellipse cx="70" cy="54" rx="33" ry="27" fill="#ffa8ce" ' + S + '/>' +
    manchitas(70, 51, "#ffd9ea") +
    caraXolo(70, 55, dormido) +
    (dormido ? zzz(105, 18) : "")
  );
}
function xoloAsomado() {
  return svgAsomado(
    branquiasXolo(60, 44) +
    '<ellipse cx="60" cy="45" rx="30" ry="24.5" fill="#ffa8ce" ' + S + '/>' +
    manchitas(60, 42, "#ffd9ea") +
    caraXolo(60, 46, false) +
    '<ellipse cx="28" cy="66" rx="9.5" ry="6" fill="#ff8ec0" ' + S + '/>' +
    '<ellipse cx="92" cy="66" rx="9.5" ry="6" fill="#ff8ec0" ' + S + '/>'
  );
}

// =========================================================================
// 3) PUERCOARAÑA — Cerdito compacto con antifaz arácnido y lentes con actitud
// =========================================================================
function caraPuercoarana(cx, cy, dormido) {
  const antifaz = '<path d="M' + (cx - 30) + ' ' + (cy - 4) +
    'C' + (cx - 27) + ' ' + (cy - 16) + ' ' + (cx - 10) + ' ' + (cy - 14) + ' ' + cx + ' ' + (cy - 9) +
    'C' + (cx + 10) + ' ' + (cy - 14) + ' ' + (cx + 27) + ' ' + (cy - 16) + ' ' + (cx + 30) + ' ' + (cy - 4) +
    'C' + (cx + 29) + ' ' + (cy + 7) + ' ' + (cx + 13) + ' ' + (cy + 9) + ' ' + cx + ' ' + (cy + 3.5) +
    'C' + (cx - 13) + ' ' + (cy + 9) + ' ' + (cx - 29) + ' ' + (cy + 7) + ' ' + (cx - 30) + ' ' + (cy - 4) + 'Z" fill="#e03140" ' + S + '/>';
  const red = '<path d="M' + cx + ' ' + (cy - 9) + 'V' + (cy + 3.5) +
    'M' + cx + ' ' + (cy - 3) + 'L' + (cx - 26) + ' ' + (cy - 8) +
    'M' + cx + ' ' + (cy - 3) + 'L' + (cx + 26) + ' ' + (cy - 8) + '" stroke="' + TINTA + '" stroke-width="1.5" opacity=".45"/>';
  // Lentes blancos entrecerrados (cool y limpios)
  const lentes = dormido
    ? ojosDormidos(cx - 15, cx + 15, cy - 2, "#fff")
    : '<path d="M' + (cx - 22) + ' ' + (cy - 6.5) + 'C' + (cx - 15) + ' ' + (cy - 7.5) + ' ' + (cx - 9) + ' ' + (cy - 3.5) + ' ' + (cx - 8) + ' ' + (cy + 1.5) +
      'C' + (cx - 14) + ' ' + (cy + 3.5) + ' ' + (cx - 21) + ' ' + (cy + 1.5) + ' ' + (cx - 22) + ' ' + (cy - 6.5) + 'Z" fill="#fff" stroke="' + TINTA + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M' + (cx + 22) + ' ' + (cy - 6.5) + 'C' + (cx + 15) + ' ' + (cy - 7.5) + ' ' + (cx + 9) + ' ' + (cy - 3.5) + ' ' + (cx + 8) + ' ' + (cy + 1.5) +
      'C' + (cx + 14) + ' ' + (cy + 3.5) + ' ' + (cx + 21) + ' ' + (cy + 1.5) + ' ' + (cx + 22) + ' ' + (cy - 6.5) + 'Z" fill="#fff" stroke="' + TINTA + '" stroke-width="2.5" stroke-linejoin="round"/>';
  const trompa = '<ellipse cx="' + cx + '" cy="' + (cy + 11.5) + '" rx="11.5" ry="7.8" fill="#f5789f" stroke="' + TINTA + '" stroke-width="3"/>' +
    '<ellipse cx="' + (cx - 4) + '" cy="' + (cy + 11.5) + '" rx="1.9" ry="2.7" fill="' + TINTA + '"/>' +
    '<ellipse cx="' + (cx + 4) + '" cy="' + (cy + 11.5) + '" rx="1.9" ry="2.7" fill="' + TINTA + '"/>';
  return antifaz + red + lentes + trompa;
}
function orejasCerdo(cx, cy) {
  return '<path d="M' + (cx - 26) + ' ' + (cy - 17) + 'C' + (cx - 33) + ' ' + (cy - 32) + ' ' + (cx - 17) + ' ' + (cy - 32) + ' ' + (cx - 12) + ' ' + (cy - 22) + 'Z" fill="#f7a1ba" ' + S + '/>' +
    '<path d="M' + (cx + 26) + ' ' + (cy - 17) + 'C' + (cx + 33) + ' ' + (cy - 32) + ' ' + (cx + 17) + ' ' + (cy - 32) + ' ' + (cx + 12) + ' ' + (cy - 22) + 'Z" fill="#f7a1ba" ' + S + '/>';
}
function puercoarana(dormido) {
  return svgNormal(
    sombra(70, 114, 34) +
    '<path d="M98 96C109 94 113 83 105 84C99 85 102 92 109 91" fill="none" stroke="' + TINTA + '" stroke-width="7.5" stroke-linecap="round"/>' +
    '<path d="M98 96C109 94 113 83 105 84C99 85 102 92 109 91" fill="none" stroke="#f7a1ba" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M41 78C38 99 48 111 70 111C92 111 102 99 99 78C95 66 45 66 41 78Z" fill="#f7a1ba" ' + S + '/>' +
    '<path d="M51 77C51 94 59 102 70 102C81 102 89 94 89 77Z" fill="#e03140" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<circle cx="70" cy="90" r="3.2" fill="' + TINTA + '"/><path d="M63 87l4 2M63 93l4-2M77 87l-4 2M77 93l-4-2" stroke="' + TINTA + '" stroke-width="2" stroke-linecap="round"/>' +
    '<ellipse cx="52" cy="109" rx="10" ry="6.2" fill="#e03140" ' + S + '/>' +
    '<ellipse cx="88" cy="109" rx="10" ry="6.2" fill="#e03140" ' + S + '/>' +
    '<ellipse cx="41" cy="88" rx="8.5" ry="5.8" transform="rotate(24 41 88)" fill="#e03140" ' + S + '/>' +
    '<ellipse cx="99" cy="88" rx="8.5" ry="5.8" transform="rotate(-24 99 88)" fill="#e03140" ' + S + '/>' +
    orejasCerdo(70, 52) +
    '<ellipse cx="70" cy="53" rx="33" ry="28" fill="#f7a1ba" ' + S + '/>' +
    manchitas(70, 49, "#ffd0de") +
    caraPuercoarana(70, 54, dormido) +
    (dormido ? zzz(105, 18) : "")
  );
}
function puercoaranaAsomado() {
  return svgAsomado(
    orejasCerdo(60, 44) +
    '<ellipse cx="60" cy="45" rx="31" ry="25" fill="#f7a1ba" ' + S + '/>' +
    manchitas(60, 41, "#ffd0de") +
    caraPuercoarana(60, 45, false) +
    '<ellipse cx="27" cy="66" rx="10" ry="6.2" fill="#e03140" ' + S + '/>' +
    '<ellipse cx="93" cy="66" rx="10" ry="6.2" fill="#e03140" ' + S + '/>'
  );
}

// =========================================================================
// 4) PO — Panda compacto estilo Tamagotchi con mirada decidida
// =========================================================================
function caraPo(cx, cy, dormido) {
  const parches = '<ellipse cx="' + (cx - 14.5) + '" cy="' + (cy + 1) + '" rx="9.5" ry="7" transform="rotate(-14 ' + (cx - 14.5) + ' ' + (cy + 1) + ')" fill="#353140"/>' +
    '<ellipse cx="' + (cx + 14.5) + '" cy="' + (cy + 1) + '" rx="9.5" ry="7" transform="rotate(14 ' + (cx + 14.5) + ' ' + (cy + 1) + ')" fill="#353140"/>';
  // Ojos verde jade con ceño suave pero decidido
  const ojos = dormido
    ? ojosDormidos(cx - 14.5, cx + 14.5, cy + 1, "#f7f4ef")
    : '<path d="M' + (cx - 20) + ' ' + (cy - 2.5) + 'L' + (cx - 9) + ' ' + (cy + 0.2) + 'M' + (cx + 20) + ' ' + (cy - 2.5) + 'L' + (cx + 9) + ' ' + (cy + 0.2) + '" stroke="#f7f4ef" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="' + (cx - 14) + '" cy="' + (cy + 2.2) + '" r="2.8" fill="#4ee38b"/><circle cx="' + (cx + 14) + '" cy="' + (cy + 2.2) + '" r="2.8" fill="#4ee38b"/>' +
      '<circle cx="' + (cx - 14) + '" cy="' + (cy + 2.2) + '" r="1.2" fill="' + TINTA + '"/><circle cx="' + (cx + 14) + '" cy="' + (cy + 2.2) + '" r="1.2" fill="' + TINTA + '"/>';
  const boca = '<ellipse cx="' + cx + '" cy="' + (cy + 6.5) + '" rx="3.8" ry="2.6" fill="' + TINTA + '"/>' +
    '<path d="M' + (cx - 6) + ' ' + (cy + 12.5) + 'Q' + cx + ' ' + (cy + 14.5) + ' ' + (cx + 7) + ' ' + (cy + 10.5) + '" fill="none" ' + SD + '/>';
  return parches + ojos + boca;
}
function po(dormido) {
  return svgNormal(
    sombra(70, 114, 36) +
    '<path d="M38 77C35 99 45 112 70 112C95 112 105 99 102 77C98 65 42 65 38 77Z" fill="#f7f4ef" ' + S + '/>' +
    '<path d="M40 76C48 70 92 70 100 76L98 86C86 82 54 82 42 86Z" fill="#353140" ' + S + '/>' +
    '<ellipse cx="50" cy="108" rx="11" ry="6.8" fill="#353140" ' + S + '/>' +
    '<ellipse cx="90" cy="108" rx="11" ry="6.8" fill="#353140" ' + S + '/>' +
    '<ellipse cx="41" cy="88" rx="9.5" ry="6.5" transform="rotate(26 41 88)" fill="#353140" ' + S + '/>' +
    '<ellipse cx="99" cy="88" rx="9.5" ry="6.5" transform="rotate(-26 99 88)" fill="#353140" ' + S + '/>' +
    '<circle cx="43" cy="31" r="10.5" fill="#353140" ' + S + '/>' +
    '<circle cx="97" cy="31" r="10.5" fill="#353140" ' + S + '/>' +
    '<ellipse cx="70" cy="53" rx="34" ry="28" fill="#f7f4ef" ' + S + '/>' +
    manchitas(70, 50, "#dcd8d0") +
    caraPo(70, 54, dormido) +
    (dormido ? zzz(106, 17) : "")
  );
}
function poAsomado() {
  return svgAsomado(
    '<circle cx="35" cy="24" r="9.5" fill="#353140" ' + S + '/>' +
    '<circle cx="85" cy="24" r="9.5" fill="#353140" ' + S + '/>' +
    '<ellipse cx="60" cy="45" rx="31.5" ry="25" fill="#f7f4ef" ' + S + '/>' +
    manchitas(60, 42, "#dcd8d0") +
    caraPo(60, 46, false) +
    '<ellipse cx="26" cy="65" rx="10.5" ry="6.5" fill="#353140" ' + S + '/>' +
    '<ellipse cx="94" cy="65" rx="10.5" ry="6.5" fill="#353140" ' + S + '/>'
  );
}

// =========================================================================
// 5) CTHULHU — Pulpo estilo Tamagotchi (ref. imagen 1) con vibra abisal cool
// =========================================================================
function caraCthulhu(cx, cy, dormido) {
  // Ojos carmesí medio cerrados con personalidad (dormido = arcos clásicos de la ref. 1)
  const ojos = dormido
    ? ojosDormidos(cx - 14, cx + 14, cy, TINTA)
    : '<path d="M' + (cx - 20) + ' ' + (cy - 3.5) + 'L' + (cx - 8) + ' ' + (cy - 0.5) + 'M' + (cx + 20) + ' ' + (cy - 3.5) + 'L' + (cx + 8) + ' ' + (cy - 0.5) + '" ' + SD + '/>' +
      '<ellipse cx="' + (cx - 14) + '" cy="' + (cy + 1.5) + '" rx="4.2" ry="3.2" fill="#ff4757" stroke="' + TINTA + '" stroke-width="1.8"/>' +
      '<ellipse cx="' + (cx + 14) + '" cy="' + (cy + 1.5) + '" rx="4.2" ry="3.2" fill="#ff4757" stroke="' + TINTA + '" stroke-width="1.8"/>' +
      '<circle cx="' + (cx - 14) + '" cy="' + (cy + 1.5) + '" r="1.4" fill="#fff"/><circle cx="' + (cx + 14) + '" cy="' + (cy + 1.5) + '" r="1.4" fill="#fff"/>';
  // Barba compacta de tentaculitos curvos (guiño claro a Cthulhu sin volverse afilado)
  const barba = '<g fill="#2da88e" stroke="' + TINTA + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M' + (cx - 11) + ' ' + (cy + 9) + 'Q' + (cx - 13) + ' ' + (cy + 18) + ' ' + (cx - 9) + ' ' + (cy + 21) + 'Q' + (cx - 5) + ' ' + (cy + 17) + ' ' + (cx - 5) + ' ' + (cy + 9) + '"/>' +
    '<path d="M' + (cx - 4) + ' ' + (cy + 9) + 'Q' + cx + ' ' + (cy + 22) + ' ' + (cx + 4) + ' ' + (cy + 9) + '"/>' +
    '<path d="M' + (cx + 5) + ' ' + (cy + 9) + 'Q' + (cx + 5) + ' ' + (cy + 17) + ' ' + (cx + 9) + ' ' + (cy + 21) + 'Q' + (cx + 13) + ' ' + (cy + 18) + ' ' + (cx + 11) + ' ' + (cy + 9) + '"/>' +
    '</g>';
  return ojos + barba;
}
function cthulhu(dormido) {
  return svgNormal(
    sombra(70, 114, 40) +
    // Alitas compactas redondeadas a los lados
    '<path d="M40 66C24 58 18 68 24 78C20 82 28 88 40 82Z" fill="#238874" ' + S + '/>' +
    '<path d="M100 66C116 58 122 68 116 78C120 82 112 88 100 82Z" fill="#238874" ' + S + '/>' +
    // Tentáculos rizados hacia afuera (silueta fiel a la referencia 1)
    '<g fill="#4cc7aa" ' + S + '>' +
    '<path d="M44 82C30 88 22 97 27 105C32 111 45 106 50 96"/>' +
    '<path d="M96 82C110 88 118 97 113 105C108 111 95 106 90 96"/>' +
    '<path d="M52 88C44 98 42 112 52 113C59 113 62 103 62 94"/>' +
    '<path d="M88 88C96 98 98 112 88 113C81 113 78 103 78 94"/>' +
    '<path d="M62 91C60 103 63 113 70 113C77 113 80 103 78 91"/>' +
    '</g>' +
    // Cabeza redonda tipo cúpula con manchas claras en la coronilla
    '<path d="M36 65C34 34 50 22 70 22C90 22 106 34 104 65C104 82 91 92 70 92C49 92 36 82 36 65Z" fill="#4cc7aa" ' + S + '/>' +
    manchitas(70, 52, "#9bf0db") +
    caraCthulhu(70, 62, dormido) +
    (dormido ? zzz(105, 18) : "")
  );
}
function cthulhuAsomado() {
  return svgAsomado(
    '<path d="M29 55C27 27 42 17 60 17C78 17 93 27 91 55C91 66 79 71 60 71C41 71 29 66 29 55Z" fill="#4cc7aa" ' + S + '/>' +
    manchitas(60, 44, "#9bf0db") +
    caraCthulhu(60, 45, false) +
    '<path d="M26 57C17 60 18 71 28 70C34 69 36 64 34 60" fill="#4cc7aa" ' + S + '/>' +
    '<path d="M94 57C103 60 102 71 92 70C86 69 84 64 86 60" fill="#4cc7aa" ' + S + '/>'
  );
}

// =========================================================================
// 6) CAPI — Capibara compacto y chill con mirada imperturbable (sin accesorios)
// =========================================================================
function caraCapi(cx, cy, dormido) {
  const hocico = '<ellipse cx="' + cx + '" cy="' + (cy + 10) + '" rx="17" ry="11" fill="#9a6842"/>';
  // Párpados rectos con mirada zen/boss (suave pero con toda la actitud)
  const ojos = dormido
    ? ojosDormidos(cx - 15, cx + 15, cy - 1, TINTA)
    : '<path d="M' + (cx - 21) + ' ' + (cy - 2.5) + 'H' + (cx - 9) + 'M' + (cx + 9) + ' ' + (cy - 2.5) + 'H' + (cx + 21) + '" stroke="' + TINTA + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<ellipse cx="' + (cx - 15) + '" cy="' + (cy + 0.5) + '" rx="3.2" ry="2.2" fill="' + TINTA + '"/><circle cx="' + (cx - 16) + '" cy="' + cy + '" r="1" fill="#fff"/>' +
      '<ellipse cx="' + (cx + 15) + '" cy="' + (cy + 0.5) + '" rx="3.2" ry="2.2" fill="' + TINTA + '"/><circle cx="' + (cx + 14) + '" cy="' + cy + '" r="1" fill="#fff"/>';
  const boca = '<path d="M' + (cx - 4.5) + ' ' + (cy + 7) + 'l1.6 1.6M' + (cx + 4.5) + ' ' + (cy + 7) + 'l-1.6 1.6M' + cx + ' ' + (cy + 9) + 'v5M' + (cx - 5.5) + ' ' + (cy + 14.5) + 'H' + (cx + 5.5) + '" fill="none" ' + SD + '/>';
  return hocico + ojos + boca;
}
function capi(dormido) {
  return svgNormal(
    sombra(70, 114, 35) +
    '<path d="M40 78C36 99 46 111 70 111C94 111 104 99 100 78C96 66 44 66 40 78Z" fill="#c69160" ' + S + '/>' +
    '<ellipse cx="70" cy="96" rx="17.5" ry="11.5" fill="#e2bc95"/>' +
    '<ellipse cx="52" cy="109" rx="10" ry="6.2" fill="#8f5d38" ' + S + '/>' +
    '<ellipse cx="88" cy="109" rx="10" ry="6.2" fill="#8f5d38" ' + S + '/>' +
    '<ellipse cx="42" cy="88" rx="8.5" ry="5.8" transform="rotate(20 42 88)" fill="#8f5d38" ' + S + '/>' +
    '<ellipse cx="98" cy="88" rx="8.5" ry="5.8" transform="rotate(-20 98 88)" fill="#8f5d38" ' + S + '/>' +
    '<circle cx="44" cy="34" r="7.5" fill="#8f5d38" ' + S + '/>' +
    '<circle cx="96" cy="34" r="7.5" fill="#8f5d38" ' + S + '/>' +
    '<path d="M37 55C37 35 51 27 70 27C89 27 103 35 103 55C103 73 90 81 70 81C50 81 37 73 37 55Z" fill="#c69160" ' + S + '/>' +
    manchitas(70, 52, "#e5be96") +
    caraCapi(70, 55, dormido) +
    (dormido ? zzz(105, 18) : "")
  );
}
function capiAsomado() {
  return svgAsomado(
    '<circle cx="36" cy="29" r="7" fill="#8f5d38" ' + S + '/>' +
    '<circle cx="84" cy="29" r="7" fill="#8f5d38" ' + S + '/>' +
    '<path d="M30 47C30 29 43 22 60 22C77 22 90 29 90 47C90 63 78 70 60 70C42 70 30 63 30 47Z" fill="#c69160" ' + S + '/>' +
    manchitas(60, 44, "#e5be96") +
    caraCapi(60, 47, false) +
    '<ellipse cx="27" cy="66" rx="9.5" ry="6.2" fill="#8f5d38" ' + S + '/>' +
    '<ellipse cx="93" cy="66" rx="9.5" ry="6.2" fill="#8f5d38" ' + S + '/>'
  );
}

// =========================================================================
// 7) TOBY — Beagle crema/beige con orejas largas caídas, hocico blanco y bandana azul
// =========================================================================
function orejasBeagle(cx, cy, ancho, largo) {
  // Orejas largas y caídas en tono beige cálido, enmarcando la cabeza con curva suave
  const xIzq = cx - ancho;
  const xDer = cx + ancho;
  return '<g fill="#c59a6c" ' + S + '>' +
    '<path d="M' + (xIzq + 5) + ' ' + (cy - 12) +
      'C' + (xIzq - 11) + ' ' + (cy - 9) + ' ' + (xIzq - 15) + ' ' + (cy + largo * 0.45) + ' ' + (xIzq - 10) + ' ' + (cy + largo) +
      'C' + (xIzq - 7) + ' ' + (cy + largo + 6) + ' ' + (xIzq + 3) + ' ' + (cy + largo + 4) + ' ' + (xIzq + 6) + ' ' + (cy + largo * 0.42) +
      'C' + (xIzq + 7) + ' ' + (cy + 3) + ' ' + (xIzq + 7) + ' ' + (cy - 6) + ' ' + (xIzq + 5) + ' ' + (cy - 12) + 'Z"/>' +
    '<path d="M' + (xDer - 5) + ' ' + (cy - 12) +
      'C' + (xDer + 11) + ' ' + (cy - 9) + ' ' + (xDer + 15) + ' ' + (cy + largo * 0.45) + ' ' + (xDer + 10) + ' ' + (cy + largo) +
      'C' + (xDer + 7) + ' ' + (cy + largo + 6) + ' ' + (xDer - 3) + ' ' + (cy + largo + 4) + ' ' + (xDer - 6) + ' ' + (cy + largo * 0.42) +
      'C' + (xDer - 7) + ' ' + (cy + 3) + ' ' + (xDer - 7) + ' ' + (cy - 6) + ' ' + (xDer - 5) + ' ' + (cy - 12) + 'Z"/>' +
    '</g>' +
    // Pliegue suave interior en tono beige un poco más cálido/oscuro
    '<path d="M' + (xIzq - 3) + ' ' + (cy + 2) + 'Q' + (xIzq - 6) + ' ' + (cy + largo * 0.52) + ' ' + (xIzq - 2) + ' ' + (cy + largo * 0.78) +
      'M' + (xDer + 3) + ' ' + (cy + 2) + 'Q' + (xDer + 6) + ' ' + (cy + largo * 0.52) + ' ' + (xDer + 2) + ' ' + (cy + largo * 0.78) +
      '" fill="none" stroke="#9f7549" stroke-width="2" stroke-linecap="round" opacity=".55"/>';
}
function caraBeagle(cx, cy, dormido) {
  // Lista blanca suave entre los ojos que baja hacia el hocico blanco redondeado
  const hocico = '<path d="M' + (cx - 5.5) + ' ' + (cy - 6) +
    'Q' + cx + ' ' + (cy - 11.5) + ' ' + (cx + 5.5) + ' ' + (cy - 6) +
    'C' + (cx + 9.5) + ' ' + (cy - 1) + ' ' + (cx + 16.5) + ' ' + (cy + 2) + ' ' + (cx + 16.5) + ' ' + (cy + 10.5) +
    'C' + (cx + 16.5) + ' ' + (cy + 18.5) + ' ' + (cx + 9) + ' ' + (cy + 21.5) + ' ' + cx + ' ' + (cy + 21.5) +
    'C' + (cx - 9) + ' ' + (cy + 21.5) + ' ' + (cx - 16.5) + ' ' + (cy + 18.5) + ' ' + (cx - 16.5) + ' ' + (cy + 10.5) +
    'C' + (cx - 16.5) + ' ' + (cy + 2) + ' ' + (cx - 9.5) + ' ' + (cy - 1) + ' ' + (cx - 5.5) + ' ' + (cy - 6) + 'Z" fill="#fcf8f2"/>';
  // Ojos oscuros, grandes y tiernos con expresión tranquila y amigable
  const ojos = dormido
    ? ojosDormidos(cx - 13.5, cx + 13.5, cy - 2, TINTA)
    : '<path d="M' + (cx - 17.5) + ' ' + (cy - 8.5) + 'Q' + (cx - 13.5) + ' ' + (cy - 10.5) + ' ' + (cx - 9.5) + ' ' + (cy - 8.2) +
        'M' + (cx + 9.5) + ' ' + (cy - 8.2) + 'Q' + (cx + 13.5) + ' ' + (cy - 10.5) + ' ' + (cx + 17.5) + ' ' + (cy - 8.5) +
        '" fill="none" stroke="#b3885c" stroke-width="2.2" stroke-linecap="round"/>' +
      '<ellipse cx="' + (cx - 13.5) + '" cy="' + (cy - 2.2) + '" rx="4.4" ry="4.9" fill="' + TINTA + '"/>' +
      '<ellipse cx="' + (cx + 13.5) + '" cy="' + (cy - 2.2) + '" rx="4.4" ry="4.9" fill="' + TINTA + '"/>' +
      '<circle cx="' + (cx - 15) + '" cy="' + (cy - 4) + '" r="1.6" fill="#fff"/>' +
      '<circle cx="' + (cx + 12) + '" cy="' + (cy - 4) + '" r="1.6" fill="#fff"/>' +
      '<circle cx="' + (cx - 11.8) + '" cy="' + (cy - 0.3) + '" r="0.8" fill="#fff" opacity=".75"/>' +
      '<circle cx="' + (cx + 15.2) + '" cy="' + (cy - 0.3) + '" r="0.8" fill="#fff" opacity=".75"/>';
  // Nariz negra bien definida + boquita tranquila de beagle
  const nariz = '<path d="M' + (cx - 6.8) + ' ' + (cy + 5.2) +
    'C' + (cx - 6.8) + ' ' + (cy + 2.3) + ' ' + (cx + 6.8) + ' ' + (cy + 2.3) + ' ' + (cx + 6.8) + ' ' + (cy + 5.2) +
    'C' + (cx + 6.8) + ' ' + (cy + 9) + ' ' + (cx + 2.6) + ' ' + (cy + 11.2) + ' ' + cx + ' ' + (cy + 11.2) +
    'C' + (cx - 2.6) + ' ' + (cy + 11.2) + ' ' + (cx - 6.8) + ' ' + (cy + 9) + ' ' + (cx - 6.8) + ' ' + (cy + 5.2) + 'Z" fill="' + TINTA + '"/>' +
    '<ellipse cx="' + (cx - 2) + '" cy="' + (cy + 5) + '" rx="2.1" ry="1.1" fill="#524b60" opacity=".75"/>';
  const boca = '<path d="M' + cx + ' ' + (cy + 11) + 'v3.8' +
    'M' + (cx - 7.5) + ' ' + (cy + 14.5) + 'Q' + (cx - 3.5) + ' ' + (cy + 18) + ' ' + cx + ' ' + (cy + 14.8) +
    'Q' + (cx + 3.5) + ' ' + (cy + 18) + ' ' + (cx + 7.5) + ' ' + (cy + 14.5) + '" fill="none" ' + SD + '/>';
  return hocico + ojos + nariz + boca;
}
function beagle(dormido) {
  return svgNormal(
    sombra(70, 114, 34) +
    // Colita curva con punta blanca (típica de beagle)
    '<path d="M94 98C106 96 114 88 111 80C109 75 102 78 98 87Z" fill="#e4cca9"/>' +
    '<path d="M104 88C109 85 113 82 111 79C109 76 104 79 101 84Z" fill="#fcf8f2"/>' +
    '<path d="M94 98C106 96 114 88 111 80C109 75 102 78 98 87" fill="none" ' + S + '/>' +
    // Cuerpo compacto crema/beige con pechito crema claro
    '<path d="M42 78C39 98 48 111 70 111C92 111 101 98 98 78C94 67 46 67 42 78Z" fill="#e4cca9" ' + S + '/>' +
    '<ellipse cx="70" cy="96" rx="17" ry="11.8" fill="#f7efe3"/>' +
    // Patitas sentadas con puntitas blancas
    '<ellipse cx="51" cy="108.5" rx="10.2" ry="6.2" fill="#fcf8f2" ' + S + '/>' +
    '<ellipse cx="89" cy="108.5" rx="10.2" ry="6.2" fill="#fcf8f2" ' + S + '/>' +
    '<path d="M48 109v3.5M53 109v3.5M87 109v3.5M92 109v3.5" stroke="' + TINTA + '" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>' +
    // Manitas laterales con detalle claro
    '<ellipse cx="42" cy="89" rx="8.2" ry="5.6" transform="rotate(24 42 89)" fill="#e4cca9" ' + S + '/>' +
    '<ellipse cx="98" cy="89" rx="8.2" ry="5.6" transform="rotate(-24 98 89)" fill="#e4cca9" ' + S + '/>' +
    // Pañuelito/bandana azul con ribete dorado sutil y puntitos amarillos (como en la foto)
    '<path d="M46 74Q70 80 94 74L91 81Q81 84 70 93Q59 84 49 81Z" fill="#2653b5" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M51 80Q61 83 70 90.5Q79 83 89 80" fill="none" stroke="#e8aa42" stroke-width="1.7" stroke-linecap="round" opacity=".9"/>' +
    '<circle cx="58" cy="79.5" r="1.4" fill="#ffd447"/><circle cx="65" cy="83.5" r="1.4" fill="#ffd447"/>' +
    '<circle cx="70" cy="87" r="1.4" fill="#ffd447"/><circle cx="75" cy="83.5" r="1.4" fill="#ffd447"/>' +
    '<circle cx="82" cy="79.5" r="1.4" fill="#ffd447"/>' +
    // Cabeza crema/beige + orejas largas caídas en beige más cálido
    '<ellipse cx="70" cy="52" rx="31" ry="26.5" fill="#e4cca9" ' + S + '/>' +
    orejasBeagle(70, 52, 29, 25) +
    manchitas(70, 48, "#f7efe3") +
    caraBeagle(70, 53, dormido) +
    (dormido ? zzz(106, 17) : "")
  );
}
function beagleAsomado() {
  return svgAsomado(
    // Asomo sutil de la bandana azul bajo el cuello
    '<path d="M39 63Q60 67 81 63L77 71Q60 74 43 71Z" fill="#2653b5" stroke="' + TINTA + '" stroke-width="2.8" stroke-linejoin="round"/>' +
    '<circle cx="51" cy="68" r="1.3" fill="#ffd447"/><circle cx="60" cy="69.5" r="1.3" fill="#ffd447"/><circle cx="69" cy="68" r="1.3" fill="#ffd447"/>' +
    '<ellipse cx="60" cy="43" rx="29" ry="24" fill="#e4cca9" ' + S + '/>' +
    orejasBeagle(60, 43, 27, 20) +
    manchitas(60, 40, "#f7efe3") +
    caraBeagle(60, 44, false) +
    '<ellipse cx="27" cy="66" rx="9.8" ry="6" fill="#fcf8f2" ' + S + '/>' +
    '<ellipse cx="93" cy="66" rx="9.8" ry="6" fill="#fcf8f2" ' + S + '/>'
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
    id: "beagle", nombre: "Toby", especie: "Beagle", paquete: "animales", precio: 140, // cámbiale el nombre aquí si quieres
    poses: { tumbado: beagle(false), dormido: beagle(true), asomado: beagleAsomado() },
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
