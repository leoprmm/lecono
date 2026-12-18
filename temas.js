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

// =========================================================================
// BANNER INTEGRADO DE GRADUATION (1200×300, atardecer pop-surrealista morado/magenta/coral,
// estallido de anillos orbitales, campus estilizado, oso volando al cielo y velo de legibilidad)
// =========================================================================
const BANNER_GRADUATION =
  '<svg viewBox="0 0 1200 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="gr-cielo" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#190836"/>' +
        '<stop offset="32%" stop-color="#5a187d"/>' +
        '<stop offset="60%" stop-color="#c62b82"/>' +
        '<stop offset="84%" stop-color="#ff6648"/>' +
        '<stop offset="100%" stop-color="#ffc14d"/>' +
      '</linearGradient>' +
      '<radialGradient id="gr-estallido" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#ffd43b" stop-opacity=".68"/>' +
        '<stop offset="36%" stop-color="#ff4ca8" stop-opacity=".42"/>' +
        '<stop offset="70%" stop-color="#38d6ff" stop-opacity=".18"/>' +
        '<stop offset="100%" stop-color="#38d6ff" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="gr-velo" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0%" stop-color="#140921" stop-opacity=".78"/>' +
        '<stop offset="44%" stop-color="#140921" stop-opacity=".34"/>' +
        '<stop offset="72%" stop-color="#140921" stop-opacity="0"/>' +
      '</linearGradient>' +
      '<linearGradient id="gr-velo-abajo" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#140921" stop-opacity="0"/>' +
        '<stop offset="65%" stop-color="#140921" stop-opacity=".18"/>' +
        '<stop offset="100%" stop-color="#140921" stop-opacity=".68"/>' +
      '</linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#gr-cielo)"/>' +
    // Estallido central de color + anillos orbitales pop-surrealistas
    '<circle cx="885" cy="168" r="170" fill="url(#gr-estallido)"/>' +
    '<g class="grad-anillos" fill="none">' +
      '<ellipse cx="888" cy="168" rx="195" ry="56" transform="rotate(-18 888 168)" stroke="#38d6ff" stroke-width="3.2" opacity=".72"/>' +
      '<ellipse cx="888" cy="168" rx="152" ry="42" transform="rotate(-18 888 168)" stroke="#ffd43b" stroke-width="2.6" stroke-dasharray="14 9" opacity=".82"/>' +
      '<ellipse cx="888" cy="168" rx="112" ry="30" transform="rotate(14 888 168)" stroke="#ff4ca8" stroke-width="2.8" opacity=".78"/>' +
      '<circle cx="888" cy="168" r="78" stroke="#fff2b2" stroke-width="1.6" stroke-dasharray="5 8" opacity=".55"/>' +
    '</g>' +
    // Nubes estilizadas al atardecer (capas magenta, coral y dorado)
    '<g opacity=".62">' +
      '<path d="M520 225C542 194 588 190 612 206C636 178 686 184 702 212C732 202 768 214 776 236H520Z" fill="#ff9472"/>' +
      '<path d="M980 218C1004 184 1054 182 1080 202C1108 176 1166 184 1196 218V246H980Z" fill="#ff9c6e"/>' +
      '<path d="M120 230C156 198 216 198 248 216C282 186 350 194 374 230Z" fill="#8f2986" opacity=".55"/>' +
    '</g>' +
    // Rayos de estela multicolor detrás del oso volador
    '<g opacity=".82">' +
      '<path d="M776 236L882 128L896 142L808 244Z" fill="#38d6ff"/>' +
      '<path d="M792 246L892 134L908 148L826 254Z" fill="#ff4ca8"/>' +
      '<path d="M812 254L902 142L916 156L846 260Z" fill="#ffd43b"/>' +
    '</g>' +
    // Arquitectura universitaria / campus pop-surrealista al fondo
    '<g stroke="#140921" stroke-width="2.4" stroke-linejoin="round">' +
      // Edificio principal con cúpula y torres a la derecha
      '<path d="M688 300V228H732V208L752 192L772 208V228H814V300Z" fill="#2a114d"/>' +
      '<path d="M796 300V214H838V196C838 174 868 174 868 196V214H908V300Z" fill="#3b176b"/>' +
      '<path d="M894 300V204H938V182L956 164L974 182V204H1018V300Z" fill="#29114b"/>' +
      '<path d="M1006 300V226H1062V210H1118V232H1164V300Z" fill="#1e0b38"/>' +
      '<path d="M560 300V248H628V234H694V300Z" fill="#210d3d"/>' +
      '<path d="M0 300V268H180V256H340V264H564V300Z" fill="#18092c"/>' +
      // Acentos de fachada (arcos y ventanales luminosos amarillo/cian/rosa)
      '<rect x="746" y="218" width="12" height="20" rx="6" fill="#ffd43b" stroke="none"/>' +
      '<rect x="846" y="216" width="14" height="24" rx="7" fill="#38d6ff" stroke="none"/>' +
      '<rect x="820" y="232" width="10" height="16" rx="5" fill="#ff4ca8" stroke="none"/>' +
      '<rect x="876" y="232" width="10" height="16" rx="5" fill="#ffd43b" stroke="none"/>' +
      '<rect x="950" y="198" width="12" height="22" rx="6" fill="#ffd43b" stroke="none"/>' +
      '<rect x="920" y="224" width="10" height="16" rx="5" fill="#38d6ff" stroke="none"/>' +
      '<rect x="982" y="224" width="10" height="16" rx="5" fill="#ff4ca8" stroke="none"/>' +
      '<rect x="1032" y="242" width="10" height="16" rx="4" fill="#ffd43b" stroke="none"/>' +
      '<rect x="1082" y="230" width="10" height="16" rx="4" fill="#38d6ff" stroke="none"/>' +
      // Banderín dorado en la torre alta
      '<path d="M956 164V146L972 152L956 158" fill="#ffd43b" stroke="#140921" stroke-width="1.8"/>' +
    '</g>' +
    // Osito Graduation volando hacia el cielo en diagonal
    '<g class="grad-oso-vuelo" transform="translate(918 96) rotate(-20)">' +
      // Chamarra varsity morada y amarilla con brazos al frente volando
      '<path d="M-16 14C-20 32 -14 48 0 48C14 48 20 32 16 14Z" fill="#6f23db" stroke="#140921" stroke-width="3"/>' +
      '<path d="M-15 16L-28 2L-20 -6L-9 10" fill="#ffd43b" stroke="#140921" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M15 16L28 -4L20 -11L9 10" fill="#ffd43b" stroke="#140921" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M-5 15V46M5 15V46" stroke="#ff4ca8" stroke-width="2.4"/>' +
      // Tenis urbanos
      '<ellipse cx="-9" cy="52" rx="8" ry="5" fill="#fff7f0" stroke="#140921" stroke-width="2.6"/>' +
      '<ellipse cx="9" cy="52" rx="8" ry="5" fill="#fff7f0" stroke="#140921" stroke-width="2.6"/>' +
      // Cabeza y orejas del osito
      '<circle cx="-16" cy="-16" r="7.5" fill="#a6643a" stroke="#140921" stroke-width="2.8"/>' +
      '<circle cx="16" cy="-16" r="7.5" fill="#a6643a" stroke="#140921" stroke-width="2.8"/>' +
      '<ellipse cx="0" cy="-2" rx="20" ry="17" fill="#a6643a" stroke="#140921" stroke-width="3"/>' +
      '<ellipse cx="0" cy="4" rx="9" ry="6.5" fill="#edd0ac"/>' +
      '<ellipse cx="0" cy="1.5" rx="3.2" ry="2.2" fill="#140921"/>' +
      // Ojos pop de alto contraste
      '<circle cx="-8" cy="-5" r="3.4" fill="#fff" stroke="#140921" stroke-width="1.6"/>' +
      '<circle cx="-8" cy="-5" r="1.7" fill="#ff3ea5"/>' +
      '<circle cx="8" cy="-5" r="3.4" fill="#fff" stroke="#140921" stroke-width="1.6"/>' +
      '<circle cx="8" cy="-5" r="1.7" fill="#38d6ff"/>' +
      // Birrete inclinado con borla dorada
      '<path d="M-19 -20L0 -29L19 -20L0 -12Z" fill="#190e2b" stroke="#140921" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M14 -18L20 -8" stroke="#ffd43b" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="20" cy="-7" r="2.2" fill="#ffd43b"/>' +
    '</g>' +
    // Destellos, estrellas y birretes flotantes en baja opacidad
    '<g class="grad-estrellas">' +
      '<path d="M744 58l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#ffd43b" opacity=".9"/>' +
      '<path d="M1066 64l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5Z" fill="#38d6ff" opacity=".9"/>' +
      '<path d="M620 92l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#ff4ca8" opacity=".82"/>' +
      '<circle cx="815" cy="44" r="3" fill="#fff" opacity=".8"/>' +
      '<circle cx="1018" cy="116" r="2.6" fill="#ffd43b" opacity=".8"/>' +
      '<circle cx="690" cy="138" r="2.4" fill="#38d6ff" opacity=".75"/>' +
      // Birretes flotantes sutiles
      '<g transform="translate(658 52) rotate(-14)" opacity=".45">' +
        '<path d="M-13 0L0 -6L13 0L0 6Z" fill="#180a2b" stroke="#ffd43b" stroke-width="1.2"/>' +
        '<path d="M9 1L13 8" stroke="#ffd43b" stroke-width="1.4" stroke-linecap="round"/>' +
      '</g>' +
      '<g transform="translate(1118 118) rotate(12)" opacity=".45">' +
        '<path d="M-11 0L0 -5L11 0L0 5Z" fill="#180a2b" stroke="#ff4ca8" stroke-width="1.2"/>' +
        '<path d="M8 1L11 7" stroke="#ffd43b" stroke-width="1.3" stroke-linecap="round"/>' +
      '</g>' +
    '</g>' +
    // Velo de legibilidad sutil en zona izquierda/inferior (texto y avatar siempre claros)
    '<rect width="1200" height="300" fill="url(#gr-velo)"/>' +
    '<rect width="1200" height="300" fill="url(#gr-velo-abajo)"/>' +
  '</svg>';

