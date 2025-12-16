/**
 * Central simulation state
 */

import { gamma, contractedLength } from '../physics/lorentz';

export type Frame = 'ground' | 'train';

export class SimulationState {
  // Core state
  private _velocity: number = 0;
  private _frame: Frame = 'ground';
  private _time: number = 0;
  private _paused: boolean = false;
  private _measureMode: boolean = false;

  // Constants
  readonly trainProperLength: number = 10; // Proper length of train
  readonly platformLength: number = 30;
  readonly trainStartX: number = -20; // Initial position of train back

  /**
   * Get current velocity (v/c)
   */
  get velocity(): number {
    return this._velocity;
  }

  /**
   * Set velocity (v/c), clamped to [0, 0.95]
   */
  set velocity(v: number) {
    this._velocity = Math.max(0, Math.min(0.95, v));
  }

  /**
   * Get current reference frame
   */
  get frame(): Frame {
    return this._frame;
  }

  /**
   * Set reference frame
   */
  set frame(f: Frame) {
    this._frame = f;
  }

  /**
   * Get simulation time
   */
  get time(): number {
    return this._time;
  }

  /**
   * Get paused state
   */
  get paused(): boolean {
    return this._paused;
  }

  /**
   * Set paused state
   */
  set paused(p: boolean) {
    this._paused = p;
  }

  /**
   * Get measure mode state
   */
  get measureMode(): boolean {
    return this._measureMode;
  }

  /**
   * Set measure mode state
   */
  set measureMode(m: boolean) {
    this._measureMode = m;
  }

  /**
   * Get the Lorentz factor
   */
  get gamma(): number {
    return gamma(this._velocity);
  }

  /**
   * Get observed train length in current frame
   */
  get observedTrainLength(): number {
    if (this._frame === 'train') {
      // In train's rest frame, see proper length
      return this.trainProperLength;
    }
    // In ground frame, train is contracted
    return contractedLength(this.trainProperLength, this._velocity);
  }

  /**
   * Get observed platform length in current frame
   */
  get observedPlatformLength(): number {
    if (this._frame === 'ground') {
      // In ground frame, platform is at rest - proper length
      return this.platformLength;
    }
    // In train frame, platform is contracted
    return contractedLength(this.platformLength, this._velocity);
  }

  /**
   * Get current train back position (in ground frame coordinates)
   */
  get trainBackPosition(): number {
    return this.trainStartX + this._velocity * this._time;
  }

  /**
   * Get current train front position (in ground frame coordinates)
   */
  get trainFrontPosition(): number {
    // Front position depends on observed length in ground frame
    return this.trainBackPosition + contractedLength(this.trainProperLength, this._velocity);
  }

  /**
   * Update simulation time
   */
  tick(dt: number): void {
    if (!this._paused) {
      this._time += dt * 3; // Speed up time for visualization

      // Reset when train passes far enough
      if (this.trainBackPosition > 25) {
        this._time = 0;
      }
    }
  }

  /**
   * Reset simulation to initial state
   */
  reset(): void {
    this._time = 0;
    this._velocity = 0;
    this._frame = 'ground';
    this._measureMode = false;
    this._paused = false;
  }
}
