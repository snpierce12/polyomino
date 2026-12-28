import { Board, Piece } from './types';
import { Boards } from './data/Boards.ts';

type MockData = {
  mockSolutionBoard: Board;
  mockPieces: Piece[];
};

export const MockData = (key: number): MockData => {
  const idx = key % 50;

  return {
    mockSolutionBoard: Boards[idx][0],
    mockPieces: Boards[idx][1],
  };
};
