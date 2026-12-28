// Loaded only by a dynamic import from landing.ts (never referenced by the HTML), when the page is idle and a mark's
// box is near the screen: three.js, its addons and the 3D mark module (logo3d.js; MARKS.pt8n colours its amber n).
//
// S13 (owner): the mark is decorative (aria-hidden, never focusable, no click). It arrives once when it is first seen,
// then follows the mouse every time it moves anywhere on the page while the mark is on screen: about 22 degrees
// sideways and 13 up and down, the glint light moving with it, a soft damped follow, and a slow return to rest when
// the pointer stops for a while or leaves the window. The tilt responds from the first movement, also during the
// arrival. Touch screens: the arrival, then a small tilt tied to scrolling. It draws only while something moves and
// it is visible. If WebGL fails, the flat mark stays.
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
// @ts-expect-error plain JS module
import { createLogo3D, DURATION } from './logo3d.js';
import pt8nSvg from './pt8n.svg?raw';
import boltSvg from './bolt.svg?raw';

const BLOCK_FRAC = 0.56; // the block fills 56% of its canvas (room for the tilt and the arrival's turn)
const REST_AFTER = 1600; // ms without a pointer move before the mark returns to rest
const touch = () => matchMedia('(hover: none), (pointer: coarse)').matches;

export async function mountLogo3D(box: HTMLElement, mark: 'pt8n' | 'bolt') {
  const b = box.getBoundingClientRect();
  if (!b.width) return;
  // the canvas is centred on the box and large enough for the block to fill the box at rest
  const side = Math.round(Math.max(b.width, b.height) / BLOCK_FRAC);
  const canvas = document.createElement('canvas');
  canvas.className = 'pt-logo-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.width = canvas.style.height = `${side}px`;
  box.appendChild(canvas);
  const logo = createLogo3D(canvas, {
    three: THREE,
    addons: { SVGLoader, RoomEnvironment, RectAreaLightUniformsLib },
    svgText: mark === 'bolt' ? boltSvg : pt8nSvg,
    mark,
    width: side,
    height: side,
    background: null,
    blockFrac: BLOCK_FRAC,
    tilt: { x: 22, y: 13 },
    damping: 6,
    rim: true,
    // sharp at this size on 2x screens, without drawing more than needed elsewhere
    pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
  });
  if (!logo) {
    canvas.remove();
    return;
  }
  box.classList.add('has-3d');

  // ---- one loop: draws while the arrival runs or the tilt moves, and only while the mark is visible ---------------
  let inView = true;
  let raf = 0;
  let last = performance.now();
  let t0 = performance.now(); // arrival start
  let arriving = true;
  const tick = (now: number) => {
    raf = 0;
    if (!inView) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const moving = logo.stepPointer(dt);
    const t = Math.min(DURATION, (now - t0) / 1000);
    if (arriving && t >= DURATION) arriving = false;
    logo.renderAt(t);
    if (arriving || moving) raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!raf && inView) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  wake();

  // ---- the pointer, anywhere on the page, while the mark is on screen ---------------------------------------------
  let restTimer = 0;
  const rest = () => {
    logo.setPointer(0, 0);
    wake();
  };
  const onMove = (e: PointerEvent) => {
    if (!inView || e.pointerType === 'touch') return;
    const r = box.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    // the whole window maps onto the tilt range, measured from the mark's centre
    logo.setPointer((e.clientX - cx) / (window.innerWidth * 0.6), -(e.clientY - cy) / (window.innerHeight * 0.6));
    wake();
    clearTimeout(restTimer);
    restTimer = window.setTimeout(rest, REST_AFTER);
  };
  const onLeave = (e: MouseEvent) => {
    if (!e.relatedTarget) rest();
  };
  // touch screens: a small tilt tied to the mark's place on the screen as the page scrolls
  const onScroll = () => {
    if (!inView) return;
    const r = box.getBoundingClientRect();
    const k = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
    logo.setPointer(0.15 * k, 0.35 * k);
    wake();
  };
  let listening = false;
  const listen = (on: boolean) => {
    if (on === listening) return;
    listening = on;
    const m = on ? 'addEventListener' : 'removeEventListener';
    if (touch()) window[m]('scroll', onScroll, { passive: true } as AddEventListenerOptions);
    else {
      window[m]('pointermove', onMove as EventListener, { passive: true } as AddEventListenerOptions);
      document.documentElement[m]('mouseout', onLeave as EventListener);
    }
  };

  // ---- visibility: nothing is drawn or listened to while the mark is off screen or the tab is hidden -------------
  let wasOut = false;
  let isect = true;
  const io = new IntersectionObserver(
    (entries) => {
      isect = entries.some((e) => e.isIntersecting);
      inView = isect && !document.hidden;
      listen(inView);
      if (!inView) wasOut = true;
      else {
        // an arrival interrupted off screen lands at once when the mark comes back
        if (arriving && wasOut) t0 = Math.min(t0, performance.now() - DURATION * 1000);
        wake();
      }
    },
    { threshold: 0 }
  );
  io.observe(box);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      inView = false;
      wasOut = true;
      listen(false);
    } else if (isect) {
      inView = true;
      listen(true);
      wake();
    }
  });
}
