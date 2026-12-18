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

// =========================================================================
// MASCOTA EXCLUSIVA DE NAMEK: SHEN LONG (Dragón Sagrado estilo Akira Toriyama)
// Dragón verde con escamas, cuernos marrones, melena verde, ojos rojos intensos,
// vientre crema segmentado, garras, bigotes largos y Esferas del Dragón flotando.
// =========================================================================
const SL_TINTA = "#0c0f10";
const SL_S = 'stroke="' + SL_TINTA + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
const SL_SF = 'stroke="' + SL_TINTA + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';

function esferaDragon(cx, cy, r, estrellas) {
  let pts = "";
  const off = estrellas === 1
    ? [[0, 0]]
    : (estrellas === 2
      ? [[-r * 0.34, -r * 0.16], [r * 0.34, r * 0.18]]
      : (estrellas === 3
        ? [[0, -r * 0.36], [-r * 0.34, r * 0.24], [r * 0.34, r * 0.24]]
        : [[-r * 0.32, -r * 0.3], [r * 0.32, -r * 0.3], [-r * 0.32, r * 0.3], [r * 0.32, r * 0.3]]));
  for (let i = 0; i < off.length; i++) {
    const sx = (cx + off[i][0]).toFixed(1);
    const sy = (cy + off[i][1]).toFixed(1);
    pts += '<circle cx="' + sx + '" cy="' + sy + '" r="' + Math.max(1.2, r * 0.21).toFixed(1) + '" fill="#d92027"/>';
  }
  return '<g>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#ff8c1a" stroke="' + SL_TINTA + '" stroke-width="1.8"/>' +
    '<path d="M' + (cx - r * 0.55).toFixed(1) + ' ' + (cy - r * 0.45).toFixed(1) + 'A' + (r * 0.72).toFixed(1) + ' ' + (r * 0.72).toFixed(1) + ' 0 0 1 ' + (cx + r * 0.35).toFixed(1) + ' ' + (cy - r * 0.58).toFixed(1) + '" fill="none" stroke="#fff6d6" stroke-width="' + Math.max(1.3, r * 0.22).toFixed(1) + '" stroke-linecap="round" opacity=".9"/>' +
    pts +
  '</g>';
}

