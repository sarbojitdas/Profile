const PROJECTS_FILE = 'data/projects.json';

function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value, window.location.href);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}

function makeProjectCard(project) {
  const col = document.createElement('div');
  col.className = 'col-md-6 col-lg-4 reveal';
  const card = document.createElement('article');
  card.className = 'project-card';
  const media = document.createElement('div');
  media.className = 'project-media';
  if (project.image) {
    const img = document.createElement('img');
    img.src = project.image;
    img.alt = `${project.title || 'Project'} screenshot`;
    img.loading = 'lazy';
    img.onerror = () => { img.remove(); const icon = document.createElement('i'); icon.className = 'bi bi-cpu project-placeholder'; media.append(icon); };
    media.append(img);
  } else {
    const icon = document.createElement('i'); icon.className = 'bi bi-cpu project-placeholder'; media.append(icon);
  }
  const body = document.createElement('div'); body.className = 'project-body';
  const category = document.createElement('div'); category.className = 'project-category'; category.textContent = project.category || 'Project';
  const title = document.createElement('h3'); title.textContent = project.title || 'Untitled project';
  const desc = document.createElement('p'); desc.textContent = project.description || '';
  const tech = document.createElement('div'); tech.className = 'project-tech';
  (Array.isArray(project.technologies) ? project.technologies : []).forEach(item => { const tag = document.createElement('span'); tag.textContent = item; tech.append(tag); });
  const links = document.createElement('div'); links.className = 'project-links';
  const github = safeUrl(project.github); const demo = safeUrl(project.demo);
  if (github) { const a = document.createElement('a'); a.href = github; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.innerHTML = '<i class="bi bi-github"></i> GitHub'; links.append(a); }
  if (demo) { const a = document.createElement('a'); a.href = demo; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.innerHTML = '<i class="bi bi-box-arrow-up-right"></i> Live Demo'; links.append(a); }
  if (!github && !demo) { const note = document.createElement('span'); note.className = 'text-secondary small'; note.textContent = 'Links to be added'; links.append(note); }
  body.append(category, title, desc, tech, links);
  if (project.status) { const status = document.createElement('div'); status.className = 'project-status'; status.textContent = project.status; body.append(status); }
  card.append(media, body); col.append(card); return col;
}

async function renderProjects() {
  const grid = document.getElementById('projectGrid');
  if (!grid) return;
  try {
    const response = await fetch(PROJECTS_FILE, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const projects = await response.json();
    if (!Array.isArray(projects)) throw new Error('projects.json must contain an array');
    grid.replaceChildren();
    projects.filter(project => project && project.hidden !== true).forEach(project => grid.append(makeProjectCard(project)));
    if (!grid.children.length) { const empty = document.createElement('div'); empty.className = 'col-12 loading-state'; empty.textContent = 'Projects will be added soon.'; grid.append(empty); }
    observeReveal();
  } catch (error) {
    console.error('Project list could not be loaded:', error);
    grid.innerHTML = '<div class="col-12"><div class="loading-state">Could not load projects. Check data/projects.json and run this site through a local web server.</div></div>';
  }
}

function observeReveal() {
  const elements = document.querySelectorAll('.reveal:not([data-reveal])');
  if (!('IntersectionObserver' in window)) { elements.forEach(el => el.classList.add('visible')); return; }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  elements.forEach(el => { el.dataset.reveal = 'true'; observer.observe(el); });
}

function initTyping() {
  const target = document.getElementById('typedRole');
  if (!target) return;
  const roles = ['GenAI Developer', 'AI Engineer', 'LLM & RAG Developer', 'Agentic AI Developer', 'Python Backend Developer'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  let roleIndex = 0;
  let characterIndex = roles[0].length;
  let deleting = true;
  target.textContent = roles[0];

  function typeNext() {
    const role = roles[roleIndex];
    characterIndex += deleting ? -1 : 1;
    target.textContent = role.slice(0, characterIndex);
    target.setAttribute('aria-label', role);

    let delay = deleting ? 42 : 78;
    if (deleting && characterIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 300;
    } else if (!deleting && characterIndex === roles[roleIndex].length) {
      deleting = true;
      delay = 1500;
    }
    window.setTimeout(typeNext, delay);
  }

  window.setTimeout(typeNext, 1800);
}

function initParticles() {
  const canvas = document.querySelector('.particle-canvas');
  const hero = document.querySelector('.hero-section');
  if (!canvas || !hero) return;

  const context = canvas.getContext('2d');
  if (!context) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particles = [];
  let frameId = 0;
  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  function resize() {
    const bounds = hero.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const count = Math.min(90, Math.max(28, Math.round((width * height) / (window.innerWidth < 600 ? 21000 : 15000))));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      radius: Math.random() * 1.25 + 0.55,
      hue: Math.random() > 0.5 ? 224 : 264
    }));
    if (reducedMotion || document.hidden || !frameId) draw();
  }

  function draw() {
    frameId = 0;
    context.clearRect(0, 0, width, height);
    const linkDistance = window.innerWidth < 600 ? 105 : 135;
    for (let index = 0; index < particles.length; index += 1) {
      const particle = particles[index];
      for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
        const next = particles[nextIndex];
        const distance = Math.hypot(particle.x - next.x, particle.y - next.y);
        if (distance < linkDistance) {
          context.strokeStyle = `rgba(137, 132, 255, ${(1 - distance / linkDistance) * 0.16})`;
          context.lineWidth = 0.7;
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(next.x, next.y);
          context.stroke();
        }
      }

      context.beginPath();
      context.fillStyle = `hsla(${particle.hue}, 92%, 78%, .72)`;
      context.shadowBlur = 8;
      context.shadowColor = `hsla(${particle.hue}, 95%, 70%, .55)`;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;

      if (!reducedMotion) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < -5 || particle.x > width + 5) particle.vx *= -1;
        if (particle.y < -5 || particle.y > height + 5) particle.vy *= -1;
      }
    }
    if (!reducedMotion && !document.hidden) frameId = window.requestAnimationFrame(draw);
  }

  function stop() {
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
  }

  function handleVisibility() {
    stop();
    if (document.hidden) return;
    draw();
  }

  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);
  resize();
}

function initActiveNavigation() {
  const links = document.querySelectorAll('#mainNav .nav-link');
  if (!('IntersectionObserver' in window)) return;
  const sections = Array.from(links)
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

  sections.forEach(section => observer.observe(section));
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();
  document.querySelectorAll('.section-title,.skill-box,.experience-item,.education-card,.cert-card,.about-photo-frame').forEach(el => el.classList.add('reveal'));
  renderProjects(); observeReveal();
  initTyping(); initParticles(); initActiveNavigation();
  document.querySelectorAll('#mainNav a').forEach(link => link.addEventListener('click', () => {
    const nav = document.getElementById('mainNav');
    if (nav.classList.contains('show') && window.bootstrap) bootstrap.Collapse.getOrCreateInstance(nav).hide();
  }));
});