// =========================================================================
// MASCOTA EXCLUSIVA DE GRADUATION: GRADUATION BEAR (Osito urbano pop-surrealista)
// Pelaje marrón cálido, chamarra varsity morada/oro, birrete y ojos de alto contraste
// =========================================================================
const G_TINTA = "#140e1f";
const G_S = 'stroke="' + G_TINTA + '" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"';
const G_SD = 'stroke="' + G_TINTA + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';

function birreteOso(cx, cy, esc) {
  const s = esc || 1;
  return '<g transform="translate(' + cx + ' ' + cy + ') rotate(-10) scale(' + s + ')">' +
    '<path d="M-13 2H13L11 10Q0 14 -11 10Z" fill="#1d1130" stroke="' + G_TINTA + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M-26 -1L0 -12L26 -1L0 9Z" fill="#180e29" stroke="' + G_TINTA + '" stroke-width="3.4" stroke-linejoin="round"/>' +
    '<path d="M-19 -1L0 -8.5L19 -1" fill="none" stroke="#ff4ca8" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>' +
    '<path d="M2 0L21 4L24 16" fill="none" stroke="#ffd43b" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="24" cy="17.5" r="3" fill="#ffd43b" stroke="' + G_TINTA + '" stroke-width="1.8"/>' +
  '</g>';
}

