import { GUN, MARCH_SPEED, METERS_PER_UNIT, SQUAD } from './config.js';

export interface Offset { x: number; z: number }
export interface Soldier extends Offset { cooldown: number; flash: number; step: number }
export interface Bullet { x: number; z: number }

/** Posizioni dei singoli omini rispetto al centro del plotone, prima fila in testa. */
export function formation(count: number): Offset[] {
  const n = Math.min(Math.max(0, Math.floor(count)), SQUAD.maxDrawn);
  const cols = n <= 3 ? Math.max(1, n) : Math.min(SQUAD.perRow, Math.ceil(Math.sqrt(n * 1.6)));
  const out: Offset[] = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, n - row * cols);
    out.push({ x: ((i % cols) - (inRow - 1) / 2) * SQUAD.gapX, z: -row * SQUAD.gapZ });
  }
  return out;
}

export class World {
  count: number;
  x = 0;
  targetX = 0;
  /** Strada percorsa, in unità di profondità. */
  travelled = 0;
  soldiers: Soldier[] = [];
  bullets: Bullet[] = [];

  constructor(count = 1) {
    this.count = 0;
    this.setCount(count);
  }

  get meters(): number {
    return Math.floor(this.travelled * METERS_PER_UNIT);
  }

  setCount(count: number): void {
    this.count = Math.max(0, Math.floor(count));
    this.soldiers = formation(this.count).map((o, i) => ({
      ...o,
      // Colpi sfalsati: il plotone spara a raffica continua e non a scatti.
      cooldown: ((i * 0.618) % 1) / GUN.shotsPerSecond,
      flash: 0,
      step: (i * 0.37) % 1,
    }));
    this.moveBy(0);
  }

  /** Sposta la destinazione del plotone senza far uscire nessuno dalla scena. */
  moveBy(dx: number): void {
    const half = this.soldiers.reduce((m, s) => Math.max(m, Math.abs(s.x)), 0);
    const max = Math.max(0, SQUAD.limitX - half);
    this.targetX = Math.max(-max, Math.min(max, this.targetX + dx));
  }

  update(dt: number): void {
    this.travelled += MARCH_SPEED * dt;
    this.x += (this.targetX - this.x) * (1 - Math.exp(-SQUAD.follow * dt));

    for (const b of this.bullets) b.z += GUN.bulletSpeed * dt;
    this.bullets = this.bullets.filter((b) => b.z < GUN.range);

    const period = 1 / GUN.shotsPerSecond;
    for (const s of this.soldiers) {
      s.step = (s.step + dt * 3) % 1;
      s.flash = Math.max(0, s.flash - dt);
      s.cooldown -= dt;
      while (s.cooldown <= 0) {
        s.cooldown += period;
        s.flash = 0.06;
        this.bullets.push({ x: this.x + s.x + GUN.offsetX, z: SQUAD.frontZ + s.z + 0.05 });
      }
    }
  }
}
