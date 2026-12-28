import * as THREE from 'three';
import { currentTheme, type Theme } from '@/theme/theme';
import { applySceneTheme, untheme } from './parts';
import { studio } from './studio';

/**
 * One WebGL context draws every scene on the page and copies the result to each
 * scene's own 2D canvas. Browsers cap live WebGL contexts, and phones cap them low.
 */
let renderer: THREE.WebGLRenderer | null = null;
let environment: THREE.Texture | null = null;
const awake = new Set<Stage<unknown>>();
let frame = 0;
let last = 0;

function bakeEnvironment(gl: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(gl);
  const { texture } = pmrem.fromScene(studio(), 0.025);
  pmrem.dispose();
  return texture;
}

function getRenderer() {
  if (renderer) return renderer;
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setScissorTest(true);
  environment = bakeEnvironment(renderer);
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    // The baked light lived only on the GPU, so it has to be made again.
    environment = bakeEnvironment(renderer!);
    applySceneTheme(currentTheme());
    stages.forEach((s) => { s.model.scene.environment = environment; s.wake(); });
  });
  listenTheme();
  return renderer;
}

const stages = new Set<Stage<unknown>>();
let themeListening = false;

function listenTheme() {
  if (themeListening) return;
  themeListening = true;
  document.addEventListener('themechange', (event) => {
    // Redraw synchronously inside themechange so the view-transition snapshot catches the new colours.
    applySceneTheme((event as CustomEvent<Theme>).detail);
    for (const stage of stages) stage.onThemeChange();
  });
}

function tick(now: number) {
  frame = 0;
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  for (const stage of [...awake]) if (!stage.advance(dt)) awake.delete(stage);
  if (awake.size) frame = requestAnimationFrame(tick);
}

export interface Frame {
  /** Point the camera looks at. */
  center: THREE.Vector3;
  /** Box that must stay in view. */
  size: THREE.Vector3;
  /** From the scene to the camera. */
  direction: THREE.Vector3;
  /** Moves the picture inside the canvas: right and up, as a fraction of it. */
  shift?: [number, number];
}

export abstract class SceneModel<S> {
  readonly scene = new THREE.Scene();
  /** Objects a click can choose. Each carries `userData.pick`. */
  readonly pickable: THREE.Object3D[] = [];
  onPick?: (id: number) => void;
  abstract set(state: S, instant: boolean): void;
  /** Moves everything one step and says whether something is still moving. */
  abstract step(dt: number): boolean;
  abstract frame(aspect: number): Frame;
  /** Where a caption for this part belongs, or null while the part is out of the scene. */
  anchor?(id: string): THREE.Vector3 | null;
  /** Pointer over the canvas, -1 to 1, or null when it leaves. Returns true if the scene reacts. */
  hover?(ray: THREE.Raycaster | null): boolean;
}

const MAX_PIXELS = 2_600_000;

export class Stage<S> {
  readonly camera = new THREE.PerspectiveCamera(20, 1, 0.5, 200);
  private readonly context: CanvasRenderingContext2D;
  private readonly cleanups: (() => void)[] = [];
  private visible = false;
  private dirty = false;
  private turn = { yaw: 0, pitch: 0, toYaw: 0, toPitch: 0 };
  private cam: { center: THREE.Vector3; size: THREE.Vector3; direction: THREE.Vector3 } | null = null;
  private slow = 0;
  private detail = 1;
  /** Captions that follow parts of the scene, by anchor id. */
  tags: Map<string, HTMLElement> | null = null;
  readonly calm = matchMedia('(prefers-reduced-motion: reduce)');

