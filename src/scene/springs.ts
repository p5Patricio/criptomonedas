/** A row of numbers that ease to their targets like springs. */
export class Springs {
  readonly value: Float32Array;
  readonly target: Float32Array;
  private readonly speed: Float32Array;
  private readonly wait: Float32Array;

  constructor(readonly length: number, private readonly stiffness = 170, private readonly damping = 21) {
    this.value = new Float32Array(length);
    this.target = new Float32Array(length);
    this.speed = new Float32Array(length);
    this.wait = new Float32Array(length);
  }

  set(i: number, target: number, instant = false, delay = 0) {
    if (instant) {
      this.value[i] = target;
      this.speed[i] = 0;
      this.wait[i] = 0;
    } else if (this.target[i] !== target) this.wait[i] = delay;
    this.target[i] = target;
  }

  step(dt: number): boolean {
    let moving = false;
    for (let i = 0; i < this.length; i++) {
      if (this.wait[i]! > 0) {
        this.wait[i]! -= dt;
        moving = true;
        continue;
      }
      const gap = this.target[i]! - this.value[i]!;
      if (Math.abs(gap) < 0.0008 && Math.abs(this.speed[i]!) < 0.008) {
        this.value[i] = this.target[i]!;
        this.speed[i] = 0;
        continue;
      }
      moving = true;
      // Two half steps keep stiff springs stable on slow frames.
      for (let n = 0; n < 2; n++) {
        this.speed[i]! += ((this.target[i]! - this.value[i]!) * this.stiffness - this.speed[i]! * this.damping) * (dt / 2);
        this.value[i]! += this.speed[i]! * (dt / 2);
      }
    }
    return moving;
  }
}
