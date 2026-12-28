import { Button } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import LogoSudokuPath from "./assets/logo_sudoku.svg";
import LogoPlayPath from "./assets/logo.svg";
import LosePath from "./assets/lose.svg";
import WinPath from "./assets/win.svg";
import "./game.css";

type GridProps = {
  puzzleGrid: number[][];
  solutionGrid: number[][];
  gridData: number[][];
  nbSelected: number;
  setGridData: React.Dispatch<React.SetStateAction<number[][]>>;
  playNumbers: number[];
  setPlayNumbers: React.Dispatch<React.SetStateAction<number[]>>;
  gameOver: boolean;
  onMistake: () => void;
  onWin: () => void;
};

function Grid({
  puzzleGrid,
  solutionGrid,
  gridData,
  nbSelected,
  setGridData,
  playNumbers,
  setPlayNumbers,
  gameOver,
  onMistake,
  onWin,
}: GridProps) {
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [flashCell, setFlashCell] = useState<{ row: number; col: number } | null>(null);

  const isGiven = (row: number, col: number) => puzzleGrid[row][col] !== -1;
  const isComplete = (grid: number[][]) =>
    grid.every((row, r) => row.every((cell, c) => cell === solutionGrid[r][c]));

  const handleCellClick = (row: number, col: number) => {
    if (gameOver) return;
    if (isGiven(row, col)) {
      setSelectedCell({ row, col });
      return;
    }

    setSelectedCell({ row, col });

    if (nbSelected === -1) return;
    if (gridData[row][col] === nbSelected) return;

    if (nbSelected !== solutionGrid[row][col]) {
      onMistake();
      setFlashCell({ row, col });
      window.setTimeout(() => setFlashCell(null), 350);
      return;
    }

    const newGrid = gridData.map((r) => [...r]);
    const previousValue = newGrid[row][col];
    newGrid[row][col] = nbSelected;
    setGridData(newGrid);

    const newPlayNumbers = [...playNumbers];
    if (previousValue > 0) {
      newPlayNumbers[previousValue]++;
    }
    newPlayNumbers[nbSelected]--;
    setPlayNumbers(newPlayNumbers);

    if (isComplete(newGrid)) {
      onWin();
    }
  };

  const sameSelectedValue = (row: number, col: number) => {
    if (nbSelected === -1) return false;
    return gridData[row][col] === nbSelected;
  };

  return (
    <div className="sudoku-grid" aria-label="Sudoku grid">
      {gridData.map((row, rowIndex) => (
        <div key={rowIndex} className="sudoku-row">
          {row.map((cell, colIndex) => {
            const given = isGiven(rowIndex, colIndex);
            const selected =
              selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
            const inSameRow = selectedCell?.row === rowIndex;
            const inSameCol = selectedCell?.col === colIndex;
            const inSameBox =
              selectedCell !== null &&
              Math.floor(selectedCell.row / 3) === Math.floor(rowIndex / 3) &&
              Math.floor(selectedCell.col / 3) === Math.floor(colIndex / 3);
            const isFlash = flashCell?.row === rowIndex && flashCell?.col === colIndex;
            const matchesSelectedNumber = sameSelectedValue(rowIndex, colIndex);

            const classes = [
              "sudoku-cell",
              given ? "is-given" : "is-editable",
              selected ? "is-selected" : "",
              !selected && (inSameRow || inSameCol || inSameBox) ? "is-related" : "",
              !selected && matchesSelectedNumber ? "is-same-number" : "",
              colIndex % 3 === 2 && colIndex !== 8 ? "box-right" : "",
              rowIndex % 3 === 2 && rowIndex !== 8 ? "box-bottom" : "",
              isFlash ? "is-wrong-flash" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                type="button"
                className={classes}
                key={`${rowIndex}-${colIndex}`}
                onClick={() => handleCellClick(rowIndex, colIndex)}
                aria-label={`Row ${rowIndex + 1}, column ${colIndex + 1}`}
              >
                {cell > -1 ? cell : ""}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function checkRow({
  grid,
  row,
  value,
}: {
  grid: number[][];
  row: number;
  value: number;
}): boolean {
  return grid[row].includes(value);
}

function checkCol({
  grid,
  col,
  value,
}: {
  grid: number[][];
  col: number;
  value: number;
}): boolean {
  return grid.some((row) => row[col] === value);
}

function checkBlock({
  grid,
  row,
  col,
  value,
}: {
  grid: number[][];
  row: number;
  col: number;
  value: number;
}): boolean {
  const startRow = Math.floor(row / 3) * 3;
  const startCol = Math.floor(col / 3) * 3;
  for (let r = startRow; r < startRow + 3; r++) {
    for (let c = startCol; c < startCol + 3; c++) {
      if (grid[r][c] === value) return true;
    }
  }
  return false;
}

function isValid({
  grid,
  row,
  col,
  value,
}: {
  grid: number[][];
  row: number;
  col: number;
  value: number;
}): boolean {
  return (
    !checkRow({ grid, row, value }) &&
    !checkCol({ grid, col, value }) &&
    !checkBlock({ grid, row, col, value })
  );
}

function shuffle<T>(items: T[]): T[] {
  const array = [...items];
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function fillGrid(grid: number[][], row = 0, col = 0): boolean {
  if (row === 9) return true;
  if (col === 9) return fillGrid(grid, row + 1, 0);
  if (grid[row][col] !== 0) return fillGrid(grid, row, col + 1);

  const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const num of numbers) {
    if (isValid({ grid, row, col, value: num })) {
      grid[row][col] = num;
      if (fillGrid(grid, row, col + 1)) return true;
      grid[row][col] = 0;
    }
  }

  return false;
}

function createSolvedGrid(): number[][] {
  const grid: number[][] = Array.from({ length: 9 }, () => Array(9).fill(0));
  fillGrid(grid, 0, 0);
  return grid;
}

function removeCells(
  sourceGrid: number[][],
  total: number,
): { puzzle: number[][]; counts: number[] } {
  const puzzle = sourceGrid.map((row) => [...row]);
  const counts: number[] = Array(10).fill(0);
  let removed = 0;

  while (removed < total) {
    const row = Math.floor(Math.random() * 9);
    const col = Math.floor(Math.random() * 9);
    if (puzzle[row][col] === -1) continue;
    const value = puzzle[row][col];
    puzzle[row][col] = -1;
    counts[value]++;
    removed++;
  }

  return { puzzle, counts };
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function Game() {
  const [started, setStarted] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showLevels, setShowLevels] = useState(false);
  const [solutionGrid, setSolutionGrid] = useState<number[][]>([]);
  const [puzzleGrid, setPuzzleGrid] = useState<number[][]>([]);
  const [userGrid, setUserGrid] = useState<number[][]>([]);
  const [nbSelected, setNbSelected] = useState(-1);
  const [wrong, setWrong] = useState(0);
  const [playNumbers, setPlayNumbers] = useState<number[]>(Array(10).fill(0));
  const [time, setTime] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [hasWon, setHasWon] = useState(false);

  const hasLost = wrong >= 3;
  const isBoardComplete = playNumbers.slice(1).every((n) => n === 0) && started;
  const gameOver = hasWon || hasLost;
  const activeNumber =
    nbSelected !== -1 && playNumbers[nbSelected] > 0 ? nbSelected : -1;

  useEffect(() => {
    if (!timerActive || gameOver) return;
    const interval = window.setInterval(() => {
      setTime((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerActive, gameOver]);

  const changeNbSelected = (value: number) => {
    setNbSelected((current) => (current === value ? -1 : value));
  };

  const startNewGame = () => {
    setShowRules(false);
    setShowLevels(true);
    setStarted(false);
    setHasWon(false);
    setWrong(0);
    setTime(0);
    setTimerActive(false);
    setNbSelected(-1);
  };

  const setupGame = (emptyCells: number) => {
    const solved = createSolvedGrid();
    const { puzzle, counts } = removeCells(solved, emptyCells);

    setSolutionGrid(solved);
    setPuzzleGrid(puzzle);
    setUserGrid(puzzle.map((row) => [...row]));
    setPlayNumbers(counts);
    setWrong(0);
    setTime(0);
    setNbSelected(-1);
    setHasWon(false);
    setShowLevels(false);
    setShowRules(false);
    setStarted(true);
    setTimerActive(true);
  };

  const goHome = () => {
    setStarted(false);
    setShowLevels(false);
    setShowRules(false);
    setHasWon(false);
    setWrong(0);
    setTime(0);
    setTimerActive(false);
    setNbSelected(-1);
    setPlayNumbers(Array(10).fill(0));
    setUserGrid([]);
    setPuzzleGrid([]);
    setSolutionGrid([]);
  };

  const onWin = () => {
    setHasWon(true);
    setTimerActive(false);
  };

  const difficultyOptions = [
    { label: "Easy", cells: 35, description: "Relaxed pace" },
    { label: "Medium", cells: 45, description: "A little challenge" },
    { label: "Hard", cells: 52, description: "For focused minds" },
    { label: "Expert", cells: 58, description: "Very few clues" },
  ];

  return (
    <div className="app-shell">
      <div className="game-card">
        <header className="game-header">
          <div className="brand-mark">
            <img src={LogoSudokuPath} alt="Ganesha Sudoku" className="brand-logo" />
          </div>
          <p className="brand-subtitle">A calm and colorful Sudoku puzzle</p>
        </header>

        {!started && !showLevels && !showRules && (
          <div className="home-panel">
            <div className="hero-art">
              <img src={LogoPlayPath} alt="Ganesha" className="hero-image" />
            </div>
            <p className="home-text">
              Pick a level, place the numbers, and complete the grid.
            </p>
            <div className="action-stack">
              <Button colorPalette="pink" size="lg" onClick={startNewGame}>
                New Game
              </Button>
              <Button colorPalette="purple" variant="outline" size="lg" onClick={() => setShowRules(true)}>
                How to Play
              </Button>
            </div>
          </div>
        )}

        {!started && showRules && (
          <div className="panel rules-panel">
            <h2>How to play</h2>
            <ul className="rules-list">
              <li>Fill the 9x9 grid with numbers from 1 to 9.</li>
              <li>Each row must contain every number once.</li>
              <li>Each column must contain every number once.</li>
              <li>Each 3x3 box must contain every number once.</li>
              <li>Select a number, then click an empty cell to place it.</li>
              <li>You can make up to 2 mistakes. The 3rd mistake ends the game.</li>
            </ul>
            <div className="action-stack">
              <Button colorPalette="pink" size="lg" onClick={() => { setShowRules(false); setShowLevels(true); }}>
                Choose a level
              </Button>
              <Button variant="ghost" size="lg" onClick={() => setShowRules(false)}>
                Back
              </Button>
            </div>
          </div>
        )}

        {!started && showLevels && (
          <div className="panel levels-panel">
            <h2>Choose your level</h2>
            <p className="panel-text">Fewer clues means a harder puzzle.</p>
            <div className="level-grid">
              {difficultyOptions.map((option) => (
                <button
                  key={option.label}
                  type="button"
                  className="level-card"
                  onClick={() => setupGame(option.cells)}
                >
                  <span className="level-name">{option.label}</span>
                  <span className="level-desc">{option.description}</span>
                </button>
              ))}
            </div>
            <Button variant="ghost" size="lg" onClick={goHome}>
              Back
            </Button>
          </div>
        )}

        {started && !hasLost && !isBoardComplete && !hasWon && (
          <div className="play-panel">
            <div className="status-bar">
              <div className="status-item">
                <span className="status-label">Mistakes</span>
                <span className={`status-value ${wrong > 0 ? "is-warning" : ""}`}>
                  {wrong} / 3
                </span>
              </div>
              <div className="status-item status-item-right">
                <span className="status-label">Time</span>
                <span className="status-value">{formatTime(time)}</span>
              </div>
            </div>

            <Grid
              puzzleGrid={puzzleGrid}
              solutionGrid={solutionGrid}
              gridData={userGrid}
              nbSelected={activeNumber}
              setGridData={setUserGrid}
              playNumbers={playNumbers}
              setPlayNumbers={setPlayNumbers}
              gameOver={gameOver}
              onMistake={() => {
                setWrong((prev) => {
                  const next = prev + 1;
                  if (next >= 3) setTimerActive(false);
                  return next;
                });
              }}
              onWin={onWin}
            />

            <div className="number-pad" aria-label="Number choices">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((value) => {
                const remaining = playNumbers[value] ?? 0;
                const done = remaining === 0;
                return (
                  <button
                    key={value}
                    type="button"
                    className={[
                      "number-key",
                      activeNumber === value ? "is-active" : "",
                      done ? "is-done" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => changeNbSelected(value)}
                    disabled={done}
                    aria-pressed={activeNumber === value}
                    aria-label={`Number ${value}, ${remaining} left`}
                  >
                    <span className="number-key-value">{value}</span>
                    <span className="number-key-count">{remaining}</span>
                  </button>
                );
              })}
            </div>

            <div className="play-actions">
              <Button variant="outline" colorPalette="pink" onClick={goHome}>
                Quit game
              </Button>
            </div>
          </div>
        )}

        {started && (hasWon || isBoardComplete) && !hasLost && (
          <div className="panel result-panel">
            <img src={WinPath} alt="You won" className="result-image" />
            <p className="result-kicker">Puzzle complete</p>
            <h2 className="result-title win">You win!</h2>
            <p className="result-text">Great job. You solved the grid in {formatTime(time)}.</p>
            <div className="action-stack">
              <Button colorPalette="pink" size="lg" onClick={startNewGame}>
                Play again
              </Button>
              <Button variant="ghost" size="lg" onClick={goHome}>
                Home
              </Button>
            </div>
          </div>
        )}

        {started && hasLost && (
          <div className="panel result-panel">
            <img src={LosePath} alt="Game over" className="result-image" />
            <p className="result-kicker">3 mistakes</p>
            <h2 className="result-title lose">Game over</h2>
            <p className="result-text">That one was tricky. Want to try a new puzzle?</p>
            <div className="action-stack">
              <Button colorPalette="pink" size="lg" onClick={startNewGame}>
                Try again
              </Button>
              <Button variant="ghost" size="lg" onClick={goHome}>
                Home
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Game;
