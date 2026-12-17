// ===== fuegos.js: fuegos artificiales y letrero "¡NIVEL N!" al subir de nivel =====
// Todo con elementos creados al vuelo y animados con CSS (ver "FUEGOS ARTIFICIALES" en style.css). No usa imágenes.

const COLORES = ["#ffd54a", "#ff6b6b", "#7ee8fa", "#b388ff", "#69f0ae", "#ffffff"];

// Una explosión: n chispitas que salen en círculo desde (x, y) (coordenadas de la pantalla)
function explosion(capa, x, y, radio, retraso) {
  const n = 16;
  const color = COLORES[Math.floor(Math.random() * COLORES.length)];
  const color2 = COLORES[Math.floor(Math.random() * COLORES.length)];
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2;
    const chispa = document.createElement("span");
    chispa.classList.add("chispa");
    chispa.style.left = x + "px";
    chispa.style.top = y + "px";
    chispa.style.setProperty("--dx", Math.round(Math.cos(ang) * radio) + "px");   // hacia dónde viaja la chispa
    chispa.style.setProperty("--dy", Math.round(Math.sin(ang) * radio) + "px");
    chispa.style.background = i % 2 ? color : color2;
    chispa.style.animationDelay = retraso + "ms";
    capa.appendChild(chispa);
  }
}

export function fuegosArtificiales(nivel) {
  const capa = document.createElement("div");
  capa.classList.add("fuegos");
  document.body.appendChild(capa);

  // Se colocan alrededor de la barra de nivel (si la página no la tiene, arriba de la pantalla)
  const barra = document.getElementById("barra-xp");
  const r = barra && !barra.hidden ? barra.getBoundingClientRect() : { left: 0, right: window.innerWidth, top: 140, width: window.innerWidth };
  const ancho = r.width || window.innerWidth;
  const y = Math.max(60, r.top);

  explosion(capa, r.left + ancho * 0.84, y - 38, 54, 0);       // la grande: arriba a la derecha (junto a la moneda)
  explosion(capa, r.left + ancho * 0.62, y - 62, 40, 260);
  explosion(capa, r.left + ancho * 0.92, y - 78, 34, 520);
  explosion(capa, r.left + ancho * 0.30, y - 52, 36, 700);
  explosion(capa, r.left + ancho * 0.72, y - 24, 30, 950);

  const letrero = document.createElement("div");
  letrero.classList.add("fuegos-letrero");
  letrero.textContent = "¡NIVEL " + nivel + "!";
  letrero.style.left = (r.left + ancho * 0.32) + "px";
  letrero.style.top = (y - 30) + "px";
  capa.appendChild(letrero);

  setTimeout(function () { capa.remove(); }, 2800);
}
