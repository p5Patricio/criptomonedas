import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SceneModel, type Frame } from '../engine';
import { Springs } from '../springs';

export type Relief = 'figure' | 'headline' | 'spelling' | 'hours' | 'coins' | 'silence';
export interface PortraitState { relief: Relief; date: string[] }

const W = 56, H = 40, N = W * H;
const CELL = 0.1;
const RISE = 0.95;

/** Each relief is a small grey picture: brighter means a taller pin. */
const DRAW: Record<Relief, (c: CanvasRenderingContext2D, date: string[]) => void> = {
  figure(c) {
    // Head and shoulders, with nothing where the face should be.
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = x - W / 2 + 0.5;
      const head = 1 - (px / 9.2) ** 2 - ((y - 14) / 11.5) ** 2;
      const body = 1 - (px / 21) ** 2 - ((y - 43) / 17) ** 2;
      const neck = Math.abs(px) < 5 && y > 20 && y < 32 ? 0.45 : 0;
      let h = Math.max(head > 0 ? 0.45 + 0.55 * Math.sqrt(head) : 0, body > 0 ? 0.25 + 0.45 * Math.sqrt(body) : 0, neck);
      const face = 1 - (px / 6.4) ** 2 - ((y - 15.5) / 8.4) ** 2;
      if (face > 0) h = 0.03;
      c.fillStyle = `rgb(${h * 255} 0 0)`;
      c.fillRect(x, y, 1, 1);
    }
  },
  headline(c, date) { write(c, date, 17); },
  spelling(c) { write(c, ['colour'], 15); c.fillRect(37, 31, 7, 2); },
  hours(c) {
    // Shape only: busy, then almost nothing from 5 to 11 GMT, then busy again.
    const shape = [18, 15, 12, 9, 5, 1, 1, 1, 1, 1, 1, 6, 10, 14, 18, 22, 25, 26, 27, 25, 24, 23, 21, 20];
    shape.forEach((h, i) => c.fillRect(4 + i * 2, 35 - h, 1, h));
    c.fillRect(3, 36, 50, 1);
  },
  coins(c) {
    // Nineteen equal shares of every bitcoin that will ever exist. One stands out: 1.1 of 21 million.
    for (let i = 0; i < 20; i++) {
      if (i === 19) continue;
      c.fillStyle = i === 7 ? '#fff' : '#480000';
      c.fillRect(3 + (i % 5) * 10, 2 + Math.floor(i / 5) * 9, 9, 8);
    }
  },
  silence(c) { c.fillRect(W / 2 - 1, H / 2 - 1, 2, 2); },
};

function write(c: CanvasRenderingContext2D, lines: string[], size: number) {
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  lines.forEach((line, i) => {
    let px = size;
    do c.font = `800 ${px--}px 'Atkinson Hyperlegible Next Variable', sans-serif`;
    while (c.measureText(line).width > W - 3);
    c.fillText(line, W / 2, H / 2 + (i - (lines.length - 1) / 2) * (size + 1) + 1);
  });
}

/** A wall of 2,240 pins that can take any shape except a face. */
export default class PortraitScene extends SceneModel<PortraitState> {
  private readonly pins: THREE.InstancedMesh;
  private readonly height = new Springs(N, 70, 13);
  private readonly press = new Springs(N, 120, 16);
  private readonly wall = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.4);
  private readonly low = new THREE.Color('#1d5a48');
  private readonly high = new THREE.Color('#ffe9d6');
  private readonly mid = new THREE.Color('#ff6a1c');
  private pressed = false;
  private fresh = true;

  constructor() {
    super();
    const side = CELL * 0.9;
    this.pins = new THREE.InstancedMesh(
      new RoundedBoxGeometry(side, side, RISE + 0.3, 1, 0.018),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45 }), N);
    this.pins.castShadow = this.pins.receiveShadow = true;
    this.pins.frustumCulled = false;
    this.scene.add(this.pins);
    const sun = new THREE.DirectionalLight('#fff0dc', 3.4);
    sun.position.set(-5, 4.2, 4.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.015;
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 20 });
    this.scene.add(sun, new THREE.HemisphereLight('#bfe8d2', '#0c2a22', 0.35));
  }

  set({ relief, date }: PortraitState, instant: boolean) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const c = canvas.getContext('2d', { willReadFrequently: true })!;
    c.fillStyle = '#000';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff';
    DRAW[relief](c, date);
    const { data } = c.getImageData(0, 0, W, H);
    for (let i = 0; i < N; i++) {
      const x = i % W, y = Math.floor(i / W);
      this.height.set(i, data[i * 4]! / 255, instant, Math.hypot(x - W / 2, y - H / 2) * 0.012);
    }
    this.fresh = true;
  }

  hover(ray: THREE.Raycaster | null) {
    const hit = ray?.ray.intersectPlane(this.wall, new THREE.Vector3());
    if (!hit && !this.pressed) return false;
    for (let i = 0; i < N; i++) {
      const x = ((i % W) - W / 2 + 0.5) * CELL, y = (H / 2 - 0.5 - Math.floor(i / W)) * CELL;
      const d = hit ? Math.hypot(x - hit.x, y - hit.y) : 9;
      this.press.set(i, d < 0.55 ? (1 - d / 0.55) * 0.75 : 0);
    }
    this.pressed = !!hit;
    return true;
  }

  step(dt: number) {
    let moving = this.height.step(dt);
    moving = this.press.step(dt) || moving || this.fresh;
    this.fresh = false;
    const m = new THREE.Matrix4();
    const color = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const h = Math.max(0, this.height.value[i]! - this.press.value[i]!);
      m.makeTranslation(((i % W) - W / 2 + 0.5) * CELL, (H / 2 - 0.5 - Math.floor(i / W)) * CELL, h * RISE - RISE / 2);
      this.pins.setMatrixAt(i, m);
      if (h < 0.5) color.lerpColors(this.low, this.mid, h * 2);
      else color.lerpColors(this.mid, this.high, Math.min(1, h * 2 - 1));
      this.pins.setColorAt(i, color);
    }
    this.pins.instanceMatrix.needsUpdate = true;
    this.pins.instanceColor!.needsUpdate = true;
    return moving;
  }

  frame(aspect: number): Frame {
    return {
      center: new THREE.Vector3(0, 0, 0.1),
      size: new THREE.Vector3(W * CELL * 1.05, H * CELL * 1.04, RISE),
      direction: aspect > 1.2 ? new THREE.Vector3(0.42, 0.16, 1) : new THREE.Vector3(0.28, 0.12, 1),
    };
  }
}
