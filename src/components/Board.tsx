import React, { useEffect, useState } from 'react';
import { useGame } from '../GameContext';
import { GRID_SIZE } from '../constants';
import { cellKey } from '../pieceGeometry';
import { isInLine, LINE_COUNT, lineName } from '../clues';

interface BoardProps {
  left: number;
  top: number;
  target: Set<string>; // cells a held tile would land on
}

const Board: React.FC<BoardProps> = ({ left, top, target }) => {
  const { state, dispatch } = useGame();
  const line = state.clueLine;
  const { clues } = state.mode;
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

  const select = (next: number | null) => dispatch({ type: 'SELECT_CLUE', line: next });

  // Offset of a row or column inside the board's padding.
  const offset = (i: number) => `calc(6px + var(--cell) * ${i})`;

  // Tapping a space goes row, column, off.
  const tapSpace = (row: number, col: number) => {
    if (line === row) select(GRID_SIZE + col);
    else if (line === GRID_SIZE + col) select(null);
    else select(row);
  };

  const cells = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
    const row = Math.floor(i / GRID_SIZE);
    const col = i % GRID_SIZE;
    const key = cellKey(row, col);
    const inLine = line !== null && isInLine(line, row, col);
    return (
      <div
        key={key}
        className={`cell ${clues ? 'has-clue' : ''} ${inLine ? 'in-line' : ''} ${target.has(key) ? 'target' : ''}`}
        onClick={clues ? () => tapSpace(row, col) : undefined}
      />
    );
  });

  // Small bars just outside the board, so a line can be picked even when tiles
  // cover it.
  const edges = Array.from({ length: LINE_COUNT }, (_, i) => (
    <button
      key={i}
      className={`line-edge ${i < GRID_SIZE ? 'row' : 'col'} ${line === i ? 'chosen' : ''}`}
      aria-pressed={line === i}
      style={i < GRID_SIZE ? { top: offset(i) } : { left: offset(i - GRID_SIZE) }}
      aria-label={`Clue for ${lineName(i)}`}
      onClick={() => select(line === i ? null : i)}
    />
  ));

  return (
    <div className={`board-grid ${animationFinished ? 'board-oomph' : ''}`} style={{ left, top }}>
      {line !== null && (
        <div
          className="line-band"
          style={line < GRID_SIZE
            ? { left: offset(0), right: offset(0), top: offset(line), height: 'var(--cell)' }
            : { top: offset(0), bottom: offset(0), left: offset(line - GRID_SIZE), width: 'var(--cell)' }}
        />
      )}
      {cells}
      {clues && edges}
    </div>
  );
};

export default Board;
