// Completa dist/ dopo tsc: copia i file statici, inserisce la versione e prepara la cache offline.
import { createHash } from 'node:crypto';
import { cpSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
cpSync('public', 'dist', { recursive: true });

const config = 'dist/js/config.js';
writeFileSync(config, readFileSync(config, 'utf8').replace('__APP_VERSION__', version));

const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => `${e.parentPath}/${e.name}`.replaceAll('\\', '/').replace(/^dist\//, ''))
  .filter((f) => f !== 'sw.js' && !f.endsWith('.txt'))
  .sort();
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(`dist/${f}`));

const cache = `shotty-${version}-${hash.digest('hex').slice(0, 8)}`;
const sw = readFileSync('dist/sw.js', 'utf8')
  .replace("'__CACHE__'", JSON.stringify(cache))
  .replace("['__FILES__']", JSON.stringify(files.map((f) => `./${f}`)));
writeFileSync('dist/sw.js', sw);
console.log(`${cache}: ${files.length} file`);
