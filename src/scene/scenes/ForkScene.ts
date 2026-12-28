import * as THREE from 'three';
import { SceneModel, type Frame } from '../engine';
import { box, casing, copper, corners, floor, graphite, light, patina, screws, steel } from '../parts';
import { Springs } from '../springs';

export interface ForkState { outcome: 'adopted' | 'split' | 'rejected' }

const PITCH = 1.75;
const SHARED = 3, AFTER = 3;
const SPREAD = 1.25;

/** A shared past, then the blocks that follow the old rules and the ones that follow the new. */
export default class ForkScene extends SceneModel<ForkState> {
  private readonly blocks: { group: THREE.Group; x: number; side: number; n: number }[] = [];
  private readonly links: { link: THREE.Mesh; block: number }[] = [];
  private outcome: ForkState['outcome'] = 'adopted';
  private readonly on: Springs;
  private readonly z: Springs;

  constructor() {
    super();
    const body = steel(), dark = graphite(), green = patina(), orange = copper();
    const add = (index: number, side: number, n: number) => {
      const group = new THREE.Group();
      const bolts = screws(corners(0.48, 0.48), 0.04, body, dark);
      bolts.position.z = 0.6;
      group.add(casing(1.2, 1.2, 1.2, 'x', body, dark, 0.2), bolts);
      if (side > 0) {
        // The new rule travels inside every block that follows it.
        const band = box(1.25, 0.3, 1.25, orange, 0.02);
        group.add(band);
      }
      if (side !== 0 && n === 0) {
        // This one has to reach sideways when the chain splits, so it is placed on every step.
        const link = box(1, 0.34, 0.5, green, 0.04);
        this.scene.add(link);
        this.links.push({ link, block: this.blocks.length });
      } else if (index > 0) {
        const peg = box(0.62, 0.34, 0.5, green, 0.04);
        peg.position.x = -PITCH / 2;
        group.add(peg);
      }
      this.scene.add(group);
      this.blocks.push({ group, x: (index - (SHARED + AFTER - 1) / 2) * PITCH, side, n });
    };
    for (let i = 0; i < SHARED; i++) add(i, 0, 0);
    for (const side of [-1, 1]) for (let n = 0; n < AFTER; n++) add(SHARED + n, side, n);
    this.on = new Springs(this.blocks.length, 150, 20);
    this.z = new Springs(this.blocks.length, 90, 15);
    light(this.scene, 8);
    floor(this.scene, 0, 0.22);
  }

  set({ outcome }: ForkState, instant: boolean) {
    this.outcome = outcome;
    this.blocks.forEach(({ side, n }, i) => {
      const exists = side === 0 || outcome === 'split' || (side > 0 ? outcome === 'adopted' || n === 0 : outcome === 'rejected');
      const apart = side !== 0 && outcome !== 'adopted' && !(outcome === 'rejected' && side < 0);
      this.on.set(i, exists ? 1 : 0, instant, exists ? n * 0.16 : 0);
      this.z.set(i, apart ? side * SPREAD : 0, instant, n * 0.05);
    });
    this.place();
  }

  step(dt: number) {
    let moving = this.on.step(dt);
    moving = this.z.step(dt) || moving;
    this.place();
    return moving;
  }

  private place() {
    this.blocks.forEach(({ group, x }, i) => {
      const on = Math.max(0.001, this.on.value[i]!);
      group.visible = on > 0.02;
      group.scale.setScalar(on);
      group.position.set(x, 0.6 * on, this.z.value[i]!);
    });
    const from = this.blocks[SHARED - 1]!.x + 0.5;
    for (const { link, block } of this.links) {
      const to = this.blocks[block]!.x - 0.5;
      const z = this.z.value[block]!;
      const on = Math.max(0.001, this.on.value[block]!);
      link.visible = on > 0.02;
      link.position.set((from + to) / 2, 0.6, z / 2);
      link.rotation.y = -Math.atan2(z, to - from);
      link.scale.set(Math.hypot(z, to - from), on, on);
    }
  }

  anchor(id: string) {
    // Captions sit over the last block of each branch.
    const i = this.blocks.findIndex((b) => b.side === (id === 'new' ? 1 : -1) && b.n === (id === 'new' && this.outcome === 'rejected' ? 0 : AFTER - 1));
    if (this.outcome === 'adopted' ? id === 'old' : false) return null;
    return new THREE.Vector3(this.blocks[i]!.x, 1.42, this.z.value[i]!);
  }

  frame(aspect: number): Frame {
    return {
      center: new THREE.Vector3(0, 0.5, 0),
      size: new THREE.Vector3((SHARED + AFTER - 1) * PITCH + 1.3, 1.2, SPREAD * 2 + 1.2),
      direction: aspect < 1.7 ? new THREE.Vector3(-1.05, 0.85, 1) : new THREE.Vector3(-0.25, 0.85, 1),
    };
  }
}
