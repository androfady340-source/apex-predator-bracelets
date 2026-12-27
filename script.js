const planetsData = [
  { name: 'NEPTUNE', texture: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/neptune.jpg', distance: 0 },
  { name: 'URANUS', texture: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/uranus.jpg', distance: 10 },
  { name: 'SATURN', texture: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/saturn.jpg', distance: 20 },
  { name: 'JUPITER', texture: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/jupiter.jpg', distance: 30 },
  { name: 'MARS', texture: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/mars.jpg', distance: 40 },
  { name: 'EARTH', texture: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg', distance: 50 },
  { name: 'VENUS', texture: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/venus_atmosphere.jpg', distance: 60 },
  { name: 'MERCURY', texture: 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/mercury.jpg', distance: 70 },
];

const container = document.getElementById('three-container');
const hudName = document.getElementById('hudName');
const hudDepth = document.getElementById('hudDepth');
const morph = document.getElementById('morph');

// Scene Setup
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.002);
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// Lighting
  ambientLight.intensity = 0.5;
  const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
  sunLight.position.set(5, 3, 5);
  scene.add(sunLight);

// Textures
const loader = new THREE.TextureLoader();
const planetMeshes = [];

planetsData.forEach((data, i) => {
  const geometry = new THREE.SphereGeometry(2.5, 64, 64);
  const material = new THREE.MeshStandardMaterial({
    map: loader.load(data.texture, (tex) => {
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    }),
    roughness: 0.5,
    metalness: 0.2
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.z = -data.distance * 10;
  scene.add(mesh);
  planetMeshes.push(mesh);
});

// Sun
const sunGeom = new THREE.SphereGeometry(5, 64, 64);
const sunMat = new THREE.MeshBasicMaterial({
  map: loader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/lava/lavatile.jpg'),
  color: 0xffaa00
});
const sunMesh = new THREE.Mesh(sunGeom, sunMat);
sunMesh.position.z = -900;
scene.add(sunMesh);

// Starfield (3D Box instead of just front)
const starGeometry = new THREE.BufferGeometry();
const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.2, sizeAttenuation: true });
const starVertices = [];
for (let i = 0; i < 15000; i++) {
  const x = (Math.random() - 0.5) * 2000;
  const y = (Math.random() - 0.5) * 2000;
  const z = (Math.random() - 0.5) * 2000;
  starVertices.push(x, y, z);
}
starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);

camera.position.z = 10;

// GSAP + ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ duration: 1.5, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
requestAnimationFrame(raf);

const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '.journey',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1,
    onUpdate: self => {
      hudDepth.textContent = String(Math.round(self.progress * 9999)).padStart(4, '0');
      // Update HUD Name based on camera Z
      const currentZ = camera.position.z;
      let activeName = 'NEPTUNE';
      planetsData.forEach(p => {
        if (currentZ < (-p.distance * 10 + 15)) activeName = p.name;
      });
      if (currentZ < -850) activeName = 'SUN';
      hudName.textContent = activeName;
    }
  }
});

// Animate Camera Z through the planets
tl.to(camera.position, { z: -880, ease: 'none' });

// Sun to Lion Morph
tl.to(sunMesh.scale, { x: 3, y: 3, z: 3, duration: 0.1 }, 0.95);
tl.to(renderer.domElement, { opacity: 0, duration: 0.05 }, 0.98);
tl.to(morph, { opacity: 1, duration: 0.05 }, 0.98);
tl.fromTo(morph.querySelector('.lion'), { scale: 0.5, rotation: -10 }, { scale: 1, rotation: 0, duration: 0.2, ease: 'back.out(1.7)' }, 0.98);

// Animation Loop
function animate() {
  requestAnimationFrame(animate);
  planetMeshes.forEach(mesh => mesh.rotation.y += 0.002);
  sunMesh.rotation.y += 0.001;
  renderer.render(scene, camera);
}
animate();

// Handle Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
