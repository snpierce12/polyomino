import React, { useState } from "react";
import './static/Header.css';
import { useGame } from "../GameContext";
import { isSolved } from "../gameReducer";
import Modal from './Popup';
import HelpDemo from './HelpDemo';

const Header: React.FC = () => {
  const { state, dispatch } = useGame();
  const [showModal, setShowModal] = useState(false);

  const checkSolution = () => {
    if (isSolved(state.occupiedCells, state.solutionBoard)) {
      dispatch({ type: 'WIN' });
    } else {
      dispatch({ type: 'BUZZ_START' });
    }
  };

  const startNewPuzzle = () => {
    dispatch({ type: 'NEW_PUZZLE', gameKey: state.gameKey });
  };

  return (
    <>
    <header className="header-container">
      <a href="/polyomino/index.html">
        Polyomino
      </a>
      <div className="controls">
        {state.status === 'finished' && (
          <button className="new-game" onClick={startNewPuzzle}>New Game</button>
        )}
        {state.status === 'playing' && (
          <>
            <button className="check-btn" onClick={checkSolution}>Check</button>
            <button className="skip" onClick={startNewPuzzle}>Skip</button>
          </>
        )}
        <button className="help-btn" onClick={() => setShowModal(true)}>Help</button>
      </div>
    </header>
      {showModal && (
        <Modal label="How to play" onClose={() => setShowModal(false)}>
          {() => (
            <>
              <h2>How to play</h2>
              <HelpDemo />
              <ul className="tips">
                <li>Arrange the tiles so every row and column spells a word.</li>
                <li>Drag a tile to move it. Tap it to rotate.</li>
                <li>Leave tiles anywhere in the open space while you think.</li>
                <li>Press Check when the board is full.</li>
              </ul>
            </>
          )}
        </Modal>
      )}
    </>
  );
};

export default Header;