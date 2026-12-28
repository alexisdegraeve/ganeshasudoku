# Ganesha Sudoku

A friendly Sudoku game with a Ganesha-inspired look and feel.

## About the game

Ganesha Sudoku is a simple, relaxing way to play the classic Sudoku puzzle in your browser.  
Pick a difficulty, fill the grid, and try to complete the puzzle without making too many mistakes.

The game app is located in the [`ganesha-sudoku/`](./ganesha-sudoku/) folder.

## How to play

1. Click **New Game**.
2. Choose a difficulty: **Easy**, **Medium**, **Hard**, or **Expert**.
3. Fill the 9x9 grid with numbers from **1 to 9**.

The rules are simple:
- Each **row** must contain every number from 1 to 9 (no repeats).
- Each **column** must contain every number from 1 to 9 (no repeats).
- Each **3x3 box** must contain every number from 1 to 9 (no repeats).

How to place a number:
- Click a number at the bottom of the screen to select it.
- Then click an empty cell in the grid to place it.
- If the number is correct, it stays in the cell. If not, it counts as a mistake.

Good to know:
- You can make up to **2 mistakes**. On the **3rd mistake**, the game is over.
- A **timer** shows how long you have been playing.
- You **win** when the whole grid is filled correctly.

## How to run the project

Make sure you have [Node.js](https://nodejs.org/) installed.

1. Open the project folder:
   ```bash
   cd ganesha-sudoku
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the local URL shown in your terminal (usually `http://localhost:5173`).

### Other useful commands

- `npm run build` — create a production build
- `npm run preview` — preview the production build locally
- `npm run lint` — check the code with ESLint

## Technologies used

- **React** — builds the game interface
- **TypeScript** — adds type safety to the code
- **Vite** — provides a fast development server and build tool
- **Chakra UI** — provides ready-to-use UI components

## Have fun

Take your time, think step by step, and enjoy solving the puzzle.
