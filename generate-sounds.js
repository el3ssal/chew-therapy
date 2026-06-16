const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'sounds');
const out = path.join(__dirname, 'sounds-data.js');

if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
  console.log('Created sounds/ directory');
}

const files = fs.readdirSync(dir).filter(f =>
  /\.(mp3|wav|ogg|aac|m4a|flac|webm)$/i.test(f)
);

const items = files.map((f, i) => {
  const num = i + 1;
  return {
    id: 'sound' + num,
    name: 'Sound ' + num,
    file: 'sounds/' + f,
    unlockScore: i === 0 ? 0 : 1000 * i
  };
});

fs.writeFileSync(out, 'var SOUNDS_DATA = ' + JSON.stringify(items, null, 2) + ';\n');
console.log(`✓ sounds-data.js generated with ${items.length} sound(s)`);
