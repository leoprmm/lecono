// ===== mascotas.js: catálogo de MASCOTAS (dibujos originales en SVG) y cómo se colocan en el inicio =====
// Estética afilada / con actitud: trazos angulares, contornos definidos y expresiones intensas.
// Cada mascota tiene poses ("tumbado", "dormido", "asomado") y pertenece a un PAQUETE (ej. "animales").
// Para agregar un paquete o mascota nueva: añádelos a PAQUETES / MASCOTAS.

// ---- Trazo y detalles compartidos (mismo estilo angular y grosor en toda la colección) ----
const TINTA = "#14111a";
const S = 'stroke="' + TINTA + '" stroke-width="3.8" stroke-linecap="square" stroke-linejoin="miter" stroke-miterlimit="3"';
const SD = 'stroke="' + TINTA + '" stroke-width="2.6" stroke-linecap="square" stroke-linejoin="miter" stroke-miterlimit="3"';

// Envoltura SVG común: normal (140×124) y asomado sobre un cuadro (120×76)
function svgNormal(c) {
  return '<svg viewBox="0 0 140 124" aria-hidden="true">' + c + '</svg>';
}
function svgAsomado(c) {
  return '<svg viewBox="0 0 120 76" aria-hidden="true">' + c + '</svg>';
}

// Sombra geométrica en el suelo y Zs afiladas cuando duermen
function sombra(cx, cy, rx) {
  return '<polygon points="' + (cx - rx) + ',' + cy + ' ' + (cx - rx * 0.65) + ',' + (cy - 4) + ' ' + (cx + rx * 0.65) + ',' + (cy - 4) + ' ' + (cx + rx) + ',' + cy + ' ' + (cx + rx * 0.65) + ',' + (cy + 4) + ' ' + (cx - rx * 0.65) + ',' + (cy + 4) + '" fill="#000" opacity=".28"/>';
}
function zzz(x, y) {
  return '<path d="M' + x + ' ' + (y + 10) + 'L' + (x + 9) + ' ' + (y + 10) + 'L' + x + ' ' + (y + 19) + 'L' + (x + 9) + ' ' + (y + 19) +
    'M' + (x + 12) + ' ' + y + 'L' + (x + 19) + ' ' + y + 'L' + (x + 12) + ' ' + (y + 7) + 'L' + (x + 19) + ' ' + (y + 7) +
    '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" stroke-linejoin="miter" opacity=".85"/>';
}

