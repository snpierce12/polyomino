import * as fs from 'fs';
import * as path from 'path';

const __dirname = path.resolve();

// Legacy puzzle-authoring shapes from data.json. These are converted below
// into generic {dr, dc, letter} offset cells so the runtime game never needs
// to know about this format.
type Direction = 'Vertical' | 'Horizontal';
type Orientation = 'Standard' | 'EastSouth' | 'SouthEast' | 'EastNorth' | 'SouthWest';

type LegacyPiece =
  | { type: 'Dot' }
  | { type: 'Pair'; direction: Direction }
  | { type: 'Stack'; direction: Direction }
  | { type: 'Hook'; orientation: Orientation };

interface RawPiece {
  piece: LegacyPiece;
  position: [number, number];
}

interface RawData {
  pieces: RawPiece[];
  playBoard: Record<string, string>;
  solutionBoard: Record<string, string>;
}

function legacyAbsoluteCells(piece: LegacyPiece, [row, col]: [number, number]): [number, number][] {
  switch (piece.type) {
    case 'Dot':
      return [[row, col]];
    case 'Pair':
      return piece.direction === 'Horizontal'
        ? [[row, col], [row, col + 1]]
        : [[row, col], [row + 1, col]];
    case 'Stack':
      return piece.direction === 'Horizontal'
        ? [[row, col], [row, col + 1], [row, col + 2]]
        : [[row, col], [row + 1, col], [row + 2, col]];
    case 'Hook':
      switch (piece.orientation) {
        case 'Standard':
          return [[row, col], [row + 1, col], [row, col + 1]];
        case 'EastSouth':
          return [[row, col], [row, col + 1], [row + 1, col + 1]];
        case 'SouthEast':
          return [[row, col], [row + 1, col], [row + 1, col + 1]];
        case 'SouthWest':
          return [[row, col], [row + 1, col], [row + 1, col - 1]];
        case 'EastNorth':
          return [[row, col], [row, col + 1], [row - 1, col + 1]];
      }
  }
}

const inputPath = path.resolve(__dirname, './scripts/data.json');
const outputPath = path.resolve(__dirname, './src/data/Boards.ts');

const raw = fs.readFileSync(inputPath, 'utf-8');
const lines = raw.split('\n').filter(line => line.trim());
const parsed: RawData[] = lines.map(line => JSON.parse(line));

const boardsTsArray = parsed.map(({ pieces, playBoard, solutionBoard }, puzzleIndex) => {
  const solutionBoardMap = `new Map([${Object.entries(solutionBoard)
    .map(([k, v]) => `['${k}', '${v}']`)
    .join(', ')}])`;

  const piecesArray = pieces
    .map(({ piece, position }, pieceIndex) => {
      const absoluteCells = legacyAbsoluteCells(piece, position);
      const minRow = Math.min(...absoluteCells.map(([r]) => r));
      const minCol = Math.min(...absoluteCells.map(([, c]) => c));
      const cells = absoluteCells.map(([r, c]) => ({
        dr: r - minRow,
        dc: c - minCol,
        letter: playBoard[`${r},${c}`] ?? '',
      }));
      return `{ id: 'p${puzzleIndex}-${pieceIndex}', cells: ${JSON.stringify(cells)} }`;
    })
    .join(', ');

  return `[${solutionBoardMap}, [${piecesArray}]]`;
});

const fileContent = `
import { Board, Piece } from '../types.ts';

export const Boards: [Board, Piece[]][] = [
  ${boardsTsArray.join(',\n  ')}
];
`;

fs.writeFileSync(outputPath, fileContent);
console.log('boards.ts generated!');
