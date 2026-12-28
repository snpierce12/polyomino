import React from 'react';
import { PieceState } from '../gameReducer';
import { boundingSize } from '../pieceGeometry';
import { PIECE_COLORS } from '../constants';
import { Point } from '../looseLayout';
import { CellOffset } from '../types';

interface PieceTileProps {
  pieceState: PieceState;
  index: number;
  center: Point;
  scale: number;
  dragging: boolean;
  finished: boolean;
  handlers: React.DOMAttributes<HTMLDivElement>;
}

const BODY = 0.93; // tile thickness, in cells
const CORNER = 0.17; // corner radius, in cells
const BORDER = 0.025; // outline, in cells

// One continuous body per tile: a block over each pair of neighbouring cells.
// It is drawn CORNER short of full size, and a round-joined stroke of that
// width brings it back out with rounded corners.
function bodyPath(cells: CellOffset[]): string {
  const h = BODY / 2 - CORNER;
  const block = (a: CellOffset, b: CellOffset) => {
    const [left, right] = [Math.min(a.dc, b.dc) + 0.5 - h, Math.max(a.dc, b.dc) + 0.5 + h];
    const [top, bottom] = [Math.min(a.dr, b.dr) + 0.5 - h, Math.max(a.dr, b.dr) + 0.5 + h];
    return `M${left} ${top}H${right}V${bottom}H${left}Z`;
  };
  if (cells.length === 1) return block(cells[0], cells[0]);
  return cells
    .flatMap((a, i) =>
      cells
        .slice(i + 1)
        .filter(b => Math.abs(a.dr - b.dr) + Math.abs(a.dc - b.dc) === 1)
        .map(b => block(a, b))
    )
    .join('');
}

const PieceTile: React.FC<PieceTileProps> = ({
  pieceState, index, center, scale, dragging, finished, handlers,
}) => {
  const { cells } = pieceState.piece;
  const { rows, cols } = boundingSize(cells);
  const path = bodyPath(cells);
  const color = PIECE_COLORS[index % PIECE_COLORS.length];
  // `turns` keeps counting up, so the tile always spins forwards. Letters turn
  // by the opposite amount on the same easing, which keeps them upright throughout.
  const angle = pieceState.turns * 90;

  return (
    <div
      className={`piece ${dragging ? 'dragging' : ''} ${finished ? 'finished' : ''}`}
      style={{ transform: `translate(${center.x}px, ${center.y}px)` }}
      data-piece={pieceState.piece.id}
      {...handlers}
    >
      <div className="piece-pop" style={{ animationDelay: `${index * (finished ? 0.12 : 0.05)}s` }}>
        <div
          className="piece-body"
          style={{
            width: `calc(var(--cell) * ${cols})`,
            height: `calc(var(--cell) * ${rows})`,
            transform: `translate(-50%, -50%) scale(${scale}) rotate(${angle}deg)`,
          }}
        >
          <svg viewBox={`0 0 ${cols} ${rows}`} strokeLinejoin="round">
            <path className="piece-hit" d={path} strokeWidth={CORNER * 2 + 1 - BODY} />
            <path d={path} style={{ fill: 'var(--tile-line)', stroke: 'var(--tile-line)' }} strokeWidth={CORNER * 2} />
            <path d={path} fill={color} stroke={color} strokeWidth={(CORNER - BORDER) * 2} />
          </svg>
          {cells.map((q, i) => (
            <span
              key={i}
              className="piece-letter"
              style={{
                left: `calc(var(--cell) * ${q.dc + 0.5})`,
                top: `calc(var(--cell) * ${q.dr + 0.5})`,
                transform: `translate(-50%, -50%) rotate(${-angle}deg)`,
              }}
            >
              {q.letter}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PieceTile;
