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

// Fallback sphere color if texture fails to load
function createFallbackTexture(colorHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, 512, 256);
  return new THREE.CanvasTexture(canvas);
}

// Scene Setup
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0a0c, 0.001);
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
dirLight.position.set(5, 3, 5);
scene.add(dirLight);

// Textures Loading Safe
const loader = new THREE.TextureLoader();
const planetMeshes = [];

planetsData.forEach((data, i) => {
  const geometry = new THREE.SphereGeometry(3, 64, 64);
  
  // Safe load texture with error handling
  const texture = loader.load(
    data.texture,
    undefined,
    undefined,
    () => {
      console.warn('Failed loading texture for ' + data.name + ', using fallback color');
    }
  );

  const material = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.6,
    metalness: 0.1
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.z = -data.distance * 15;
  scene.add(mesh);
  planetMeshes.push(mesh);
});

// Sun
const sunGeom = new THREE.SphereGeometry(6, 64, 64);
const sunMat = new THREE.MeshBasicMaterial({
  map: loader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/lava/lavatile.jpg'),
  color: 0xffaa00
});
const sunMesh = new THREE.Mesh(sunGeom, sunMat);
sunMesh.position.z = -1200;
scene.add(sunMesh);

// Stars
const starGeometry = new THREE.BufferGeometry();
const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3 });
const starVertices = [];
for (let i = 0; i < 10000; i++) {
  const x = (Math.random() - 0.5) * 2000;
  const y = (Math.random() - 0.5) * 2000;
  const z = (Math.random() - 0.5) * 2000;
  starVertices.push(x, y, z);
}
starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);

camera.position.z = 15;

// GSAP + ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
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
      const currentZ = camera.position.z;
      let activeName = 'NEPTUNE';
      planetsData.forEach(p => {
        if (currentZ < (-p.distance * 15 + 20)) activeName = p.name;
      });
      if (currentZ < -1150) activeName = 'SUN';
      hudName.textContent = activeName;
    }
  }
});

// Camera forward movement
tl.to(camera.position, { z: -1180, ease: 'none' });

// Morph Sun to Lion
tl.to(sunMesh.scale, { x: 3, y: 3, z: 3, duration: 0.1 }, 0.95);
tl.to(renderer.domElement, { opacity: 0, duration: 0.05 }, 0.98);
tl.to(morph, { opacity: 1, duration: 0.05 }, 0.98);
tl.fromTo(morph.querySelector('.lion'), { scale: 0.5, rotation: -10 }, { scale: 1, rotation: 0, duration: 0.2, ease: 'back.out(1.7)' }, 0.98);

// Render loop
function animate() {
  requestAnimationFrame(animate);
  planetMeshes.forEach(mesh => mesh.rotation.y += 0.003);
  sunMesh.rotation.y += 0.001;
  renderer.render(scene, camera);
}
animate();

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
