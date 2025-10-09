"use client";

import { useState, useEffect } from "react";
import { GameBoard } from "./game-board";
import { Move } from "@/lib/contract";
import {
  LocalGame,
  Difficulty,
  createLocalGame,
  makeMove,
  getComputerMove,
  getGameStatusMessage,
} from "@/lib/computer-player";

export function ComputerGame() {
  const [game, setGame] = useState<LocalGame>(createLocalGame);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [isComputerThinking, setIsComputerThinking] = useState(false);

  // Handle computer move when it's computer's turn
  useEffect(() => {
    if (game.currentPlayer === Move.O && !game.gameOver && !isComputerThinking) {
      setIsComputerThinking(true);

      // Add a small delay to make it feel more natural
      const delay = difficulty === "easy" ? 500 : difficulty === "medium" ? 1000 : 1500;

      setTimeout(() => {
        const computerMove = getComputerMove(game, difficulty);
        if (computerMove !== -1) {
          setGame(prevGame => makeMove(prevGame, computerMove, Move.O));
        }
        setIsComputerThinking(false);
      }, delay);
    }
  }, [game.currentPlayer, game.gameOver, difficulty, isComputerThinking, game]);

  function handleCellClick(index: number) {
    // Only allow human moves when it's their turn and game isn't over
    if (game.currentPlayer !== Move.X || game.gameOver || isComputerThinking) {
      return;
    }

    // Make the human move
    setGame(prevGame => makeMove(prevGame, index, Move.X));
  }

  function resetGame() {
    setGame(createLocalGame());
    setIsComputerThinking(false);
  }

  function changeDifficulty(newDifficulty: Difficulty) {
    setDifficulty(newDifficulty);
    resetGame();
  }

  const statusMessage = getGameStatusMessage(game);
  const canClick = game.currentPlayer === Move.X && !game.gameOver && !isComputerThinking;

  return (
    <div className="flex flex-col gap-6 w-[400px]">
      {/* Title */}
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Play Against Computer</h2>
        <p className="text-gray-500">Practice your tic-tac-toe skills!</p>
      </div>

      {/* Game Board */}
      <GameBoard
        board={game.board}
        onCellClick={handleCellClick}
        nextMove={Move.X}
        cellClassName={`size-32 text-6xl ${canClick ? 'cursor-pointer' : 'cursor-not-allowed'} ${
          isComputerThinking ? 'opacity-70' : ''
        }`}
      />

      {/* Game Status */}
      <div className="text-center">
        <div className={`text-lg font-semibold ${
          game.winner === Move.X ? 'text-green-500' :
          game.winner === Move.O ? 'text-red-500' :
          game.isDraw ? 'text-orange-500' :
          'text-blue-500'
        }`}>
          {statusMessage}
        </div>
        {isComputerThinking && (
          <div className="text-sm text-gray-400 mt-1">
            Computer is analyzing the best move...
          </div>
        )}
      </div>

      {/* Difficulty Selection */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-300">Difficulty:</label>
        <div className="flex gap-2">
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
            <button
              key={level}
              onClick={() => changeDifficulty(level)}
              className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                difficulty === level
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          {difficulty === 'easy' && '🟢 Computer makes random moves mostly'}
          {difficulty === 'medium' && '🟡 Computer plays strategically sometimes'}
          {difficulty === 'hard' && '🔴 Computer plays optimally using minimax'}
        </div>
      </div>

      {/* Game Controls */}
      <div className="flex gap-2">
        <button
          onClick={resetGame}
          className="flex-1 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
        >
          New Game
        </button>
      </div>

      {/* Score Display */}
      <div className="grid grid-cols-3 gap-2 text-center text-sm">
        <div className="bg-gray-800 p-2 rounded">
          <div className="text-green-500 font-bold">You</div>
          <div>X</div>
        </div>
        <div className="bg-gray-800 p-2 rounded">
          <div className="text-orange-500 font-bold">Draw</div>
          <div>-</div>
        </div>
        <div className="bg-gray-800 p-2 rounded">
          <div className="text-red-500 font-bold">Computer</div>
          <div>O</div>
        </div>
      </div>

      {/* Instructions */}
      <div className="text-xs text-gray-500 bg-gray-800 p-3 rounded">
        <p className="font-medium mb-1">How to play:</p>
        <ul className="space-y-1">
          <li>• Click any empty cell to make your move</li>
          <li>• You are X, computer is O</li>
          <li>• Get 3 in a row to win!</li>
          <li>• Try different difficulty levels</li>
        </ul>
      </div>
    </div>
  );
}