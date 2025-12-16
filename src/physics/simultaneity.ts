/**
 * Simultaneity calculations for special relativity
 */

import { gamma, SpacetimeEvent } from './lorentz';

/**
 * Calculate the slope of simultaneity lines in a Minkowski diagram
 * For the ground frame: slope = 0 (horizontal)
 * For a frame moving at v: slope = v (in x-ct coordinates)
 */
export function simultaneitySlope(v: number): number {
  return v; // Since c = 1
}

/**
 * Check if two events are simultaneous in a given frame
 *
 * In ground frame: same t coordinate
 * In moving frame: same t' = gamma * (t - v*x) coordinate
 */
export function areSimultaneous(
  event1: SpacetimeEvent,
  event2: SpacetimeEvent,
  v: number,
  inMovingFrame: boolean,
  tolerance: number = 0.01
): boolean {
  if (!inMovingFrame) {
    // Ground frame: same t
    return Math.abs(event1.t - event2.t) < tolerance;
  }

  // Moving frame: same t'
  const g = gamma(v);
  const t1Prime = g * (event1.t - v * event1.x);
  const t2Prime = g * (event2.t - v * event2.x);
  return Math.abs(t1Prime - t2Prime) < tolerance;
}

/**
 * Find the time coordinate for an event at position x
 * that is simultaneous with a reference event in the given frame
 */
export function findSimultaneousTime(
  x: number,
  referenceEvent: SpacetimeEvent,
  v: number,
  inMovingFrame: boolean
): number {
  if (!inMovingFrame) {
    // Ground frame: same t
    return referenceEvent.t;
  }

  // Moving frame: we need t' = t'_ref
  // t' = gamma * (t - v*x) = gamma * (t_ref - v*x_ref)
  // t - v*x = t_ref - v*x_ref
  // t = t_ref - v*x_ref + v*x = t_ref + v*(x - x_ref)
  return referenceEvent.t + v * (x - referenceEvent.x);
}

/**
 * Measure the length of an object in a given frame
 *
 * This finds the positions of the front and back that are
 * simultaneous in the measuring frame
 *
 * @param backX - Back position in ground frame at t=0
 * @param frontX - Front position in ground frame at t=0
 * @param measureTime - Time at which to measure (in ground frame)
 * @param v - Velocity of the object
 * @param inMovingFrame - Whether to measure in the object's rest frame
 */
export function measureLength(
  backX: number,
  frontX: number,
  measureTime: number,
  v: number,
  inMovingFrame: boolean
): { back: SpacetimeEvent; front: SpacetimeEvent; length: number } {
  // Current positions of back and front (they move with velocity v)
  const currentBackX = backX + v * measureTime;
  const currentFrontX = frontX + v * measureTime;

  if (!inMovingFrame) {
    // Ground frame: measure at same t
    const back: SpacetimeEvent = { x: currentBackX, t: measureTime };
    const front: SpacetimeEvent = { x: currentFrontX, t: measureTime };
    return {
      back,
      front,
      length: Math.abs(front.x - back.x)
    };
  }

  // Moving frame (object's rest frame): proper length
  // The back at current time defines our reference
  const backEvent: SpacetimeEvent = { x: currentBackX, t: measureTime };

  // But the front also moves, so we need to solve:
  // frontX(t) = frontX_0 + v*t where frontX_0 = frontX
  // And we need the event where this worldline intersects the simultaneity line
  // Simultaneity line through backEvent: t = backEvent.t + v*(x - backEvent.x)
  // Worldline of front: x = frontX + v*t

  // Substituting: t = backEvent.t + v*(frontX + v*t - backEvent.x)
  // t = backEvent.t + v*frontX + v^2*t - v*backEvent.x
  // t(1 - v^2) = backEvent.t + v*(frontX - backEvent.x)
  // t = (backEvent.t + v*(frontX - backEvent.x)) / (1 - v^2)

  const t = (backEvent.t + v * (frontX - backEvent.x)) / (1 - v * v);
  const x = frontX + v * t;

  const frontEvent: SpacetimeEvent = { x, t };

  // In the rest frame of the object, the proper length is measured
  // This should equal the original frontX - backX (proper length)
  const g = gamma(v);
  const dx = frontEvent.x - backEvent.x;
  const dt = frontEvent.t - backEvent.t;
  // Proper length in rest frame: dx' = gamma * (dx - v*dt)
  const properLength = g * (dx - v * dt);

  return {
    back: backEvent,
    front: frontEvent,
    length: Math.abs(properLength)
  };
}
