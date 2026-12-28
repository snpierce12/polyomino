import { recall, remember } from './storage';

export interface Mode {
  id: string; // stored in the browser, so don't rename these
  clues: boolean;
  rotation: boolean; // off: tiles start the right way round and can't be turned
  name: string;
  description: string;
}

// Easiest to hardest.
export const MODES: Mode[] = [
  {
    id: 'clues',
    clues: true,
    rotation: false,
    name: 'Clues, no rotation',
    description: 'Every row and column has a clue, and tiles already face the right way. The easiest mode.',
  },
  {
    id: 'clues-rotation',
    clues: true,
    rotation: true,
    name: 'Clues and rotation',
    description: 'Every row and column has a clue, but some tiles need turning.',
  },
  {
    id: 'plain',
    clues: false,
    rotation: false,
    name: 'No clues, no rotation',
    description: 'Just the letters. Tiles already face the right way.',
  },
  {
    id: 'rotation',
    clues: false,
    rotation: true,
    name: 'No clues, with rotation',
    description: 'Just the letters, and some tiles need turning. The hardest mode.',
  },
];

export const DEFAULT_MODE = MODES[1];

const MODE_KEY = 'polyomino-mode';

export const recallMode = (): Mode => {
  const id = recall(MODE_KEY);
  return MODES.find(mode => mode.id === id) ?? DEFAULT_MODE;
};

export const rememberMode = (mode: Mode) => remember(MODE_KEY, mode.id);
