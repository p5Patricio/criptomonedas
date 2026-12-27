import * as THREE from 'three';
import { SceneModel, type Frame } from '../engine';
import { box, COLORS, floor, light, matte, PinPlate, PLATE } from '../parts';

export interface SealState {
  seal: string;
  /** Pins that must end flat, counted from the top left. */
  required?: number;
  /** While searching, pins jump without the wave. */
  searching?: boolean;
}

const SIDE = PLATE + 0.34;
const DEPTH = 1.3;

/** One block with its seal facing the reader. */
export default class SealScene extends SceneModel<SealState> {
  private readonly plate = new PinPlate(COLORS.seal, { digits: true });

  constructor() {
    super();
    const body = box(SIDE, SIDE, DEPTH, matte(COLORS.block), 0.1);
    body.position.z = -DEPTH / 2;
    this.scene.add(body, this.plate.group);
    this.plate.pins.material = matte('#ffffff', 0.5);
    light(this.scene, 5);
    floor(this.scene, -SIDE / 2, 0.24);
  }

  set({ seal, required = 0, searching = false }: SealState, instant: boolean) {
    this.plate.setSeal(seal, instant, searching ? 0 : 0.014);
    this.plate.paint((i) => (i >= required ? COLORS.seal : seal[i] === '0' ? '#ffffff' : COLORS.mould));
    this.moved = true;
  }

  private moved = true;
  step(dt: number) {
    const moving = this.plate.step(dt) || this.moved;
    this.moved = false;
    return moving;
  }

  frame(aspect: number): Frame {
    const wide = aspect > 1.15;
    return {
      center: new THREE.Vector3(0, 0, -0.15),
      size: new THREE.Vector3(SIDE * 1.02, SIDE * 1.04, DEPTH),
      direction: new THREE.Vector3(wide ? -0.46 : -0.4, 0.36, 1),
    };
  }
}