function cabezaShenLong(cx, cy, dormido) {
  // Cuernos marrones ramificados estilo Toriyama
  const cuernos = '<g fill="#8c522b" ' + SL_S + '>' +
    '<path d="M' + (cx - 12) + ' ' + (cy - 14) + 'L' + (cx - 20) + ' ' + (cy - 34) + 'L' + (cx - 13) + ' ' + (cy - 36) + 'L' + (cx - 8) + ' ' + (cy - 22) + 'L' + (cx - 26) + ' ' + (cy - 25) + 'L' + (cx - 24) + ' ' + (cy - 30) + 'L' + (cx - 12) + ' ' + (cy - 26) + 'Z"/>' +
    '<path d="M' + (cx + 10) + ' ' + (cy - 15) + 'L' + (cx + 18) + ' ' + (cy - 36) + 'L' + (cx + 25) + ' ' + (cy - 34) + 'L' + (cx + 17) + ' ' + (cy - 15) + 'Z"/>' +
    '<path d="M' + (cx + 16) + ' ' + (cy - 24) + 'L' + (cx + 28) + ' ' + (cy - 28) + 'L' + (cx + 27) + ' ' + (cy - 22) + 'L' + (cx + 15) + ' ' + (cy - 19) + 'Z"/>' +
  '</g>';
  // Melena verde frondosa y afilada detrás de la cabeza
  const melena = '<g fill="#3f9e37" ' + SL_S + '>' +
    '<path d="M' + (cx + 6) + ' ' + (cy - 16) + 'L' + (cx + 28) + ' ' + (cy - 22) + 'L' + (cx + 21) + ' ' + (cy - 10) + 'L' + (cx + 34) + ' ' + (cy - 12) + 'L' + (cx + 24) + ' ' + (cy - 2) + 'L' + (cx + 32) + ' ' + (cy + 5) + 'L' + (cx + 14) + ' ' + (cy + 6) + 'Z"/>' +
    '<path d="M' + (cx - 16) + ' ' + (cy - 12) + 'L' + (cx - 24) + ' ' + (cy - 20) + 'L' + (cx - 18) + ' ' + (cy - 5) + 'Z"/>' +
  '</g>' +
  '<path d="M' + (cx + 11) + ' ' + (cy - 13) + 'L' + (cx + 24) + ' ' + (cy - 17) + 'M' + (cx + 13) + ' ' + (cy - 7) + 'L' + (cx + 27) + ' ' + (cy - 8) + 'M' + (cx + 14) + ' ' + (cy - 1) + 'L' + (cx + 25) + ' ' + (cy + 2) + '" ' + SL_SF + '/>';
  // Cráneo y hocico alargado de dragón con ceño feroz y colmillos
  const craneo =
    '<path d="M' + (cx - 17) + ' ' + (cy - 13) + 'L' + (cx - 8) + ' ' + (cy - 19) + 'L' + (cx + 12) + ' ' + (cy - 17) + 'L' + (cx + 19) + ' ' + (cy - 4) + 'L' + (cx + 14) + ' ' + (cy + 14) + 'L' + (cx + 2) + ' ' + (cy + 17) + 'L' + (cx - 8) + ' ' + (cy + 9) + 'L' + (cx - 20) + ' ' + (cy + 8) + 'L' + (cx - 22) + ' ' + (cy - 1) + 'L' + (cx - 15) + ' ' + (cy - 5) + 'Z" fill="#46ab3d" ' + SL_S + '/>' +
    '<path d="M' + (cx + 4) + ' ' + (cy - 16) + 'L' + (cx + 12) + ' ' + (cy - 17) + 'L' + (cx + 18) + ' ' + (cy - 4) + 'L' + (cx + 13) + ' ' + (cy + 13) + 'L' + (cx + 4) + ' ' + (cy + 15) + 'L' + (cx + 9) + ' ' + (cy + 1) + 'Z" fill="#266b24"/>' +
    // Mejilla crema y mandíbula abierta con colmillos
    '<path d="M' + (cx - 17) + ' ' + (cy + 8) + 'L' + (cx - 4) + ' ' + (cy + 6) + 'L' + (cx + 8) + ' ' + (cy + 13) + 'L' + (cx - 2) + ' ' + (cy + 19) + 'L' + (cx - 14) + ' ' + (cy + 15) + 'Z" fill="#8f1d28" ' + SL_SF + '/>' +
    '<path d="M' + (cx - 16) + ' ' + (cy + 8) + 'l2.5 4l2.5 -4.2l2.5 3.6l2.5 -4.2l2.5 3.4l2.5 -3.6" fill="#ffffff" stroke="' + SL_TINTA + '" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<path d="M' + (cx - 12) + ' ' + (cy + 15) + 'l2.5 -3.4l2.5 3.4l2.5 -3l2.5 3" fill="#ffffff" stroke="' + SL_TINTA + '" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<path d="M' + (cx + 5) + ' ' + (cy + 2) + 'Q' + (cx + 14) + ' ' + (cy + 2) + ' ' + (cx + 14) + ' ' + (cy + 11) + 'Q' + (cx + 8) + ' ' + (cy + 16) + ' ' + (cx + 3) + ' ' + (cy + 13) + 'Z" fill="#f4dfb0" ' + SL_SF + '/>' +
    // Fosas nasales + trazos de escamas en frente
    '<circle cx="' + (cx - 17.5) + '" cy="' + (cy + 2) + '" r="1.4" fill="' + SL_TINTA + '"/>' +
    '<path d="M' + (cx - 9) + ' ' + (cy - 12) + 'q2 2 4 0M' + (cx - 1) + ' ' + (cy - 12) + 'q2 2 4 0M' + (cx - 5) + ' ' + (cy - 8) + 'q2 2 4 0" fill="none" stroke="' + SL_TINTA + '" stroke-width="1.3" stroke-linecap="round"/>';
  // Ojos rojos intensos rasgados (cero kawaii)
  const ojos = dormido
    ? '<path d="M' + (cx - 12) + ' ' + (cy - 4) + 'L' + (cx - 4) + ' ' + (cy - 2) + 'M' + (cx + 1) + ' ' + (cy - 2) + 'L' + (cx + 9) + ' ' + (cy - 5) + '" fill="none" stroke="' + SL_TINTA + '" stroke-width="2.6" stroke-linecap="round"/>'
    : '<g class="pet-shenlong-eyes">' +
        '<path d="M' + (cx - 13) + ' ' + (cy - 5.5) + 'L' + (cx - 4) + ' ' + (cy - 2.5) + 'L' + (cx - 6) + ' ' + (cy + 1) + 'L' + (cx - 12) + ' ' + (cy - 1) + 'Z" fill="#ef1e2e" stroke="' + SL_TINTA + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M' + (cx + 10) + ' ' + (cy - 6.5) + 'L' + (cx + 0.5) + ' ' + (cy - 2.5) + 'L' + (cx + 2.5) + ' ' + (cy + 1.5) + 'L' + (cx + 9.5) + ' ' + (cy - 1.2) + 'Z" fill="#ef1e2e" stroke="' + SL_TINTA + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M' + (cx - 14.5) + ' ' + (cy - 7) + 'L' + (cx - 2.5) + ' ' + (cy - 3) + 'M' + (cx + 11.5) + ' ' + (cy - 8) + 'L' + (cx - 0.5) + ' ' + (cy - 3) + '" stroke="' + SL_TINTA + '" stroke-width="2.5" stroke-linecap="round"/>' +
      '</g>';
  // Bigotes largos ondulantes estilo Toriyama
  const bigotes = '<g class="pet-shenlong-whiskers" fill="none" stroke-linecap="round">' +
    '<path d="M' + (cx - 19) + ' ' + (cy + 5) + 'C' + (cx - 36) + ' ' + (cy + 12) + ' ' + (cx - 42) + ' ' + (cy - 6) + ' ' + (cx - 32) + ' ' + (cy - 16) + '" stroke="' + SL_TINTA + '" stroke-width="4"/>' +
    '<path d="M' + (cx - 19) + ' ' + (cy + 5) + 'C' + (cx - 36) + ' ' + (cy + 12) + ' ' + (cx - 42) + ' ' + (cy - 6) + ' ' + (cx - 32) + ' ' + (cy - 16) + '" stroke="#c5e063" stroke-width="1.8"/>' +
    '<path d="M' + (cx - 10) + ' ' + (cy + 5) + 'C' + (cx + 8) + ' ' + (cy + 14) + ' ' + (cx + 30) + ' ' + (cy + 6) + ' ' + (cx + 34) + ' ' + (cy - 16) + 'C' + (cx + 36) + ' ' + (cy - 28) + ' ' + (cx + 46) + ' ' + (cy - 28) + ' ' + (cx + 52) + ' ' + (cy - 20) + '" stroke="' + SL_TINTA + '" stroke-width="4"/>' +
    '<path d="M' + (cx - 10) + ' ' + (cy + 5) + 'C' + (cx + 8) + ' ' + (cy + 14) + ' ' + (cx + 30) + ' ' + (cy + 6) + ' ' + (cx + 34) + ' ' + (cy - 16) + 'C' + (cx + 36) + ' ' + (cy - 28) + ' ' + (cx + 46) + ' ' + (cy - 28) + ' ' + (cx + 52) + ' ' + (cy - 20) + '" stroke="#c5e063" stroke-width="1.8"/>' +
  '</g>';
  return cuernos + melena + craneo + ojos + bigotes;
}

