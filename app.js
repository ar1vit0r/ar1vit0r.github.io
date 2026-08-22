/* ============================================
   SCI-FI PORTFOLIO — APP.JS
   ============================================ */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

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
    triggerWarpExit();
    boot.classList.add('fade-out');
    boot.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      boot.style.display = 'none';
      nav.classList.add('visible');
      setTimeout(() => main.classList.add('visible'), 100);
      setTimeout(() => footer.classList.add('visible'), 200);
      setTimeout(() => {
        document.querySelector('.hero').classList.add('visible');
        startTyping();
        document.querySelector('.hero').focus({ preventScroll: true });
      }, 150);
      initScrollReveal();
    }, 400);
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

  // --- Particle Background (Three.js) ---
  const isMobile = /Mobi|Android|iPhone/i.test(navigator.userAgent) || window.innerWidth < 768;
  const isLowEnd = isMobile || navigator.hardwareConcurrency <= 4;

  const particleCanvas = document.getElementById('particles');
  const renderer = new THREE.WebGLRenderer({ canvas: particleCanvas, alpha: true, antialias: !isMobile });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 6;

  // Bloom post-processing (disabled on mobile for performance)
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  if (!isMobile) {
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.8,   // strength
      0.4,   // radius
      0.85   // threshold
    );
    composer.addPass(bloomPass);
  }
  composer.addPass(new OutputPass());

  // Parallax star layers: near/mid/far at different depths and sizes
  const scale = isMobile ? 0.4 : 1;
  const LAYERS = [
    { count: Math.floor(200 * scale), zMin: -48, zMax: -16, size: 0.03, speed: 0.4 },
    { count: Math.floor(400 * scale), zMin: -16, zMax: 8,   size: 0.05, speed: 0.7 },
    { count: Math.floor(300 * scale), zMin: 8,   zMax: 24,  size: 0.08, speed: 1.0 },
  ];
  const particleLayers = LAYERS.map((cfg) => {
    const positions = new Float32Array(cfg.count * 3);
    const colors = new Float32Array(cfg.count * 3);
    for (let i = 0; i < cfg.count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 2] = cfg.zMin + Math.random() * (cfg.zMax - cfg.zMin);
      const t = (positions[i * 3 + 2] - cfg.zMin) / (cfg.zMax - cfg.zMin);
      colors[i * 3]     = t * 0.8;
      colors[i * 3 + 1] = 0.9 - t * 0.5;
      colors[i * 3 + 2] = 0.78 + t * 0.2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: cfg.size, transparent: true, opacity: 0.7,
      sizeAttenuation: true, vertexColors: true,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    return { geo, points, cfg };
  });

  // Engine trail particles (spawn near ship, streak backward during warp)
  const TRAIL_COUNT = isMobile ? 20 : 50;
  const trailPositions = new Float32Array(TRAIL_COUNT * 3);
  for (let i = 0; i < TRAIL_COUNT; i++) {
    trailPositions[i * 3]     = (Math.random() - 0.5) * 0.3;
    trailPositions[i * 3 + 1] = -0.5 + (Math.random() - 0.5) * 0.2;
    trailPositions[i * 3 + 2] = 2.5 + Math.random() * 2;
  }
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  const trailMat = new THREE.PointsMaterial({
    color: 0x00ffff, size: 0.04, transparent: true, opacity: 0,
    sizeAttenuation: true, blending: THREE.AdditiveBlending,
  });
  const trailPoints = new THREE.Points(trailGeo, trailMat);
  scene.add(trailPoints);

  // Two ships: primitives (left) and GLTF (right), converge to center
  const shipMaterial = new THREE.MeshStandardMaterial({
    color: 0x00e6c8,
    emissive: 0x00e6c8,
    emissiveIntensity: 1.5,
    wireframe: true,
    transparent: true,
    opacity: 0.85,
  });

  // Left ship — wireframe primitives
  const shipLeft = new THREE.Group();
  shipLeft.position.set(-3, -0.5, 2.5);
  const hullL = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.2, 6), shipMaterial);
  hullL.rotation.x = -Math.PI / 2;
  const wingGeoL = new THREE.BoxGeometry(1.2, 0.04, 0.4);
  const wingL1 = new THREE.Mesh(wingGeoL, shipMaterial);
  wingL1.position.set(-0.5, 0, 0.1);
  const wingL2 = new THREE.Mesh(wingGeoL, shipMaterial);
  wingL2.position.set(0.5, 0, 0.1);
  shipLeft.add(hullL, wingL1, wingL2);
  scene.add(shipLeft);

  // Right ship — GLTF model
  const shipRight = new THREE.Group();
  shipRight.position.set(3, -0.5, 2.5);
  shipRight.scale.set(0.2, 0.2, 0.2);
  scene.add(shipRight);
  new GLTFLoader().load('ship.glb', (gltf) => {
    gltf.scene.traverse((child) => {
      if (child.isMesh) child.material = shipMaterial;
    });
    shipRight.add(gltf.scene);
  });

  // Portal — Stargate-inspired design
  const portalGroup = new THREE.Group();
  portalGroup.position.set(0, -0.5, 2.5);
  scene.add(portalGroup);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x888888, metalness: 0.7, roughness: 0.3,
    emissive: 0x222222, emissiveIntensity: 0.2,
  });
  const ringMatDark = new THREE.MeshStandardMaterial({
    color: 0x555555, metalness: 0.8, roughness: 0.4,
  });

  // Outer ring — thick grey torus
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 16, 64), ringMat);
  portalGroup.add(outerRing);

  // Inner ring — thinner, rotates independently
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 12, 64), ringMatDark);
  portalGroup.add(innerRing);

  // Glyph segments — small boxes around inner ring
  const glyphCount = isMobile ? 18 : 36;
  const glyphs = [];
  for (let i = 0; i < glyphCount; i++) {
    const angle = (i / glyphCount) * Math.PI * 2;
    const geo = new THREE.BoxGeometry(0.04, 0.02, 0.08);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x999999, metalness: 0.6, roughness: 0.3,
    });
    const glyph = new THREE.Mesh(geo, mat);
    glyph.position.set(Math.cos(angle) * 0.85, Math.sin(angle) * 0.85, 0);
    glyph.rotation.z = angle;
    innerRing.add(glyph);
    glyphs.push(glyph);
  }

  // Red chevron markers on outer ring
  const CHEVRON_COUNT = isMobile ? 6 : 9;
  const chevrons = [];
  const chevronMat = new THREE.MeshStandardMaterial({
    color: 0xcc2200, emissive: 0xcc2200, emissiveIntensity: 0.3,
    metalness: 0.5, roughness: 0.4,
  });
  const chevronMatActive = new THREE.MeshStandardMaterial({
    color: 0xff3300, emissive: 0xff3300, emissiveIntensity: 2,
    metalness: 0.5, roughness: 0.4,
  });
  for (let i = 0; i < CHEVRON_COUNT; i++) {
    const angle = (i / CHEVRON_COUNT) * Math.PI * 2;
    const chevGeo = new THREE.ConeGeometry(0.06, 0.12, 3);
    const chev = new THREE.Mesh(chevGeo, chevronMat.clone());
    chev.position.set(Math.cos(angle) * 1.0, Math.sin(angle) * 1.0, 0);
    chev.rotation.z = angle - Math.PI / 2;
    portalGroup.add(chev);
    chevrons.push({ mesh: chev, angle, locked: false });
  }

  // Event horizon — blue glowing circle
  const horizonGeo = new THREE.CircleGeometry(0.82, 64);
  const horizonMat = new THREE.MeshBasicMaterial({
    color: 0x00aaff, transparent: true, opacity: 0,
    side: THREE.DoubleSide,
  });
  const eventHorizon = new THREE.Mesh(horizonGeo, horizonMat);
  eventHorizon.position.z = -0.05;
  portalGroup.add(eventHorizon);

  // Horizon glow — larger translucent circle behind
  const glowGeo = new THREE.CircleGeometry(1.1, 64);
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x0066cc, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false,
    side: THREE.DoubleSide,
  });
  const horizonGlow = new THREE.Mesh(glowGeo, glowMat);
  horizonGlow.position.z = -0.1;
  portalGroup.add(horizonGlow);

  // Spiral particles for energy effect
  const PORTAL_PARTICLE_COUNT = isMobile ? 40 : 100;
  const ppPositions = new Float32Array(PORTAL_PARTICLE_COUNT * 3);
  const ppData = [];
  for (let i = 0; i < PORTAL_PARTICLE_COUNT; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = 0.2 + Math.random() * 0.6;
    ppPositions[i * 3]     = Math.cos(angle) * r;
    ppPositions[i * 3 + 1] = Math.sin(angle) * r;
    ppPositions[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
    ppData.push({ angle, r, speed: 0.02 + Math.random() * 0.04 });
  }
  const ppGeo = new THREE.BufferGeometry();
  ppGeo.setAttribute('position', new THREE.BufferAttribute(ppPositions, 3));
  const ppMat = new THREE.PointsMaterial({
    color: 0x66ccff, size: 0.02, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  portalGroup.add(new THREE.Points(ppGeo, ppMat));

  // Sound
  let portalAudioCtx = null;
  function playPortalSound() {
    try {
      portalAudioCtx = portalAudioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const now = portalAudioCtx.currentTime;
      const bufferSize = portalAudioCtx.sampleRate * 2;
      const buffer = portalAudioCtx.createBuffer(1, bufferSize, portalAudioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.3;
      const noise = portalAudioCtx.createBufferSource();
      noise.buffer = buffer;
      const filter = portalAudioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(100, now);
      filter.frequency.exponentialRampToValueAtTime(800, now + 0.5);
      filter.frequency.exponentialRampToValueAtTime(200, now + 1.8);
      filter.Q.value = 3;
      const gain = portalAudioCtx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.3);
      gain.gain.linearRampToValueAtTime(0.06, now + 1);
      gain.gain.linearRampToValueAtTime(0, now + 2);
      noise.connect(filter).connect(gain).connect(portalAudioCtx.destination);
      noise.start(now);
      noise.stop(now + 2);
      const osc = portalAudioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(60, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.8);
      osc.frequency.linearRampToValueAtTime(40, now + 2);
      const oscGain = portalAudioCtx.createGain();
      oscGain.gain.setValueAtTime(0, now);
      oscGain.gain.linearRampToValueAtTime(0.08, now + 0.3);
      oscGain.gain.linearRampToValueAtTime(0, now + 2);
      osc.connect(oscGain).connect(portalAudioCtx.destination);
      osc.start(now);
      osc.stop(now + 2);
    } catch {}
  }

  let mouseNX = 0;
  let mouseNY = 0;
  let warpActive = true;
  let warpExitStart = 0;
  let shipFadeStart = 0;
  const WARP_SPEED = 0.35;
  const WARP_FAR_Z = -40;
  const WARP_EXIT_DURATION = 1500;
  const SHIP_FADE_DURATION = 1500;
  let cameraShakeUntil = 0;
  let portalAppearTime = 0;
  let portalSoundPlayed = false;

  function triggerWarpExit() {
    warpExitStart = performance.now();
    shipFadeStart = performance.now();
    cameraShakeUntil = performance.now() + 300;
    portalAppearTime = performance.now() + WARP_EXIT_DURATION * 0.6;
    portalSoundPlayed = false;
  }

  function resizeParticles() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  window.addEventListener('resize', resizeParticles);

  window.addEventListener('mousemove', (e) => {
    mouseNX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseNY = (e.clientY / window.innerHeight) * 2 - 1;
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    cursorTrail.style.left = e.clientX + 'px';
    cursorTrail.style.top = e.clientY + 'px';
  });

  function animateParticles() {
    const now = performance.now();

    if (warpActive && warpExitStart) {
      const elapsed = now - warpExitStart;
      const progress = Math.min(elapsed / WARP_EXIT_DURATION, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      // Parallax: each layer moves at its own speed
      const warpSpeed = WARP_SPEED * 4 * (1 - eased);
      if (warpSpeed > 0.001) {
        for (const layer of particleLayers) {
          const pos = layer.geo.attributes.position.array;
          const speed = warpSpeed * layer.cfg.speed;
          for (let i = 0; i < layer.cfg.count; i++) {
            const idx = i * 3;
            pos[idx + 2] += speed;
            if (pos[idx + 2] > camera.position.z) {
              pos[idx]     = (Math.random() - 0.5) * 24;
              pos[idx + 1] = (Math.random() - 0.5) * 24;
              pos[idx + 2] = layer.cfg.zMin;
            }
          }
          layer.geo.attributes.position.needsUpdate = true;
        }
      } else {
        warpActive = false;
      }

      // Engine trail: follows right ship position
      trailMat.opacity = 0.6 * (1 - eased);
      const tPos = trailGeo.attributes.position.array;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const idx = i * 3;
        tPos[idx + 2] += warpSpeed * 1.5;
        if (tPos[idx + 2] > 6) {
          tPos[idx]     = shipRight.position.x + (Math.random() - 0.5) * 0.3;
          tPos[idx + 1] = -0.5 + (Math.random() - 0.5) * 0.2;
          tPos[idx + 2] = shipRight.position.z + Math.random() * 0.5;
        }
      }
      trailGeo.attributes.position.needsUpdate = true;

      // Ships converge toward center
      const converge = Math.min(progress * 1.5, 1); // faster than warp deceleration
      shipLeft.position.x = -3 + 3 * converge;
      shipRight.position.x = 3 - 3 * converge;

      // Ship wobble fades out with the warp
      const wobble = 0.05 * (1 - eased);
      shipLeft.rotation.z = Math.sin(now * 0.002) * wobble;
      shipRight.rotation.z = -Math.sin(now * 0.002) * wobble;
      shipLeft.position.y = -0.5 + Math.sin(now * 0.0015) * wobble;
      shipRight.position.y = -0.5 + Math.sin(now * 0.0015) * wobble;

      // Ships shrink as they approach center
      if (progress > 0.5) {
        const shrink = 1 - (progress - 0.5) * 2;
        shipLeft.scale.setScalar(0.2 * Math.max(0.01, shrink));
        shipRight.scale.setScalar(0.2 * Math.max(0.01, shrink));
      }

      // Portal appears at center as ships converge
      if (now > portalAppearTime) {
        const portalProgress = Math.min((now - portalAppearTime) / 800, 1);
        const t = (now - portalAppearTime) * 0.001;

        if (!portalSoundPlayed) { playPortalSound(); portalSoundPlayed = true; }

        // Chevron lock-in animation — light up one by one
        const chevronsToLock = Math.floor(portalProgress * CHEVRON_COUNT);
        for (let i = 0; i < CHEVRON_COUNT; i++) {
          if (i < chevronsToLock && !chevrons[i].locked) {
            chevrons[i].locked = true;
            chevrons[i].mesh.material = chevronMatActive;
          }
          // Pulse active chevrons
          if (chevrons[i].locked) {
            chevrons[i].mesh.material.emissiveIntensity = 1.5 + Math.sin(t * 5 + i) * 0.5;
          }
        }

        // Outer ring — slow rotation
        outerRing.rotation.z += 0.003;

        // Inner ring — counter-rotate, faster
        innerRing.rotation.z -= 0.008;

        // Event horizon — fade in after chevrons lock
        if (portalProgress > 0.4) {
          const hProg = Math.min((portalProgress - 0.4) / 0.6, 1);
          horizonMat.opacity = hProg * 0.9;
          glowMat.opacity = hProg * 0.3;
          // Ripple effect — subtle scale pulse
          const ripple = 1 + Math.sin(t * 3) * 0.02;
          eventHorizon.scale.setScalar(ripple);
          horizonGlow.scale.setScalar(ripple * 1.1);
        }

        // Spiral particles on event horizon
        ppMat.opacity = Math.min(portalProgress * 2, 1) * 0.6;
        const ppPos = ppGeo.attributes.position.array;
        for (let i = 0; i < PORTAL_PARTICLE_COUNT; i++) {
          const d = ppData[i];
          d.angle += d.speed;
          const idx = i * 3;
          ppPos[idx]     = Math.cos(d.angle) * d.r;
          ppPos[idx + 1] = Math.sin(d.angle) * d.r;
        }
        ppGeo.attributes.position.needsUpdate = true;

        portalGroup.rotation.z += 0.005;
      }
    }

    if (!warpActive) {
      for (const layer of particleLayers) {
        layer.points.rotation.y += 0.0006 * layer.cfg.speed;
        layer.points.rotation.x += 0.0002 * layer.cfg.speed;
      }
      trailMat.opacity = 0;

      // Portal fades out
      if (horizonMat.opacity > 0) {
        horizonMat.opacity = Math.max(0, horizonMat.opacity - 0.01);
        glowMat.opacity = Math.max(0, glowMat.opacity - 0.005);
        ppMat.opacity = Math.max(0, ppMat.opacity - 0.01);
        for (const chev of chevrons) {
          chev.mesh.material.emissiveIntensity = Math.max(0, chev.mesh.material.emissiveIntensity - 0.03);
        }
        portalGroup.rotation.z += 0.02;
        if (horizonMat.opacity <= 0) {
          portalGroup.visible = false;
        }
      }
    }

    if (shipFadeStart) {
      const elapsed = now - shipFadeStart;
      const fade = Math.max(0, 1 - elapsed / SHIP_FADE_DURATION);
      shipMaterial.opacity = 0.85 * fade;
      shipMaterial.emissiveIntensity = 1.5 * fade;
      if (elapsed > SHIP_FADE_DURATION) {
        shipLeft.visible = false;
        shipRight.visible = false;
        shipFadeStart = 0;
      }
    }

    // Camera shake on warp exit
    let shakeX = 0, shakeY = 0;
    if (now < cameraShakeUntil) {
      const intensity = 0.15 * (1 - (now - (cameraShakeUntil - 300)) / 300);
      shakeX = (Math.random() - 0.5) * intensity;
      shakeY = (Math.random() - 0.5) * intensity;
    }

    camera.position.x += (mouseNX * 1.5 + shakeX - camera.position.x) * 0.02;
    camera.position.y += (-mouseNY * 1.5 + shakeY - camera.position.y) * 0.02;
    camera.lookAt(scene.position);
    composer.render();
    requestAnimationFrame(animateParticles);
  }

  resizeParticles();
  animateParticles();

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
    hamburger.setAttribute('aria-expanded', hamburger.classList.contains('open'));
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
      project_hypsim: '16-bit CPU simulator with 3-pass assembler, macro processor, multi-file linker, and loader. Rust rewrite of SSCH. 68 tests.',
      project_wms: 'LangGraph warehouse agent with tool-calling, 15-question evaluation framework, prompt injection defense, and audit trail. 24 tests.',
      testimonials_title: '// TESTIMONIALS', blog_title: '// BLOG',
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
      project_hypsim: 'Simulador de CPU 16-bit com montador de 3 passagens, processador de macros, linker multi-arquivo e loader. Reescrita em Rust do SSCH. 68 testes.',
      project_wms: 'Agente de warehouse com LangGraph, tool-calling, framework de avaliação com 15 perguntas, defesa contra prompt injection e trilha de auditoria. 24 testes.',
      testimonials_title: '// DEPOIMENTOS', blog_title: '// BLOG',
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
