import React, { useEffect, useState } from 'react';
import Modal from './Popup';
import Game from './Game';
import './static/Game.css';
import { randomPuzzle } from '../mockData';
import { useGame } from '../GameContext';
import logo from '../assets/polyomino.png';

const Home: React.FC = () => {
  const { state, dispatch } = useGame();
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (state.status !== 'finished') return;

    const totalDelay = (state.pieces.length * 0.2 + 0.5 + 0.8) * 1000; // Adjust delay based on number of pieces
    const timeout = setTimeout(() => {
      setShowModal(true);
    }, totalDelay); // 800ms is the duration of the final snap
    return () => clearTimeout(timeout);
  }, [state.status, state.pieces.length]);

  return (
    <div className="game-container">
      <Game />
      {showModal && (
        <Modal label="Puzzle solved" onClose={() => setShowModal(false)}>
          {close => (
            <>
              <img className="win-logo" src={logo} alt="" />
              <h2>Congratulations!</h2>
              <p>You solved the puzzle.</p>
              <button
                className="play-again"
                onClick={() => {
                  dispatch({ type: 'NEW_PUZZLE', gameKey: randomPuzzle(state.gameKey) });
                  close();
                }}
              >
                New Game
              </button>
            </>
          )}
        </Modal>
      )}
    </div>
  );
};

export default Home;
