/**
 * Geometry buffer creation for primitives
 */

export interface GeometryBuffers {
  position: WebGLBuffer;
  color?: WebGLBuffer;
  index?: WebGLBuffer;
  vertexCount: number;
  indexCount?: number;
  mode: number; // gl.TRIANGLES, gl.LINES, etc.
}

/**
 * Create a unit box centered at origin
 * Returns positions and indices for a box of size 1x1x1
 */
export function createBoxGeometry(gl: WebGLRenderingContext): GeometryBuffers {
  // Box vertices (8 corners)
  // Front face
  const positions = new Float32Array([
    // Front face
    -0.5, -0.5,  0.5,
     0.5, -0.5,  0.5,
     0.5,  0.5,  0.5,
    -0.5,  0.5,  0.5,
    // Back face
    -0.5, -0.5, -0.5,
    -0.5,  0.5, -0.5,
     0.5,  0.5, -0.5,
     0.5, -0.5, -0.5,
    // Top face
    -0.5,  0.5, -0.5,
    -0.5,  0.5,  0.5,
     0.5,  0.5,  0.5,
     0.5,  0.5, -0.5,
    // Bottom face
    -0.5, -0.5, -0.5,
     0.5, -0.5, -0.5,
     0.5, -0.5,  0.5,
    -0.5, -0.5,  0.5,
    // Right face
     0.5, -0.5, -0.5,
     0.5,  0.5, -0.5,
     0.5,  0.5,  0.5,
     0.5, -0.5,  0.5,
    // Left face
    -0.5, -0.5, -0.5,
    -0.5, -0.5,  0.5,
    -0.5,  0.5,  0.5,
    -0.5,  0.5, -0.5,
  ]);

  // Indices for 12 triangles (2 per face, 6 faces)
  const indices = new Uint16Array([
    0, 1, 2,  0, 2, 3,    // Front
    4, 5, 6,  4, 6, 7,    // Back
    8, 9, 10, 8, 10, 11,  // Top
    12, 13, 14, 12, 14, 15, // Bottom
    16, 17, 18, 16, 18, 19, // Right
    20, 21, 22, 20, 22, 23  // Left
  ]);

  const positionBuffer = gl.createBuffer();
  if (!positionBuffer) throw new Error('Failed to create position buffer');
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

  const indexBuffer = gl.createBuffer();
  if (!indexBuffer) throw new Error('Failed to create index buffer');
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  return {
    position: positionBuffer,
    index: indexBuffer,
    vertexCount: 24,
    indexCount: 36,
    mode: gl.TRIANGLES
  };
}

/**
 * Create a grid on the XZ plane
 */
export function createGridGeometry(
  gl: WebGLRenderingContext,
  size: number,
  divisions: number
): GeometryBuffers {
  const positions: number[] = [];
  const step = size / divisions;
  const halfSize = size / 2;

  // Lines parallel to X axis
  for (let i = 0; i <= divisions; i++) {
    const z = -halfSize + i * step;
    positions.push(-halfSize, 0, z);
    positions.push(halfSize, 0, z);
  }

  // Lines parallel to Z axis
  for (let i = 0; i <= divisions; i++) {
    const x = -halfSize + i * step;
    positions.push(x, 0, -halfSize);
    positions.push(x, 0, halfSize);
  }

  const positionBuffer = gl.createBuffer();
  if (!positionBuffer) throw new Error('Failed to create position buffer');
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

  return {
    position: positionBuffer,
    vertexCount: positions.length / 3,
    mode: gl.LINES
  };
}

/**
 * Create line geometry from an array of points
 */
export function createLineGeometry(
  gl: WebGLRenderingContext,
  points: number[][]
): GeometryBuffers {
  const positions: number[] = [];
  for (const point of points) {
    positions.push(point[0], point[1], point[2]);
  }

  const positionBuffer = gl.createBuffer();
  if (!positionBuffer) throw new Error('Failed to create position buffer');
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

  return {
    position: positionBuffer,
    vertexCount: positions.length / 3,
    mode: gl.LINE_STRIP
  };
}

/**
 * Create tick marks along X axis
 */
export function createTickMarksGeometry(
  gl: WebGLRenderingContext,
  length: number,
  spacing: number,
  tickHeight: number
): GeometryBuffers {
  const positions: number[] = [];
  const numTicks = Math.floor(length / spacing) + 1;
  const startX = -length / 2;

  for (let i = 0; i < numTicks; i++) {
    const x = startX + i * spacing;
    // Vertical tick line
    positions.push(x, -tickHeight / 2, 0);
    positions.push(x, tickHeight / 2, 0);
  }

  const positionBuffer = gl.createBuffer();
  if (!positionBuffer) throw new Error('Failed to create position buffer');
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

  return {
    position: positionBuffer,
    vertexCount: positions.length / 3,
    mode: gl.LINES
  };
}