// =========================================================================
// 1) TUMBADITO — Perezoso callejero con actitud y garras afiladas
// =========================================================================
function caraTumbadito(cx, cy, dormido) {
  // Máscara facial en crema con corte geométrico
  const mascara = '<polygon points="' +
    (cx - 26) + ',' + (cy - 6) + ' ' + (cx - 12) + ',' + (cy - 14) + ' ' + cx + ',' + (cy - 8) + ' ' +
    (cx + 12) + ',' + (cy - 14) + ' ' + (cx + 26) + ',' + (cy - 6) + ' ' +
    (cx + 23) + ',' + (cy + 14) + ' ' + cx + ',' + (cy + 21) + ' ' + (cx - 23) + ',' + (cy + 14) +
    '" fill="#f2e4ce"/>';
  // Parches inclinados hacia el centro (mirada desafiante)
  const parches = '<polygon points="' + (cx - 24) + ',' + (cy - 4) + ' ' + (cx - 6) + ',' + (cy - 1) + ' ' + (cx - 9) + ',' + (cy + 8) + ' ' + (cx - 22) + ',' + (cy + 6) + '" fill="#42281f"/>' +
    '<polygon points="' + (cx + 24) + ',' + (cy - 4) + ' ' + (cx + 6) + ',' + (cy - 1) + ' ' + (cx + 9) + ',' + (cy + 8) + ' ' + (cx + 22) + ',' + (cy + 6) + '" fill="#42281f"/>';
  // Ojos ámbar medio cerrados o líneas afiladas si duerme
  const ojos = dormido
    ? '<path d="M' + (cx - 20) + ' ' + (cy + 2) + 'L' + (cx - 10) + ' ' + (cy + 4) + 'M' + (cx + 20) + ' ' + (cy + 2) + 'L' + (cx + 10) + ' ' + (cy + 4) + '" stroke="#f2e4ce" stroke-width="2.6" stroke-linecap="square"/>'
    : '<polygon points="' + (cx - 19) + ',' + cy + ' ' + (cx - 9) + ',' + (cy + 2) + ' ' + (cx - 11) + ',' + (cy + 6) + ' ' + (cx - 19) + ',' + (cy + 4) + '" fill="#ffb703"/>' +
      '<polygon points="' + (cx + 19) + ',' + cy + ' ' + (cx + 9) + ',' + (cy + 2) + ' ' + (cx + 11) + ',' + (cy + 6) + ' ' + (cx + 19) + ',' + (cy + 4) + '" fill="#ffb703"/>' +
      '<rect x="' + (cx - 15) + '" y="' + (cy + 1.5) + '" width="2.6" height="3.2" fill="' + TINTA + '"/>' +
      '<rect x="' + (cx + 12.4) + '" y="' + (cy + 1.5) + '" width="2.6" height="3.2" fill="' + TINTA + '"/>';
  // Nariz triangular + sonrisa ladina de lado
  const boca = '<polygon points="' + (cx - 4.5) + ',' + (cy + 7) + ' ' + (cx + 4.5) + ',' + (cy + 7) + ' ' + cx + ',' + (cy + 11) + '" fill="#2d1a14"/>' +
    '<path d="M' + (cx - 6) + ' ' + (cy + 14.5) + 'L' + (cx + 2) + ' ' + (cy + 14.5) + 'L' + (cx + 8) + ' ' + (cy + 11.5) + '" fill="none" ' + SD + '/>';
  return mascara + parches + ojos + boca;
}
function tumbadito(dormido) {
  return svgNormal(
    sombra(70, 115, 36) +
    // Cuerpo angular robusto
    '<polygon points="43,72 97,72 104,96 92,113 48,113 36,96" fill="#a87454" ' + S + '/>' +
    '<polygon points="54,82 86,82 82,107 58,107" fill="#e5cfb3"/>' +
    // Patas firmes
    '<polygon points="41,104 60,104 58,114 38,114" fill="#784c35" ' + S + '/>' +
    '<polygon points="80,104 99,104 102,114 82,114" fill="#784c35" ' + S + '/>' +
    // Brazos angulares + 3 garras puntiagudas bien marcadas
    '<polygon points="42,75 29,88 37,98 51,95 52,83" fill="#8c5c42" ' + S + '/>' +
    '<polygon points="98,75 111,88 103,98 89,95 88,83" fill="#8c5c42" ' + S + '/>' +
    '<polygon points="44,93 52,102 48,91" fill="#fff6e8" stroke="' + TINTA + '" stroke-width="1.6"/>' +
    '<polygon points="49,89 57,97 52,86" fill="#fff6e8" stroke="' + TINTA + '" stroke-width="1.6"/>' +
    '<polygon points="96,93 88,102 92,91" fill="#fff6e8" stroke="' + TINTA + '" stroke-width="1.6"/>' +
    '<polygon points="91,89 83,97 88,86" fill="#fff6e8" stroke="' + TINTA + '" stroke-width="1.6"/>' +
    // Cabeza facetada + mechón en picos
    '<polygon points="57,26 65,12 71,22 80,13 83,26" fill="#a87454" ' + S + '/>' +
    '<polygon points="36,48 47,26 93,26 104,48 97,74 70,81 43,74" fill="#a87454" ' + S + '/>' +
    '<polygon points="49,30 66,30 57,37 44,37" fill="#c99674" opacity=".6"/>' +
    caraTumbadito(70, 54, dormido) +
    (dormido ? zzz(105, 16) : "")
  );
}
function tumbaditoAsomado() {
  return svgAsomado(
    '<polygon points="49,21 56,9 61,17 69,10 72,21" fill="#a87454" ' + S + '/>' +
    '<polygon points="29,43 39,21 81,21 91,43 85,68 60,72 35,68" fill="#a87454" ' + S + '/>' +
    caraTumbadito(60, 46, false) +
    '<polygon points="16,59 35,59 37,69 14,69" fill="#784c35" ' + S + '/>' +
    '<polygon points="85,59 104,59 106,69 83,69" fill="#784c35" ' + S + '/>' +
    '<path d="M20 67l-2 6M26 67v6M32 67l2 6M88 67l-2 6M94 67v6M100 67l2 6" stroke="#fff6e8" stroke-width="2.4" stroke-linecap="square"/>'
  );
}

