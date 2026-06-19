// =========================================================
// Respect reduced-motion preference
// =========================================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

// =========================================================
// Typewriter effect for hero role line
// =========================================================
const roles = ['Electrical Engineer', 'Power Systems Enthusiast', 'Automation Learner', 'Problem Solver'];
const typewriterEl = document.getElementById('typewriter');

function startTypewriter(){
  if (!typewriterEl) return;

  if (prefersReducedMotion) {
    typewriterEl.textContent = roles[0];
    return;
  }

  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const TYPE_SPEED = 65;
  const DELETE_SPEED = 35;
  const HOLD_TIME = 1600;

  function tick(){
    const current = roles[roleIndex];

    if (!deleting) {
      charIndex++;
      typewriterEl.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(tick, HOLD_TIME);
        return;
      }
      setTimeout(tick, TYPE_SPEED);
    } else {
      charIndex--;
      typewriterEl.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tick, 300);
        return;
      }
      setTimeout(tick, DELETE_SPEED);
    }
  }

  tick();
}

// =========================================================
// Scroll reveal via IntersectionObserver
// =========================================================
function initScrollReveal(){
  const targets = document.querySelectorAll('.fade-up');

  if (prefersReducedMotion) {
    targets.forEach(el => el.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
}

// =========================================================
// Mobile nav toggle
// =========================================================
function initMobileNav(){
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('is-open');
    toggle.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  links.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// =========================================================
// Active nav link highlighting on scroll
// =========================================================
function initActiveNav(){
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('[data-nav]');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
        document.querySelectorAll('.trace-dot').forEach(dot => {
          dot.classList.toggle('active', dot.dataset.target === id);
        });
      }
    });
  }, { threshold: 0.3, rootMargin: '-30% 0px -50% 0px' });

  sections.forEach(section => observer.observe(section));
}

// =========================================================
// Nav background intensifies on scroll (subtle)
// =========================================================
function initNavScrollState(){
  const nav = document.getElementById('nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.style.boxShadow = window.scrollY > 8 ? '0 8px 24px -16px rgba(0,0,0,0.5)' : 'none';
  }, { passive: true });
}

// =========================================================
// Trace rail — fixed scroll-progress instrument with one
// dot per section, filling a copper line as you scroll.
// =========================================================
function initTraceRail(){
  const rail = document.getElementById('traceRail');
  const fill = document.getElementById('traceFill');
  const dotsHost = document.getElementById('traceDots');
  if (!rail || !fill || !dotsHost) return;

  const labels = {
    about: 'ABOUT', skills: 'SKILLS', experience: 'INTERNSHIPS',
    projects: 'PROJECTS', certifications: 'CERTS', contact: 'CONTACT'
  };
  const ids = Object.keys(labels);
  const sections = ids.map(id => document.getElementById(id)).filter(Boolean);
  if (!sections.length) return;

  dotsHost.innerHTML = '';
  const dots = sections.map(section => {
    const dot = document.createElement('span');
    dot.className = 'trace-dot';
    dot.dataset.target = section.id;
    dot.setAttribute('data-label', labels[section.id] || section.id.toUpperCase());
    dotsHost.appendChild(dot);
    return dot;
  });

  let min = 0, max = 1;

  function measure(){
    const first = sections[0];
    const last = sections[sections.length - 1];
    min = first.offsetTop;
    max = last.offsetTop + last.offsetHeight;
    const range = Math.max(max - min, 1);
    sections.forEach((section, i) => {
      const pct = Math.min(100, Math.max(0, ((section.offsetTop - min) / range) * 100));
      dots[i].style.top = pct + '%';
    });
  }

  function update(){
    const range = Math.max(max - min, 1);
    const pct = Math.min(100, Math.max(0, ((window.scrollY - min) / range) * 100));
    fill.style.height = pct + '%';
  }

  measure();
  update();
  window.addEventListener('resize', () => { measure(); update(); });
  window.addEventListener('scroll', update, { passive: true });
}

