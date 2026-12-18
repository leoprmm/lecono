// ===== banners.js: catálogo Pro Max de 14 banners estándar de la tienda =====
// Cada banner es una ilustración SVG multicapa a color (gradientes atmosféricos, iluminación dramática,
// textura sutil y micro-animaciones ligeras en CSS/GPU).
// IMPORTANTE: cada banner usa un prefijo único en sus <defs> para que los gradientes jamás choquen
// cuando los 14 se muestran a la vez en la vitrina de la Tienda.

// Generador determinista (misma semilla = mismo resultado en cada carga)
function azar(semilla) {
  let s = semilla;
  return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// Campo de estrellas nítidas (con destellos ocasionales)
function estrellas(semilla, n, ymax, color, xMin) {
  const r = azar(semilla);
  const c = color || "#ffffff";
  const ini = xMin || 0;
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = Math.round(ini + r() * (1200 - ini));
    const y = Math.round(r() * ymax);
    const rad = (0.55 + r() * 1.45).toFixed(1);
    const op = (0.22 + r() * 0.72).toFixed(2);
    out += '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + c + '" opacity="' + op + '"/>';
    if (r() > 0.93) {
      out += '<path d="M' + (x - 4) + ' ' + y + 'H' + (x + 4) + 'M' + x + ' ' + (y - 4) + 'V' + (y + 4) + '" stroke="' + c + '" stroke-width=".7" opacity="' + (0.35 + r() * 0.45).toFixed(2) + '"/>';
    }
  }
  return out;
}

// Motas luminosas / grano fino atmosférico (GPU-friendly, sin filtros pesados)
function motas(semilla, n, x0, x1, y0, y1, color, maxR) {
  const r = azar(semilla);
  const mr = maxR || 2.1;
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = Math.round(x0 + r() * (x1 - x0));
    const y = Math.round(y0 + r() * (y1 - y0));
    const rad = (0.5 + r() * mr).toFixed(1);
    const op = (0.2 + r() * 0.65).toFixed(2);
    out += '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + color + '" opacity="' + op + '"/>';
  }
  return out;
}

// Envoltura común (preserveAspectRatio="xMidYMid slice" permite que pintarBanner ajuste el foco en móvil)
function envolver(contenido) {
  return '<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + contenido + '</svg>';
}

// =========================================================================
// 1. AJEDREZ (Gratis / Default) — Tablero en penumbra, haz cenital y Rey solitario
// =========================================================================
function svgAjedrez() {
  // Casillas en perspectiva hacia punto de fuga (880, 118)
  let tablero = "";
  const filas = 8, cols = 12;
  const vx = 880, vy = 114;
  for (let f = 0; f < filas; f++) {
    const t0 = Math.pow(f / filas, 1.55);
    const t1 = Math.pow((f + 1) / filas, 1.55);
    const y0 = 166 + t0 * 136;
    const y1 = 166 + t1 * 136;
    const w0 = 360 + t0 * 1240;
    const w1 = 360 + t1 * 1240;
    for (let c = 0; c < cols; c++) {
      if ((f + c) % 2 !== 0) { continue; }
      const u0 = (c / cols) - 0.52;
      const u1 = ((c + 1) / cols) - 0.52;
      const x00 = vx + u0 * w0, x01 = vx + u1 * w0;
      const x10 = vx + u0 * w1, x11 = vx + u1 * w1;
      const dist = Math.abs((x00 + x01) * 0.5 - 880);
      const op = Math.max(0.05, 0.34 - dist / 1450) * (0.45 + t1 * 0.65);
      tablero += '<polygon points="' + x00.toFixed(0) + ',' + y0.toFixed(0) + ' ' + x01.toFixed(0) + ',' + y0.toFixed(0) + ' ' + x11.toFixed(0) + ',' + y1.toFixed(0) + ' ' + x10.toFixed(0) + ',' + y1.toFixed(0) + '" fill="#d6d9e2" opacity="' + op.toFixed(2) + '"/>';
    }
  }
  return envolver(
    '<defs>' +
      '<linearGradient id="aj-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#040508"/><stop offset="56%" stop-color="#0b0d14"/><stop offset="100%" stop-color="#050609"/></linearGradient>' +
      '<linearGradient id="aj-haz" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8e1" stop-opacity=".46"/><stop offset="55%" stop-color="#d4dce8" stop-opacity=".16"/><stop offset="100%" stop-color="#d4dce8" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="aj-piso" cx="73%" cy="80%" r="36%"><stop offset="0%" stop-color="#f8ecc9" stop-opacity=".34"/><stop offset="45%" stop-color="#9ca6bc" stop-opacity=".1"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="aj-rey" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#141720"/><stop offset="58%" stop-color="#2c3242"/><stop offset="86%" stop-color="#bfc7d6"/><stop offset="100%" stop-color="#fff7de"/></linearGradient>' +
      '<linearGradient id="aj-sombra" x1="1" y1="0" x2="0" y2="0"><stop offset="0%" stop-color="#000" stop-opacity=".86"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#aj-bg)"/>' +
    // Plano del tablero + horizonte suave
    '<rect x="0" y="166" width="1200" height="134" fill="#090b10"/>' +
    tablero +
    '<line x1="0" y1="166" x2="1200" y2="166" stroke="#ffffff" stroke-opacity=".08" stroke-width="1"/>' +
    // Charco de luz en el tablero
    '<ellipse cx="882" cy="238" rx="190" ry="44" fill="url(#aj-piso)"/>' +
    // Haz cenital dramático
    '<polygon points="828,-10 936,-10 1045,275 720,275" fill="url(#aj-haz)"/>' +
    '<polygon points="856,-10 908,-10 960,260 805,260" fill="url(#aj-haz)" opacity=".55"/>' +
    // Sombra larga del Rey proyectada hacia la izquierda
    '<polygon points="854,244 892,248 538,284 495,256" fill="url(#aj-sombra)"/>' +
    // Pieza de Rey esculpida (x=882, y=68..248)
    '<g transform="translate(882,0)">' +
      // Base y pedestal con brillo metálico
      '<ellipse cx="0" cy="245" rx="40" ry="9" fill="#0d1017"/>' +
      '<path d="M-36 242 C-36 231 -26 226 -24 218 L-17 154 C-22 149 -24 143 -18 139 L-27 110 C-28 103 -18 98 0 98 C18 98 28 103 27 110 L18 139 C24 143 22 149 17 154 L24 218 C26 226 36 231 36 242 Z" fill="url(#aj-rey)" stroke="#07080c" stroke-width="1.4"/>' +
      // Anillos torneados del cuerpo
      '<ellipse cx="0" cy="142" rx="22" ry="4.5" fill="#1e222e" stroke="#e8e2cc" stroke-opacity=".55" stroke-width="1"/>' +
      '<ellipse cx="0" cy="218" rx="26" ry="5.5" fill="#181b25" stroke="#e8e2cc" stroke-opacity=".4" stroke-width="1"/>' +
      '<ellipse cx="0" cy="233" rx="34" ry="6.5" fill="#13161f" stroke="#f6e7bd" stroke-opacity=".45" stroke-width="1"/>' +
      // Corona + cruz superior
      '<path d="M-21 101 Q0 92 21 101" fill="none" stroke="#fff4d2" stroke-width="1.6" opacity=".75"/>' +
      '<rect x="-4" y="66" width="8" height="32" rx="2" fill="url(#aj-rey)"/>' +
      '<rect x="-14" y="75" width="28" height="7" rx="2" fill="url(#aj-rey)"/>' +
      // Filo de luz cenital en el borde derecho
      '<path d="M25 109 L17 139 M16 154 L23 217 M4 67 V97" stroke="#fff8e1" stroke-width="1.5" stroke-linecap="round" opacity=".82"/>' +
    '</g>' +
    // Polvo flotando dentro del haz
    '<g class="bn-flota">' + motas(101, 22, 760, 995, 18, 240, "#fff4d2", 1.7) + '</g>'
  );
}

