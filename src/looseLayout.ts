import { Piece } from './types';
import { GRID_SIZE } from './constants';
import { boundingSize } from './pieceGeometry';

// Tiles that aren't on the board rest anywhere on the stage. Each one owns a
// circle big enough to contain it at every rotation, and circles never
// overlap, so turning a tile can never touch its neighbours.

// Resting tiles are drawn smaller than board tiles, and grow when picked up.
export const LOOSE_SCALE = 0.62;

const MAX_CELL = 76;
const MIN_CELL = 38;
const MAX_SPREAD = 760; // px; keeps tiles near the board on wide screens
const EDGE = 8;
const GAP = 8;
const BOARD_TOP = 28; // leaves a strip above for picking a column
const BOARD_MARGIN = 20; // includes the 8px panel edge around the cells

export interface Point { x: number; y: number }
export interface Circle extends Point { r: number }

export interface StageLayout {
  width: number;
  height: number; // height needed to fit everything; may exceed what was offered
  cell: number;
  boardLeft: number;
  boardTop: number;
  homes: Map<string, Point>;
}

export function clearance(piece: Piece, cell: number): number {
  const { rows, cols } = boundingSize(piece.cells);
  return (Math.hypot(rows, cols) / 2) * cell * LOOSE_SCALE;
}

// Stable pseudo-random value in [-1, 1], so a puzzle always scatters the same way.
export function jitter(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h ^= h >>> 13;
  return ((h >>> 0) / 4294967295) * 2 - 1;
}

function isFree(c: Circle, others: Circle[], layout: StageLayout): boolean {
  const { width, height, cell, boardLeft, boardTop } = layout;
  if (c.x - c.r < EDGE || c.x + c.r > width - EDGE || c.y - c.r < 0 || c.y + c.r > height) return false;

  const size = cell * GRID_SIZE;
  const dx = c.x - Math.max(boardLeft, Math.min(c.x, boardLeft + size));
  const dy = c.y - Math.max(boardTop, Math.min(c.y, boardTop + size));
  if (Math.hypot(dx, dy) < c.r + BOARD_MARGIN) return false;

  return others.every(o => Math.hypot(o.x - c.x, o.y - c.y) >= o.r + c.r);
}

// Nearest spot to `wanted` that has room, searching outwards in rings.
function findSpot(wanted: Circle, others: Circle[], layout: StageLayout): Point | null {
  const reach = Math.hypot(layout.width, layout.height);
  for (let d = 0; d <= reach; d += 5) {
    const steps = d === 0 ? 1 : Math.max(12, Math.ceil((2 * Math.PI * d) / 8));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * 2 * Math.PI;
      const c = { x: wanted.x + d * Math.cos(a), y: wanted.y + d * Math.sin(a), r: wanted.r };
      if (isFree(c, others, layout)) return { x: c.x, y: c.y };
    }
  }
  return null;
}

export function settle(wanted: Circle, others: Circle[], layout: StageLayout): Point {
  return findSpot(wanted, others, layout) ?? { x: wanted.x, y: wanted.y };
}

// Starting spots beside and below the board (never above it), or null if they
// don't fit at this size.
function surround(pieces: Piece[], width: number, height: number, cell: number): StageLayout | null {
  const size = cell * GRID_SIZE;
  const layout: StageLayout = {
    width, height, cell,
    boardLeft: (width - size) / 2,
    boardTop: BOARD_TOP,
    homes: new Map(),
  };

  const radius = (p: Piece) => clearance(p, cell) + GAP / 2;
  const reach = size / 2 + BOARD_MARGIN;
  const roomBeside = width / 2 - reach - EDGE >= 2 * Math.max(...pieces.map(radius));
  if (!roomBeside) return null;

  const wanted = pieces.map((piece, i): Circle => {
    const r = radius(piece);
    // Evenly spaced directions, from upper right, round the bottom, to upper left.
    const a = ((-25 + ((i + 0.5) / pieces.length) * 230) * Math.PI) / 180;
    const out = reach + r + 14;
    // Dividing by the larger component traces a square, following the board's edge.
    const k = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    return {
      x: width / 2 + (Math.cos(a) / k) * (out + 24) + jitter(piece.id + 'x') * 10,
      y: BOARD_TOP + size / 2 + (Math.sin(a) / k) * out + jitter(piece.id + 'y') * 10,
      r,
    };
  });

  // Biggest first, since they're the hardest to fit.
  const placed: Circle[] = [];
  const order = pieces.map((_, i) => i).sort((a, b) => wanted[b].r - wanted[a].r);
  for (const i of order) {
    const spot = findSpot(wanted[i], placed, layout);
    if (!spot) return null;
    placed.push({ ...spot, r: wanted[i].r });
    layout.homes.set(pieces[i].id, spot);
  }
  return layout;
}