// =========================================================================
// 2) XOLO — Ajolote afilado con branquias tipo flama y colmillo
// =========================================================================
function branquiasXolo(cx, cy) {
  return '<g fill="#ff3b82" ' + S + '>' +
    '<polygon points="' + (cx - 28) + ',' + (cy - 10) + ' ' + (cx - 48) + ',' + (cy - 22) + ' ' + (cx - 39) + ',' + (cy - 4) + '"/>' +
    '<polygon points="' + (cx - 31) + ',' + (cy - 4) + ' ' + (cx - 52) + ',' + (cy - 1) + ' ' + (cx - 34) + ',' + (cy + 7) + '"/>' +
    '<polygon points="' + (cx - 28) + ',' + (cy + 6) + ' ' + (cx - 46) + ',' + (cy + 18) + ' ' + (cx - 26) + ',' + (cy + 15) + '"/>' +
    '<polygon points="' + (cx + 28) + ',' + (cy - 10) + ' ' + (cx + 48) + ',' + (cy - 22) + ' ' + (cx + 39) + ',' + (cy - 4) + '"/>' +
    '<polygon points="' + (cx + 31) + ',' + (cy - 4) + ' ' + (cx + 52) + ',' + (cy - 1) + ' ' + (cx + 34) + ',' + (cy + 7) + '"/>' +
    '<polygon points="' + (cx + 28) + ',' + (cy + 6) + ' ' + (cx + 46) + ',' + (cy + 18) + ' ' + (cx + 26) + ',' + (cy + 15) + '"/>' +
    '</g>';
}
function caraXolo(cx, cy, dormido) {
  // Ojos rasgados con cejas marcadas y sonrisa confiada con colmillito
  const ojos = dormido
    ? '<path d="M' + (cx - 22) + ' ' + (cy - 2) + 'L' + (cx - 10) + ' ' + (cy + 2) + 'M' + (cx + 22) + ' ' + (cy - 2) + 'L' + (cx + 10) + ' ' + (cy + 2) + '" ' + SD + '/>'
    : '<polygon points="' + (cx - 22) + ',' + (cy - 5) + ' ' + (cx - 9) + ',' + (cy - 1) + ' ' + (cx - 11) + ',' + (cy + 5) + ' ' + (cx - 21) + ',' + (cy + 3) + '" fill="' + TINTA + '"/>' +
      '<polygon points="' + (cx + 22) + ',' + (cy - 5) + ' ' + (cx + 9) + ',' + (cy - 1) + ' ' + (cx + 11) + ',' + (cy + 5) + ' ' + (cx + 21) + ',' + (cy + 3) + '" fill="' + TINTA + '"/>' +
      '<polygon points="' + (cx - 18) + ',' + (cy - 2) + ' ' + (cx - 14) + ',' + (cy - 1) + ' ' + (cx - 16) + ',' + (cy + 2) + '" fill="#fff"/>' +
      '<polygon points="' + (cx + 18) + ',' + (cy - 2) + ' ' + (cx + 14) + ',' + (cy - 1) + ' ' + (cx + 16) + ',' + (cy + 2) + '" fill="#fff"/>';
  const boca = '<path d="M' + (cx - 12) + ' ' + (cy + 10) + 'L' + (cx + 4) + ' ' + (cy + 12) + 'L' + (cx + 13) + ' ' + (cy + 7) + '" fill="none" ' + SD + '/>' +
    '<polygon points="' + (cx + 5) + ',' + (cy + 11.5) + ' ' + (cx + 9) + ',' + (cy + 9.5) + ' ' + (cx + 8) + ',' + (cy + 15.5) + '" fill="#fff" stroke="' + TINTA + '" stroke-width="1.6" stroke-linejoin="miter"/>';
  return ojos + boca;
}
function xolo(dormido) {
  return svgNormal(
    sombra(70, 115, 35) +
    // Cola con cresta puntiaguda
    '<polygon points="88,92 125,80 116,94 126,101 106,110 86,106" fill="#ff3b82" ' + S + '/>' +
    // Cuerpo angular ágil
    '<polygon points="46,74 94,74 99,98 88,113 52,113 41,98" fill="#ff8ac0" ' + S + '/>' +
    '<polygon points="56,82 84,82 80,108 60,108" fill="#ffd2e7"/>' +
    // Patitas y bracitos angulares
    '<polygon points="45,104 61,104 59,114 42,114" fill="#ff66aa" ' + S + '/>' +
    '<polygon points="79,104 95,104 98,114 81,114" fill="#ff66aa" ' + S + '/>' +
    '<polygon points="44,79 31,87 37,96 48,91" fill="#ff8ac0" ' + S + '/>' +
    '<polygon points="96,79 109,87 103,96 92,91" fill="#ff8ac0" ' + S + '/>' +
    branquiasXolo(70, 52) +
    // Cabeza diamante-hexagonal con brillo en ángulo
    '<polygon points="36,52 46,28 94,28 104,52 94,76 70,81 46,76" fill="#ff8ac0" ' + S + '/>' +
    '<polygon points="49,32 69,32 58,39 45,39" fill="#ffc4e0" opacity=".7"/>' +
    caraXolo(70, 55, dormido) +
    (dormido ? zzz(105, 16) : "")
  );
}
function xoloAsomado() {
  return svgAsomado(
    branquiasXolo(60, 44) +
    '<polygon points="29,45 38,23 82,23 91,45 83,68 60,72 37,68" fill="#ff8ac0" ' + S + '/>' +
    '<polygon points="41,27 59,27 50,33 38,33" fill="#ffc4e0" opacity=".7"/>' +
    caraXolo(60, 46, false) +
    '<polygon points="18,60 35,60 37,70 16,70" fill="#ff66aa" ' + S + '/>' +
    '<polygon points="85,60 102,60 104,70 83,70" fill="#ff66aa" ' + S + '/>'
  );
}

