/**
 * Platform scene object with ground and markers
 */

import { mat4Identity, mat4Translate, mat4Scale } from '../math/matrix';
import { WebGLRenderer, DrawData } from '../webgl/renderer';
import { createBoxGeometry } from '../webgl/geometry';
import { SimulationState } from '../state/simulation';
import { contractedLength } from '../physics/lorentz';

export interface Platform {
  update(state: SimulationState): void;
  getDrawData(): DrawData;
}

export function createPlatform(renderer: WebGLRenderer): Platform {
  const gl = renderer.getContext();

  // Create platform ground geometry (flat box)
  const groundGeometry = createBoxGeometry(gl);

  // Model matrix
  const groundMatrix = mat4Identity();

  // Set up ground matrix (static in ground frame)
  mat4Translate(groundMatrix, groundMatrix, [0, -0.1, 0]);
  mat4Scale(groundMatrix, groundMatrix, [40, 0.2, 8]);

  function update(state: SimulationState): void {
    // In train frame, platform appears contracted
    const scale = state.frame === 'train'
      ? contractedLength(1, state.velocity)
      : 1;

    // Update ground matrix with contraction
    mat4Identity(groundMatrix);
    mat4Translate(groundMatrix, groundMatrix, [0, -0.1, 0]);
    mat4Scale(groundMatrix, groundMatrix, [40 * scale, 0.2, 8]);
  }

  function getDrawData(): DrawData {
    return {
      geometry: groundGeometry,
      modelMatrix: groundMatrix,
      color: [0.3, 0.8, 0.76] // #4ecdc4 - cyan
    };
  }

  return {
    update,
    getDrawData
  };
}
