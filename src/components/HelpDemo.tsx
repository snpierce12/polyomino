import React, { useEffect, useState } from 'react';
import PieceTile from './PieceTile';
import { PieceState, rotationOf } from '../gameReducer';
import { LOOSE_SCALE } from '../looseLayout';
import { CellOffset } from '../types';

const CELL = 60;
const BOARD = { left: 10, top: 15 };

// The loop: an upside-down tile is tapped twice to turn it, then dragged in.
// `turns` only ever counts up, so the tile always spins the same way.
const STEPS = [
  { turns: 3, placed: false, finger: '', caption: '' },
  { turns: 4, placed: false, finger: 'tap', caption: 'Tap to rotate' },
  { turns: 5, placed: false, finger: 'tap', caption: 'Tap to rotate' },
  { turns: 5, placed: true, finger: 'hold', caption: 'Drag to place' },
  { turns: 5, placed: true, finger: '', caption: 'Every line spells a word' },
];

// Without rotation, the tile is already the right way round.
const STEPS_NO_ROTATION = [
  { turns: 1, placed: false, finger: '', caption: '' },
  { turns: 1, placed: true, finger: 'hold', caption: 'Drag to place' },
  { turns: 1, placed: true, finger: '', caption: 'Every line spells a word' },
];

const tile = (id: string, cells: CellOffset[], turns: number): PieceState => ({
  piece: { id, cells },
  turns,
  rotation: rotationOf(turns),
  location: { kind: 'loose', at: null },
});

// A looping two-by-two puzzle, made from the real tiles.
const HelpDemo: React.FC<{ rotation: boolean }> = ({ rotation }) => {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 1200);
    return () => clearInterval(interval);
  }, []);

  const steps = rotation ? STEPS : STEPS_NO_ROTATION;
  const { placed, finger, caption, ...step } = steps[tick % steps.length];
  const turns = step.turns + (rotation ? Math.floor(tick / steps.length) * 4 : 0);
  const center = placed
    ? { x: BOARD.left + CELL * 1.5, y: BOARD.top + CELL }
    : { x: 215, y: BOARD.top + CELL };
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
        center={center}
        scale={placed ? 1 : LOOSE_SCALE}
      />
      <div className="demo-finger" style={{ transform: `translate(${center.x}px, ${center.y}px)` }}>
        {/* A new key restarts the press for every tap. */}
        <div key={tick} className={finger} />
      </div>
      <div className="demo-caption">{caption}</div>
    </div>
  );
};

export default HelpDemo;
