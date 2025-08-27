"use client";
import React, { useEffect, useState } from "react";

export default function ReactionDash() {
  const gameWidth = 650; // slightly wider
  const gameHeight = 450; // slightly taller
  const playerSize = 50;
  const obstacleSize = 40;
  const coinSize = 30;

  const [playerX, setPlayerX] = useState(gameWidth / 2 - playerSize / 2);
  const [obstacles, setObstacles] = useState<{ x: number; y: number }[]>([]);
  const [coins, setCoins] = useState<{ x: number; y: number }[]>([]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(4);
  const [showStart, setShowStart] = useState(true);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">(
    "Easy"
  );

  // Load high score
  useEffect(() => {
    const saved = localStorage.getItem("reaction-dash-highscore");
    if (saved) setHighScore(Number(saved));
  }, []);

  // Save high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem("reaction-dash-highscore", score.toString());
    }
  }, [score, highScore]);

  // Controls
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (gameOver || paused || showStart) return;
      if (e.key === "p" || e.key === "P") setPaused((p) => !p);

      if (e.key === "ArrowLeft" || e.key === "a") {
        setPlayerX((prev) => Math.max(prev - 30, 0));
      } else if (e.key === "ArrowRight" || e.key === "d") {
        setPlayerX((prev) => Math.min(prev + 30, gameWidth - playerSize));
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [paused, gameOver, showStart]);

  // Game loop
  useEffect(() => {
    if (gameOver || paused || showStart) return;

    const interval = setInterval(() => {
      let baseSpeed = 4;
      let obstacleChance = 0.05;
      let coinChance = 0.02;

      if (difficulty === "Medium") {
        baseSpeed = 6;
        obstacleChance = 0.07;
        coinChance = 0.03;
      } else if (difficulty === "Hard") {
        baseSpeed = 8;
        obstacleChance = 0.1;
        coinChance = 0.04;
      }

      const newSpeed = baseSpeed + Math.floor(score / 50);
      setSpeed(newSpeed);

      // Move obstacles
      setObstacles((prev) =>
        prev
          .map((obs) => ({ ...obs, y: obs.y + newSpeed }))
          .filter((obs) => obs.y < gameHeight)
      );

      // Move coins
      setCoins((prev) =>
        prev
          .map((coin) => ({ ...coin, y: coin.y + newSpeed }))
          .filter((coin) => coin.y < gameHeight)
      );

      // Spawn obstacles
      if (Math.random() < obstacleChance) {
        setObstacles((prev) => [
          ...prev,
          { x: Math.random() * (gameWidth - obstacleSize), y: 0 },
        ]);
      }

      // Spawn coins
      if (Math.random() < coinChance) {
        setCoins((prev) => [
          ...prev,
          { x: Math.random() * (gameWidth - coinSize), y: 0 },
        ]);
      }

      // Collision with obstacles
      setObstacles((prev) => {
        for (let obs of prev) {
          if (
            obs.y + obstacleSize > gameHeight - playerSize &&
            obs.x < playerX + playerSize &&
            obs.x + obstacleSize > playerX
          ) {
            setGameOver(true);
            return [];
          }
        }
        return prev;
      });

      // Collision with coins
      setCoins((prev) => {
        const remaining: typeof prev = [];
        let collected = 0;
        for (let coin of prev) {
          if (
            coin.y + coinSize > gameHeight - playerSize &&
            coin.x < playerX + playerSize &&
            coin.x + coinSize > playerX
          ) {
            collected++;
          } else {
            remaining.push(coin);
          }
        }
        if (collected > 0) setScore((s) => s + collected * 100);
        return remaining;
      });

      setScore((s) => s + 1); // increment over time
    }, 50);

    return () => clearInterval(interval);
  }, [playerX, paused, gameOver, score, showStart, difficulty]);

  const startGame = () => {
    setShowStart(false);
    resetGame();
  };

  const resetGame = () => {
    setPlayerX(gameWidth / 2 - playerSize / 2);
    setObstacles([]);
    setCoins([]);
    setScore(0);
    setGameOver(false);
    setPaused(false);
    setSpeed(4);
  };

  const exitGame = () => {
    setShowExitConfirm(true);
  };

  const confirmExit = () => {
    setShowExitConfirm(false);
    setShowStart(true);
    resetGame();
  };

  const cancelExit = () => {
    setShowExitConfirm(false);
  };

  // Start screen with difficulty
  if (showStart)
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-200">
        <h1 className="text-4xl font-bold mb-6">⚡ Reaction Dash ⚡</h1>
        <div className="flex gap-4 mb-4">
          {["Easy", "Medium", "Hard"].map((d) => (
            <button
              key={d}
              className={`px-6 py-3 rounded-lg font-bold hover:scale-105 transition ${
                difficulty === d
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-800 border border-gray-400"
              }`}
              onClick={() => setDifficulty(d as "Easy" | "Medium" | "Hard")}
            >
              {d}
            </button>
          ))}
        </div>
        <button
          className="px-6 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition"
          onClick={startGame}
        >
          Start Game
        </button>
        <p className="mt-4 text-gray-700 font-semibold">
          High Score: {highScore}
        </p>
      </div>
    );

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-200 relative">
      <h1 className="text-3xl font-bold mb-4">⚡ Reaction Dash ⚡</h1>

      {/* Game Board */}
      <div
        className="relative border-4 border-gray-700 rounded-lg bg-white overflow-hidden"
        style={{ width: gameWidth, height: gameHeight }}
      >
        {/* Player */}
        <div
          className="absolute bg-blue-600 rounded"
          style={{
            width: playerSize,
            height: playerSize,
            bottom: 0,
            left: playerX,
          }}
        />

        {/* Obstacles */}
        {obstacles.map((obs, i) => (
          <div
            key={i}
            className="absolute bg-red-500 rounded"
            style={{
              width: obstacleSize,
              height: obstacleSize,
              top: obs.y,
              left: obs.x,
            }}
          />
        ))}

        {/* Coins */}
        {coins.map((coin, i) => (
          <div
            key={i}
            className="absolute bg-yellow-400 rounded-full border border-yellow-600"
            style={{
              width: coinSize,
              height: coinSize,
              top: coin.y,
              left: coin.x,
            }}
          />
        ))}

        {/* Pause Overlay */}
        {paused && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center text-white">
            <h2 className="text-2xl mb-4">Paused</h2>
            <button
              className="px-4 py-2 bg-yellow-500 rounded shadow"
              onClick={() => setPaused(false)}
            >
              Resume
            </button>
          </div>
        )}

        {/* Exit Confirmation */}
        {showExitConfirm && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center text-white">
            <h2 className="text-2xl mb-4">Are you sure you want to exit?</h2>
            <div className="flex gap-4">
              <button
                className="px-4 py-2 bg-red-600 rounded shadow"
                onClick={confirmExit}
              >
                Yes
              </button>
              <button
                className="px-4 py-2 bg-green-600 rounded shadow"
                onClick={cancelExit}
              >
                No
              </button>
            </div>
          </div>
        )}

        {/* Game Over Overlay */}
        {gameOver && !showExitConfirm && (
          <div className="absolute inset-0 bg-red-500 bg-opacity-80 flex flex-col items-center justify-center text-white">
            <h2 className="text-2xl mb-4">Game Over!</h2>
            <p className="mb-4 font-semibold text-xl">Final Score: {score}</p>
            <button
              className="px-6 py-2 bg-blue-600 rounded shadow hover:bg-blue-700 transition"
              onClick={resetGame}
            >
              Restart
            </button>
          </div>
        )}
      </div>

      {/* HUD */}
      <div className="flex justify-between w-[650px] mt-4 text-lg font-semibold">
        <div>⭐ Score: {score}</div>
        <div>🏆 High Score: {highScore}</div>
      </div>

      {/* Buttons Below Game */}
      <div className="flex gap-4 mt-4">
        <button
          onClick={() => setPaused((p) => !p)}
          className="px-4 py-2 bg-indigo-600 text-white rounded shadow hover:bg-indigo-700 transition"
        >
          {paused ? "Resume" : "Pause"}
        </button>
        <button
          onClick={exitGame}
          className="px-4 py-2 bg-red-600 text-white rounded shadow hover:bg-red-700 transition"
        >
          Exit
        </button>
      </div>
    </div>
  );
}
