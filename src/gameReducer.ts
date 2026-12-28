import { Board, Piece, Pos, Rotation } from './types';
import { MockData } from './mockData';
import { boundingSize, getAbsoluteCells, cellKey, rotateCells } from './pieceGeometry';
import { GRID_SIZE } from './constants';

export type GameStatus = 'idle' | 'playing' | 'finished';

// Loose tiles rest off the board. `at` is the tile's centre in cells from the
// board's top centre, or null until the player first moves it.
export type Location =
  | { kind: 'loose'; at: { x: number; y: number } | null }
  | { kind: 'board'; pos: Pos };

export interface PieceState {
  piece: Piece;
  turns: number; // quarter turns so far; only ever counts up
  rotation: Rotation; // `turns` as an angle
  location: Location;
}

export interface GameState {
  status: GameStatus;
  gameKey: number;
  solutionBoard: Board;
  pieces: PieceState[];
  occupiedCells: Board;
  buzzing: boolean;
}

export type GameAction =
  | { type: 'NEW_PUZZLE'; gameKey: number }
  | { type: 'MOVE_PIECE'; pieceId: string; location: Location }
  | { type: 'ROTATE_PIECE'; pieceId: string; pos?: Pos } // pos: where a board tile lands after turning
  | { type: 'WIN' }
  | { type: 'BUZZ_START' }
  | { type: 'BUZZ_END' };

export const rotationOf = (turns: number): Rotation => ((turns % 4) * 90) as Rotation;

function computeOccupiedCells(pieces: PieceState[]): Board {
  const map: Board = new Map();
  pieces.forEach(({ piece, rotation, location }) => {
    if (location.kind !== 'board') return;
    getAbsoluteCells(piece, rotation, location.pos).forEach(({ row, col, letter }) => {
      map.set(cellKey(row, col), letter);
    });
  });
  return map;
}

export function isSolved(occupiedCells: Board, solutionBoard: Board): boolean {
  return (
    occupiedCells.size === solutionBoard.size &&
    [...solutionBoard.entries()].every(([key, letter]) => occupiedCells.get(key) === letter)
  );
}

// Checks whether `pieceId` can legally sit at `location` with `rotation`,
// i.e. every cell it would occupy is on the board and not held by another
// piece. Callers (the drag hook, the rotate gesture) must check this before
// dispatching MOVE_PIECE/ROTATE_PIECE — the reducer trusts the action.
export function canPlace(
  state: GameState,
  pieceId: string,
  rotation: Rotation,
  location: Location
): boolean {
  if (location.kind === 'loose') return true;

  const pieceState = state.pieces.find(p => p.piece.id === pieceId);
  if (!pieceState) return false;

  const cells = getAbsoluteCells(pieceState.piece, rotation, location.pos);
  const occupiedByOthers = computeOccupiedCells(state.pieces.filter(p => p.piece.id !== pieceId));

  return cells.every(
    ({ row, col }) =>
      row >= 0 &&
      row < GRID_SIZE &&
      col >= 0 &&
      col < GRID_SIZE &&
      !occupiedByOthers.has(cellKey(row, col))
  );
}

// The legal board position whose centre is closest to `center` (in cells),
// or null if there is none within `reach`.
export function nearestPlacement(
  state: GameState,
  pieceId: string,
  rotation: Rotation,
  center: { row: number; col: number },
  reach: number
): Pos | null {
  const pieceState = state.pieces.find(p => p.piece.id === pieceId);
  if (!pieceState) return null;
  const { rows, cols } = boundingSize(rotateCells(pieceState.piece.cells, rotation));

  let best: Pos | null = null;
  let bestDistance = reach;
  for (let row = 0; row <= GRID_SIZE - rows; row++) {
    for (let col = 0; col <= GRID_SIZE - cols; col++) {
      const distance = Math.hypot(row + rows / 2 - center.row, col + cols / 2 - center.col);
      if (distance < bestDistance && canPlace(state, pieceId, rotation, { kind: 'board', pos: [row, col] })) {
        best = [row, col];
        bestDistance = distance;
      }
    }
  }
  return best;
}

export const initialState: GameState = {
  status: 'idle',
  gameKey: 0,
  solutionBoard: new Map(),
  pieces: [],
  occupiedCells: new Map(),
  buzzing: false,
};

function newPuzzleState(gameKey: number): GameState {
  const mockData = MockData(gameKey);
  const pieces: PieceState[] = mockData.mockPieces.map(piece => ({
    piece,
    turns: 0,
    rotation: 0,
    location: { kind: 'loose', at: null },
  }));

  return {
    status: 'playing',
    gameKey: gameKey + 2,
    solutionBoard: mockData.mockSolutionBoard,
    pieces,
    occupiedCells: new Map(),
    buzzing: false,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'NEW_PUZZLE':
      return newPuzzleState(action.gameKey);
    case 'MOVE_PIECE': {
      const pieces = state.pieces.map(p =>
        p.piece.id === action.pieceId ? { ...p, location: action.location } : p
      );
      return { ...state, pieces, occupiedCells: computeOccupiedCells(pieces) };
    }
    case 'ROTATE_PIECE': {
      const pieces = state.pieces.map((p): PieceState => {
        if (p.piece.id !== action.pieceId) return p;
        const turns = p.turns + 1;
        const location: Location = action.pos ? { kind: 'board', pos: action.pos } : p.location;
        return { ...p, turns, rotation: rotationOf(turns), location };
      });
      return { ...state, pieces, occupiedCells: computeOccupiedCells(pieces) };
    }
    case 'WIN':
      return { ...state, status: 'finished' };
    case 'BUZZ_START':
      return { ...state, buzzing: true };
    case 'BUZZ_END':
      return { ...state, buzzing: false };
    default:
      return state;
  }
}
