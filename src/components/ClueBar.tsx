import React from 'react';
import { useGame } from '../GameContext';
import { clueFor, LINE_COUNT, lineName } from '../clues';
import './static/ClueBar.css';

// Always present, so choosing a clue never shifts the board.
const ClueBar: React.FC = () => {
  const { state, dispatch } = useGame();
  const line = state.clueLine;

  const step = (by: number) => {
    const from = line ?? (by > 0 ? -1 : 0);
    dispatch({ type: 'SELECT_CLUE', line: (from + by + LINE_COUNT) % LINE_COUNT });
  };

  return (
    <div className="clue-bar">
      <button onClick={() => step(-1)} aria-label="Previous clue">
        <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M7 1L3 5L7 9" /></svg>
      </button>
      <div className="clue" aria-live="polite">
        {line === null ? (
          <span className="clue-prompt">Tap a row or column for a clue</span>
        ) : (
          <>
            <span className="visually-hidden">{lineName(line)}: </span>
            {clueFor(state.solutionBoard, line) ?? 'No clue written yet'}
          </>
        )}
      </div>
      <button onClick={() => step(1)} aria-label="Next clue">
        <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1L7 5L3 9" /></svg>
      </button>
    </div>
  );
};

export default ClueBar;
