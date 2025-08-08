import type { Shape } from './pieces';

export type Cell = 0 | 1; // 0 empty, 1 filled

export interface BoardState {
  width: number;
  height: number;
  cells: Cell[]; // row-major
  score: number;
  bestScore: number;
  moves: number;
}

export function createBoard(width = 10, height = 10): BoardState {
  return {
    width,
    height,
    cells: new Array(width * height).fill(0),
    score: 0,
    bestScore: 0,
    moves: 0,
  };
}

export function indexFor(x: number, y: number, width: number) {
  return y * width + x;
}

export function canPlace(board: BoardState, shape: Shape, x: number, y: number): boolean {
  for (let sy = 0; sy < shape.length; sy++) {
    for (let sx = 0; sx < shape[sy].length; sx++) {
      if (shape[sy][sx] === 0) continue;
      const bx = x + sx;
      const by = y + sy;
      if (bx < 0 || by < 0 || bx >= board.width || by >= board.height) return false;
      if (board.cells[indexFor(bx, by, board.width)] === 1) return false;
    }
  }
  return true;
}

export function place(board: BoardState, shape: Shape, x: number, y: number): BoardState {
  const next: BoardState = { ...board, cells: [...board.cells], score: board.score, moves: board.moves + 1 };
  let placedCells = 0;
  for (let sy = 0; sy < shape.length; sy++) {
    for (let sx = 0; sx < shape[sy].length; sx++) {
      if (shape[sy][sx] === 0) continue;
      const bx = x + sx;
      const by = y + sy;
      const idx = indexFor(bx, by, next.width);
      next.cells[idx] = 1;
      placedCells++;
    }
  }
  const cleared = clearLines(next);
  const scoreGain = placedCells + cleared * 10 + (cleared >= 2 ? (cleared - 1) * 5 : 0);
  next.score += scoreGain;
  next.bestScore = Math.max(next.bestScore, next.score);
  return next;
}

export function clearLines(board: BoardState): number {
  const fullRows: number[] = [];
  const fullCols: number[] = [];

  // rows
  for (let y = 0; y < board.height; y++) {
    let full = true;
    for (let x = 0; x < board.width; x++) {
      if (board.cells[indexFor(x, y, board.width)] === 0) {
        full = false;
        break;
      }
    }
    if (full) fullRows.push(y);
  }

  // cols
  for (let x = 0; x < board.width; x++) {
    let full = true;
    for (let y = 0; y < board.height; y++) {
      if (board.cells[indexFor(x, y, board.width)] === 0) {
        full = false;
        break;
      }
    }
    if (full) fullCols.push(x);
  }

  // clear
  for (const y of fullRows) {
    for (let x = 0; x < board.width; x++) {
      board.cells[indexFor(x, y, board.width)] = 0;
    }
  }

  for (const x of fullCols) {
    for (let y = 0; y < board.height; y++) {
      board.cells[indexFor(x, y, board.width)] = 0;
    }
  }

  return fullRows.length + fullCols.length;
}

export function hasAnyMove(board: BoardState, shapes: Shape[]): boolean {
  for (const shape of shapes) {
    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        if (canPlace(board, shape, x, y)) return true;
      }
    }
  }
  return false;
}


