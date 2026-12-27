import * as THREE from 'three';
import { CAPTURE, COMPUTERS } from '@/domain/network';
import { SceneModel, type Frame } from '../engine';
import { box, COLORS, floor, light, matte, themed } from '../parts';
import { Springs } from '../springs';

export type PaymentStep = 0 | 1 | 2 | 3 | 4;
export type NetworkState =
  | { mode: 'payment'; step: PaymentStep }
  | { mode: 'attack'; yours: number; running: boolean };

const BASE = 3;
const MAX = BASE + COMPUTERS;
const SLAB = 0.34;
const RING = 3.1;
const WINNER = 3;
/** Who tells whom about a payment. Ana's wallet only knows the first computer. */
const HEARD_FROM = [-1, 0, 1, 2, 5, 6, 0];
const HOP = [0, 1, 2, 3, 3, 2, 1];

/** Seven computers in a ring. Each tower is that computer's own copy of the chain. */
export default class NetworkScene extends SceneModel<NetworkState> {
  private readonly towers: { slabs: THREE.Mesh[]; base: THREE.Mesh; note: THREE.Mesh; at: THREE.Vector3 }[] = [];
  private readonly slabY = new Springs(COMPUTERS * MAX, 110, 16);
  private readonly slabOn = new Springs(COMPUTERS * MAX, 200, 24);
  /** Payment note: 0 at Ana's wallet, 1 above its own tower. Then its height and size. */
  private readonly noteGo = new Springs(COMPUTERS, 60, 13);
  private readonly noteUp = new Springs(COMPUTERS, 90, 16);
  private readonly noteOn = new Springs(COMPUTERS, 200, 26);
  private readonly pale = matte(COLORS.block);
  private readonly orange = matte(COLORS.seal, 0.5);
  private readonly ink = themed(matte(COLORS.ink), 'void');
  private readonly green = matte(COLORS.mould);
  private readonly wallet = new THREE.Group();
  private readonly queue: THREE.Group[] = [];
  private readonly queueOn = new Springs(COMPUTERS, 160, 22);
  private mode: NetworkState['mode'] | null = null;
  /** While a winning attack is racing: seconds left until everyone adopts it. */
  private racing = 0;
  private yours = 0;

  constructor() {
    super();
    for (let i = 0; i < COMPUTERS; i++) {
      const angle = (i / COMPUTERS) * Math.PI * 2 + Math.PI / 2;
      const at = new THREE.Vector3(Math.cos(angle) * RING, 0, Math.sin(angle) * RING);
      const base = box(1.5, 0.2, 1.5, this.green, 0.06);
      base.position.copy(at).setY(0.1);
      this.scene.add(base);
      const slabs = Array.from({ length: MAX }, () => {
        const slab = box(1.05, SLAB - 0.04, 1.05, this.pale, 0.06);
        slab.position.copy(at);
        this.scene.add(slab);
        return slab;
      });
      const note = box(0.62, 0.16, 0.62, this.orange, 0.04);
      this.scene.add(note);
      const queue = new THREE.Group();
      for (let q = 0; q < 2; q++) {
        const other = box(0.62, 0.16, 0.62, this.green, 0.04);
        other.position.y = q * 0.24;
        queue.add(other);
      }
      queue.position.copy(at).setY(0.2 + SLAB * BASE + 0.3);
      this.queue.push(queue);
      this.scene.add(queue);
      base.userData.pick = i;
      slabs.forEach((s) => { s.userData.pick = i; });
      this.pickable.push(base, ...slabs);
      this.towers.push({ slabs, base, note, at });
      // Every computer talks to every other one: there is no middle.
      for (let j = 0; j < i; j++) {
        const other = this.towers[j]!.at;
        const wire = new THREE.Mesh(new THREE.BoxGeometry(at.distanceTo(other), 0.025, 0.05), this.green);
        wire.position.copy(at).lerp(other, 0.5).setY(0.02);
        wire.rotation.y = -Math.atan2(other.z - at.z, other.x - at.x);
        this.scene.add(wire);
      }
    }
    const purse = box(1, 0.34, 0.72, this.ink, 0.1);
    purse.position.y = 0.17;
    const clasp = box(0.26, 0.2, 0.12, this.orange, 0.04);
    clasp.position.set(0, 0.26, 0.38);
    this.wallet.add(purse, clasp);
    // Outside the ring: a wallet is one more participant, not the centre.
    this.wallet.position.set(2.1, 0, RING + 1);
    this.scene.add(this.wallet);
    light(this.scene, 8);
    floor(this.scene, 0, 0.2);
  }

  set(state: NetworkState, instant: boolean) {
    this.racing = 0;
    if (state.mode === 'attack' && state.running && state.yours * 2 > COMPUTERS) {
      this.yours = state.yours;
      this.racing = instant || state.yours === COMPUTERS ? 0 : 0.28 * state.yours + 1.1;
    }
    this.apply(state, instant, false);
  }

