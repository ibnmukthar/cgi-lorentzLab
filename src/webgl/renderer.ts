/**
 * WebGL Renderer
 */

import { Mat4 } from '../math/matrix';
import { createProgram, getUniformLocations } from './program';
import { uniformColorVertexShaderSource, uniformColorFragmentShaderSource } from './shaders';
import { Camera } from './camera';
import { GeometryBuffers } from './geometry';

export interface DrawData {
  geometry: GeometryBuffers;
  modelMatrix: Mat4;
  color: [number, number, number];
}

export class WebGLRenderer {
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private uniforms: Record<string, WebGLUniformLocation | null>;
  private camera: Camera;

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl');
    if (!gl) {
      throw new Error('WebGL not supported');
    }
    this.gl = gl;

    // Create shader program
    this.program = createProgram(gl, uniformColorVertexShaderSource, uniformColorFragmentShaderSource);

    // Get uniform locations
    this.uniforms = getUniformLocations(gl, this.program, [
      'uModelMatrix',
      'uViewMatrix',
      'uProjectionMatrix',
      'uColor'
    ]);

    // Initialize camera
    this.camera = new Camera();

    // Enable depth testing
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    // Set clear color (dark background)
    gl.clearColor(0.1, 0.1, 0.15, 1.0);
  }

  /**
   * Handle canvas resize
   */
  resize(width: number, height: number): void {
    this.gl.viewport(0, 0, width, height);
    this.camera.setAspect(width / height);
  }

  /**
   * Clear the canvas
   */
  clear(): void {
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
  }

  /**
   * Render a single draw call
   */
  render(drawData: DrawData): void {
    const { gl, program, uniforms } = this;

    gl.useProgram(program);

    // Set matrices
    gl.uniformMatrix4fv(uniforms.uModelMatrix, false, drawData.modelMatrix);
    gl.uniformMatrix4fv(uniforms.uViewMatrix, false, this.camera.getViewMatrix());
    gl.uniformMatrix4fv(uniforms.uProjectionMatrix, false, this.camera.getProjectionMatrix());

    // Set color
    gl.uniform3fv(uniforms.uColor, drawData.color);

    // Bind position buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, drawData.geometry.position);
    const positionLocation = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 0, 0);

    // Draw
    if (drawData.geometry.index && drawData.geometry.indexCount) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, drawData.geometry.index);
      gl.drawElements(drawData.geometry.mode, drawData.geometry.indexCount, gl.UNSIGNED_SHORT, 0);
    } else {
      gl.drawArrays(drawData.geometry.mode, 0, drawData.geometry.vertexCount);
    }
  }

  /**
   * Get the WebGL context
   */
  getContext(): WebGLRenderingContext {
    return this.gl;
  }

  /**
   * Get the camera
   */
  getCamera(): Camera {
    return this.camera;
  }
}