function caraGraduationBear(cx, cy, dormido) {
  // Hocico crema/miel definido con nariz oscura y sonrisa segura
  const hocico = '<ellipse cx="' + cx + '" cy="' + (cy + 9) + '" rx="14.5" ry="10.5" fill="#edd0ac"/>' +
    '<ellipse cx="' + cx + '" cy="' + (cy + 5.5) + '" rx="5.2" ry="3.5" fill="' + G_TINTA + '"/>' +
    '<path d="M' + (cx - 2.2) + ' ' + (cy + 4.4) + 'H' + (cx + 1) + '" stroke="#6f5a7a" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path d="M' + cx + ' ' + (cy + 9) + 'v3M' + (cx - 6.5) + ' ' + (cy + 12.5) + 'Q' + cx + ' ' + (cy + 15) + ' ' + (cx + 7.5) + ' ' + (cy + 11.2) + '" fill="none" ' + G_SD + '/>';
  // Ojos urbanos de alto contraste (anillos pop magenta/cian + ceja firme)
  const ojos = dormido
    ? '<path d="M' + (cx - 19) + ' ' + (cy - 2) + 'Q' + (cx - 13.5) + ' ' + (cy + 2.5) + ' ' + (cx - 8) + ' ' + (cy - 2) +
      'M' + (cx + 8) + ' ' + (cy - 2) + 'Q' + (cx + 13.5) + ' ' + (cy + 2.5) + ' ' + (cx + 19) + ' ' + (cy - 2) +
      '" fill="none" stroke="' + G_TINTA + '" stroke-width="3" stroke-linecap="round"/>'
    : '<path d="M' + (cx - 20.5) + ' ' + (cy - 8.5) + 'L' + (cx - 8.5) + ' ' + (cy - 6.5) +
      'M' + (cx + 8.5) + ' ' + (cy - 6.5) + 'L' + (cx + 20.5) + ' ' + (cy - 8.5) + '" stroke="' + G_TINTA + '" stroke-width="2.8" stroke-linecap="round"/>' +
      '<circle cx="' + (cx - 14) + '" cy="' + (cy - 1.5) + '" r="6" fill="#fff" stroke="' + G_TINTA + '" stroke-width="2.6"/>' +
      '<circle cx="' + (cx + 14) + '" cy="' + (cy - 1.5) + '" r="6" fill="#fff" stroke="' + G_TINTA + '" stroke-width="2.6"/>' +
      '<circle cx="' + (cx - 14) + '" cy="' + (cy - 1.5) + '" r="3.4" fill="#ff3ea5"/>' +
      '<circle cx="' + (cx + 14) + '" cy="' + (cy - 1.5) + '" r="3.4" fill="#38d6ff"/>' +
      '<circle cx="' + (cx - 14) + '" cy="' + (cy - 1.5) + '" r="1.6" fill="' + G_TINTA + '"/>' +
      '<circle cx="' + (cx + 14) + '" cy="' + (cy - 1.5) + '" r="1.6" fill="' + G_TINTA + '"/>' +
      '<circle cx="' + (cx - 15.6) + '" cy="' + (cy - 3.2) + '" r="1.1" fill="#fff"/>' +
      '<circle cx="' + (cx + 12.4) + '" cy="' + (cy - 3.2) + '" r="1.1" fill="#fff"/>';
  return hocico + ojos;
}

