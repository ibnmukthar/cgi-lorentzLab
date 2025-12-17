/**
 * Train/spaceship scene object
 */

import { mat4Identity, mat4Translate, mat4Scale } from '../math/matrix';
import { WebGLRenderer, DrawData } from '../webgl/renderer';
import { createBoxGeometry } from '../webgl/geometry';
import { SimulationState } from '../state/simulation';
import { contractedLength } from '../physics/lorentz';

export interface Train {
  update(state: SimulationState): void;
  getDrawData(): DrawData[];
}

export function createTrain(renderer: WebGLRenderer, properLength: number): Train {
  const gl = renderer.getContext();

  // Create train body geometry
  const bodyGeometry = createBoxGeometry(gl);

  // Model matrix
  const bodyMatrix = mat4Identity();

  // Create matrices for front and back markers
  const frontMarkerMatrix = mat4Identity();
  const backMarkerMatrix = mat4Identity();
  const frontMarkerGeometry = createBoxGeometry(gl);
  const backMarkerGeometry = createBoxGeometry(gl);

  function update(state: SimulationState): void {
    const backX = state.trainBackPosition;
    const observedLength = state.frame === 'ground'
      ? contractedLength(properLength, state.velocity)
      : properLength;

    const centerX = backX + observedLength / 2;
    const frontX = backX + observedLength;

    // Update body matrix
    mat4Identity(bodyMatrix);
    mat4Translate(bodyMatrix, bodyMatrix, [centerX, 0.75, 0]);
    mat4Scale(bodyMatrix, bodyMatrix, [observedLength, 1.5, 2]);

    // Update front/back markers (small boxes at endpoints)
    mat4Identity(frontMarkerMatrix);
    mat4Translate(frontMarkerMatrix, frontMarkerMatrix, [frontX, 1.6, 0]);
    mat4Scale(frontMarkerMatrix, frontMarkerMatrix, [0.15, 0.3, 2.2]);

    mat4Identity(backMarkerMatrix);
    mat4Translate(backMarkerMatrix, backMarkerMatrix, [backX, 1.6, 0]);
    mat4Scale(backMarkerMatrix, backMarkerMatrix, [0.15, 0.3, 2.2]);
  }

  function getDrawData(): DrawData[] {
    return [
      {
        geometry: bodyGeometry,
        modelMatrix: bodyMatrix,
        color: [1.0, 0.42, 0.42] // #ff6b6b - warm red
      },
      {
        geometry: frontMarkerGeometry,
        modelMatrix: frontMarkerMatrix,
        color: [1.0, 0.85, 0.2] // yellow marker
      },
      {
        geometry: backMarkerGeometry,
        modelMatrix: backMarkerMatrix,
        color: [1.0, 0.85, 0.2] // yellow marker
      }
    ];
  }

  return {
    update,
    getDrawData
  };
}
