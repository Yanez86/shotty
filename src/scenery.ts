import { HORIZON, ROAD_HALF, VIEW_W, WALL_X } from './config.js';

const FOG_LEVELS = 16;
const HAZE = '#e98a6b';
const SKY = ['#4a3a78', '#6d4684', '#96538a', '#c06683', '#e27d72', '#f59a66', '#ffbd6e'];
const WALLS = [['#8a4a5c', '#5f3049'], ['#4f6f8f', '#35496b'], ['#b9764f', '#7f4a3f'], ['#6b5a8c', '#463a68'], ['#5b8a80', '#3a5f62']];
const AWNINGS = ['#c9503f', '#35b58a', '#e39a3b'];
const HEIGHTS = [470, 400, 520, 380, 450, 500, 410];
/** Lunghezza di un palazzo lungo la strada. */
const BLOCK = 1.15;
/** Oltre questa distanza i dettagli sono più piccoli di un pixel e sfarfallerebbero. */
const DETAIL_Z = 8;

const rgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: number[], b: number[], t: number): number[] => a.map((v, i) => Math.round(v * (1 - t) + b[i] * t));
const pack = (c: number[]): number => ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;

/** Tavolozza con ogni colore già sfumato nella foschia. */
class Palette {
  private colors: number[][] = [];
  lut = new Uint32Array(0);
  add(c: string | number[]): number {
    return this.colors.push(typeof c === 'string' ? rgb(c) : c) - 1;
  }
  bake(): void {
    const n = this.colors.length;
    const haze = rgb(HAZE);
    this.lut = new Uint32Array(n * FOG_LEVELS);
    for (let f = 0; f < FOG_LEVELS; f++) {
      for (let i = 0; i < n; i++) this.lut[f * n + i] = pack(mix(this.colors[i], haze, (f / (FOG_LEVELS - 1)) * 0.8));
    }
  }
  get size(): number { return this.colors.length; }
}

const pal = new Palette();
const P = {
  roadA: pal.add('#4b4a5e'), roadB: pal.add('#504f64'), line: pal.add('#c9c2cf'), dash: pal.add('#ffd35a'),
  curbA: pal.add('#e8e0d8'), curbB: pal.add('#c9503f'), pave: pal.add('#9a93a6'), joint: pal.add('#6c677a'),
  lit: pal.add('#ffd98a'), dark: pal.add('#2b2a45'), glass: pal.add('#3a4668'), ink: pal.add('#1b1626'), cream: pal.add('#fff6dc'),
  awning: AWNINGS.map((c) => pal.add(c)),
  wall: WALLS.map((w) => w.map((c) => pal.add(c))),
  roof: WALLS.map((w) => w.map((c) => pal.add(mix(rgb(c), rgb('#fff6dc'), 0.3)))),
  edge: WALLS.map((w) => w.map((c) => pal.add(mix(rgb(c), rgb('#1b1626'), 0.5)))),
};
pal.bake();

const fogOf = (z: number): number => Math.max(0, Math.min(FOG_LEVELS - 1, Math.floor((z - 2) * 1.2))) * pal.size;

const enum Ground { Sky, Road, Line, Dash, Curb, Pave }

/**
 * Disegna cielo, strada e palazzi. La geometria di ogni pixel si calcola una volta
 * per dimensione dello schermo: a ogni fotogramma cambia solo lo scorrimento.
 */
export class Scenery {
  readonly horizon: number;
  readonly depth: number;
  private image: ImageData;
  private out: Uint32Array;
  private kind: Uint8Array;
  private groundZ: Float32Array;
  private sky: Uint32Array;
  private wallZ: Float32Array;
  private wallV: Float32Array;

  constructor(private ctx: CanvasRenderingContext2D, private h: number) {
    const n = VIEW_W * h;
    this.horizon = Math.round(h * HORIZON);
    this.depth = h - this.horizon;
    this.image = ctx.createImageData(VIEW_W, h);
    this.out = new Uint32Array(this.image.data.buffer);
    this.kind = new Uint8Array(n);
    this.groundZ = new Float32Array(n);
    this.sky = new Uint32Array(n);
    this.wallZ = new Float32Array(n);
    this.wallV = new Float32Array(n);
    this.measure();
  }

