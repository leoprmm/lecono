// ===== banners.js: catálogo de banners de la tienda (todos dibujados desde cero, originales) =====
// Cada banner es un dibujo SVG de solo líneas. Usan "currentColor": el color lo pone el CSS (.banner { color: var(--acento) }),
// así cada banner cambia de colores con tu tema. El fondo (degradado) también lo pone el CSS.
// Para agregar uno nuevo: copia un elemento de la lista BANNERS y cambia id, nombre, precio y dibujo.

// Generador de números "al azar" PERO repetibles (misma semilla = mismo resultado), para que las estrellas no se muevan
function azar(semilla) {
  let s = semilla;
  return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// n estrellitas (puntitos) repartidas hasta la altura ymax
function estrellas(semilla, n, ymax) {
  const r = azar(semilla);
  let out = "";
  for (let i = 0; i < n; i++) {
    out += '<circle cx="' + Math.round(r() * 1200) + '" cy="' + Math.round(r() * ymax) + '" r="' + (0.8 + r() * 1.4).toFixed(1) + '" fill="currentColor" stroke="none" opacity="' + (0.3 + r() * 0.6).toFixed(2) + '"/>';
  }
  return out;
}

// Silueta de murciélago en (x, y) con tamaño s
function murcielago(x, y, s) {
  return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 0C6-10 14-10 20-3C26-10 34-10 40 0C34-4 28-2 20 6C12-2 6-4 0 0Z" fill="currentColor" stroke="none"/>';
}

// Envoltura común de todos los banners
function envolver(contenido) {
  return '<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + contenido + '</svg>';
}

// Ciudad: edificios de distintas alturas con ventanitas
function ciudad() {
  const r = azar(7);
  let out = "", x = 0;
  while (x < 1200) {
    const w = 50 + Math.floor(r() * 70), h = 70 + Math.floor(r() * 150);
    out += '<path d="M' + x + ' 300V' + (300 - h) + 'H' + (x + w) + 'V300"/>';
    for (let wy = 300 - h + 18; wy < 285; wy += 22) {
      for (let wx = x + 12; wx < x + w - 8; wx += 16) {
        if (r() > 0.55) { out += '<rect x="' + wx + '" y="' + wy + '" width="5" height="8" fill="currentColor" stroke="none" opacity=".55"/>'; }
      }
    }
    x += w;
  }
  return out;
}

// Pinos del bosque: triángulos apilados
function pinos(semilla, y0, escala, op) {
  const r = azar(semilla);
  let out = '<g opacity="' + op + '">';
  for (let x = -20; x < 1220; x += 40 + Math.floor(r() * 50)) {
    const h = (60 + r() * 70) * escala;
    out += '<path d="M' + x + ' ' + y0 + 'L' + (x + 18 * escala) + ' ' + (y0 - h) + 'L' + (x + 36 * escala) + ' ' + y0 + 'Z"/>';
    out += '<path d="M' + (x + 6 * escala) + ' ' + (y0 - h * 0.45) + 'H' + (x + 30 * escala) + '" opacity=".6"/>';
  }
  return out + "</g>";
}


// ---- Ayudas para los banners nuevos (tormenta, telaraña y amanecer) ----

// Nube esponjosa hecha de varias bolitas (círculos) con relleno suave: x,y = centro, w = ancho
function nube(x, y, w, op) {
  const r = w / 5;
  return '<g fill="currentColor" stroke="none" opacity="' + op + '">' +
    '<circle cx="' + (x - r * 1.6) + '" cy="' + y + '" r="' + r * 0.9 + '"/>' +
    '<circle cx="' + (x - r * 0.6) + '" cy="' + (y - r * 0.5) + '" r="' + r * 1.25 + '"/>' +
    '<circle cx="' + (x + r * 0.8) + '" cy="' + (y - r * 0.2) + '" r="' + r * 1.1 + '"/>' +
    '<circle cx="' + (x + r * 1.9) + '" cy="' + (y + r * 0.1) + '" r="' + r * 0.8 + '"/>' +
    '<rect x="' + (x - r * 2.4) + '" y="' + y + '" width="' + r * 5.1 + '" height="' + r * 0.7 + '" rx="' + r * 0.35 + '"/></g>';
}

// Rayo en zigzag que baja desde (x, y) con n tramos. Puede llevar una ramita.
function rayo(x, y, n, semilla, op) {
  const r = azar(semilla);
  let d = "M" + x + " " + y, px = x, py = y, rama = "";
  for (let i = 0; i < n; i++) {
    px += (r() - 0.5) * 46; py += 26 + r() * 20;
    d += "L" + Math.round(px) + " " + Math.round(py);
    if (i === 1) { rama = '<path d="M' + Math.round(px) + ' ' + Math.round(py) + 'l' + (14 + r() * 18) + ' ' + (24 + r() * 10) + 'l-8 14" stroke-width="1.5"/>'; }
  }
  return '<g opacity="' + op + '"><path d="' + d + '" stroke-width="3"/>' + rama + '</g>' +
    '<path d="' + d + '" stroke-width="9" opacity="' + (op * 0.12) + '"/>';   // resplandor del rayo
}

// Lluvia: rayitas inclinadas
function lluvia(semilla, n) {
  const r = azar(semilla);
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = Math.round(r() * 1250), y = Math.round(80 + r() * 210), l = 12 + r() * 14;
    d += "M" + x + " " + y + "l-" + (l * 0.3).toFixed(1) + " " + l.toFixed(1);
  }
  return '<path d="' + d + '" stroke-width="1.4" opacity=".4"/>';
}

