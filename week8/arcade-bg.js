// ========================================
// NEON SKYLINE BACKGROUND
// Tall buildings drawn as stacks of glowing outlines,
// like a glitchy synthwave city at night.
// ========================================

(function () {
  const canvas = document.createElement("canvas");
  canvas.id = "bg";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");

  const NEON = ["#ffffff", "#ff3fd0", "#b04bff", "#4f6bff", "#3ff0ff"];

  // a seeded random so the city looks the same every visit
  function makeRandom(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }

  function draw() {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const random = makeRandom(8);

    // night sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#05010c");
    sky.addColorStop(1, "#1a0630");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // buildings, left to right
    let x = -20;
    while (x < w) {
      const bw = 50 + random() * 110;
      const top = h * (0.05 + random() * 0.55);
      const rings = 5 + Math.floor(random() * 8);
      const step = 3 + random() * 3;
      const notch = random() < 0.5; // some buildings get a stepped roof

      for (let i = 0; i < rings; i++) {
        const inset = i * step;
        const left = x + inset;
        const right = x + bw - inset;
        if (right - left < 6) break;
        const y = top + inset * (notch ? 2 : 1);

        ctx.strokeStyle = NEON[(i + Math.floor(x)) % NEON.length];
        ctx.globalAlpha = 0.55 - i * 0.03;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(left, h);
        ctx.lineTo(left, y);
        if (notch) {
          const mid = (left + right) / 2;
          ctx.lineTo(mid - 6, y);
          ctx.lineTo(mid - 6, y - 14);
          ctx.lineTo(mid + 6, y - 14);
          ctx.lineTo(mid + 6, y);
        }
        ctx.lineTo(right, y);
        ctx.lineTo(right, h);
        ctx.stroke();
      }

      // glitchy horizontal window lines on some buildings
      if (random() < 0.4) {
        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = NEON[Math.floor(random() * NEON.length)];
        for (let y = top + 20; y < h; y += 6) {
          ctx.beginPath();
          ctx.moveTo(x + 6, y);
          ctx.lineTo(x + bw * (0.3 + random() * 0.6), y);
          ctx.stroke();
        }
      }

      x += bw * (0.7 + random() * 0.5);
    }

    // darken so the cabinets stay readable
    ctx.globalAlpha = 1;
    const fade = ctx.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, "rgba(5, 1, 12, 0.35)");
    fade.addColorStop(1, "rgba(5, 1, 12, 0.75)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, h);
  }

  draw();
  window.addEventListener("resize", draw);
})();
