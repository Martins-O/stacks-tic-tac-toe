import { Move, EMPTY_BOARD } from "./contract";

export type Difficulty = "easy" | "medium" | "hard";

export interface LocalGame {
  board: number[];
  currentPlayer: Move;
  gameOver: boolean;
  winner: Move | null;
  isDraw: boolean;
}

export function createLocalGame(): LocalGame {
  return {
    board: [...EMPTY_BOARD],
    currentPlayer: Move.X, // Human always starts as X
    gameOver: false,
    winner: null,
    isDraw: false,
  };
}

export function makeMove(game: LocalGame, position: number, player: Move): LocalGame {
  if (game.board[position] !== Move.EMPTY || game.gameOver) {
    return game;
  }

  const newBoard = [...game.board];
  newBoard[position] = player;

  const winner = checkWinner(newBoard);
  const isDraw = winner === null && newBoard.every(cell => cell !== Move.EMPTY);
  const gameOver = winner !== null || isDraw;

  return {
    ...game,
    board: newBoard,
    currentPlayer: player === Move.X ? Move.O : Move.X,
    gameOver,
    winner,
    isDraw,
  };
}

export function checkWinner(board: number[]): Move | null {
  const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  for (const pattern of winPatterns) {
    const [a, b, c] = pattern;
    if (board[a] !== Move.EMPTY && board[a] === board[b] && board[b] === board[c]) {
      return board[a] as Move;
    }
  }

  return null;
}

export function getComputerMove(game: LocalGame, difficulty: Difficulty): number {
  const emptyCells = game.board
    .map((cell, index) => cell === Move.EMPTY ? index : -1)
    .filter(index => index !== -1);

  if (emptyCells.length === 0) return -1;

  switch (difficulty) {
    case "easy":
      return getRandomMove(emptyCells);
    case "medium":
      return getMediumMove(game, emptyCells);
    case "hard":
      return getHardMove(game, emptyCells);
    default:
      return getRandomMove(emptyCells);
  }
}

function getRandomMove(emptyCells: number[]): number {
  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function getMediumMove(game: LocalGame, emptyCells: number[]): number {
  // 70% strategic, 30% random
  if (Math.random() < 0.7) {
    const strategicMove = getStrategicMove(game, emptyCells);
    if (strategicMove !== -1) return strategicMove;
  }
  return getRandomMove(emptyCells);
}

function getHardMove(game: LocalGame, emptyCells: number[]): number {
  // Always use strategic/minimax approach
  const strategicMove = getStrategicMove(game, emptyCells);
  if (strategicMove !== -1) return strategicMove;

  // Fallback to minimax for optimal play
  return minimax(game, Move.O, 0).position;
}

function getStrategicMove(game: LocalGame, emptyCells: number[]): number {
  // 1. Win if possible
  for (const pos of emptyCells) {
    const testGame = makeMove(game, pos, Move.O);
    if (testGame.winner === Move.O) return pos;
  }

  // 2. Block player from winning
  for (const pos of emptyCells) {
    const testGame = makeMove(game, pos, Move.X);
    if (testGame.winner === Move.X) return pos;
  }

  // 3. Take center if available
  if (game.board[4] === Move.EMPTY) return 4;

  // 4. Take corners
  const corners = [0, 2, 6, 8];
  const availableCorners = corners.filter(pos => game.board[pos] === Move.EMPTY);
  if (availableCorners.length > 0) {
    return availableCorners[Math.floor(Math.random() * availableCorners.length)];
  }

  // 5. Take edges
  const edges = [1, 3, 5, 7];
  const availableEdges = edges.filter(pos => game.board[pos] === Move.EMPTY);
  if (availableEdges.length > 0) {
    return availableEdges[Math.floor(Math.random() * availableEdges.length)];
  }

  return -1;
}

interface MinimaxResult {
  position: number;
  score: number;
}

function minimax(game: LocalGame, player: Move, depth: number): MinimaxResult {
  const emptyCells = game.board
    .map((cell, index) => cell === Move.EMPTY ? index : -1)
    .filter(index => index !== -1);

  if (game.winner === Move.O) return { position: -1, score: 10 - depth };
  if (game.winner === Move.X) return { position: -1, score: depth - 10 };
  if (emptyCells.length === 0) return { position: -1, score: 0 };

  const isMaximizing = player === Move.O;
  let bestScore = isMaximizing ? -Infinity : Infinity;
  let bestMove = emptyCells[0];

  for (const pos of emptyCells) {
    const testGame = makeMove(game, pos, player);
    const result = minimax(testGame, player === Move.X ? Move.O : Move.X, depth + 1);

    if (isMaximizing) {
      if (result.score > bestScore) {
        bestScore = result.score;
        bestMove = pos;
      }
    } else {
      if (result.score < bestScore) {
        bestScore = result.score;
        bestMove = pos;
      }
    }
  }

  return { position: bestMove, score: bestScore };
}

export function getGameStatusMessage(game: LocalGame): string {
  if (game.winner === Move.X) return "You win! 🎉";
  if (game.winner === Move.O) return "Computer wins! 🤖";
  if (game.isDraw) return "It's a draw! 🤝";
  if (game.currentPlayer === Move.X) return "Your turn";
  return "Computer is thinking...";
}