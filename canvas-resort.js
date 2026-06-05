/*
 * OM GRAAND KESHAV – RESORT 3D SHOWCASE CANVAS
 * Stylized 3D architectural resort map with hover interactions and click navigation
 */

import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

let scene, camera, renderer;
let resortGroup;
let raycaster, mouse;
let hoveredObject = null;

const canvasWidth = () => {
  const container = document.querySelector('.showcase-visual');
  return container ? container.clientWidth : window.innerWidth / 2;
};

const canvasHeight = () => {
  const container = document.querySelector('.showcase-visual');
  return container ? container.clientHeight : 550;
};

// Data for interactive hotspots
const resortData = [
  {
    name: "Luxury Wedding Lawn",
    id: "weddings",
    desc: "2,000+ guest capacity open-air lawn with magnificent floral stages.",
    color: 0x2e7d32, // Emerald Green
    hoverColor: 0x4caf50,
    meshName: "lawn"
  },
  {
    name: "Imperial Suites",
    id: "rooms",
    desc: "Luxury emperor rooms and garden villas with scenic views.",
    color: 0xdfc9a3, // Champagne Gold
    hoverColor: 0xfff3e0,
    meshName: "suites"
  },
  {
    name: "Emerald Pool",
    id: "pool",
    desc: "Crystal-clear heated pool side with golden lounging canopies.",
    color: 0x006064, // Deep Teal
    hoverColor: 0x00acc1,
    meshName: "pool"
  },
  {
    name: "Fine Dining Restaurant",
    id: "dining",
    desc: "Royal Awadhi & global fusion dining under crystal chandeliers.",
    color: 0xb71c1c, // Crimson / Red Accent
    hoverColor: 0xe53935,
    meshName: "dining"
  },
  {
    name: "Corporate Hall",
    id: "corporate",
    desc: "Smart connected boardrooms and seminar setups for business events.",
    color: 0x37474f, // Charcoal Gray
    hoverColor: 0x546e7a,
    meshName: "corporate"
  }
];

function init() {
  const canvas = document.getElementById('resort-3d-canvas');
  if (!canvas) return;

  // Scene Setup
  scene = new THREE.Scene();
  scene.background = null; // Transparent background to blend with CSS gradient

  // Camera Setup
  camera = new THREE.PerspectiveCamera(45, canvasWidth() / canvasHeight(), 0.1, 1000);
  camera.position.set(0, 12, 18);
  camera.lookAt(0, 0, 0);

  // Renderer Setup
  renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true
  });
  renderer.setSize(canvasWidth(), canvasHeight());
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Raycaster & Mouse Setup
  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  // Create Resort Group
  resortGroup = new THREE.Group();
  scene.add(resortGroup);

  // Base Resort Ground Grid
  const gridHelper = new THREE.GridHelper(18, 18, 0xd4af37, 0x083d29);
  gridHelper.position.y = -0.5;
  resortGroup.add(gridHelper);

  // Build Stylized 3D Buildings
  buildResortModel();

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(10, 20, 15);
  scene.add(dirLight);

  // Event Listeners
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('resize', onWindowResize);

  // Start animation loop
  animate();
}