// =========================================================================
// 3) PUERCOARAÑA — Anti-héroe arácnido con lentes afilados y actitud
// =========================================================================
function caraPuercoarana(cx, cy, dormido) {
  // Antifaz rojo con puntas angulares y telaraña geométrica
  const antifaz = '<polygon points="' +
    (cx - 32) + ',' + (cy - 8) + ' ' + (cx - 18) + ',' + (cy - 17) + ' ' + cx + ',' + (cy - 10) + ' ' +
    (cx + 18) + ',' + (cy - 17) + ' ' + (cx + 32) + ',' + (cy - 8) + ' ' +
    (cx + 28) + ',' + (cy + 7) + ' ' + (cx + 11) + ',' + (cy + 8) + ' ' + cx + ',' + (cy + 3) + ' ' +
    (cx - 11) + ',' + (cy + 8) + ' ' + (cx - 28) + ',' + (cy + 7) +
    '" fill="#e6293b" ' + S + '/>';
  const red = '<path d="M' + cx + ' ' + (cy - 10) + 'V' + (cy + 3) +
    'M' + cx + ' ' + (cy - 4) + 'L' + (cx - 29) + ' ' + (cy - 8) +
    'M' + cx + ' ' + (cy - 4) + 'L' + (cx + 29) + ' ' + (cy - 8) +
    'M' + cx + ' ' + (cy - 2) + 'L' + (cx - 26) + ' ' + (cy + 5) +
    'M' + cx + ' ' + (cy - 2) + 'L' + (cx + 26) + ' ' + (cy + 5) + '" stroke="' + TINTA + '" stroke-width="1.5" opacity=".5"/>';
  // Lentes blancos triangulares agresivos (entrecerrados con actitud)
  const lentes = dormido
    ? '<path d="M' + (cx - 22) + ' ' + (cy - 3) + 'L' + (cx - 8) + ' ' + (cy + 1) + 'M' + (cx + 22) + ' ' + (cy - 3) + 'L' + (cx + 8) + ' ' + (cy + 1) + '" stroke="#fff" stroke-width="3" stroke-linecap="square"/>'
    : '<polygon points="' + (cx - 24) + ',' + (cy - 8) + ' ' + (cx - 7) + ',' + (cy - 1) + ' ' + (cx - 10) + ',' + (cy + 4) + ' ' + (cx - 23) + ',' + (cy + 2) + '" fill="#fff" stroke="' + TINTA + '" stroke-width="2.6" stroke-linejoin="miter"/>' +
      '<polygon points="' + (cx + 24) + ',' + (cy - 8) + ' ' + (cx + 7) + ',' + (cy - 1) + ' ' + (cx + 10) + ',' + (cy + 4) + ' ' + (cx + 23) + ',' + (cy + 2) + '" fill="#fff" stroke="' + TINTA + '" stroke-width="2.6" stroke-linejoin="miter"/>';
  // Trompa hexagonal de cerdito + sonrisa segura
  const trompa = '<polygon points="' + (cx - 12) + ',' + (cy + 8) + ' ' + (cx - 7) + ',' + (cy + 4) + ' ' + (cx + 7) + ',' + (cy + 4) + ' ' + (cx + 12) + ',' + (cy + 8) + ' ' + (cx + 10) + ',' + (cy + 18) + ' ' + (cx - 10) + ',' + (cy + 18) + '" fill="#ec6893" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="miter"/>' +
    '<polygon points="' + (cx - 6) + ',' + (cy + 9) + ' ' + (cx - 3) + ',' + (cy + 9) + ' ' + (cx - 3.5) + ',' + (cy + 14) + ' ' + (cx - 5.5) + ',' + (cy + 14) + '" fill="' + TINTA + '"/>' +
    '<polygon points="' + (cx + 3) + ',' + (cy + 9) + ' ' + (cx + 6) + ',' + (cy + 9) + ' ' + (cx + 5.5) + ',' + (cy + 14) + ' ' + (cx + 3.5) + ',' + (cy + 14) + '" fill="' + TINTA + '"/>';
  return antifaz + red + lentes + trompa;
}
function orejasCerdo(cx, cy) {
  return '<polygon points="' + (cx - 28) + ',' + (cy - 14) + ' ' + (cx - 36) + ',' + (cy - 34) + ' ' + (cx - 12) + ',' + (cy - 24) + '" fill="#f58fb0" ' + S + '/>' +
    '<polygon points="' + (cx + 28) + ',' + (cy - 14) + ' ' + (cx + 36) + ',' + (cy - 34) + ' ' + (cx + 12) + ',' + (cy - 24) + '" fill="#f58fb0" ' + S + '/>';
}
function puercoarana(dormido) {
  return svgNormal(
    sombra(70, 115, 36) +
    // Colita en zigzag tipo rayo
    '<path d="M97 96L109 89L103 83L116 78" fill="none" stroke="' + TINTA + '" stroke-width="7.5" stroke-linecap="square" stroke-linejoin="miter"/>' +
    '<path d="M97 96L109 89L103 83L116 78" fill="none" stroke="#f58fb0" stroke-width="3.2" stroke-linecap="square" stroke-linejoin="miter"/>' +
    // Cuerpo con armadura arácnida
    '<polygon points="41,74 99,74 104,96 92,113 48,113 36,96" fill="#f58fb0" ' + S + '/>' +
    '<polygon points="48,74 92,74 86,102 70,108 54,102" fill="#e6293b" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="miter"/>' +
    '<polygon points="70,84 74,90 70,96 66,90" fill="' + TINTA + '"/><path d="M61 85l5 3M60 91h6M62 96l4-3M79 85l-5 3M80 91h-6M78 96l-4-3" stroke="' + TINTA + '" stroke-width="2" stroke-linecap="square"/>' +
    // Botas y guantes rojos angulares
    '<polygon points="42,104 61,104 59,114 39,114" fill="#e6293b" ' + S + '/>' +
    '<polygon points="79,104 98,104 101,114 81,114" fill="#e6293b" ' + S + '/>' +
    '<polygon points="42,78 29,88 36,97 49,92" fill="#e6293b" ' + S + '/>' +
    '<polygon points="98,78 111,88 104,97 91,92" fill="#e6293b" ' + S + '/>' +
    orejasCerdo(70, 52) +
    '<polygon points="36,48 47,26 93,26 104,48 97,75 70,81 43,75" fill="#f58fb0" ' + S + '/>' +
    caraPuercoarana(70, 54, dormido) +
    (dormido ? zzz(105, 16) : "")
  );
}
function puercoaranaAsomado() {
  return svgAsomado(
    orejasCerdo(60, 44) +
    '<polygon points="28,43 38,22 82,22 92,43 85,68 60,72 35,68" fill="#f58fb0" ' + S + '/>' +
    caraPuercoarana(60, 46, false) +
    '<polygon points="17,59 35,59 37,70 15,70" fill="#e6293b" ' + S + '/>' +
    '<polygon points="85,59 103,59 105,70 83,70" fill="#e6293b" ' + S + '/>'
  );
}

