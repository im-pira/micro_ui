const hold = .24;
const travel = 3.0;
const beat = hold + travel;
const ramp = .31;
const settleDistance = .0001;
const settleSpeed = .001;

export const wrap = (value: number, count: number) => ((value % count) + count) % count;

function rampDistance(progress: number) {
  const t = progress / ramp;
  return ramp * t ** 3 * (1 - t / 2);
}

function transition(progress: number): number {
  if (progress < ramp) return rampDistance(progress) / (1 - ramp);
  if (progress > 1 - ramp) return 1 - transition(1 - progress);
  return (progress - ramp / 2) / (1 - ramp);
}

function phaseAt(time: number) {
  const card = Math.floor(time / beat);
  const progress = Math.max(0, Math.min(1, (time - card * beat - hold) / travel));
  return card + transition(progress);
}

function timeAt(phase: number) {
  const card = Math.floor(phase);
  if (phase === card) return card * beat;

  // Rejoin autoplay where the manual turn left off, including when it was interrupted.
  let left = 0;
  let right = 1;
  for (let index = 0; index < 30; index++) {
    const middle = (left + right) / 2;
    if (transition(middle) < phase - card) left = middle;
    else right = middle;
  }
  return card * beat + hold + travel * (left + right) / 2;
}

export class CarouselMotion {
  phase = 0;
  private velocity = 0;
  private target: number | null = null;
  private playhead: number | null = 0;
  private clockRate = 0;

  get moving() {
    return this.target !== null || this.clockRate > settleSpeed;
  }

  step(direction: number, reduced: boolean) {
    const target = Math.round(this.target ?? this.phase) + direction;
    this.playhead = null;
    this.clockRate = 0;
    if (reduced) {
      this.phase = target;
      this.velocity = 0;
      this.target = null;
    } else {
      this.target = target;
    }
  }

  advance(delta: number, playing: boolean, speed: number, reduced: boolean) {
    if (delta <= 0) return;
    if (playing) this.target = null;
    if (this.target !== null) {
      const frequency = 8;
      const offset = this.phase - this.target;
      const impulse = this.velocity + frequency * offset;
      const decay = Math.exp(-frequency * delta);
      this.phase = this.target + (offset + impulse * delta) * decay;
      this.velocity = (this.velocity - frequency * impulse * delta) * decay;

      if (Math.abs(this.phase - this.target) < settleDistance && Math.abs(this.velocity) < settleSpeed) {
        this.phase = this.target;
        this.velocity = 0;
        this.target = null;
      }
      return;
    }

    if ((reduced && !playing) || (!playing && this.clockRate <= settleSpeed)) {
      this.clockRate = 0;
      this.velocity = 0;
      return;
    }

    const previous = this.phase;
    this.playhead ??= timeAt(previous);
    const desired = playing ? speed : 0;
    const follow = 5;
    const change = -Math.expm1(-delta * follow);
    this.playhead += desired * delta + (this.clockRate - desired) * change / follow;
    this.clockRate += (desired - this.clockRate) * change;
    this.phase = phaseAt(this.playhead);
    this.velocity = (this.phase - previous) / delta;
  }
}