// Telaraña de verdad: rayos desde el centro + anillos curvos entre ellos + gotas de rocío
function telarana(cx, cy, radio, rayos, anillos, semilla) {
  const r = azar(semilla);
  const ang = [];
  for (let k = 0; k < rayos; k++) { ang.push(k * 2 * Math.PI / rayos + (r() - 0.5) * 0.12); }
  let radiales = "", aros = "", gotas = "";
  ang.forEach(function (a) {
    radiales += "M" + cx + " " + cy + "L" + Math.round(cx + Math.cos(a) * radio * 1.15) + " " + Math.round(cy + Math.sin(a) * radio * 1.15);
  });
  for (let i = 1; i <= anillos; i++) {
    const rad = (radio * i / anillos) * (0.92 + r() * 0.1);
    for (let k = 0; k < rayos; k++) {
      const a1 = ang[k], a2 = ang[(k + 1) % rayos];
      const x1 = cx + Math.cos(a1) * rad, y1 = cy + Math.sin(a1) * rad;
      const x2 = cx + Math.cos(a2) * rad, y2 = cy + Math.sin(a2) * rad;
      const am = (a1 + (k === rayos - 1 ? a2 + 2 * Math.PI : a2)) / 2;
      const cr = rad * 0.9;                      // el hilo se "cuelga" hacia el centro (curva)
      aros += "M" + x1.toFixed(0) + " " + y1.toFixed(0) + "Q" + (cx + Math.cos(am) * cr).toFixed(0) + " " + (cy + Math.sin(am) * cr).toFixed(0) + " " + x2.toFixed(0) + " " + y2.toFixed(0);
      if (i % 2 === 0 && r() > 0.45) { gotas += '<circle cx="' + x1.toFixed(0) + '" cy="' + y1.toFixed(0) + '" r="' + (2 + r() * 2).toFixed(1) + '" fill="currentColor" stroke="none" opacity=".8"/>'; }
    }
  }
  return '<path d="' + radiales + '" opacity=".75"/><path d="' + aros + '" stroke-width="1.4" opacity=".6"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="currentColor" stroke="none"/>' + gotas;
}

// Cordillera: una línea de montañas con relleno suave
function monte(semilla, base, alto, op) {
  const r = azar(semilla);
  let d = "M-10 300L-10 " + base;
  for (let x = 0; x <= 1210; x += 60) { d += "L" + x + " " + Math.round(base - r() * alto); }
  d += "L1210 300Z";
  return '<path d="' + d + '" fill="currentColor" opacity="' + op + '"/>';
}

