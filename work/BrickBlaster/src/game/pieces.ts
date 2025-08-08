export type Shape = number[][]; // 1 = filled, 0 = empty

// A small curated set of shapes similar to popular 10x10 block puzzles
export const SHAPES: Shape[] = [
  // Single
  [[1]],
  // 2 line
  [[1, 1]],
  [[1], [1]],
  // 3 line
  [[1, 1, 1]],
  [[1], [1], [1]],
  // 4 line
  [[1, 1, 1, 1]],
  [[1], [1], [1], [1]],
  // 5 line
  [[1, 1, 1, 1, 1]],
  [[1], [1], [1], [1], [1]],
  // square
  [[1, 1], [1, 1]],
  // L shapes
  [[1, 0], [1, 0], [1, 1]],
  [[0, 1], [0, 1], [1, 1]],
  [[1, 1, 1], [1, 0, 0]],
  [[1, 1, 1], [0, 0, 1]],
  // T
  [[1, 1, 1], [0, 1, 0]],
  // Z
  [[1, 1, 0], [0, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
  // 3x3 filled cross
  [[1,1,1],[1,0,1],[1,1,1]],
];

export function randomShape(): Shape {
  const idx = Math.floor(Math.random() * SHAPES.length);
  return SHAPES[idx];
}