// =========================================================================
// 2. HORROR CÓSMICO (Ref 1) — Espacio profundo, planeta azul, tentáculos y fauces blancas
// =========================================================================
function svgHorrorCosmico() {
  return envolver(
    '<defs>' +
      '<linearGradient id="hc-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#02040a"/><stop offset="48%" stop-color="#071124"/><stop offset="100%" stop-color="#030712"/></linearGradient>' +
      '<radialGradient id="hc-neb1" cx="46%" cy="55%" r="44%"><stop offset="0%" stop-color="#36398f" stop-opacity=".42"/><stop offset="55%" stop-color="#191b4c" stop-opacity=".18"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="hc-neb2" cx="72%" cy="32%" r="36%"><stop offset="0%" stop-color="#4e2e82" stop-opacity=".3"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="hc-planeta" cx="35%" cy="32%" r="68%"><stop offset="0%" stop-color="#e8f6ff"/><stop offset="28%" stop-color="#6fa8ff"/><stop offset="68%" stop-color="#223e94"/><stop offset="100%" stop-color="#091130"/></radialGradient>' +
      '<radialGradient id="hc-boca-glow" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#ffffff" stop-opacity=".95"/><stop offset="45%" stop-color="#cfe8ff" stop-opacity=".42"/><stop offset="100%" stop-color="#4d82ff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="hc-piel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3a4c66"/><stop offset="45%" stop-color="#182233"/><stop offset="100%" stop-color="#080d16"/></linearGradient>' +
      '<linearGradient id="hc-tent" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#364a63"/><stop offset="50%" stop-color="#131c2b"/><stop offset="100%" stop-color="#060910"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#hc-bg)"/>' +
    '<rect width="1200" height="300" fill="url(#hc-neb1)"/>' +
    '<rect width="1200" height="300" fill="url(#hc-neb2)"/>' +
    estrellas(202, 115, 295, "#dbeafe", 0) +
    // Tentáculos traseros surgiendo de la oscuridad
    '<g class="bn-oscila" opacity=".78">' +
      '<path d="M510 315 C540 230 620 205 685 155 C725 124 670 65 740 12" fill="none" stroke="#162133" stroke-width="18" stroke-linecap="round"/>' +
      '<path d="M510 315 C540 230 620 205 685 155 C725 124 670 65 740 12" fill="none" stroke="#47607e" stroke-width="3" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M585 -15 C615 58 648 92 618 158 C596 205 660 245 735 280" fill="none" stroke="#121b2b" stroke-width="15" stroke-linecap="round"/>' +
      '<path d="M585 -15 C615 58 648 92 618 158 C596 205 660 245 735 280" fill="none" stroke="#3c5270" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>' +
      '<path d="M440 280 C515 268 575 215 650 226 C720 236 775 260 855 244" fill="none" stroke="#101826" stroke-width="13" stroke-linecap="round"/>' +
    '</g>' +
    // Planeta pequeño iluminado (izquierda de las fauces, visible en desktop y móvil)
    '<g transform="translate(738,188)">' +
      '<circle r="44" fill="#4f8bff" opacity=".18"/>' +
      '<circle r="29" fill="url(#hc-planeta)"/>' +
      // Nubes y continentes sutiles del planeta
      '<path d="M-19 -8 C-9 -14 5 -12 16 -5 C10 1 1 2 -11 0 Z" fill="#ffffff" opacity=".62"/>' +
      '<path d="M-12 9 C-2 5 11 7 21 13 C12 20 -4 21 -14 14 Z" fill="#dbeafe" opacity=".52"/>' +
      '<path d="M-24 2 C-16 0 -8 4 -2 9 C-10 12 -19 10 -24 2 Z" fill="#93c5fd" opacity=".45"/>' +
      '<circle r="29" fill="none" stroke="#bae6fd" stroke-width="1.3" opacity=".65"/>' +
    '</g>' +
    // Tentáculos delanteros abrazando alrededor del planeta
    '<path d="M625 310 C642 232 688 214 720 218 C758 223 796 254 880 286" fill="none" stroke="url(#hc-tent)" stroke-width="16" stroke-linecap="round"/>' +
    '<path d="M628 308 C646 234 690 216 720 220 C754 224 790 250 865 278" fill="none" stroke="#5c789c" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>' +
    '<path d="M668 118 C694 140 698 175 680 202 C666 224 686 262 752 292" fill="none" stroke="url(#hc-tent)" stroke-width="11" stroke-linecap="round"/>' +
    // Cuerpo colosal y cabeza de la entidad cósmica desde la derecha
    '<path d="M1210 -15 L930 -15 C892 26 862 66 802 95 C776 108 776 124 796 130 L852 146 L868 195 L816 226 C842 236 878 232 905 215 L948 188 C995 198 1035 232 1068 310 L1210 310 Z" fill="url(#hc-piel)"/>' +
    // Crestas dorsales y tentáculos craneales hacia arriba-derecha
    '<path d="M845 78 C910 35 975 18 1055 -12 M875 94 C945 55 1020 35 1120 12 M910 112 C988 85 1065 76 1185 68 M950 165 C1030 140 1110 144 1205 170" fill="none" stroke="#475f7d" stroke-width="4" stroke-linecap="round" opacity=".55"/>' +
    '<path d="M978 298 C1002 222 1042 175 1142 140 C1168 130 1192 126 1210 126" fill="none" stroke="#2c3f59" stroke-width="24" stroke-linecap="round"/>' +
    '<path d="M982 295 C1005 224 1044 178 1142 142" fill="none" stroke="#6c87aa" stroke-width="3" stroke-linecap="round" opacity=".5"/>' +
    // Resplandor y FAUCES BLANCAS BRILLANTES con colmillos afilados
    '<g class="bn-pulso">' +
      '<ellipse cx="852" cy="158" rx="84" ry="56" fill="url(#hc-boca-glow)"/>' +
      // Interior luminoso blanco puro de la boca
      '<path d="M786 121 L884 114 L922 86 L902 152 L886 196 L834 222 L846 198 L818 158 Z" fill="#ffffff"/>' +
      // Colmillos superiores oscuros recortando el brillo + colmillos blancos afilados
      '<path d="M784 121 L794 137 L802 122 L813 142 L822 122 L834 146 L844 121 L858 148 L869 119 L885 142 L898 110" fill="none" stroke="#0d1421" stroke-width="3.2" stroke-linejoin="miter"/>' +
      // Hilos luminosos de energía / saliva entre mandíbulas
      '<path d="M830 138 L852 195 M848 136 L866 190 M869 132 L878 184" stroke="#e0f2fe" stroke-width="2" opacity=".88"/>' +
      // Dientes inferiores recortados
      '<path d="M834 222 L844 205 L853 216 L862 197 L872 208 L882 186" fill="none" stroke="#0d1421" stroke-width="2.8"/>' +
    '</g>' +
    // Ojo / brillos estelares cercanos a la entidad
    '<circle cx="942" cy="46" r="2.6" fill="#ffffff"/>' +
    '<path d="M932 46 H952 M942 36 V56" stroke="#ffffff" stroke-width="1.1" opacity=".8"/>'
  );
}

// =========================================================================
// 3. GARGANTUA (Ref 4) — Agujero negro monumental, disco dorado inclinado y borde azul de planeta
// =========================================================================
function svgGargantua() {
  return envolver(
    '<defs>' +
      '<linearGradient id="gg-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#020308"/><stop offset="55%" stop-color="#050812"/><stop offset="100%" stop-color="#09070a"/></linearGradient>' +
      '<radialGradient id="gg-planeta" cx="12%" cy="92%" r="72%"><stop offset="0%" stop-color="#17304d"/><stop offset="58%" stop-color="#2c5f8a"/><stop offset="84%" stop-color="#8ed8ff"/><stop offset="94%" stop-color="#e6f9ff"/><stop offset="100%" stop-color="#7dd3fc" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="gg-atm" cx="22%" cy="95%" r="58%"><stop offset="68%" stop-color="#38bdf8" stop-opacity="0"/><stop offset="86%" stop-color="#7dd3fc" stop-opacity=".42"/><stop offset="93%" stop-color="#e0f7ff" stop-opacity=".85"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="gg-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff8e7" stop-opacity=".95"/><stop offset="32%" stop-color="#f6b95c" stop-opacity=".55"/><stop offset="65%" stop-color="#b45309" stop-opacity=".22"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gg-disco" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#c26214" stop-opacity="0"/><stop offset="18%" stop-color="#f59e0b" stop-opacity=".85"/><stop offset="48%" stop-color="#fffbeb" stop-opacity="1"/><stop offset="82%" stop-color="#f59e0b" stop-opacity=".85"/><stop offset="100%" stop-color="#9a3412" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="gg-lente" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff7d6"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#fffbeb"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#gg-bg)"/>' +
    estrellas(303, 95, 290, "#eef6ff", 0) +
    // Borde curvo azul luminoso del planeta a la izquierda
    '<circle cx="145" cy="495" r="420" fill="url(#gg-atm)"/>' +
    '<circle cx="145" cy="495" r="392" fill="url(#gg-planeta)"/>' +
    '<path d="M-20 218 A392 392 0 0 1 524 306" fill="none" stroke="#e0f7ff" stroke-width="2.6" opacity=".9"/>' +
    '<path d="M-20 213 A397 397 0 0 1 530 304" fill="none" stroke="#7dd3fc" stroke-width="8" opacity=".28"/>' +
    // GARGANTUA (Agujero negro inclinado, centrado en x=905, y=148)
    '<g transform="translate(905,148) rotate(-21)">' +
      // Halo ambiental dorado pulsante
      '<g class="bn-pulso">' +
        '<ellipse cx="0" cy="0" rx="235" ry="74" fill="url(#gg-glow)"/>' +
        '<circle cx="0" cy="0" r="108" fill="url(#gg-glow)" opacity=".55"/>' +
      '</g>' +
      // Lente gravitacional superior e inferior (arcos doblados alrededor de la esfera)
      '<circle cx="0" cy="0" r="78" fill="none" stroke="url(#gg-lente)" stroke-width="11" opacity=".26"/>' +
      '<circle cx="0" cy="0" r="66" fill="none" stroke="url(#gg-lente)" stroke-width="8" opacity=".55"/>' +
      '<circle cx="0" cy="0" r="57" fill="none" stroke="#fff7d6" stroke-width="4" opacity=".82"/>' +
      // Mitad trasera del disco de acreción
      '<ellipse cx="0" cy="-2" rx="245" ry="26" fill="none" stroke="url(#gg-disco)" stroke-width="16" opacity=".6"/>' +
      '<ellipse cx="0" cy="-1" rx="210" ry="18" fill="none" stroke="url(#gg-disco)" stroke-width="8" opacity=".85"/>' +
      // Horizonte de sucesos negro absoluto + anillo de fotones blanco
      '<circle cx="0" cy="0" r="50" fill="#010103"/>' +
      '<circle cx="0" cy="0" r="51" fill="none" stroke="#fffbeb" stroke-width="2.2" opacity=".95"/>' +
      '<circle cx="0" cy="0" r="53.5" fill="none" stroke="#fbbf24" stroke-width="1.2" opacity=".65"/>' +
      // Frente del disco cruzando por delante del agujero negro (banda incandescente)
      '<path d="M-248 2 Q0 24 248 2" fill="none" stroke="url(#gg-disco)" stroke-width="15" stroke-linecap="round" opacity=".92"/>' +
      '<path d="M-218 1 Q0 16 218 1" fill="none" stroke="#fffef5" stroke-width="5.5" stroke-linecap="round" opacity=".96"/>' +
      '<path d="M-185 5 Q0 20 185 5" fill="none" stroke="#fbbf24" stroke-width="2" opacity=".75"/>' +
    '</g>' +
    '<g class="bn-flota">' + motas(309, 18, 690, 1130, 35, 265, "#fde68a", 1.5) + '</g>'
  );
}