function graduationBearTumbado(dormido) {
  return '<svg viewBox="0 0 140 124" aria-hidden="true">' +
    '<ellipse cx="70" cy="115" rx="36" ry="5.5" fill="#000" opacity=".28"/>' +
    // Chamarra varsity urbana (cuerpo morado + mangas amarillo oro + franja magenta)
    '<path d="M40 78C37 99 47 111 70 111C93 111 103 99 100 78C96 67 44 67 40 78Z" fill="#6f23db" ' + G_S + '/>' +
    '<path d="M64 73V109M76 73V109" stroke="#ff4ca8" stroke-width="2.4" opacity=".9"/>' +
    '<path d="M53 74Q70 81 87 74" fill="none" stroke="#ffd43b" stroke-width="3.2" stroke-linecap="round"/>' +
    // Parche "G" dorado en el pecho
    '<circle cx="57" cy="91" r="6" fill="#ffd43b" stroke="' + G_TINTA + '" stroke-width="2"/>' +
    '<path d="M59.5 89.2A3 3 0 1 0 59.5 92.8H57" fill="none" stroke="' + G_TINTA + '" stroke-width="1.8" stroke-linecap="round"/>' +
    // Mangas doradas varsity + manitas de oso
    '<ellipse cx="40" cy="89" rx="9" ry="6.2" transform="rotate(24 40 89)" fill="#ffd43b" ' + G_S + '/>' +
    '<ellipse cx="100" cy="89" rx="9" ry="6.2" transform="rotate(-24 100 89)" fill="#ffd43b" ' + G_S + '/>' +
    // Tenis urbanos blancos con suela dorada y acento magenta
    '<ellipse cx="51" cy="109" rx="11" ry="6.4" fill="#fff7f0" ' + G_S + '/>' +
    '<ellipse cx="89" cy="109" rx="11" ry="6.4" fill="#fff7f0" ' + G_S + '/>' +
    '<path d="M44 108h8M88 108h8" stroke="#ff4ca8" stroke-width="2.4" stroke-linecap="round"/>' +
    // Orejas redondas de oso + cabeza marrón cálido
    '<circle cx="44" cy="36" r="10.5" fill="#a46238" ' + G_S + '/>' +
    '<circle cx="44" cy="36" r="5" fill="#d9a16c"/>' +
    '<circle cx="96" cy="36" r="10.5" fill="#a46238" ' + G_S + '/>' +
    '<circle cx="96" cy="36" r="5" fill="#d9a16c"/>' +
    '<ellipse cx="70" cy="56" rx="32" ry="26" fill="#a46238" ' + G_S + '/>' +
    '<path d="M84 35C94 40 99 50 97 65C100 61 101 56 101 53C101 41 94 35 84 35Z" fill="#854a26" opacity=".5"/>' +
    caraGraduationBear(70, 56, dormido) +
    birreteOso(69, 25, 1) +
    // Destellos pop-surrealistas sutiles
    '<path d="M18 46l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#38d6ff" opacity=".9"/>' +
    '<circle cx="120" cy="56" r="2.4" fill="#ff4ca8" opacity=".85"/>' +
    (dormido ? '<path d="M104 26h8l-8 8.5h8M115 16h6l-6 6.5h6" fill="none" stroke="#ffd43b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' : '') +
  '</svg>';
}

function graduationBearAsomado() {
  return '<svg viewBox="0 0 120 76" aria-hidden="true">' +
    '<path d="M36 62Q60 67 84 62L80 71Q60 74 40 71Z" fill="#6f23db" stroke="' + G_TINTA + '" stroke-width="2.8" stroke-linejoin="round"/>' +
    '<path d="M44 65Q60 69 76 65" fill="none" stroke="#ffd43b" stroke-width="2.4" stroke-linecap="round"/>' +
    '<circle cx="36" cy="30" r="9.5" fill="#a46238" ' + G_S + '/>' +
    '<circle cx="36" cy="30" r="4.5" fill="#d9a16c"/>' +
    '<circle cx="84" cy="30" r="9.5" fill="#a46238" ' + G_S + '/>' +
    '<circle cx="84" cy="30" r="4.5" fill="#d9a16c"/>' +
    '<ellipse cx="60" cy="48" rx="29.5" ry="23.5" fill="#a46238" ' + G_S + '/>' +
    caraGraduationBear(60, 48, false) +
    birreteOso(59, 19, 0.88) +
    '<ellipse cx="26" cy="66" rx="10" ry="6.2" fill="#ffd43b" ' + G_S + '/>' +
    '<ellipse cx="94" cy="66" rx="10" ry="6.2" fill="#ffd43b" ' + G_S + '/>' +
  '</svg>';
}

const MASCOTA_GRADUATION = {
  id: "graduation-bear",
  nombre: "Graduation Bear",
  especie: "Osito Graduation",
  paquete: "especiales",
  temaId: "graduation",
  poses: {
    tumbado: graduationBearTumbado(false),
    dormido: graduationBearTumbado(true),
    asomado: graduationBearAsomado()
  },
  usa: { barra: "tumbado", titulo: "dormido", banner: "tumbado", palabra: "asomado", inicio: "dormido", modulo: "asomado" }
};

