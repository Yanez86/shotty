const COLORS: Record<string, string> = {
  k: '#1b1626', c: '#ff5a55', C: '#c23a45', h: '#6b3f2a', H: '#4c2b20', f: '#f2bd90',
  b: '#3f9bd9', B: '#2b6fa8', y: '#ffd35a', n: '#33466e', e: '#aab4c4',
};

const BODY = [
  '..........kkk',
  '...kkkkk..kek',
  '..kcccccCkkek',
  '..kcccccCkkek',
  '..kcccccCkkek',
  '..khhhhhHkkek',
  '...khhhHk.kek',
  '..kkbbbBkkkek',
  '.kbknnnnkkfek',
  '.kbknyynkbfek',
  '.kfknnnnkkkkk',
  '.kkbkkkkBk...',
  '...knnnnk....',
];

/** Omino visto da dietro: due passi alternati. */
const STEPS = [
  [...BODY, '...knkkkk....', '...kkk.......'],
  [...BODY, '...kkkknk....', '......kkkk...'],
];

function paint(rows: string[], scale: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = Math.round(rows[0].length * scale);
  cv.height = Math.round(rows.length * scale);
  const ctx = cv.getContext('2d')!;
  for (let y = 0; y < cv.height; y++) {
    for (let x = 0; x < cv.width; x++) {
      const ch = rows[Math.floor((y + 0.5) / scale)]?.[Math.floor((x + 0.5) / scale)] ?? '.';
      if (ch === '.') continue;
      ctx.fillStyle = COLORS[ch];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return cv;
}

/** Va chiamata una volta sola: gli sprite restano pronti in memoria. */
export function makeSoldierSprites(): HTMLCanvasElement[] {
  return STEPS.map((rows) => paint(rows, 1.25));
}
