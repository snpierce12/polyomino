// frontend/src/types.ts

// Position on the board: (row, col)
export type Pos = [number, number];

// Board is a map of positions to characters
export type Board = Map<string, string>; // Using string keys like "x,y" for simplicity

export type Rotation = 0 | 90 | 180 | 270;

// A single cell of a piece, relative to the piece's own anchor (0,0 = top-left
// of its bounding box). The letter travels with its cell through rotation.
export interface CellOffset {
  dr: number;
  dc: number;
  letter: string;
}

export interface Piece {
  id: string;
  cells: CellOffset[];
}