// Tablero de ajedrez visto desde arriba, minimalista: casillas alternadas, un poquito girado, y dos casillas resaltadas
function tableroPlano() {
  const t = 80, cols = 18, filas = 6;
  let out = '<g transform="rotate(-7 600 150)">';
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) {
      const x = -90 + c * t, y = -60 + f * t, oscura = (f + c) % 2 === 0;
      out += '<rect x="' + x + '" y="' + y + '" width="' + t + '" height="' + t + '"' +
        (oscura ? ' fill="currentColor" stroke="none" opacity=".13"' : ' stroke-width="1" opacity=".16"') + '/>';
    }
  }
  // dos casillas resaltadas (como las de la última jugada)
  [[7, 2], [9, 3]].forEach(function (p) {
    out += '<rect x="' + (-90 + p[0] * t + 3) + '" y="' + (-60 + p[1] * t + 3) + '" width="' + (t - 6) + '" height="' + (t - 6) + '" rx="6" fill="currentColor" stroke="none" opacity=".22"/>';
  });
  return out + '</g>';
}

// ---- Ayudas para los banners temáticos (Dark Fantasy, Videojuegos, Anime) ----

// Brazas o chispas flotando (Dark Fantasy / Anime)
function chispas(semilla, n, xMin, xMax) {
  const r = azar(semilla);
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = Math.round(xMin + r() * (xMax - xMin));
    const y = Math.round(25 + r() * 255);
    const s = (1.2 + r() * 2.4).toFixed(1);
    out += '<circle cx="' + x + '" cy="' + y + '" r="' + s + '" fill="currentColor" stroke="none" opacity="' + (0.25 + r() * 0.55).toFixed(2) + '"/>';
  }
  return out;
}

// Rejilla en perspectiva retro (Videojuegos / Synthwave)
function rejillaArcade() {
  let out = '<path d="M0 185H1200" stroke-width="2.2" opacity=".75"/>';
  const ys = [198, 214, 234, 258, 286];
  ys.forEach(function (y, i) {
    out += '<path d="M0 ' + y + 'H1200" stroke-width="1.3" opacity="' + (0.22 + i * 0.08).toFixed(2) + '"/>';
  });
  for (let k = -9; k <= 9; k++) {
    out += '<path d="M' + (600 + k * 42) + ' 185L' + (600 + k * 145) + ' 300" stroke-width="1.3" opacity=".32"/>';
  }
  return out;
}

// Invasor pixelado retro en (x, y) con escala s
function invasor(x, y, s) {
  const pts = [
    [2,0],[8,0],[3,1],[7,1],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],[8,2],
    [1,3],[2,3],[4,3],[5,3],[6,3],[8,3],[9,3],
    [0,4],[1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[8,4],[9,4],[10,4],
    [0,5],[2,5],[3,5],[4,5],[5,5],[6,5],[7,5],[8,5],[10,5],
    [0,6],[2,6],[8,6],[10,6],[3,7],[4,7],[6,7],[7,7]
  ];
  let out = '<g fill="currentColor" stroke="none" opacity=".55">';
  pts.forEach(function (p) {
    out += '<rect x="' + (x + p[0] * s) + '" y="' + (y + p[1] * s) + '" width="' + s + '" height="' + s + '"/>';
  });
  return out + '</g>';
}

// Sello arcano de jefe (Videojuegos / Dark Fantasy)
function selloJefe(cx, cy, radio) {
  let out = '<g opacity=".82">' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + radio + '" stroke-width="2.2"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + Math.round(radio * 0.84) + '" stroke-dasharray="10 6" opacity=".65"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + Math.round(radio * 0.56) + '" stroke-width="1.6" opacity=".75"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + Math.round(radio * 0.22) + '" fill="currentColor" opacity=".2"/>';
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4;
    const x1 = Math.round(cx + Math.cos(a) * radio * 0.56), y1 = Math.round(cy + Math.sin(a) * radio * 0.56);
    const x2 = Math.round(cx + Math.cos(a) * radio), y2 = Math.round(cy + Math.sin(a) * radio);
    out += '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" opacity=".55"/>';
  }
  // Dos cuadrados rotados formando estrella de 8 puntas
  const r2 = Math.round(radio * 0.78);
  out += '<rect x="' + (cx - r2 * 0.7).toFixed(0) + '" y="' + (cy - r2 * 0.7).toFixed(0) + '" width="' + (r2 * 1.4).toFixed(0) + '" height="' + (r2 * 1.4).toFixed(0) + '" opacity=".5"/>';
  out += '<rect x="' + (cx - r2 * 0.7).toFixed(0) + '" y="' + (cy - r2 * 0.7).toFixed(0) + '" width="' + (r2 * 1.4).toFixed(0) + '" height="' + (r2 * 1.4).toFixed(0) + '" transform="rotate(45 ' + cx + ' ' + cy + ')" opacity=".5"/>';
  return out + '</g>';
}

