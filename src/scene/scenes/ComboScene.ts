import * as THREE from 'three';
import { SceneModel, type Frame } from '../engine';
import { box, COLORS, floor, light, matte, themed } from '../parts';
import { Springs } from '../springs';

export interface ComboState { chain: boolean; coin: boolean }

const COUNT = 4;
const PITCH = 1.9;

/** Two switches: a chain of blocks, and coins that live on it. Without a chain, a company holds everything. */
export default class ComboScene extends SceneModel<ComboState> {
  private readonly blocks: THREE.Group[] = [];
  private readonly coins: THREE.Group[] = [];
  private readonly papers: THREE.Group[] = [];
  private readonly office = new THREE.Group();
  private readonly s = new Springs(COUNT * 5 + 1, 95, 15);

  constructor() {
    super();
    const pale = matte(COLORS.block), green = matte(COLORS.mould), ink = themed(matte(COLORS.ink), 'void'), orange = matte(COLORS.seal, 0.45);
    const edge = new THREE.MeshStandardMaterial({ color: '#d94f08', roughness: 0.5 });
    for (let i = 0; i < COUNT; i++) {
      const block = new THREE.Group();
      block.add(box(1.3, 1.3, 1.3, pale, 0.08));
      if (i < COUNT - 1) {
        for (const y of [-0.3, 0, 0.3]) {
          const peg = box(0.72, 0.17, 0.5, green, 0.03);
          peg.position.set(PITCH / 2, y, y * 0.6);
          block.add(peg);
        }
      }
      this.blocks.push(block);

      const coin = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.2, 48), [edge, orange, orange]);
      disc.rotation.x = Math.PI / 2;
      disc.castShadow = true;
      coin.add(disc);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const h = 0.03 + ((r * 7 + c * 5 + i * 3) % 5) * 0.022;
        const pin = box(0.13, 0.13, h * 2, orange, 0.015);
        pin.position.set((c - 1.5) * 0.15, (1.5 - r) * 0.15, 0.1);
        coin.add(pin);
      }
      this.coins.push(coin);

      const paper = new THREE.Group();
      paper.add(box(0.78, 1, 0.09, pale, 0.03));
      for (let l = 0; l < 4; l++) {
        const line = box(l === 3 ? 0.3 : 0.52, 0.07, 0.03, green, 0.01);
        line.position.set(l === 3 ? -0.11 : 0, 0.3 - l * 0.19, 0.05);
        paper.add(line);
      }
      this.papers.push(paper);
      this.scene.add(block, coin, paper);
    }
    // The company in the middle: one cabinet, one keyhole.
    const cabinet = box(2.3, 2.5, 1.5, ink, 0.1);
    cabinet.position.y = 1.25;
    this.office.add(cabinet);
    for (let d = 0; d < 3; d++) {
      const drawer = box(1.96, 0.64, 0.1, green, 0.04);
      drawer.position.set(0, 0.48 + d * 0.76, 0.76);
      const handle = box(0.5, 0.1, 0.12, pale, 0.03);
      handle.position.set(0, 0.52 + d * 0.76, 0.85);
      this.office.add(drawer, handle);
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

  frame(): Frame {
    return {
      center: new THREE.Vector3(0, 1.2, 0),
      size: new THREE.Vector3(COUNT * PITCH - 0.3, 2.5, 1.5),
      direction: new THREE.Vector3(-0.38, 0.42, 1),
    };
  }
}
