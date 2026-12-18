// ===== banners.js: catálogo de banners de la tienda organizados por RAREZA =====
// Cada banner es una ilustración SVG multicapa a color (gradientes atmosféricos, iluminación dramática,
// textura sutil y micro-animaciones ligeras en CSS/GPU).
// IMPORTANTE: cada banner usa un prefijo único en sus <defs> para que los gradientes jamás choquen
// cuando se muestran a la vez en la vitrina de la Tienda.
import { TEMAS_TIENDA } from "./temas.js";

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

// Envoltura para banners POOR: fondo 100% transparente + trazos limpios con currentColor que heredan el tema activo
// Centrados en x=600 (preserveAspectRatio="xMidYMid slice") para encuadrar perfecto en Tienda, desktop y móvil
function envolverPoor(contenido) {
  return '<svg class="bn-poor" viewBox="0 0 1200 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
      contenido +
    '</g></svg>';
}

// =========================================================================
// POOR 1. TELARAÑA — Telaraña geométrica fina y estilizada centrada (SIN araña, fondo transparente)
// =========================================================================
function svgPoorTelarana() {
  const cx = 600, cy = 44, radios = 14, anillos = 7, R = 235;
  const angs = [];
  for (let i = 0; i < radios; i++) {
    angs.push((i * 2 * Math.PI / radios) + (i % 2 === 0 ? 0.03 : -0.02));
  }
  let hilos = "", espiral = "", gotas = "";
  angs.forEach(function (a) {
    const x2 = Math.round(cx + Math.cos(a) * R * 1.45);
    const y2 = Math.round(cy + Math.sin(a) * R * 1.15);
    hilos += 'M' + cx + ' ' + cy + 'L' + x2 + ' ' + y2;
  });
  for (let i = 1; i <= anillos; i++) {
    const rad = R * Math.pow(i / anillos, 1.08);
    for (let k = 0; k < radios; k++) {
      const a1 = angs[k], a2 = angs[(k + 1) % radios];
      const x1 = cx + Math.cos(a1) * rad, y1 = cy + Math.sin(a1) * rad;
      const x2 = cx + Math.cos(a2) * rad, y2 = cy + Math.sin(a2) * rad;
      const am = (a1 + (k === radios - 1 ? a2 + 2 * Math.PI : a2)) / 2;
      const cr = rad * 0.87;
      espiral += 'M' + x1.toFixed(0) + ' ' + y1.toFixed(0) +
        'Q' + (cx + Math.cos(am) * cr).toFixed(0) + ' ' + (cy + Math.sin(am) * cr).toFixed(0) +
        ' ' + x2.toFixed(0) + ' ' + y2.toFixed(0);
      if (i >= 2 && (i + k) % 5 === 0 && x1 > 340 && x1 < 860 && y1 > 10 && y1 < 285) {
        gotas += '<circle cx="' + x1.toFixed(0) + '" cy="' + y1.toFixed(0) + '" r="2.1" fill="currentColor" stroke="none" opacity=".78"/>' +
          '<circle cx="' + x1.toFixed(0) + '" cy="' + y1.toFixed(0) + '" r="5" stroke-width=".9" opacity=".26"/>';
      }
    }
  }
  return envolverPoor(
    // Hilos largos de anclaje extendiéndose equilibradamente hacia ambos lados
    '<path d="M600 44 L80 14 M600 44 L1120 14 M600 44 L180 278 M600 44 L1020 278" stroke-width="1.2" opacity=".3"/>' +
    // Telaraña fina principal centrada (geométrica, sin araña)
    '<g class="bn-oscila">' +
      '<path d="' + hilos + '" stroke-width="1.55" opacity=".74"/>' +
      '<path d="' + espiral + '" stroke-width="1.4" opacity=".88"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="9" stroke-width="1.3" opacity=".55"/>' +
      gotas +
    '</g>'
  );
}

// =========================================================================
// POOR 2. CAMPO JAPONÉS — Sendero rural, casita tradicional y colinas centrados
// =========================================================================
function svgPoorCampoJapones() {
  return envolverPoor(
    // Nubes minimalistas y montañas en capas cubriendo todo el horizonte
    '<path d="M405 64 Q424 48 448 54 Q466 40 492 52 Q514 48 526 64 Z" stroke-width="1.45" opacity=".42"/>' +
    '<path d="M725 56 Q744 43 766 50 Q784 40 804 56 Z" stroke-width="1.35" opacity=".38"/>' +
    '<path d="M0 156 Q140 108 290 140 Q445 84 600 132 Q745 72 895 128 Q1040 86 1200 136" stroke-width="1.7" opacity=".46"/>' +
    '<path d="M40 174 Q220 124 395 162 Q540 116 690 156 Q855 114 1030 162 Q1125 142 1200 160" stroke-width="2" opacity=".68"/>' +
    // Línea de horizonte del arrozal
    '<path d="M0 184 H532 M668 184 H1200" stroke-width="1.8" opacity=".72"/>' +
    // Arbolitos / cedros equilibrados a los lados de la casita (x=600)
    '<path d="M476 184 Q484 152 496 154 Q506 144 516 156 Q528 158 530 184" stroke-width="1.7" opacity=".74"/>' +
    '<path d="M670 184 Q678 156 692 152 Q706 142 720 156 Q732 158 736 184" stroke-width="1.7" opacity=".74"/>' +
    '<path d="M402 184 L412 148 L422 184 M776 184 L788 140 L800 184" stroke-width="1.6" opacity=".58"/>' +
    // Casita rural japonesa (minka) centrada en x=600
    '<g transform="translate(600,184)">' +
      '<path d="M-64 -26 L-44 -54 H44 L64 -26 Z" fill="currentColor" fill-opacity=".08" stroke-width="2.4"/>' +
      '<path d="M-50 -54 H50 M-55 -40 H55 M-34 -54 L-44 -26 M34 -54 L44 -26" stroke-width="1.4" opacity=".65"/>' +
      '<rect x="-48" y="-26" width="96" height="26" stroke-width="2.1"/>' +
      '<rect x="-14" y="-20" width="28" height="20" stroke-width="1.7"/>' +
      '<path d="M0 -20 V0 M-14 -10 H14" stroke-width="1.2" opacity=".72"/>' +
      '<rect x="-38" y="-18" width="14" height="11" stroke-width="1.4" opacity=".75"/>' +
      '<rect x="24" y="-18" width="14" height="11" stroke-width="1.4" opacity=".75"/>' +
    '</g>' +
    // Sendero rural en perspectiva hacia la casita
    '<path d="M580 184 L468 300 M620 184 L732 300" stroke-width="2.3" opacity=".92"/>' +
    '<path d="M594 198 L582 214 M608 220 L592 240 M600 256 L618 282" stroke-width="1.4" opacity=".45"/>' +
    // Surcos simétricos de arrozales a izquierda y derecha
    '<path d="M536 202 H240 M512 224 H140 M484 250 H60 M452 280 H0" stroke-width="1.35" opacity=".42"/>' +
    '<path d="M664 202 H960 M688 224 H1060 M716 250 H1140 M748 280 H1200" stroke-width="1.35" opacity=".42"/>'
  );
}