function shenLongTumbado(dormido) {
  return '<svg class="pet-svg pet-shenlong" viewBox="0 0 140 124" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    // Esferas del Dragón flotando alrededor (2 grupos con levitación y brillo alternado)
    '<g class="pet-shenlong-balls-a">' +
      esferaDragon(18, 22, 10, 4) +
      esferaDragon(120, 26, 9.5, 2) +
      esferaDragon(16, 98, 9, 3) +
    '</g>' +
    '<g class="pet-shenlong-balls-b">' +
      esferaDragon(94, 15, 8.5, 1) +
      esferaDragon(124, 84, 9.5, 4) +
      esferaDragon(108, 110, 7.5, 3) +
    '</g>' +
    '<ellipse cx="70" cy="116" rx="40" ry="5" fill="#000" opacity=".32"/>' +
    '<g class="pet-shenlong-body">' +
      // Cuerpo serpentino enroscado verde + vientre crema segmentado
      '<path d="M36 96C22 86 24 62 42 54C56 48 80 54 94 46C106 38 116 54 114 74C112 96 92 110 64 110C48 110 42 104 36 96Z" fill="#2d7a2b" ' + SL_S + '/>' +
      // Bucle superior verde claro con escamas
      '<path d="M56 34C74 22 104 28 110 50C114 66 96 80 72 82C48 84 30 74 34 56C36 46 44 40 56 34Z" fill="#3f9e37" ' + SL_S + '/>' +
      // Vientre crema segmentado con bandas ocre
      '<path d="M98 44C112 52 114 74 100 88C84 104 54 106 36 94C46 92 64 90 78 82C92 74 98 58 98 44Z" fill="#f4dfb0" ' + SL_S + '/>' +
      '<path d="M97 56L108 60M93 68L106 74M85 78L97 87M73 86L82 97M59 91L64 102M47 93L49 101" stroke="#c97d32" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M97 56L108 60M93 68L106 74M85 78L97 87M73 86L82 97M59 91L64 102" stroke="' + SL_TINTA + '" stroke-width="1.4" stroke-linecap="round"/>' +
      // Trazos de escamas en el lomo verde
      '<path d="M74 32q3 3 6 0M86 35q3 3 6 0M96 42q3 3 6 0M42 66q3 3 6 0M52 72q3 3 6 0M36 84q3 3 6 0" fill="none" stroke="' + SL_TINTA + '" stroke-width="1.4" stroke-linecap="round"/>' +
      // Garras delanteras feroces con uñas negras
      '<g ' + SL_S + '>' +
        '<path d="M44 78L36 86L44 92L54 90L62 84L56 76Z" fill="#f0d59c"/>' +
        '<path d="M36 86L31 92M43 91L40 98M52 90L53 96" stroke="' + SL_TINTA + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M88 74L98 70L106 76L102 84L92 84Z" fill="#f0d59c"/>' +
        '<path d="M98 70L103 64M105 75L111 72M103 83L109 86" stroke="' + SL_TINTA + '" stroke-width="3" stroke-linecap="round"/>' +
      '</g>' +
      // Cabeza majestuosa de Shen Long
      '<g class="pet-shenlong-head">' +
        cabezaShenLong(60, 50, dormido) +
      '</g>' +
    '</g>' +
    (dormido ? '<g class="pet-shenlong-zzz"><path d="M104 22h8l-8 8.5h8M115 12h6l-6 6.5h6" fill="none" stroke="#ffd166" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>' : '') +
  '</svg>';
}

