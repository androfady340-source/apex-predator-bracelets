const planetsData = [
  { name: 'NEPTUNE', texture: 'images/neptune.jpg', distance: 0 },
  { name: 'URANUS', texture: 'images/uranus.jpg', distance: 15 },
  { name: 'SATURN', texture: 'images/saturn.jpg', distance: 30 },
  { name: 'JUPITER', texture: 'images/jupiter.jpg', distance: 45 },
  { name: 'MARS', texture: 'images/mars.jpg', distance: 60 },
  { name: 'EARTH', texture: 'images/earth.jpg', distance: 75 },
  { name: 'VENUS', texture: 'images/venus.jpg', distance: 90 },
  { name: 'MERCURY', texture: 'images/mercury.jpg', distance: 105 },
];

const container = document.getElementById('three-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
container.appendChild(renderer.domElement);

const loader = new THREE.TextureLoader();
const planetMeshes = [];

planetsData.forEach((data) => {
  const geometry = new THREE.SphereGeometry(3, 64, 64);
  const material = new THREE.MeshStandardMaterial({
    map: loader.load(data.texture),
    roughness: 0.5,
    metalness: 0.1
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.z = -data.distance;
  scene.add(mesh);
  planetMeshes.push(mesh);
});

const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

camera.position.z = 15;

gsap.registerPlugin(ScrollTrigger);
gsap.to(camera.position, {
  z: -120,
  scrollTrigger: {
    trigger: '.journey',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1
  }
});

function animate() {
  requestAnimationFrame(animate);
  planetMeshes.forEach(mesh => mesh.rotation.y += 0.005);
  renderer.render(scene, camera);
}
animate();
