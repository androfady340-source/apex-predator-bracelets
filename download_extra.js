const fs = require('fs');
const https = require('https');

const extra = [
  { name: 'sun', url: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/lava/lavatile.jpg' },
  { name: 'saturn_ring', url: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/saturnringcolor.jpg' },
  { name: 'saturn_ring_pattern', url: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/saturnringpattern.gif' }
];

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) return reject(new Error('Status ' + res.statusCode));
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (err) => { fs.unlink(dest, () => {}); reject(err); });
  });
}

async function run() {
  for (const item of extra) {
    try {
      await download(item.url, 'apex/images/' + item.name + (item.name.includes('ring_pattern') ? '.gif' : '.jpg'));
      console.log('Downloaded ' + item.name);
    } catch(e) {
      console.error('Error ' + item.name, e.message);
    }
  }
}
run();
