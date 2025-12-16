/**
 * Length measurement markers
 */

import { mat4Identity, mat4Translate, mat4Scale } from '../math/matrix';
import { WebGLRenderer, DrawData } from '../webgl/renderer';
import { createBoxGeometry } from '../webgl/geometry';

export interface Marker {
  setPosition(x: number, y: number, z: number): void;
  setVisible(visible: boolean): void;
  getDrawData(): DrawData | null;
}

export function createMarker(renderer: WebGLRenderer, color: [number, number, number]): Marker {
  const gl = renderer.getContext();

  // Small cube for marker
  const geometry = createBoxGeometry(gl);
  const modelMatrix = mat4Identity();

  let visible = false;
  let posX = 0, posY = 0, posZ = 0;

  function setPosition(x: number, y: number, z: number): void {
    posX = x;
    posY = y;
    posZ = z;

    mat4Identity(modelMatrix);
    mat4Translate(modelMatrix, modelMatrix, [posX, posY, posZ]);
    mat4Scale(modelMatrix, modelMatrix, [0.3, 0.3, 0.3]);
  }

  function setVisible(v: boolean): void {
    visible = v;
  }

  function getDrawData(): DrawData | null {
    if (!visible) return null;

    return {
      geometry,
      modelMatrix,
      color
    };
  }

  return {
    setPosition,
    setVisible,
    getDrawData
  };
}