// Vista previa de Graduation para la tienda
const PREVIEW_GRADUATION =
  '<svg viewBox="0 0 420 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs>' +
      '<linearGradient id="pg-cielo" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#190836"/>' +
        '<stop offset="45%" stop-color="#6b1d8c"/>' +
        '<stop offset="78%" stop-color="#d43284"/>' +
        '<stop offset="100%" stop-color="#ff8c4a"/>' +
      '</linearGradient>' +
    '</defs>' +
    '<rect width="420" height="130" fill="url(#pg-cielo)"/>' +
    // Anillos orbitales + estallido de color
    '<ellipse cx="306" cy="72" rx="88" ry="26" transform="rotate(-18 306 72)" fill="none" stroke="#38d6ff" stroke-width="2.2" opacity=".82"/>' +
    '<ellipse cx="306" cy="72" rx="64" ry="18" transform="rotate(-18 306 72)" fill="none" stroke="#ffd43b" stroke-width="1.8" stroke-dasharray="7 5" opacity=".88"/>' +
    '<ellipse cx="306" cy="72" rx="46" ry="13" transform="rotate(14 306 72)" fill="none" stroke="#ff4ca8" stroke-width="1.8" opacity=".8"/>' +
    // Estela multicolor del osito
    '<path d="M256 112L308 56L316 64L272 118Z" fill="#38d6ff" opacity=".82"/>' +
    '<path d="M266 118L314 60L322 68L282 122Z" fill="#ff4ca8" opacity=".88"/>' +
    '<path d="M278 122L320 65L327 72L294 126Z" fill="#ffd43b" opacity=".88"/>' +
    // Campus estilizado en la base
    '<path d="M210 130V98H246V88L258 78L270 88V98H298V86C298 76 314 76 314 86V98H348V90H384V104H420V130Z" fill="#1e0b3a" stroke="#12061f" stroke-width="1.8"/>' +
    '<rect x="255" y="96" width="6" height="12" rx="3" fill="#ffd43b"/>' +
    '<rect x="303" y="94" width="6" height="13" rx="3" fill="#38d6ff"/>' +
    '<rect x="360" y="104" width="6" height="10" rx="2" fill="#ff4ca8"/>' +
    // Mini osito volando
    '<g transform="translate(322 44) rotate(-20) scale(.62)">' +
      '<path d="M-14 14C-16 28 -11 40 0 40C11 40 16 28 14 14Z" fill="#6f23db" stroke="#140921" stroke-width="3"/>' +
      '<circle cx="-13" cy="-13" r="6" fill="#a6643a" stroke="#140921" stroke-width="2.5"/>' +
      '<circle cx="13" cy="-13" r="6" fill="#a6643a" stroke="#140921" stroke-width="2.5"/>' +
      '<ellipse cx="0" cy="-2" rx="17" ry="14" fill="#a6643a" stroke="#140921" stroke-width="3"/>' +
      '<ellipse cx="0" cy="3" rx="7" ry="5" fill="#edd0ac"/>' +
      '<path d="M-16 -17L0 -24L16 -17L0 -10Z" fill="#190e2b" stroke="#140921" stroke-width="2.2"/>' +
      '<path d="M12 -15L17 -6" stroke="#ffd43b" stroke-width="2.2" stroke-linecap="round"/>' +
    '</g>' +
    // Estrellitas pop
    '<path d="M236 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#ffd43b"/>' +
    '<circle cx="386" cy="36" r="2.2" fill="#38d6ff"/>' +
    // Mini tarjeta UI Graduation con alto contraste y sombra pop
    '<g transform="translate(20 26)">' +
      '<rect x="5" y="5" width="144" height="50" rx="10" fill="#090311"/>' +
      '<rect x="0" y="0" width="144" height="50" rx="10" fill="#1f1036" stroke="#ff4ca8" stroke-width="2.2"/>' +
      '<rect x="0" y="0" width="8" height="50" rx="4" fill="#ffd43b"/>' +
      '<rect x="18" y="13" width="76" height="6.5" rx="3" fill="#fff8f2"/>' +
      '<rect x="18" y="27" width="48" height="4.5" rx="2" fill="#e2b8dc"/>' +
      '<circle cx="114" cy="25" r="4" fill="#ff4ca8"/><circle cx="127" cy="25" r="4" fill="#38d6ff"/>' +
    '</g>' +
  '</svg>';

