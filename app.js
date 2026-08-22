/* ============================================
   SCI-FI PORTFOLIO — APP.JS
   ============================================ */

(() => {
  'use strict';

  // --- Boot Sequence ---
  const boot = document.getElementById('boot');
  const bootLines = boot.querySelectorAll('.boot-line');
  const main = document.getElementById('main');
  const nav = document.getElementById('nav');
  const footer = document.getElementById('footer');

  let booted = false;

  function runBoot() {
    bootLines.forEach((line) => {
      const delay = parseInt(line.dataset.delay, 10);
      setTimeout(() => line.classList.add('visible'), delay);
    });
  }

  function finishBoot() {
    if (booted) return;
    booted = true;
    boot.classList.add('fade-out');
    setTimeout(() => {
      boot.style.display = 'none';
      nav.classList.add('visible');
      setTimeout(() => main.classList.add('visible'), 200);
      setTimeout(() => footer.classList.add('visible'), 400);
      setTimeout(() => {
        document.querySelector('.hero').classList.add('visible');
        startTyping();
      }, 300);
      initScrollReveal();
    }, 600);
  }

  // --- Typing Effect ---
  function startTyping() {
    const el = document.querySelector('.hero-role');
    const originalHTML = el.innerHTML;
    const text = el.textContent;
    el.innerHTML = '<span class="typed-text"></span>';
    const span = el.querySelector('.typed-text');
    let i = 0;

    function type() {
      if (i < text.length) {
        span.textContent += text.charAt(i);
        i++;
        setTimeout(type, 50 + Math.random() * 50);
      } else {
        // Remove cursor after typing
        setTimeout(() => { span.style.borderRight = 'none'; }, 2000);
      }
    }

    setTimeout(type, 600);
  }

  document.addEventListener('keydown', (e) => {
    if (!booted && (e.key === 'Enter' || e.key === ' ')) finishBoot();
  });

  boot.addEventListener('click', finishBoot);
  runBoot();

  // --- Particle Background ---
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let mouse = { x: null, y: null };
  const PARTICLE_COUNT = 80;
  const MAX_DIST = 120;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 1.5 + 0.5,
      });
    }
  }

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Mouse repulsion
      if (mouse.x !== null) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          const force = (150 - dist) / 150;
          p.vx += (dx / dist) * force * 0.3;
          p.vy += (dy / dist) * force * 0.3;
        }
      }

      // Damping
      p.vx *= 0.99;
      p.vy *= 0.99;

      p.x += p.vx;
      p.y += p.vy;

      // Wrap
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 230, 200, 0.6)';
      ctx.fill();

      // Draw connections
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(0, 230, 200, ${0.15 * (1 - dist / MAX_DIST)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(drawParticles);
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
    createParticles();
  });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    cursorTrail.style.left = e.clientX + 'px';
    cursorTrail.style.top = e.clientY + 'px';
  });

  resizeCanvas();
  createParticles();
  drawParticles();

  // --- Custom Cursor ---
  const cursor = document.getElementById('cursor');
  const cursorTrail = document.getElementById('cursor-trail');

  document.querySelectorAll('a, .btn, .glass-card, .project-card').forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });

  // --- Nav Scroll Effect ---
  const navEl = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    navEl.classList.toggle('scrolled', window.scrollY > 50);
  });

  // --- Scroll Progress ---
  const scrollProgress = document.getElementById('scroll-progress');
  window.addEventListener('scroll', () => {
    const scrollTop = document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = (scrollTop / scrollHeight) * 100;
    scrollProgress.style.width = progress + '%';
  });

  // --- Active Nav ---
  const sections = document.querySelectorAll('.section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function updateActiveNav() {
    let current = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }

  window.addEventListener('scroll', updateActiveNav);
  updateActiveNav();

  // --- Hamburger ---
  const hamburger = document.getElementById('hamburger');
  const navLinksContainer = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinksContainer.classList.toggle('open');
  });

  navLinksContainer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinksContainer.classList.remove('open');
    });
  });

  // --- Back to Top ---
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('visible', window.scrollY > 400);
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // --- Form Feedback ---
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const formError = document.getElementById('form-error');

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formSuccess.classList.remove('show');
    formError.classList.remove('show');

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' }
      });

      if (response.ok) {
        formSuccess.classList.add('show');
        contactForm.reset();
      } else {
        formError.classList.add('show');
      }
    } catch {
      formError.classList.add('show');
    }
  });

  // --- Smooth Scroll ---
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // --- Scroll Reveal ---
  function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));
  }

  // --- Project Filters ---
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      projectCards.forEach((card) => {
        if (filter === 'all' || card.dataset.category.includes(filter)) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // --- i18n ---
  const translations = {
    en: {
      nav_about: 'About', nav_skills: 'Skills', nav_projects: 'Projects', nav_contact: 'Contact',
      hero_tag: '<ai-ml-engineer/>', hero_name: 'Ari Vítor Lazzarotto',
      hero_role: 'Helping to make <span class="cyan">sci-fi</span> <span class="magenta">real</span>',
      hero_status: 'System online — Open to work', hero_projects: 'View Projects',
      hero_resume: 'Resume', hero_contact: 'Contact',
      about_title: '// ABOUT', about_p1: 'AI/ML Engineer with hands-on experience building <span class="cyan">production-grade LLM applications</span> and CI/CD-integrated ML pipelines. Skilled in prompt engineering, security hardening for AI agents, and MLOps.',
      about_p2: 'M.Sc. in Computer Science at UFPel. Currently building local-first AI agents and researching multimodal vision-language models.',
      skills_title: '// SKILLS', projects_title: '// PROJECTS',
      filter_all: 'All', education_title: '// EDUCATION',
      contact_title: '// CONTACT', contact_text: 'Want to collaborate, discuss AI, or just say hello?',
      contact_send: 'Send Transmission',
      project_openjarvis: 'Local-first personal AI agent framework. On-device agents with security guardrails, capability-based RBAC, and PII redaction. Stanford-affiliated open source.',
      project_multimodal: 'M.Sc. thesis: detects 7 programming behaviors from screen recordings using Vision-Language Models (Qwen2.5-VL). Evaluation with Cohen\'s kappa and F1.',
      project_langfuse: 'Open source LLM engineering platform — observability, evals, prompt management. Contributed to the ecosystem.',
      project_cuda: 'Pathfinder benchmark in CUDA via Gpotion DSL (Elixir syntax). GPU-accelerated parallel computation.',
    },
    pt: {
      nav_about: 'Sobre', nav_skills: 'Skills', nav_projects: 'Projetos', nav_contact: 'Contato',
      hero_tag: '<engenheiro-ai-ml/>', hero_name: 'Ari Vítor Lazzarotto',
      hero_role: 'Ajudando a tornar a <span class="cyan">ficção científica</span> <span class="magenta">realidade</span>',
      hero_status: 'Sistema online — Aberto a oportunidades', hero_projects: 'Ver Projetos',
      hero_resume: 'Currículo', hero_contact: 'Contato',
      about_title: '// SOBRE', about_p1: 'Engenheiro de AI/ML com experiência em <span class="cyan">aplicações LLM em produção</span> e pipelines ML com CI/CD. Especialista em prompt engineering, segurança de agentes AI e MLOps.',
      about_p2: 'M.Sc. em Ciência da Computação na UFPel. Atualmente construindo agentes AI locais e pesquisando modelos vision-language multimodais.',
      skills_title: '// SKILLS', projects_title: '// PROJETOS',
      filter_all: 'Todos', education_title: '// FORMAÇÃO',
      contact_title: '// CONTATO', contact_text: 'Quer colaborar, discutir AI, ou apenas dizer olá?',
      contact_send: 'Enviar Transmissão',
      project_openjarvis: 'Framework de agentes AI pessoal local-first. Agentes on-device com guardrails de segurança, RBAC baseado em capacidades e redação de PII. Open source afiliado ao Stanford.',
      project_multimodal: 'Dissertação de M.Sc.: detecta 7 comportamentos de programação em gravações de tela usando Vision-Language Models (Qwen2.5-VL). Avaliação com Cohen\'s kappa e F1.',
      project_langfuse: 'Plataforma open source de engenharia LLM — observabilidade, evals, gestão de prompts. Contribuí para o ecossistema.',
      project_cuda: 'Benchmark Pathfinder em CUDA via Gpotion DSL (sintaxe Elixir). Computação paralela acelerada por GPU.',
    }
  };

  let currentLang = localStorage.getItem('lang') || 'en';

  function setLang(lang) {
    currentLang = lang;
    localStorage.setItem('lang', lang);
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (translations[lang][key]) {
        el.innerHTML = translations[lang][key];
      }
    });
    document.getElementById('lang-toggle').textContent = lang === 'en' ? 'PT' : 'EN';
  }

  document.getElementById('lang-toggle').addEventListener('click', () => {
    setLang(currentLang === 'en' ? 'pt' : 'en');
  });

  setLang(currentLang);

  // --- Text Reveal on Scroll ---
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    const html = el.innerHTML;
    // Split by words but preserve HTML tags
    const text = el.textContent;
    const words = text.split(/\s+/);
    el.innerHTML = words.map((word, i) =>
      `<span class="reveal-word" style="transition-delay: ${i * 0.05}s">${word}</span>`
    ).join(' ');
    el.classList.add('reveal-text');
  });

  const revealTextObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.reveal-text').forEach((el) => {
    revealTextObserver.observe(el);
  });

  // --- Number Counter ---
  function animateCounter(el, target, suffix = '') {
    let current = 0;
    const increment = target / 40;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current) + suffix;
    }, 30);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = 'true';
        const text = entry.target.textContent;
        const match = text.match(/(\d+)(\+?)/);
        if (match) {
          animateCounter(entry.target, parseInt(match[1]), match[2]);
        }
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-number').forEach((el) => {
    counterObserver.observe(el);
  });

  // --- Text Scramble ---
  class TextScramble {
    constructor(el) {
      this.el = el;
      this.chars = '!<>-_\\/[]{}—=+*^?#________';
      this.frame = 0;
      this.queue = [];
      this.resolve = null;
    }
    setText(newText) {
      const oldText = this.el.textContent;
      const length = Math.max(oldText.length, newText.length);
      this.queue = [];
      for (let i = 0; i < length; i++) {
        const from = oldText[i] || '';
        const to = newText[i] || '';
        const start = Math.floor(Math.random() * 40);
        const end = start + Math.floor(Math.random() * 40);
        this.queue.push({ from, to, start, end });
      }
      cancelAnimationFrame(this.frameRequest);
      this.frame = 0;
      this.update();
      return new Promise((resolve) => { this.resolve = resolve; });
    }
    update() {
      let output = '';
      let complete = 0;
      for (let i = 0, n = this.queue.length; i < n; i++) {
        let { from, to, start, end, char } = this.queue[i];
        if (this.frame >= end) {
          complete++;
          output += to;
        } else if (this.frame >= start) {
          if (!char || Math.random() < 0.28) {
            char = this.chars[Math.floor(Math.random() * this.chars.length)];
            this.queue[i].char = char;
          }
          output += `<span class="scramble-dim">${char}</span>`;
        } else {
          output += from;
        }
      }
      this.el.innerHTML = output;
      if (complete === this.queue.length) {
        this.resolve();
      } else {
        this.frameRequest = requestAnimationFrame(() => this.update());
        this.frame++;
      }
    }
  }

  // Scramble section titles on scroll
  const scrambleObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !entry.target.dataset.scrambled) {
        entry.target.dataset.scrambled = 'true';
        const original = entry.target.textContent;
        const scrambler = new TextScramble(entry.target);
        scrambler.setText(original);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.section-title').forEach((el) => {
    scrambleObserver.observe(el);
  });

  // --- Magnetic Hover ---
  document.querySelectorAll('.btn, .nav-link, .filter-btn').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0, 0)';
      el.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    });
    el.addEventListener('mouseenter', () => {
      el.style.transition = 'none';
    });
  });

  // --- 3D Tilt Cards ---
  document.querySelectorAll('.glass-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
      card.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });

  // --- Smooth Parallax ---
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = scrolled / docHeight;

    // Day/Night mode
    if (scrollPercent > 0.5) {
      document.body.classList.add('day-mode');
    } else {
      document.body.classList.remove('day-mode');
    }

    document.querySelectorAll('.section-title').forEach((el) => {
      const speed = 0.05;
      el.style.transform = `translateY(${scrolled * speed}px)`;
    });
  });

  // --- Glitch on Hover ---
  document.querySelectorAll('.section-title').forEach((el) => {
    const original = el.textContent;
    const chars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    let interval;

    el.addEventListener('mouseenter', () => {
      let iterations = 0;
      interval = setInterval(() => {
        el.textContent = original
          .split('')
          .map((char, i) => {
            if (i < iterations) return original[i];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('');
        iterations += 1 / 2;
        if (iterations >= original.length) {
          clearInterval(interval);
          el.textContent = original;
        }
      }, 30);
    });

    el.addEventListener('mouseleave', () => {
      clearInterval(interval);
      el.textContent = original;
    });
  });

})();
