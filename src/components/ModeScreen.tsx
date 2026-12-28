import React, { useState } from 'react';
import Modal from './Popup';
import { useGame } from '../GameContext';
import { MODES, rememberMode } from '../modes';

const ModeScreen: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, dispatch } = useGame();
  const [choice, setChoice] = useState(state.mode);

  const started = state.pieces.some(p => p.location.kind === 'board' || p.location.at !== null);
  let note = '';
  if (choice.id !== state.mode.id && state.status === 'finished') {
    note = 'Starts with your next puzzle.';
  } else if (choice.rotation !== state.mode.rotation && started) {
    note = 'This will put your tiles back at the start.';
  }

  return (
    <Modal label="Choose a mode" onClose={onClose}>
      {close => (
        <>
          <h2>Choose a mode</h2>
          <div className="modes" role="radiogroup" aria-label="Mode">
            {MODES.map(mode => (
              <label key={mode.id} className="mode">
                <input
                  type="radio"
                  name="mode"
                  checked={choice.id === mode.id}
                  onChange={() => setChoice(mode)}
                />
                <span>
                  <strong>{mode.name}</strong>
                  {mode.description}
                </span>
              </label>
            ))}
          </div>
          <div className="mode-note" aria-live="polite">{note}</div>
          <button
            className="play-again mode-play"
            onClick={() => {
              rememberMode(choice);
              dispatch({ type: 'SET_MODE', mode: choice });
              close();
            }}
          >
            Play
          </button>
        </>
      )}
    </Modal>
  );
};

export default ModeScreen;