// =========================================================================
// POOR 3. CALLES EUROPEAS — Callejón vintage en perspectiva centrado en x=600
// =========================================================================
function svgPoorCallesEuropeas() {
  return envolverPoor(
    // Campanario / torre europea al fondo del callejón (punto de fuga x=600)
    '<g transform="translate(600,192)">' +
      '<path d="M-24 0 V-106 L0 -142 L24 -106 V0" fill="currentColor" fill-opacity=".06" stroke-width="2.1"/>' +
      '<path d="M-28 -106 H28 M-24 -74 H24" stroke-width="1.5" opacity=".7"/>' +
      '<path d="M-11 -74 V-94 A11 11 0 0 1 11 -94 V-74" stroke-width="1.6" opacity=".82"/>' +
      '<circle cx="0" cy="-52" r="9" stroke-width="1.5" opacity=".78"/>' +
      '<path d="M0 -57 V-52 L4 -50" stroke-width="1.3" opacity=".75"/>' +
      '<line x1="0" y1="-142" x2="0" y2="-156" stroke-width="1.7"/>' +
    '</g>' +
    // Fachadas históricas izquierda convergiendo hacia el centro (x=600)
    '<path d="M210 14 L566 114 V200 L210 282 Z" fill="currentColor" fill-opacity=".04" stroke-width="2.2"/>' +
    '<path d="M338 50 V252 M446 80 V228 M518 100 V211" stroke-width="1.5" opacity=".62"/>' +
    '<path d="M250 272 V192 A26 26 0 0 1 302 192 V260" stroke-width="2" opacity=".86"/>' +
    '<path d="M362 246 V188 A22 22 0 0 1 406 188 V236" stroke-width="1.8" opacity=".78"/>' +
    '<path d="M462 224 V182 A16 16 0 0 1 494 182 V216" stroke-width="1.6" opacity=".7"/>' +
    '<rect x="256" y="88" width="38" height="54" rx="2" stroke-width="1.6" opacity=".68"/>' +
    '<path d="M250 142 H300 M258 142 V154 M275 142 V154 M292 142 V154" stroke-width="1.3" opacity=".55"/>' +
    '<rect x="366" y="106" width="32" height="44" rx="2" stroke-width="1.5" opacity=".62"/>' +
    // Fachadas históricas derecha simétricas convergiendo hacia el centro (x=600)
    '<path d="M990 14 L634 114 V200 L990 282 Z" fill="currentColor" fill-opacity=".04" stroke-width="2.2"/>' +
    '<path d="M862 50 V252 M754 80 V228 M682 100 V211" stroke-width="1.5" opacity=".62"/>' +
    '<path d="M898 260 V192 A26 26 0 0 1 950 192 V272" stroke-width="2" opacity=".86"/>' +
    '<path d="M794 236 V188 A22 22 0 0 1 838 188 V246" stroke-width="1.8" opacity=".78"/>' +
    '<path d="M706 216 V182 A16 16 0 0 1 738 182 V224" stroke-width="1.6" opacity=".7"/>' +
    '<rect x="906" y="88" width="38" height="54" rx="2" stroke-width="1.6" opacity=".68"/>' +
    '<path d="M900 142 H950 M908 142 V154 M925 142 V154 M942 142 V154" stroke-width="1.3" opacity=".55"/>' +
    '<rect x="802" y="106" width="32" height="44" rx="2" stroke-width="1.5" opacity=".62"/>' +
    // Faroles vintage colgando hacia el callejón con halo neón sutil
    '<g class="bn-pulso">' +
      '<path d="M446 118 Q472 114 478 128" stroke-width="1.8"/>' +
      '<path d="M472 128 H484 L481 144 H475 Z" fill="currentColor" fill-opacity=".18" stroke-width="1.6"/>' +
      '<circle cx="478" cy="136" r="14" stroke-width="1" opacity=".32"/>' +
      '<path d="M754 118 Q728 114 722 128" stroke-width="1.8"/>' +
      '<path d="M716 128 H728 L725 144 H719 Z" fill="currentColor" fill-opacity=".18" stroke-width="1.6"/>' +
      '<circle cx="722" cy="136" r="14" stroke-width="1" opacity=".32"/>' +
    '</g>' +
    // Calzada adoquinada en perspectiva centrada
    '<path d="M566 200 L352 300 M634 200 L848 300 M600 200 V300" stroke-width="1.6" opacity=".48"/>' +
    '<path d="M508 238 H692 M460 262 H740 M408 288 H792" stroke-width="1.3" stroke-dasharray="14 10" opacity=".42"/>' +
    // Extensión arquitectónica suave hacia ambos extremos en escritorio
    '<path d="M0 240 L210 282 M1200 240 L990 282" stroke-width="1.3" opacity=".26"/>'
  );
}

// =========================================================================
// POOR 4. ATARDECER — Horizonte marino, olas fluidas y sol poniéndose centrado
// =========================================================================
function svgPoorAtardecer() {
  return envolverPoor(
    // Cielo con bandas de nubes tenues al atardecer
    '<path d="M240 72 Q325 58 415 68 Q470 74 525 64" stroke-width="1.4" opacity=".38"/>' +
    '<path d="M695 62 Q780 50 875 62 Q930 68 990 58" stroke-width="1.4" opacity=".42"/>' +
    '<path d="M350 108 Q435 98 510 106" stroke-width="1.3" opacity=".32"/>' +
    // Sol poniéndose justo sobre el horizonte marino en el centro (x=600, y=166)
    '<g class="bn-pulso">' +
      '<path d="M536 166 A64 64 0 0 1 664 166" fill="currentColor" fill-opacity=".09" stroke-width="2.6"/>' +
      '<path d="M512 166 A88 88 0 0 1 688 166" stroke-width="1.3" stroke-dasharray="10 10" opacity=".45"/>' +
      '<path d="M486 166 A114 114 0 0 1 714 166" stroke-width="1.1" opacity=".24"/>' +
    '</g>' +
    // Gaviotas minimalistas cerca del sol
    '<path d="M466 86 Q474 78 482 86 Q490 78 498 86" stroke-width="1.8" opacity=".78"/>' +
    '<path d="M712 96 Q718 90 724 96 Q730 90 736 96" stroke-width="1.6" opacity=".68"/>' +
    // Cabos suaves en ambos extremos del horizonte
    '<path d="M0 132 Q65 120 132 134 Q182 146 226 166" stroke-width="1.8" opacity=".62"/>' +
    '<path d="M974 166 Q1024 128 1086 120 Q1145 114 1200 128" stroke-width="1.8" opacity=".62"/>' +
    // Línea nítida del horizonte marino
    '<line x1="0" y1="166" x2="1200" y2="166" stroke-width="2" opacity=".82"/>' +
    // Reflejo luminoso del sol descendiendo sobre el mar (centrado en x=600)
    '<path d="M554 180 H646 M564 194 H636 M550 210 H650 M572 226 H628 M558 244 H642 M578 262 H622 M588 280 H612" stroke-width="2.1" opacity=".82"/>' +
    // Olas fluidas de extremo a extremo
    '<path d="M0 198 Q180 184 360 198 T720 198 T1080 198 T1200 196" stroke-width="1.6" opacity=".48"/>' +
    '<path d="M0 228 Q210 212 390 228 T780 228 T1200 226" stroke-width="1.8" opacity=".62"/>' +
    '<path d="M0 262 Q190 246 390 262 T820 264 T1200 258" stroke-width="2" opacity=".74"/>' +
    '<path d="M220 288 Q420 272 600 286 T980 284" stroke-width="1.6" opacity=".52"/>'
  );
}

