/**
 * Train/spaceship scene object
 */

import { mat4Identity, mat4Translate, mat4Scale, mat4RotateX } from '../math/matrix';
import { WebGLRenderer, DrawData } from '../webgl/renderer';
import { createBoxGeometry, createRocketGeometry, createRocketWindowGeometry, createDiscGeometry } from '../webgl/geometry';
import { SimulationState } from '../state/simulation';
import { contractedLength } from '../physics/lorentz';
import { createClock, Clock } from './clock';

export interface Train {
  update(state: SimulationState): void;
  getDrawData(state: SimulationState): DrawData[];
}

export function createTrain(renderer: WebGLRenderer, properLength: number): Train {
  const gl = renderer.getContext();

  // Create rocket body geometry
  const bodyGeometry = createRocketGeometry(gl);
  const windowGeometry = createRocketWindowGeometry(gl);

  // Model matrices
  const bodyMatrix = mat4Identity();
  const windowMatrix = mat4Identity();

  // Create matrices for front and back markers
  const frontMarkerMatrix = mat4Identity();
  const backMarkerMatrix = mat4Identity();
  const frontMarkerGeometry = createBoxGeometry(gl);
  const backMarkerGeometry = createBoxGeometry(gl);

  // Create clock on train (red face, white hand)
  const trainClock: Clock = createClock(renderer, 0.6, [1.0, 0.3, 0.3], [1.0, 1.0, 1.0]);

  // Measurement marker geometries (discs at front and back)
  const measureMarkerGeometry = createDiscGeometry(gl, 0.5, 16);
  const frontMeasureMatrix = mat4Identity();
  const backMeasureMatrix = mat4Identity();

  function update(state: SimulationState): void {
    const backX = state.trainBackPosition;
    const observedLength = state.frame === 'ground'
      ? contractedLength(properLength, state.velocity)
      : properLength;

    const centerX = backX + observedLength / 2;
    const frontX = backX + observedLength;

    // Update body matrix (rocket shape)
    mat4Identity(bodyMatrix);
    mat4Translate(bodyMatrix, bodyMatrix, [centerX, 0.75, 0]);
    mat4Scale(bodyMatrix, bodyMatrix, [observedLength, 1.5, 2]);

    // Update window matrix (same transform as body)
    mat4Identity(windowMatrix);
    mat4Translate(windowMatrix, windowMatrix, [centerX, 0.75, 0]);
    mat4Scale(windowMatrix, windowMatrix, [observedLength, 1.5, 2]);

    // Update front/back markers (small boxes at endpoints)
    mat4Identity(frontMarkerMatrix);
    mat4Translate(frontMarkerMatrix, frontMarkerMatrix, [frontX, 1.6, 0]);
    mat4Scale(frontMarkerMatrix, frontMarkerMatrix, [0.15, 0.3, 2.2]);

    mat4Identity(backMarkerMatrix);
    mat4Translate(backMarkerMatrix, backMarkerMatrix, [backX, 1.6, 0]);
    mat4Scale(backMarkerMatrix, backMarkerMatrix, [0.15, 0.3, 2.2]);

    // Update clock position (on top of train) and time
    // Clock shows proper time (train's reference frame time)
    trainClock.setPosition(centerX, 2.0, 1.2);
    trainClock.setTime(state.trainClockTime);

    // Update measurement marker matrices (vertical discs at endpoints)
    mat4Identity(frontMeasureMatrix);
    mat4Translate(frontMeasureMatrix, frontMeasureMatrix, [frontX, 0.75, 0]);
    mat4RotateX(frontMeasureMatrix, frontMeasureMatrix, Math.PI / 2); // Face forward

    mat4Identity(backMeasureMatrix);
    mat4Translate(backMeasureMatrix, backMeasureMatrix, [backX, 0.75, 0]);
    mat4RotateX(backMeasureMatrix, backMeasureMatrix, Math.PI / 2); // Face forward
  }

  function getDrawData(state: SimulationState): DrawData[] {
    const data: DrawData[] = [
      {
        geometry: bodyGeometry,
        modelMatrix: bodyMatrix,
        color: [1.0, 0.42, 0.42] // #ff6b6b - warm red (rocket body)
      },
      {
        geometry: windowGeometry,
        modelMatrix: windowMatrix,
        color: [0.6, 0.85, 1.0] // Light blue window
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
      },
      // Add train clock draw data
      ...trainClock.getDrawData()
    ];

    // Add measurement markers when in measure mode
    if (state.measureMode) {
      data.push(
        {
          geometry: measureMarkerGeometry,
          modelMatrix: frontMeasureMatrix,
          color: [1.0, 1.0, 0.0] // Bright yellow
        },
        {
          geometry: measureMarkerGeometry,
          modelMatrix: backMeasureMatrix,
          color: [1.0, 1.0, 0.0] // Bright yellow
        }
      );
    }

    return data;
  }

  return {
    update,
    getDrawData
  };
}
