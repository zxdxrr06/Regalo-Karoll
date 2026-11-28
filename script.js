(() => {
  "use strict";

  const canvas = document.getElementById("giftCanvas");
  const startButton = document.getElementById("startButton");
  const statusText = document.getElementById("statusText");

  if (!canvas || !startButton || !statusText) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    statusText.textContent = "ESTE NAVEGADOR NO PUDO INICIAR LA ANIMACIÓN";
    startButton.disabled = true;
    return;
  }

  const W = 420;
  const H = 760;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = W * pixelRatio;
  canvas.height = H * pixelRatio;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const FLOWER_START = 0;
  const CAT_START = 5.3;
  const WINK_START = 8.7;
  const HEART_START = 10.2;
  const LETTER_START = 16.8;
  const COMPLETE_AT = 27.5;
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let startedAt = 0;
  let running = false;
  let frameId = 0;
  let elapsed = 0;

  const flowers = [
    { x: 104, top: 310, color: "#ff6eaa", delay: 0.1, lean: -1 },
    { x: 210, top: 272, color: "#ffd36c", delay: 0.75, lean: 0 },
    { x: 316, top: 310, color: "#8c9cff", delay: 1.35, lean: 1 },
    { x: 157, top: 345, color: "#c58cff", delay: 1.8, lean: -1 },
    { x: 263, top: 345, color: "#ff8a67", delay: 2.2, lean: 1 }
  ];

  const stars = Array.from({ length: 54 }, (_, i) => ({
    x: (i * 73 + 19) % W,
    y: (i * 137 + 31) % H,
    phase: (i * 0.71) % 6.28,
    size: i % 5 === 0 ? 2 : 1
  }));

  function clamp(value, min = 0, max = 1) {
    return Math.max(min, Math.min(max, value));
  }

  function smooth(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }

  function centeredText(text, y, size, color, alpha = 1, spacing = 0) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.font = `${size}px "Courier New", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    if (!spacing) {
      ctx.fillText(text, W / 2, y);
    } else {
      const chars = [...text];
      const total = chars.reduce((sum, char) => sum + ctx.measureText(char).width, 0) + spacing * (chars.length - 1);
      let x = (W - total) / 2;
      for (const char of chars) {
        ctx.fillText(char, x, y);
        x += ctx.measureText(char).width + spacing;
      }
    }
    ctx.restore();
  }

  function drawBackground(time) {
    ctx.fillStyle = "#030508";
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W / 2, H * 0.48, 12, W / 2, H * 0.48, 340);
    glow.addColorStop(0, "rgba(17, 49, 57, 0.25)");
    glow.addColorStop(1, "rgba(2, 4, 7, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    for (const star of stars) {
      const pulse = 0.25 + (Math.sin(time * 1.2 + star.phase) + 1) * 0.22;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = star.phase > 3 ? "#78d9d4" : "#8b9eae";
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(180, 220, 230, 0.025)";
    for (let y = 0; y < H; y += 5) ctx.fillRect(0, y, W, 1);

    centeredText("< MEMORIA / JARDÍN DIGITAL >", 38, 10, "#64818d", 0.85, 1.1);
    ctx.strokeStyle = "rgba(105, 157, 171, 0.18)";
    ctx.beginPath();
    ctx.moveTo(38, 58);
    ctx.lineTo(W - 38, 58);
    ctx.stroke();
  }

  function drawFlower(flower, time, opacity = 1) {
    const progress = smooth((time - flower.delay) / 2.7);
    if (progress <= 0) return;

    const stemProgress = clamp(progress * 1.25);
    const petalProgress = clamp((progress - 0.28) / 0.48);
    const baseY = flower.top + 150;
    const stemHeight = 76 * stemProgress;
    const lean = flower.lean * 9;

    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#63c98b";
    ctx.globalAlpha = stemProgress * opacity;
    ctx.beginPath();
    ctx.moveTo(flower.x, baseY);
    ctx.quadraticCurveTo(flower.x + lean, baseY - stemHeight * 0.55, flower.x + lean * 0.4, baseY - stemHeight);
    ctx.stroke();

    if (stemProgress > 0.34) {
      ctx.fillStyle = "#4da978";
      ctx.globalAlpha = clamp((stemProgress - 0.34) * 2.2) * opacity;
      ctx.beginPath();
      ctx.ellipse(flower.x - 12, baseY - 37, 14, 5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(flower.x + 12, baseY - 54, 13, 5, 0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    if (petalProgress > 0) {
      const petalY = baseY - stemHeight - 3;
      ctx.globalAlpha = petalProgress * opacity;
      ctx.fillStyle = flower.color;
      ctx.shadowColor = flower.color;
      ctx.shadowBlur = 17;
      ctx.beginPath();
      ctx.moveTo(flower.x - 19, petalY + 4);
      ctx.quadraticCurveTo(flower.x - 25, petalY - 25, flower.x - 8, petalY - 30);
      ctx.quadraticCurveTo(flower.x, petalY - 18, flower.x, petalY - 30);
      ctx.quadraticCurveTo(flower.x + 19, petalY - 27, flower.x + 19, petalY + 4);
      ctx.quadraticCurveTo(flower.x, petalY + 19, flower.x - 19, petalY + 4);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,0.42)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(flower.x, petalY - 21);
      ctx.lineTo(flower.x, petalY + 7);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFlowers(time) {
    const fade = 1 - smooth((time - CAT_START + 0.05) / 1.55);
    centeredText("CADA RECUERDO", 105, 12, "#b5c7cb", smooth(time / 1.2) * fade, 2);
    centeredText("PUEDE VOLVER A FLORECER", 125, 9, "#718e98", smooth(time / 1.5) * fade, 1.2);
    for (const flower of flowers) drawFlower(flower, time, fade);
    const glow = smooth((time - 3.3) / 1.4) * fade;
    centeredText("UN PEQUEÑO JARDÍN PARA TI", 548, 10, "#91b9aa", glow, 1.2);
    centeredText("* * *", 572, 13, "#d8a2ca", glow * 0.8, 4);
  }

  function drawCat(time) {
    const reveal = smooth((time - CAT_START) / 1.7) * (1 - smooth((time - HEART_START) / 1.9));
    if (reveal <= 0) return;

    const isWinking = time >= WINK_START && time < WINK_START + 0.85;
    const catLines = [
      "    /\\_/\\",
      isWinking ? "   ( o.- )" : "   ( o.o )",
      "    > ^ <",
      "   /|   |\\",
      "  /_|___|_\\",
      "    /   \\",
      "   /_____\\"
    ];

    ctx.save();
    ctx.globalAlpha = reveal;
    ctx.shadowColor = "rgba(180, 198, 215, 0.24)";
    ctx.shadowBlur = 5;
    ctx.font = "bold 27px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#c5d0dc";
    const startY = 340;
    catLines.forEach((line, index) => ctx.fillText(line, W / 2, startY + index * 29));
    ctx.restore();

    centeredText("UN PEQUEÑO GUARDIÁN", 600, 11, "#a8bdc8", reveal, 1.4);
  }

  function drawWinkHeart(time) {
    const heartProgress = smooth((time - (WINK_START + 0.18)) / 1.25);
    if (heartProgress <= 0) return;

    // El corazoncito nace junto al ojo que guiña y flota suavemente hacia arriba.
    const x = 252 + Math.sin(time * 1.8) * 7 * heartProgress;
    const y = 365 - heartProgress * 62;
    ctx.save();
    ctx.globalAlpha = heartProgress;
    ctx.translate(x, y);
    ctx.rotate(-0.12 * heartProgress);
    ctx.scale(0.55 + heartProgress * 0.5, 0.55 + heartProgress * 0.5);
    ctx.fillStyle = "#ff78b5";
    ctx.shadowColor = "#ff4f9b";
    ctx.shadowBlur = 9;
    ctx.font = "bold 27px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("♥", 0, 0);
    ctx.restore();
  }

  function heartInside(x, y) {
    const xx = x * x;
    const yy = y * y;
    return Math.pow(xx + yy - 1, 3) - xx * Math.pow(y, 3) <= 0;
  }

  function drawHeart(time) {
    const progress = smooth((time - HEART_START) / 2.2);
    if (progress <= 0) return;

    // Contorno limpio construido con corazones, sin relleno de símbolos.
    const palette = ["#ff6fae", "#ff9bc4", "#d58bff", "#8fc9ff", "#ffd17b"];
    const points = 76;
    ctx.save();
    ctx.globalAlpha = progress;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "17px Arial, 'Noto Color Emoji', sans-serif";
    ctx.shadowBlur = 5;

    for (let i = 0; i < points; i++) {
      const t = (Math.PI * 2 * i) / points;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const px = W / 2 + x * 9.35;
      const py = 365 - y * 8.0;
      const color = palette[i % palette.length];
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.fillText(i % 3 === 0 ? "❤️" : "♡", px, py);
    }
    ctx.restore();

    const textAlpha = smooth((time - HEART_START - 0.9) / 1.25);
    if (textAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = textAlpha;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Un velo oscuro muy suave separa las frases del contorno sin crear una tarjeta visible.
      const textGlow = ctx.createRadialGradient(W / 2, 382, 12, W / 2, 382, 145);
      textGlow.addColorStop(0, "rgba(3, 5, 9, 0.72)");
      textGlow.addColorStop(1, "rgba(3, 5, 9, 0)");
      ctx.fillStyle = textGlow;
      ctx.fillRect(55, 300, 310, 150);

      ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
      ctx.shadowBlur = 4;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "rgba(3, 5, 9, 0.88)";
      ctx.fillStyle = "#ffeaf3";

      const phrase = (text, y, size, weight = "normal") => {
        ctx.font = `${weight} ${size}px "Courier New", monospace`;
        ctx.fillText(text, W / 2, y);
      };

      phrase("Tú eres mi primer amor", 326, 10, "bold");
      phrase("Quiero conocerte, aprender", 346, 9.5);
      phrase("de ti y entenderte", 360, 9.5);

      ctx.shadowColor = "rgba(255, 111, 174, 0.32)";
      ctx.shadowBlur = 3;
      ctx.fillStyle = "#fff4f8";
      phrase("TE AMO KAROLL", 385, 23, "bold");

      ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
      ctx.shadowBlur = 4;
      ctx.fillStyle = "#ffeaf3";
      phrase("Dejar de amarte no es algo", 410, 9.2);
      phrase("que se haga de la noche a la mañana", 424, 8.2);
      phrase("Siempre serás el amor de mi vida", 442, 9.2, "bold");
      ctx.restore();
    }

    centeredText("HECHO DE PEQUEÑOS RECUERDOS", 550, 10, "#a99fbd", textAlpha, 1.1);
  }

  const dedication = [
    "Siempre te amare, no importa lo que nos pase,",
    "no importa las circunstancias que tengamos,",
    "no importa los problemas,",
    "siempre serás el amor de mi vida"
  ];

  function wrapText(text, maxChars) {
    const words = text.split(" ");
    const lines = [];
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (next.length > maxChars && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawLetter(time) {
    const progress = smooth((time - LETTER_START) / 3.5);
    if (progress <= 0) return;

    // Fondo casi opaco para que el corazón anterior no se transparente detrás de la carta.
    ctx.save();
    ctx.globalAlpha = progress;
    ctx.fillStyle = "rgba(4, 7, 11, 0.985)";
    ctx.fillRect(22, 112, W - 44, 525);
    ctx.strokeStyle = "rgba(255, 111, 174, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(31, 121, W - 62, 507);
    ctx.restore();

    const lineAlpha = clamp((time - LETTER_START - 0.35) / 2.4);
    centeredText("PARA KAROLL", 170, 13, "#ffabd0", lineAlpha, 2);
    centeredText("♡", 207, 27, "#ff78b5", lineAlpha, 0);

    const lines = dedication.flatMap(line => wrapText(line, 37));
    lines.forEach((line, index) => {
      const alpha = clamp((time - LETTER_START - 0.9 - index * 0.48) / 0.65);
      centeredText(line, 278 + index * 27, 12.5, "#f2f4f7", alpha, 0);
    });

    const signatureAlpha = clamp((time - LETTER_START - 4.8) / 1.2);
    centeredText("De: Francisco, el hombre que siempre te ha amado", 500, 10, "#c8d9df", signatureAlpha, 0);
    centeredText("Para: Karoll la mujer que Francisco siempre amara ♡", 526, 10, "#ffabd0", signatureAlpha, 0);
    centeredText("CON TODO MI CARIÑO", 580, 11, "#91aeb8", signatureAlpha, 1.8);
  }

  function drawGlitch(time) {
    if (time < 3 || Math.floor(time * 2) % 7 !== 0) return;
    const y = 80 + ((Math.floor(time * 31) * 47) % 570);
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#ff5c9d";
    ctx.fillRect(28, y, W - 56, 1);
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = "#53e7e2";
    ctx.fillRect(31, y + 2, W - 62, 1);
    ctx.restore();
  }

  function updateStatus(time) {
    if (time < CAT_START) statusText.textContent = "INICIANDO JARDÍN DIGITAL...";
    else if (time < WINK_START) statusText.textContent = "UN VISITANTE HA LLEGADO";
    else if (time < HEART_START) statusText.textContent = "UN PEQUEÑO GESTO, UN CORAZÓN";
    else if (time < LETTER_START) statusText.textContent = "REUNIENDO RECUERDOS...";
    else if (time < COMPLETE_AT) statusText.textContent = "UN MENSAJE PARA TI";
    else statusText.textContent = "FIN DEL MENSAJE // CON CARIÑO ♡";
  }

  function render(time) {
    drawBackground(time);
    if (time < CAT_START + 1.5) drawFlowers(time);
    if (time >= CAT_START) drawCat(time);
    if (time >= WINK_START) drawWinkHeart(time);
    if (time >= HEART_START) drawHeart(time);
    if (time >= LETTER_START) drawLetter(time);
    drawGlitch(time);
    updateStatus(time);
  }

  function tick(now) {
    if (!running) return;
    elapsed = Math.max(0, (now - startedAt) / 1000);
    render(elapsed);
    if (elapsed >= COMPLETE_AT) {
      running = false;
      startButton.classList.remove("is-hidden");
      startButton.textContent = "VOLVER A VER  ›";
      return;
    }
    frameId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (frameId) window.cancelAnimationFrame(frameId);
    running = true;
    elapsed = 0;
    startedAt = performance.now();
    startButton.classList.add("is-hidden");
    if (reducedMotion) {
      render(COMPLETE_AT);
      running = false;
      startButton.classList.remove("is-hidden");
      startButton.textContent = "VOLVER A VER  ›";
      statusText.textContent = "FIN DEL MENSAJE // CON CARIÑO ♡";
      return;
    }
    render(0);
    frameId = window.requestAnimationFrame(tick);
  }

  startButton.addEventListener("click", start);
  render(0);
})();
