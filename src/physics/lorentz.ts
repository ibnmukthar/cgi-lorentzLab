/**
 * Lorentz transformation functions for special relativity
 * All calculations use natural units where c = 1
 */

/**
 * Lorentz factor (gamma)
 * Uses numerically stable form to avoid issues as v approaches c
 */
export function gamma(v: number): number {
  // Clamp velocity to avoid numerical issues at v = c
  const vClamped = Math.min(Math.abs(v), 0.9999);
  // Use factored form: 1/sqrt((1-v)(1+v)) for better numerical stability
  return 1 / Math.sqrt((1 - vClamped) * (1 + vClamped));
}

/**
 * Calculate contracted length
 * L = L_proper / gamma
 */
export function contractedLength(properLength: number, v: number): number {
  return properLength / gamma(v);
}

/**
 * Spacetime event coordinates
 */
export interface SpacetimeEvent {
  x: number; // Position
  t: number; // Time
}

/**
 * Lorentz transformation from ground frame S to moving frame S'
 * Moving frame travels at velocity v in +x direction
 *
 * x' = gamma * (x - v*t)
 * t' = gamma * (t - v*x)  (using c = 1)
 */
export function lorentzTransform(event: SpacetimeEvent, v: number): SpacetimeEvent {
  const g = gamma(v);
  return {
    x: g * (event.x - v * event.t),
    t: g * (event.t - v * event.x)
  };
}

/**
 * Inverse Lorentz transformation from moving frame S' to ground frame S
 * Simply flip the sign of v
 */
export function inverseLorentzTransform(event: SpacetimeEvent, v: number): SpacetimeEvent {
  return lorentzTransform(event, -v);
}

/**
 * Time dilation factor
 * Proper time intervals appear dilated by gamma in moving frame
 */
export function timeDilation(properTime: number, v: number): number {
  return properTime * gamma(v);
}
