(function () {
  const canvas = document.querySelector(".particle-background");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 0;
  let height = 0;
  let particles = [];
  let animationId = null;
  let lastFrame = 0;

  const config = {
    density: 11000,
    minCount: 22,
    maxCount: 100,
    speedMin: 0.04,
    speedMax: 0.11,
    connectDistance: 150,
    dotRadius: 2.2,
    dotColor: "63, 131, 186",
    dotOpacity: 0.24,
    lineOpacityMax: 0.14,
  };

  function createParticle() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: config.speedMin + Math.random() * (config.speedMax - config.speedMin),
      vy: (Math.random() - 0.5) * 0.024,
      radius: config.dotRadius,
    };
  }

  function initParticles() {
    const count = Math.min(
      config.maxCount,
      Math.max(config.minCount, Math.floor((width * height) / config.density))
    );

    particles = Array.from({ length: count }, createParticle);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    initParticles();
    draw();
  }

  function update(step) {
    for (const particle of particles) {
      particle.x += particle.vx * step;
      particle.y += particle.vy * step;

      if (particle.y < -10) particle.y = height + 10;
      if (particle.y > height + 10) particle.y = -10;

      if (particle.x > width + 30) {
        particle.x = -30;
        particle.y = Math.random() * height;
        particle.vx = config.speedMin + Math.random() * (config.speedMax - config.speedMin);
      }
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i += 1) {
      for (let j = i + 1; j < particles.length; j += 1) {
        const a = particles[i];
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const squared = dx * dx + dy * dy;
        if (squared >= config.connectDistance ** 2) continue;
        const distance = Math.sqrt(squared);

        const alpha = (1 - distance / config.connectDistance) * config.lineOpacityMax;
        ctx.strokeStyle = `rgba(${config.dotColor}, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  function drawDots() {
    for (const particle of particles) {
      ctx.fillStyle = `rgba(${config.dotColor}, ${config.dotOpacity})`;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    drawConnections();
    drawDots();
  }

  function loop(now) {
    const elapsed = now - lastFrame;
    if (elapsed >= 1000 / 24) {
      update(Math.min(elapsed, 100) * 0.06);
      draw();
      lastFrame = now;
    }
    animationId = requestAnimationFrame(loop);
  }

  function syncMotion() {
    cancelAnimationFrame(animationId);
    if (!document.hidden && !reducedMotion.matches) {
      lastFrame = performance.now();
      animationId = requestAnimationFrame(loop);
    }
  }

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", syncMotion);
  reducedMotion.addEventListener("change", syncMotion);
  resize();
  syncMotion();
})();
