"use client"; 
import React, { useState } from "react";

const games = [
  { name: "Tic Tac Toe", href: "/TicTacToe" },
  { name: "Snake", href: "/Snake" },
  { name: "RPS", href: "/RPS" },
  { name: "Sliding Puzzle", href: "/SlidingPuzzle" },
  { name: "Whack-a-Mole", href: "/WhackAMole" },
  { name: "Memory Game", href: "/memoryy" },
  { name: "Pong", href: "/Pong" },
];

const funMessages = [
  "Beat your high score!",
  "Can you master it?",
  "Beat AI!",
  "Challenge yourself!",
  "Time to play!",
  "Get ready!",
  "Fun awaits!"
];

export default function Home() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? games.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === games.length - 1 ? 0 : prev + 1));
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-blue-100 to-blue-200 pt-10 px-4">
      <h1 className="text-5xl text-gray-800 font-extrabold text-center drop-shadow-md">
        Welcome to Mini Game Zone
      </h1>

      <p className="text-gray-600 mt-4 text-xl text-center max-w-2xl">
        Play Tic Tac Toe, Snake, Word Challenge, Sliding Puzzle, Whack-a-Mole, Memory Game, Pong and more!
      </p>

      {/* Slider */}
      <div className="relative w-full max-w-4xl mt-10">
        <div className="overflow-hidden rounded-xl shadow-lg bg-white">
          <div
            className="flex transition-transform duration-500"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {games.map((game, i) => (
              <div
                key={game.name}
                className="flex-none w-full md:w-1/3 p-8 text-center transform transition duration-300 hover:scale-105 cursor-pointer group relative"
              >
                <h2 className="text-2xl font-bold mb-2 text-gray-800">{game.name}</h2>
                {/* Fun message on hover */}
                <div className="opacity-0 group-hover:opacity-100 transition duration-300 absolute top-20 left-1/2 -translate-x-1/2 text-sm text-blue-700 font-semibold">
                  {funMessages[i % funMessages.length]}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prev / Next Buttons */}
        <button
          onClick={prevSlide}
          className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-2 shadow-lg"
        >
          ◀
        </button>
        <button
          onClick={nextSlide}
          className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-2 shadow-lg"
        >
          ▶
        </button>
      </div>

      {/* Dots */}
      <div className="flex mt-4 space-x-2">
        {games.map((_, i) => (
          <span
            key={i}
            className={`w-3 h-3 rounded-full ${
              i === currentIndex ? "bg-blue-600" : "bg-gray-400"
            }`}
          ></span>
        ))}
      </div>
    </main>
  );
}