// =========================================================================
// 4. ÁNGEL CAÍDO (Ref 3) — Abismo rocoso oscuro, haz dorado y silueta alada cayendo
// =========================================================================
function svgAngelCaido() {
  return envolver(
    '<defs>' +
      '<linearGradient id="ac-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#13100b"/><stop offset="45%" stop-color="#080706"/><stop offset="100%" stop-color="#020203"/></linearGradient>' +
      '<linearGradient id="ac-haz" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8dc" stop-opacity=".95"/><stop offset="28%" stop-color="#e5c37a" stop-opacity=".62"/><stop offset="72%" stop-color="#8c6d36" stop-opacity=".24"/><stop offset="100%" stop-color="#1a1409" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="ac-top" cx="73%" cy="0%" r="48%"><stop offset="0%" stop-color="#fff9e6" stop-opacity=".85"/><stop offset="45%" stop-color="#c99f54" stop-opacity=".3"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ac-roca-l" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#020203"/><stop offset="78%" stop-color="#0d0b08"/><stop offset="100%" stop-color="#4e4028"/></linearGradient>' +
      '<linearGradient id="ac-roca-r" x1="1" y1="0" x2="0" y2="0"><stop offset="0%" stop-color="#020203"/><stop offset="76%" stop-color="#0c0a07"/><stop offset="100%" stop-color="#5a492b"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#ac-bg)"/>' +
    '<rect width="1200" height="300" fill="url(#ac-top)"/>' +
    // Haz de luz dorada cayendo verticalmente por la grieta
    '<g class="bn-pulso">' +
      '<polygon points="815,-10 950,-10 1005,310 755,310" fill="url(#ac-haz)"/>' +
      '<polygon points="846,-10 918,-10 946,310 818,310" fill="url(#ac-haz)" opacity=".75"/>' +
      '<line x1="870" y1="0" x2="862" y2="290" stroke="#fff7d6" stroke-width="2" opacity=".28"/>' +
      '<line x1="896" y1="0" x2="906" y2="285" stroke="#fff7d6" stroke-width="1.6" opacity=".24"/>' +
    '</g>' +
    // Paredes rocosas escarpadas en abismo (izquierda y derecha)
    '<path d="M0 0 H792 L772 34 L790 66 L760 104 L782 146 L748 192 L772 242 L738 300 H0 Z" fill="url(#ac-roca-l)"/>' +
    '<path d="M0 0 H742 L724 44 L746 88 L712 138 L734 186 L698 240 L720 300 H0 Z" fill="#040405" opacity=".88"/>' +
    '<path d="M1200 0 H966 L984 36 L962 74 L992 118 L970 168 L1002 220 L976 268 L1006 300 H1200 Z" fill="url(#ac-roca-r)"/>' +
    '<path d="M1200 0 H1025 L1042 52 L1018 106 L1048 164 L1022 228 L1052 300 H1200 Z" fill="#040405" opacity=".9"/>' +
    // Aristas doradas iluminadas en la roca del abismo
    '<path d="M790 0 L772 34 L790 66 L760 104 L782 146 L748 192 L772 242" fill="none" stroke="#e5c37a" stroke-width="1.5" opacity=".42"/>' +
    '<path d="M966 0 L984 36 L962 74 L992 118 L970 168 L1002 220" fill="none" stroke="#e5c37a" stroke-width="1.5" opacity=".4"/>' +
    // Silueta dramática del Ángel Caído descendiendo dentro del haz (x=882, y=165)
    '<g transform="translate(882,162)">' +
      // Ala izquierda principal desplegada hacia arriba
      '<path d="M-4 4 C-32 -14 -52 -46 -46 -78 C-38 -56 -28 -36 -14 -22 C-24 -44 -28 -68 -18 -86 C-12 -62 -6 -40 2 -22 C-4 -40 -2 -60 8 -74 C8 -50 10 -28 8 -6 Z" fill="#0d0b08" stroke="#f0d594" stroke-width=".9" stroke-opacity=".65"/>' +
      // Plumas secundarias / ala derecha recogida
      '<path d="M6 -2 C18 -18 28 -38 24 -56 C18 -40 12 -24 2 -10 Z" fill="#17130d" stroke="#f0d594" stroke-width=".7" stroke-opacity=".5"/>' +
      '<path d="M-8 10 C-24 18 -36 32 -30 44 C-22 34 -14 26 -4 18 C-14 30 -16 42 -8 48 C-4 36 0 26 6 16 Z" fill="#120f0b" opacity=".9"/>' +
      // Cuerpo cayendo de espaldas con piernas y brazos extendidos
      '<path d="M-2 6 C6 12 18 18 28 14 C36 10 42 0 48 -10 L43 -13 C36 -4 30 4 22 6 C14 7 6 2 0 -4 Z" fill="#0a0806"/>' +
      '<circle cx="-6" cy="14" r="5.5" fill="#0a0806"/>' +
      '<path d="M2 12 C12 22 24 26 36 22 C44 19 52 8 56 -2 L51 -5 C45 5 38 14 28 15 C20 16 12 12 4 6 Z" fill="#14100b" stroke="#e8c87e" stroke-width=".7" stroke-opacity=".55"/>' +
    '</g>' +
    // Motas de polvo dorado flotando en el haz de luz
    '<g class="bn-flota">' + motas(404, 34, 780, 980, 12, 275, "#fff4cf", 1.9) + '</g>'
  );
}

// =========================================================================
// 5. TEMPLO BARROCO (Ref 2) — Mármol oscuro, columnas clásicas, cúpula y velas doradas
// =========================================================================
function svgTemploBarroco() {
  // Generador de columna corintia estriada
  function columna(x, yTop, h, w) {
    let estrias = "";
    for (let i = 1; i < 6; i++) {
      const sx = x + (w * i / 6);
      estrias += '<line x1="' + sx.toFixed(1) + '" y1="' + (yTop + 14) + '" x2="' + sx.toFixed(1) + '" y2="' + (yTop + h - 10) + '" stroke="#171411" stroke-width="1" opacity=".32"/>';
    }
    return '<g>' +
      '<rect x="' + x + '" y="' + yTop + '" width="' + w + '" height="' + h + '" fill="url(#tb-col)"/>' +
      estrias +
      // Capitel ornamentado
      '<rect x="' + (x - 6) + '" y="' + (yTop - 8) + '" width="' + (w + 12) + '" height="10" rx="2" fill="#d9c6a3" stroke="#3b2f21" stroke-width=".8"/>' +
      '<rect x="' + (x - 3) + '" y="' + (yTop + 2) + '" width="' + (w + 6) + '" height="10" fill="#a89068"/>' +
      // Base de mármol
      '<rect x="' + (x - 5) + '" y="' + (yTop + h - 10) + '" width="' + (w + 10) + '" height="10" fill="#b8a382"/>' +
      '<rect x="' + (x - 9) + '" y="' + (yTop + h) + '" width="' + (w + 18) + '" height="10" fill="#2e2925" stroke="#8f7856" stroke-width=".7"/>' +
    '</g>';
  }
  // Grupo de velas con llama parpadeante
  function velas(cx, cy, n) {
    let out = '<g transform="translate(' + cx + ',' + cy + ')">';
    out += '<ellipse cx="0" cy="-14" rx="' + (n * 9) + '" ry="20" fill="url(#tb-vela-glow)" class="bn-vela"/>';
    for (let i = 0; i < n; i++) {
      const vx = (i - (n - 1) / 2) * 7;
      const vh = 10 + ((i * 5) % 9);
      out += '<rect x="' + (vx - 2) + '" y="' + (-vh) + '" width="4" height="' + vh + '" rx="1" fill="#f7e6c4"/>';
      out += '<ellipse cx="' + vx + '" cy="' + (-vh - 4) + '" rx="2.1" ry="4.2" fill="#fff3b0" class="bn-vela"/>';
    }
    out += '<rect x="' + (-n * 4.5) + '" y="0" width="' + (n * 9) + '" height="4" rx="1" fill="#9c7a3e"/>';
    return out + '</g>';
  }
  return envolver(
    '<defs>' +
      '<linearGradient id="tb-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#121010"/><stop offset="50%" stop-color="#1f1b18"/><stop offset="100%" stop-color="#0d0b0a"/></linearGradient>' +
      '<radialGradient id="tb-cupula" cx="58%" cy="8%" r="55%"><stop offset="0%" stop-color="#fff4db" stop-opacity=".68"/><stop offset="45%" stop-color="#b9a07a" stop-opacity=".28"/><stop offset="100%" stop-color="#151210" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="tb-col" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#3a332b"/><stop offset="28%" stop-color="#9e8c72"/><stop offset="68%" stop-color="#eee2c8"/><stop offset="92%" stop-color="#b8a280"/><stop offset="100%" stop-color="#3c3329"/></linearGradient>' +
      '<linearGradient id="tb-piso" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1a1817"/><stop offset="50%" stop-color="#0d0d10"/><stop offset="100%" stop-color="#1b1815"/></linearGradient>' +
      '<radialGradient id="tb-vela-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffdd85" stop-opacity=".85"/><stop offset="55%" stop-color="#d97706" stop-opacity=".28"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="tb-puerta" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c99b49"/><stop offset="55%" stop-color="#694c22"/><stop offset="100%" stop-color="#2b1d0c"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#tb-bg)"/>' +
    // Paneles de mármol oscuro veteado al fondo
    '<path d="M520 75 L560 180 M620 65 L595 190 M1030 60 L1080 205 M1140 80 L1100 210" stroke="#7d8491" stroke-width="1" opacity=".16"/>' +
    // Cúpula barroca en perspectiva + óculo luminoso arriba
    '<ellipse cx="705" cy="18" rx="230" ry="92" fill="url(#tb-cupula)"/>' +
    '<path d="M475 74 A235 88 0 0 1 935 74" fill="none" stroke="#c8b38d" stroke-width="6" opacity=".52"/>' +
    '<path d="M510 56 A198 68 0 0 1 900 56" fill="none" stroke="#e5d5b3" stroke-width="2.5" opacity=".48"/>' +
    '<path d="M555 38 A152 46 0 0 1 855 38" fill="none" stroke="#f5e9ce" stroke-width="2" opacity=".55"/>' +
    // Cornisa monumental superior
    '<rect x="460" y="72" width="740" height="12" fill="#8b7655" opacity=".68"/>' +
    '<rect x="460" y="84" width="740" height="4" fill="#e5d4b1" opacity=".45"/>' +
    // Portal arqueado dorado al fondo (punto focal arquitectónico)
    '<g transform="translate(760,126)">' +
      '<path d="M-48 112 V38 A48 48 0 0 1 48 38 V112 Z" fill="url(#tb-puerta)" stroke="#d9b46c" stroke-width="2.2"/>' +
      '<path d="M-36 112 V42 A36 36 0 0 1 36 42 V112 Z" fill="#3a2711" stroke="#b88b3d" stroke-width="1.2"/>' +
      '<line x1="-22" y1="22" x2="-22" y2="112" stroke="#c99b49" stroke-width="1" opacity=".5"/>' +
      '<line x1="0" y1="8" x2="0" y2="112" stroke="#c99b49" stroke-width="1.2" opacity=".6"/>' +
      '<line x1="22" y1="22" x2="22" y2="112" stroke="#c99b49" stroke-width="1" opacity=".5"/>' +
      // Frontón triangular clásico encima del arco
      '<polygon points="-58,-4 0,-36 58,-4" fill="#9c896c" stroke="#e8d8b8" stroke-width="1.2" opacity=".8"/>' +
    '</g>' +
    // Columnas clásicas en perspectiva (de atrás hacia el frente derecho)
    columna(612, 92, 134, 24) +
    columna(846, 90, 138, 28) +
    columna(912, 80, 152, 36) +
    columna(1018, 62, 178, 52) +
    columna(1126, 46, 198, 56) +
    // Suelo de mármol oscuro pulido con vetas y reflejos de velas
    '<rect x="0" y="236" width="1200" height="64" fill="url(#tb-piso)"/>' +
    '<path d="M460 250 L1200 250 M420 272 L1200 272 M620 236 L520 300 M780 236 L740 300 M920 236 L980 300 M1060 236 L1160 300" stroke="#c8b594" stroke-width=".9" opacity=".2"/>' +
    // Reflejos dorados cálidos en el suelo de mármol
    '<ellipse cx="660" cy="264" rx="52" ry="12" fill="url(#tb-vela-glow)" opacity=".55" class="bn-vela"/>' +
    '<ellipse cx="955" cy="272" rx="95" ry="18" fill="url(#tb-vela-glow)" opacity=".72" class="bn-vela"/>' +
    '<ellipse cx="1115" cy="266" rx="75" ry="14" fill="url(#tb-vela-glow)" opacity=".65" class="bn-vela"/>' +
    // Velas doradas en pedestales
    velas(660, 232, 4) +
    velas(900, 234, 5) +
    velas(982, 246, 4) +
    velas(1122, 234, 5)
  );
}

