import React, { useEffect, useState } from 'react';
import { useGame } from '../GameContext';
import { GRID_SIZE } from '../constants';
import { cellKey } from '../pieceGeometry';

interface BoardProps {
  left: number;
  top: number;
  target: Set<string>; // cells a held tile would land on
}

const Board: React.FC<BoardProps> = ({ left, top, target }) => {
  const { state } = useGame();
  const [animationFinished, setAnimationFinished] = useState(false);

  useEffect(() => {
    if (state.status !== 'finished') {
      setAnimationFinished(false);
      return;
    }
    const totalDelay = state.pieces.length * 0.7;
    const timeout = setTimeout(() => setAnimationFinished(true), totalDelay * 1000 + 1000);
    return () => clearTimeout(timeout);
  }, [state.status, state.pieces.length]);

  const cells = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) =>
    cellKey(Math.floor(i / GRID_SIZE), i % GRID_SIZE)
  );

  return (
    <div className={`board-grid ${animationFinished ? 'board-oomph' : ''}`} style={{ left, top }}>
      {cells.map(key => (
        <div key={key} className={`cell ${target.has(key) ? 'target' : ''}`} />
      ))}
    </div>
  );
};

export default Board;