function shenLongAsomado() {
  return '<svg class="pet-svg pet-shenlong" viewBox="0 0 120 76" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<g class="pet-shenlong-balls-a">' +
      esferaDragon(14, 20, 7.5, 4) +
      esferaDragon(106, 22, 7.5, 2) +
    '</g>' +
    '<g class="pet-shenlong-body">' +
      '<path d="M34 68C32 48 44 38 60 38C76 38 88 48 86 68Z" fill="#3f9e37" ' + SL_S + '/>' +
      '<path d="M44 66H76L72 72H48Z" fill="#f4dfb0" ' + SL_SF + '/>' +
      '<g class="pet-shenlong-head">' +
        cabezaShenLong(58, 44, false) +
      '</g>' +
      // Garras asomadas al borde de la tarjeta
      '<path d="M18 64L25 58H37L36 69H20Z" fill="#f0d59c" ' + SL_S + '/>' +
      '<path d="M21 67v5M26 67v5M32 67v5" stroke="' + SL_TINTA + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M102 64L95 58H83L84 69H100Z" fill="#f0d59c" ' + SL_S + '/>' +
      '<path d="M88 67v5M94 67v5M99 67v5" stroke="' + SL_TINTA + '" stroke-width="2.6" stroke-linecap="round"/>' +
    '</g>' +
  '</svg>';
}

