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

/**
 * Create a circle outline on the XY plane (for clock face)
 */
export function createCircleGeometry(
  gl: WebGLRenderingContext,
  radius: number,
  segments: number = 32
): GeometryBuffers {
  const positions: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    positions.push(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      0
    );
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
 * Create a filled circle/disc on the XY plane
 */
export function createDiscGeometry(
  gl: WebGLRenderingContext,
  radius: number,
  segments: number = 32
): GeometryBuffers {
  const positions: number[] = [];
  const indices: number[] = [];

  // Center vertex
  positions.push(0, 0, 0);

  // Outer vertices
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    positions.push(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      0
    );
  }

  // Triangle fan indices
  for (let i = 1; i <= segments; i++) {
    indices.push(0, i, i + 1);
  }

  const positionBuffer = gl.createBuffer();
  if (!positionBuffer) throw new Error('Failed to create position buffer');
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

  const indexBuffer = gl.createBuffer();
  if (!indexBuffer) throw new Error('Failed to create index buffer');
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

  return {
    position: positionBuffer,
    index: indexBuffer,
    vertexCount: positions.length / 3,
    indexCount: indices.length,
    mode: gl.TRIANGLES
  };
}

/**
 * Create a clock hand (single line from center)
 */
export function createClockHandGeometry(
  gl: WebGLRenderingContext,
  length: number
): GeometryBuffers {
  const positions = new Float32Array([
    0, 0, 0.01,        // Start at center (slightly forward)
    0, length, 0.01    // End at top (will be rotated)
  ]);

  const positionBuffer = gl.createBuffer();
  if (!positionBuffer) throw new Error('Failed to create position buffer');
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

  return {
    position: positionBuffer,
    vertexCount: 2,
    mode: gl.LINES
  };
}

/**
 * Create a rocket/spaceship shape (unit length, centered)
 * Consists of a main body with a triangular nose cone
 */
export function createRocketGeometry(gl: WebGLRenderingContext): GeometryBuffers {
  // Rocket body: elongated box with nose cone
  // Total length is 1 unit (will be scaled), centered at origin

  const bodyLength = 0.7; // Main body takes 70%, nose cone takes 30%
  const bodyHalfWidth = 0.4;
  const bodyHalfHeight = 0.4;

  const bodyStart = -0.5;
  const bodyEnd = bodyStart + bodyLength;
  const noseEnd = 0.5;

  const positions = new Float32Array([
    // Main body - Front face
    bodyStart, -bodyHalfHeight, bodyHalfWidth,
    bodyEnd, -bodyHalfHeight, bodyHalfWidth,
    bodyEnd, bodyHalfHeight, bodyHalfWidth,
    bodyStart, bodyHalfHeight, bodyHalfWidth,

    // Main body - Back face
    bodyStart, -bodyHalfHeight, -bodyHalfWidth,
    bodyStart, bodyHalfHeight, -bodyHalfWidth,
    bodyEnd, bodyHalfHeight, -bodyHalfWidth,
    bodyEnd, -bodyHalfHeight, -bodyHalfWidth,

    // Main body - Top face
    bodyStart, bodyHalfHeight, -bodyHalfWidth,
    bodyStart, bodyHalfHeight, bodyHalfWidth,
    bodyEnd, bodyHalfHeight, bodyHalfWidth,
    bodyEnd, bodyHalfHeight, -bodyHalfWidth,

    // Main body - Bottom face
    bodyStart, -bodyHalfHeight, -bodyHalfWidth,
    bodyEnd, -bodyHalfHeight, -bodyHalfWidth,
    bodyEnd, -bodyHalfHeight, bodyHalfWidth,
    bodyStart, -bodyHalfHeight, bodyHalfWidth,

    // Main body - Left face (back of rocket)
    bodyStart, -bodyHalfHeight, -bodyHalfWidth,
    bodyStart, -bodyHalfHeight, bodyHalfWidth,
    bodyStart, bodyHalfHeight, bodyHalfWidth,
    bodyStart, bodyHalfHeight, -bodyHalfWidth,

    // Nose cone - Right side (point)
    bodyEnd, bodyHalfHeight, bodyHalfWidth,   // top front
    noseEnd, 0, 0,                             // nose tip
    bodyEnd, -bodyHalfHeight, bodyHalfWidth,  // bottom front

    // Nose cone - Left side (point)
    bodyEnd, -bodyHalfHeight, -bodyHalfWidth, // bottom back
    noseEnd, 0, 0,                             // nose tip
    bodyEnd, bodyHalfHeight, -bodyHalfWidth,  // top back

    // Nose cone - Top side (point)
    bodyEnd, bodyHalfHeight, -bodyHalfWidth,  // top back
    noseEnd, 0, 0,                             // nose tip
    bodyEnd, bodyHalfHeight, bodyHalfWidth,   // top front

    // Nose cone - Bottom side (point)
    bodyEnd, -bodyHalfHeight, bodyHalfWidth,  // bottom front
    noseEnd, 0, 0,                             // nose tip
    bodyEnd, -bodyHalfHeight, -bodyHalfWidth, // bottom back
  ]);

  const indices = new Uint16Array([
    // Body faces (6 faces x 2 triangles x 3 vertices = 36 indices for first 5 faces)
    0, 1, 2, 0, 2, 3,       // Front
    4, 5, 6, 4, 6, 7,       // Back
    8, 9, 10, 8, 10, 11,    // Top
    12, 13, 14, 12, 14, 15, // Bottom
    16, 17, 18, 16, 18, 19, // Left (back of rocket)

    // Nose cone triangles (4 triangles)
    20, 21, 22, // Right
    23, 24, 25, // Left
    26, 27, 28, // Top
    29, 30, 31  // Bottom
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
    vertexCount: 32,
    indexCount: 42,
    mode: gl.TRIANGLES
  };
}

/**
 * Create a window/viewport geometry for the rocket (small disc)
 */
export function createRocketWindowGeometry(gl: WebGLRenderingContext): GeometryBuffers {
  const segments = 12;
  const radius = 0.15;
  const positions: number[] = [];
  const indices: number[] = [];

  // Center vertex (slightly in front of body)
  positions.push(0.1, 0.1, 0.41);

  // Outer vertices
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    positions.push(
      0.1 + Math.cos(angle) * radius * 0.7,  // x offset for position on body
      0.1 + Math.sin(angle) * radius,
      0.41  // Slightly in front
    );
  }

  // Triangle fan indices
  for (let i = 1; i <= segments; i++) {
    indices.push(0, i, i + 1);
  }

  const positionBuffer = gl.createBuffer();
  if (!positionBuffer) throw new Error('Failed to create position buffer');
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

  const indexBuffer = gl.createBuffer();
  if (!indexBuffer) throw new Error('Failed to create index buffer');
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

  return {
    position: positionBuffer,
    index: indexBuffer,
    vertexCount: positions.length / 3,
    indexCount: indices.length,
    mode: gl.TRIANGLES
  };
}
