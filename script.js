const container = document.getElementById('three-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
container.appendChild(renderer.domElement);

// Procedural Planet Creation
function createPlanet(color, distance) {
  const geometry = new THREE.SphereGeometry(2, 32, 32);
  const material = new THREE.MeshStandardMaterial({ color: color, roughness: 0.5 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.z = -distance;
  scene.add(mesh);
  return mesh;
}

const planets = [
  createPlanet(0x4444ff, 10),
  createPlanet(0x888888, 30),
  createPlanet(0xffaa55, 50),
  createPlanet(0xff5555, 70),
  createPlanet(0x55ff55, 90)
];

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(5, 5, 5);
scene.add(dirLight);

camera.position.z = 15;

// Lenis initialization
const lenis = new Lenis();
function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// GSAP Scroll Animation
gsap.registerPlugin(ScrollTrigger);
gsap.to(camera.position, {
  z: -100,
  scrollTrigger: {
    trigger: '.journey',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1
  }
});

function animate() {
  requestAnimationFrame(animate);
  planets.forEach(p => p.rotation.y += 0.01);
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
