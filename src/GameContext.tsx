import React, { createContext, useContext, useEffect, useReducer, ReactNode } from 'react';
import { randomPuzzle } from './mockData';
import { recallMode } from './modes';
import { gameReducer, initialState, GameState, GameAction } from './gameReducer';

interface GameContextType {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(gameReducer, initialState, initial => ({ ...initial, mode: recallMode() }));

  useEffect(() => {
    dispatch({ type: 'NEW_PUZZLE', gameKey: randomPuzzle(initialState.gameKey) });
  }, []);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
};
