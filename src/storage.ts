// Small values remembered in this browser only. Storage can be blocked, in
// which case nothing is remembered and the game still works.
export const recall = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const remember = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Nothing to do: see above.
  }
};
