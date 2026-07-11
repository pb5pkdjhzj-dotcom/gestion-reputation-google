const burger = document.getElementById("burger");
const nav = document.getElementById("mainNav");

burger.addEventListener("click", () => {
  const opened = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", String(opened));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));

const progress = document.getElementById("scrollProgress");
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
}, { passive: true });

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

let countersStarted = false;
const stats = document.querySelector(".stats");
const counterObserver = new IntersectionObserver(entries => {
  if (!entries[0].isIntersecting || countersStarted) return;
  countersStarted = true;
  document.querySelectorAll(".counter").forEach(counter => {
    const target = Number(counter.dataset.target);
    const duration = 900;
    const start = performance.now();
    const update = now => {
      const ratio = Math.min((now - start) / duration, 1);
      counter.textContent = Math.round(target * ratio);
      if (ratio < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  });
}, { threshold: 0.4 });
counterObserver.observe(stats);

document.getElementById("contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = encodeURIComponent(`Diagnostic Google — ${data.get("restaurant")}`);
  const body = encodeURIComponent(
`Bonjour,

Je souhaite demander un diagnostic gratuit de ma fiche Google.

Nom : ${data.get("nom")}
Restaurant : ${data.get("restaurant")}
Ville : ${data.get("ville")}
Téléphone : ${data.get("telephone")}
E-mail : ${data.get("email")}
Lien de la fiche Google : ${data.get("fiche") || "Non renseigné"}

Message :
${data.get("message") || "Aucun message supplémentaire"}`
  );
  window.location.href = `mailto:brunetiere00@gmail.com?subject=${subject}&body=${body}`;
});

// Fond dynamique avec braises légères
const canvas = document.getElementById("embers");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function createParticle(reset = false) {
  return {
    x: Math.random() * innerWidth,
    y: reset ? innerHeight + Math.random() * 100 : Math.random() * innerHeight,
    r: Math.random() * 2.2 + .5,
    speed: Math.random() * .45 + .15,
    drift: (Math.random() - .5) * .3,
    alpha: Math.random() * .5 + .15
  };
}
function setupParticles() {
  const count = Math.min(70, Math.floor(innerWidth / 18));
  particles = Array.from({ length: count }, () => createParticle());
}
function animateParticles() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of particles) {
    p.y -= p.speed;
    p.x += p.drift;
    if (p.y < -10 || p.x < -10 || p.x > innerWidth + 10) Object.assign(p, createParticle(true));
    const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
    gradient.addColorStop(0, `rgba(255,185,40,${p.alpha})`);
    gradient.addColorStop(.35, `rgba(255,95,0,${p.alpha * .8})`);
    gradient.addColorStop(1, "rgba(255,40,0,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(animateParticles);
}
resizeCanvas();
setupParticles();
animateParticles();
window.addEventListener("resize", () => { resizeCanvas(); setupParticles(); });


const impactButton = document.getElementById("calculateImpact");
if (impactButton) {
  const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  impactButton.addEventListener("click", () => {
    const revenue = Math.max(0, Number(document.getElementById("monthlyRevenue").value) || 0);
    const ticket = Math.max(1, Number(document.getElementById("averageTicket").value) || 1);
    const lowGain = revenue * 0.02;
    const highGain = revenue * 0.036;
    const lowCustomers = Math.round(lowGain / ticket);
    const highCustomers = Math.round(highGain / ticket);
    document.getElementById("revenueGain").textContent = `${euro.format(lowGain)} à ${euro.format(highGain)}`;
    document.getElementById("customerGain").textContent = `${lowCustomers} à ${highCustomers} clients`;
  });
}
