import type { NormalizedLandmarkList } from "./types";

// Key joints monitored for spike detection (shoulders, elbows, hips, knees, ankles)
const SPIKE_JOINTS = [11, 12, 13, 14, 23, 24, 25, 26, 27, 28] as const;

/**
 * Per-landmark EMA smoothing applied independently on x, y, z.
 * alpha = fraction of the new frame's weight (higher = more responsive, less smooth).
 * Default 0.5 gives a 2-frame effective window — responsive but removes single-frame noise.
 */
export class LandmarkEMAFilter {
  private xs: (number | null)[];
  private ys: (number | null)[];
  private zs: (number | null)[];

  constructor(
    private readonly alpha: number = 0.5,
    count: number = 33,
  ) {
    this.xs = Array<number | null>(count).fill(null);
    this.ys = Array<number | null>(count).fill(null);
    this.zs = Array<number | null>(count).fill(null);
  }

  update(lms: NormalizedLandmarkList): NormalizedLandmarkList {
    return lms.map((lm, i) => {
      const px = this.xs[i] ?? lm.x;
      const py = this.ys[i] ?? lm.y;
      const pz = this.zs[i] ?? lm.z;
      const x = this.alpha * lm.x + (1 - this.alpha) * px;
      const y = this.alpha * lm.y + (1 - this.alpha) * py;
      const z = this.alpha * lm.z + (1 - this.alpha) * pz;
      this.xs[i] = x;
      this.ys[i] = y;
      this.zs[i] = z;
      return { ...lm, x, y, z };
    });
  }

  reset(): void {
    this.xs.fill(null);
    this.ys.fill(null);
    this.zs.fill(null);
  }
}

/**
 * Rejects frames where a key joint jumps more than `threshold` normalised units
 * in a single frame — returns the previous stable frame instead.
 *
 * CRITICAL: When spikes are sustained for more than `maxConsecutiveSpikes` frames
 * the new position is accepted as real movement (not a glitch). Without this escape
 * hatch the filter would freeze permanently on fast exercises like jumping jacks.
 */
export class SpikeFilter {
  private prev: NormalizedLandmarkList | null = null;
  /** Exposed for debug overlay — how many consecutive spike frames have been seen. */
  public consecutiveSpikes = 0;
  /** Exposed for debug overlay — true when last call was a rejection. */
  public wasRejected = false;

  constructor(
    private readonly threshold: number = 0.2,
    private readonly maxConsecutiveSpikes: number = 2,
  ) {}

  filter(lms: NormalizedLandmarkList): NormalizedLandmarkList {
    if (this.prev === null) {
      this.prev = lms;
      this.consecutiveSpikes = 0;
      this.wasRejected = false;
      return lms;
    }

    let isSpike = false;
    for (const i of SPIKE_JOINTS) {
      const p = this.prev[i];
      const c = lms[i];
      if (!p || !c) continue;
      const d = Math.sqrt((c.x - p.x) ** 2 + (c.y - p.y) ** 2);
      if (d > this.threshold) {
        isSpike = true;
        break;
      }
    }

    if (isSpike) {
      this.consecutiveSpikes++;
      // After maxConsecutiveSpikes frames the "spike" is sustained movement — accept it
      if (this.consecutiveSpikes > this.maxConsecutiveSpikes) {
        this.prev = lms;
        this.consecutiveSpikes = 0;
        this.wasRejected = false;
        return lms;
      }
      this.wasRejected = true;
      return this.prev;
    }

    this.consecutiveSpikes = 0;
    this.wasRejected = false;
    this.prev = lms;
    return lms;
  }

  reset(): void {
    this.prev = null;
    this.consecutiveSpikes = 0;
    this.wasRejected = false;
  }
}

/**
 * Fixed-size rolling mean buffer for a single joint angle.
 * Size 3 introduces ~100 ms lag at 30 fps — enough to reject single-frame noise
 * while keeping transitions crisp.
 */
export class AngleBuffer {
  private buf: number[] = [];

  constructor(private readonly size: number = 3) {}

  push(angle: number): number {
    this.buf.push(angle);
    if (this.buf.length > this.size) this.buf.shift();
    return this.buf.reduce((a, b) => a + b, 0) / this.buf.length;
  }

  reset(): void {
    this.buf = [];
  }
}

/**
 * Returns true when the person appears to be facing sideways.
 * Uses shoulder width (< 0.06 normalised units) and left/right visibility asymmetry.
 */
export function isSideAngle(lms: NormalizedLandmarkList): boolean {
  const ls = lms[11];
  const rs = lms[12];
  if (!ls || !rs) return false;
  const width = Math.abs(ls.x - rs.x);
  const lv = ls.visibility ?? 0;
  const rv = rs.visibility ?? 0;
  const total = lv + rv;
  const visAsymmetry = total > 0.01 ? Math.abs(lv - rv) / total : 0;
  return width < 0.06 || visAsymmetry > 0.55;
}

/**
 * Draws the video frame onto a reused offscreen canvas with a brightness/contrast
 * boost so MediaPipe performs better in low-light conditions.
 */
let offscreen: HTMLCanvasElement | null = null;
let offCtx: CanvasRenderingContext2D | null = null;

export function preprocessFrame(
  video: HTMLVideoElement,
  width: number,
  height: number,
): HTMLCanvasElement {
  if (!offscreen || offscreen.width !== width || offscreen.height !== height) {
    offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    offCtx = offscreen.getContext("2d");
  }
  if (offCtx) {
    offCtx.filter = "brightness(1.15) contrast(1.1)";
    offCtx.drawImage(video, 0, 0, width, height);
    offCtx.filter = "none";
  }
  return offscreen;
}