  private measure(): void {
    const cx = VIEW_W / 2;
    const hy = this.horizon;
    const skyColors = SKY.map((c) => pack(rgb(c)));
    const sun = pack(rgb('#fff0a3'));
    const sunBand = pack(rgb('#ffbd6e'));
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < VIEW_W; x++) {
        const i = y * VIEW_W + x;
        const dx = Math.abs(x + 0.5 - cx);
        if (y < hy) {
          const dither = (x + y) % 2 ? 0.22 : -0.22;
          const band = Math.max(0, Math.min(6, Math.floor((y / hy) * 8 - 1 + dither)));
          const inSun = dx * dx + (y - hy + 14) ** 2 < 420;
          this.sky[i] = inSun ? (y > hy - 10 && y % 4 === 0 ? sunBand : sun) : skyColors[band];
        } else {
          const s = (y - hy + 0.5) / this.depth;
          const a = dx / (ROAD_HALF * s);
          this.groundZ[i] = 1 / s;
          this.kind[i] = a >= 1.05 ? Ground.Pave : a >= 1 ? Ground.Curb
            : a > 0.9 && a < 0.94 ? Ground.Line : Math.abs(a - 0.32) < 0.022 ? Ground.Dash : Ground.Road;
        }
        const sw = dx / (ROAD_HALF * WALL_X);
        if (sw > 0.035) {
          const v = (hy + this.depth * sw - y) / sw * (290 / this.depth);
          if (v > 0) { this.wallZ[i] = 1 / sw; this.wallV[i] = v; }
        }
      }
    }
  }

  draw(scroll: number): void {
    const { out, kind, groundZ, sky, wallZ, wallV } = this;
    const lut = pal.lut;
    const half = VIEW_W / 2;
    for (let i = 0, x = 0; i < out.length; i++, x = x === VIEW_W - 1 ? 0 : x + 1) {
      const wz = wallZ[i];
      if (wz > 0) {
        const side = x < half ? 0 : 1;
        const c = this.wall(wz, wallV[i], side, scroll);
        if (c >= 0) { out[i] = lut[fogOf(wz) + c]; continue; }
      }
      const k = kind[i];
      if (k === Ground.Sky) { out[i] = sky[i]; continue; }
      const z = groundZ[i];
      const t = z + scroll;
      const near = z < DETAIL_Z;
      let c = P.roadA;
      if (k === Ground.Pave) c = near && (t * 2) % 1 < 0.06 ? P.joint : P.pave;
      else if (k === Ground.Curb) c = near && Math.floor(t * 3) % 2 ? P.curbA : P.curbB;
      else if (k === Ground.Line) c = P.line;
      else if (k === Ground.Dash && near && (t * 1.6) % 1 < 0.55) c = P.dash;
      else if (near && Math.floor(t * 2) % 2) c = P.roadB;
      out[i] = lut[fogOf(z) + c];
    }
    this.ctx.putImageData(this.image, 0, 0);
  }

  /** Colore della facciata, o -1 se in quel punto si vede oltre il tetto. */
  private wall(z: number, v: number, side: number, scroll: number): number {
    const p = (z + scroll) / BLOCK + side * 0.45;
    const block = Math.floor(p);
    const height = HEIGHTS[(block * 3 + side * 2) % 7];
    if (v >= height) return -1;
    const style = (block * 2 + side * 3) % 5;
    if (z > DETAIL_Z) return P.wall[style][side];
    const u = p - block;
    if (u < 0.03) return P.edge[style][side];
    if (v > height - 16) return P.roof[style][side];
    if (v > 104) {
      const col = u * 3;
      const row = (v - 96) / 62;
      const cu = col % 1;
      const rv = row % 1;
      if (cu > 0.25 && cu < 0.75 && rv > 0.2 && rv < 0.72) {
        return (Math.floor(col) + Math.floor(row) * 3 + block * 5 + side) % 4 === 0 ? P.lit : P.dark;
      }
      return P.wall[style][side];
    }
    if (v > 74) return Math.floor(u * 8) % 2 ? P.cream : P.awning[(block + side) % 3];
    if (v > 8 && u > 0.12 && u < 0.88) return v > 66 ? P.ink : Math.floor(u * 3) % 2 ? P.glass : P.dark;
    return P.wall[style][side];
  }
}