// =========================================================================
// POOR 5. BIBLIOTECA — Estanterías arqueadas, escalera y lámpara centradas
// =========================================================================
function svgPoorBiblioteca() {
  function estante(x0, y0, w, filas) {
    let out = '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + (filas * 34) + '" stroke-width="1.8" opacity=".72"/>';
    for (let f = 1; f < filas; f++) {
      const y = y0 + f * 34;
      out += '<line x1="' + x0 + '" y1="' + y + '" x2="' + (x0 + w) + '" y2="' + y + '" stroke-width="1.5" opacity=".64"/>';
    }
    // Lomos minimalistas de libros en ritmo limpio
    for (let f = 0; f < filas; f++) {
      const yb = y0 + (f + 1) * 34;
      for (let bx = x0 + 8; bx < x0 + w - 10; bx += 11) {
        const h = 16 + ((bx + f * 7) % 12);
        out += '<line x1="' + bx + '" y1="' + yb + '" x2="' + bx + '" y2="' + (yb - h) + '" stroke-width="1.4" opacity=".45"/>';
      }
    }
    return out;
  }
  return envolverPoor(
    // Moldura superior de extremo a extremo
    '<path d="M40 26 H1160 M40 36 H1160" stroke-width="1.5" opacity=".4"/>' +
    // Estanterías izquierda y derecha simétricas flanqueando el arco central (x=600)
    estante(274, 48, 168, 6) +
    estante(758, 48, 168, 6) +
    // Estanterías exteriores sutiles para escritorio panorámico
    '<g opacity=".45">' + estante(74, 48, 168, 6) + estante(958, 48, 168, 6) + '</g>' +
    // Escalera inclinada apoyada en la estantería izquierda
    '<path d="M410 54 L374 254 M440 54 L404 254" stroke-width="2" opacity=".82"/>' +
    '<path d="M405 86 H434 M399 118 H428 M393 150 H422 M387 182 H416 M381 214 H410" stroke-width="1.5" opacity=".68"/>' +
    // Gran arco central con ventanal alto (centrado en x=600)
    '<path d="M482 230 V120 A118 118 0 0 1 718 120 V230" fill="currentColor" fill-opacity=".04" stroke-width="2.3" opacity=".88"/>' +
    '<path d="M502 230 V122 A98 98 0 0 1 698 122 V230" stroke-width="1.4" opacity=".48"/>' +
    '<path d="M600 24 V224 M502 128 H698 M502 176 H698" stroke-width="1.2" opacity=".32"/>' +
    // Escritorio clásico frente al arco
    '<path d="M466 230 H734 V244 H466 Z M488 244 V294 M712 244 V294 M488 264 H712" stroke-width="2.1" opacity=".88"/>' +
    // Pila de libros sobre el escritorio
    '<rect x="506" y="216" width="44" height="14" rx="2" stroke-width="1.7" opacity=".82"/>' +
    '<rect x="512" y="204" width="36" height="12" rx="2" stroke-width="1.6" opacity=".76"/>' +
    // Lámpara de escritorio clásica con cono de luz sutil
    '<g transform="translate(646,230)" class="bn-pulso">' +
      '<path d="M-14 0 H14 M0 0 V-42 Q0 -54 -14 -54" stroke-width="2.2"/>' +
      '<path d="M-32 -42 L-22 -58 H-4 L4 -42 Z" fill="currentColor" fill-opacity=".16" stroke-width="2.1"/>' +
      '<path d="M-28 -42 L-48 0 M0 -42 L20 0" stroke-width="1.2" stroke-dasharray="5 6" opacity=".45"/>' +
      '<circle cx="-14" cy="-42" r="22" stroke-width="1" opacity=".28"/>' +
    '</g>' +
    // Piso arquitectónico completo
    '<line x1="20" y1="292" x2="1180" y2="292" stroke-width="1.4" opacity=".3"/>'
  );
}

// =========================================================================
// POOR 6. LAGO ALPINO — Picos montañosos, pinos y reflejo centrados en x=600
// =========================================================================
function svgPoorLagoAlpino() {
  // Pinos minimalistas a lo largo de ambas orillas
  const pinosX = [250, 274, 298, 324, 348, 376, 404, 796, 822, 848, 874, 900, 926, 954, 980];
  let pinos = "", pinosRef = "";
  pinosX.forEach(function (x, i) {
    const h = 24 + (i % 3) * 10;
    pinos += 'M' + x + ' ' + (176 - h) + 'L' + (x - 9) + ' 176 H' + (x + 9) + ' Z ';
    pinosRef += 'M' + x + ' ' + (176 + Math.round(h * 0.72)) + 'L' + (x - 8) + ' 176 H' + (x + 8) + ' Z ';
  });
  return envolverPoor(
    // Luna creciente minimalista y estrellitas tenues
    '<path d="M392 52 A14 14 0 1 0 408 68 A11 11 0 1 1 392 52 Z" stroke-width="1.7" opacity=".75"/>' +
    '<circle cx="488" cy="44" r="1.6" fill="currentColor" stroke="none" opacity=".55"/>' +
    '<circle cx="792" cy="48" r="1.8" fill="currentColor" stroke="none" opacity=".55"/>' +
    // Picos montañosos alpinos equilibrados alrededor de x=600
    '<path d="M40 176 L175 112 L290 176 M910 176 L1035 114 L1170 176" stroke-width="1.5" opacity=".36"/>' +
    '<path d="M230 176 L385 78 L510 176" stroke-width="2" opacity=".72"/>' +
    '<path d="M385 78 L404 128 L438 148 M385 78 L352 118" stroke-width="1.3" opacity=".42"/>' +
    '<path d="M426 176 L600 48 L774 176" fill="currentColor" fill-opacity=".05" stroke-width="2.4" opacity=".92"/>' +
    '<path d="M600 48 L620 114 L662 144 M600 48 L566 102 L534 120" stroke-width="1.4" opacity=".5"/>' +
    '<path d="M674 176 L806 84 L946 176" stroke-width="2" opacity=".76"/>' +
    '<path d="M806 84 L824 128" stroke-width="1.3" opacity=".42"/>' +
    // Bosque de pinos en la orilla
    '<path d="' + pinos + '" fill="currentColor" fill-opacity=".12" stroke-width="1.5" opacity=".82"/>' +
    // Línea nítida de la superficie del lago
    '<line x1="0" y1="176" x2="1200" y2="176" stroke-width="2" opacity=".85"/>' +
    // Reflejo invertido y tenue de montañas y pinos sobre el agua
    '<g opacity=".34">' +
      '<path d="M230 176 L385 252 L510 176 M426 176 L600 276 L774 176 M674 176 L806 248 L946 176" stroke-width="1.6"/>' +
      '<path d="' + pinosRef + '" stroke-width="1.2"/>' +
    '</g>' +
    // Ondas sutiles rompiendo el reflejo
    '<path d="M350 198 H850 M260 218 H940 M400 240 H800 M470 262 H730 M530 282 H670" stroke-width="1.4" stroke-dasharray="28 14" opacity=".52"/>'
  );
}