// =========================================================================
// 4) PO — Panda guerrero con mirada decidida y postura firme
// =========================================================================
function caraPo(cx, cy, dormido) {
  // Parches angulares agresivos estilo máscara marcial
  const parches = '<polygon points="' + (cx - 26) + ',' + (cy - 5) + ' ' + (cx - 6) + ',' + (cy - 1) + ' ' + (cx - 9) + ',' + (cy + 10) + ' ' + (cx - 23) + ',' + (cy + 7) + '" fill="#322f3d"/>' +
    '<polygon points="' + (cx + 26) + ',' + (cy - 5) + ' ' + (cx + 6) + ',' + (cy - 1) + ' ' + (cx + 9) + ',' + (cy + 10) + ' ' + (cx + 23) + ',' + (cy + 7) + '" fill="#322f3d"/>';
  // Ojos verde jade intensos con ceño fruncido
  const ojos = dormido
    ? '<path d="M' + (cx - 21) + ' ' + (cy + 2) + 'L' + (cx - 10) + ' ' + (cy + 4) + 'M' + (cx + 21) + ' ' + (cy + 2) + 'L' + (cx + 10) + ' ' + (cy + 4) + '" stroke="#f5f3ef" stroke-width="2.6" stroke-linecap="square"/>'
    : '<polygon points="' + (cx - 20) + ',' + (cy - 1) + ' ' + (cx - 9) + ',' + (cy + 2) + ' ' + (cx - 11) + ',' + (cy + 6) + ' ' + (cx - 20) + ',' + (cy + 4) + '" fill="#4ee38b"/>' +
      '<polygon points="' + (cx + 20) + ',' + (cy - 1) + ' ' + (cx + 9) + ',' + (cy + 2) + ' ' + (cx + 11) + ',' + (cy + 6) + ' ' + (cx + 20) + ',' + (cy + 4) + '" fill="#4ee38b"/>' +
      '<rect x="' + (cx - 15.5) + '" y="' + (cy + 1.5) + '" width="2.8" height="3.4" fill="' + TINTA + '"/>' +
      '<rect x="' + (cx + 12.7) + '" y="' + (cy + 1.5) + '" width="2.8" height="3.4" fill="' + TINTA + '"/>';
  // Nariz angular + sonrisa confiada de peleador
  const boca = '<polygon points="' + (cx - 5) + ',' + (cy + 7) + ' ' + (cx + 5) + ',' + (cy + 7) + ' ' + cx + ',' + (cy + 12) + '" fill="' + TINTA + '"/>' +
    '<path d="M' + (cx - 7) + ' ' + (cy + 15) + 'L' + (cx + 1) + ' ' + (cy + 15) + 'L' + (cx + 9) + ' ' + (cy + 11.5) + '" fill="none" ' + SD + '/>';
  return parches + ojos + boca;
}
function po(dormido) {
  return svgNormal(
    sombra(70, 115, 38) +
    // Cuerpo macizo y postura abierta
    '<polygon points="39,72 101,72 107,97 94,113 46,113 33,97" fill="#f5f3ef" ' + S + '/>' +
    // Banda oscura en hombros + puños firmes
    '<polygon points="39,72 101,72 105,86 35,86" fill="#322f3d" ' + S + '/>' +
    '<polygon points="39,103 60,103 58,114 37,114" fill="#322f3d" ' + S + '/>' +
    '<polygon points="80,103 101,103 103,114 82,114" fill="#322f3d" ' + S + '/>' +
    '<polygon points="39,79 26,89 33,100 48,96" fill="#322f3d" ' + S + '/>' +
    '<polygon points="101,79 114,89 107,100 92,96" fill="#322f3d" ' + S + '/>' +
    // Orejas poligonales + cabeza esculpida
    '<polygon points="34,36 37,19 52,21 53,34" fill="#322f3d" ' + S + '/>' +
    '<polygon points="106,36 103,19 88,21 87,34" fill="#322f3d" ' + S + '/>' +
    '<polygon points="34,49 45,26 95,26 106,49 97,75 70,81 43,75" fill="#f5f3ef" ' + S + '/>' +
    '<polygon points="48,30 68,30 57,36 44,36" fill="#d8d4dc" opacity=".65"/>' +
    caraPo(70, 54, dormido) +
    (dormido ? zzz(106, 16) : "")
  );
}
function poAsomado() {
  return svgAsomado(
    '<polygon points="27,31 30,15 44,17 45,29" fill="#322f3d" ' + S + '/>' +
    '<polygon points="93,31 90,15 76,17 75,29" fill="#322f3d" ' + S + '/>' +
    '<polygon points="27,44 37,22 83,22 93,44 85,68 60,72 35,68" fill="#f5f3ef" ' + S + '/>' +
    caraPo(60, 46, false) +
    '<polygon points="16,59 35,59 37,70 14,70" fill="#322f3d" ' + S + '/>' +
    '<polygon points="85,59 104,59 106,70 83,70" fill="#322f3d" ' + S + '/>'
  );
}

