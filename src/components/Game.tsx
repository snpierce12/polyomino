import React, { useEffect } from 'react';
import ClueBar from './ClueBar';
import Stage from './Stage';
import { useGame } from '../GameContext';
import './static/Game.css';

const Game: React.FC = () => {
  const { state, dispatch } = useGame();

  useEffect(() => {
    if (!state.buzzing) return;
    const timeout = setTimeout(() => dispatch({ type: 'BUZZ_END' }), 450); // match animation duration
    return () => clearTimeout(timeout);
  }, [state.buzzing, dispatch]);

  return (
    <div className="puzzle-container">
      {state.mode.clues && <ClueBar />}
      <Stage />
    </div>
  );
};

export default Game;