  constructor(private readonly canvas: HTMLCanvasElement, readonly model: SceneModel<S>, private readonly turnable = true) {
    getRenderer();
    this.context = canvas.getContext('2d')!;
    model.scene.environment = environment;
    model.scene.environmentIntensity = 1.15;
    stages.add(this as Stage<unknown>);

    const resize = new ResizeObserver(() => this.wake());
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      this.visible = entry!.isIntersecting;
      if (this.visible) {
        if (this.dirty) this.repaint();
        this.wake();
      }
    }, { rootMargin: '20% 0px' });
    seen.observe(canvas);
    this.cleanups.push(() => resize.disconnect(), () => seen.disconnect());
    this.listen();
  }

  set(state: S) {
    this.model.set(state, this.calm.matches);
    this.wake();
  }

  wake() {
    if (!this.visible) return;
    awake.add(this as Stage<unknown>);
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  onThemeChange() {
    if (this.visible) {
      this.repaint();
    } else {
      // Clear offscreen canvases immediately so an old-theme frame can never flash on scroll.
      this.dirty = true;
      this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  private repaint() {
    if (!this.canvas.clientWidth || !this.canvas.clientHeight) return;
    this.dirty = false;
    if (!this.cam) {
      this.model.step(0);
      this.aim(0);
    }
    this.draw();
  }

  advance(dt: number): boolean {
    if (!this.visible) return false;
    this.dirty = false;
    const moving = this.model.step(dt);
    const cameraMoving = this.aim(dt);
    this.draw();
    if (dt > 1 / 28) this.slow++;
    else this.slow = Math.max(0, this.slow - 1);
    if (this.slow > 14 && this.detail > 0.55) {
      this.detail *= 0.8;
      this.slow = 0;
    }
    return moving || cameraMoving;
  }

  dispose() {
    this.cleanups.forEach((fn) => fn());
    awake.delete(this as Stage<unknown>);
    stages.delete(this as Stage<unknown>);
    this.model.scene.traverse((o) => {
      if (o instanceof THREE.Light) untheme(o);
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
        untheme(m);
        m.map?.dispose();
        m.dispose();
      }
    });
  }

  /** Eases towards the frame the model asks for and backs off until its box fits. */
  private aim(dt: number): boolean {
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    const want = this.model.frame(w / h);
    const first = !this.cam || this.calm.matches;
    if (first) this.cam = { center: want.center.clone(), size: want.size.clone(), direction: want.direction.clone() };
    const cam = this.cam!;
    const k = 1 - Math.exp(-dt * 5);
    cam.center.lerp(want.center, k);
    cam.size.lerp(want.size, k);
    cam.direction.lerp(want.direction, k);
    this.turn.yaw += (this.turn.toYaw - this.turn.yaw) * (first ? 1 : 1 - Math.exp(-dt * 12));
    this.turn.pitch += (this.turn.toPitch - this.turn.pitch) * (first ? 1 : 1 - Math.exp(-dt * 12));

    const polar = new THREE.Spherical().setFromVector3(cam.direction);
    polar.theta += this.turn.yaw;
    polar.phi = THREE.MathUtils.clamp(polar.phi + this.turn.pitch, 0.15, Math.PI / 2 + 0.05);
    const direction = new THREE.Vector3().setFromSpherical(polar).normalize();
    const forward = direction.clone().negate();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward);
    const [sx, sy] = want.shift ?? [0, 0];
    const tanY = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const tanX = (tanY * w) / h;
    let distance = 1;
    const corner = new THREE.Vector3();
    for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) {
      corner.set(x * cam.size.x, y * cam.size.y, z * cam.size.z);
      const near = corner.dot(direction);
      distance = Math.max(
        distance,
        near + Math.abs(corner.dot(right)) / (tanX * (1 - 2 * Math.abs(sx))),
        near + Math.abs(corner.dot(up)) / (tanY * (1 - 2 * Math.abs(sy))),
      );
    }
    this.camera.aspect = w / h;
    this.camera.position.copy(cam.center).addScaledVector(direction, distance);
    this.camera.lookAt(cam.center);
    this.camera.setViewOffset(w, h, -sx * w, sy * h, w, h);
    this.camera.updateMatrixWorld();

    return cam.center.distanceTo(want.center) + cam.size.distanceTo(want.size) + cam.direction.distanceTo(want.direction) > 0.004
      || Math.abs(this.turn.toYaw - this.turn.yaw) + Math.abs(this.turn.toPitch - this.turn.pitch) > 0.001;
  }

  private draw() {
    const gl = getRenderer();
    const cssW = this.canvas.clientWidth, cssH = this.canvas.clientHeight;
    if (!cssW || !cssH) return;
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(MAX_PIXELS / (cssW * cssH))) * this.detail;
    const w = Math.round(cssW * ratio), h = Math.round(cssH * ratio);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    const buffer = gl.domElement;
    if (buffer.width < w || buffer.height < h) gl.setSize(Math.max(buffer.width, w), Math.max(buffer.height, h), false);
    gl.setViewport(0, 0, w, h);
    gl.setScissor(0, 0, w, h);
    gl.render(this.model.scene, this.camera);
    this.context.clearRect(0, 0, w, h);
    this.context.drawImage(buffer, 0, buffer.height - h, w, h, 0, 0, w, h);
    this.placeTags(cssW, cssH);
  }

  private placeTags(w: number, h: number) {
    this.tags?.forEach((element, id) => {
      const at = this.model.anchor?.(id)?.project(this.camera);
      element.style.visibility = at ? 'visible' : 'hidden';
      if (!at) return;
      const half = element.offsetWidth / 2 + 6;
      const x = THREE.MathUtils.clamp(((at.x + 1) / 2) * w, half, Math.max(half, w - half));
      const y = Math.max(element.offsetHeight + 4, ((1 - at.y) / 2) * h);
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    });
  }

  private listen() {
    const { canvas, turn } = this;
    const ray = new THREE.Raycaster();
    const cast = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), this.camera);
      return ray;
    };
    const picked = (e: PointerEvent): number | null => {
      let node: THREE.Object3D | null = cast(e).intersectObjects(this.model.pickable, true)[0]?.object ?? null;
      while (node && node.userData.pick === undefined) node = node.parent;
      return node ? (node.userData.pick as number) : null;
    };
    let drag: { x: number; y: number; yaw: number; pitch: number; moved: boolean } | null = null;
    const on = <K extends keyof HTMLElementEventMap>(type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      canvas.addEventListener(type, fn);
      this.cleanups.push(() => canvas.removeEventListener(type, fn));
    };
    on('pointerdown', (e) => {
      drag = { x: e.clientX, y: e.clientY, yaw: turn.toYaw, pitch: turn.toPitch, moved: false };
      if (this.turnable) canvas.setPointerCapture(e.pointerId);
    });
    on('pointermove', (e) => {
      if (drag && this.turnable) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.hypot(dx, dy) > 5) drag.moved = true;
        if (drag.moved) {
          turn.toYaw = THREE.MathUtils.clamp(drag.yaw - dx * 0.006, -1.1, 1.1);
          if (e.pointerType === 'mouse') turn.toPitch = THREE.MathUtils.clamp(drag.pitch - dy * 0.004, -0.6, 0.4);
          this.wake();
        }
        return;
      }
      if (this.model.hover?.(cast(e))) this.wake();
      if (this.model.onPick && e.pointerType === 'mouse') canvas.style.cursor = picked(e) === null ? '' : 'pointer';
    });
    let pickedAt = -Infinity;
    on('pointerup', (e) => {
      // The second half of a double click resets the view, so it must not choose again.
      if (drag && !drag.moved && this.model.onPick && e.timeStamp - pickedAt > 400) {
        pickedAt = e.timeStamp;
        const id = picked(e);
        if (id !== null) this.model.onPick(id);
      }
      drag = null;
    });
    on('dblclick', () => {
      turn.toYaw = turn.toPitch = 0;
      this.wake();
    });
    on('pointercancel', () => { drag = null; });
    on('pointerleave', () => { if (this.model.hover?.(null)) this.wake(); });
  }
}

export function canUseWebGL() {
  try {
    getRenderer();
    return true;
  } catch {
    return false;
  }
}