// =========================================================================
// 6. DARK FANTASY — Castillo gótico en colina, luna azulada gigante, murciélagos y neblina
// =========================================================================
function svgDarkFantasy() {
  function bat(x, y, s) {
    return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M-20 0 C-14 -10 -6 -9 0 -2 C6 -9 14 -10 20 0 C14 -4 8 -2 0 7 C-8 -2 -14 -4 -20 0 Z" fill="#070a14"/>';
  }
  return envolver(
    '<defs>' +
      '<linearGradient id="df-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#050814"/><stop offset="55%" stop-color="#0f1a33"/><stop offset="100%" stop-color="#070b17"/></linearGradient>' +
      '<radialGradient id="df-luna" cx="42%" cy="38%" r="60%"><stop offset="0%" stop-color="#f1f7ff"/><stop offset="65%" stop-color="#b8d0ef"/><stop offset="100%" stop-color="#6b8eb8"/></radialGradient>' +
      '<radialGradient id="df-halo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#93c5fd" stop-opacity=".42"/><stop offset="55%" stop-color="#3b5a8c" stop-opacity=".14"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="df-niebla" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7fa4d4" stop-opacity="0"/><stop offset="60%" stop-color="#7fa4d4" stop-opacity=".22"/><stop offset="100%" stop-color="#050814" stop-opacity=".9"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#df-bg)"/>' +
    estrellas(505, 65, 190, "#dbeafe", 0) +
    // Halo y luna llena azulada/plateada enorme
    '<circle cx="910" cy="112" r="168" fill="url(#df-halo)"/>' +
    '<circle cx="910" cy="112" r="84" fill="url(#df-luna)"/>' +
    // Cráteres lunares sutiles
    '<circle cx="884" cy="96" r="16" fill="#7d9cc4" opacity=".28"/>' +
    '<circle cx="938" cy="126" r="22" fill="#7d9cc4" opacity=".24"/>' +
    '<circle cx="918" cy="80" r="9" fill="#7d9cc4" opacity=".22"/>' +
    // Montañas lejanas en bruma
    '<path d="M0 245 L140 198 L280 228 L440 185 L620 222 L760 194 L940 218 L1110 182 L1200 208 V300 H0 Z" fill="#0c1528" opacity=".82"/>' +
    // Colina oscura escarpada + Castillo Gótico puntiagudo recortado contra la luna
    '<path d="M620 300 Q750 226 912 204 Q1048 214 1185 300 Z" fill="#060912"/>' +
    '<g fill="#060912">' +
      // Cuerpo y murallas del castillo
      '<path d="M812 222 V164 H838 V138 L852 102 L866 138 V152 H888 V112 L904 42 L920 112 V146 H940 V120 L956 76 L972 120 V162 H996 V142 L1008 112 L1020 142 V222 Z"/>' +
      // Agujas secundarias finas
      '<polygon points="824,164 830,124 836,164"/>' +
      '<polygon points="880,152 885,94 890,152"/>' +
      '<polygon points="932,146 937,98 942,146"/>' +
      '<polygon points="982,162 988,118 994,162"/>' +
      // Puente gótico arqueado a la izquierda
      '<path d="M740 242 H822 V252 H740 Z"/>' +
    '</g>' +
    // Ventanitas góticas con leve brillo cálido interior
    '<g fill="#f5c77e" opacity=".82">' +
      '<rect x="901" y="120" width="6" height="14" rx="3"/>' +
      '<rect x="850" y="150" width="4" height="10" rx="2"/>' +
      '<rect x="954" y="138" width="4" height="11" rx="2"/>' +
      '<rect x="874" y="172" width="4" height="9" rx="2"/>' +
      '<rect x="928" y="174" width="4" height="9" rx="2"/>' +
    '</g>' +
    // Murciélagos volando frente a la luna
    '<g class="bn-oscila">' +
      bat(818, 84, 0.78) + bat(854, 62, 0.56) + bat(966, 72, 0.68) + bat(1018, 96, 0.52) + bat(765, 118, 0.48) +
    '</g>' +
    // Neblina nocturna baja
    '<rect x="0" y="210" width="1200" height="90" fill="url(#df-niebla)"/>'
  );
}