// =========================================================================
// 5) CTHULHU — Pulpo abisal con alas, mirada roja intensa y tentáculos afilados
// =========================================================================
function caraCthulhu(cx, cy, dormido) {
  // Ojos carmesí brillantes con ceño feroz
  const ojos = dormido
    ? '<path d="M' + (cx - 21) + ' ' + (cy - 2) + 'L' + (cx - 9) + ' ' + (cy + 3) + 'M' + (cx + 21) + ' ' + (cy - 2) + 'L' + (cx + 9) + ' ' + (cy + 3) + '" ' + SD + '/>'
    : '<polygon points="' + (cx - 23) + ',' + (cy - 6) + ' ' + (cx - 7) + ',' + (cy + 1) + ' ' + (cx - 10) + ',' + (cy + 7) + ' ' + (cx - 22) + ',' + (cy + 3) + '" fill="#ff3b4e" stroke="' + TINTA + '" stroke-width="2.4" stroke-linejoin="miter"/>' +
      '<polygon points="' + (cx + 23) + ',' + (cy - 6) + ' ' + (cx + 7) + ',' + (cy + 1) + ' ' + (cx + 10) + ',' + (cy + 7) + ' ' + (cx + 22) + ',' + (cy + 3) + '" fill="#ff3b4e" stroke="' + TINTA + '" stroke-width="2.4" stroke-linejoin="miter"/>' +
      '<rect x="' + (cx - 16) + '" y="' + (cy - 1) + '" width="2.4" height="5.5" fill="#fff"/>' +
      '<rect x="' + (cx + 13.6) + '" y="' + (cy - 1) + '" width="2.4" height="5.5" fill="#fff"/>';
  // Barba icónica de tentáculos afilados bajo la boca
  const barba = '<g fill="#26a98c" stroke="' + TINTA + '" stroke-width="2.8" stroke-linejoin="miter">' +
    '<polygon points="' + (cx - 15) + ',' + (cy + 10) + ' ' + (cx - 8) + ',' + (cy + 10) + ' ' + (cx - 16) + ',' + (cy + 25) + '"/>' +
    '<polygon points="' + (cx - 7) + ',' + (cy + 10) + ' ' + cx + ',' + (cy + 10) + ' ' + (cx - 5) + ',' + (cy + 27) + '"/>' +
    '<polygon points="' + cx + ',' + (cy + 10) + ' ' + (cx + 7) + ',' + (cy + 10) + ' ' + (cx + 5) + ',' + (cy + 27) + '"/>' +
    '<polygon points="' + (cx + 8) + ',' + (cy + 10) + ' ' + (cx + 15) + ',' + (cy + 10) + ' ' + (cx + 16) + ',' + (cy + 25) + '"/>' +
    '</g>';
  return ojos + barba;
}
function cthulhu(dormido) {
  return svgNormal(
    sombra(70, 115, 40) +
    // Alas membranosas afiladas a los lados
    '<polygon points="44,68 15,52 21,73 16,86 41,86" fill="#1e8a75" ' + S + '/>' +
    '<polygon points="96,68 125,52 119,73 124,86 99,86" fill="#1e8a75" ' + S + '/>' +
    // Tentáculos inferiores puntiagudos con actitud
    '<g fill="#39c9a8" ' + S + '>' +
    '<polygon points="45,84 22,102 36,112 52,96"/>' +
    '<polygon points="95,84 118,102 104,112 88,96"/>' +
    '<polygon points="52,90 42,114 57,114 63,94"/>' +
    '<polygon points="88,90 98,114 83,114 77,94"/>' +
    '<polygon points="62,92 70,115 78,92"/>' +
    '</g>' +
    // Cráneo esculpido angular con crestas sutiles
    '<polygon points="36,58 40,31 58,18 82,18 100,31 104,58 92,84 70,89 48,84" fill="#39c9a8" ' + S + '/>' +
    '<polygon points="48,29 64,23 59,34 45,39" fill="#82f5da" opacity=".7"/>' +
    '<polygon points="84,28 95,36 86,40 78,33" fill="#82f5da" opacity=".45"/>' +
    caraCthulhu(70, 60, dormido) +
    (dormido ? zzz(105, 16) : "")
  );
}
function cthulhuAsomado() {
  return svgAsomado(
    '<polygon points="31,49 34,24 50,14 70,14 86,24 89,49 79,68 60,72 41,68" fill="#39c9a8" ' + S + '/>' +
    '<polygon points="42,23 56,18 52,27 39,31" fill="#82f5da" opacity=".7"/>' +
    caraCthulhu(60, 44, false) +
    '<polygon points="15,69 27,54 37,68 25,72" fill="#39c9a8" ' + S + '/>' +
    '<polygon points="105,69 93,54 83,68 95,72" fill="#39c9a8" ' + S + '/>'
  );
}