// =========================================================================
// 1. AJEDREZ — Tablero en penumbra, haz cenital y Rey solitario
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
// 5. TEMPLO BARROCO (Legendary · Pro Max) — Cúpula artesonada, columnas corintias en
// perspectiva monumental, mármol oscuro reflectante, rayos cenitales y candelabros dorados
// =========================================================================
function svgTemploBarroco() {
  // Columna corintia acanalada con sombreado 3D, capitel dorado ornamentado y plinto de mármol
  function columna(x, yTop, h, w, op) {
    const o = op !== undefined ? op : 1;
    let estrias = "";
    const nEstrias = w >= 42 ? 7 : 5;
    for (let i = 1; i < nEstrias; i++) {
      const sx = x + (w * i / nEstrias);
      estrias += '<line x1="' + sx.toFixed(1) + '" y1="' + (yTop + 14) + '" x2="' + sx.toFixed(1) + '" y2="' + (yTop + h - 12) + '" stroke="#120e0a" stroke-width="1.2" opacity=".42"/>' +
        '<line x1="' + (sx + 1.2).toFixed(1) + '" y1="' + (yTop + 14) + '" x2="' + (sx + 1.2).toFixed(1) + '" y2="' + (yTop + h - 12) + '" stroke="#fff3d1" stroke-width=".7" opacity=".28"/>';
    }
    return '<g opacity="' + o + '">' +
      // Sombra proyectada lateral en profundidad
      '<rect x="' + (x - 4) + '" y="' + yTop + '" width="' + (w + 8) + '" height="' + h + '" fill="#050404" opacity=".4"/>' +
      // Fuste cilíndrico de mármol con gradiente tridimensional
      '<rect x="' + x + '" y="' + yTop + '" width="' + w + '" height="' + h + '" fill="url(#tb-col)"/>' +
      estrias +
      // Collarín y capitel corintio dorado con volutas
      '<rect x="' + (x - 4) + '" y="' + (yTop + 6) + '" width="' + (w + 8) + '" height="6" rx="1" fill="#c99e4e"/>' +
      '<path d="M' + (x - 9) + ' ' + (yTop - 6) + ' H' + (x + w + 9) + ' L' + (x + w + 4) + ' ' + (yTop + 7) + ' H' + (x - 4) + ' Z" fill="url(#tb-oro)" stroke="#3b2810" stroke-width=".9"/>' +
      '<circle cx="' + (x - 5) + '" cy="' + (yTop - 1) + '" r="3.4" fill="#f7df9c" stroke="#5c3e14" stroke-width=".8"/>' +
      '<circle cx="' + (x + w + 5) + '" cy="' + (yTop - 1) + '" r="3.4" fill="#f7df9c" stroke="#5c3e14" stroke-width=".8"/>' +
      '<rect x="' + (x - 11) + '" y="' + (yTop - 12) + '" width="' + (w + 22) + '" height="6" rx="1" fill="#e5c884" stroke="#3b2810" stroke-width=".8"/>' +
      // Base torneada y plinto oscuro veteado
      '<rect x="' + (x - 5) + '" y="' + (yTop + h - 12) + '" width="' + (w + 10) + '" height="7" rx="2" fill="#bfa376"/>' +
      '<rect x="' + (x - 8) + '" y="' + (yTop + h - 5) + '" width="' + (w + 16) + '" height="7" fill="#7a6445"/>' +
      '<rect x="' + (x - 11) + '" y="' + (yTop + h + 2) + '" width="' + (w + 22) + '" height="11" fill="#1d1815" stroke="#9e7c44" stroke-width=".8"/>' +
    '</g>';
  }

  // Candelabro / racimo de velas doradas con llama cálida parpadeante y reflejo en el mármol
  function candelabro(cx, cy, n, esc) {
    const s = esc || 1;
    let out = '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')">';
    // Halo cálido atmosférico
    out += '<ellipse cx="0" cy="-22" rx="' + (n * 11 + 14) + '" ry="28" fill="url(#tb-vela-glow)" class="bn-vela"/>';
    // Pedestal dorado tallado
    out += '<path d="M-12 18 H12 L6 8 H-6 Z M-2 8 V-2 H2 V8 Z" fill="url(#tb-oro)" stroke="#3d280e" stroke-width=".8"/>';
    out += '<rect x="' + (-n * 5 - 3) + '" y="-4" width="' + (n * 10 + 6) + '" height="4.5" rx="1.5" fill="url(#tb-oro)" stroke="#4a3110" stroke-width=".7"/>';
    for (let i = 0; i < n; i++) {
      const vx = (i - (n - 1) / 2) * 8.5;
      const vh = 13 + ((i * 7 + n * 3) % 11);
      out += '<rect x="' + (vx - 2.3) + '" y="' + (-4 - vh) + '" width="4.6" height="' + vh + '" rx="1" fill="#fbf0d5" stroke="#b5945b" stroke-width=".5"/>';
      // Llama interior blanca + exterior ámbar
      out += '<path d="M' + vx + ' ' + (-12 - vh) + ' Q' + (vx + 3.4) + ' ' + (-7 - vh) + ' ' + vx + ' ' + (-4 - vh) + ' Q' + (vx - 3.4) + ' ' + (-7 - vh) + ' ' + vx + ' ' + (-12 - vh) + ' Z" fill="#ffb732" class="bn-vela"/>';
      out += '<ellipse cx="' + vx + '" cy="' + (-7 - vh) + '" rx="1.2" ry="2.4" fill="#fffbeb" class="bn-vela"/>';
    }
    return out + '</g>';
  }

  // Costillas radiales de la cúpula artesonada
  let costillas = "";
  for (let i = -5; i <= 5; i++) {
    const xFin = 845 + i * 44;
    costillas += '<path d="M845 -8 Q' + (845 + i * 26) + ' 32 ' + xFin + ' 82" fill="none" stroke="#c8a258" stroke-width="2" opacity=".46"/>';
  }
  // Líneas de fuga del suelo de mármol oscuro hacia el altar central (x=845, y=224)
  let losas = "";
  for (let i = -6; i <= 6; i++) {
    losas += '<line x1="' + (845 + i * 38) + '" y1="226" x2="' + (845 + i * 115) + '" y2="300" stroke="#c7a564" stroke-width=".9" opacity=".2"/>';
  }

  return envolver(
    '<defs>' +
      '<linearGradient id="tb-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#090707"/><stop offset="48%" stop-color="#17120e"/><stop offset="100%" stop-color="#070505"/></linearGradient>' +
      '<radialGradient id="tb-cupula" cx="70%" cy="6%" r="52%"><stop offset="0%" stop-color="#fff7df" stop-opacity=".86"/><stop offset="28%" stop-color="#e5be72" stop-opacity=".42"/><stop offset="68%" stop-color="#6b4e24" stop-opacity=".14"/><stop offset="100%" stop-color="#090707" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="tb-haz" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8dc" stop-opacity=".46"/><stop offset="55%" stop-color="#e0b25c" stop-opacity=".16"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="tb-col" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#1f1914"/><stop offset="24%" stop-color="#8b7659"/><stop offset="58%" stop-color="#efe2c4"/><stop offset="82%" stop-color="#b89d72"/><stop offset="100%" stop-color="#211a14"/></linearGradient>' +
      '<linearGradient id="tb-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fce5a2"/><stop offset="50%" stop-color="#c99842"/><stop offset="100%" stop-color="#6b4a16"/></linearGradient>' +
      '<linearGradient id="tb-piso" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#141110"/><stop offset="45%" stop-color="#08080a"/><stop offset="100%" stop-color="#15110e"/></linearGradient>' +
      '<radialGradient id="tb-vela-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe082" stop-opacity=".92"/><stop offset="48%" stop-color="#d97706" stop-opacity=".34"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="tb-altar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f2cf7c"/><stop offset="38%" stop-color="#8f6424"/><stop offset="100%" stop-color="#1b1207"/></linearGradient>' +
      '<linearGradient id="tb-velo" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#070505" stop-opacity=".86"/><stop offset="38%" stop-color="#070505" stop-opacity=".42"/><stop offset="62%" stop-color="#070505" stop-opacity="0"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#tb-bg)"/>' +
    // Cúpula barroca monumental artesonada + óculo radiante
    '<ellipse cx="845" cy="14" rx="285" ry="102" fill="url(#tb-cupula)"/>' +
    costillas +
    '<path d="M565 82 A280 94 0 0 1 1125 82" fill="none" stroke="url(#tb-oro)" stroke-width="6.5" opacity=".72"/>' +
    '<path d="M610 62 A235 72 0 0 1 1080 62" fill="none" stroke="#f0d799" stroke-width="2.6" stroke-dasharray="12 8" opacity=".62"/>' +
    '<path d="M665 42 A180 48 0 0 1 1025 42" fill="none" stroke="#fff2cc" stroke-width="2" opacity=".68"/>' +
    '<ellipse cx="845" cy="6" rx="68" ry="16" fill="#fff9e2" opacity=".78"/>' +
    // Entablamento / cornisa monumental con relieves dorados
    '<rect x="420" y="76" width="780" height="14" fill="#2c2219" stroke="#b8914a" stroke-width="1"/>' +
    '<rect x="420" y="90" width="780" height="4.5" fill="url(#tb-oro)" opacity=".76"/>' +
    '<path d="M440 83 H1190" stroke="#f5dfa4" stroke-width="1.2" stroke-dasharray="6 10" opacity=".52"/>' +
    // Haz de luz cenital descendiendo desde el óculo hacia el santuario
    '<g class="bn-pulso">' +
      '<polygon points="790,0 900,0 995,250 695,250" fill="url(#tb-haz)"/>' +
      '<polygon points="818,0 872,0 924,244 766,244" fill="url(#tb-haz)" opacity=".85"/>' +
    '</g>' +
    // Arcadas secundarias en penumbra profunda a ambos lados del santuario
    '<path d="M608 228 V142 A42 42 0 0 1 692 142 V228 Z" fill="#0d0a09" stroke="#7c5e31" stroke-width="1.6"/>' +
    '<path d="M998 228 V142 A42 42 0 0 1 1082 142 V228 Z" fill="#0d0a09" stroke="#7c5e31" stroke-width="1.6"/>' +
    // Gran arco triunfal barroco y retablo dorado central (x=845)
    '<g transform="translate(845,112)">' +
      // Frontón partido barroco con resplandor dorado
      '<polygon points="-76,-2 0,-42 76,-2" fill="#2b2117" stroke="url(#tb-oro)" stroke-width="2"/>' +
      '<circle cx="0" cy="-16" r="14" fill="url(#tb-oro)" opacity=".88"/>' +
      '<path d="M-24 -16 H24 M0 -34 V2 M-16 -28 L16 -4 M16 -28 L-16 -4" stroke="#fff3c4" stroke-width="1.1" opacity=".75"/>' +
      // Archivoltas concéntricas del altar
      '<path d="M-64 116 V42 A64 64 0 0 1 64 42 V116 Z" fill="url(#tb-altar)" stroke="url(#tb-oro)" stroke-width="3"/>' +
      '<path d="M-50 116 V45 A50 50 0 0 1 50 45 V116 Z" fill="#1b1209" stroke="#e2bc6b" stroke-width="1.5"/>' +
      '<path d="M-36 116 V49 A36 36 0 0 1 36 49 V116 Z" fill="#0d0906" stroke="#b3873a" stroke-width="1.1"/>' +
      // Columnillas internas doradas y cruz/emblema luminoso
      '<line x1="-22" y1="22" x2="-22" y2="116" stroke="#d9ae59" stroke-width="1.2" opacity=".55"/>' +
      '<line x1="22" y1="22" x2="22" y2="116" stroke="#d9ae59" stroke-width="1.2" opacity=".55"/>' +
      '<path d="M0 30 V82 M-16 48 H16" stroke="#fce5a2" stroke-width="2.4" stroke-linecap="round" opacity=".82"/>' +
      '<circle cx="0" cy="48" r="22" fill="url(#tb-vela-glow)" opacity=".55" class="bn-pulso"/>' +
    '</g>' +
    // Columnata corintia monumental en perspectiva (3 pares de fondo → primer plano)
    columna(722, 102, 122, 22, 0.82) +
    columna(946, 102, 122, 22, 0.82) +
    columna(640, 86, 146, 34, 0.94) +
    columna(1016, 86, 146, 34, 0.94) +
    columna(528, 60, 180, 50, 1) +
    columna(1112, 54, 190, 56, 1) +
    // Piso de mármol oscuro pulido con losas en perspectiva y vetas sutiles
    '<rect x="0" y="226" width="1200" height="74" fill="url(#tb-piso)"/>' +
    '<path d="M360 238 H1200 M320 256 H1200 M280 278 H1200" stroke="#c8a86b" stroke-width=".9" opacity=".2"/>' +
    losas +
    // Reflejo invertido del arco dorado y de cada candelabro sobre el mármol pulido
    '<ellipse cx="845" cy="264" rx="74" ry="18" fill="url(#tb-vela-glow)" opacity=".45" class="bn-pulso"/>' +
    '<ellipse cx="696" cy="264" rx="52" ry="12" fill="url(#tb-vela-glow)" opacity=".65" class="bn-vela"/>' +
    '<ellipse cx="994" cy="264" rx="52" ry="12" fill="url(#tb-vela-glow)" opacity=".65" class="bn-vela"/>' +
    '<ellipse cx="596" cy="278" rx="68" ry="15" fill="url(#tb-vela-glow)" opacity=".72" class="bn-vela"/>' +
    '<ellipse cx="1086" cy="278" rx="74" ry="16" fill="url(#tb-vela-glow)" opacity=".75" class="bn-vela"/>' +
    // Múltiples candelabros dorados con parpadeo sutil (fondo y primer plano)
    candelabro(776, 222, 3, 0.72) +
    candelabro(914, 222, 3, 0.72) +
    candelabro(696, 232, 4, 0.9) +
    candelabro(994, 232, 4, 0.9) +
    candelabro(596, 246, 5, 1.08) +
    candelabro(1086, 246, 5, 1.1) +
    // Motas doradas flotando en los rayos de la cúpula
    '<g class="bn-flota">' + motas(555, 32, 620, 1140, 26, 255, "#fde68a", 1.8) + '</g>' +
    // Velo claroscuro izquierdo para máxima legibilidad del título y avatar
    '<rect width="1200" height="300" fill="url(#tb-velo)"/>'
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
// 10. CYBERPUNK (Rare · Rework Pro Max) — Callejón nocturno lluvioso en perspectiva,
// neones magenta/cian/ámbar con núcleo brillante, neblina violeta, cables y reflejos húmedos
// =========================================================================
function svgCyberpunk() {
  const r = azar(909);
  let lluvia = "";
  for (let i = 0; i < 82; i++) {
    const x = Math.round(420 + r() * 820), y = Math.round(r() * 270), l = 14 + r() * 22;
    lluvia += 'M' + x + ' ' + y + 'l-' + (l * 0.22).toFixed(1) + ' ' + l.toFixed(1);
  }
  // Ventanas iluminadas en edificios convergentes
  let ventanas = "";
  const wCol = ["#38bdf8", "#f472b6", "#fbbf24", "#c084fc"];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const c = wCol[(row * 3 + col) % wCol.length];
      ventanas += '<rect x="' + (578 + col * 36) + '" y="' + (28 + row * 28 + col * 8) + '" width="14" height="10" fill="' + c + '" opacity="' + ((row + col) % 2 ? ".34" : ".16") + '"/>';
      ventanas += '<rect x="' + (1046 + col * 38) + '" y="' + (24 + row * 28 + (2 - col) * 7) + '" width="16" height="10" fill="' + wCol[(row + col + 1) % wCol.length] + '" opacity="' + ((row + col) % 2 ? ".18" : ".36") + '"/>';
    }
  }
  return envolver(
    '<defs>' +
      '<linearGradient id="cp-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#050311"/><stop offset="48%" stop-color="#1a0b38"/><stop offset="76%" stop-color="#351152"/><stop offset="100%" stop-color="#070512"/></linearGradient>' +
      '<radialGradient id="cp-haze" cx="72%" cy="62%" r="34%"><stop offset="0%" stop-color="#ff2a85" stop-opacity=".56"/><stop offset="42%" stop-color="#8b5cf6" stop-opacity=".34"/><stop offset="75%" stop-color="#06b6d4" stop-opacity=".12"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="cp-cyan-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#00f0ff" stop-opacity=".55"/><stop offset="100%" stop-color="#00f0ff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="cp-pink-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff2a85" stop-opacity=".55"/><stop offset="100%" stop-color="#ff2a85" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="cp-amber-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffb326" stop-opacity=".52"/><stop offset="100%" stop-color="#ffb326" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="cp-piso" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22103c"/><stop offset="42%" stop-color="#110820"/><stop offset="100%" stop-color="#05030b"/></linearGradient>' +
      '<linearGradient id="cp-ref-pink" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff2a85" stop-opacity=".68"/><stop offset="65%" stop-color="#ff2a85" stop-opacity=".22"/><stop offset="100%" stop-color="#ff2a85" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="cp-ref-cyan" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#00f0ff" stop-opacity=".7"/><stop offset="65%" stop-color="#00f0ff" stop-opacity=".22"/><stop offset="100%" stop-color="#00f0ff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="cp-ref-amber" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffb326" stop-opacity=".65"/><stop offset="70%" stop-color="#ffb326" stop-opacity=".18"/><stop offset="100%" stop-color="#ffb326" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="cp-velo" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#050310" stop-opacity=".86"/><stop offset="38%" stop-color="#050310" stop-opacity=".44"/><stop offset="62%" stop-color="#050310" stop-opacity="0"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#cp-bg)"/>' +
    '<rect width="1200" height="300" fill="url(#cp-haze)"/>' +
    // Megatorres lejanas en la neblina violeta del callejón (punto de fuga x=868, y=194)
    '<g fill="#190c33" opacity=".88">' +
      '<path d="M806 196 V76 H828 V196 M834 196 V46 L846 34 L858 46 V196 M864 196 V62 H892 V196 M898 196 V86 H924 V196"/>' +
      '<line x1="846" y1="34" x2="846" y2="14" stroke="#ff2a85" stroke-width="1.4" opacity=".8"/>' +
      '<circle cx="846" cy="14" r="2.2" fill="#ff2a85" class="bn-pulso"/>' +
      '<rect x="869" y="76" width="18" height="3" fill="#00f0ff" opacity=".65"/>' +
      '<rect x="869" y="88" width="18" height="3" fill="#00f0ff" opacity=".45"/>' +
    '</g>' +
    // Edificios en perspectiva 1-punto (capas de profundidad izq y der)
    '<polygon points="0,0 715,0 818,194 0,214" fill="#080515"/>' +
    '<polygon points="520,0 732,0 822,194 612,212" fill="#110a26"/>' +
    '<polygon points="690,0 778,0 834,194 756,204" fill="#180e34"/>' +
    '<polygon points="1200,0 1010,0 916,194 1200,214" fill="#080515"/>' +
    '<polygon points="1140,0 996,0 912,194 1096,210" fill="#130b2a"/>' +
    '<polygon points="1015,0 950,0 902,194 974,204" fill="#1a0f38"/>' +
    // Aristas arquitectónicas, escaleras de incendio, tuberías y ventanas iluminadas
    ventanas +
    '<path d="M612 212 V0 M756 204 V0 M1096 210 V0 M974 204 V0" stroke="#2d1952" stroke-width="1.4" opacity=".6"/>' +
    '<path d="M612 68 H680 M612 108 H692 M612 148 H704 M1012 72 H1096 M1004 114 H1096 M994 156 H1096" stroke="#2c1950" stroke-width="1.6" opacity=".65"/>' +
    // Cables eléctricos y líneas aéreas cruzando sobre el callejón
    '<path d="M480 20 Q855 82 1190 12 M535 46 Q868 104 1200 48 M618 76 Q870 120 1145 84 M696 104 Q868 134 1042 108" fill="none" stroke="#06040e" stroke-width="2" opacity=".9"/>' +
    // Resplandores ambientales de neón sobre las fachadas
    '<ellipse cx="704" cy="92" rx="74" ry="74" fill="url(#cp-pink-glow)" class="bn-pulso"/>' +
    '<ellipse cx="994" cy="88" rx="82" ry="82" fill="url(#cp-cyan-glow)" class="bn-pulso"/>' +
    '<ellipse cx="786" cy="112" rx="48" ry="48" fill="url(#cp-amber-glow)" class="bn-pulso"/>' +
    // Letreros NEÓN definidos (magenta, cian, ámbar) con tubo exterior + núcleo blanco brillante
    '<g class="bn-pulso">' +
      // Gran letrero vertical MAGENTA izquierda
      '<rect x="688" y="32" width="32" height="120" rx="5" fill="#1c061b" stroke="#ff2a85" stroke-width="3"/>' +
      '<rect x="688" y="32" width="32" height="120" rx="5" fill="none" stroke="#ffc2de" stroke-width="1" opacity=".85"/>' +
      '<path d="M697 50 H711 M704 50 V66 M696 76 H712 M698 86 H710 M696 102 L712 102 L700 118 L712 118 M698 132 H710" fill="none" stroke="#ff7ec0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      // Letrero horizontal pequeño cian saliendo de fachada izquierda
      '<rect x="726" y="128" width="44" height="18" rx="3" fill="#041924" stroke="#00f0ff" stroke-width="2"/>' +
      '<path d="M734 137 H762" stroke="#c8fbff" stroke-width="2" stroke-linecap="round"/>' +
      // Letrero vertical ÁMBAR medio-fondo izquierda
      '<rect x="774" y="72" width="22" height="74" rx="3" fill="#211305" stroke="#ffb326" stroke-width="2.4"/>' +
      '<path d="M780 86 H790 M785 86 V98 M780 108 H790 M780 120 H790 M780 132 H790" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>' +
      // Gran letrero vertical CIAN derecha
      '<rect x="976" y="22" width="36" height="132" rx="5" fill="#041824" stroke="#00f0ff" stroke-width="3"/>' +
      '<rect x="976" y="22" width="36" height="132" rx="5" fill="none" stroke="#d8fcff" stroke-width="1" opacity=".85"/>' +
      '<path d="M986 42 H1002 M994 42 V60 M986 72 H1002 M986 88 L1002 102 M1002 88 L986 102 M986 116 H1002 M988 128 H1000 M994 116 V138" fill="none" stroke="#a5f3fc" stroke-width="2.4" stroke-linecap="round"/>' +
      // Letrero holográfico magenta + flecha cian derecha fondo
      '<rect x="928" y="84" width="24" height="62" rx="3" fill="#1d0720" stroke="#ff2a85" stroke-width="2.2"/>' +
      '<path d="M934 98 H946 M934 112 H946 M934 128 H946" stroke="#fbcfe8" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="1024" y="114" width="52" height="22" rx="4" fill="#1f1205" stroke="#ffb326" stroke-width="2.2"/>' +
      '<path d="M1033 125 H1065 M1058 120 L1065 125 L1058 130" fill="none" stroke="#fde68a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</g>' +
    // Pavimento mojado en perspectiva con bordillos y charcos reflectantes
    '<polygon points="0,204 1200,204 1200,300 0,300" fill="url(#cp-piso)"/>' +
    '<polygon points="818,194 916,194 1155,300 565,300" fill="#130924"/>' +
    '<path d="M818 194 L565 300 M916 194 L1155 300" stroke="#4c1d95" stroke-width="1.6" opacity=".62"/>' +
    // Silueta solitaria con paraguas caminando hacia el fondo del callejón (escala cinematográfica)
    '<g transform="translate(866,204)">' +
      '<path d="M-12 -14 Q0 -23 12 -14 Z" fill="#090512" stroke="#00f0ff" stroke-width="1.2"/>' +
      '<path d="M-4 -12 L4 -12 L6 10 L-6 10 Z" fill="#06030d"/>' +
      '<line x1="-2" y1="10" x2="-3" y2="18" stroke="#06030d" stroke-width="2.2"/>' +
      '<line x1="2" y1="10" x2="3" y2="18" stroke="#06030d" stroke-width="2.2"/>' +
    '</g>' +
    // Reflejos líquidos limpios en el asfalto mojado (bandas verticales + cortes horizontales de agua)
    '<g>' +
      '<polygon points="694,206 728,206 710,298 656,298" fill="url(#cp-ref-pink)"/>' +
      '<polygon points="776,200 802,200 792,282 758,282" fill="url(#cp-ref-amber)"/>' +
      '<polygon points="846,196 890,196 902,296 832,296" fill="url(#cp-ref-pink)" opacity=".42"/>' +
      '<polygon points="926,202 956,202 982,286 944,286" fill="url(#cp-ref-pink)" opacity=".55"/>' +
      '<polygon points="966,206 1008,206 1054,298 994,298" fill="url(#cp-ref-cyan)"/>' +
      '<polygon points="1032,214 1072,214 1118,286 1068,286" fill="url(#cp-ref-amber)" opacity=".55"/>' +
      // Cortes horizontales brillantes simulando ondas sobre los charcos
      '<path d="M674 224 H736 M664 244 H728 M658 268 H720 M766 226 H804 M840 222 H894 M834 248 H898 M956 224 H1022 M968 246 H1038 M982 270 H1054" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity=".46"/>' +
      '<path d="M684 234 H722 M976 234 H1018" stroke="#00f0ff" stroke-width="1.2" opacity=".55"/>' +
    '</g>' +
    // Lluvia fina diagonal con profundidad
    '<path d="' + lluvia + '" stroke="#bae6fd" stroke-width="1.15" opacity=".32"/>' +
    // Velo oscuro izquierdo para legibilidad perfecta del título y avatar
    '<rect width="1200" height="300" fill="url(#cp-velo)"/>'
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
// 14. RUINAS VERDES (Super Rare · Pro Max) — Rascacielos derruidos en capas, musgo y
// enredaderas frondosas, neblina esmeralda, haces de sol y ciervo majestuoso en el claro
// =========================================================================
function svgRuinasVerdes() {
  // Enredadera detallada con hojitas alternadas colgando en capas
  function enredadera(x, y0, len, col) {
    const c = col || "#1b6b3e";
    let hojas = "";
    const pasos = Math.floor(len / 18);
    for (let i = 1; i <= pasos; i++) {
      const hy = y0 + i * 17;
      const dx = (i % 2 ? 1 : -1) * 5;
      const hx = x + Math.sin(i * 1.1) * 3;
      hojas += '<ellipse cx="' + (hx + dx).toFixed(1) + '" cy="' + hy + '" rx="4.2" ry="2.1" transform="rotate(' + (dx > 0 ? -28 : 28) + ' ' + (hx + dx).toFixed(1) + ' ' + hy + ')" fill="' + c + '"/>';
    }
    return '<g>' +
      '<path d="M' + x + ' ' + y0 + ' Q' + (x + 7) + ' ' + (y0 + len * 0.35) + ' ' + (x - 4) + ' ' + (y0 + len * 0.68) + ' T' + (x + 2) + ' ' + (y0 + len) + '" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round"/>' +
      hojas +
    '</g>';
  }
  // Cuadrícula de ventanas rotas en una torre
  function ventanasRotas(x0, y0, cols, rows, dx, dy, w, h, semilla) {
    const r = azar(semilla);
    let out = "";
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        if (r() > 0.72) { continue; }
        const vx = x0 + i * dx, vy = y0 + j * dy;
        out += '<rect x="' + vx + '" y="' + vy + '" width="' + w + '" height="' + h + '" fill="' + (r() > 0.55 ? "#5fa38f" : "#264d44") + '" opacity="' + (0.28 + r() * 0.35).toFixed(2) + '"/>';
      }
    }
    return out;
  }
  // Briznas de hierba y helechos en el claro inferior
  let maleza = "";
  const rm = azar(777);
  for (let i = 0; i < 42; i++) {
    const gx = Math.round(520 + rm() * 680);
    const gh = 12 + Math.round(rm() * 18);
    const bend = Math.round((rm() - 0.5) * 14);
    maleza += 'M' + gx + ' 276 Q' + (gx + bend * 0.5).toFixed(0) + ' ' + (276 - gh * 0.6).toFixed(0) + ' ' + (gx + bend) + ' ' + (276 - gh);
  }

  return envolver(
    '<defs>' +
      '<linearGradient id="rv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0b1d1d"/><stop offset="38%" stop-color="#1e4a43"/><stop offset="72%" stop-color="#3c7364"/><stop offset="100%" stop-color="#122720"/></linearGradient>' +
      '<radialGradient id="rv-sol" cx="72%" cy="6%" r="48%"><stop offset="0%" stop-color="#fef9c3" stop-opacity=".72"/><stop offset="35%" stop-color="#a7f3d0" stop-opacity=".28"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="rv-rayo" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3" stop-opacity=".54"/><stop offset="48%" stop-color="#a7f3d0" stop-opacity=".2"/><stop offset="100%" stop-color="#a7f3d0" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="rv-claro" cx="75%" cy="84%" r="28%"><stop offset="0%" stop-color="#fef08a" stop-opacity=".44"/><stop offset="55%" stop-color="#4ade80" stop-opacity=".14"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="rv-niebla" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5da18c" stop-opacity="0"/><stop offset="65%" stop-color="#5da18c" stop-opacity=".22"/><stop offset="100%" stop-color="#0a1c17" stop-opacity=".45"/></linearGradient>' +
      '<linearGradient id="rv-velo" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#071412" stop-opacity=".86"/><stop offset="38%" stop-color="#071412" stop-opacity=".42"/><stop offset="62%" stop-color="#071412" stop-opacity="0"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#rv-sky)"/>' +
    '<rect width="1200" height="300" fill="url(#rv-sol)"/>' +
    // CAPA 1: Rascacielos muy lejanos desdibujados por la neblina esmeralda
    '<g fill="#1c433c" opacity=".68">' +
      '<path d="M510 300 V92 L548 76 L566 94 V300 M596 300 V62 L636 48 L674 68 V300 M774 300 V78 L810 66 L832 92 V300 M920 300 V58 L954 44 L986 64 V300"/>' +
      '<line x1="636" y1="48" x2="636" y2="26" stroke="#2d5f54" stroke-width="1.5"/>' +
      '<line x1="954" y1="44" x2="954" y2="18" stroke="#2d5f54" stroke-width="1.5"/>' +
    '</g>' +
    // Capa de neblina atmosférica media
    '<rect width="1200" height="300" fill="url(#rv-niebla)"/>' +
    // CAPA 2: Rascacielos intermedios derrumbados con estructura expuesta
    '<g fill="#112b26">' +
      '<path d="M565 300 V68 L612 52 L646 74 L658 112 L640 128 V300 Z"/>' +
      '<path d="M976 300 V54 L1022 38 L1048 72 L1032 96 V300 Z"/>' +
    '</g>' +
    ventanasRotas(580, 80, 3, 6, 18, 22, 11, 14, 111) +
    ventanasRotas(988, 66, 2, 7, 20, 22, 12, 14, 222) +
    // CAPA 3: Torres monumentales en primer plano flanqueando el claro (izq y der)
    '<g fill="#091a17">' +
      '<path d="M0 300 V74 L92 92 V300 M124 300 V42 L226 68 V300"/>' +
      '<path d="M652 300 V18 L704 28 L728 16 L762 48 L748 92 L764 114 L742 142 V300 Z"/>' +
      '<path d="M1032 300 V14 L1086 30 L1116 18 L1148 44 V300 M1152 300 V72 L1200 62 V300"/>' +
      // Varillas / vigas retorcidas sobresaliendo del concreto roto
      '<path d="M728 16 L736 4 M752 38 L766 28 M1086 30 L1094 14 M1044 20 L1034 8" stroke="#0b1f1b" stroke-width="2" stroke-linecap="round"/>' +
    '</g>' +
    ventanasRotas(670, 52, 3, 7, 24, 26, 15, 17, 333) +
    ventanasRotas(1050, 48, 3, 7, 26, 26, 16, 18, 444) +
    // Musgo frondoso y follaje orgánico en capas derramándose sobre las cornisas (verde oscuro → esmeralda → verde sol)
    '<g>' +
      '<path d="M566 70 Q574 54 590 56 Q600 44 616 52 Q632 48 644 60 Q652 72 642 80 Q626 74 612 82 Q594 74 580 82 Q566 78 566 70 Z" fill="#154d30"/>' +
      '<path d="M642 36 Q652 16 672 20 Q686 6 706 16 Q724 10 740 24 Q756 26 762 42 Q766 56 752 60 Q738 52 724 62 Q710 50 694 60 Q676 48 660 56 Q644 52 642 36 Z" fill="#134e2a"/>' +
      '<path d="M658 34 Q672 20 690 26 Q706 16 724 28 Q742 26 754 44 Q744 54 728 48 Q712 56 696 46 Q678 52 664 44 Z" fill="#1e7844"/>' +
      '<path d="M684 30 Q698 20 714 28 Q730 24 742 38 Q728 44 714 38 Q698 44 684 36 Z" fill="#4ade80" opacity=".42"/>' +
      '<path d="M652 146 Q664 134 678 140 Q692 132 706 144 Q716 154 702 160 Q686 154 672 160 Q656 158 652 146 Z" fill="#166034"/>' +
      '<path d="M718 140 Q730 128 744 134 Q758 130 764 144 Q754 152 740 148 Q726 152 718 140 Z" fill="#21844a"/>' +
      '<path d="M1024 34 Q1036 14 1058 18 Q1074 4 1096 16 Q1116 10 1134 26 Q1148 30 1152 46 Q1140 58 1122 50 Q1106 60 1088 48 Q1070 58 1052 48 Q1034 52 1024 34 Z" fill="#134e2a"/>' +
      '<path d="M1042 34 Q1058 20 1078 26 Q1096 18 1116 30 Q1132 28 1144 44 Q1130 52 1112 46 Q1094 54 1076 44 Q1056 50 1042 40 Z" fill="#1e7844"/>' +
      '<path d="M1050 32 Q1066 22 1084 28 Q1100 22 1114 36 Q1098 42 1082 36 Q1064 42 1050 36 Z" fill="#4ade80" opacity=".38"/>' +
      '<path d="M1024 152 Q1036 140 1052 144 Q1066 138 1076 150 Q1066 160 1050 156 Q1034 162 1024 152 Z" fill="#166034"/>' +
      '<path d="M1108 112 Q1122 98 1138 104 Q1152 100 1164 114 Q1154 124 1138 120 Q1120 124 1108 112 Z" fill="#1e7844"/>' +
    '</g>' +
    // Enredaderas frondosas con hojas colgando en múltiples planos
    '<g class="bn-oscila">' +
      enredadera(668, 44, 156, "#14532d") +
      enredadera(702, 48, 178, "#1e7a44") +
      enredadera(736, 56, 134, "#2e9c5a") +
      enredadera(1042, 42, 168, "#14532d") +
      enredadera(1078, 48, 184, "#1e7a44") +
      enredadera(1118, 56, 146, "#2e9c5a") +
      enredadera(612, 72, 108, "#185c37") +
    '</g>' +
    // Haces de luz solar volumétricos entrando en diagonal hacia el claro del ciervo
    '<g class="bn-pulso">' +
      '<polygon points="742,-10 854,-10 1018,300 796,300" fill="url(#rv-rayo)"/>' +
      '<polygon points="868,-10 956,-10 1082,300 936,300" fill="url(#rv-rayo)" opacity=".76"/>' +
      '<polygon points="798,-10 832,-10 946,300 868,300" fill="url(#rv-rayo)" opacity=".65"/>' +
    '</g>' +
    '<rect width="1200" height="300" fill="url(#rv-claro)"/>' +
    // Suelo del claro cubierto de hierba alta, rocas con musgo y charquito reflectante
    '<path d="M0 266 Q220 246 470 264 Q725 244 920 250 Q1080 242 1200 258 V300 H0 Z" fill="#091a15"/>' +
    '<path d="M680 266 Q885 240 1070 268 V300 H680 Z" fill="#0e2920"/>' +
    '<ellipse cx="818" cy="278" rx="48" ry="8" fill="#5da18c" opacity=".32"/>' +
    '<path d="M776 278 H858 M792 282 H840" stroke="#fef9c3" stroke-width="1" opacity=".4"/>' +
    '<path d="' + maleza + '" fill="none" stroke="#1f6a46" stroke-width="1.6" stroke-linecap="round" opacity=".78"/>' +
    '<path d="M744 260 Q892 242 1036 262" fill="none" stroke="#86efac" stroke-width="1.5" opacity=".4"/>' +
    // Silueta clara y elegante de un CIERVO con astas ramificadas iluminado en el claro (x=896, y=246)
    '<g transform="translate(896,246)">' +
      '<ellipse cx="0" cy="24" rx="34" ry="5.5" fill="#040d0a" opacity=".62"/>' +
      // Patas traseras y delanteras esbeltas
      '<path d="M-14 2 L-22 23 H-18 L-10 4 Z M-6 3 L-8 24 H-4 L-1 4 Z M10 2 L14 24 H18 L15 2 Z M16 1 L24 23 H28 L20 0 Z" fill="#06120f"/>' +
      // Cuerpo grácil y cuello erguido
      '<path d="M-22 -14 C-10 -23 12 -23 23 -15 C28 -10 27 1 19 4 L-14 5 C-23 3 -27 -7 -22 -14 Z" fill="#071511"/>' +
      '<path d="M-15 -14 L-25 -38 L-37 -40 L-38 -35 L-28 -31 L-22 -10 Z" fill="#071511"/>' +
      // Orejas atentas + colita
      '<path d="M-24 -38 L-19 -44 L-21 -36 Z M23 -13 L29 -16 L25 -8 Z" fill="#071511"/>' +
      // Astas majestuosas ramificadas con borde iluminado por el sol
      '<path d="M-24 -38 C-28 -47 -32 -54 -37 -58 M-29 -48 L-38 -49 M-27 -44 L-33 -55 M-21 -38 C-18 -48 -14 -55 -9 -59 M-17 -48 L-10 -50 M-19 -44 L-14 -56" fill="none" stroke="#071511" stroke-width="2.1" stroke-linecap="round"/>' +
      // Rim-light dorado suave sobre astas, cuello y lomo
      '<path d="M-24 -39 C-28 -48 -32 -54 -37 -58 M-21 -39 C-18 -48 -14 -55 -9 -59" fill="none" stroke="#fef08a" stroke-width=".85" opacity=".65"/>' +
      '<path d="M-24 -37 L-15 -14 C-4 -22 13 -22 22 -15" fill="none" stroke="#fef08a" stroke-width="1.3" stroke-linecap="round" opacity=".72"/>' +
    '</g>' +
    // Esporas / motas doradas flotando en los rayos de sol
    '<g class="bn-flota">' + motas(999, 34, 740, 1060, 28, 265, "#fef9c3", 1.9) + '</g>' +
    // Velo esmeralda oscuro izquierdo para legibilidad en escritorio y móvil
    '<rect width="1200" height="300" fill="url(#rv-velo)"/>'
  );
}

