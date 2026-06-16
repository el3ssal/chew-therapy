const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'characters');
const out = path.join(__dirname, 'characters-data.js');

if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
  console.log('Created characters/ directory');
}

const files = fs.readdirSync(dir).filter(f =>
  /\.(png|jpg|jpeg|gif|webp|svg)$/i.test(f)
);

const items = files.map((f, i) => {
  const num = i + 1;
  return {
    id: 'char' + num,
    name: 'Character ' + num,
    file: 'characters/' + f,
    unlockScore: i === 0 ? 0 : 1000 * i
  };
});

fs.writeFileSync(out, 'var CHARACTERS_DATA = ' + JSON.stringify(items, null, 2) + ';\n');
console.log(`✓ characters-data.js generated with ${items.length} character(s)`);
