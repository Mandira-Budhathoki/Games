"use client";
import React, { useState, useEffect } from "react";

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

const BOARD_SIZE = 20;

const getRandomPosition = () => ({
  x: Math.floor(Math.random() * BOARD_SIZE),
  y: Math.floor(Math.random() * BOARD_SIZE),
});

const SnakeBoard: React.FC = () => {
  const [snake, setSnake] = useState<{ x: number; y: number }[]>([
    { x: 10, y: 10 },
  ]);
  const [direction, setDirection] = useState<Direction>("RIGHT");
  const [food, setFood] = useState(getRandomPosition());
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(200);
  const [gameOver, setGameOver] = useState(false);

  // Load high score from localStorage
  useEffect(() => {
    const oldHigh = localStorage.getItem("highScore") || localStorage.getItem("SnakeHighScore");
    const savedHigh = localStorage.getItem("snakeHighScore") || oldHigh;
    if (savedHigh && !isNaN(Number(savedHigh))) setHighScore(Number(savedHigh));
  }, []);

  const moveSnake = () => {
    setSnake((prev) => {
      const head = prev[0];
      let newHead = { ...head };

      switch (direction) {
        case "UP": newHead.y -= 1; break;
        case "DOWN": newHead.y += 1; break;
        case "LEFT": newHead.x -= 1; break;
        case "RIGHT": newHead.x += 1; break;
      }

      // Wrap around
      if (newHead.x >= BOARD_SIZE) newHead.x = 0;
      if (newHead.x < 0) newHead.x = BOARD_SIZE - 1;
      if (newHead.y >= BOARD_SIZE) newHead.y = 0;
      if (newHead.y < 0) newHead.y = BOARD_SIZE - 1;

      // Collision with self
      if (prev.some((cell) => cell.x === newHead.x && cell.y === newHead.y)) {
        setGameOver(true);
        return prev;
      }

      const ateFood = newHead.x === food.x && newHead.y === food.y;
      if (ateFood) {
        setScore((s) => {
          const newScore = s + 1;
          if (newScore > highScore) {
            setHighScore(newScore);
            localStorage.setItem("snakeHighScore", newScore.toString());
          }
          return newScore;
        });
        setFood(getRandomPosition());
        return [newHead, ...prev]; // grow
      }

      return [newHead, ...prev.slice(0, -1)];
    });
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowUp": if (direction !== "DOWN") setDirection("UP"); break;
        case "ArrowDown": if (direction !== "UP") setDirection("DOWN"); break;
        case "ArrowLeft": if (direction !== "RIGHT") setDirection("LEFT"); break;
        case "ArrowRight": if (direction !== "LEFT") setDirection("RIGHT"); break;
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [direction]);

  useEffect(() => {
    if (paused || gameOver) return;
    const interval = setInterval(moveSnake, speed);
    return () => clearInterval(interval);
  }, [snake, paused, direction, speed, gameOver]);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection("RIGHT");
    setFood(getRandomPosition());
    setScore(0);
    setGameOver(false);
    setPaused(false);
  };

  return (
    <div className="flex flex-col items-center mt-4"> {/* moved up */}
      <h2 className="text-4xl font-bold mb-3 text-gray-800">Snake Game</h2>

      {/* Controls */}
      <div className="flex gap-2 mb-3">
        <button
          className="px-3 py-1 bg-yellow-400 rounded shadow hover:bg-yellow-500 text-sm"
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? "Resume" : "Pause"}
        </button>
        <button
          className="px-3 py-1 bg-red-400 rounded shadow hover:bg-red-500 text-sm"
          onClick={resetGame}
        >
          Reset
        </button>
        <select
          className="px-2 py-1 rounded text-sm"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
        >
          <option value={300}>Low</option>
          <option value={200}>Medium</option>
          <option value={100}>High</option>
        </select>
      </div>

      {/* Board */}
      <div
        className="grid bg-indigo-200 border-4 border-gray-600"
        style={{
          gridTemplateColumns: `repeat(${BOARD_SIZE}, 20px)`,
          gridTemplateRows: `repeat(${BOARD_SIZE}, 20px)`,
        }}
      >
        {Array.from({ length: BOARD_SIZE * BOARD_SIZE }).map((_, idx) => {
          const x = idx % BOARD_SIZE;
          const y = Math.floor(idx / BOARD_SIZE);
          const isSnake = snake.some((s) => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;
          return (
            <div
              key={idx}
              className={`w-5 h-5 border border-gray-700 ${
                isSnake ? "bg-green-500" : isFood ? "bg-amber-200 rounded-full" : ""
              }`}
            ></div>
          );
        })}
      </div>

      {/* Score */}
      <div className="text-gray-800 mt-2 text-lg">
        Score: {score} | High Score: {highScore}
      </div>

      {/* Next Round */}
      <button
        className="mt-1 px-3 py-1 bg-blue-400 rounded shadow hover:bg-blue-500 text-white text-sm"
        onClick={resetGame}
      >
        Next Round
      </button>

      {gameOver && (
        <div className="text-red-500 text-lg mt-1 font-bold">Game Over!! No worries better luck next</div>
      )}
    </div>
  );
};

export default SnakeBoard;
