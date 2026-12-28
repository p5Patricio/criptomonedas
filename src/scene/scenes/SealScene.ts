import * as THREE from 'three';
import { SceneModel, type Frame } from '../engine';
import { bezel, casing, COLORS, copper, corners, floor, graphite, light, pinMetal, PinPlate, PLATE, screws, solid, steel } from '../parts';

export interface SealState {
  seal: string;
  /** Pins that must end flat, counted from the top left. */
  required?: number;
  /** While searching, pins jump without the wave. */
  searching?: boolean;
}

const SIDE = PLATE + 0.7;
const DEPTH = 1.45;

/** One block with its seal facing the reader. */
export default class SealScene extends SceneModel<SealState> {
  private readonly plate = new PinPlate(COLORS.seal, { digits: true });

  constructor() {
    super();
    const body = steel(), dark = graphite();
    const block = casing(SIDE, SIDE, DEPTH, 'z', body, dark, 0.22);
    block.position.z = -DEPTH / 2;
    const frame = solid(bezel(PLATE + 0.03, 0.07, 0.05), dark);
    const lip = solid(bezel(PLATE + 0.17, 0.018, 0.026), copper());
    const at = PLATE / 2 + 0.225;
    this.scene.add(block, frame, lip, screws(corners(at, at), 0.062, body, dark), this.plate.group);
    this.plate.pins.material = pinMetal('#ffffff');
    light(this.scene, 5);
    floor(this.scene, -SIDE / 2, 0.24);
  }

  set({ seal, required = 0, searching = false }: SealState, instant: boolean) {
    this.plate.setSeal(seal, instant, searching ? 0 : 0.014);
    this.plate.paint((i) => (i >= required ? COLORS.seal : seal[i] === '0' ? '#eef1f0' : COLORS.mould));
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
      size: new THREE.Vector3(SIDE * (wide ? 0.9 : 1.06), SIDE * (wide ? 0.92 : 1.08), DEPTH),
      direction: new THREE.Vector3(wide ? -0.46 : -0.4, 0.36, 1),
    };
  }
}
