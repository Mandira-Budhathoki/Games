"use client";
import React, { useState, useEffect } from "react";

type Player = "X" | "O";
type Cell = Player | "";

const WIN_COMBINATIONS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const Board: React.FC = () => {
  const [cells, setCells] = useState<Cell[]>(Array(9).fill(""));
  const [isXTurn, setIsXTurn] = useState(true);
  const [winner, setWinner] = useState<Player | "Draw" | null>(null);
  const [score, setScore] = useState<{ [key: string]: number }>({ X: 0, O: 0 });
  const [mode, setMode] = useState<"Human" | "AI">("Human");

  useEffect(() => {
    checkWinner();

    if (!isXTurn && mode === "AI" && !winner) {
      const timeout = setTimeout(() => {
        const aiMove = getAIMove(cells);
        if (aiMove !== null) makeMove(aiMove);
      }, 600);
      return () => clearTimeout(timeout);
    }
  }, [cells, isXTurn, winner]);

  const handleClick = (index: number) => {
    if (cells[index] || winner) return;
    if (mode === "AI" && !isXTurn) return;
    makeMove(index);
  };

  const makeMove = (index: number) => {
    const newCells = [...cells];
    newCells[index] = isXTurn ? "X" : "O";
    setCells(newCells);
    setIsXTurn(!isXTurn);
  };

  const getAIMove = (board: Cell[]) => {
    const empty = board.map((c, i) => (c === "" ? i : null)).filter((i) => i !== null) as number[];
    if (empty.length === 0) return null;

    if (Math.random() < 0.2) {
      // Try to win
      for (let combo of WIN_COMBINATIONS) {
        const [a, b, c] = combo;
        const line = [board[a], board[b], board[c]];
        if (line.filter((x) => x === "O").length === 2 && line.includes("")) {
          return combo[line.indexOf("")];
        }
      }
      // Try to block
      for (let combo of WIN_COMBINATIONS) {
        const [a, b, c] = combo;
        const line = [board[a], board[b], board[c]];
        if (line.filter((x) => x === "X").length === 2 && line.includes("")) {
          return combo[line.indexOf("")];
        }
      }
    }

    return empty[Math.floor(Math.random() * empty.length)];
  };

  const checkWinner = () => {
    for (let combo of WIN_COMBINATIONS) {
      const [a, b, c] = combo;
      if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
        setWinner(cells[a]);
        setScore((prev) => ({
          ...prev,
          [cells[a] as Player]: prev[cells[a] as Player] + 1,
        }));
        return;
      }
    }
    if (cells.every((cell) => cell !== "")) setWinner("Draw");
  };

  const resetBoard = () => {
    setCells(Array(9).fill(""));
    setWinner(null);
    setIsXTurn(true);
  };

  const getCellStyle = (index: number) => {
    if (!winner) return "bg-white border-2 border-gray-400 hover:bg-yellow-300";
    for (let combo of WIN_COMBINATIONS) {
      if (
        winner !== "Draw" &&
        combo.includes(index) &&
        cells[combo[0]] === winner
      ) {
        return "bg-green-400 text-white border-2 border-gray-700";
      }
    }
    return "bg-white border-2 border-gray-400";
  };

  return (
    <div className="flex flex-col items-center justify-center mt-10 px-4 min-h-screen" style={{ backgroundColor: "#EEE6CA" }}>
      <h2 className="text-4xl font-bold text-gray-900 mb-4 animate-pulse drop-shadow-lg">
        Tic Tac Toe
      </h2>

      <div className="flex gap-4 mb-6">
        <button
          className={`px-4 py-2 rounded-lg shadow-md font-semibold transition ${
            mode === "Human"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-800 hover:bg-blue-300"
          }`}
          onClick={() => { resetBoard(); setMode("Human"); setScore({ X: 0, O: 0 }); }}
        >
          Human vs Human
        </button>
        <button
          className={`px-4 py-2 rounded-lg shadow-md font-semibold transition ${
            mode === "AI"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-800 hover:bg-blue-300"
          }`}
          onClick={() => { resetBoard(); setMode("AI"); setScore({ X: 0, O: 0 }); }}
        >
          Human vs AI
        </button>
      </div>

      {/* Board */}
      <div className="grid grid-cols-3 gap-3 border-4 border-gray-600 p-3 rounded-xl bg-white shadow-lg">
        {cells.map((cell, idx) => (
          <button
            key={idx}
            className={`w-24 h-24 text-5xl font-bold rounded-lg shadow-md transition ${getCellStyle(
              idx
            )}`}
            onClick={() => handleClick(idx)}
          >
            {cell}
          </button>
        ))}
      </div>

      {/* Status */}
      <div className="mt-6 text-gray-900 text-xl font-semibold">
        {winner
          ? winner === "Draw"
            ? "It's a Draw!"
            : `Winner: ${winner}`
          : `Next: ${isXTurn ? "X" : "O"}`}
      </div>

      {/* Scoreboard */}
      <div className="mt-4 text-gray-900 text-lg font-medium">
        Score -{" "}
        {mode === "AI"
          ? `Human: ${score.X} | AI: ${score.O}`
          : `Team A: ${score.X} | Team B: ${score.O}`}
      </div>

      <button
        className="mt-6 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition"
        onClick={resetBoard}
      >
        Reset Board
      </button>
    </div>
  );
};

export default Board;
