const fs = require('fs');
const https = require('https');
const http = require('http');

// High resolution NASA public images
const planets = [
  { name: 'neptune', url: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/neptune.jpg' },
  { name: 'uranus', url: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/uranus.jpg' },
  { name: 'saturn', url: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/saturn.jpg' },
  { name: 'jupiter', url: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/jupiter.jpg' },
  { name: 'mars', url: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/mars.jpg' },
  { name: 'earth', url: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg' },
  { name: 'venus', url: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/venus_atmosphere.jpg' },
  { name: 'mercury', url: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/mercury.jpg' }
];

if (!fs.existsSync('apex/images')) {
  fs.mkdirSync('apex/images', { recursive: true });
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const client = url.startsWith('https') ? https : http;
    client.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error('HTTP status ' + res.statusCode + ' for ' + url));
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(dest); });
    }).on('error', (err) => { fs.unlink(dest, () => {}); reject(err); });
  });
}

async function start() {
  for (const item of planets) {
    try {
      console.log('Downloading ' + item.name + '...');
      await download(item.url, 'apex/images/' + item.name + '.jpg');
      console.log('Saved apex/images/' + item.name + '.jpg');
    } catch (e) {
      console.error('Failed ' + item.name + ':', e.message);
    }
  }
}

start();