// =========================================================================
// 7. ISLA FLOTANTE (Fantasy) — Roca suspendida, nubes al atardecer, árboles y cascadas
// =========================================================================
function svgIslaFlotante() {
  return envolver(
    '<defs>' +
      '<linearGradient id="if-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22173d"/><stop offset="42%" stop-color="#80395c"/><stop offset="76%" stop-color="#e37c52"/><stop offset="100%" stop-color="#f8c37a"/></linearGradient>' +
      '<radialGradient id="if-sol" cx="76%" cy="72%" r="42%"><stop offset="0%" stop-color="#fff4cc" stop-opacity=".78"/><stop offset="55%" stop-color="#f59e56" stop-opacity=".28"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="if-roca" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5a4547"/><stop offset="48%" stop-color="#362834"/><stop offset="100%" stop-color="#1d1522"/></linearGradient>' +
      '<linearGradient id="if-agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d8faff"/><stop offset="45%" stop-color="#67e8f9"/><stop offset="100%" stop-color="#67e8f9" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="if-nube" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd7a8" stop-opacity=".92"/><stop offset="100%" stop-color="#7c3e5e" stop-opacity=".85"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#if-sky)"/>' +
    '<rect width="1200" height="300" fill="url(#if-sol)"/>' +
    estrellas(606, 32, 110, "#ffedd5", 0) +
    // Nubes lejanas cálidas
    '<g fill="url(#if-nube)" opacity=".52">' +
      '<ellipse cx="220" cy="245" rx="190" ry="38"/><ellipse cx="520" cy="260" rx="220" ry="42"/><ellipse cx="1090" cy="246" rx="180" ry="36"/>' +
    '</g>' +
    // Rocas flotantes satélite
    '<g class="bn-flota">' +
      '<polygon points="738,144 762,140 755,168 744,162" fill="url(#if-roca)"/>' +
      '<polygon points="1038,128 1068,124 1058,158 1044,150" fill="url(#if-roca)"/>' +
      '<polygon points="1062,174 1078,172 1072,190" fill="url(#if-roca)"/>' +
    '</g>' +
    // Isla Flotante principal (x=885)
    '<g transform="translate(885,0)">' +
      // Masa rocosa inferior puntiaguda
      '<path d="M-112 118 L-96 154 L-68 168 L-48 208 L-16 196 L6 232 L32 192 L66 198 L94 152 L114 118 Z" fill="url(#if-roca)"/>' +
      // Facetas iluminadas en la roca por el atardecer
      '<path d="M-68 168 L-48 208 L-28 140 Z M6 232 L32 192 L18 134 Z M66 198 L94 152 L60 128 Z" fill="#82565b" opacity=".45"/>' +
      // Pradera superior verde-esmeralda con luz cálida
      '<path d="M-116 118 Q-58 100 0 104 Q62 100 118 118 Q58 128 0 124 Q-62 128 -116 118 Z" fill="#1f6f5b"/>' +
      '<path d="M-108 114 Q-48 101 8 104 Q62 102 108 114" fill="none" stroke="#86efac" stroke-width="2" opacity=".6"/>' +
      // Árboles frondosos en la cima + pequeño templo/torre
      '<g>' +
        '<rect x="-64" y="84" width="6" height="24" fill="#3b2621"/><circle cx="-61" cy="76" r="20" fill="#145345"/><circle cx="-72" cy="82" r="14" fill="#1d6e58"/><circle cx="-50" cy="80" r="15" fill="#2d8a68"/>' +
        '<rect x="44" y="76" width="8" height="32" fill="#3b2621"/><circle cx="48" cy="64" r="24" fill="#134e40"/><circle cx="32" cy="74" r="16" fill="#227960"/><circle cx="66" cy="74" r="17" fill="#349970"/>' +
        '<rect x="-8" y="86" width="16" height="20" fill="#f3dfc1"/><polygon points="-14,86 0,72 14,86" fill="#9c424b"/>' +
      '</g>' +
      // Cascadas cayendo al vacío con animación suave de agua
      '<path d="M-24 120 Q-26 190 -30 296 L-12 296 Q-14 190 -14 120 Z" fill="url(#if-agua)" opacity=".88"/>' +
      '<path d="M20 122 Q22 185 24 292 L35 292 Q32 185 28 122 Z" fill="url(#if-agua)" opacity=".76"/>' +
      '<path class="bn-agua" d="M-20 124 V288 M-16 132 V276 M25 126 V282" stroke="#ffffff" stroke-width="1.8" stroke-dasharray="14 10" stroke-linecap="round" opacity=".82"/>' +
      '<ellipse cx="-20" cy="252" rx="34" ry="12" fill="#e0faff" opacity=".28"/>' +
    '</g>' +
    // Nubes frontales bajas envolviendo la caída
    '<g fill="url(#if-nube)" opacity=".72">' +
      '<ellipse cx="775" cy="285" rx="140" ry="30"/><ellipse cx="995" cy="292" rx="165" ry="34"/><ellipse cx="380" cy="295" rx="200" ry="26"/>' +
    '</g>'
  );
}

// =========================================================================
// 8. ARÁCNIDO — Negro puro alto contraste, telaraña plateada fina, gotas y araña blanca
// =========================================================================
function svgAracnido() {
  const cx = 918, cy = 148, radios = 14, anillos = 7, R = 225;
  const r = azar(707);
  const angs = [];
  for (let i = 0; i < radios; i++) { angs.push((i * 2 * Math.PI / radios) + (r() - 0.5) * 0.08); }
  let hilos = "", espiral = "", gotas = "";
  angs.forEach(function (a) {
    hilos += 'M' + cx + ' ' + cy + 'L' + Math.round(cx + Math.cos(a) * R * 1.45) + ' ' + Math.round(cy + Math.sin(a) * R * 1.15);
  });
  for (let i = 1; i <= anillos; i++) {
    const rad = (R * Math.pow(i / anillos, 1.12));
    for (let k = 0; k < radios; k++) {
      const a1 = angs[k], a2 = angs[(k + 1) % radios];
      const x1 = cx + Math.cos(a1) * rad, y1 = cy + Math.sin(a1) * rad;
      const x2 = cx + Math.cos(a2) * rad, y2 = cy + Math.sin(a2) * rad;
      const am = (a1 + (k === radios - 1 ? a2 + 2 * Math.PI : a2)) / 2;
      const cr = rad * 0.89;
      espiral += 'M' + x1.toFixed(0) + ' ' + y1.toFixed(0) + 'Q' + (cx + Math.cos(am) * cr).toFixed(0) + ' ' + (cy + Math.sin(am) * cr).toFixed(0) + ' ' + x2.toFixed(0) + ' ' + y2.toFixed(0);
      if (i >= 2 && r() > 0.68) {
        const gr = (1.1 + r() * 1.9).toFixed(1);
        gotas += '<circle cx="' + x1.toFixed(0) + '" cy="' + y1.toFixed(0) + '" r="' + gr + '" fill="#f8fafc" opacity="' + (0.45 + r() * 0.5).toFixed(2) + '"/>';
      }
    }
  }
  return envolver(
    '<defs>' +
      '<radialGradient id="ar-glow" cx="76%" cy="50%" r="44%"><stop offset="0%" stop-color="#e2e8f0" stop-opacity=".14"/><stop offset="55%" stop-color="#64748b" stop-opacity=".04"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ar-seda" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#64748b" stop-opacity=".35"/><stop offset="55%" stop-color="#f8fafc" stop-opacity=".85"/><stop offset="100%" stop-color="#94a3b8" stop-opacity=".4"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="#020203"/>' +
    '<rect width="1200" height="300" fill="url(#ar-glow)"/>' +
    // Hilos largos de anclaje cruzando sutilmente hacia la izquierda
    '<path d="M918 148 L220 26 M918 148 L360 288" stroke="#94a3b8" stroke-width=".8" opacity=".22"/>' +
    // Telaraña plateada fina y brillante
    '<g class="bn-oscila">' +
      '<path d="' + hilos + '" fill="none" stroke="url(#ar-seda)" stroke-width="1"/>' +
      '<path d="' + espiral + '" fill="none" stroke="url(#ar-seda)" stroke-width=".9" opacity=".88"/>' +
      gotas +
    '</g>' +
    // Araña blanca estilizada protagonista (en el centro de la telaraña)
    '<g transform="translate(918,148) rotate(-14)">' +
      '<ellipse cx="0" cy="2" rx="34" ry="38" fill="#000000" opacity=".55"/>' +
      // 8 patas articuladas estilizadas (4 izq, 4 der)
      '<g fill="none" stroke="#f8fafc" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M-8 -8 L-28 -32 L-46 -56"/><path d="M-10 -2 L-38 -14 L-60 -20"/>' +
        '<path d="M-10 5 L-38 14 L-58 28"/><path d="M-7 11 L-26 34 L-40 58"/>' +
        '<path d="M8 -8 L28 -32 L46 -56"/><path d="M10 -2 L38 -14 L60 -20"/>' +
        '<path d="M10 5 L38 14 L58 28"/><path d="M7 11 L26 34 L40 58"/>' +
      '</g>' +
      // Abdomen (gota estilizada blanca) + cefalotórax + marca oscura sutil
      '<path d="M0 -4 C12 -4 17 12 12 26 C8 35 -8 35 -12 26 C-17 12 -12 -4 0 -4 Z" fill="#ffffff"/>' +
      '<polygon points="0,7 5,15 0,23 -5,15" fill="#090a0f" opacity=".85"/>' +
      '<circle cx="0" cy="-12" r="9.5" fill="#f1f5f9"/>' +
      '<path d="M-4 -20 L-7 -27 M4 -20 L7 -27" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>' +
    '</g>'
  );
}