// Generador de vistas previas limpias (420×130) para temas base, Super Rare y Legendary
function previewTemaUI(o) {
  const r = o.radio !== undefined ? o.radio : 10;
  const gradId = "pt-" + o.id;
  const extra = o.win95
    ? '<rect x="18" y="20" width="212" height="86" fill="#c0c0c0" stroke="#ffffff" stroke-width="2"/>' +
      '<path d="M18 106H230V20" fill="none" stroke="#404040" stroke-width="2"/>' +
      '<rect x="22" y="24" width="204" height="18" fill="#000080"/>' +
      '<rect x="28" y="30" width="66" height="6" fill="#ffffff"/>' +
      '<rect x="208" y="27" width="14" height="12" fill="#c0c0c0" stroke="#404040" stroke-width="1"/>' +
      '<rect x="28" y="50" width="120" height="8" fill="#1842b8"/>' +
      '<rect x="28" y="66" width="168" height="6" fill="#555555"/>' +
      '<rect x="28" y="82" width="58" height="16" fill="#c0c0c0" stroke="#404040" stroke-width="1.5"/>' +
      '<rect x="260" y="30" width="136" height="68" fill="#008080" stroke="#ffffff" stroke-width="2"/>' +
      '<rect x="274" y="44" width="38" height="38" fill="#ffd84d" stroke="#000000" stroke-width="2"/>' +
      '<rect x="326" y="44" width="54" height="12" fill="#ffffff"/>' +
      '<rect x="326" y="64" width="38" height="10" fill="#c0c0c0"/>'
    : (o.corazones
      ? '<g fill="#ff6aa8" opacity=".28">' +
          '<path d="M324 38c0-7 9-10 13-3 4-7 13-4 13 3 0 9-13 17-13 17s-13-8-13-17z"/>' +
          '<path d="M366 78c0-5 7-7 10-2 3-5 10-3 10 2 0 7-10 13-10 13s-10-6-10-13z"/>' +
          '<path d="M278 86c0-4 5-6 8-2 2-4 8-2 8 2 0 5-8 10-8 10s-8-5-8-10z"/>' +
        '</g>'
      : '') +
      '<g transform="translate(22 22)">' +
        '<rect x="0" y="0" width="206" height="86" rx="' + r + '" fill="' + o.card + '" stroke="' + o.borde + '" stroke-width="1.8"/>' +
        '<rect x="16" y="18" width="96" height="9" rx="4" fill="' + o.texto + '"/>' +
        '<rect x="16" y="35" width="142" height="5.5" rx="2.5" fill="' + o.suave + '" opacity=".75"/>' +
        '<rect x="16" y="47" width="112" height="5.5" rx="2.5" fill="' + o.suave + '" opacity=".5"/>' +
        '<rect x="16" y="62" width="64" height="14" rx="' + Math.min(r, 7) + '" fill="' + o.acento + '"/>' +
        '<circle cx="176" cy="24" r="6" fill="' + o.acento + '"/>' +
        '<circle cx="176" cy="42" r="4.5" fill="' + o.acento2 + '" opacity=".85"/>' +
      '</g>' +
      '<g transform="translate(250 30)">' +
        '<rect x="0" y="0" width="146" height="32" rx="' + r + '" fill="' + o.card + '" stroke="' + o.borde + '" stroke-width="1.4" opacity=".92"/>' +
        '<rect x="14" y="12" width="76" height="7" rx="3.5" fill="' + o.texto + '" opacity=".88"/>' +
        '<circle cx="126" cy="16" r="6" fill="' + o.acento2 + '"/>' +
        '<rect x="0" y="42" width="146" height="28" rx="' + r + '" fill="' + o.card + '" stroke="' + o.borde + '" stroke-width="1.4" opacity=".82"/>' +
        '<rect x="14" y="53" width="94" height="6" rx="3" fill="' + o.suave + '" opacity=".8"/>' +
      '</g>';

  return '<svg viewBox="0 0 420 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + o.bg1 + '"/><stop offset="100%" stop-color="' + o.bg2 + '"/>' +
    '</linearGradient></defs>' +
    '<rect width="420" height="130" fill="url(#' + gradId + ')"/>' +
    (o.grid ? '<path d="M0 32H420M0 64H420M0 96H420M60 0V130M120 0V130M180 0V130M240 0V130M300 0V130M360 0V130" stroke="' + o.grid + '" stroke-width="1" opacity=".28"/>' : '') +
    extra +
  '</svg>';
}

