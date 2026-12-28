import React, { useEffect, useState } from 'react';
import PieceTile from './PieceTile';
import { PieceState, rotationOf } from '../gameReducer';
import { LOOSE_SCALE } from '../looseLayout';
import { CellOffset } from '../types';

const CELL = 60;
const BOARD = { left: 10, top: 15 };
const STEPS = 4; // rest, turn, drop in, hold

const tile = (id: string, cells: CellOffset[], turns: number): PieceState => ({
  piece: { id, cells },
  turns,
  rotation: rotationOf(turns),
  location: { kind: 'loose', at: null },
});

// A looping two-by-two puzzle, made from the real tiles: turn one, then place it.
const HelpDemo: React.FC = () => {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 1100);
    return () => clearInterval(interval);
  }, []);

  const step = tick % STEPS;
  // Always turn forwards: three more quarter turns bring it back to the start.
  const turns = Math.floor(tick / STEPS) * 4 + (step > 0 ? 1 : 0);
  const placed = step >= 2;
  const shared = { dragging: false, finished: false, handlers: {} };

  return (
    <div className="demo" style={{ '--cell': `${CELL}px` } as React.CSSProperties} aria-hidden="true">
      <div className="board-grid" style={{ ...BOARD, gridTemplate: 'repeat(2, var(--cell)) / repeat(2, var(--cell))' }}>
        {[0, 1, 2, 3].map(i => <div key={i} className="cell" />)}
      </div>
      <PieceTile
        {...shared}
        index={0}
        pieceState={tile('demo-placed', [{ dr: 0, dc: 0, letter: 'I' }, { dr: 1, dc: 0, letter: 'S' }], 0)}
        center={{ x: BOARD.left + CELL / 2, y: BOARD.top + CELL }}
        scale={1}
      />
      <PieceTile
        {...shared}
        index={1}
        pieceState={tile('demo-moving', [{ dr: 0, dc: 0, letter: 'T' }, { dr: 0, dc: 1, letter: 'O' }], turns)}
        center={placed ? { x: BOARD.left + CELL * 1.5, y: BOARD.top + CELL } : { x: 215, y: BOARD.top + CELL }}
        scale={placed ? 1 : LOOSE_SCALE}
      />
    </div>
  );
};

export default HelpDemo;
