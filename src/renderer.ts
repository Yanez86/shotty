import { ROAD_HALF, SQUAD, VIEW_W } from './config.js';
import { Scenery } from './scenery.js';
import { makeSoldierSprites } from './sprites.js';
import type { World } from './world.js';

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private scenery!: Scenery;
  private soldiers = makeSoldierSprites();

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.resize();
  }

  /** Adatta la scena alle proporzioni dello schermo mantenendo i pixel quadrati. */
  resize(): void {
    const box = this.canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const h = Math.max(260, Math.min(480, Math.round((VIEW_W * box.height) / box.width)));
    if (this.scenery && this.canvas.height === h) return;
    this.canvas.width = VIEW_W;
    this.canvas.height = h;
    this.scenery = new Scenery(this.ctx, h);
  }

  /** Quanta strada corrisponde a un pixel dello schermo, all'altezza del plotone. */
  worldPerScreenPx(): number {
    const width = this.canvas.getBoundingClientRect().width || VIEW_W;
    return ((VIEW_W / width) * SQUAD.frontZ) / ROAD_HALF;
  }

  private at(x: number, z: number): { x: number; y: number; s: number } {
    const s = 1 / z;
    return { x: VIEW_W / 2 + x * ROAD_HALF * s, y: this.scenery.horizon + this.scenery.depth * s, s };
  }

  draw(world: World): void {
    const { ctx } = this;
    this.scenery.draw(world.travelled);

    for (const b of world.bullets) {
      const p = this.at(b.x, b.z);
      const w = Math.max(1, Math.round(p.s * 4));
      const h = Math.max(1, Math.round(p.s * 11));
      const x = Math.round(p.x - w / 2);
      const y = Math.round(p.y - 24 * p.s - h);
      ctx.fillStyle = '#ff8a2b';
      ctx.fillRect(x, y, w, h);
      if (w > 2) {
        ctx.fillStyle = '#fff0a3';
        ctx.fillRect(x + 1, y + 1, w - 2, Math.max(1, h - 3));
      }
    }

    // La prima fila è la più lontana: si disegna per prima.
    for (const m of world.soldiers) {
      const p = this.at(world.x + m.x, SQUAD.frontZ + m.z);
      const frame = this.soldiers[m.step < 0.5 ? 0 : 1];
      const x = Math.round(p.x - frame.width / 2);
      const y = Math.round(p.y - frame.height);
      ctx.fillStyle = '#33324a';
      ctx.fillRect(x + 1, y + frame.height - 1, frame.width - 3, 2);
      ctx.drawImage(frame, x, y);
      if (m.flash > 0) {
        ctx.fillStyle = '#fff0a3';
        ctx.fillRect(x + frame.width - 3, y - 3, 2, 3);
        ctx.fillStyle = '#ff8a2b';
        ctx.fillRect(x + frame.width - 4, y - 1, 4, 1);
      }
    }
  }
}
