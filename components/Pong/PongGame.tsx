"use client";

import React, { useEffect, useRef, useState } from "react";

const BrickBreaker = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const canvasWidth = 480;
  const canvasHeight = 500;

  // Paddle
  const paddleRef = useRef({ width: 75, height: 10, x: (canvasWidth - 75) / 2 });
  const paddleSpeed = 7;

  // Ball
  const ballRef = useRef({ x: canvasWidth / 2, y: canvasHeight - 40, radius: 10, dx: 2, dy: -2 });

  // Bricks
  const brickRowCount = 5;
  const brickColumnCount = 7;
  const brickWidth = 55;
  const brickHeight = 15;
  const brickPadding = 10;
  const brickOffsetTop = 30;
  const brickOffsetLeft = 30;

  const bricksRef = useRef(
    Array.from({ length: brickColumnCount }, () =>
      Array.from({ length: brickRowCount }, () => ({ status: 1 }))
    )
  );

  const keyState = useRef({ left: false, right: false });

  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);

  // Key listeners
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") keyState.current.left = true;
    if (e.key === "ArrowRight") keyState.current.right = true;
  };
  const handleKeyUp = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") keyState.current.left = false;
    if (e.key === "ArrowRight") keyState.current.right = false;
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  const resetGame = () => {
    ballRef.current = { x: canvasWidth / 2, y: canvasHeight - 40, radius: 10, dx: 2, dy: -2 };
    paddleRef.current.x = (canvasWidth - paddleRef.current.width) / 2;
    bricksRef.current = Array.from({ length: brickColumnCount }, () =>
      Array.from({ length: brickRowCount }, () => ({ status: 1 }))
    );
    setScore(0);
    setGameOver(false);
    setPaused(true);
    setGameStarted(false);
  };

  const togglePause = () => {
    if (gameStarted) setPaused(!paused);
  };

  const startGame = () => {
    setPaused(false);
    setGameStarted(true);
  };

  const exitGame = () => (window.location.href = "/");

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    const drawBricks = () => {
      for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
          if (bricksRef.current[c][r].status === 1) {
            const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
            const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
            ctx.fillStyle = "red";
            ctx.fillRect(brickX, brickY, brickWidth, brickHeight);
          }
        }
      }
    };

    const drawPaddle = () => {
      ctx.fillStyle = "blue";
      ctx.fillRect(
        paddleRef.current.x,
        canvasHeight - paddleRef.current.height - 20,
        paddleRef.current.width,
        paddleRef.current.height
      );
    };

    const drawBall = () => {
      ctx.beginPath();
      ctx.arc(ballRef.current.x, ballRef.current.y, ballRef.current.radius, 0, Math.PI * 2);
      ctx.fillStyle = "green";
      ctx.fill();
      ctx.closePath();
    };

    const collisionDetection = () => {
      for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
          const brick = bricksRef.current[c][r];
          if (brick.status === 1) {
            const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
            const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
            if (
              ballRef.current.x > brickX &&
              ballRef.current.x < brickX + brickWidth &&
              ballRef.current.y > brickY &&
              ballRef.current.y < brickY + brickHeight
            ) {
              ballRef.current.dy = -ballRef.current.dy;
              brick.status = 0;
              setScore(prev => prev + 1);
            }
          }
        }
      }
    };

    const draw = () => {
      if (!ctx) return;
      if (paused || gameOver || !gameStarted) return; // stop if paused, over, or not started

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      drawBricks();
      drawPaddle();
      drawBall();
      collisionDetection();

      // Ball movement
      ballRef.current.x += ballRef.current.dx;
      ballRef.current.y += ballRef.current.dy;

      // Wall collisions
      if (
        ballRef.current.x + ballRef.current.dx > canvasWidth - ballRef.current.radius ||
        ballRef.current.x + ballRef.current.dx < ballRef.current.radius
      ) {
        ballRef.current.dx = -ballRef.current.dx;
      }
      if (ballRef.current.y + ballRef.current.dy < ballRef.current.radius) {
        ballRef.current.dy = -ballRef.current.dy;
      } else if (
        ballRef.current.y + ballRef.current.dy >
        canvasHeight - ballRef.current.radius - paddleRef.current.height - 20
      ) {
        if (
          ballRef.current.x > paddleRef.current.x &&
          ballRef.current.x < paddleRef.current.x + paddleRef.current.width
        ) {
          ballRef.current.dy = -ballRef.current.dy * 0.95; // slightly slower on bounce
        } else {
          setGameOver(true);
          return; // stop animation immediately
        }
      }

      // Paddle movement
      if (keyState.current.right && paddleRef.current.x < canvasWidth - paddleRef.current.width) {
        paddleRef.current.x += paddleSpeed;
      } else if (keyState.current.left && paddleRef.current.x > 0) {
        paddleRef.current.x -= paddleSpeed;
      }

      requestAnimationFrame(draw);
    };

    const animationId = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(animationId);
  }, [paused, gameOver, gameStarted]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-gray-100 to-gray-300">
      <h1 className="text-4xl font-bold mb-4 text-gray-800">Brick Breaker</h1>
      <p className="text-xl font-semibold mb-4 text-gray-700">Score: {score}</p>
      <canvas
        ref={canvasRef}
        width={canvasWidth}
        height={canvasHeight}
        className="border-4 border-gray-500 rounded-lg shadow-lg"
      />
      <div className="mt-4 flex gap-4">
        {!gameStarted && (
          <button
            onClick={startGame}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Start
          </button>
        )}
        <button
          onClick={togglePause}
          className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
        >
          {paused ? "Resume" : "Pause"}
        </button>
        <button
          onClick={resetGame}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Restart
        </button>
        <button
          onClick={exitGame}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Exit
        </button>
      </div>
      {gameOver && (
        <div className="mt-6 p-4 bg-red-100 rounded shadow-lg text-center">
          <p className="text-2xl font-bold text-red-600">Game Over!</p>
          <p className="text-lg mt-2">Final Score: {score}</p>
        </div>
      )}
      <p className="mt-4 text-gray-700">Use Arrow Left / Right to move the paddle.</p>
    </div>
  );
};

export default BrickBreaker;