// =========================================================================
// 9. TORMENTA NOIR — Skyline B&W reflejado en agua oscura + relámpago animado
// =========================================================================
function svgTormentaNoir() {
  const r = azar(808);
  let edificios = "", ventanas = "", reflejo = "";
  let x = 0;
  while (x < 1200) {
    const w = 26 + Math.floor(r() * 48);
    // Más altos hacia el centro-derecha para una silueta cinematográfica
    const boost = Math.max(0, 1 - Math.abs(x - 620) / 560) * 65;
    const h = Math.round(34 + r() * 78 + boost);
    const top = 198 - h;
    edificios += '<rect x="' + x + '" y="' + top + '" width="' + (w - 1) + '" height="' + h + '" fill="#09090b"/>';
    if (r() > 0.65) {
      const ax = x + Math.round(w / 2);
      edificios += '<line x1="' + ax + '" y1="' + top + '" x2="' + ax + '" y2="' + (top - 16 - Math.round(r() * 20)) + '" stroke="#1f2026" stroke-width="1.4"/>';
    }
    for (let wy = top + 10; wy < 192; wy += 12) {
      for (let wx = x + 6; wx < x + w - 6; wx += 9) {
        if (r() > 0.72) {
          const op = (0.35 + r() * 0.6).toFixed(2);
          ventanas += '<rect x="' + wx + '" y="' + wy + '" width="3.5" height="5" fill="#ffffff" opacity="' + op + '"/>';
          if (r() > 0.45) {
            const ry = 204 + (198 - wy) * 0.72;
            reflejo += '<rect x="' + (wx - 2) + '" y="' + ry.toFixed(0) + '" width="7" height="2" fill="#e5e7eb" opacity="' + (op * 0.36).toFixed(2) + '"/>';
          }
        }
      }
    }
    x += w;
  }
  return envolver(
    '<defs>' +
      '<linearGradient id="tn-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#040406"/><stop offset="52%" stop-color="#191a1f"/><stop offset="100%" stop-color="#0b0b0e"/></linearGradient>' +
      '<linearGradient id="tn-agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#131418"/><stop offset="100%" stop-color="#030305"/></linearGradient>' +
      '<radialGradient id="tn-flash" cx="54%" cy="22%" r="48%"><stop offset="0%" stop-color="#ffffff" stop-opacity=".75"/><stop offset="50%" stop-color="#d4d4d8" stop-opacity=".18"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    '<rect width="1200" height="198" fill="url(#tn-sky)"/>' +
    // Nubes densas de tormenta en blanco y negro
    '<g fill="#23242b" opacity=".78">' +
      '<ellipse cx="180" cy="36" rx="220" ry="44"/><ellipse cx="520" cy="28" rx="260" ry="52"/><ellipse cx="890" cy="34" rx="240" ry="48"/><ellipse cx="1140" cy="42" rx="160" ry="40"/>' +
    '</g>' +
    // Destello y relámpago dramático cortando las nubes (animado cada varios segundos)
    '<g class="bn-rayo">' +
      '<rect width="1200" height="198" fill="url(#tn-flash)"/>' +
      '<path d="M648 0 L622 44 L652 54 L610 108 L636 116 L596 182" fill="none" stroke="#ffffff" stroke-width="11" opacity=".24" stroke-linejoin="miter"/>' +
      '<path d="M648 0 L622 44 L652 54 L610 108 L636 116 L596 182" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linejoin="miter"/>' +
      '<path d="M652 54 L682 88 L670 116 M610 108 L576 136 L584 156" fill="none" stroke="#ffffff" stroke-width="1.6" opacity=".88"/>' +
    '</g>' +
    // Horizonte de ciudad noir + ventanas iluminadas
    edificios + ventanas +
    // Agua oscura con reflejos horizontales y destello del rayo
    '<rect x="0" y="198" width="1200" height="102" fill="url(#tn-agua)"/>' +
    '<line x1="0" y1="198" x2="1200" y2="198" stroke="#ffffff" stroke-opacity=".22" stroke-width="1"/>' +
    reflejo +
    '<g class="bn-rayo" opacity=".6"><ellipse cx="605" cy="242" rx="90" ry="42" fill="url(#tn-flash)"/><path d="M598 202 L614 238 L592 276" fill="none" stroke="#ffffff" stroke-width="4" opacity=".55"/></g>'
  );
}

// =========================================================================
// 10. CYBERPUNK — Callejón lluvioso, neblina morada, neones verticales y reflejos húmedos
// =========================================================================
function svgCyberpunk() {
  const r = azar(909);
  let lluvia = "";
  for (let i = 0; i < 65; i++) {
    const x = Math.round(r() * 1240), y = Math.round(r() * 260), l = 14 + r() * 20;
    lluvia += 'M' + x + ' ' + y + 'l-' + (l * 0.2).toFixed(1) + ' ' + l.toFixed(1);
  }
  return envolver(
    '<defs>' +
      '<linearGradient id="cp-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#090517"/><stop offset="55%" stop-color="#22103f"/><stop offset="100%" stop-color="#090612"/></linearGradient>' +
      '<radialGradient id="cp-haze" cx="72%" cy="62%" r="36%"><stop offset="0%" stop-color="#ec4899" stop-opacity=".48"/><stop offset="48%" stop-color="#7c3aed" stop-opacity=".28"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="cp-piso" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#190d2b"/><stop offset="100%" stop-color="#06040b"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#cp-bg)"/>' +
    '<rect width="1200" height="300" fill="url(#cp-haze)"/>' +
    // Edificios convergentes en perspectiva hacia el callejón (punto de fuga x=870, y=185)
    '<polygon points="0,0 740,0 820,185 0,210" fill="#0d081c"/>' +
    '<polygon points="500,0 750,0 822,185 620,206" fill="#150d2b"/>' +
    '<polygon points="1200,0 995,0 916,185 1200,210" fill="#0d081c"/>' +
    '<polygon points="1110,0 985,0 916,185 1085,204" fill="#170f30"/>' +
    // Siluetas de torres lejanas en la neblina morada
    '<path d="M820 185 V92 H842 V185 M848 185 V68 H876 V185 M882 185 V108 H916 V185" fill="#1f113c" opacity=".9"/>' +
    // Cables eléctricos cruzando el callejón
    '<path d="M560 28 Q840 76 1160 18 M610 56 Q865 98 1190 54 M665 86 Q870 116 1140 84" fill="none" stroke="#07050f" stroke-width="1.8" opacity=".88"/>' +
    // Letreros NEÓN verticales (rosa, cian, ámbar) con halo suave
    '<g class="bn-pulso">' +
      // Letrero rosa izquierda
      '<rect x="708" y="34" width="28" height="106" rx="4" fill="#ff2e93" opacity=".18"/>' +
      '<rect x="712" y="38" width="20" height="98" rx="3" fill="#1f0820" stroke="#ff2e93" stroke-width="2.4"/>' +
      '<path d="M718 54 H726 M722 54 V66 M718 78 H726 M718 90 H726 M718 106 H726 M722 100 V116" stroke="#ff85c0" stroke-width="2.2" stroke-linecap="round"/>' +
      // Letrero cian derecha
      '<rect x="962" y="26" width="32" height="122" rx="4" fill="#00f0ff" opacity=".18"/>' +
      '<rect x="966" y="30" width="24" height="114" rx="3" fill="#061924" stroke="#00f0ff" stroke-width="2.4"/>' +
      '<path d="M973 48 H983 M978 48 V64 M973 78 H983 M973 92 L983 102 M983 92 L973 102 M973 116 H983 M973 128 H983" stroke="#99f6ff" stroke-width="2.2" stroke-linecap="round"/>' +
      // Letrero ámbar fondo
      '<rect x="782" y="76" width="16" height="62" rx="2" fill="#1f1407" stroke="#ffb020" stroke-width="2"/>' +
      '<path d="M787 88 H793 M787 100 H793 M787 114 H793 M787 126 H793" stroke="#fde68a" stroke-width="1.8"/>' +
      // Neón cian pequeño derecha fondo
      '<rect x="932" y="88" width="14" height="52" rx="2" fill="#081a24" stroke="#ec4899" stroke-width="1.8"/>' +
    '</g>' +
    // Pavimento húmedo en perspectiva con reflejos neón
    '<polygon points="0,204 1200,204 1200,300 0,300" fill="url(#cp-piso)"/>' +
    '<polygon points="820,185 916,185 1130,300 590,300" fill="#170c2b"/>' +
    // Reflejos líquidos en el asfalto mojado
    '<g opacity=".65">' +
      '<rect x="695" y="220" width="48" height="72" rx="18" fill="#ff2e93" opacity=".35"/>' +
      '<rect x="780" y="206" width="26" height="66" rx="12" fill="#ffb020" opacity=".32"/>' +
      '<rect x="854" y="198" width="38" height="92" rx="16" fill="#a855f7" opacity=".32"/>' +
      '<rect x="944" y="218" width="54" height="76" rx="20" fill="#00f0ff" opacity=".35"/>' +
      '<path d="M680 236 H760 M705 256 H748 M930 234 H1015 M950 258 H1002 M832 222 H908 M846 248 H895" stroke="#ffffff" stroke-width="1.5" opacity=".4"/>' +
    '</g>' +
    // Lluvia fina diagonal
    '<path d="' + lluvia + '" stroke="#bae6fd" stroke-width="1.1" opacity=".28"/>'
  );
}

// =========================================================================
// 11. CIRCUITOS / PCB — Placa esmeralda muy oscuro, pistas simétricas y pulsos de luz
// =========================================================================
function svgCircuitos() {
  // Pistas simétricas espejadas a partir del chip central (x=600, y=150)
  function lado(dir) {
    const x = function (dx) { return 600 + dir * dx; };
    return (
      '<path d="M' + x(54) + ' 118 H' + x(132) + ' L' + x(168) + ' 82 H' + x(310) + ' L' + x(344) + ' 48 H' + x(570) + '" />' +
      '<path d="M' + x(54) + ' 136 H' + x(168) + ' L' + x(208) + ' 96 H' + x(390) + ' L' + x(432) + ' 138 H' + x(575) + '" />' +
      '<path d="M' + x(54) + ' 150 H' + x(265) + ' L' + x(298) + ' 183 H' + x(468) + ' L' + x(504) + ' 147 H' + x(585) + '" />' +
      '<path d="M' + x(54) + ' 164 H' + x(150) + ' L' + x(194) + ' 208 H' + x(352) + ' L' + x(396) + ' 252 H' + x(565) + '" />' +
      '<path d="M' + x(54) + ' 182 H' + x(118) + ' L' + x(156) + ' 220 H' + x(284) + ' L' + x(322) + ' 258 H' + x(450) + '" />' +
      '<path d="M' + x(220) + ' 82 V30 H' + x(470) + ' M' + x(248) + ' 208 V270 H' + x(512) + '" />'
    );
  }
  const nodosCoords = [
    [132,118],[168,82],[310,82],[344,48],[432,138],[265,150],[298,183],[468,183],
    [194,208],[352,208],[396,252],[220,30],[470,30],[248,270],[512,270],[565,252]
  ];
  let nodos = "";
  nodosCoords.forEach(function (p) {
    [-1, 1].forEach(function (d) {
      const cx = 600 + d * p[0], cy = p[1];
      nodos += '<circle cx="' + cx + '" cy="' + cy + '" r="4.8" fill="#041c11" stroke="#cbd5e1" stroke-width="2"/>' +
               '<circle cx="' + cx + '" cy="' + cy + '" r="1.8" fill="#34d399"/>';
    });
  });
  const pistas = lado(-1) + lado(1);
  return envolver(
    '<defs>' +
      '<radialGradient id="pc-bg" cx="50%" cy="50%" r="65%"><stop offset="0%" stop-color="#052e1b"/><stop offset="65%" stop-color="#02190e"/><stop offset="100%" stop-color="#010e08"/></radialGradient>' +
      '<linearGradient id="pc-chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#090d14"/></linearGradient>' +
      '<pattern id="pc-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#10b981" stroke-width=".5" opacity=".1"/></pattern>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#pc-bg)"/>' +
    '<rect width="1200" height="300" fill="url(#pc-grid)"/>' +
    // Pistas base verde esmeralda brillante
    '<g fill="none" stroke="#0d9468" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".82">' + pistas + '</g>' +
    // Pulsos eléctricos recorriendo las líneas (CSS stroke-dashoffset)
    '<g class="bn-trazo" fill="none" stroke="#6ee7b7" stroke-width="2.4" stroke-dasharray="28 112" stroke-linecap="round" stroke-linejoin="round">' + pistas + '</g>' +
    // Nodos metálicos de soldadura
    nodos +
    // Microchip central con pines metálicos y núcleo brillante
    '<g transform="translate(600,150)">' +
      '<rect x="-56" y="-52" width="112" height="104" rx="8" fill="url(#pc-chip)" stroke="#34d399" stroke-width="1.8"/>' +
      '<rect x="-40" y="-36" width="80" height="72" rx="4" fill="#062216" stroke="#10b981" stroke-width="1.2"/>' +
      '<rect x="-20" y="-18" width="40" height="36" rx="3" fill="#10b981" opacity=".24" class="bn-pulso"/>' +
      '<circle cx="-32" cy="-28" r="2.6" fill="#e2e8f0"/>' +
      // Pines metálicos arriba y abajo
      '<path d="M-36 -52 V-62 M-18 -52 V-62 M0 -52 V-62 M18 -52 V-62 M36 -52 V-62 M-36 52 V62 M-18 52 V62 M0 52 V62 M18 52 V62 M36 52 V62" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>' +
    '</g>'
  );
}

