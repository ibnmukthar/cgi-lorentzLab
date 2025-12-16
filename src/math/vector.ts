/**
 * Vector operations for 3D graphics
 */

export type Vec3 = [number, number, number];
export type Vec4 = [number, number, number, number];

/**
 * Create a new Vec3
 */
export function vec3Create(x = 0, y = 0, z = 0): Vec3 {
  return [x, y, z];
}

/**
 * Add two Vec3
 */
export function vec3Add(out: Vec3, a: Vec3, b: Vec3): Vec3 {
  out[0] = a[0] + b[0];
  out[1] = a[1] + b[1];
  out[2] = a[2] + b[2];
  return out;
}

/**
 * Subtract two Vec3
 */
export function vec3Sub(out: Vec3, a: Vec3, b: Vec3): Vec3 {
  out[0] = a[0] - b[0];
  out[1] = a[1] - b[1];
  out[2] = a[2] - b[2];
  return out;
}

/**
 * Scale a Vec3
 */
export function vec3Scale(out: Vec3, a: Vec3, s: number): Vec3 {
  out[0] = a[0] * s;
  out[1] = a[1] * s;
  out[2] = a[2] * s;
  return out;
}

/**
 * Normalize a Vec3
 */
export function vec3Normalize(out: Vec3, a: Vec3): Vec3 {
  const len = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
  if (len > 0) {
    const invLen = 1 / len;
    out[0] = a[0] * invLen;
    out[1] = a[1] * invLen;
    out[2] = a[2] * invLen;
  }
  return out;
}

/**
 * Cross product of two Vec3
 */
export function vec3Cross(out: Vec3, a: Vec3, b: Vec3): Vec3 {
  const ax = a[0], ay = a[1], az = a[2];
  const bx = b[0], by = b[1], bz = b[2];
  out[0] = ay * bz - az * by;
  out[1] = az * bx - ax * bz;
  out[2] = ax * by - ay * bx;
  return out;
}

/**
 * Dot product of two Vec3
 */
export function vec3Dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

/**
 * Length of a Vec3
 */
export function vec3Length(a: Vec3): number {
  return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
}

/**
 * Linear interpolation between two Vec3
 */
export function vec3Lerp(out: Vec3, a: Vec3, b: Vec3, t: number): Vec3 {
  out[0] = a[0] + t * (b[0] - a[0]);
  out[1] = a[1] + t * (b[1] - a[1]);
  out[2] = a[2] + t * (b[2] - a[2]);
  return out;
}

/**
 * Create a new Vec4
 */
export function vec4Create(x = 0, y = 0, z = 0, w = 1): Vec4 {
  return [x, y, z, w];
}

/**
 * Transform a Vec4 by a Mat4
 */
export function vec4TransformMat4(out: Vec4, a: Vec4, m: Float32Array): Vec4 {
  const x = a[0], y = a[1], z = a[2], w = a[3];
  out[0] = m[0] * x + m[4] * y + m[8] * z + m[12] * w;
  out[1] = m[1] * x + m[5] * y + m[9] * z + m[13] * w;
  out[2] = m[2] * x + m[6] * y + m[10] * z + m[14] * w;
  out[3] = m[3] * x + m[7] * y + m[11] * z + m[15] * w;
  return out;
}