// =========================================================================
// CATÁLOGO OFICIAL DE BANNERS POR RAREZA (precios escalonados de menor a mayor)
// =========================================================================
export const BANNERS = [
  // ----- POOR (gris · gratis / por defecto — contorno transparente adaptable al tema activo) -----
  { id: "telarana",        nombre: "Telaraña",        rareza: "poor",       precio: 0,   foco: "Mid", svg: svgPoorTelarana() },
  { id: "campo-japones",   nombre: "Campo Japonés",   rareza: "poor",       precio: 0,   foco: "Mid", svg: svgPoorCampoJapones() },
  { id: "calles-europeas", nombre: "Calles Europeas", rareza: "poor",       precio: 0,   foco: "Mid", svg: svgPoorCallesEuropeas() },
  { id: "atardecer",       nombre: "Atardecer",       rareza: "poor",       precio: 0,   foco: "Mid", svg: svgPoorAtardecer() },
  { id: "biblioteca",      nombre: "Biblioteca",      rareza: "poor",       precio: 0,   foco: "Mid", svg: svgPoorBiblioteca() },
  { id: "lago-alpino",     nombre: "Lago Alpino",     rareza: "poor",       precio: 0,   foco: "Mid", svg: svgPoorLagoAlpino() },

  // ----- RARE (verde) -----
  { id: "dark-fantasy",   nombre: "Dark Fantasy",   rareza: "rare",       precio: 120, foco: "Max", svg: svgDarkFantasy() },
  { id: "isla-flotante",  nombre: "Isla Flotante",  rareza: "rare",       precio: 130, foco: "Max", svg: svgIslaFlotante() },
  { id: "cyberpunk",      nombre: "Cyberpunk",      rareza: "rare",       precio: 140, foco: "Max", svg: svgCyberpunk() },
  { id: "synthwave",      nombre: "Synthwave",      rareza: "rare",       precio: 150, foco: "Mid", svg: svgSynthwave() },
  { id: "sakura-fuji",    nombre: "Sakura Fuji",    rareza: "rare",       precio: 160, foco: "Max", svg: svgSakuraFuji() },

  // ----- SUPER RARE (azul) -----
  { id: "ajedrez",        nombre: "Ajedrez",        rareza: "super-rare", precio: 200, foco: "Max", svg: svgAjedrez() },
  { id: "circuitos",      nombre: "Circuito PCB",   rareza: "super-rare", precio: 220, foco: "Mid", svg: svgCircuitos() },
  { id: "ruinas-verdes",  nombre: "Ruinas Verdes",  rareza: "super-rare", precio: 240, foco: "Max", svg: svgRuinasVerdes() },

  // ----- EPIC (morado) -----
  { id: "tormenta-noir",  nombre: "Tormenta Noir",  rareza: "epic",       precio: 300, foco: "Mid", svg: svgTormentaNoir() },
  { id: "gargantua",      nombre: "Gargantua",      rareza: "epic",       precio: 320, foco: "Max", svg: svgGargantua() },
  { id: "angel-caido",    nombre: "Ángel Caído",    rareza: "epic",       precio: 340, foco: "Max", svg: svgAngelCaido() },

  // ----- LEGENDARY (dorado) -----
  { id: "horror-cosmico", nombre: "Horror Cósmico", rareza: "legendary",  precio: 420, foco: "Max", svg: svgHorrorCosmico() },
  { id: "templo-barroco", nombre: "Templo Barroco", rareza: "legendary",  precio: 460, foco: "Max", svg: svgTemploBarroco() }
];

// ----- ESPECIAL (arcoíris) — banners exclusivos vinculados a temas especiales (Dune, Graduation...) -----
export const BANNERS_ESPECIALES = TEMAS_TIENDA
  .filter(function (t) { return !!t.banner; })
  .map(function (t) {
    return {
      id: "banner-tema-" + t.id,
      nombre: t.nombre,
      rareza: "especial",
      temaId: t.id,
      temaNombre: t.nombre,
      etiqueta: "Incluido con " + t.nombre,
      precioTema: t.precio,
      foco: t.banner.foco || "Mid",
      svg: t.banner.svg
    };
  });

// Banner por defecto: toma el primer Poor gratuito cuando exista, o el primero disponible como respaldo seguro
export const BANNER_DEFAULT = (BANNERS.find(function (b) { return b.rareza === "poor"; }) || BANNERS[0]).id;

export function buscarBanner(id) {
  return BANNERS.find(function (b) { return b.id === id; }) || null;
}