// =========================================================
// Spark cursor — a small copper ring that trails the pointer
// and flares on anything interactive.
// =========================================================
function initSparkCursor(){
  const spark = document.getElementById('spark');
  if (!spark || !hasFinePointer) return;

  document.documentElement.classList.add('has-cursor');
  spark.classList.remove('is-hidden');

  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
  let sparkX = mouseX, sparkY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function loop(){
    sparkX += (mouseX - sparkX) * 0.25;
    sparkY += (mouseY - sparkY) * 0.25;
    spark.style.transform = `translate(${sparkX}px, ${sparkY}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  }
  loop();

  document.querySelectorAll('a, button, .tilt').forEach(el => {
    el.addEventListener('mouseenter', () => spark.classList.add('is-active'));
    el.addEventListener('mouseleave', () => spark.classList.remove('is-active'));
  });

  document.addEventListener('mouseleave', () => spark.classList.add('is-hidden'));
  document.addEventListener('mouseenter', () => spark.classList.remove('is-hidden'));
}

// =========================================================
// Tilt — subtle 3D response on cards
// =========================================================
function initTilt(){
  if (prefersReducedMotion || !hasFinePointer) return;
  document.querySelectorAll('.tilt').forEach(el => {
    let raf = null;
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateZ(0)`;
      });
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    });
  });
}

// =========================================================
// Hero pulse grid — a voltage-themed canvas. Horizontal
// "wires" carry travelling current pulses that brighten the
// grid lines they cross, leaning toward the cursor.
// =========================================================
function initPulseGrid(){
  const canvas = document.getElementById('pulseCanvas');
  const hero = document.getElementById('hero');
  if (!canvas || !hero) return;
  const ctx = canvas.getContext('2d');
  if (prefersReducedMotion) return;

  let width, height, dpr;
  let wires = [];
  let pointer = { x: -9999, y: -9999, active: false };

  function size(){
    const rect = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width; height = rect.height;
    canvas.width = width * dpr; canvas.height = height * dpr;
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rows = Math.max(5, Math.min(9, Math.floor(height / 90)));
    wires = Array.from({ length: rows }, (_, i) => ({
      y: ((i + 0.5) / rows) * height,
      pulses: [{ x: Math.random() * width, speed: 0.6 + Math.random() * 0.8 }]
    }));
  }

  let frame = 0;
  function step(){
    frame++;
    ctx.clearRect(0, 0, width, height);

    wires.forEach(wire => {
      let y = wire.y;
      if (pointer.active) {
        const dy = pointer.y - wire.y;
        if (Math.abs(dy) < 70) y += dy * 0.08;
      }

      ctx.strokeStyle = 'rgba(217,138,92,0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();

      wire.pulses.forEach(p => {
        p.x += p.speed;
        if (p.x > width + 40) p.x = -40;

        const grad = ctx.createLinearGradient(p.x - 36, y, p.x + 36, y);
        grad.addColorStop(0, 'rgba(217,138,92,0)');
        grad.addColorStop(0.5, 'rgba(224,140,156,0.9)');
        grad.addColorStop(1, 'rgba(217,138,92,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x - 36, y);
        ctx.lineTo(p.x + 36, y);
        ctx.stroke();

        ctx.fillStyle = 'rgba(232,178,92,0.9)';
        ctx.beginPath();
        ctx.arc(p.x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

      if (frame % 240 === 0 && wire.pulses.length < 2) {
        wire.pulses.push({ x: -40, speed: 0.6 + Math.random() * 0.8 });
      }
    });

    requestAnimationFrame(step);
  }

  size();
  window.addEventListener('resize', size);
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
  });
  hero.addEventListener('mouseleave', () => { pointer.active = false; });

  requestAnimationFrame(step);
}

// =========================================================
// Live HUD — real clock (Asia/Kolkata)
// =========================================================
function initHud(){
  const timeEl = document.getElementById('hudTime');
  if (!timeEl) return;

  function update(){
    timeEl.textContent = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    }).format(new Date());
  }

  update();
  setInterval(update, 1000);
}

// =========================================================
// Init
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
  startTypewriter();
  initScrollReveal();
  initMobileNav();
  initActiveNav();
  initNavScrollState();
  initTraceRail();
  initSparkCursor();
  initTilt();
  initPulseGrid();
  initHud();
});