function toRows(pieces: Piece[], cell: number, maxWidth: number): Piece[][] {
  const width = (p: Piece) => clearance(p, cell) * 2 + GAP;
  const total = pieces.reduce((sum, p) => sum + width(p), 0);

  // Try for even rows first; add a row whenever one comes out too wide.
  for (let count = Math.ceil(total / maxWidth); count < pieces.length; count++) {
    const rows: Piece[][] = Array.from({ length: count }, () => []);
    let run = 0;
    pieces.forEach(p => {
      rows[Math.min(count - 1, Math.floor(((run + width(p) / 2) / total) * count))].push(p);
      run += width(p);
    });
    if (rows.every(row => row.reduce((sum, p) => sum + width(p), 0) <= maxWidth)) return rows;
  }
  return pieces.map(p => [p]);
}

export function computeStage(pieces: Piece[], width: number, height: number): StageLayout {
  const rows = rowsBelow(pieces, width, height);
  // Use the sides too, as long as that doesn't mean a smaller board.
  for (let cell = MAX_CELL; pieces.length > 0 && cell >= rows.cell; cell -= 2) {
    const layout = surround(pieces, width, height, cell);
    if (layout) return layout;
  }
  return rows;
}

// Every tile below the board, in loose rows. May need more height than there is.
function rowsBelow(pieces: Piece[], width: number, height: number): StageLayout {
  // The stage is 0 wide until it has been measured, so keep this positive.
  const spread = Math.max(1, Math.min(width - EDGE * 2, MAX_SPREAD));

  for (let cell = MAX_CELL; ; cell -= 2) {
    const boardBottom = BOARD_TOP + cell * GRID_SIZE + BOARD_MARGIN;
    const rows = toRows(pieces, cell, spread);
    const rowHeights = rows.map(row => Math.max(...row.map(p => clearance(p, cell))) * 2 + GAP);
    const needed = boardBottom + rowHeights.reduce((a, b) => a + b, 0);
    const tooWide = cell * GRID_SIZE + 2 * BOARD_MARGIN > width;
    if ((needed > height || tooWide) && cell > MIN_CELL) continue;

    const layout: StageLayout = {
      width,
      height: Math.max(height, needed),
      cell,
      boardLeft: (width - cell * GRID_SIZE) / 2,
      boardTop: BOARD_TOP,
      homes: new Map(),
    };

    let top = boardBottom;
    const placed: Circle[] = [];
    rows.forEach((row, i) => {
      const used = row.reduce((sum, p) => sum + clearance(p, cell) * 2, 0);
      const space = Math.min((spread - used) / row.length, 40);
      let x = (width - used - space * row.length) / 2;
      row.forEach(piece => {
        const r = clearance(piece, cell);
        // Small tiles have slack within their row: use it to break up the line.
        const slack = (rowHeights[i] - GAP) / 2 - r;
        const home = {
          x: x + space / 2 + r + jitter(piece.id + 'x') * space * 0.4,
          y: top + rowHeights[i] / 2 + jitter(piece.id + 'y') * (slack + GAP / 2),
        };
        x += r * 2 + space;
        placed.push({ ...home, r });
        layout.homes.set(piece.id, home);
      });
      top += rowHeights[i];
    });
    return layout;
  }
}
