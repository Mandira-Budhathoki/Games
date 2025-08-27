"use client";
import React, { useState, useEffect, useRef } from "react";

const wordsList = [
  "react", "javascript", "earthquake", "motivation", "Tsunami",
  "havoc", "feast", "reference", "titanic", "escort", "certifications",
  "dynamic",
];

type Level = "Low" | "Medium" | "High";

export default function TypingVsAI() {
  const [level, setLevel] = useState<Level | null>(null);
  const [words, setWords] = useState<string[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [playerProgress, setPlayerProgress] = useState(0);
  const [aiProgress, setAIProgress] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAIScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const pickWords = () => {
    const shuffled = [...wordsList].sort(() => 0.5 - Math.random());
    setWords(shuffled.slice(0, 10));
    setCurrentWordIndex(0);
  };

  useEffect(() => { pickWords(); }, []);

  useEffect(() => {
    if (!level || words.length === 0 || currentWordIndex >= words.length) return;
    setPlayerProgress(0);
    setAIProgress(0);
    inputRef.current?.focus();
  }, [currentWordIndex, words, level]);

  useEffect(() => {
    if (!level || gameOver || words.length === 0) return;
    const word = words[currentWordIndex];
    let interval = 0;
    if (level === "Low") interval = 600;
    if (level === "Medium") interval = 400;
    if (level === "High") interval = 250;

    const aiInterval = setInterval(() => {
      setAIProgress(prev => {
        if (prev < word.length) {
          const humanLikeSpeed = Math.random() < 0.6 ? 1 : 0;
          return prev + humanLikeSpeed;
        } else {
          clearInterval(aiInterval);
          setAIScore(prev => prev + 1);
          nextWord();
        }
        return prev;
      });
    }, interval);
    return () => clearInterval(aiInterval);
  }, [currentWordIndex, level, gameOver, words]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const word = words[currentWordIndex];
    const val = e.target.value;
    if (gameOver) return;
    if (val === word.slice(0, val.length)) {
      setPlayerProgress(val.length);
      if (val.length === word.length) {
        setPlayerScore(prev => prev + 1);
        nextWord();
      }
    }
  };

  const nextWord = () => {
    if (currentWordIndex + 1 >= words.length) {
      setGameOver(true);
    } else {
      setCurrentWordIndex(prev => prev + 1);
    }
  };

  const handleRestart = () => {
    setPlayerScore(0);
    setAIScore(0);
    setGameOver(false);
    pickWords();
    setLevel(null);
  };

  const currentWord = words[currentWordIndex];

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="flex flex-col items-center gap-8 w-full max-w-md">
        
        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-800">🏁 Typing vs AI</h1>

        {/* Level Selection */}
        {!level && (
          <div className="w-full bg-white p-6 rounded-xl border-2 border-cyan-400 shadow-lg flex flex-col gap-4 items-center">
            <h2 className="text-xl font-semibold">Select Difficulty Level</h2>
            {(["Low", "Medium", "High"] as Level[]).map(lvl => (
              <button
                key={lvl}
                onClick={() => { setLevel(lvl); pickWords(); }}
                className={`w-full py-2 rounded font-bold border-2 border-cyan-400 transition duration-300
                  ${level === lvl ? "bg-cyan-400 text-white" : "bg-white text-cyan-400"}
                  hover:bg-cyan-400 hover:text-white`}
              >
                {lvl}
              </button>
            ))}
            <button
              onClick={handleRestart}
              className="w-full mt-4 py-2 rounded bg-red-400 text-white font-bold hover:bg-red-600 transition"
            >
              Restart / Go Back
            </button>
          </div>
        )}

        {/* Game Card */}
        {level && !gameOver && (
          <div className="w-full bg-white p-6 rounded-xl border-2 border-cyan-400 shadow-lg flex flex-col gap-4 items-center">
            <p>Word {currentWordIndex + 1} / {words.length}</p>
            <h2 className="text-2xl font-bold text-cyan-400">{currentWord}</h2>
            
            <input
              ref={inputRef}
              type="text"
              onChange={handleInput}
              value={currentWord.slice(0, playerProgress)}
              disabled={gameOver}
              className="w-full px-4 py-2 border-2 border-cyan-400 rounded text-center text-lg focus:outline-none focus:ring-2 focus:ring-cyan-300"
            />

            <div className="w-full flex flex-col gap-2">
              <div>
                <span>You: {playerScore}</span>
                <div className="h-4 bg-gray-200 rounded mt-1 overflow-hidden">
                  <div
                    className="h-4 bg-cyan-400 transition-all"
                    style={{ width: `${(playerProgress / currentWord.length) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div>
                <span>AI: {aiScore}</span>
                <div className="h-4 bg-gray-200 rounded mt-1 overflow-hidden">
                  <div
                    className="h-4 bg-red-500 transition-all"
                    style={{ width: `${(aiProgress / currentWord.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Card */}
        {level && gameOver && (
          <div className="w-full bg-white p-6 rounded-xl border-2 border-cyan-400 shadow-lg flex flex-col gap-4 items-center">
            <h2 className="text-2xl font-bold text-yellow-500">
              {playerScore > aiScore
                ? "🎉 You Win!"
                : playerScore < aiScore
                  ? "😎 AI Wins!"
                  : "🤝 It's a Tie!"}
            </h2>
            <p>Final Score: You {playerScore} - AI {aiScore}</p>
            <button
              onClick={handleRestart}
              className="w-full mt-4 py-2 rounded bg-cyan-400 text-white font-bold hover:bg-cyan-600 transition"
            >
              Restart / Go Back
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
