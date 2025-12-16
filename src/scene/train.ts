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
  getDrawData(): DrawData;
}

export function createTrain(renderer: WebGLRenderer, properLength: number): Train {
  const gl = renderer.getContext();

  // Create train body geometry
  const bodyGeometry = createBoxGeometry(gl);

  // Model matrix
  const bodyMatrix = mat4Identity();

  function update(state: SimulationState): void {
    // Position is center of train
    const backX = state.trainBackPosition;
    const observedLength = state.frame === 'ground'
      ? contractedLength(properLength, state.velocity)
      : properLength;

    const centerX = backX + observedLength / 2;

    // Update body matrix: translate then scale
    mat4Identity(bodyMatrix);
    mat4Translate(bodyMatrix, bodyMatrix, [centerX, 0.75, 0]);
    mat4Scale(bodyMatrix, bodyMatrix, [observedLength, 1.5, 2]);
  }

  // Return train body as primary draw data
  // We'll render tick marks separately in the main loop if needed
  function getDrawData(): DrawData {
    return {
      geometry: bodyGeometry,
      modelMatrix: bodyMatrix,
      color: [1.0, 0.42, 0.42] // #ff6b6b - warm red
    };
  }

  return {
    update,
    getDrawData
  };
}
