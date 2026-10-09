// Dynamic import: a missing WebGL context must not take down the boot sequence and the rest of the page.
let triggerWarpExit = () => {};
import('./scene.js').then((m) => { triggerWarpExit = m.triggerWarpExit; }).catch(() => {});

const boot = document.getElementById('boot');
const bootLines = boot.querySelectorAll('.boot-line');
const main = document.getElementById('main');
const nav = document.getElementById('nav');
const footer = document.getElementById('footer');

let booted = false;

function startTyping() {
  const el = document.querySelector('.hero-role');
  const text = el.textContent;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.innerHTML = text;
    return;
  }
  el.innerHTML = '<span class="typed-text"></span>';
  const span = el.querySelector('.typed-text');
  let i = 0;

  function type() {
    if (i < text.length) {
      span.textContent += text.charAt(i);
      i++;
      setTimeout(type, 50 + Math.random() * 50);
    } else {
      setTimeout(() => { span.style.borderRight = 'none'; }, 2000);
    }
  }

  setTimeout(type, 600);
}

function finishBoot() {
  if (booted) return;
  booted = true;
  triggerWarpExit();
  boot.classList.add('fade-out');
  boot.setAttribute('aria-hidden', 'true');
  setTimeout(() => {
    boot.style.display = 'none';
    nav.classList.add('visible');
    nav.removeAttribute('inert');
    setTimeout(() => {
      main.classList.add('visible');
      main.removeAttribute('inert');
    }, 100);
    setTimeout(() => footer.classList.add('visible'), 200);
    setTimeout(() => {
      document.querySelector('.hero').classList.add('visible');
      startTyping();
      document.querySelector('.hero').focus({ preventScroll: true });
    }, 150);
  }, 400);
}

document.addEventListener('keydown', (e) => {
  if (!booted && (e.key === 'Enter' || e.key === ' ')) finishBoot();
});

boot.addEventListener('click', finishBoot);
setTimeout(finishBoot, 3000);

bootLines.forEach((line) => {
  const delay = parseInt(line.dataset.delay, 10);
  setTimeout(() => line.classList.add('visible'), delay);
});
