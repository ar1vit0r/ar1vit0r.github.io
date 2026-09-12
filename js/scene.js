import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const isMobile = /Mobi|Android|iPhone/i.test(navigator.userAgent) || window.innerWidth < 768;

const particleCanvas = document.getElementById('particles');
const renderer = new THREE.WebGLRenderer({ canvas: particleCanvas, alpha: true, antialias: !isMobile });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 6;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
if (!isMobile) {
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.8, 0.4, 0.85
  );
  composer.addPass(bloomPass);
}
composer.addPass(new OutputPass());

// Parallax star layers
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

// Engine trail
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

// Ships
const shipMaterial = new THREE.MeshStandardMaterial({
  color: 0x2dd4a8, emissive: 0x2dd4a8, emissiveIntensity: 1.5,
  wireframe: true, transparent: true, opacity: 0.85,
});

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

// Portal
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

const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 16, 64), ringMat);
portalGroup.add(outerRing);

const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 12, 64), ringMatDark);
portalGroup.add(innerRing);

const glyphCount = isMobile ? 18 : 36;
for (let i = 0; i < glyphCount; i++) {
  const angle = (i / glyphCount) * Math.PI * 2;
  const geo = new THREE.BoxGeometry(0.04, 0.02, 0.08);
  const mat = new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.6, roughness: 0.3 });
  const glyph = new THREE.Mesh(geo, mat);
  glyph.position.set(Math.cos(angle) * 0.85, Math.sin(angle) * 0.85, 0);
  glyph.rotation.z = angle;
  innerRing.add(glyph);
}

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

const horizonGeo = new THREE.CircleGeometry(0.82, 64);
const horizonMat = new THREE.MeshBasicMaterial({
  color: 0x00aaff, transparent: true, opacity: 0, side: THREE.DoubleSide,
});
const eventHorizon = new THREE.Mesh(horizonGeo, horizonMat);
eventHorizon.position.z = -0.05;
portalGroup.add(eventHorizon);

const glowGeo = new THREE.CircleGeometry(1.1, 64);
const glowMat = new THREE.MeshBasicMaterial({
  color: 0x0066cc, transparent: true, opacity: 0,
  blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
});
const horizonGlow = new THREE.Mesh(glowGeo, glowMat);
horizonGlow.position.z = -0.1;
portalGroup.add(horizonGlow);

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

// State
let mouseNX = 0;
let mouseNY = 0;
let warpActive = true;
let warpExitStart = 0;
let shipFadeStart = 0;
const WARP_SPEED = 0.35;
const WARP_EXIT_DURATION = 1500;
const SHIP_FADE_DURATION = 1500;
let cameraShakeUntil = 0;
let portalAppearTime = 0;
let portalSoundPlayed = false;

export function triggerWarpExit() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    warpActive = false;
    shipLeft.visible = false;
    shipRight.visible = false;
    portalGroup.visible = false;
    trailMat.opacity = 0;
    horizonMat.opacity = 0;
    glowMat.opacity = 0;
    ppMat.opacity = 0;
    return;
  }
  warpExitStart = performance.now();
  shipFadeStart = performance.now();
  cameraShakeUntil = performance.now() + 300;
  portalAppearTime = performance.now() + WARP_EXIT_DURATION * 0.6;
  portalSoundPlayed = false;
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

window.addEventListener('resize', resize);

window.addEventListener('mousemove', (e) => {
  mouseNX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNY = (e.clientY / window.innerHeight) * 2 - 1;
});

function animate() {
  const now = performance.now();

  if (warpActive && warpExitStart) {
    const elapsed = now - warpExitStart;
    const progress = Math.min(elapsed / WARP_EXIT_DURATION, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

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

    const converge = Math.min(progress * 1.5, 1);
    shipLeft.position.x = -3 + 3 * converge;
    shipRight.position.x = 3 - 3 * converge;

    const wobble = 0.05 * (1 - eased);
    shipLeft.rotation.z = Math.sin(now * 0.002) * wobble;
    shipRight.rotation.z = -Math.sin(now * 0.002) * wobble;
    shipLeft.position.y = -0.5 + Math.sin(now * 0.0015) * wobble;
    shipRight.position.y = -0.5 + Math.sin(now * 0.0015) * wobble;

    if (progress > 0.5) {
      const shrink = 1 - (progress - 0.5) * 2;
      shipLeft.scale.setScalar(0.2 * Math.max(0.01, shrink));
      shipRight.scale.setScalar(0.2 * Math.max(0.01, shrink));
    }

    if (now > portalAppearTime) {
      const portalProgress = Math.min((now - portalAppearTime) / 800, 1);
      const t = (now - portalAppearTime) * 0.001;

      if (!portalSoundPlayed) { playPortalSound(); portalSoundPlayed = true; }

      const chevronsToLock = Math.floor(portalProgress * CHEVRON_COUNT);
      for (let i = 0; i < CHEVRON_COUNT; i++) {
        if (i < chevronsToLock && !chevrons[i].locked) {
          chevrons[i].locked = true;
          chevrons[i].mesh.material = chevronMatActive;
        }
        if (chevrons[i].locked) {
          chevrons[i].mesh.material.emissiveIntensity = 1.5 + Math.sin(t * 5 + i) * 0.5;
        }
      }

      outerRing.rotation.z += 0.003;
      innerRing.rotation.z -= 0.008;

      if (portalProgress > 0.4) {
        const hProg = Math.min((portalProgress - 0.4) / 0.6, 1);
        horizonMat.opacity = hProg * 0.9;
        glowMat.opacity = hProg * 0.3;
        const ripple = 1 + Math.sin(t * 3) * 0.02;
        eventHorizon.scale.setScalar(ripple);
        horizonGlow.scale.setScalar(ripple * 1.1);
      }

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
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const layer of particleLayers) {
        layer.points.rotation.y += 0.0006 * layer.cfg.speed;
        layer.points.rotation.x += 0.0002 * layer.cfg.speed;
      }
    }
    trailMat.opacity = 0;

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

  let shakeX = 0, shakeY = 0;
  if (now < cameraShakeUntil) {
    const intensity = 0.15 * (1 - (now - (cameraShakeUntil - 300)) / 300);
    shakeX = (Math.random() - 0.5) * intensity;
    shakeY = (Math.random() - 0.5) * intensity;
  }

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    camera.position.x += (mouseNX * 1.5 + shakeX - camera.position.x) * 0.02;
    camera.position.y += (-mouseNY * 1.5 + shakeY - camera.position.y) * 0.02;
  }
  camera.lookAt(scene.position);
  composer.render();
  if (document.hidden) {
    rafPending = false;
  } else {
    requestAnimationFrame(animate);
  }
}

let rafPending = true;
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !rafPending) {
    rafPending = true;
    requestAnimationFrame(animate);
  }
});

resize();
animate();
