const fs = require('fs');
const https = require('https');

// Stable texture sources
const planets = [
  { name: 'neptune', url: 'https://cdn.pixabay.com/photo/2012/10/26/02/12/neptune-63028_1280.jpg' },
  { name: 'uranus', url: 'https://cdn.pixabay.com/photo/2012/10/26/02/12/uranus-63025_1280.jpg' },
  { name: 'saturn', url: 'https://cdn.pixabay.com/photo/2012/11/28/10/37/saturn-67597_1280.jpg' },
  { name: 'jupiter', url: 'https://cdn.pixabay.com/photo/2012/10/26/02/11/jupiter-63022_1280.jpg' },
  { name: 'mars', url: 'https://cdn.pixabay.com/photo/2012/10/26/02/10/mars-63015_1280.jpg' },
  { name: 'earth', url: 'https://cdn.pixabay.com/photo/2011/12/13/14/28/earth-11014_1280.jpg' },
  { name: 'venus', url: 'https://cdn.pixabay.com/photo/2011/12/13/14/31/venus-11022_1280.jpg' },
  { name: 'mercury', url: 'https://cdn.pixabay.com/photo/2012/10/26/02/10/mercury-63011_1280.jpg' },
  { name: 'sun', url: 'https://cdn.pixabay.com/photo/2012/11/28/08/54/sun-67523_1280.jpg' }
];

if (!fs.existsSync('apex/images')) fs.mkdirSync('apex/images', { recursive: true });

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
  for (const item of planets) {
    try {
      console.log('Downloading ' + item.name + '...');
      await download(item.url, 'apex/images/' + item.name + '.jpg');
      console.log('Saved ' + item.name);
    } catch(e) {
      console.error('Error ' + item.name, e.message);
    }
  }
}
run();
