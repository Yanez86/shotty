/**
 * Trascinamento relativo: il plotone si sposta quanto il dito, ovunque si tocchi,
 * così la mano non copre gli omini.
 */
export function listenDrag(el: HTMLElement, onMove: (dxPx: number) => void): void {
  let active: number | null = null;
  let lastX = 0;
  el.addEventListener('pointerdown', (e) => {
    if (active !== null) return;
    active = e.pointerId;
    lastX = e.clientX;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== active) return;
    onMove(e.clientX - lastX);
    lastX = e.clientX;
  });
  const end = (e: PointerEvent): void => { if (e.pointerId === active) active = null; };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
}