// =========================================================================
// 12. SYNTHWAVE — Rejilla neón magenta, montañas wireframe, skyline y sol cian enorme
// =========================================================================
function svgSynthwave() {
  // Rejilla en perspectiva desde el horizonte y=194 hasta y=300
  let grid = "";
  for (let i = -14; i <= 14; i++) {
    grid += '<line x1="' + (600 + i * 32) + '" y1="194" x2="' + (600 + i * 145) + '" y2="300"/>';
  }
  for (let j = 1; j <= 8; j++) {
    const y = 194 + Math.pow(j / 8, 1.85) * 106;
    grid += '<line x1="0" y1="' + y.toFixed(1) + '" x2="1200" y2="' + y.toFixed(1) + '"/>';
  }
  return envolver(
    '<defs>' +
      '<linearGradient id="sw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#070214"/><stop offset="56%" stop-color="#220842"/><stop offset="100%" stop-color="#4e0c5c"/></linearGradient>' +
      '<linearGradient id="sw-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d8ffff"/><stop offset="45%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#0284c7"/></linearGradient>' +
      '<radialGradient id="sw-sol-glow" cx="50%" cy="54%" r="36%"><stop offset="0%" stop-color="#22d3ee" stop-opacity=".55"/><stop offset="52%" stop-color="#d946ef" stop-opacity=".22"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="sw-reflejo" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#67e8f9" stop-opacity=".75"/><stop offset="60%" stop-color="#22d3ee" stop-opacity=".24"/><stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="sw-sol-clip"><circle cx="600" cy="146" r="82"/></clipPath>' +
    '</defs>' +
    '<rect width="1200" height="194" fill="url(#sw-sky)"/>' +
    '<rect width="1200" height="300" fill="url(#sw-sol-glow)"/>' +
    estrellas(912, 80, 170, "#e9d5ff", 0) +
    // Enorme sol cian con cortes retro horizontales
    '<g class="bn-pulso">' +
      '<circle cx="600" cy="146" r="82" fill="url(#sw-sol)"/>' +
      '<g clip-path="url(#sw-sol-clip)" fill="#220842">' +
        '<rect x="500" y="148" width="200" height="3.5"/><rect x="500" y="159" width="200" height="5"/>' +
        '<rect x="500" y="172" width="200" height="6.5"/><rect x="500" y="186" width="200" height="8"/>' +
      '</g>' +
    '</g>' +
    // Montañas wireframe a ambos lados
    '<g fill="#110426" stroke="#e879f9" stroke-width="1.3" stroke-linejoin="round">' +
      '<polygon points="-10,194 95,112 205,194"/><path d="M95 112 L120 194 M50 150 L150 150 M22 172 L176 172" opacity=".7"/>' +
      '<polygon points="140,194 275,92 410,194"/><path d="M275 92 L292 194 M218 136 L332 136 M180 165 L370 165" opacity=".7"/>' +
      '<polygon points="790,194 925,90 1060,194"/><path d="M925 90 L908 194 M868 136 L982 136 M830 165 L1020 165" opacity=".7"/>' +
      '<polygon points="995,194 1105,110 1210,194"/><path d="M1105 110 L1085 194 M1052 150 L1158 150 M1024 172 L1182 172" opacity=".7"/>' +
    '</g>' +
    // Silueta de rascacielos recortada frente al sol cian
    '<path d="M460 194 V162 H478 V194 M484 194 V144 H504 V194 M510 194 V122 H534 V194 M540 194 V134 H558 V194 M564 194 V104 L574 90 L584 104 V194 M590 194 V118 H614 V194 M620 194 V96 H644 V194 M650 194 V132 H670 V194 M676 194 V148 H698 V194 M704 194 V164 H724 V194" fill="#090214"/>' +
    // Suelo con rejilla neón magenta/morado + reflejo cian central
    '<rect x="0" y="194" width="1200" height="106" fill="#0b021a"/>' +
    '<polygon points="530,194 670,194 790,300 410,300" fill="url(#sw-reflejo)"/>' +
    '<g stroke="#e879f9" stroke-width="1.2" opacity=".72">' + grid + '</g>' +
    '<line x1="0" y1="194" x2="1200" y2="194" stroke="#67e8f9" stroke-width="2.2"/>'
  );
}

// =========================================================================
// 13. SAKURA FUJI — Atardecer violeta-naranja, Monte Fuji reflejado, pagoda, farol y pétalos
// =========================================================================
function svgSakuraFuji() {
  const r = azar(955);
  let petalos = "";
  for (let i = 0; i < 24; i++) {
    const px = Math.round(520 + r() * 640), py = Math.round(25 + r() * 230);
    const rot = Math.round(r() * 180);
    petalos += '<ellipse cx="' + px + '" cy="' + py + '" rx="4.5" ry="2.2" transform="rotate(' + rot + ' ' + px + ' ' + py + ')" fill="#fbcfe8" opacity="' + (0.55 + r() * 0.4).toFixed(2) + '"/>';
  }
  return envolver(
    '<defs>' +
      '<linearGradient id="sf-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e1542"/><stop offset="38%" stop-color="#6d326d"/><stop offset="72%" stop-color="#d86862"/><stop offset="100%" stop-color="#f8b26a"/></linearGradient>' +
      '<linearGradient id="sf-lago" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#cf6f6b"/><stop offset="48%" stop-color="#4e2658"/><stop offset="100%" stop-color="#17102e"/></linearGradient>' +
      '<linearGradient id="sf-fuji" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3f2c5c"/><stop offset="100%" stop-color="#1d1433"/></linearGradient>' +
      '<radialGradient id="sf-farol" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff4bf" stop-opacity=".95"/><stop offset="45%" stop-color="#fb923c" stop-opacity=".42"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    '<rect width="1200" height="202" fill="url(#sf-sky)"/>' +
    // Sol cálido descendiendo detrás del Fuji
    '<circle cx="785" cy="186" r="56" fill="#ffedd5" opacity=".52"/>' +
    // Colinas lejanas
    '<path d="M0 202 Q180 176 380 194 Q520 182 650 202 Z" fill="#2d1b47" opacity=".7"/>' +
    // MONTE FUJI con cumbre nevada
    '<path d="M580 202 Q695 162 752 84 H818 Q875 162 990 202 Z" fill="url(#sf-fuji)"/>' +
    '<path d="M752 84 H818 L836 110 L818 104 L804 118 L788 106 L770 118 L754 105 L736 110 Z" fill="#fff1f2" opacity=".92"/>' +
    // Lago reflejando el cielo y el Monte Fuji
    '<rect x="0" y="202" width="1200" height="98" fill="url(#sf-lago)"/>' +
    '<path d="M605 202 Q705 234 756 284 H814 Q865 234 965 202 Z" fill="#24153d" opacity=".52"/>' +
    '<path d="M756 284 H814 L824 268 L785 274 L746 268 Z" fill="#ffd9d9" opacity=".32"/>' +
    // Ondas sutiles en el agua
    '<path d="M640 218 H930 M680 236 H890 M715 256 H855 M560 228 H620 M940 242 H1040" stroke="#fed7aa" stroke-width="1.2" opacity=".3"/>' +
    // Esquina de templo / pagoda tradicional japonesa a la derecha + farol cálido encendido
    '<g fill="#120b20">' +
      '<path d="M1018 122 Q1090 112 1200 72 V112 H1042 Z"/>' +
      '<path d="M1044 176 Q1112 168 1200 134 V172 H1068 Z"/>' +
      '<rect x="1096" y="112" width="104" height="188"/>' +
      '<rect x="1116" y="182" width="24" height="34" fill="#fb923c" opacity=".35"/>' +
    '</g>' +
    // Farol tradicional colgando del alero con brillo cálido parpadeante
    '<g transform="translate(1056,144)">' +
      '<line x1="0" y1="-22" x2="0" y2="-10" stroke="#1c112e" stroke-width="1.5"/>' +
      '<circle cx="0" cy="4" r="32" fill="url(#sf-farol)" class="bn-vela"/>' +
      '<rect x="-7" y="-8" width="14" height="22" rx="6" fill="#ffedd5" stroke="#ea580c" stroke-width="1.4" class="bn-vela"/>' +
      '<line x1="-6" y1="0" x2="6" y2="0" stroke="#ea580c" stroke-width=".9" opacity=".6"/>' +
      '<line x1="-6" y1="6" x2="6" y2="6" stroke="#ea580c" stroke-width=".9" opacity=".6"/>' +
    '</g>' +
    // Rama de cerezo (sakura) entrando arriba a la derecha + flores rosas
    '<path d="M1200 16 C1110 24 1045 46 958 58 C918 64 888 52 862 42" fill="none" stroke="#1c1026" stroke-width="5.5" stroke-linecap="round"/>' +
    '<g fill="#f9a8d4">' +
      '<circle cx="1032" cy="44" r="10"/><circle cx="1018" cy="52" r="8" fill="#fbcfe8"/>' +
      '<circle cx="964" cy="56" r="9"/><circle cx="946" cy="48" r="7" fill="#fbcfe8"/>' +
      '<circle cx="892" cy="48" r="8"/><circle cx="868" cy="40" r="6" fill="#fbcfe8"/>' +
      '<circle cx="1102" cy="30" r="11"/><circle cx="1126" cy="38" r="9" fill="#fbcfe8"/>' +
    '</g>' +
    // Pétalos de cerezo flotando lentamente
    '<g class="bn-petalo">' + petalos + '</g>'
  );
}

