import { CellOffset, Piece, Pos, Rotation } from './types';

export const cellKey = (row: number, col: number): string => `${row},${col}`;

// Rotates offsets 90deg clockwise per step, then renormalizes so the
// bounding box's top-left corner is back at (0,0).
export function rotateCells(cells: CellOffset[], rotation: Rotation): CellOffset[] {
  let rotated = cells;
  const steps = rotation / 90;
  for (let i = 0; i < steps; i++) {
    rotated = rotated.map(({ dr, dc, letter }) => ({ dr: dc, dc: -dr, letter }));
  }

  const minDr = Math.min(...rotated.map(c => c.dr));
  const minDc = Math.min(...rotated.map(c => c.dc));
  return rotated.map(({ dr, dc, letter }) => ({ dr: dr - minDr, dc: dc - minDc, letter }));
}

export interface AbsoluteCell {
  row: number;
  col: number;
  letter: string;
}

export function getAbsoluteCells(piece: Piece, rotation: Rotation, anchor: Pos): AbsoluteCell[] {
  const [anchorRow, anchorCol] = anchor;
  return rotateCells(piece.cells, rotation).map(({ dr, dc, letter }) => ({
    row: anchorRow + dr,
    col: anchorCol + dc,
    letter,
  }));
}

export function boundingSize(cells: CellOffset[]): { rows: number; cols: number } {
  return {
    rows: Math.max(...cells.map(c => c.dr)) + 1,
    cols: Math.max(...cells.map(c => c.dc)) + 1,
  };
}
