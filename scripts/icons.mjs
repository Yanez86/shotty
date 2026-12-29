// Disegna le icone dell'app e le salva in PNG, senza dipendenze: npm run icons
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const ART = [
  '...kkkkkk...', '..kggggggk..', '.kgggggggGk.', '.kgwwggwwGk.', '.kgwrggwrGk.', '.kgggggggGk.', '..kgkwkwGk..', '..kkggGGkk..',
  'kkksssssSkkk', 'kggsssssSggk', 'kgkssssSSkgk', '.k.kssSSk.k.',
];
const COLORS = { k: '1b1626', g: '9ccf6e', G: '699c55', w: 'fff6dc', r: 'd8322f', s: 'a86fc0', S: '7a4b95' };
const SKY = ['c06683', 'e27d72', 'f59a66', 'ffbd6e'];

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

function icon(size, artShare) {
  const cell = Math.floor((size * artShare) / 12);
  const off = Math.floor((size - cell * 12) / 2);
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const ch = ART[Math.floor((y - off) / cell)]?.[Math.floor((x - off) / cell)] ?? '.';
      const color = COLORS[ch] ?? SKY[Math.floor((y / size) * SKY.length)];
      raw.write(color, y * (size * 3 + 1) + 1 + x * 3, 'hex');
    }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

writeFileSync('public/icons/icon-192.png', icon(192, 0.8));
writeFileSync('public/icons/icon-512.png', icon(512, 0.8));
writeFileSync('public/icons/icon-maskable-512.png', icon(512, 0.56));
writeFileSync('public/icons/apple-touch-icon.png', icon(180, 0.75));
