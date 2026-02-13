const noBtn = document.getElementById("noBtn");
const yesBtn = document.getElementById("yesBtn");
const response = document.getElementById("response");
const proposal = document.getElementById("proposal");
const container = document.querySelector(".container");

const SAFE_DISTANCE = 90;
let escaped = false;

function isOverlapping(r1, r2) {
  return !(
    r1.right < r2.left ||
    r1.left > r2.right ||
    r1.bottom < r2.top ||
    r1.top > r2.bottom
  );
}

function moveNoButton() {
  const yesRect = yesBtn.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();

  const maxX = window.innerWidth - btnRect.width;
  const maxY = window.innerHeight - btnRect.height;

  let x,
    y,
    tries = 0;

  do {
    x = Math.random() * maxX;
    y = Math.random() * maxY;

    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;

    tries++;
    if (tries > 30) break;
  } while (isOverlapping(noBtn.getBoundingClientRect(), yesRect));
}

document.addEventListener("mousemove", (e) => {
  const rect = noBtn.getBoundingClientRect();

  const dx = e.clientX - (rect.left + rect.width / 2);
  const dy = e.clientY - (rect.top + rect.height / 2);
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance < SAFE_DISTANCE) {
    // Switch positioning only once
    if (!escaped) {
      const r = rect;
      noBtn.style.position = "fixed";
      noBtn.style.left = `${r.left}px`;
      noBtn.style.top = `${r.top}px`;
      escaped = true;
    }

    moveNoButton();
  }
});

yesBtn.addEventListener("click", () => {
  const currentHeight = container.offsetHeight;
  container.style.height = `${currentHeight}px`;
  const question = document.getElementById("question");
  question.innerText = "";
  proposal.classList.add("hidden");
  response.classList.add("resposne-beat");

  startFireworks();
  setTimeout(() => {
    proposal.style.display = "none";

    response.style.display = "flex";
    response.style.alignItems = "center";
    response.style.justifyContent = "center";
    response.textContent = "Yay! 💕 I knew you'd say yes!";
    response.style.opacity = "1";
    response.style.visibility = "visible";
  }, 400);

  setTimeout(() => {
    cancelAnimationFrame(animationId);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, 60000);
});

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let fireworks = [];
let particles = [];
let animationId;
let running = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

ctx.globalCompositeOperation = "lighter";

class Firework {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = canvas.height;
    this.targetY = Math.random() * canvas.height * 0.5;
    this.speed = 6 + Math.random() * 3;
    this.exploded = false;
  }

  update() {
    this.y -= this.speed;
    if (this.y <= this.targetY && !this.exploded) {
      this.exploded = true;
      createParticles(this.x, this.y);
    }
  }

  draw() {
    ctx.fillStyle = "white";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "white";
    ctx.fillRect(this.x, this.y, 3, 3);
  }
}

class Particle {
  constructor(x, y, angleOffset = 0) {
    const angle = angleOffset + Math.random() * ((Math.PI * 2) / 3);
    const speed = Math.random() * 8 + 6;

    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.gravity = 0.25;
    this.life = 60;
    this.alpha = 1;
    this.size = 3 + Math.random() * 2;
    this.color = `hsl(${Math.random() * 360}, 100%, 60%)`;
  }

  update() {
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.life--;
    this.alpha -= 0.015;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(this.alpha, 0);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 15;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function createTripleExplosion() {
  particles.length = 0; // HARD RESET

  const centerX = Math.random() * canvas.width * 0.6 + canvas.width * 0.2;
  const centerY = Math.random() * canvas.height * 0.4 + canvas.height * 0.15;

  const angles = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];

  angles.forEach((angle) => {
    for (let i = 0; i < 35; i++) {
      particles.push(new Particle(centerX, centerY, angle));
    }
  });
}

function createParticles(x, y) {
  for (let i = 0; i < 40; i++) {
    particles.push(new Particle(x, y));
  }
}

function animateFireworks() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (Math.random() < 0.05) {
    fireworks.push(new Firework());
  }

  fireworks = fireworks.filter((fw) => !fw.exploded);
  particles = particles.filter((p) => p.life > 0);

  fireworks.forEach((fw) => {
    fw.update();
    fw.draw();
  });

  particles.forEach((p) => {
    p.update();
    p.draw();
  });

  animationId = requestAnimationFrame(animateFireworks);
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((p) => {
    p.update();
    p.draw();
  });

  particles = particles.filter((p) => p.life > 0 && p.alpha > 0);

  if (particles.length === 0) {
    stopFireworks();
    return;
  }

  animationId = requestAnimationFrame(animate);
}

function startFireworks() {
  if (running) return;

  running = true;
  canvas.style.display = "block";
  createTripleExplosion();
  animate();
}

function stopFireworks() {
  cancelAnimationFrame(animationId);
  animationId = null;
  running = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}