function buildResortModel() {
  // 1. Wedding Lawn (Circular platform)
  const lawnGeo = new THREE.CylinderGeometry(2.5, 2.5, 0.2, 32);
  const lawnMat = new THREE.MeshStandardMaterial({
    color: resortData[0].color,
    roughness: 0.8
  });
  const lawnMesh = new THREE.Mesh(lawnGeo, lawnMat);
  lawnMesh.position.set(-3.5, 0, -2);
  lawnMesh.userData = resortData[0];
  resortGroup.add(lawnMesh);

  // Lawn Pillars (Decorative Golden Arches representation)
  const archGroup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const px = Math.cos(angle) * 2;
    const pz = Math.sin(angle) * 2;
    
    const pilGeo = new THREE.CylinderGeometry(0.08, 0.08, 1, 8);
    const pilMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8 });
    const pil = new THREE.Mesh(pilGeo, pilMat);
    pil.position.set(px, 0.5, pz);
    archGroup.add(pil);
  }
  archGroup.position.set(-3.5, 0, -2);
  resortGroup.add(archGroup);

  // 2. Luxury Suites Building (Layered modern blocks)
  const suitesGroup = new THREE.Group();
  
  const block1Geo = new THREE.BoxGeometry(2, 2.5, 2);
  const block1Mat = new THREE.MeshStandardMaterial({ color: resortData[1].color, roughness: 0.2 });
  const block1 = new THREE.Mesh(block1Geo, block1Mat);
  block1.position.y = 1.25;
  suitesGroup.add(block1);

  const block2Geo = new THREE.BoxGeometry(1.5, 1.2, 1.5);
  const block2 = new THREE.Mesh(block2Geo, block1Mat);
  block2.position.set(0.5, 2.8, 0.2);
  suitesGroup.add(block2);

  suitesGroup.position.set(3, 0, -3.5);
  // Attach metadata to parent group or main block
  block1.userData = resortData[1];
  block2.userData = resortData[1];
  resortGroup.add(suitesGroup);

  // 3. Swimming Pool (Blue plane inside white stone border)
  const poolGroup = new THREE.Group();
  
  const borderGeo = new THREE.BoxGeometry(3, 0.3, 4);
  const borderMat = new THREE.MeshStandardMaterial({ color: 0xFAF9F6, roughness: 0.5 });
  const border = new THREE.Mesh(borderGeo, borderMat);
  poolGroup.add(border);

  const waterGeo = new THREE.BoxGeometry(2.6, 0.32, 3.6);
  const waterMat = new THREE.MeshStandardMaterial({
    color: resortData[2].color,
    roughness: 0.1,
    metalness: 0.1
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.userData = resortData[2];
  poolGroup.add(water);

  poolGroup.position.set(-3.5, 0, 3);
  resortGroup.add(poolGroup);

  // 4. Fine Dining Restaurant (Circular gold-domed building)
  const diningGroup = new THREE.Group();
  
  const baseGeo = new THREE.CylinderGeometry(1.8, 1.8, 1.2, 16);
  const baseMat = new THREE.MeshStandardMaterial({ color: resortData[3].color });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = 0.6;
  base.userData = resortData[3];
  diningGroup.add(base);

  const domeGeo = new THREE.SphereGeometry(1.6, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const domeMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.1 });
  const dome = new THREE.Mesh(domeGeo, domeMat);
  dome.position.y = 1.2;
  diningGroup.add(dome);

  diningGroup.position.set(0.5, 0, 0);
  resortGroup.add(diningGroup);

  // 5. Corporate Hall (Modern Glass box)
  const corpGroup = new THREE.Group();

  const coreGeo = new THREE.BoxGeometry(2.5, 1.8, 2.5);
  const coreMat = new THREE.MeshStandardMaterial({ color: resortData[4].color, roughness: 0.3 });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.y = 0.9;
  core.userData = resortData[4];
  corpGroup.add(core);

  // Glass Frame outline
  const frameGeo = new THREE.BoxGeometry(2.7, 2.0, 2.7);
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    wireframe: true
  });
  const frame = new THREE.Mesh(frameGeo, frameMat);
  frame.position.y = 0.9;
  corpGroup.add(frame);

  corpGroup.position.set(3.5, 0, 2.5);
  resortGroup.add(corpGroup);
}

function onMouseMove(event) {
  const canvas = renderer.domElement;
  const rect = canvas.getBoundingClientRect();
  
  // Calculate relative mouse coordinates inside the canvas
  mouse.x = ((event.clientX - rect.left) / canvas.clientWidth) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / canvas.clientHeight) * 2 + 1;

  // Perform Raycast
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(resortGroup.children, true);

  // Filter out helpers and frames, we only want elements with userData.name
  const validIntersects = intersects.filter(i => i.object.userData && i.object.userData.name);

  const cursor = document.getElementById('js-cursor');

  if (validIntersects.length > 0) {
    const object = validIntersects[0].object;
    
    if (hoveredObject !== object) {
      // Reset previous hovered object color
      resetHoverColor();

      hoveredObject = object;
      
      // Store original color if not already stored
      if (!hoveredObject.userData.originalHex) {
        hoveredObject.userData.originalHex = hoveredObject.material.color.getHex();
      }
      
      // Apply hover highlight color
      hoveredObject.material.color.setHex(hoveredObject.userData.hoverColor);
      
      // Expand cursor
      if (cursor) cursor.classList.add('active');

      // Update HUD Overlay
      updateHUD(hoveredObject.userData.name, hoveredObject.userData.desc);
    }
  } else {
    resetHoverColor();
    hoveredObject = null;
    if (cursor) cursor.classList.remove('active');
    updateHUD("OM GRAAND KESHAV", "Use mouse to rotate. Click elements to explore specific features.");
  }
}

function resetHoverColor() {
  if (hoveredObject) {
    hoveredObject.material.color.setHex(hoveredObject.userData.originalHex);
  }
}

function onClick() {
  if (hoveredObject && hoveredObject.userData.id) {
    const sectionId = hoveredObject.userData.id;
    const targetSection = document.getElementById(sectionId);
    
    if (targetSection) {
      // Trigger Lenis smooth scroll to target section
      if (window.lenisInstance) {
        window.lenisInstance.scrollTo(targetSection);
      } else {
        // Fallback
        targetSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }
}

function updateHUD(title, desc) {
  const titleEl = document.getElementById('hotspot-title');
  const descEl = document.getElementById('hotspot-desc');
  if (titleEl && descEl) {
    titleEl.textContent = title;
    descEl.textContent = desc;
  }
}

function onWindowResize() {
  camera.aspect = canvasWidth() / canvasHeight();
  camera.updateProjectionMatrix();
  renderer.setSize(canvasWidth(), canvasHeight());
}

function animate() {
  requestAnimationFrame(animate);

  // Slow rotation loop
  if (resortGroup) {
    resortGroup.rotation.y += 0.002;
  }

  renderer.render(scene, camera);
}

// Initialize when DOM is loaded
window.addEventListener('DOMContentLoaded', init);
export { init };
