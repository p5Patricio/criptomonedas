import * as THREE from 'three';
import { SceneModel, type Frame } from '../engine';
import { box, boxes, casing, copper, corners, enamel, floor, graphite, light, merge, patina, screws, solid, steel } from '../parts';
import { Springs } from '../springs';

export interface ComboState { chain: boolean; coin: boolean }

const COUNT = 4;
const PITCH = 1.9;

/** A struck coin: raised rim, reeded edge and a field of small pins. */
function coinShape(turn: number) {
  const profile = [[0, 0.065], [0.42, 0.065], [0.44, 0.095], [0.5, 0.1], [0.52, 0.085], [0.52, -0.085], [0.5, -0.1], [0.44, -0.095], [0.42, -0.065], [0, -0.065]];
  const list: THREE.BufferGeometry[] = [new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r!, -y!)), 96).rotateX(Math.PI / 2)];
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    list.push(new THREE.CylinderGeometry(0.011, 0.011, 0.15, 6).rotateX(Math.PI / 2).translate(Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0));
  }
  const pins: [number, number, number, number, number, number][] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    if ((r === 0 || r === 4) && (c === 0 || c === 4)) continue;
    pins.push([0.1, 0.1, 0.18 + ((r * 7 + c * 5 + turn * 3) % 5) * 0.03, (c - 2) * 0.125, (2 - r) * 0.125, 0]);
  }
  list.push(boxes(pins, 0.008));
  return merge(list);
}

/** Two switches: a chain of blocks, and coins that live on it. Without a chain, a company holds everything. */
export default class ComboScene extends SceneModel<ComboState> {
  private readonly blocks: THREE.Group[] = [];
  private readonly coins: THREE.Group[] = [];
  private readonly papers: THREE.Group[] = [];
  private readonly office = new THREE.Group();
  private readonly s = new Springs(COUNT * 5 + 1, 95, 15);

  constructor() {
    super();
    const body = steel(), green = patina(), dark = graphite(), orange = copper(), white = enamel();
    for (let i = 0; i < COUNT; i++) {
      const block = new THREE.Group();
      const bolts = screws(corners(0.53, 0.53), 0.045, body, dark);
      bolts.position.z = 0.65;
      block.add(casing(1.3, 1.3, 1.3, 'x', body, dark, 0.2), bolts);
      if (i < COUNT - 1) {
        for (const y of [-0.3, 0, 0.3]) {
          const peg = box(0.72, 0.17, 0.5, green, 0.03);
          peg.position.set(PITCH / 2, y, y * 0.6);
          block.add(peg);
        }
      }
      this.blocks.push(block);

      const coin = new THREE.Group();
      coin.add(solid(coinShape(i), orange));
      this.coins.push(coin);

      const paper = new THREE.Group();
      // A small stack of sheets with a stamped heading and lines of text.
      for (let sheet = 0; sheet < 4; sheet++) {
        const page = box(0.78, 1.04, 0.014, white, 0.003);
        page.position.set(sheet * 0.008, -sheet * 0.006, -sheet * 0.017);
        page.rotation.z = sheet * 0.012;
        paper.add(page);
      }
      const text: [number, number, number, number, number, number][] = Array.from({ length: 8 }, (_, l) => [l === 7 ? 0.3 : 0.56, 0.022, 0.004, l === 7 ? -0.13 : 0, 0.2 - l * 0.075, 0.009]);
      paper.add(solid(boxes(text, 0.001), dark), solid(boxes([[0.3, 0.07, 0.006, -0.13, 0.36, 0.009]], 0.002), green));
      this.papers.push(paper);
      this.scene.add(block, coin, paper);
    }
    // The company in the middle: one cabinet, one keyhole.
    const shell = solid(boxes([
      [0.07, 2.4, 1.5, -1.115, 1.28, 0], [0.07, 2.4, 1.5, 1.115, 1.28, 0], [2.3, 0.07, 1.52, 0, 2.5, 0],
      [2.3, 0.12, 1.46, 0, 0.1, 0], [2.16, 2.3, 1.36, 0, 1.28, -0.03],
    ], 0.012), dark);
    this.office.add(shell);
    for (let d = 0; d < 3; d++) {
      const y = 0.56 + d * 0.775;
      const drawer = box(2.1, 0.745, 0.08, body, 0.014);
      drawer.position.set(0, y, 0.7);
      // Pull bar on two posts, a framed card above it and a lock on the top drawer.
      const pull = solid(boxes([[0.62, 0.05, 0.05, 0, y - 0.1, 0.86], [0.05, 0.05, 0.13, -0.26, y - 0.1, 0.79], [0.05, 0.05, 0.13, 0.26, y - 0.1, 0.79]], 0.018), dark);
      const holder = solid(boxes([[0.56, 0.22, 0.02, 0, y + 0.13, 0.745]], 0.006), dark);
      const card = solid(boxes([[0.48, 0.14, 0.01, 0, y + 0.13, 0.757]], 0.002), white);
      this.office.add(drawer, pull, holder, card);
      if (d === 2) {
        const lock = solid(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 32).rotateX(Math.PI / 2).translate(0.85, y + 0.13, 0.75), orange);
        this.office.add(lock);
      }
    }
    this.scene.add(this.office);
    light(this.scene, 7);
    floor(this.scene, 0, 0.22);
  }

  set({ chain, coin }: ComboState, instant: boolean) {
    for (let i = 0; i < COUNT; i++) {
      const wait = i * 0.05;
      this.s.set(i, chain ? 1 : 0, instant, wait);
      this.s.set(COUNT + i, coin ? 1 : 0, instant, wait);
      this.s.set(COUNT * 2 + i, coin ? 0 : 1, instant, wait);
      this.s.set(COUNT * 3 + i, chain ? 1 : 0, instant, wait);
    }
    this.s.set(COUNT * 5, chain ? 0 : 1, instant, chain ? 0 : 0.1);
    this.place();
  }

  step(dt: number) {
    const moving = this.s.step(dt);
    this.place();
    return moving;
  }

  private place() {
    const v = this.s.value;
    const size = (o: THREE.Object3D, n: number) => {
      o.visible = n > 0.02;
      o.scale.setScalar(Math.max(0.001, n));
    };
    for (let i = 0; i < COUNT; i++) {
      const x = (i - (COUNT - 1) / 2) * PITCH;
      size(this.blocks[i]!, v[i]!);
      this.blocks[i]!.position.set(x, 0.65 * v[i]!, 0);
      const on = v[COUNT * 3 + i]!;
      // Without a chain, things queue around the cabinet.
      const loose = new THREE.Vector3((i < 2 ? -1 : 1) * (2 + (i % 3 === 0 ? 0.95 : 0)), 0.55, i % 3 === 0 ? 0.1 : 0.7);
      const held = new THREE.Vector3(x, 1.87, 0);
      this.coins[i]!.position.copy(loose).lerp(held, on);
      this.papers[i]!.position.copy(loose).lerp(held, on);
      size(this.coins[i]!, v[COUNT + i]!);
      size(this.papers[i]!, v[COUNT * 2 + i]!);
    }
    size(this.office, v[COUNT * 5]!);
  }

  frame(aspect: number): Frame {
    return {
      center: new THREE.Vector3(0, 1.2, 0),
      size: new THREE.Vector3(COUNT * PITCH - 0.3, 2.5, 1.5),
      direction: aspect < 1.7 ? new THREE.Vector3(-0.85, 0.5, 1) : new THREE.Vector3(-0.38, 0.42, 1),
    };
  }
}