  private apply(state: NetworkState, instant: boolean, adopted: boolean) {
    if (state.mode !== this.mode) instant = true;
    this.mode = state.mode;
    this.wallet.visible = state.mode === 'payment';
    const slab = (i: number, n: number, on: boolean, material: THREE.Material, delay: number) => {
      const id = i * MAX + n;
      this.towers[i]!.slabs[n]!.material = material;
      this.slabOn.set(id, on ? 1 : 0, instant, on ? delay : 0);
      this.slabY.set(id, 0.2 + SLAB * (n + 0.5) + (on ? 0 : 1.1), instant, on ? delay : 0);
    };

    for (let i = 0; i < COMPUTERS; i++) {
      if (state.mode === 'payment') {
        const { step } = state;
        const ahead = i === WINNER;
        const height = step < 3 ? BASE : step === 3 ? BASE + (ahead ? 1 : 0) : BASE + 3;
        for (let n = 0; n < MAX; n++) {
          slab(i, n, n < height, n === BASE ? this.orange : this.pale, ahead ? Math.max(0, n - BASE) * 0.35 : (n - BASE) * 0.35 + 0.15 + i * 0.04);
        }
        this.towers[i]!.base.material = step === 3 && ahead ? this.orange : this.green;
        const travels = step >= 1;
        this.noteGo.set(i, travels ? 1 : 0, instant, step === 1 ? HOP[i]! * 0.55 : 0);
        const waiting = step === 2 || (step === 3 && !ahead);
        this.queueOn.set(i, waiting ? 1 : 0, instant, step === 2 ? i * 0.06 : 0);
        this.noteUp.set(i, 0.2 + SLAB * BASE + (waiting ? 0.82 : 0.4), instant);
        const consumed = step >= 4 || (step === 3 && ahead);
        this.noteOn.set(i, consumed ? 0 : 1, instant);
      } else {
        const mine = CAPTURE.indexOf(i) < state.yours;
        const honest = COMPUTERS - state.yours;
        const won = state.running && state.yours > honest && (instant || adopted);
        const shown = !state.running ? 1 : mine || won ? state.yours : honest;
        const dark = mine || won;
        for (let n = 0; n < MAX; n++) {
          const material = n < BASE ? this.pale : dark && state.running ? this.ink : n === BASE ? this.orange : this.pale;
          slab(i, n, n < BASE + shown, material, state.running ? (n - BASE) * 0.28 : 0);
        }
        this.towers[i]!.base.material = mine ? this.ink : this.green;
        this.noteOn.set(i, 0, true);
        this.queueOn.set(i, 0, true);
      }
    }
    this.place();
  }

  step(dt: number) {
    let moving = false;
    if (this.racing > 0) {
      moving = true;
      this.racing -= dt;
      if (this.racing <= 0) this.apply({ mode: 'attack', running: true, yours: this.yours }, false, true);
    }
    for (const s of [this.queueOn, this.slabOn, this.slabY, this.noteGo, this.noteUp, this.noteOn]) moving = s.step(dt) || moving;
    this.place();
    return moving;
  }

  private place() {
    this.towers.forEach((tower, i) => {
      tower.slabs.forEach((slab, n) => {
        const on = this.slabOn.value[i * MAX + n]!;
        slab.visible = on > 0.02;
        slab.scale.setScalar(Math.max(0.001, on));
        slab.position.y = this.slabY.value[i * MAX + n]!;
      });
      const from = HEARD_FROM[i]!;
      const start = from < 0
        ? this.wallet.position.clone().setY(0.55)
        : this.towers[from]!.at.clone().setY(0.2 + SLAB * BASE + 0.4);
      const queued = this.queueOn.value[i]!;
      this.queue[i]!.visible = queued > 0.02;
      this.queue[i]!.scale.setScalar(Math.max(0.001, queued));
      const go = this.noteGo.value[i]!;
      const on = this.noteOn.value[i]!;
      // A computer has no note until someone hands it one.
      tower.note.visible = on > 0.02 && (from < 0 || go > 0.01);
      tower.note.scale.setScalar(Math.max(0.001, on));
      tower.note.position.copy(start).lerp(new THREE.Vector3(tower.at.x, this.noteUp.value[i]!, tower.at.z), go);
      tower.note.position.y += Math.sin(Math.min(1, Math.max(0, go)) * Math.PI) * 1.2;
    });
  }

  frame(aspect: number): Frame {
    return {
      center: new THREE.Vector3(0, 0.95, this.mode === 'payment' ? 0.4 : 0),
      size: new THREE.Vector3(RING * 2 + 1.5, this.mode === 'attack' ? 3.4 : 2.6, RING * 2 + (this.mode === 'payment' ? 2 : 1.2)),
      direction: aspect < 1 ? new THREE.Vector3(0.25, 1.05, 1) : new THREE.Vector3(0.25, 0.78, 1),
    };
  }
}