// Pétalos de sakura arrastrados por el viento (Anime)
function petalos(semilla, n) {
  const r = azar(semilla);
  let out = '<g fill="currentColor" stroke="none">';
  for (let i = 0; i < n; i++) {
    const x = Math.round(r() * 1180), y = Math.round(20 + r() * 250);
    const rot = Math.round(r() * 180);
    const sc = (0.65 + r() * 0.7).toFixed(2);
    out += '<path transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + sc + ')" d="M0 0C5-5 12-4 14 0C12 4 5 5 0 0Z" opacity="' + (0.2 + r() * 0.5).toFixed(2) + '"/>';
  }
  return out + '</g>';
}

const BANNERS = [
  {
    id: "jaque", nombre: "Jaque mate", precio: 0, foco: "Mid",   // GRATIS: tablero minimalista visto desde arriba
    svg: envolver(tableroPlano())
  },
  {
    id: "amanecer", nombre: "Amanecer", precio: 0,   // GRATIS: viene incluido desde el inicio
    svg: envolver(
      (function () {
        let rayos = "";
        for (let k = 0; k < 28; k++) {
          const a = Math.PI + (k + 0.5) * Math.PI / 28, ini = 82, fin = k % 2 ? 125 : 160;
          rayos += "M" + Math.round(600 + Math.cos(a) * ini) + " " + Math.round(215 + Math.sin(a) * ini) + "L" + Math.round(600 + Math.cos(a) * fin) + " " + Math.round(215 + Math.sin(a) * fin);
        }
        return '<path d="' + rayos + '" opacity=".55"/>';
      })() +
      '<circle cx="600" cy="215" r="62" fill="currentColor" stroke="none" opacity=".28"/><circle cx="600" cy="215" r="62"/>' +
      '<path d="M200 70C216 58 232 58 246 70M250 90C262 80 274 80 284 90M930 60C944 48 960 48 972 60" stroke-width="2.4"/>' +
      monte(21, 230, 120, .18) + monte(5, 262, 90, .3) + monte(13, 292, 60, .5) +
      estrellas(61, 18, 70))
  },
  {
    id: "dunas", nombre: "Mar de arena", precio: 120, foco: "Max",
    svg: envolver(
      '<circle cx="910" cy="96" r="52" fill="currentColor" stroke="none" opacity=".18"/><circle cx="910" cy="96" r="52"/><circle cx="910" cy="96" r="68" opacity=".32"/>' +
      '<circle cx="790" cy="64" r="14" fill="currentColor" stroke="none" opacity=".15"/><circle cx="790" cy="64" r="14" opacity=".6"/>' +
      '<path d="M0 235C150 186 260 186 400 222C540 258 650 164 810 198C960 228 1065 182 1200 212V300H0Z" fill="currentColor" opacity=".1"/>' +
      '<path d="M0 235C150 186 260 186 400 222C540 258 650 164 810 198C960 228 1065 182 1200 212"/>' +
      '<path d="M0 264C130 230 280 240 420 262C560 284 700 222 860 245C1000 262 1100 240 1200 252V300H0Z" fill="currentColor" opacity=".16"/>' +
      '<path d="M0 264C130 230 280 240 420 262C560 284 700 222 860 245C1000 262 1100 240 1200 252" opacity=".75"/>' +
      '<path d="M0 286C160 266 300 276 460 288C640 300 760 262 940 275C1060 284 1140 276 1200 280" opacity=".5"/>' +
      estrellas(3, 28, 120))
  },
  {
    id: "orbita", nombre: "Órbita", precio: 120, foco: "Max",
    svg: envolver(
      '<circle cx="880" cy="150" r="70" fill="currentColor" stroke="none" opacity=".16"/><circle cx="880" cy="150" r="70"/>' +
      '<path d="M842 104C870 116 908 112 932 96M826 142C864 156 912 150 946 132M836 184C872 194 912 188 936 172" opacity=".35"/>' +
      '<ellipse cx="880" cy="150" rx="146" ry="30" transform="rotate(-18 880 150)" stroke-width="2.4"/>' +
      '<ellipse cx="880" cy="150" rx="215" ry="62" transform="rotate(-18 880 150)" stroke-dasharray="4 9" opacity=".5"/>' +
      '<circle cx="705" cy="95" r="9" fill="currentColor" opacity=".45"/><circle cx="705" cy="95" r="9"/><circle cx="1050" cy="228" r="6" fill="currentColor"/>' +
      '<circle cx="250" cy="200" r="26" fill="currentColor" opacity=".12"/><circle cx="250" cy="200" r="26" opacity=".7"/>' +
      '<path d="M232 196C244 206 258 206 268 198" opacity=".6"/>' +
      estrellas(11, 70, 300))
  },
  {
    id: "ciudad", nombre: "Ciudad neón", precio: 150, foco: "Max",
    svg: envolver(
      '<circle cx="990" cy="76" r="36" fill="currentColor" stroke="none" opacity=".18"/><circle cx="990" cy="76" r="36"/>' +
      '<path d="M954 76H1026M962 90H1018M972 102H1008" opacity=".45"/>' +
      ciudad() + estrellas(5, 36, 120))
  },
  {
    id: "bosque", nombre: "Bosque en niebla", precio: 150,
    svg: envolver(
      '<circle cx="300" cy="80" r="38" fill="currentColor" stroke="none" opacity=".16"/><circle cx="300" cy="80" r="38"/>' +
      '<circle cx="300" cy="80" r="54" opacity=".22"/>' +
      pinos(2, 250, 1.3, 0.45) + pinos(9, 290, 1.7, 0.9) +
      '<path d="M0 198H420M600 214H1200M180 238H760" opacity=".28" stroke-dasharray="2 10"/>' + estrellas(8, 30, 120))
  },
  {
    id: "tormenta", nombre: "Tormenta", precio: 200,
    svg: envolver(
      lluvia(5, 120) +
      nube(180, 70, 330, .22) + nube(520, 50, 420, .28) + nube(900, 75, 380, .22) + nube(1120, 40, 300, .2) +
      nube(330, 110, 300, .14) + nube(740, 100, 340, .14) +
      rayo(520, 120, 6, 11, 1) + rayo(930, 135, 5, 23, .8) + rayo(190, 120, 4, 31, .55) +
      '<path d="M0 270C120 255 200 285 320 268C440 252 520 285 660 266C780 250 900 284 1040 266C1110 258 1160 268 1200 264" opacity=".5"/>' +
      '<path d="M0 290C140 278 260 296 400 286C560 276 700 298 860 286C980 278 1100 294 1200 286" opacity=".3"/>')
  },
  {
    id: "telarana", nombre: "Telaraña", precio: 200, foco: "Max",
    svg: envolver(
      telarana(900, 120, 250, 14, 7, 3) +
      telarana(110, 250, 150, 10, 5, 8) +
      '<path d="M900 120L1200 -20M900 120L640 0M900 120L1200 330" opacity=".4"/>' +
      '<path d="M420 0V90" opacity=".5"/><circle cx="420" cy="96" r="3.5" fill="currentColor" stroke="none"/>' +
      estrellas(14, 40, 300))
  },
  {
    id: "pulso", nombre: "Pulso", precio: 200,
    svg: envolver(
      '<path d="M0 150H220L250 150L275 70L305 235L330 150H520L545 150L568 95L595 205L620 150H820L845 150L866 55L898 250L925 150H1200"/>' +
      '<path d="M0 60H1200M0 150H1200M0 240H1200M100 0V300M300 0V300M500 0V300M700 0V300M900 0V300M1100 0V300" opacity=".12" stroke-width="1"/>')
  },
  {
    id: "circuito", nombre: "Circuito", precio: 200,
    svg: envolver(
      '<path d="M0 70H180L220 110H420L470 60H700"/><path d="M0 150H120L170 200H380L420 240H820"/><path d="M0 230H80L110 260H260"/>' +
      '<path d="M700 60H780L830 110H1010L1050 70H1200"/><path d="M820 240H900L940 200H1120L1160 240H1200"/><path d="M470 60V10M420 110V160L380 200" opacity=".6"/>' +
      '<circle cx="700" cy="60" r="7"/><circle cx="820" cy="240" r="7"/><circle cx="260" cy="260" r="6"/><circle cx="1200" cy="70" r="6"/><circle cx="470" cy="10" r="5"/>' +
      '<rect x="560" y="150" width="90" height="60" rx="8"/><path d="M575 150V138M600 150V138M625 150V138M575 210V222M600 210V222M625 210V222M560 170H548M560 190H548M650 170H662M650 190H662" opacity=".8"/>')
  },
  {
    id: "castillo", nombre: "Castillo nocturno", precio: 300, foco: "Mid",
    svg: envolver(
      '<circle cx="940" cy="85" r="46" fill="currentColor" stroke="none" opacity=".18"/><circle cx="940" cy="85" r="46"/><path d="M960 60C942 68 935 92 946 112" opacity=".5"/>' +
      '<path d="M560 300V132L600 66L640 132V300Z" fill="currentColor" opacity=".16"/>' +
      '<path d="M560 300V132L600 66L640 132V300"/><path d="M595 168V194H605V168A5 5 0 0 0 595 168Z" fill="currentColor" opacity=".5"/>' +
      '<path d="M470 300V172L500 124L530 172V300Z" fill="currentColor" opacity=".12"/><path d="M470 300V172L500 124L530 172V300"/>' +
      '<path d="M670 300V172L700 124L730 172V300Z" fill="currentColor" opacity=".12"/><path d="M670 300V172L700 124L730 172V300"/>' +
      '<path d="M410 300V222H470M730 222H790V300"/>' +
      '<path d="M410 222V208H422V222M438 222V208H450V222M730 222V208H742V222M758 222V208H770V222"/>' +
      '<path d="M0 299H1200" opacity=".5"/><path d="M360 299L395 270L430 299M780 299L815 262L850 299" opacity=".35"/>' +
      murcielago(300, 90, 1.1) + murcielago(380, 50, 0.8) + murcielago(250, 140, 0.7) + murcielago(780, 60, 1) + murcielago(1060, 140, 0.8) +
      estrellas(21, 50, 150))
  },
  {
    id: "torre", nombre: "Torre arcana", precio: 300, foco: "Mid",
    svg: envolver(
      '<circle cx="615" cy="118" r="90" opacity=".18" stroke-dasharray="6 8"/>' +
      '<path d="M570 300L585 118H645L660 300Z" fill="currentColor" opacity=".14"/>' +
      '<path d="M570 300L585 118H645L660 300"/><path d="M558 118L615 24L672 118Z" fill="currentColor" opacity=".2"/><path d="M558 118L615 24L672 118Z"/>' +
      '<path d="M606 190V214H624V190A9 9 0 0 0 606 190Z" fill="currentColor" opacity=".45"/>' +
      '<path d="M592 240H638M588 268H642" opacity=".6"/>' +
      '<path d="M300 80C280 88 276 118 296 130C270 128 256 100 270 80C280 64 300 66 306 76Z" fill="currentColor" opacity=".3"/>' +
      '<path d="M840 70L846 88L864 90L850 100L855 118L840 108L825 118L830 100L816 90L834 88Z" fill="currentColor" opacity=".25"/>' +
      '<path d="M0 299H1200" opacity=".4"/><path d="M820 299C850 270 900 270 930 299M280 299C310 275 350 275 380 299" opacity=".35"/>' +
      '<circle cx="615" cy="75" r="5" fill="currentColor"/><path d="M615 70V50M600 78L585 70M630 78L645 70" opacity=".5"/>' +
      estrellas(33, 65, 200))
  },
  // ===== NUEVOS BANNERS: VIDEOJUEGOS, DARK FANTASY Y ANIME =====
  {
    id: "arcade", nombre: "Horizonte 8-Bit", precio: 180, foco: "Mid",   // Videojuegos retro
    svg: envolver(
      '<circle cx="600" cy="142" r="76" fill="currentColor" stroke="none" opacity=".16"/><circle cx="600" cy="142" r="76" stroke-width="2.4"/>' +
      '<path d="M526 142H674M530 156H670M538 168H662M550 179H650" stroke-width="3" opacity=".55"/>' +
      rejillaArcade() +
      invasor(230, 56, 4.5) + invasor(910, 48, 5) + invasor(1040, 108, 3.5) +
      '<path d="M360 120l10-10l10 10l-10 10Z M820 118l8-8l8 8l-8 8Z" fill="currentColor" opacity=".45"/>' +
      estrellas(77, 45, 170))
  },
  {
    id: "mazmorra", nombre: "Sello del Jefe", precio: 220, foco: "Max",   // Videojuegos RPG / Boss arena
    svg: envolver(
      selloJefe(890, 148, 106) +
      // Columnas rotas de arena de jefe
      '<path d="M640 300V128L668 110L688 126V300Z" fill="currentColor" opacity=".12"/><path d="M640 300V128L668 110L688 126V300"/>' +
      '<path d="M1085 300V116L1112 96L1136 118V300Z" fill="currentColor" opacity=".12"/><path d="M1085 300V116L1112 96L1136 118V300"/>' +
      '<path d="M210 300V195L232 182L248 198V300" opacity=".45"/>' +
      // Fragmentos flotando en gravedad arcana
      '<path d="M740 72l14-18l10 14l-12 16Z M1030 62l16-12l8 18l-16 8Z M470 112l12-16l10 12l-10 14Z" fill="currentColor" opacity=".28"/>' +
      '<path d="M0 296H1200" opacity=".4"/>' +
      chispas(81, 36, 560, 1180) + estrellas(82, 28, 160))
  },
  {
    id: "torii", nombre: "Santuario carmesí", precio: 240, foco: "Max",   // Anime japonés
    svg: envolver(
      // Luna llena monumental detrás del portal Torii
      '<circle cx="910" cy="136" r="88" fill="currentColor" stroke="none" opacity=".16"/><circle cx="910" cy="136" r="88" stroke-width="2.4"/>' +
      // Portal Torii estilizado sobre la colina
      '<path d="M770 104C845 120 975 120 1050 104L1040 122C970 134 850 134 780 122Z" fill="currentColor" opacity=".55"/>' +
      '<path d="M794 148H1026V160H794Z" fill="currentColor" opacity=".42"/>' +
      '<path d="M830 124V276H848V124M972 124V276H990V124" fill="currentColor" opacity=".48"/>' +
      '<path d="M902 128V154H918V128" fill="currentColor" opacity=".6"/>' +
      // Colina y ráfagas de viento con pétalos
      '<path d="M580 300C700 252 840 242 970 256C1060 266 1135 282 1200 292V300Z" fill="currentColor" opacity=".22"/>' +
      '<path d="M80 160C240 132 390 192 560 150M180 218C340 198 510 236 690 202" opacity=".32" stroke-dasharray="14 8"/>' +
      petalos(91, 34))
  },
  {
    id: "eclipse", nombre: "Eclipse maldito", precio: 250, foco: "Max",   // Dark Fantasy (Berserk / Souls)
    svg: envolver(
      // Corona ardiente del eclipse y disco oscuro interior
      '<circle cx="905" cy="116" r="82" opacity=".22" stroke-width="10"/>' +
      '<circle cx="905" cy="116" r="68" stroke-width="3.2"/>' +
      '<circle cx="905" cy="116" r="64" fill="#000" stroke="none" opacity=".68"/>' +
      '<path d="M905 32V10M905 200V224M822 116H792M988 116H1020M846 58L828 40M964 58L982 40M846 174L828 192M964 174L982 192" stroke-width="2.2" opacity=".65"/>' +
      // Risco oscuro + gran espada clavada en la cumbre
      '<path d="M620 300L740 236L825 258L910 212L1010 248L1120 226L1200 278V300Z" fill="currentColor" opacity=".24"/>' +
      '<path d="M620 300L740 236L825 258L910 212L1010 248L1120 226L1200 278"/>' +
      // Gran espada (greatsword) silueteada
      '<path d="M884 226L896 154L908 226Z" fill="currentColor" opacity=".65"/><path d="M876 178H916M896 154V132" stroke-width="3.4"/>' +
      // Neblina baja y brasas
      '<path d="M0 274C190 256 380 288 570 268C760 250 960 286 1200 264" opacity=".32"/>' +
      chispas(66, 42, 480, 1180) + estrellas(67, 24, 150))
  },
  {
    id: "hoguera", nombre: "Hoguera eterna", precio: 250, foco: "Max",   // Dark Fantasy (Bonfire)
    svg: envolver(
      // Arcos góticos en ruinas al fondo
      '<path d="M660 300V120Q710 60 760 120V300M1040 300V136Q1085 82 1130 136V300" opacity=".28"/>' +
      // Llamas estilizadas envolviendo la espada espiral
      '<path d="M900 252C850 228 844 166 882 126C876 158 898 164 904 102C932 146 958 188 940 232C930 248 916 254 900 252Z" fill="currentColor" opacity=".22"/>' +
      '<path d="M900 252C850 228 844 166 882 126C876 158 898 164 904 102C932 146 958 188 940 232C930 248 916 254 900 252Z" stroke-width="2.4"/>' +
      '<path d="M902 248C878 226 880 186 904 156C924 188 928 222 902 248Z" fill="currentColor" opacity=".35"/>' +
      // Espada clavada en el montículo de cenizas
      '<path d="M896 266L908 118" stroke-width="3.4"/><path d="M884 146L928 152" stroke-width="3"/>' +
      '<path d="M830 296C856 262 946 262 974 296Z" fill="currentColor" opacity=".32"/>' +
      '<path d="M0 296H1200" opacity=".4"/>' +
      chispas(53, 46, 700, 1100))
  },
  {
    id: "katana", nombre: "Corte lunar", precio: 280, foco: "Max",   // Anime acción
    svg: envolver(
      // Luna partida en dos por un corte limpio en diagonal
      '<path d="M815 156A84 84 0 0 1 954 68L815 156Z" fill="currentColor" opacity=".2"/><path d="M815 156A84 84 0 0 1 954 68L815 156Z" stroke-width="2.4"/>' +
      '<path d="M836 176L974 88A84 84 0 0 1 836 176Z" fill="currentColor" opacity=".16"/><path d="M836 176L974 88A84 84 0 0 1 836 176Z" stroke-width="2.4"/>' +
      // Estela brillante del corte de katana
      '<path d="M520 278C690 218 870 132 1150 18" stroke-width="3.6"/>' +
      '<path d="M560 278C720 222 890 144 1140 36" stroke-width="1.6" opacity=".55"/>' +
      // Líneas de velocidad estilo manga
      '<path d="M1040 160L1200 130M1050 205L1200 195M1010 245L1200 255M240 60L420 90M120 120L340 142" opacity=".3" stroke-width="1.4"/>' +
      chispas(98, 38, 600, 1180) + estrellas(99, 30, 190))
  },
  {
    id: "aurora", nombre: "Aurora", precio: 500,
    svg: envolver(
      '<path d="M0 150C150 60 260 210 420 120C560 40 700 190 860 100C990 40 1100 150 1200 90V210C1060 250 940 165 820 205C680 260 540 165 400 225C250 285 140 195 0 240Z" fill="currentColor" stroke="none" opacity=".1"/>' +
      '<path d="M0 150C150 60 260 210 420 120C560 40 700 190 860 100C990 40 1100 150 1200 90" stroke-width="3"/>' +
      '<path d="M0 185C150 95 260 245 420 155C560 75 700 225 860 135C990 75 1100 185 1200 125" opacity=".75"/>' +
      '<path d="M0 220C150 130 260 280 420 190C560 110 700 260 860 170C990 110 1100 220 1200 160" opacity=".5"/>' +
      '<path d="M0 255C150 165 260 315 420 225C560 145 700 295 860 205C990 145 1100 255 1200 195" opacity=".3"/>' +
      '<path d="M0 285H1200" opacity=".2"/>' + estrellas(47, 78, 140))
  }
];

// Busca un banner por su id (devuelve undefined si no existe)
export function buscarBanner(id) {
  return BANNERS.find(function (b) { return b.id === id; });
}

export { BANNERS };