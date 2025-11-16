/**
 * Transform matrix calculations
 * Converts Layer transform properties to 2D transformation matrices
 */

import type { Transform, Vec2 } from '@video-editor/core';

/**
 * 2D transformation matrix (3x3 for 2D transforms)
 * [a, c, tx]
 * [b, d, ty]
 * [0, 0, 1 ]
 */
export interface Matrix {
  a: number;
  b: number;
  c: number;
  d: number;
  tx: number;
  ty: number;
}

/**
 * Identity matrix
 */
export const IDENTITY_MATRIX: Matrix = {
  a: 1,
  b: 0,
  c: 0,
  d: 1,
  tx: 0,
  ty: 0,
};

/**
 * Create a translation matrix
 */
export function createTranslationMatrix(x: number, y: number): Matrix {
  return {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    tx: x,
    ty: y,
  };
}

/**
 * Create a scale matrix
 */
export function createScaleMatrix(sx: number, sy: number): Matrix {
  return {
    a: sx,
    b: 0,
    c: 0,
    d: sy,
    tx: 0,
    ty: 0,
  };
}

/**
 * Create a rotation matrix
 * @param angleInDegrees Rotation angle in degrees
 */
export function createRotationMatrix(angleInDegrees: number): Matrix {
  const radians = (angleInDegrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  return {
    a: cos,
    b: sin,
    c: -sin,
    d: cos,
    tx: 0,
    ty: 0,
  };
}

/**
 * Create a skew matrix
 */
export function createSkewMatrix(skewX: number, skewY: number): Matrix {
  return {
    a: 1,
    b: Math.tan((skewY * Math.PI) / 180),
    c: Math.tan((skewX * Math.PI) / 180),
    d: 1,
    tx: 0,
    ty: 0,
  };
}

/**
 * Multiply two matrices
 */
export function multiplyMatrix(m1: Matrix, m2: Matrix): Matrix {
  return {
    a: m1.a * m2.a + m1.c * m2.b,
    b: m1.b * m2.a + m1.d * m2.b,
    c: m1.a * m2.c + m1.c * m2.d,
    d: m1.b * m2.c + m1.d * m2.d,
    tx: m1.a * m2.tx + m1.c * m2.ty + m1.tx,
    ty: m1.b * m2.tx + m1.d * m2.ty + m1.ty,
  };
}

/**
 * Transform a point by a matrix
 */
export function transformPoint(point: Vec2, matrix: Matrix): Vec2 {
  return {
    x: matrix.a * point.x + matrix.c * point.y + matrix.tx,
    y: matrix.b * point.x + matrix.d * point.y + matrix.ty,
  };
}

/**
 * Calculate the complete transformation matrix for a layer
 * Applies transformations in order: anchor -> scale -> skew -> rotation -> position
 * 
 * @param transform Layer transform properties
 * @param layerWidth Layer width (for anchor calculation)
 * @param layerHeight Layer height (for anchor calculation)
 */
export function calculateTransformMatrix(
  transform: Transform,
  layerWidth: number,
  layerHeight: number
): Matrix {
  // Calculate anchor offset (anchor is in normalized 0-1 coordinates)
  const anchorX = transform.anchor.x * layerWidth;
  const anchorY = transform.anchor.y * layerHeight;

  // Start with identity
  let matrix = IDENTITY_MATRIX;

  // 1. Translate to anchor point (move origin to anchor)
  matrix = multiplyMatrix(matrix, createTranslationMatrix(-anchorX, -anchorY));

  // 2. Apply scale
  matrix = multiplyMatrix(matrix, createScaleMatrix(transform.scale.x, transform.scale.y));

  // 3. Apply skew if present
  if (transform.skew) {
    matrix = multiplyMatrix(matrix, createSkewMatrix(transform.skew.x, transform.skew.y));
  }

  // 4. Apply rotation
  matrix = multiplyMatrix(matrix, createRotationMatrix(transform.rotation));

  // 5. Translate back from anchor
  matrix = multiplyMatrix(matrix, createTranslationMatrix(anchorX, anchorY));

  // 6. Apply final position
  matrix = multiplyMatrix(matrix, createTranslationMatrix(transform.position.x, transform.position.y));

  return matrix;
}

/**
 * Invert a matrix
 */
export function invertMatrix(m: Matrix): Matrix {
  const det = m.a * m.d - m.b * m.c;

  if (det === 0) {
    // Matrix is not invertible, return identity
    return IDENTITY_MATRIX;
  }

  const invDet = 1 / det;

  return {
    a: m.d * invDet,
    b: -m.b * invDet,
    c: -m.c * invDet,
    d: m.a * invDet,
    tx: (m.c * m.ty - m.d * m.tx) * invDet,
    ty: (m.b * m.tx - m.a * m.ty) * invDet,
  };
}