const MASCOTA_NAMEK = {
  id: "shen-long",
  nombre: "Shen Long",
  especie: "Dragón Sagrado",
  paquete: "especiales",
  temaId: "namek",
  poses: {
    tumbado: shenLongTumbado(false),
    dormido: shenLongTumbado(true),
    asomado: shenLongAsomado()
  },
  usa: { barra: "tumbado", titulo: "dormido", banner: "tumbado", palabra: "asomado", inicio: "dormido", modulo: "asomado" }
};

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
    etiqueta: "Banner + Mascota",
    descripcion: "Estética manga/anime noventero estilo Toriyama, banner animado de Namek y mascota exclusiva Shen Long.",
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
      '</svg>',
    banner: {
      foco: "Max",
      svg:
        '<svg class="bn-namek" viewBox="0 0 1200 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">' +
          '<defs>' +
            // Cielo verde lima clásico de Namekusein
            '<linearGradient id="nk-cielo" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0%" stop-color="#74cf46"/>' +
              '<stop offset="56%" stop-color="#9ce059"/>' +
              '<stop offset="100%" stop-color="#c9f07a"/>' +
            '</linearGradient>' +
            // Clip del sol naranja grande para dibujar sus franjas diagonales cel-shading
            '<clipPath id="nk-sol-clip"><circle cx="944" cy="70" r="48"/></clipPath>' +
            // Velo de contraste izquierdo/inferior para legibilidad del saludo y XP en Home
            '<linearGradient id="nk-velo-izq" x1="0" y1="0" x2="1" y2="0">' +
              '<stop offset="0%" stop-color="#05161c" stop-opacity=".88"/>' +
              '<stop offset="30%" stop-color="#05161c" stop-opacity=".68"/>' +
              '<stop offset="52%" stop-color="#05161c" stop-opacity=".28"/>' +
              '<stop offset="70%" stop-color="#05161c" stop-opacity="0"/>' +
            '</linearGradient>' +
            '<linearGradient id="nk-velo-abajo" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0%" stop-color="#05161c" stop-opacity="0"/>' +
              '<stop offset="68%" stop-color="#05161c" stop-opacity=".16"/>' +
              '<stop offset="100%" stop-color="#05161c" stop-opacity=".62"/>' +
            '</linearGradient>' +
          '</defs>' +

          // 1) Fondo de cielo verde lima sólido
          '<rect width="1200" height="300" fill="url(#nk-cielo)"/>' +

          // 2) Soles naranjas rayados en el fondo (con pulso de brillo anime)
          '<g class="namek-soles">' +
            // Sol grande naranja con franjas diagonales estilo Toriyama
            '<circle cx="944" cy="70" r="48" fill="#ff9421" stroke="#0b1418" stroke-width="2.6"/>' +
            '<g clip-path="url(#nk-sol-clip)">' +
              '<path d="M888 52L998 22L1004 34L892 66Z" fill="#e85814"/>' +
              '<path d="M890 80L1002 48L1008 62L894 96Z" fill="#d94411"/>' +
              '<path d="M896 106L1006 74L1012 88L902 120Z" fill="#e85814"/>' +
              '<path d="M894 34L984 10L988 18L898 42Z" fill="#ffc457"/>' +
            '</g>' +
            '<circle cx="944" cy="70" r="48" fill="none" stroke="#0b1418" stroke-width="2.6"/>' +
            // Segundo sol pequeño rojo-naranja más lejano
            '<circle cx="712" cy="84" r="14" fill="#ef471f" stroke="#0b1418" stroke-width="2.2"/>' +
            '<path d="M703 78Q712 72 721 78" fill="none" stroke="#ff9f38" stroke-width="2.2" stroke-linecap="round"/>' +
          '</g>' +

          // 3) Nubes alargadas amarillo pálido / durazno (desplazamiento lento en 2 capas)
          '<g class="namek-nubes-a" stroke="#0b1418" stroke-width="1.8" stroke-linejoin="round">' +
            '<path d="M976 62C994 58 1018 50 1044 46C1062 43 1076 30 1104 32C1130 34 1152 44 1184 44C1196 44 1208 50 1212 62C1176 68 1110 69 1048 67C1018 66 994 66 976 62Z" fill="#f7e38c"/>' +
            '<path d="M998 63C1052 67 1138 66 1194 61C1158 72 1064 74 998 63Z" fill="#f0ad4e" stroke="none"/>' +
            '<path d="M468 74C504 66 534 52 574 52C604 52 624 62 664 62C692 62 712 68 726 76C674 82 544 82 468 74Z" fill="#f7e38c"/>' +
            '<path d="M484 74C554 79 658 79 714 74C668 85 544 85 484 74Z" fill="#f0ad4e" stroke="none"/>' +
          '</g>' +
          '<g class="namek-nubes-b" stroke="#0b1418" stroke-width="1.8" stroke-linejoin="round">' +
            '<path d="M768 134C812 126 844 118 892 118C920 118 938 100 976 100C1004 100 1020 112 1054 114C1082 116 1118 112 1148 124C1162 129 1144 139 1094 142C994 146 846 144 768 134Z" fill="#f8e89a"/>' +
            '<path d="M792 135C878 142 1024 143 1132 132C1084 148 892 149 792 135Z" fill="#eea849" stroke="none"/>' +
            '<path d="M138 116C188 106 232 96 286 98C324 100 356 108 408 112C434 114 446 122 426 128C354 134 216 132 138 116Z" fill="#f7e38c" opacity=".88"/>' +
          '</g>' +

          // 4) Horizonte lejano de mesetas ocre + arbolitos Ajisa distantes
          '<g stroke="#0b1418" stroke-width="1.8" stroke-linejoin="round">' +
            '<path d="M524 198L540 166L576 164L594 176L612 198Z" fill="#dcb166"/>' +
            '<path d="M540 166L576 164L584 172H534Z" fill="#3cc9cf"/>' +
            '<path d="M1032 214L1052 146L1078 132L1112 144L1146 174L1168 214Z" fill="#e0b262"/>' +
            '<path d="M1078 132L1112 144L1142 170L1114 172L1086 150Z" fill="#b87c35"/>' +
            '<path d="M1046 144C1068 126 1106 132 1144 166C1116 164 1086 148 1046 144Z" fill="#46d4db"/>' +
            '<path d="M1068 152L1064 188M1092 156L1088 196M1116 172L1112 204" fill="none" stroke="#0b1418" stroke-width="1.6"/>' +
          '</g>' +
          // Arbolitos Ajisa lejanos en plano de fondo
          '<g stroke="#0b1418" stroke-width="1.6" stroke-linecap="round">' +
            '<line x1="786" y1="196" x2="786" y2="162"/><circle cx="786" cy="158" r="7.5" fill="#174d68"/>' +
            '<line x1="808" y1="198" x2="808" y2="170"/><circle cx="808" cy="166" r="6" fill="#1f6382"/>' +
            '<line x1="852" y1="198" x2="852" y2="166"/><circle cx="852" cy="162" r="6.5" fill="#174d68"/>' +
            '<line x1="1086" y1="134" x2="1086" y2="112"/><circle cx="1086" cy="108" r="5" fill="#133d54"/>' +
            '<line x1="1104" y1="138" x2="1104" y2="118"/><circle cx="1104" cy="115" r="4.5" fill="#1b5875"/>' +
          '</g>' +

          // 5) Río verde namekiano serpenteando por el valle
          '<path d="M0 194H1200V300H0Z" fill="#32be64" stroke="#0b1418" stroke-width="2"/>' +
          '<g class="namek-agua">' +
            '<path d="M460 220H560M610 236H730M518 258H648M660 278H782M290 242H410" stroke="#7ff09c" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
            '<path d="M540 246H620M680 264H744" stroke="#1c8c46" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>' +
          '</g>' +

          // 6) Orillas con formaciones rocosas ocre y pasto turquesa cel-shaded
          // Isla izquierda (en plano medio-fondo)
          '<g stroke="#0b1418" stroke-width="2.2" stroke-linejoin="round">' +
            '<path d="M0 242C120 228 240 224 378 232C446 236 498 256 544 278L572 300H0Z" fill="#cc8f44"/>' +
            '<path d="M0 236C124 220 246 218 378 226C438 230 484 246 520 264C458 262 368 258 266 260C160 262 72 266 0 268Z" fill="#46d4db"/>' +
            // Peñón rocoso izquierdo
            '<path d="M558 206L574 176L612 172L632 184L644 214L582 222Z" fill="#d9a459"/>' +
            '<path d="M612 172L632 184L644 214L616 216L606 184Z" fill="#a86d2e"/>' +
            '<path d="M572 176L614 172L630 182L598 186L566 184Z" fill="#46d4db"/>' +
          '</g>' +

          // Península derecha protagonista (donde aterriza la nave namekiana)
          '<g stroke="#0b1418" stroke-width="2.4" stroke-linejoin="round">' +
            // Base rocosa ocre con sombra y grietas negras
            '<path d="M668 256L704 226L786 202L938 194L1122 198L1200 206V300H682L644 276Z" fill="#d49547"/>' +
            '<path d="M644 276L682 300H886L838 282L734 268Z" fill="#9c5e24"/>' +
            '<path d="M694 266L722 288M752 272L774 294M816 280L836 296" fill="none" stroke="#0b1418" stroke-width="2"/>' +
            // Pradera de pasto turquesa brillante encima de la roca ocre
            '<path d="M676 250C722 224 794 202 894 196C1004 190 1112 196 1200 206V282C1110 292 982 296 868 282C776 270 712 266 676 250Z" fill="#4ad6dd"/>' +
            '<path d="M740 246C810 236 920 238 1020 250C1090 258 1152 256 1200 250V282C1108 292 982 296 868 282C792 272 752 260 740 246Z" fill="#25b2be" stroke="none"/>' +
            // Pequeños arbustos rojizos y piedritas estilo Namek
            '<path d="M876 276C882 268 898 268 904 276Z" fill="#d93829"/>' +
            '<path d="M982 282C988 273 1006 273 1012 282Z" fill="#d93829"/>' +
            '<path d="M776 254C782 248 796 248 800 254Z" fill="#146c7d"/>' +
          '</g>' +

          // 7) Nave Namekiana de Kami en plano medio (centro-derecha, bien encuadrada en móvil y desktop)
          '<g transform="translate(952 214)" stroke="#0b1418" stroke-linecap="round" stroke-linejoin="round">' +
            // Sombra proyectada en el pasto turquesa
            '<ellipse cx="4" cy="48" rx="52" ry="9" fill="#0b3b44" stroke="none" opacity=".62"/>' +
            // Vaporcito ambiental sutil detrás de la nave
            '<g class="namek-vapor" fill="#eef9f5" stroke="#0b1418" stroke-width="1.6" opacity=".82">' +
              '<circle cx="56" cy="-16" r="7"/><circle cx="68" cy="-24" r="9"/><circle cx="80" cy="-32" r="6"/>' +
            '</g>' +
            // 4 patas delgadas tipo trípode/insecto
            '<path d="M-28 20L-44 48L-36 49L-20 24Z" fill="#9eaab2" stroke-width="2.2"/>' +
            '<path d="M-6 24L-14 52L-6 52L2 24Z" fill="#c6d0d6" stroke-width="2.2"/>' +
            '<path d="M24 22L36 48L44 47L32 20Z" fill="#8b98a1" stroke-width="2.2"/>' +
            '<path d="M38 14L54 38L60 36L44 12Z" fill="#75828c" stroke-width="2.2"/>' +
            // Cola/propulsor trasero en pico
            '<path d="M40 -6L78 -16L48 12Z" fill="#c9d3d9" stroke-width="2.4"/>' +
            '<path d="M48 0L74 -14L48 11Z" fill="#8d9aa3" stroke="none"/>' +
            // Aletas dorsales curvas (estilo clásico nave de Namek)
            '<path d="M-12 -24L-4 -40L6 -24Z" fill="#c9d3d9" stroke-width="2.2"/>' +
            '<path d="M8 -22L18 -38L26 -18Z" fill="#aeb9c0" stroke-width="2.2"/>' +
            '<path d="M26 -16L38 -28L42 -10Z" fill="#95a2aa" stroke-width="2.2"/>' +
            // Casco ovoide metálico blanco-gris con cel-shading en 2 tonos
            '<path d="M-50 4C-50 -16 -24 -28 8 -26C36 -24 56 -10 56 6C56 22 34 32 4 32C-28 32 -50 20 -50 4Z" fill="#e2e8ec" stroke-width="2.8"/>' +
            '<path d="M-46 10C-32 24 -4 28 24 24C42 22 54 12 55 4C56 20 34 32 4 32C-24 32 -44 22 -46 10Z" fill="#9ba7b0" stroke="none"/>' +
            '<path d="M-38 -8C-24 -20 4 -24 28 -18" fill="none" stroke="#ffffff" stroke-width="2.6" opacity=".85"/>' +
            // Líneas de paneles del casco
            '<path d="M-10 -25C-4 -8 -4 14 -10 31M14 -24C20 -6 20 14 14 30M34 -18C40 -4 40 12 34 24" fill="none" stroke="#0b1418" stroke-width="1.8"/>' +
            // 3 ventanas circulares oscuras al frente (ojo central + dos laterales)
            '<ellipse cx="-30" cy="4" rx="10" ry="12" fill="#0d1b20" stroke-width="2.4"/>' +
            '<ellipse cx="-32" cy="0" rx="3" ry="4" fill="#6ae6e0" stroke="none" opacity=".65"/>' +
            '<ellipse cx="-14" cy="-10" rx="5.5" ry="6.5" fill="#0d1b20" stroke-width="2"/>' +
            '<ellipse cx="-14" cy="18" rx="5" ry="5.5" fill="#0d1b20" stroke-width="2"/>' +
            '<circle cx="4" cy="2" r="4.2" fill="#0d1b20" stroke-width="1.8"/>' +
            '<circle cx="24" cy="4" r="3.6" fill="#0d1b20" stroke-width="1.8"/>' +
          '</g>' +

          // 8) Árboles altos y delgados de copa azul oscuro (Ajisa) en primer plano
          '<g stroke="#0b1418" stroke-linejoin="round" stroke-linecap="round">' +
            // Árbol alto central-izquierdo (enmarca la nave sin tapar el texto)
            '<path d="M798 228L802 94H810L814 228Z" fill="#9c753d" stroke-width="2.4"/>' +
            '<path d="M806 94H810L814 228H808Z" fill="#6e4f23" stroke="none"/>' +
            '<g class="namek-copas">' +
              '<path d="M776 82C764 68 770 46 788 42C798 28 824 30 832 44C848 50 850 74 836 86C822 96 788 94 776 82Z" fill="#1e5c7a" stroke-width="2.6"/>' +
              '<path d="M812 40C830 42 846 60 836 84C822 94 794 94 780 84C804 84 824 68 812 40Z" fill="#11364a" stroke="none"/>' +
              '<path d="M782 54C788 44 804 42 812 46" fill="none" stroke="#47a0c4" stroke-width="2.6"/>' +
            '</g>' +
            // Segundo árbol delgado más bajo detrás
            '<path d="M846 218L848 144H854L856 218Z" fill="#8f6a35" stroke-width="2.2"/>' +
            '<g class="namek-copas">' +
              '<path d="M830 140C824 128 832 114 846 112C858 106 872 114 874 126C878 138 866 148 850 148C838 148 832 145 830 140Z" fill="#184e69" stroke-width="2.4"/>' +
              '<path d="M854 114C868 118 874 132 864 144C854 148 840 148 834 142C850 140 860 130 854 114Z" fill="#0e2f42" stroke="none"/>' +
            '</g>' +
            // Árbol alto a la extrema derecha (cierre de composición anime)
            '<path d="M1146 254L1150 64H1162L1168 254Z" fill="#9c753d" stroke-width="2.6"/>' +
            '<path d="M1156 64H1162L1168 254H1158Z" fill="#6e4f23" stroke="none"/>' +
            '<g class="namek-copas">' +
              '<path d="M1108 58C1098 34 1114 10 1142 8C1162 -4 1196 4 1204 28C1212 52 1194 74 1164 76C1136 78 1114 70 1108 58Z" fill="#1e5c7a" stroke-width="2.8"/>' +
              '<path d="M1158 12C1186 14 1204 36 1192 64C1178 74 1144 76 1122 66C1154 64 1178 44 1158 12Z" fill="#103447" stroke="none"/>' +
              '<path d="M1120 32C1130 18 1148 16 1160 20" fill="none" stroke="#47a0c4" stroke-width="2.8"/>' +
            '</g>' +
          '</g>' +

          // 9) Velo de legibilidad izquierdo/inferior para que Home se lea impecable en desktop y móvil
          '<rect width="1200" height="300" fill="url(#nk-velo-izq)"/>' +
          '<rect width="1200" height="300" fill="url(#nk-velo-abajo)"/>' +
        '</svg>'
    },
    mascota: MASCOTA_NAMEK
  }
];

// ===== TEMAS GRATUITOS / BASE (compatibilidad) =====
export const TEMAS_GRATIS_UI = TEMAS_TIENDA
  .filter(function (t) { return t.rareza !== "especial"; })
  .map(function (t) { return { id: t.id, nombre: t.nombre, rareza: t.rareza }; });

export function buscarTema(id) {
  return TEMAS_TIENDA.find(function (t) { return t.id === id; });
}
