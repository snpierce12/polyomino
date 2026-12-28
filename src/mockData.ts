import { Board, Piece } from './types';
import { Boards } from './data/Boards.ts';
import { hasAllClues } from './clues';

type MockData = {
  mockSolutionBoard: Board;
  mockPieces: Piece[];
};

// While clues are being written, only play puzzles that have all eight.
const PLAYABLE = Boards.map((_, idx) => idx).filter(idx => hasAllClues(Boards[idx][0]));

// A random puzzle's index, never the same one twice in a row.
export const randomPuzzle = (previous: number): number => {
  const others = PLAYABLE.filter(idx => idx !== previous);
  return others[Math.floor(Math.random() * others.length)];
};

export const MockData = (idx: number): MockData => {
  return {
    mockSolutionBoard: Boards[idx][0],
    mockPieces: Boards[idx][1],
  };
};
