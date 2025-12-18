/**
 * Platform scene object with ground and markers
 */

import { Mat4, mat4Identity, mat4Translate, mat4Scale } from '../math/matrix';
import { WebGLRenderer, DrawData } from '../webgl/renderer';
import { createBoxGeometry, createGridGeometry } from '../webgl/geometry';
import { SimulationState } from '../state/simulation';
import { contractedLength } from '../physics/lorentz';
import { createClock, Clock } from './clock';

export interface Platform {
  update(state: SimulationState): void;
  getDrawData(state: SimulationState): DrawData[];
}

// Positions for platform observers/markers
const MARKER_POSITIONS = [-10, -5, 0, 5, 10, 15];

export function createPlatform(renderer: WebGLRenderer): Platform {
  const gl = renderer.getContext();

  // Create platform ground geometry (flat box)
  const groundGeometry = createBoxGeometry(gl);

  // Create grid for visual reference
  const gridGeometry = createGridGeometry(gl, 40, 20);

  // Create position marker geometries (vertical posts)
  const markerGeometries = MARKER_POSITIONS.map(() => createBoxGeometry(gl));
  const markerMatrices: Mat4[] = MARKER_POSITIONS.map(() => mat4Identity());

  // Model matrices
  const groundMatrix = mat4Identity();
  const gridMatrix = mat4Identity();

  // Create clock on platform (cyan face, white hand)
  const platformClock: Clock = createClock(renderer, 0.6, [0.3, 0.8, 0.76], [1.0, 1.0, 1.0]);

  function update(state: SimulationState): void {
    // In train frame, platform appears contracted
    const scale = state.frame === 'train'
      ? contractedLength(1, state.velocity)
      : 1;

    // Update ground matrix with contraction
    mat4Identity(groundMatrix);
    mat4Translate(groundMatrix, groundMatrix, [0, -0.1, 0]);
    mat4Scale(groundMatrix, groundMatrix, [40 * scale, 0.2, 8]);

    // Update grid matrix
    mat4Identity(gridMatrix);
    mat4Translate(gridMatrix, gridMatrix, [0, 0.01, 0]);
    mat4Scale(gridMatrix, gridMatrix, [scale, 1, 1]);

    // Update marker positions
    MARKER_POSITIONS.forEach((pos, i) => {
      mat4Identity(markerMatrices[i]);
      mat4Translate(markerMatrices[i], markerMatrices[i], [pos * scale, 0.5, 3.5]);
      mat4Scale(markerMatrices[i], markerMatrices[i], [0.2, 1, 0.2]);
    });

    // Update clock position (at origin marker) and time
    // Platform clock shows ground frame coordinate time
    platformClock.setPosition(0 * scale, 1.5, 3.5);
    platformClock.setTime(state.groundClockTime);
  }

  function getDrawData(state: SimulationState): DrawData[] {
    const data: DrawData[] = [
      {
        geometry: groundGeometry,
        modelMatrix: groundMatrix,
        color: [0.15, 0.25, 0.35] // darker blue-gray ground
      },
      {
        geometry: gridGeometry,
        modelMatrix: gridMatrix,
        color: [0.3, 0.5, 0.5] // grid lines color
      }
    ];

    // Add position markers (glow yellow in measure mode)
    const markerColor: [number, number, number] = state.measureMode
      ? [1.0, 1.0, 0.3] // Bright yellow when measuring
      : [0.3, 0.8, 0.76]; // #4ecdc4 - cyan markers

    markerMatrices.forEach((matrix, i) => {
      data.push({
        geometry: markerGeometries[i],
        modelMatrix: matrix,
        color: markerColor
      });
    });

    // Add platform clock draw data
    data.push(...platformClock.getDrawData());

    return data;
  }

  return {
    update,
    getDrawData
  };
}
