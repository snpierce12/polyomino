import { Board } from './types';
import { GRID_SIZE } from './constants';
import { cellKey } from './pieceGeometry';
import clueList from './data/clues.json';

// Clues are hand-editable in data/clues.json, one per word. A line is numbered
// 0-3 for the rows, top to bottom, then 4-7 for the columns, left to right.
const CLUES: Record<string, string> = clueList.clues;

export const LINE_COUNT = GRID_SIZE * 2;

export const lineName = (line: number): string =>
  line < GRID_SIZE ? `Row ${line + 1}` : `Column ${line - GRID_SIZE + 1}`;

export const isInLine = (line: number, row: number, col: number): boolean =>
  line < GRID_SIZE ? row === line : col === line - GRID_SIZE;

export function lineWord(solution: Board, line: number): string {
  return Array.from({ length: GRID_SIZE }, (_, i) =>
    solution.get(line < GRID_SIZE ? cellKey(line, i) : cellKey(i, line - GRID_SIZE)) ?? ''
  ).join('').toLowerCase();
}

export const clueFor = (solution: Board, line: number): string | undefined =>
  CLUES[lineWord(solution, line)];

export const hasAllClues = (solution: Board): boolean =>
  Array.from({ length: LINE_COUNT }, (_, line) => clueFor(solution, line)).every(Boolean);
