import * as THREE from 'three';
import { blockedBy, FLAT, mouldHeights } from '@/domain/seal';
import { SceneModel, type Frame } from '../engine';
import { bezel, box, boxes, casing, COLORS, corners, enamel, floor, graphite, Label, light, PinPlate, PLATE, REACH, screws, solid, STEP, steel, themed, untheme } from '../parts';
import { Springs } from '../springs';

export interface Link { text: string; seal: string; /** Seal its mould was made for. */ prev: string }
export interface ChainState {
  links: Link[];
  /** Block or joint the camera follows. */
  focus: number;
  /** How many blocks fit across the view. All of them when missing. */
  window?: number;
  /** Raises the focused block. */
  lift?: boolean;
  display?: boolean;
}

const SIDE = PLATE + 0.3;
const DEPTH = 2.1;
const JOINT = REACH + 0.12;
const PITCH = DEPTH + JOINT;

class ChainBlock {
  readonly group = new THREE.Group();
  readonly plate = new PinPlate(COLORS.seal);
  readonly mould = new PinPlate(COLORS.mould, { mirror: true });
  readonly label: Label;
  constructor(index: number, display: boolean, m: { body: THREE.Material; dark: THREE.Material; face: THREE.Material }) {
    const body = casing(DEPTH, SIDE, SIDE, 'x', m.body, m.dark, 0.17);
    const front = new THREE.Group();
    front.position.z = SIDE / 2;
    const w = DEPTH * 0.58, h = SIDE - 0.62;
    const plate = box(w, h, 0.05, m.face, 0.016);
    plate.position.z = 0.012;
    const slots = solid(boxes([-1, 1].flatMap((side) => [0, 1, 2, 3, 4].map((n) => [0.2, 0.028, 0.012, side * (DEPTH / 2 - 0.18), (n - 2) * 0.085, 0.002] as [number, number, number, number, number, number])), 0.004), m.dark);
    front.add(plate, slots, screws(corners(DEPTH / 2 - 0.18, SIDE / 2 - 0.2), 0.055, m.body, m.dark), screws(corners(w / 2 - 0.07, h / 2 - 0.07).map(([x, y]) => [x, y]), 0.026, m.body, m.dark));
    for (const side of [-1, 1]) {
      const ring = solid(bezel(PLATE + 0.02, 0.09, 0.03), m.dark);
      ring.rotation.y = side * Math.PI / 2;
      ring.position.x = side * DEPTH / 2;
      this.group.add(ring);
    }
    this.plate.group.rotation.y = Math.PI / 2;
    this.plate.group.position.x = DEPTH / 2;
    this.mould.group.rotation.y = -Math.PI / 2;
    this.mould.group.position.x = -DEPTH / 2;
    this.label = new Label(w - 0.26, h - 0.24, { size: display ? 0.4 : 0.25, display });
    this.label.mesh.position.set(0, 0, SIDE / 2 + 0.041);
    this.group.add(body, front, this.plate.group, this.mould.group, this.label.mesh);
    this.group.userData.pick = index;
  }
}

/** Blocks in a row. Pins really enter the next mould, and really stop it when they do not match. */
export default class ChainScene extends SceneModel<ChainState> {
  private blocks: ChainBlock[] = [];
  private x = new Springs(0);
  /** Everything after a broken joint slips sideways. */
  private slip = new Springs(0);
  private rise = new Springs(0);
  private state: ChainState = { links: [], focus: 0 };
  private readonly materials = { body: steel(), dark: graphite(), face: enamel() };
  private readonly sun = light(this.scene, 9);

  constructor() {
    super();
    floor(this.scene, -SIDE / 2, 0.22);
  }

