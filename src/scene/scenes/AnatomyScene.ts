import * as THREE from 'three';
import { SceneModel, type Frame } from '../engine';
import { box, COLORS, floor, Label, light, matte, PinPlate, PLATE, themed } from '../parts';
import { Springs } from '../springs';

export interface AnatomyState { part: number; seal: string; nonce: number }

const SIDE = PLATE + 0.3;
const GAP = 1.95;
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
    const pale = matte(COLORS.block);
    const green = matte(COLORS.mould);
    const ink = matte(COLORS.ink);
    const dark = themed(matte(COLORS.ink), 'void');
    const orange = matte(COLORS.seal, 0.5);
    /** Every part is a slab that faces +x; `build` works on its face, with +z outwards. */
    const add = (build: (face: THREE.Group) => void) => {
      const group = new THREE.Group();
      const face = new THREE.Group();
      face.rotation.y = Math.PI / 2;
      face.position.x = THICK / 2;
      group.add(box(THICK, SIDE, SIDE, pale, 0.07), face);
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
        const bar = box(0.07, from.distanceTo(to), 0.07, ink, 0.02);
        bar.position.copy(from).lerp(to, 0.5);
        bar.rotation.z = Math.atan2(from.x - to.x, to.y - from.y);
        face.add(bar);
      }));
    });
    // Time: 18:15:05 UTC.
    add((face) => {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.14, 64), green);
      disc.rotation.x = Math.PI / 2;
      disc.position.z = 0.06;
      disc.castShadow = disc.receiveShadow = true;
      face.add(disc);
      const hand = (angle: number, length: number, width: number, material: THREE.Material, z: number) => {
        const pivot = new THREE.Group();
        const bar = box(width, length, 0.07, material, 0.02);
        bar.position.y = length / 2 - 0.08;
        pivot.add(bar);
        pivot.position.z = z;
        pivot.rotation.z = -angle * Math.PI * 2;
        face.add(pivot);
      };
      for (let h = 0; h < 12; h++) {
        const mark = box(0.06, 0.16, 0.05, pale, 0.02);
        mark.position.set(Math.sin((h / 6) * Math.PI) * 0.77, Math.cos((h / 6) * Math.PI) * 0.77, 0.15);
        mark.rotation.z = -(h / 6) * Math.PI;
        face.add(mark);
      }
      hand((6 + 15 / 60) / 12, 0.55, 0.13, dark, 0.18);
      hand(15 / 60, 0.8, 0.09, orange, 0.24);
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
    const wheelShape = new THREE.CylinderGeometry(0.3, 0.3, 0.35, 10).rotateY(Math.PI / 10).rotateZ(Math.PI / 2);
    const digits = Array.from({ length: 10 }, (_, d) => {
      const digit = new Label(0.24, 0.17, { size: 0.17, align: 'center', density: 400 });
      digit.set(String(d));
      return digit.mesh;
    });
    add((face) => {
      for (let i = 0; i < 10; i++) {
        const wheel = new THREE.Group();
        const body = new THREE.Mesh(wheelShape, orange);
        body.castShadow = true;
        wheel.add(body);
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

  frame(aspect: number): Frame {
    const span = (this.parts.length - 1) * GAP;
    const narrow = aspect < 1.1;
    return {
      center: new THREE.Vector3(0.4, 0.55, 0),
      size: new THREE.Vector3(span + 1.4, SIDE + 1.15, SIDE),
      direction: narrow ? new THREE.Vector3(1.5, 0.62, 1) : new THREE.Vector3(1, 0.42, 1.25),
    };
  }
}
