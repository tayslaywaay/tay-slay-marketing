const root = document.documentElement;
const cursor = document.querySelector(".cursor-orb");
const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let orbX = mouseX;
let orbY = mouseY;

window.addEventListener("pointermove", (event) => {
  mouseX = event.clientX;
  mouseY = event.clientY;
  root.style.setProperty("--cursor-x", `${mouseX}px`);
  root.style.setProperty("--cursor-y", `${mouseY}px`);
});

function animateCursor() {
  orbX += (mouseX - orbX) * 0.18;
  orbY += (mouseY - orbY) * 0.18;
  if (cursor) cursor.style.transform = `translate3d(${orbX}px, ${orbY}px, 0)`;
  requestAnimationFrame(animateCursor);
}
animateCursor();

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    header?.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

document.querySelectorAll(".tilt-card, .case-card, .case-content, .framework-step, .workflow-grid article, .values-grid article").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    card.style.setProperty("--mx", `${px * 100}%`);
    card.style.setProperty("--my", `${py * 100}%`);
    card.style.transform = `rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateY(-4px)`;
  });
  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

document.querySelectorAll(".magnetic").forEach((item) => {
  item.addEventListener("pointermove", (event) => {
    const rect = item.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    item.style.transform = `translate(${dx * 0.08}px, ${dy * 0.12}px)`;
  });
  item.addEventListener("pointerleave", () => {
    item.style.transform = "";
  });
});

document.querySelectorAll(".chat-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const response = document.querySelector("[data-chat-response]");
    if (!response) return;
    response.textContent = chip.dataset.answer || "";
    response.animate(
      [
        { transform: "translateY(8px)", opacity: 0.3 },
        { transform: "translateY(0)", opacity: 1 }
      ],
      { duration: 260, easing: "ease-out" }
    );
  });
});

const canvas = document.getElementById("aero-canvas");
const ctx = canvas?.getContext("2d");
let particles = [];
let streaks = [];

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(190, Math.max(96, Math.floor(window.innerWidth / 8)));
  particles = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 2.4 + 0.55,
    a: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.62 + 0.18,
    hue: i % 4,
    orbit: Math.random() * 44 + 10
  }));
  streaks = Array.from({ length: Math.min(34, Math.floor(window.innerWidth / 34)) }, (_, i) => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    len: Math.random() * 42 + 24,
    speed: Math.random() * 1.1 + 0.45,
    hue: i % 3
  }));
}

function drawStar(x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const radius = i % 2 === 0 ? size : size * 0.24;
    const angle = (Math.PI * 2 * i) / 8;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCanvas() {
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  const grad = ctx.createRadialGradient(mouseX, mouseY, 10, mouseX, mouseY, 480);
  grad.addColorStop(0, "rgba(127,255,212,0.16)");
  grad.addColorStop(0.42, "rgba(110,197,255,0.1)");
  grad.addColorStop(1, "rgba(199,184,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  streaks.forEach((s) => {
    s.x += s.speed;
    s.y -= s.speed * 0.28;
    if (s.x > window.innerWidth + s.len) {
      s.x = -s.len;
      s.y = Math.random() * window.innerHeight;
    }
    if (s.y < -20) s.y = window.innerHeight + 20;
    const color = s.hue === 0 ? "110,197,255" : s.hue === 1 ? "255,120,200" : "127,255,212";
    ctx.strokeStyle = `rgba(${color},0.24)`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.len, s.y + s.len * 0.26);
    ctx.stroke();
  });

  particles.forEach((p, i) => {
    p.a += p.speed * 0.012;
    p.x += Math.cos(p.a) * p.speed + Math.sin(p.a * 0.7) * 0.12;
    p.y += Math.sin(p.a * 0.85) * p.speed;
    p.x += (mouseX - p.x) * 0.0014;
    p.y += (mouseY - p.y) * 0.0014;
    if (p.x < -30) p.x = window.innerWidth + 30;
    if (p.x > window.innerWidth + 30) p.x = -30;
    if (p.y < -30) p.y = window.innerHeight + 30;
    if (p.y > window.innerHeight + 30) p.y = -30;

    const color = p.hue === 0 ? "110,197,255" : p.hue === 1 ? "255,120,200" : p.hue === 2 ? "127,255,212" : "199,184,255";
    if (i % 14 === 0) {
      drawStar(p.x, p.y, p.r * 3.2, `rgba(${color},0.44)`);
    } else {
      ctx.beginPath();
      ctx.fillStyle = `rgba(${color},0.45)`;
      ctx.shadowColor = `rgba(${color},0.78)`;
      ctx.shadowBlur = 14;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  ctx.shadowBlur = 0;
  requestAnimationFrame(drawCanvas);
}

resizeCanvas();
drawCanvas();
window.addEventListener("resize", resizeCanvas);

const form = document.querySelector(".contact-form");
if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const status = form.querySelector(".form-status");
    const button = form.querySelector('button[type="submit"]');
    if (status) status.textContent = "Sending your signal...";
    if (button) button.disabled = true;
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("Form service unavailable");
      form.reset();
      if (status) status.textContent = "Signal sent. Thank you for reaching out.";
    } catch (error) {
      if (status) status.textContent = "Signal could not send yet. Please email taylornyork98@gmail.com directly.";
    } finally {
      if (button) button.disabled = false;
    }
  });
}