  set(state: ChainState, instant: boolean) {
    const { links } = state;
    if (this.blocks.length !== links.length) {
      this.blocks.forEach((b) => {
        untheme(b.plate.pins.material as THREE.Material);
        this.scene.remove(b.group);
      });
      this.blocks = links.map((_, i) => new ChainBlock(i, !!state.display, this.materials));
      this.blocks.forEach((b) => this.scene.add(b.group));
      this.pickable.splice(0, Infinity, ...this.blocks.map((b) => b.group));
      this.x = new Springs(links.length, 90, 15);
      this.slip = new Springs(links.length, 90, 15);
      this.rise = new Springs(links.length, 120, 17);
      instant = true;
    }
    this.state = state;
    let x = -((links.length - 1) * PITCH) / 2;
    let slip = 0;
    links.forEach((link, i) => {
      const block = this.blocks[i]!;
      const before = links[i - 1];
      const stuck = before ? blockedBy(before.seal, link.prev) : 0;
      if (i > 0) x += PITCH + (stuck ? stuck * STEP + 0.35 : 0);
      if (stuck) slip += 0.55;
      this.x.set(i, x, instant);
      this.slip.set(i, slip, instant);
      this.rise.set(i, state.lift && i === state.focus ? 0.42 : 0, instant);
      block.label.set(link.text);
      block.plate.setSeal(link.seal, instant);
      // The first block has nothing before it, so its left side stays flat.
      if (link.prev === FLAT) block.mould.set(Array(64).fill(0), instant);
      else block.mould.set(mouldHeights(link.prev), instant);
      const next = links[i + 1];
      const loose = !!next && next.prev !== link.seal;
      const pinMaterial = block.plate.pins.material as THREE.MeshStandardMaterial;
      if (loose) {
        themed(pinMaterial, 'void');
      } else {
        untheme(pinMaterial);
        pinMaterial.color.set(COLORS.seal);
      }
    });
    this.place();
  }

  step(dt: number) {
    let moving = this.x.step(dt);
    moving = this.slip.step(dt) || moving;
    moving = this.rise.step(dt) || moving;
    for (const b of this.blocks) {
      moving = b.plate.step(dt) || moving;
      moving = b.mould.step(dt) || moving;
    }
    this.place();
    return moving;
  }

  private place() {
    this.blocks.forEach((b, i) => {
      b.group.position.set(this.x.value[i]!, this.rise.value[i]!, this.slip.value[i]!);
    });
    const at = this.x.target[Math.min(this.state.focus, this.x.length - 1)] ?? 0;
    this.sun.position.set(at - 5, 13, 10);
    this.sun.target.position.set(at, 0, 0);
  }

  frame(aspect: number): Frame {
    const { window: across, focus, links } = this.state;
    const first = this.x.target[0] ?? 0, end = this.x.target[links.length - 1] ?? 0;
    const narrow = across ?? (aspect < 1.5 && links.length > 2 ? 2.1 : undefined);
    const whole = (end - first + DEPTH + REACH) * (links.length > 2 ? 1 : 1.3);
    const width = narrow ? Math.min(whole, narrow * PITCH) : whole;
    let center = narrow ? (this.x.target[focus] ?? 0) : (first + end) / 2;
    if (narrow && !across) center -= PITCH / 2;
    center = THREE.MathUtils.clamp(center, first + width / 2 - DEPTH / 2, Math.max(first + width / 2 - DEPTH / 2, end - width / 2 + DEPTH / 2 + REACH));
    if (across) {
      center = this.x.target[focus] ?? 0;
      // A wide view has room for more blocks, so the ends of the chain stay near its edges.
      const room = Math.max(0, aspect * SIDE * 0.95 - PITCH * 0.6);
      if (room * 2 < end - first) center = THREE.MathUtils.clamp(center, first + room, end - room);
    }
    // Two blocks: the near left corner needs the extra room.
    if (links.length === 2) center -= 0.4;
    const slipped = this.slip.target[links.length - 1] ?? 0;
    return {
      center: new THREE.Vector3(center, this.state.lift ? 0.2 : 0, slipped / 2),
      size: new THREE.Vector3(width, SIDE * (this.state.lift ? 1.3 : 1.05), SIDE + slipped),
      direction: aspect > 1.5 && !across ? new THREE.Vector3(0.2, 0.55, 1) : new THREE.Vector3(0.42, 0.6, 1),
    };
  }
}