// ===== CATÁLOGO COMPLETO DE TEMAS (organizados por rareza: Poor → Super Rare → Legendary → Especial) =====
export const TEMAS_TIENDA = [
  // ---- POOR (Temas gratuitos / base) ----
  {
    id: "negro",
    nombre: "Negro",
    rareza: "poor",
    descripcion: "HUD táctico minimalista en negro puro y alto contraste.",
    precio: 0,
    preview: previewTemaUI({ id: "negro", bg1: "#070707", bg2: "#131316", grid: "#2a2a30", card: "#121214", borde: "#2f2f36", acento: "#f5f5f5", acento2: "#71717a", texto: "#fafafa", suave: "#a1a1aa", radio: 6 })
  },
  {
    id: "og",
    nombre: "OG",
    rareza: "poor",
    descripcion: "Estilo clásico glassmorphism azul nocturno con destellos suaves.",
    precio: 0,
    preview: previewTemaUI({ id: "og", bg1: "#0f172a", bg2: "#1e293b", card: "#182235", borde: "#38bdf8", acento: "#38bdf8", acento2: "#818cf8", texto: "#f8fafc", suave: "#94a3b8", radio: 12 })
  },
  {
    id: "dracula",
    nombre: "Dracula",
    rareza: "rare",
    descripcion: "Oscuro vampírico en púrpura profundo y acentos carmesí.",
    precio: 0,
    preview: previewTemaUI({ id: "dracula", bg1: "#0b0510", bg2: "#1d0b24", card: "#160a1e", borde: "#c026d3", acento: "#f43f5e", acento2: "#a855f7", texto: "#fdf4ff", suave: "#c4b5fd", radio: 10 })
  },
  {
    id: "panda",
    nombre: "Panda",
    rareza: "poor",
    descripcion: "Blanco y negro de alto contraste limpio y directo.",
    precio: 0,
    preview: previewTemaUI({ id: "panda", bg1: "#000000", bg2: "#18181b", card: "#ffffff", borde: "#d4d4d8", acento: "#111111", acento2: "#52525b", texto: "#09090b", suave: "#71717a", radio: 10 })
  },
  {
    id: "blanco",
    nombre: "Blanco",
    rareza: "poor",
    descripcion: "Interfaz clara luminosa con tipografía nítida.",
    precio: 0,
    preview: previewTemaUI({ id: "blanco", bg1: "#f8fafc", bg2: "#e2e8f0", card: "#ffffff", borde: "#cbd5e1", acento: "#111827", acento2: "#64748b", texto: "#0f172a", suave: "#64748b", radio: 10 })
  },
  {
    id: "obsidiana",
    nombre: "Obsidiana",
    rareza: "poor",
    descripcion: "Carbón mate suave para sesiones largas sin fatiga visual.",
    precio: 0,
    preview: previewTemaUI({ id: "obsidiana", bg1: "#141416", bg2: "#1f1f24", card: "#1c1c21", borde: "#34343d", acento: "#e4e4e7", acento2: "#a1a1aa", texto: "#f4f4f5", suave: "#a1a1aa", radio: 10 })
  },
  {
    id: "matrix",
    nombre: "Matrix",
    rareza: "super-rare",
    descripcion: "Terminal fósforo verde sobre rejilla oscura.",
    precio: 0,
    preview: previewTemaUI({ id: "matrix", bg1: "#020a04", bg2: "#05190a", grid: "#16a34a", card: "#041208", borde: "#22c55e", acento: "#22c55e", acento2: "#4ade80", texto: "#bbf7d0", suave: "#4ade80", radio: 4 })
  },

  // ---- SUPER RARE ----
  {
    id: "pixel",
    nombre: "PIXEL",
    rareza: "super-rare",
    descripcion: "Estética retro de escritorio clásico con biseles y ventanas 16-bit.",
    precio: 0,
    preview: previewTemaUI({ id: "pixel", bg1: "#d9d8d0", bg2: "#b8b7ae", win95: true })
  },

  // ---- LEGENDARY ----
  {
    id: "mena",
    nombre: "Mena",
    rareza: "legendary",
    descripcion: "Romántico luminoso en tonos rosa pastel, acentos cereza y detalles de corazón.",
    precio: 0,
    preview: previewTemaUI({ id: "mena", bg1: "#fff5f9", bg2: "#ffd9ea", card: "#ffffff", borde: "#f9a8d4", acento: "#ec4899", acento2: "#f472b6", texto: "#500724", suave: "#9d174d", radio: 14, corazones: true })
  },

  // ---- ESPECIAL (Paquete completo: UI + Banner + Mascota exclusiva) ----
  {
    id: "dune",
    nombre: "Dune",
    rareza: "especial",
    etiqueta: "Banner + Mascota",
    descripcion: "UI de Arrakis, banner animado del desierto y mascota exclusiva Shai-Hulud.",
    precio: 0, // gratis temporalmente para probar
    preview: PREVIEW_DUNE,
    banner: { svg: BANNER_DUNE, foco: "Max" },
    mascota: MASCOTA_DUNE
  },
  {
    id: "graduation",
    nombre: "Graduation",
    rareza: "especial",
    etiqueta: "Banner + Mascota",
    descripcion: "Estética pop-surrealista al atardecer, banner animado del oso volador y mascota exclusiva Graduation Bear.",
    precio: 0, // gratis temporalmente para probar
    preview: PREVIEW_GRADUATION,
    banner: { svg: BANNER_GRADUATION, foco: "Max" },
    mascota: MASCOTA_GRADUATION
  },
  {
    id: "namek",
    nombre: "Namek",
    rareza: "especial",
    etiqueta: "Especial · Cel-Shading",
    descripcion: "Estética manga/anime noventero estilo Toriyama: tinta negra marcada, cel-shading duro, cielo de Namek y Esferas del Dragón.",
    precio: 0, // gratis temporalmente para probar
    preview:
      '<svg viewBox="0 0 420 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="pn-cielo" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#0a2b34"/>' +
            '<stop offset="48%" stop-color="#196b64"/>' +
            '<stop offset="82%" stop-color="#68c959"/>' +
            '<stop offset="100%" stop-color="#b8ef72"/>' +
          '</linearGradient>' +
          '<pattern id="pn-trama" width="6" height="6" patternUnits="userSpaceOnUse">' +
            '<circle cx="2" cy="2" r="1.1" fill="#040b0e"/>' +
          '</pattern>' +
        '</defs>' +
        '<rect width="420" height="130" fill="url(#pn-cielo)"/>' +
        '<rect width="420" height="60" fill="url(#pn-trama)" opacity=".14"/>' +
        // Islas y acantilados clásicos de Namek (tinta negra marcada)
        '<path d="M206 130V96L222 86H258L272 98V130Z" fill="#d9c698" stroke="#040b0e" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M220 86H258L264 93H215Z" fill="#22b8cf" stroke="#040b0e" stroke-width="2"/>' +
        '<path d="M286 130V88L306 74H372L394 86L420 92V130Z" fill="#c7ad7c" stroke="#040b0e" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<path d="M300 74H374L394 86L368 92H292Z" fill="#1da8c4" stroke="#040b0e" stroke-width="2.2" stroke-linejoin="round"/>' +
        // Árboles Ajisa esféricos azules de Namek
        '<g stroke="#040b0e" stroke-width="2.2" stroke-linecap="round">' +
          '<line x1="336" y1="76" x2="336" y2="44"/><circle cx="336" cy="40" r="10" fill="#1d8fe1"/>' +
          '<line x1="354" y1="78" x2="354" y2="52"/><circle cx="354" cy="48" r="8" fill="#26a9e0"/>' +
          '<line x1="238" y1="86" x2="238" y2="62"/><circle cx="238" cy="59" r="7" fill="#1d8fe1"/>' +
        '</g>' +
        // Mar turquesa namekiano
        '<rect x="0" y="106" width="420" height="24" fill="#108891" stroke="#040b0e" stroke-width="2.4"/>' +
        '<path d="M18 115H92M164 119H236M304 114H390" stroke="#8ce639" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>' +
        // Esfera del Dragón de 4 estrellas (cel-shading limpio)
        '<g transform="translate(274 44)">' +
          '<circle cx="3" cy="3" r="21" fill="#040b0e"/>' +
          '<circle cx="0" cy="0" r="21" fill="#ff8c1a" stroke="#040b0e" stroke-width="2.8"/>' +
          '<path d="M-14 -12A18 18 0 0 1 11 -14A14 14 0 0 0 -10 8A18 18 0 0 1 -14 -12Z" fill="#ffd166" opacity=".82"/>' +
          '<path d="M13 -11A19 19 0 0 1 -9 17A19 19 0 0 0 17 -3Z" fill="#d95d00" opacity=".65"/>' +
          '<g fill="#e63946" stroke="#040b0e" stroke-width=".7">' +
            '<polygon points="-7,-9 -5.5,-5 -2,-5 -4.8,-2.8 -3.8,0.8 -7,-1.4 -10.2,0.8 -9.2,-2.8 -12,-5 -8.5,-5"/>' +
            '<polygon points="7,-9 8.5,-5 12,-5 9.2,-2.8 10.2,0.8 7,-1.4 3.8,0.8 4.8,-2.8 2,-5 5.5,-5"/>' +
            '<polygon points="-6,4 -4.5,8 -1,8 -3.8,10.2 -2.8,13.8 -6,11.6 -9.2,13.8 -8.2,10.2 -11,8 -7.5,8"/>' +
            '<polygon points="7,4 8.5,8 12,8 9.2,10.2 10.2,13.8 7,11.6 3.8,13.8 4.8,10.2 2,8 5.5,8"/>' +
          '</g>' +
        '</g>' +
        // Mini viñeta UI Namek estilo manga con contorno negro y sombra sólida
        '<g transform="translate(18 22)">' +
          '<rect x="5" y="5" width="150" height="58" rx="6" fill="#040b0e"/>' +
          '<rect x="0" y="0" width="150" height="58" rx="6" fill="#0c262e" stroke="#040b0e" stroke-width="2.6"/>' +
          '<rect x="0" y="0" width="9" height="58" rx="3" fill="#8ce639" stroke="#040b0e" stroke-width="2"/>' +
          '<rect x="19" y="13" width="76" height="8" rx="2" fill="#f4f7e8"/>' +
          '<rect x="19" y="28" width="52" height="5" rx="2" fill="#22d3c5"/>' +
          '<rect x="19" y="40" width="44" height="10" rx="3" fill="#ff8c1a" stroke="#040b0e" stroke-width="1.8"/>' +
          '<circle cx="122" cy="24" r="6" fill="#8ce639" stroke="#040b0e" stroke-width="1.8"/>' +
          '<circle cx="136" cy="24" r="6" fill="#ff8c1a" stroke="#040b0e" stroke-width="1.8"/>' +
        '</g>' +
      '</svg>'
  }
];

// ===== TEMAS GRATUITOS / BASE (compatibilidad) =====
export const TEMAS_GRATIS_UI = TEMAS_TIENDA
  .filter(function (t) { return t.rareza !== "especial"; })
  .map(function (t) { return { id: t.id, nombre: t.nombre, rareza: t.rareza }; });

export function buscarTema(id) {
  return TEMAS_TIENDA.find(function (t) { return t.id === id; });
}
