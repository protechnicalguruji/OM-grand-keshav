/*
 * OM GRAAND KESHAV – HERO WEBGL CANVAS
 * Floating Golden Particles & Cinematic Parallax
 */

import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

let scene, camera, renderer, particleSystem;
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

function init() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  // Scene setup
  scene = new THREE.Scene();

  // Camera setup
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 1000);
  camera.position.z = 400;
  camera.position.y = 100; // Start higher for cinematic drop animation

  // Renderer setup
  renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Particles geometry
  const particleCount = 1500;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const scales = new Float32Array(particleCount);

  for (let i = 0; i < particleCount * 3; i += 3) {
    // Distribute particles in a large cube field
    positions[i] = (Math.random() - 0.5) * 800;     // X
    positions[i + 1] = (Math.random() - 0.5) * 800; // Y
    positions[i + 2] = (Math.random() - 0.5) * 800; // Z

    scales[i / 3] = Math.random();
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

  // Particles material
  const material = new THREE.PointsMaterial({
    color: 0xd4af37, // Luxury Gold
    size: 2.5,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  // Create Points System
  particleSystem = new THREE.Points(geometry, material);
  scene.add(particleSystem);

  // Add ambient light for a subtle glow
  const ambientLight = new THREE.AmbientLight(0x052e16, 1.5); // Deep emerald light
  scene.add(ambientLight);

  // Directional gold light
  const goldLight = new THREE.DirectionalLight(0xd4af37, 2.5);
  goldLight.position.set(2, 2, 2);
  scene.add(goldLight);

  // Event Listeners
  document.addEventListener('mousemove', onDocumentMouseMove);
  window.addEventListener('resize', onWindowResize);

  // Cinematic Entrance Animation using GSAP
  if (window.gsap) {
    window.gsap.to(camera.position, {
      y: 0,
      z: 350,
      duration: 3.5,
      ease: 'power3.out',
      onComplete: () => {
        // Fade in hero content
        const heroContent = document.getElementById('hero-content');
        if (heroContent) {
          window.gsap.to(heroContent, {
            opacity: 1,
            y: 0,
            duration: 1.5,
            ease: 'power3.out'
          });
        }
      }
    });
  } else {
    // Fallback if GSAP is not loaded immediately
    camera.position.y = 0;
    camera.position.z = 350;
    const heroContent = document.getElementById('hero-content');
    if (heroContent) {
      heroContent.style.opacity = 1;
      heroContent.style.transform = 'translateY(0)';
    }
  }

  // Start animation loop
  animate();
}

function onDocumentMouseMove(event) {
  mouseX = (event.clientX - windowHalfX) * 0.15;
  mouseY = (event.clientY - windowHalfY) * 0.15;
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);

  // Smooth mouse follow (camera parallax)
  targetX += (mouseX - targetX) * 0.05;
  targetY += (mouseY - targetY) * 0.05;

  camera.position.x += (targetX - camera.position.x) * 0.05;
  camera.position.y += (-targetY - camera.position.y) * 0.05;
  camera.lookAt(scene.position);

  // Rotate particle system slowly for a floating effect
  if (particleSystem) {
    particleSystem.rotation.y += 0.0008;
    particleSystem.rotation.x += 0.0003;
  }

  renderer.render(scene, camera);
}

// Initialize when DOM is loaded
window.addEventListener('DOMContentLoaded', init);
export { init };
