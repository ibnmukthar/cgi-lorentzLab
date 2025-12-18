/**
 * Animated clock for time dilation visualization
 */

import { mat4Identity, mat4Translate, mat4RotateX, mat4RotateZ } from '../math/matrix';
import { WebGLRenderer, DrawData } from '../webgl/renderer';
import { createDiscGeometry, createCircleGeometry, createClockHandGeometry } from '../webgl/geometry';

export interface Clock {
  setPosition(x: number, y: number, z: number): void;
  setTime(time: number): void;
  getDrawData(): DrawData[];
}

export function createClock(
  renderer: WebGLRenderer,
  radius: number,
  faceColor: [number, number, number],
  handColor: [number, number, number]
): Clock {
  const gl = renderer.getContext();

  // Create geometries
  const faceGeometry = createDiscGeometry(gl, radius, 24);
  const outlineGeometry = createCircleGeometry(gl, radius, 24);
  const handGeometry = createClockHandGeometry(gl, radius * 0.8);

  // Matrices
  const faceMatrix = mat4Identity();
  const outlineMatrix = mat4Identity();
  const handMatrix = mat4Identity();

  // State
  let posX = 0, posY = 0, posZ = 0;
  let currentTime = 0;

  function setPosition(x: number, y: number, z: number): void {
    posX = x;
    posY = y;
    posZ = z;
    updateMatrices();
  }

  function setTime(time: number): void {
    currentTime = time;
    updateMatrices();
  }

  function updateMatrices(): void {
    // Clock face (rotate to face camera - tilted up slightly)
    mat4Identity(faceMatrix);
    mat4Translate(faceMatrix, faceMatrix, [posX, posY, posZ]);
    mat4RotateX(faceMatrix, faceMatrix, -Math.PI / 6); // Tilt back slightly

    // Outline same as face
    mat4Identity(outlineMatrix);
    mat4Translate(outlineMatrix, outlineMatrix, [posX, posY, posZ]);
    mat4RotateX(outlineMatrix, outlineMatrix, -Math.PI / 6);

    // Hand rotates based on time (one full rotation per 10 time units)
    const angle = -(currentTime % 10) / 10 * Math.PI * 2;
    mat4Identity(handMatrix);
    mat4Translate(handMatrix, handMatrix, [posX, posY, posZ]);
    mat4RotateX(handMatrix, handMatrix, -Math.PI / 6);
    mat4RotateZ(handMatrix, handMatrix, angle);
  }

  function getDrawData(): DrawData[] {
    return [
      {
        geometry: faceGeometry,
        modelMatrix: faceMatrix,
        color: [faceColor[0] * 0.3, faceColor[1] * 0.3, faceColor[2] * 0.3] // Darker face
      },
      {
        geometry: outlineGeometry,
        modelMatrix: outlineMatrix,
        color: faceColor
      },
      {
        geometry: handGeometry,
        modelMatrix: handMatrix,
        color: handColor
      }
    ];
  }

  // Initialize position
  updateMatrices();

  return {
    setPosition,
    setTime,
    getDrawData
  };
}
