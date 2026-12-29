import { VERSION } from './config.js';
import { listenDrag } from './input.js';
import { setupInstall, setupUpdates } from './pwa.js';
import { Renderer } from './renderer.js';
import { World } from './world.js';

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

type Screen = 'menu' | 'playing' | 'paused';

const canvas = $<HTMLCanvasElement>('scene');
const renderer = new Renderer(canvas);
let squad = 1;
let world = new World(squad);
let screen: Screen = 'menu';
let last = 0;
let wakeLock: { release(): Promise<void> } | null = null;

for (const el of document.querySelectorAll('[data-version]')) el.textContent = `v${VERSION}`;

async function keepAwake(on: boolean): Promise<void> {
  try {
    if (on && !wakeLock) {
      const nav = navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<{ release(): Promise<void> }> } };
      wakeLock = (await nav.wakeLock?.request('screen')) ?? null;
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch {
    wakeLock = null;
  }
}

function show(next: Screen): void {
  screen = next;
  document.body.dataset.screen = next;
  $('menu').hidden = next !== 'menu';
  $('pause').hidden = next !== 'paused';
  $('hud').hidden = next !== 'playing';
  void keepAwake(next === 'playing');
}

function start(): void {
  world = new World(squad);
  show('playing');
}

const pause = (): void => { if (screen === 'playing') show('paused'); };

$('play').addEventListener('click', start);
$('resume').addEventListener('click', () => show('playing'));
$('quit').addEventListener('click', () => { world = new World(squad); show('menu'); });
$('pause-button').addEventListener('click', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

for (const input of document.querySelectorAll<HTMLInputElement>('input[name=squad]')) {
  input.addEventListener('change', () => { squad = Number(input.value); world.setCount(squad); });
}

listenDrag(canvas, (dx) => { if (screen === 'playing') world.moveBy(dx * renderer.worldPerScreenPx()); });

const sideways = matchMedia('(orientation: landscape) and (max-height: 500px)');
sideways.addEventListener('change', () => { if (sideways.matches) pause(); });
new ResizeObserver(() => renderer.resize()).observe(canvas);

function frame(now: number): void {
  // Un fotogramma in ritardo non deve far saltare in avanti la partita.
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (screen !== 'paused') world.update(dt);
  renderer.draw(world);
  if (screen === 'playing') $('meters').textContent = `${world.meters} m`;
  requestAnimationFrame(frame);
}

show('menu');
requestAnimationFrame(frame);
setupInstall($('install'), $('ios-hint'));
void setupUpdates($('update'));