// =========================================================================
// 6) CAPI — Capibara estoico / jefe (limpio, sin accesorios en la cabeza)
// =========================================================================
function caraCapi(cx, cy, dormido) {
  // Hocico cuadrado-biselado bien definido
  const hocico = '<polygon points="' +
    (cx - 17) + ',' + (cy + 2) + ' ' + (cx + 17) + ',' + (cy + 2) + ' ' +
    (cx + 14) + ',' + (cy + 22) + ' ' + (cx - 14) + ',' + (cy + 22) +
    '" fill="#8c5a37"/>';
  // Mirada fría / imperturbable con párpados rectos e inclinados
  const ojos = dormido
    ? '<path d="M' + (cx - 24) + ' ' + (cy - 2) + 'L' + (cx - 11) + ' ' + (cy - 2) + 'M' + (cx + 11) + ' ' + (cy - 2) + 'L' + (cx + 24) + ' ' + (cy - 2) + '" ' + SD + '/>'
    : '<polygon points="' + (cx - 25) + ',' + (cy - 6) + ' ' + (cx - 10) + ',' + (cy - 3) + ' ' + (cx - 11) + ',' + (cy + 2) + ' ' + (cx - 24) + ',' + (cy + 1) + '" fill="#f5e6cc" stroke="' + TINTA + '" stroke-width="2.4" stroke-linejoin="miter"/>' +
      '<polygon points="' + (cx + 25) + ',' + (cy - 6) + ' ' + (cx + 10) + ',' + (cy - 3) + ' ' + (cx + 11) + ',' + (cy + 2) + ' ' + (cx + 24) + ',' + (cy + 1) + '" fill="#f5e6cc" stroke="' + TINTA + '" stroke-width="2.4" stroke-linejoin="miter"/>' +
      '<rect x="' + (cx - 19) + '" y="' + (cy - 3.5) + '" width="4.2" height="4.5" fill="' + TINTA + '"/>' +
      '<rect x="' + (cx + 14.8) + '" y="' + (cy - 3.5) + '" width="4.2" height="4.5" fill="' + TINTA + '"/>' +
      '<path d="M' + (cx - 26) + ' ' + (cy - 6) + 'L' + (cx - 9) + ' ' + (cy - 3) + 'M' + (cx + 26) + ' ' + (cy - 6) + 'L' + (cx + 9) + ' ' + (cy - 3) + '" stroke="' + TINTA + '" stroke-width="3.2" stroke-linecap="square"/>';
  // Fosas nasales angulares y boca impasible
  const boca = '<path d="M' + (cx - 6) + ' ' + (cy + 8) + 'l2.5 2M' + (cx + 6) + ' ' + (cy + 8) + 'l-2.5 2M' + cx + ' ' + (cy + 11) + 'v5M' + (cx - 7) + ' ' + (cy + 16) + 'H' + (cx + 7) + '" fill="none" ' + SD + '/>';
  return hocico + ojos + boca;
}
function capi(dormido) {
  return svgNormal(
    sombra(70, 115, 36) +
    // Cuerpo sólido y geométrico
    '<polygon points="40,74 100,74 105,98 94,113 46,113 35,98" fill="#c48c5a" ' + S + '/>' +
    '<polygon points="54,84 86,84 82,108 58,108" fill="#e0b88f"/>' +
    // Patas firmes
    '<polygon points="42,104 61,104 59,114 40,114" fill="#875633" ' + S + '/>' +
    '<polygon points="79,104 98,104 100,114 81,114" fill="#875633" ' + S + '/>' +
    '<polygon points="41,79 30,89 36,98 48,93" fill="#875633" ' + S + '/>' +
    '<polygon points="99,79 110,89 104,98 92,93" fill="#875633" ' + S + '/>' +
    // Orejas barridas hacia atrás + cabeza plana y limpia (sin accesorios)
    '<polygon points="39,34 36,22 50,25 51,36" fill="#875633" ' + S + '/>' +
    '<polygon points="101,34 104,22 90,25 89,36" fill="#875633" ' + S + '/>' +
    '<polygon points="36,49 45,27 95,27 104,49 97,76 70,82 43,76" fill="#c48c5a" ' + S + '/>' +
    '<polygon points="49,31 74,31 63,37 45,37" fill="#e6bc93" opacity=".6"/>' +
    caraCapi(70, 56, dormido) +
    (dormido ? zzz(105, 16) : "")
  );
}
function capiAsomado() {
  return svgAsomado(
    '<polygon points="32,30 29,18 42,21 43,31" fill="#875633" ' + S + '/>' +
    '<polygon points="88,30 91,18 78,21 77,31" fill="#875633" ' + S + '/>' +
    '<polygon points="29,45 37,23 83,23 91,45 84,68 60,72 36,68" fill="#c48c5a" ' + S + '/>' +
    '<polygon points="41,27 63,27 54,33 38,33" fill="#e6bc93" opacity=".6"/>' +
    caraCapi(60, 48, false) +
    '<polygon points="18,60 35,60 37,70 16,70" fill="#875633" ' + S + '/>' +
    '<polygon points="85,60 102,60 104,70 83,70" fill="#875633" ' + S + '/>'
  );
}

// =========================================================================
// PAQUETES Y CATÁLOGO DE MASCOTAS (escalable para agregar más colecciones)
// =========================================================================
export const PAQUETES = [
  { id: "animales", nombre: "Animales" }
];

const POSES_STD = { barra: "tumbado", titulo: "dormido", banner: "tumbado", palabra: "dormido", modulo: "asomado" };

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

export function buscarMascota(id) {
  return MASCOTAS.find(function (m) { return m.id === id; });
}

// Lugares del inicio donde la mascota puede aparecer al azar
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

const TODOS_LUGARES = LUGARES.map(function (l) { return l.id; });

// Si nunca elegiste, sale Tumbadito en cualquier lugar del inicio. Si le diste "Quitar" ({id:"ninguna"}), no sale nadie.
export function mascotaDe(perfil) {
  const m = perfil && perfil.mascota;
  if (m && m.id === "ninguna") { return null; }
  if (m && buscarMascota(m.id)) { return { def: buscarMascota(m.id), lugares: TODOS_LUGARES }; }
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