// =========================================================================
// 14. RUINAS VERDES — Rascacielos con musgo y enredaderas, rayos de sol y ciervo sereno
// =========================================================================
function svgRuinasVerdes() {
  // Enredaderas colgando desde los rascacielos
  function enredadera(x, y0, len) {
    return '<path d="M' + x + ' ' + y0 + ' Q' + (x + 6) + ' ' + (y0 + len * 0.35) + ' ' + (x - 3) + ' ' + (y0 + len * 0.7) + ' T' + (x + 2) + ' ' + (y0 + len) + '" fill="none" stroke="#166534" stroke-width="2.2" stroke-linecap="round"/>';
  }
  return envolver(
    '<defs>' +
      '<linearGradient id="rv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#132a28"/><stop offset="48%" stop-color="#2c5950"/><stop offset="100%" stop-color="#142b24"/></linearGradient>' +
      '<linearGradient id="rv-rayo" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3" stop-opacity=".46"/><stop offset="55%" stop-color="#a7f3d0" stop-opacity=".16"/><stop offset="100%" stop-color="#a7f3d0" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="rv-luz" cx="74%" cy="82%" r="28%"><stop offset="0%" stop-color="#fef08a" stop-opacity=".38"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#rv-sky)"/>' +
    // Rascacielos lejanos difuminados en la neblina
    '<g fill="#1c3d37" opacity=".78">' +
      '<path d="M520 300 V88 L565 76 V300 M625 300 V54 H690 V300 M760 300 V98 L810 112 V300 M950 300 V46 H1025 V300"/>' +
    '</g>' +
    // Rascacielos abandonados en primer plano (derruidos, con ventanas vacías)
    '<g fill="#0e221e">' +
      '<path d="M0 300 V72 L78 88 V300 M120 300 V40 L215 62 V300 M688 300 V24 L768 46 V120 L748 134 V300 M1036 300 V18 L1132 42 V300 M1140 300 V76 H1200 V300"/>' +
    '</g>' +
    // Ventanas derruidas dejando pasar luz verde-neblina
    '<g fill="#427a6c" opacity=".45">' +
      '<rect x="706" y="56" width="14" height="20"/><rect x="728" y="56" width="14" height="20"/>' +
      '<rect x="706" y="90" width="14" height="20"/><rect x="1056" y="58" width="18" height="22"/>' +
      '<rect x="1084" y="58" width="18" height="22"/><rect x="1056" y="94" width="18" height="22"/>' +
      '<rect x="1084" y="130" width="18" height="22"/>' +
    '</g>' +
    // Musgo espeso y vegetación reclamando azoteas y fachadas
    '<g fill="#1f6a46">' +
      '<ellipse cx="722" cy="40" rx="44" ry="18"/><ellipse cx="752" cy="54" rx="28" ry="14" fill="#2e8b57"/>' +
      '<ellipse cx="1078" cy="36" rx="54" ry="22"/><ellipse cx="1114" cy="54" rx="34" ry="16" fill="#2e8b57"/>' +
      '<ellipse cx="168" cy="56" rx="52" ry="18"/>' +
    '</g>' +
    enredadera(700, 48, 128) + enredadera(732, 54, 152) + enredadera(756, 62, 110) +
    enredadera(1048, 44, 148) + enredadera(1076, 52, 170) + enredadera(1112, 60, 120) +
    // Rayos de sol diagonales entrando entre los rascacielos hacia el claro del ciervo
    '<g class="bn-pulso">' +
      '<polygon points="755,-10 860,-10 1010,300 805,300" fill="url(#rv-rayo)"/>' +
      '<polygon points="885,-10 965,-10 1075,300 945,300" fill="url(#rv-rayo)" opacity=".7"/>' +
    '</g>' +
    '<rect width="1200" height="300" fill="url(#rv-luz)"/>' +
    // Maleza y suelo cubierto de hierba alta
    '<path d="M0 264 Q240 244 480 262 Q730 246 955 256 Q1090 246 1200 258 V300 H0 Z" fill="#0b1d18"/>' +
    '<path d="M740 264 Q890 248 1030 266" fill="none" stroke="#4ade80" stroke-width="1.6" opacity=".32"/>' +
    // Silueta serena de un ciervo con astas bajo el haz de sol (x=892, y=252)
    '<g transform="translate(892,250)" fill="#071310">' +
      // Cuerpo y patas esbeltas
      '<path d="M-22 -14 C-10 -22 10 -22 20 -15 C24 -12 24 -2 18 2 L19 22 H14 L12 3 L-10 4 L-12 22 H-17 L-16 2 C-22 -1 -26 -8 -22 -14 Z"/>' +
      '<path d="M-15 2 L-20 22 H-24 L-19 0 Z M13 2 L8 22 H4 L9 1 Z"/>' +
      // Cuello erguido y cabeza mirando hacia la izquierda
      '<path d="M-16 -14 L-24 -36 L-34 -37 L-35 -33 L-26 -30 L-22 -12 Z"/>' +
      // Astas ramificadas
      '<path d="M-24 -36 L-29 -50 M-26 -42 L-34 -46 M-22 -36 L-19 -51 M-20 -43 L-13 -47" fill="none" stroke="#071310" stroke-width="1.8" stroke-linecap="round"/>' +
      // Borde de luz solar suave sobre el lomo
      '<path d="M-21 -15 C-10 -22 10 -22 19 -15" fill="none" stroke="#fef08a" stroke-width="1.1" opacity=".55"/>' +
    '</g>' +
    // Esporas / motas iluminadas flotando en los rayos de sol
    '<g class="bn-flota">' + motas(999, 26, 770, 1020, 40, 260, "#fef9c3", 1.8) + '</g>'
  );
}

// =========================================================================
// CATÁLOGO OFICIAL DE 14 BANNERS ESTÁNDAR (foco controla el recorte en móvil)
// =========================================================================
export const BANNERS = [
  { id: "ajedrez",        nombre: "Ajedrez",         precio: 0,   foco: "Max", svg: svgAjedrez() },
  { id: "aracnido",       nombre: "Arácnido",        precio: 140, foco: "Max", svg: svgAracnido() },
  { id: "dark-fantasy",   nombre: "Dark Fantasy",    precio: 160, foco: "Max", svg: svgDarkFantasy() },
  { id: "circuitos",      nombre: "Circuitos / PCB", precio: 160, foco: "Mid", svg: svgCircuitos() },
  { id: "isla-flotante",  nombre: "Isla Flotante",   precio: 180, foco: "Max", svg: svgIslaFlotante() },
  { id: "tormenta-noir",  nombre: "Tormenta Noir",   precio: 180, foco: "Mid", svg: svgTormentaNoir() },
  { id: "cyberpunk",      nombre: "Cyberpunk",       precio: 200, foco: "Max", svg: svgCyberpunk() },
  { id: "synthwave",      nombre: "Synthwave",       precio: 200, foco: "Mid", svg: svgSynthwave() },
  { id: "sakura-fuji",    nombre: "Sakura Fuji",     precio: 220, foco: "Max", svg: svgSakuraFuji() },
  { id: "ruinas-verdes",  nombre: "Ruinas Verdes",   precio: 240, foco: "Max", svg: svgRuinasVerdes() },
  { id: "templo-barroco", nombre: "Templo Barroco",  precio: 280, foco: "Max", svg: svgTemploBarroco() },
  { id: "angel-caido",    nombre: "Ángel Caído",     precio: 300, foco: "Max", svg: svgAngelCaido() },
  { id: "horror-cosmico", nombre: "Horror Cósmico",  precio: 340, foco: "Max", svg: svgHorrorCosmico() },
  { id: "gargantua",      nombre: "Gargantua",       precio: 360, foco: "Max", svg: svgGargantua() }
];

// Banner gratuito por defecto (usado si el usuario no ha elegido otro o tenía uno del catálogo anterior)
export const BANNER_DEFAULT = BANNERS[0].id;

export function buscarBanner(id) {
  return BANNERS.find(function (b) { return b.id === id; }) || null;
}
