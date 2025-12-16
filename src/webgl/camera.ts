/**
 * Camera setup for 3D scene
 */

import { Mat4, mat4Create, mat4Perspective, mat4LookAt } from '../math/matrix';

export class Camera {
  private projectionMatrix: Mat4;
  private viewMatrix: Mat4;

  private fov: number;
  private aspect: number;
  private near: number;
  private far: number;

  private eye: number[];
  private center: number[];
  private up: number[];

  constructor() {
    this.projectionMatrix = mat4Create();
    this.viewMatrix = mat4Create();

    // Default perspective settings
    this.fov = Math.PI / 4; // 45 degrees
    this.aspect = 1;
    this.near = 0.1;
    this.far = 100;

    // Default camera position - looking at origin from above and in front
    this.eye = [0, 8, 20];
    this.center = [0, 0, 0];
    this.up = [0, 1, 0];

    this.updateProjection();
    this.updateView();
  }

  /**
   * Update the projection matrix
   */
  private updateProjection(): void {
    mat4Perspective(this.projectionMatrix, this.fov, this.aspect, this.near, this.far);
  }

  /**
   * Update the view matrix
   */
  private updateView(): void {
    mat4LookAt(this.viewMatrix, this.eye, this.center, this.up);
  }

  /**
   * Set the aspect ratio and update projection
   */
  setAspect(aspect: number): void {
    this.aspect = aspect;
    this.updateProjection();
  }

  /**
   * Set camera position
   */
  setPosition(x: number, y: number, z: number): void {
    this.eye = [x, y, z];
    this.updateView();
  }

  /**
   * Set camera target (look at point)
   */
  setTarget(x: number, y: number, z: number): void {
    this.center = [x, y, z];
    this.updateView();
  }

  /**
   * Get the projection matrix
   */
  getProjectionMatrix(): Mat4 {
    return this.projectionMatrix;
  }

  /**
   * Get the view matrix
   */
  getViewMatrix(): Mat4 {
    return this.viewMatrix;
  }

  /**
   * Get camera position
   */
  getPosition(): number[] {
    return [...this.eye];
  }
}
