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

export function initEffects() {
  // Text reveal on scroll
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    const text = el.textContent;
    const words = text.split(/\s+/);
    el.innerHTML = words.map((word, i) =>
      `<span class="reveal-word" style="transition-delay: ${i * 0.05}s">${word}</span>`
    ).join(' ');
    el.classList.add('reveal-text');
  });

  const revealTextObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.reveal-text').forEach((el) => {
    revealTextObserver.observe(el);
  });

  // Number counter
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = 'true';
        const match = entry.target.textContent.match(/(\d+)(\+?)/);
        if (match) animateCounter(entry.target, parseInt(match[1]), match[2]);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-number').forEach((el) => {
    counterObserver.observe(el);
  });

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

  // Magnetic hover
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

  // 3D tilt cards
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

  // Smooth parallax on section titles
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    document.querySelectorAll('.section-title').forEach((el) => {
      el.style.transform = `translateY(${scrolled * 0.05}px)`;
    });
  });

  // Glitch on hover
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
}
