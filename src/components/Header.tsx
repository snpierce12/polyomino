import React, { useState } from "react";
import './static/Header.css';
import { useGame } from "../GameContext";
import { randomPuzzle } from "../mockData";
import { isSolved } from "../gameReducer";
import Modal from './Popup';
import HelpDemo from './HelpDemo';

// Remembers, in this browser only, that the instructions have been shown.
// Storage can be blocked, in which case they just show again next time.
const HELP_SEEN = 'polyomino-help-seen';

const hasSeenHelp = (): boolean => {
  try {
    return localStorage.getItem(HELP_SEEN) !== null;
  } catch {
    return false;
  }
};

const rememberHelp = () => {
  try {
    localStorage.setItem(HELP_SEEN, '1');
  } catch {
    // Nothing to do: see above.
  }
};

const Header: React.FC = () => {
  const { state, dispatch } = useGame();
  const [showModal, setShowModal] = useState(() => !hasSeenHelp());
  const [intro, setIntro] = useState(showModal); // shown before the first puzzle

  const checkSolution = () => {
    if (isSolved(state.occupiedCells, state.solutionBoard)) {
      dispatch({ type: 'WIN' });
    } else {
      dispatch({ type: 'BUZZ_START' });
    }
  };

  const startNewPuzzle = () => {
    dispatch({ type: 'NEW_PUZZLE', gameKey: randomPuzzle(state.gameKey) });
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
        <Modal
          label="How to play"
          closeLabel={intro ? 'Skip' : undefined}
          instant={intro}
          onClose={() => {
            rememberHelp();
            setShowModal(false);
            setIntro(false);
          }}
        >
          {close => (
            <>
              <h2>How to play</h2>
              <HelpDemo />
              <ul className="tips">
                <li>Arrange the tiles so every row and column spells a word.</li>
                <li>Drag a tile to move it. Tap it to rotate.</li>
                <li>Leave tiles anywhere in the open space while you think.</li>
                <li>Stuck? Tap a bar beside the board, or an empty space, for a clue.</li>
                <li>Press Check when the board is full.</li>
              </ul>
              {intro && <button className="play-again" onClick={close}>Start puzzle</button>}
            </>
          )}
        </Modal>
      )}
    </>
  );
};

export default Header;