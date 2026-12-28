// Lists the words that still need a clue in src/data/clues.json.
// Run with: npm run clues:check
import { Boards } from '../src/data/Boards';
import { clueFor, hasAllClues, LINE_COUNT, lineWord } from '../src/clues';
import clueList from '../src/data/clues.json';

const uses = new Map<string, number>();
const missing = new Set<string>();
Boards.forEach(([solution]) => {
  for (let line = 0; line < LINE_COUNT; line++) {
    const word = lineWord(solution, line);
    uses.set(word, (uses.get(word) ?? 0) + 1);
    if (!clueFor(solution, line)) missing.add(word);
  }
});

const todo = [...missing].sort((a, b) => uses.get(b)! - uses.get(a)!);
const unused = Object.keys(clueList.clues).filter(word => !uses.has(word));

console.log(`${uses.size - missing.size} of ${uses.size} words have clues.`);
console.log(`${Boards.filter(([s]) => hasAllClues(s)).length} of ${Boards.length} puzzles have all eight.`);
if (unused.length) console.log(`\nNot in any puzzle (typo?): ${unused.join(', ')}`);
if (todo.length) console.log(`\nMost used words still to write:\n${todo.slice(0, 40).join(', ')}`);
