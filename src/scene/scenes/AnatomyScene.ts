import * as THREE from 'three';
import { SceneModel, type Frame } from '../engine';
import { bezel, box, casing, COLORS, copper, corners, enamel, floor, graphite, Label, light, patina, PinPlate, PLATE, screws, solid, steel } from '../parts';
import { Springs } from '../springs';

export interface AnatomyState { part: number; seal: string; nonce: number }

const SIDE = PLATE + 0.44;
const GAP = 3.15;
const THICK = 0.3;

/** The parts of the first Bitcoin block, pulled apart along one axis. Order matches the lesson's list. */
export default class AnatomyScene extends SceneModel<AnatomyState> {
  private readonly parts: THREE.Group[] = [];
  private readonly rise: Springs;
  private readonly dials: THREE.Group[] = [];
  private readonly dialTurn = new Springs(10, 80, 13);
  private readonly plate = new PinPlate(COLORS.seal);

  constructor() {
    super();
    const pale = steel();
    const green = patina();
    const dark = graphite();
    const orange = copper();
    const white = enamel();
    /** Every part is a slab that faces +x; `build` works on its face, with +z outwards. */
    const add = (build: (face: THREE.Group) => void) => {
      const group = new THREE.Group();
      const face = new THREE.Group();
      face.rotation.y = Math.PI / 2;
      face.position.x = THICK / 2;
      const bolts = screws(corners(SIDE / 2 - 0.1, SIDE / 2 - 0.1), 0.045, pale, dark);
      face.add(solid(bezel(PLATE + 0.02, 0.045, 0.03), dark), bolts);
      group.add(casing(THICK, SIDE, SIDE, 'x', pale, dark, 0.3), face);
      build(face);
      group.userData.pick = this.parts.length;
      this.parts.push(group);
      this.pickable.push(group);
      this.scene.add(group);
    };

    // Previous seal: all zeros, so a completely flat plate.
    add((face) => {
      const flat = new PinPlate(COLORS.mould);
      flat.set(Array(64).fill(1), true);
      face.add(flat.group);
    });
    // Payments: a tree that joins them two by two into a single seal.
    add((face) => {
      const rows = [[0], [-0.5, 0.5], [-0.75, -0.25, 0.25, 0.75]];
      rows.forEach((xs, row) => xs.forEach((x) => {
        const leaf = box(row ? 0.34 : 0.46, row ? 0.34 : 0.46, 0.24, row ? green : orange, 0.05);
        leaf.position.set(x, 0.68 - row * 0.68, 0.1);
        face.add(leaf);
        if (!row) return;
        const parent = rows[row - 1]![Math.floor(xs.indexOf(x) / 2)]!;
        const from = new THREE.Vector3(x, 0.68 - row * 0.68, 0.03);
        const to = new THREE.Vector3(parent, 0.68 - (row - 1) * 0.68, 0.03);
        const bar = box(0.045, from.distanceTo(to), 0.05, dark, 0.012);
        bar.position.copy(from).lerp(to, 0.5);
        bar.rotation.z = Math.atan2(from.x - to.x, to.y - from.y);
        face.add(bar);
      }));
    });
    // Time: 18:15:05 UTC.
    add((face) => {
      const dial = solid(new THREE.CylinderGeometry(0.88, 0.88, 0.1, 96).rotateX(Math.PI / 2).translate(0, 0, 0.05), white);
      const rim = solid(new THREE.LatheGeometry([[0.86, 0], [0.86, 0.17], [0.9, 0.19], [0.95, 0.17], [0.96, 0]].map(([r, y]) => new THREE.Vector2(r!, -y!)), 96).rotateX(-Math.PI / 2), dark);
      const cap = solid(new THREE.CylinderGeometry(0.06, 0.07, 0.07, 40).rotateX(Math.PI / 2).translate(0, 0, 0.23), pale);
      face.add(dial, rim, cap);
      const hand = (angle: number, length: number, width: number, material: THREE.Material, z: number) => {
        const pivot = new THREE.Group();
        const bar = box(width, length, 0.07, material, 0.02);
        bar.position.y = length / 2 - 0.08;
        pivot.add(bar);
        pivot.position.z = z;
        pivot.rotation.z = -angle * Math.PI * 2;
        face.add(pivot);
      };
      for (let m = 0; m < 60; m++) {
        const hour = m % 5 === 0;
        const mark = box(hour ? 0.035 : 0.012, hour ? 0.13 : 0.055, 0.012, dark, 0.004);
        const a = (m / 30) * Math.PI, r = hour ? 0.75 : 0.79;
        mark.position.set(Math.sin(a) * r, Math.cos(a) * r, 0.105);
        mark.rotation.z = -a;
        face.add(mark);
      }
      hand((6 + 15 / 60) / 12, 0.55, 0.075, dark, 0.15);
      hand(15 / 60, 0.8, 0.05, dark, 0.18);
      hand(5 / 60, 0.84, 0.018, orange, 0.21);
    });
    // Difficulty: the level the seal must stay under.
    add((face) => {
      for (let i = 0; i < 8; i++) {
        const low = i < 3;
        const bar = box(0.19, low ? 0.14 : 1.5, 0.22, low ? orange : green, 0.04);
        bar.position.set((i - 3.5) * 0.235, -0.78 + (low ? 0.07 : 0.75), 0.08);
        face.add(bar);
      }
      const limit = box(0.72, 0.06, 0.3, dark, 0.02);
      limit.position.set(-0.59, -0.5, 0.12);
      face.add(limit);
    });
    // Nonce: ten number wheels. Turned half a side, so digits sit on flat faces.
    const wheelShape = new THREE.CylinderGeometry(0.3, 0.3, 0.33, 10).rotateY(Math.PI / 10).rotateZ(Math.PI / 2);
    const digits = Array.from({ length: 10 }, (_, d) => {
      const digit = new Label(0.24, 0.17, { size: 0.17, align: 'center', density: 400, color: '#1c0e07' });
      digit.set(String(d));
      return digit.mesh;
    });
    add((face) => {
      for (let i = 0; i < 10; i++) {
        const wheel = new THREE.Group();
        // Thin steel discs keep the wheels apart, as in a mechanical counter.
        const discs = solid(new THREE.CylinderGeometry(0.315, 0.315, 0.012, 40).rotateZ(Math.PI / 2).translate(0.185, 0, 0), pale);
        wheel.add(solid(wheelShape, orange), discs);
        for (let d = 0; d < 10; d++) {
          const digit = digits[d]!.clone();
          const angle = (d / 10) * Math.PI * 2;
          digit.position.set(0, -Math.sin(angle) * 0.292, Math.cos(angle) * 0.292);
          digit.rotation.x = angle;
          wheel.add(digit);
        }
        wheel.position.set(((i % 5) - 2) * 0.4, i < 5 ? 0.38 : -0.38, 0.1);
        this.dials.push(wheel);
        face.add(wheel);
      }
    });
    // Its own seal.
    add((face) => face.add(this.plate.group));

    this.rise = new Springs(this.parts.length, 130, 17);
    this.parts.forEach((p, i) => { p.position.x = (i - (this.parts.length - 1) / 2) * GAP; });
    light(this.scene, 8);
    floor(this.scene, -SIDE / 2, 0.22);
  }

