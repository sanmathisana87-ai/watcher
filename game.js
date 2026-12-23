(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // Logical play-area dimensions (16:9)
  const LOGICAL_WIDTH = 1280;
  const LOGICAL_HEIGHT = 720;

  const state = {
    time: 0,
    lastFrame: performance.now(),
    flicker: 1,
    particles: [],
  };

  function initParticles(count) {
    state.particles = Array.from({ length: count }, () => ({
      x: Math.random() * LOGICAL_WIDTH,
      y: Math.random() * LOGICAL_HEIGHT,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 14,
      radius: 0.8 + Math.random() * 1.8,
      alpha: 0.08 + Math.random() * 0.25,
    }));
  }

  function resizeCanvas() {
    const padding = 32;
    const availW = Math.max(320, window.innerWidth - padding);
    const availH = Math.max(180, window.innerHeight - padding);
    const scale = Math.min(availW / LOGICAL_WIDTH, availH / LOGICAL_HEIGHT);

    const displayW = Math.floor(LOGICAL_WIDTH * scale);
    const displayH = Math.floor(LOGICAL_HEIGHT * scale);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.style.width = `${displayW}px`;
    canvas.style.height = `${displayH}px`;
    canvas.width = Math.floor(displayW * dpr);
    canvas.height = Math.floor(displayH * dpr);

    ctx.setTransform(
      (canvas.width / LOGICAL_WIDTH),
      0,
      0,
      (canvas.height / LOGICAL_HEIGHT),
      0,
      0
    );
  }

  function update(dt) {
    state.time += dt;

    // Subtle horror light flicker
    if (Math.random() < 0.04) {
      state.flicker = 0.72 + Math.random() * 0.28;
    } else {
      state.flicker += (1 - state.flicker) * Math.min(1, dt * 8);
    }

    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.y < -10) {
        p.y = LOGICAL_HEIGHT + 10;
        p.x = Math.random() * LOGICAL_WIDTH;
      }
      if (p.x < -10) p.x = LOGICAL_WIDTH + 10;
      if (p.x > LOGICAL_WIDTH + 10) p.x = -10;
    }
  }

  function drawPlayArea() {
    // Base abyssal floor
    const bgGrad = ctx.createRadialGradient(
      LOGICAL_WIDTH * 0.5,
      LOGICAL_HEIGHT * 0.5,
      40,
      LOGICAL_WIDTH * 0.5,
      LOGICAL_HEIGHT * 0.5,
      LOGICAL_WIDTH * 0.65
    );
    bgGrad.addColorStop(0, `rgba(22, 24, 34, ${state.flicker})`);
    bgGrad.addColorStop(1, "#060609");

    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Subtle floor grid to define the play area
    ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
    ctx.lineWidth = 1;
    const gridSize = 64;

    ctx.beginPath();
    for (let x = gridSize; x < LOGICAL_WIDTH; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, LOGICAL_HEIGHT);
    }
    for (let y = gridSize; y < LOGICAL_HEIGHT; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_WIDTH, y);
    }
    ctx.stroke();

    // Inner play-area boundary frame
    ctx.strokeStyle = "rgba(168, 28, 40, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, LOGICAL_WIDTH - 36, LOGICAL_HEIGHT - 36);
  }

  function drawParticles() {
    for (const p of state.particles) {
      ctx.fillStyle = `rgba(216, 212, 204, ${p.alpha * state.flicker})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCenterPrompt() {
    const pulse = 0.45 + 0.35 * Math.sin(state.time * 2.2);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = `rgba(216, 212, 204, ${pulse})`;
    ctx.font = "16px 'Courier New', Courier, monospace";
    ctx.fillText("PLAY AREA INITIALIZED", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 12);

    ctx.fillStyle = "rgba(168, 28, 40, 0.75)";
    ctx.font = "12px 'Courier New', Courier, monospace";
    ctx.fillText("AWAITING PHASE 2", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 16);
    ctx.restore();
  }

  function render() {
    drawPlayArea();
    drawParticles();
    drawCenterPrompt();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.lastFrame) / 1000);
    state.lastFrame = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resizeCanvas);
  initParticles(55);
  resizeCanvas();
  requestAnimationFrame(loop);
})();
