const planets = [
  { name: 'NEPTUNE', img: 'https://upload.wikimedia.org/wikipedia/commons/5/56/Neptune_Full.jpg' },
  { name: 'URANUS',  img: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/Uranus2.jpg' },
  { name: 'SATURN',  img: 'https://upload.wikimedia.org/wikipedia/commons/c/c7/Saturn_during_Equinox.jpg' },
  { name: 'JUPITER', img: 'https://upload.wikimedia.org/wikipedia/commons/e/e2/Jupiter.jpg' },
  { name: 'MARS',    img: 'https://upload.wikimedia.org/wikipedia/commons/0/02/OSIRIS_Mars_true_color.jpg' },
  { name: 'EARTH',   img: 'https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg' },
  { name: 'VENUS',   img: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Venus-real_color.jpg' },
  { name: 'MERCURY', img: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Mercury_in_true_color.jpg' },
];

const planetEl = document.getElementById('planet');
const hudName = document.getElementById('hudName');
const hudDepth = document.getElementById('hudDepth');
const morph = document.getElementById('morph');

// preload
planets.forEach(p => { const i = new Image(); i.src = p.img; });

gsap.registerPlugin(ScrollTrigger);

// smooth scroll
const lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
function raf(time){ lenis.raf(time); requestAnimationFrame(raf); }
requestAnimationFrame(raf);
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

// journey scroll
const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '.journey',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1.2,
    onUpdate: self => { hudDepth.textContent = String(Math.round(self.progress * 9999)).padStart(4,'0'); }
  }
});

// each planet zoom (scale 1 -> 0.3 then swap)
planets.forEach((p, i) => {
  const segStart = i / (planets.length + 1);
  const segEnd = (i + 1) / (planets.length + 1);
  tl.addLabel('p' + i, segStart);
  tl.call(() => { planetEl.src = p.img; hudName.textContent = p.name; }, null, segStart);
  tl.fromTo(planetEl, { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.05 }, segStart);
  tl.to(planetEl, { scale: 0.35, opacity: 0, duration: 0.08 }, segEnd - 0.05);
});

// final sun -> lion morph
const sunStart = planets.length / (planets.length + 1);
tl.call(() => { planetEl.src = ''; planetEl.style.background = 'radial-gradient(circle, #fff7c2 0%, #ff8c00 40%, #8b0000 70%, transparent 80%)'; planetEl.style.borderRadius = '50%'; hudName.textContent = 'SUN'; }, null, sunStart);
tl.fromTo(planetEl, { scale: 0.2, opacity: 0 }, { scale: 2.5, opacity: 1, duration: 0.1 }, sunStart);
tl.to(planetEl, { opacity: 0, duration: 0.05 }, sunStart + 0.1);
tl.to(morph, { opacity: 1, duration: 0.15 }, sunStart + 0.12);
tl.fromTo(morph.querySelector('.lion'), { scale: 0.5, rotation: -10 }, { scale: 1, rotation: 0, duration: 0.2, ease: 'back.out(1.7)' }, sunStart + 0.12);

// reveal animations for sections
gsap.utils.toArray('.reveal').forEach((el, i) => {
  gsap.fromTo(el, { y: 40, opacity: 0 }, {
    y: 0, opacity: 1, duration: 0.9, ease: 'power2.out',
    scrollTrigger: { trigger: el, start: 'top 85%' }
  });
});