  set({ part, seal, nonce }: AnatomyState, instant: boolean) {
    this.parts.forEach((_, i) => this.rise.set(i, i === part ? 1.15 : 0, instant));
    this.plate.setSeal(seal, instant);
    Array.from(String(nonce).padStart(10, '0')).forEach((d, i) => this.dialTurn.set(i, (-Number(d) / 10) * Math.PI * 2, instant));
    this.place();
  }

  step(dt: number) {
    let moving = this.rise.step(dt);
    moving = this.dialTurn.step(dt) || moving;
    moving = this.plate.step(dt) || moving;
    this.place();
    return moving;
  }

  private place() {
    this.parts.forEach((p, i) => { p.position.y = this.rise.value[i]!; });
    this.dials.forEach((d, i) => { d.rotation.x = this.dialTurn.value[i]!; });
  }

  anchor(id: string) {
    const part = this.parts[Number(id)]!;
    // The first caption is the longest and has the closest neighbour, so it leans outwards.
    return new THREE.Vector3(part.position.x - (id === '0' ? 0.9 : 0), part.position.y + SIDE / 2 + 0.22, 0);
  }

  frame(aspect: number): Frame {
    const span = (this.parts.length - 1) * GAP;
    const narrow = aspect < 1.1;
    return {
      center: new THREE.Vector3(0.4, 0.7, 0),
      size: new THREE.Vector3(span + 1.4, SIDE + 1.1, SIDE * 0.8),
      direction: narrow ? new THREE.Vector3(1.5, 0.62, 1) : new THREE.Vector3(0.95, 0.36, 1.25),
    };
  }
}
